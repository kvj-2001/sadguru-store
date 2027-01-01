import crypto from 'node:crypto';
import { ensureAdminUsersTable, getSql, hasDatabase, mapAdminUserRow } from './db.js';

const COOKIE_NAME = 'san_admin_session';
const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function isProductionRuntime() {
  return Boolean(process.env.VERCEL || process.env.NETLIFY || process.env.NODE_ENV === 'production');
}

export function isAuthSecretConfigured() {
  const configured = (process.env.AUTH_SECRET || process.env.ADMIN_PASSWORD || '').trim();
  if (configured.length >= 16) return true;
  return !isProductionRuntime();
}

function getSecret() {
  const configured = (process.env.AUTH_SECRET || process.env.ADMIN_PASSWORD || '').trim();
  if (!configured) {
    if (isProductionRuntime()) {
      throw new Error('AUTH_SECRET environment variable must be configured in production (32+ random characters).');
    }
    return 'sadguru-local-dev-secret-change-in-production';
  }
  return crypto.createHash('sha256').update(`san-jwt:${configured}`).digest('hex');
}

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a || ''));
  const bufB = Buffer.from(String(b || ''));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function hashPassword(password) {
  const clean = String(password || '');
  if (clean.length > 128) throw new Error('Password is too long (max 128 characters).');
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(clean, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

export function verifyPasswordHash(password, storedHash) {
  const clean = String(password || '');
  if (!clean || clean.length > 128) return false;
  if (!storedHash || !storedHash.startsWith('scrypt:')) return false;
  const parts = storedHash.split(':');
  if (parts.length !== 3) return false;
  const [, salt, hex] = parts;
  if (!/^[0-9a-f]{32}$/i.test(salt) || !/^[0-9a-f]{128}$/i.test(hex)) return false;
  const derived = crypto.scryptSync(clean, salt, 64).toString('hex');
  return safeEqual(derived, hex);
}

export function signSessionToken(payload) {
  const body = Buffer.from(
    JSON.stringify({
      ...payload,
      exp: Date.now() + TOKEN_TTL_MS,
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', getSecret()).update(body).digest('base64url');
  return `${body}.${sig}`;
}

export function verifySessionToken(token) {
  if (!token || typeof token !== 'string' || token.length > 4096) return null;
  const dot = token.indexOf('.');
  if (dot <= 0) return null;
  const body = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  let secret;
  try {
    secret = getSecret();
  } catch {
    return null;
  }
  const expected = crypto.createHmac('sha256', secret).update(body).digest('base64url');
  if (!safeEqual(sig, expected)) return null;
  try {
    const data = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (!data.exp || Date.now() > data.exp) return null;
    return data;
  } catch {
    return null;
  }
}

export function parseCookie(cookieHeader, name) {
  if (!cookieHeader) return null;
  const items = cookieHeader.split(';');
  for (const item of items) {
    const eq = item.indexOf('=');
    if (eq === -1) continue;
    const key = item.slice(0, eq).trim();
    if (key === name) return decodeURIComponent(item.slice(eq + 1).trim());
  }
  return null;
}

export function extractToken(headers = {}) {
  const authHeader = headers.authorization || headers.Authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  const cookieHeader = headers.cookie || headers.Cookie || '';
  return parseCookie(cookieHeader, COOKIE_NAME);
}

export function getAdminSession(headers = {}) {
  const token = extractToken(headers);
  return verifySessionToken(token);
}

/**
 * Verifies BOTH the signed token AND live DB record (existence, role, token_version).
 * Immediately invalidates sessions when a password is changed/reset or a user is deleted.
 */
export async function getVerifiedSession(headers = {}) {
  const session = getAdminSession(headers);
  if (!session) return null;
  if (!hasDatabase() || session.auth_source === 'env') {
    return {
      ...session,
      role: session.role === 'staff' ? 'staff' : 'admin',
    };
  }
  try {
    const sql = getSql();
    await ensureAdminUsersTable(sql);
    const rows = session.id
      ? await sql`SELECT * FROM admin_users WHERE id = ${Number(session.id)} LIMIT 1`
      : await sql`SELECT * FROM admin_users WHERE LOWER(username) = LOWER(${session.username}) LIMIT 1`;
    if (rows.length === 0) return null;
    const dbUser = mapAdminUserRow(rows[0]);
    const tokenVersion = Number(session.tv ?? 1);
    if (tokenVersion !== Number(dbUser.token_version ?? 1)) {
      return null; // Session revoked after password change/reset
    }
    return {
      ...dbUser,
      auth_source: 'db',
      tv: dbUser.token_version,
    };
  } catch {
    return null;
  }
}

export function buildSessionCookie(token, isSecure = true) {
  const maxAge = Math.floor(TOKEN_TTL_MS / 1000);
  const secureFlag = isSecure ? '; Secure' : '';
  return `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secureFlag}`;
}

export function buildClearSessionCookie(isSecure = true) {
  const secureFlag = isSecure ? '; Secure' : '';
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secureFlag}`;
}

export async function getAdminCount() {
  if (!hasDatabase()) return 0;
  const sql = getSql();
  await ensureAdminUsersTable(sql);
  const rows = await sql`SELECT COUNT(*)::int AS count FROM admin_users`;
  return rows[0]?.count ?? 0;
}

export async function getAdminSetupState() {
  if (!hasDatabase()) {
    const hasEnv = Boolean(process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD);
    return { databaseConnected: false, adminCount: 0, needsSetup: false, hasEnvAuth: hasEnv };
  }
  try {
    const count = await getAdminCount();
    const hasEnv = Boolean(process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD);
    return { databaseConnected: true, adminCount: count, needsSetup: count === 0 && !hasEnv, hasEnvAuth: hasEnv };
  } catch {
    return { databaseConnected: false, adminCount: 0, needsSetup: false, hasEnvAuth: false };
  }
}

export async function verifyAdminCredentials(username, password) {
  const cleanUser = String(username || '').trim();
  const cleanPass = String(password || '');
  if (!cleanUser || !cleanPass) return null;

  // 1. Primary source: Neon DB `admin_users` table (scrypt-hashed passwords)
  if (hasDatabase()) {
    const sql = getSql();
    await ensureAdminUsersTable(sql);
    const [{ count }] = await sql`SELECT COUNT(*)::int AS count FROM admin_users`;

    if (count > 0) {
      const rows = await sql`
        SELECT *
        FROM admin_users
        WHERE LOWER(username) = LOWER(${cleanUser})
        LIMIT 1
      `;
      if (rows.length > 0 && verifyPasswordHash(cleanPass, rows[0].password_hash)) {
        await sql`UPDATE admin_users SET last_login_at = NOW() WHERE id = ${rows[0].id}`;
        return {
          ...mapAdminUserRow(rows[0]),
          last_login_at: new Date().toISOString(),
          auth_source: 'db',
        };
      }
      // Once DB users exist, never fall back to env password
      return null;
    }

    // 2. One-time migration from optional env vars only when admin_users table is empty
    const envUser = (process.env.ADMIN_USERNAME || '').trim();
    const envPass = process.env.ADMIN_PASSWORD || '';
    if (envUser && envPass && safeEqual(cleanUser.toLowerCase(), envUser.toLowerCase()) && safeEqual(cleanPass, envPass)) {
      const hash = hashPassword(cleanPass);
      const inserted = await sql`
        INSERT INTO admin_users (username, display_name, password_hash, role, last_login_at)
        VALUES (${envUser}, 'Store Owner', ${hash}, 'admin', NOW())
        ON CONFLICT (username) DO NOTHING
        RETURNING *
      `;
      if (inserted.length > 0) {
        return { ...mapAdminUserRow(inserted[0]), auth_source: 'db' };
      }
      const existing = await sql`SELECT * FROM admin_users WHERE LOWER(username) = LOWER(${envUser}) LIMIT 1`;
      if (existing.length > 0) return { ...mapAdminUserRow(existing[0]), auth_source: 'db' };
    }

    return null;
  }

  // 3. Fallback when DATABASE_URL is not configured at all
  const envUser = (process.env.ADMIN_USERNAME || '').trim();
  const envPass = process.env.ADMIN_PASSWORD || '';
  if (envUser && envPass && safeEqual(cleanUser.toLowerCase(), envUser.toLowerCase()) && safeEqual(cleanPass, envPass)) {
    return { id: null, username: envUser, display_name: 'Store Owner', email: '', role: 'admin', auth_source: 'env' };
  }

  return null;
}
