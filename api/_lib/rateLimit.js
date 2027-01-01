import { getSql, hasDatabase } from './db.js';

const memBuckets = new Map();
let tableEnsured = false;

async function ensureRateLimitTable(sql) {
  if (tableEnsured) return;
  await sql`
    CREATE TABLE IF NOT EXISTS auth_rate_limits (
      rate_key VARCHAR(200) PRIMARY KEY,
      attempts INTEGER NOT NULL DEFAULT 0,
      window_start TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      blocked_until TIMESTAMPTZ
    )
  `;
  tableEnsured = true;
}

function checkMemoryRateLimit(key, maxAttempts, windowMs) {
  const now = Date.now();
  const entry = memBuckets.get(key);
  if (!entry || now - entry.windowStart > windowMs) {
    memBuckets.set(key, { count: 1, windowStart: now });
    return { allowed: true, retryAfterSec: 0 };
  }
  entry.count += 1;
  if (entry.count > maxAttempts) {
    const retryAfterSec = Math.max(1, Math.ceil((entry.windowStart + windowMs - now) / 1000));
    return { allowed: false, retryAfterSec };
  }
  return { allowed: true, retryAfterSec: 0 };
}

/**
 * Enforces a rate limit using PostgreSQL (shared across serverless cold starts)
 * with an in-memory fallback when no database is configured.
 */
export async function checkRateLimit(key, { maxAttempts = 10, windowMs = 15 * 60 * 1000 } = {}) {
  const safeKey = String(key || 'global').slice(0, 190);
  if (!hasDatabase()) {
    return checkMemoryRateLimit(safeKey, maxAttempts, windowMs);
  }

  try {
    const sql = getSql();
    await ensureRateLimitTable(sql);

    const rows = await sql`
      SELECT attempts, window_start, blocked_until
      FROM auth_rate_limits
      WHERE rate_key = ${safeKey}
      LIMIT 1
    `;
    const now = Date.now();

    if (rows.length > 0) {
      const row = rows[0];
      const blockedUntilMs = row.blocked_until ? new Date(row.blocked_until).getTime() : 0;
      if (blockedUntilMs > now) {
        return { allowed: false, retryAfterSec: Math.max(1, Math.ceil((blockedUntilMs - now) / 1000)) };
      }

      const windowStartMs = new Date(row.window_start).getTime();
      if (now - windowStartMs > windowMs) {
        await sql`
          UPDATE auth_rate_limits
          SET attempts = 1, window_start = NOW(), blocked_until = NULL
          WHERE rate_key = ${safeKey}
        `;
        return { allowed: true, retryAfterSec: 0 };
      }

      const nextAttempts = Number(row.attempts) + 1;
      if (nextAttempts > maxAttempts) {
        const blockMs = windowMs;
        await sql`
          UPDATE auth_rate_limits
          SET attempts = ${nextAttempts}, blocked_until = NOW() + (${Math.ceil(blockMs / 1000)} * INTERVAL '1 second')
          WHERE rate_key = ${safeKey}
        `;
        return { allowed: false, retryAfterSec: Math.ceil(blockMs / 1000) };
      }

      await sql`
        UPDATE auth_rate_limits
        SET attempts = ${nextAttempts}
        WHERE rate_key = ${safeKey}
      `;
      return { allowed: true, retryAfterSec: 0 };
    }

    await sql`
      INSERT INTO auth_rate_limits (rate_key, attempts, window_start, blocked_until)
      VALUES (${safeKey}, 1, NOW(), NULL)
      ON CONFLICT (rate_key) DO UPDATE
        SET attempts = auth_rate_limits.attempts + 1
    `;
    return { allowed: true, retryAfterSec: 0 };
  } catch {
    // Graceful fallback so transient DB blips don't hard-lock legitimate admins
    return checkMemoryRateLimit(safeKey, maxAttempts, windowMs);
  }
}

export async function clearRateLimit(key) {
  const safeKey = String(key || 'global').slice(0, 190);
  memBuckets.delete(safeKey);
  if (!hasDatabase()) return;
  try {
    const sql = getSql();
    await ensureRateLimitTable(sql);
    await sql`DELETE FROM auth_rate_limits WHERE rate_key = ${safeKey}`;
  } catch {
    // ignore cleanup failures
  }
}
