import {
  getSql,
  hasDatabase,
  mapProductRow,
  mapCompanyRow,
  mapCategoryRow,
  mapBrandRow,
  mapSettingsRow,
  mapAdminUserRow,
  ensureMetaTables,
  ensureAdminUsersTable,
  ensureSettingsColumns,
  DEFAULT_SETTINGS,
} from './db.js';
import {
  buildClearSessionCookie,
  buildSessionCookie,
  getAdminCount,
  getAdminSetupState,
  getVerifiedSession,
  hashPassword,
  isAuthSecretConfigured,
  signSessionToken,
  verifyAdminCredentials,
  verifyPasswordHash,
} from './auth.js';
import { getClientIp, isHttpsRequest } from './http.js';
import { checkRateLimit, clearRateLimit } from './rateLimit.js';

const USERNAME_RE = /^[a-zA-Z0-9._-]{3,80}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SAFE_DATA_IMAGE_RE = /^data:image\/(jpeg|jpg|png|webp|gif);base64,[a-zA-Z0-9+/=]+$/i;
const MAX_PRICE = 10000000;
const MAX_BULK_ITEMS = 500;

function sanitizeImageUrl(raw, maxLen = 650000) {
  const val = String(raw ?? '').trim();
  if (!val) return '';
  if (val.length > maxLen) {
    throw new Error('Image is too large. Please upload a smaller image or use an image URL.');
  }
  if (val.startsWith('/') && !val.startsWith('//')) return val;
  if (SAFE_DATA_IMAGE_RE.test(val)) return val;
  try {
    const u = new URL(val);
    if (u.protocol === 'https:' || u.protocol === 'http:') return val;
  } catch {
    // invalid URL
  }
  throw new Error('Invalid image URL. Only https://, http://, relative /images/ paths, or PNG/JPG/WEBP uploads are allowed.');
}

function sanitizeLinkUrl(raw) {
  const val = String(raw ?? '').trim();
  if (!val) return '';
  if (val.length > 500) throw new Error('Link URL is too long.');
  if (val.startsWith('#') || (val.startsWith('/') && !val.startsWith('//'))) return val;
  try {
    const u = new URL(val);
    if (u.protocol === 'https:' || u.protocol === 'http:') return val;
  } catch {
    // invalid URL
  }
  throw new Error('Invalid link URL. Only https://, http://, or #section links are allowed.');
}

function sanitizeMapsValue(raw) {
  const val = String(raw ?? '').trim();
  if (!val) return '';
  if (val.length > 500) throw new Error('Maps URL is too long.');
  if (/^https?:\/\//i.test(val)) {
    try {
      const u = new URL(val);
      if (u.protocol === 'https:' || u.protocol === 'http:') return val;
    } catch {
      throw new Error('Invalid Google Maps URL.');
    }
  }
  // Plain text address or lat,lng coordinates
  if (/[<>]/.test(val)) throw new Error('Invalid characters in Maps location.');
  return val;
}

function sanitizeSiteContent(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const cleaned = {};
  for (const [k, v] of Object.entries(raw)) {
    if (k.length > 64) continue;
    if (k === 'slideshow_slides') {
      if (!Array.isArray(v)) continue;
      if (v.length > 30) throw new Error('Maximum 30 slides allowed in slideshow.');
      cleaned.slideshow_slides = v.map((s, idx) => {
        if (!s || typeof s !== 'object') throw new Error('Invalid slide item.');
        return {
          id: String(s.id || `slide-${idx + 1}`).slice(0, 64),
          image_url: sanitizeImageUrl(s.image_url, 650000),
          title_en: String(s.title_en || '').trim().slice(0, 200),
          title_te: String(s.title_te || '').trim().slice(0, 200),
          subtitle_en: String(s.subtitle_en || '').trim().slice(0, 300),
          subtitle_te: String(s.subtitle_te || '').trim().slice(0, 300),
          link_url: sanitizeLinkUrl(s.link_url),
          sort_order: Number.isFinite(Number(s.sort_order)) ? Math.max(0, Math.min(999, Math.round(Number(s.sort_order)))) : idx + 1,
          is_active: s.is_active !== false,
        };
      });
    } else if (k === 'hero_image_url') {
      cleaned[k] = sanitizeImageUrl(v, 650000);
    } else if (typeof v === 'boolean') {
      cleaned[k] = v;
    } else if (typeof v === 'number') {
      cleaned[k] = Number.isFinite(v) ? Math.max(0, Math.min(60000, Math.round(v))) : 0;
    } else if (typeof v === 'string') {
      cleaned[k] = v.trim().slice(0, 1200);
    }
  }
  return cleaned;
}

function sanitizeProductInput(body, existing = null) {
  const name = String(body.name ?? existing?.name ?? '').trim().slice(0, 255);
  const category = String(body.category ?? existing?.category ?? '').trim().slice(0, 120);
  if (!name) throw new Error('Product name is required');
  if (!category) throw new Error('Category is required');

  const toNum = (v, fallback = 0) => {
    if (v === '' || v === null || v === undefined) return fallback;
    const n = Number(v);
    if (!Number.isFinite(n) || n < 0 || n > MAX_PRICE) return fallback;
    return Math.round(n * 100) / 100;
  };
  const toOptNum = (v, fallback = null) => {
    if (v === '' || v === null || v === undefined) return fallback;
    const n = Number(v);
    if (!Number.isFinite(n) || n < 0 || n > MAX_PRICE) return fallback;
    return Math.round(n * 100) / 100;
  };

  const mrp = toNum(body.mrp, existing?.mrp ?? 0);
  const dp = toNum(body.dp, existing?.dp ?? mrp);
  const selling_price = toNum(body.selling_price, existing?.selling_price ?? dp);
  const pv = toNum(body.pv, existing?.pv ?? 0);
  const rawSku = String(body.sku ?? existing?.sku ?? '').trim().slice(0, 64);
  const sku = rawSku || `PRD-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 900 + 100)}`;
  const rawCompany = String(body.company ?? existing?.company ?? '').trim().slice(0, 120);
  const fallbackSource = String(body.source ?? existing?.source ?? 'RCM').toUpperCase() === 'OTHER' ? 'OTHER' : 'RCM';
  const company = rawCompany || (fallbackSource === 'RCM' ? 'RCM' : 'Other');
  const source = company.toUpperCase() === 'RCM' ? 'RCM' : 'OTHER';
  const brand = String(body.brand ?? existing?.brand ?? '').trim().slice(0, 120);
  const image_url = sanitizeImageUrl(body.image_url ?? existing?.image_url ?? '', 650000);

  return {
    sku,
    name,
    name_te: String(body.name_te ?? existing?.name_te ?? '').trim().slice(0, 255),
    brand,
    company,
    category,
    sub_category: String(body.sub_category ?? existing?.sub_category ?? '').trim().slice(0, 120),
    source,
    pack_size: String(body.pack_size ?? existing?.pack_size ?? '').trim().slice(0, 64),
    mrp,
    dp,
    selling_price,
    pv,
    planned_from1: toOptNum(body.planned_from1, existing?.planned_from1 ?? null),
    planned_from2: toOptNum(body.planned_from2, existing?.planned_from2 ?? null),
    planned_to: toOptNum(body.planned_to, existing?.planned_to ?? null),
    image_url,
    description: String(body.description ?? existing?.description ?? '').trim().slice(0, 2000),
    in_stock: body.in_stock !== undefined ? Boolean(body.in_stock) : existing?.in_stock ?? true,
    is_featured: body.is_featured !== undefined ? Boolean(body.is_featured) : existing?.is_featured ?? false,
    show_on_store: body.show_on_store !== undefined ? Boolean(body.show_on_store) : existing?.show_on_store ?? true,
  };
}

export async function handleHealth() {
  if (!hasDatabase()) {
    return {
      status: 200,
      body: { ok: true, mode: 'local', databaseConnected: false, message: 'DATABASE_URL not set — running with bundled catalog.' },
    };
  }
  const rawUrl = String(process.env.DATABASE_URL || '').trim();
  if (/^jdbc:/i.test(rawUrl)) {
    return {
      status: 500,
      body: {
        ok: false,
        mode: 'neon',
        databaseConnected: false,
        code: 'INVALID_URL_FORMAT',
        error: 'DATABASE_URL starts with "jdbc:". Remove "jdbc:" so it starts with "postgresql://".',
      },
    };
  }
  if (!/^postgres(ql)?:\/\//i.test(rawUrl)) {
    return {
      status: 500,
      body: {
        ok: false,
        mode: 'neon',
        databaseConnected: false,
        code: 'INVALID_URL_FORMAT',
        error: 'DATABASE_URL must start with "postgresql://" (no surrounding quotes or spaces).',
      },
    };
  }
  if (/[?&]password=/i.test(rawUrl)) {
    return {
      status: 500,
      body: {
        ok: false,
        mode: 'neon',
        databaseConnected: false,
        code: 'URL_AUTH_FORMAT',
        error: 'DATABASE_URL has ?user=&password= query params. Use standard format: postgresql://USER:PASSWORD@HOST/neondb?sslmode=require',
      },
    };
  }
  try {
    const sql = getSql();
    const rows = await sql`SELECT COUNT(*)::int AS count FROM products`;
    return {
      status: 200,
      body: { ok: true, mode: 'neon', databaseConnected: true, productCount: rows[0]?.count ?? 0 },
    };
  } catch (err) {
    console.error('[health] DB error:', err?.code || '', err?.message || err);
    const pgCode = err?.code || '';
    const msg = String(err?.message || '').toLowerCase();
    const redactedMsg = String(err?.message || '')
      .replace(/postgres(ql)?:\/\/\S+/gi, '[redacted-url]')
      .replace(/password=[^\s&]+/gi, 'password=[redacted]')
      .replace(/npg_[a-zA-Z0-9]+/g, '[redacted]')
      .slice(0, 220);
    let code = 'DB_ERROR';
    let hint = 'Check Vercel DATABASE_URL (pooled postgresql:// string) and ensure db/neon_setup.sql was run in Neon SQL Editor.';
    if (pgCode === '42P01' || (msg.includes('relation') && msg.includes('does not exist'))) {
      code = 'MISSING_TABLE';
      hint = 'Connected to Neon, but table "products" does not exist yet. Run db/neon_setup.sql in Neon SQL Editor.';
    } else if (pgCode === '28P01' || msg.includes('password authentication failed')) {
      code = 'AUTH_FAILED';
      hint = 'Neon rejected the username/password in DATABASE_URL. Copy the fresh pooled connection string from Neon Dashboard and redeploy.';
    } else if (msg.includes('enotfound') || msg.includes('fetch failed')) {
      code = 'NETWORK_ERROR';
      hint = 'Could not reach the Neon host. Check that the hostname in DATABASE_URL is correct and Neon project is active.';
    } else if (msg.includes('channel')) {
      code = 'URL_PARAM_ERROR';
      hint = 'Remove &channel_binding=require / &channelBinding=require from DATABASE_URL (keep ?sslmode=require) and redeploy.';
    }
    return {
      status: 500,
      body: { ok: false, mode: 'neon', databaseConnected: false, code, pgCode: pgCode || undefined, error: hint, detail: redactedMsg || undefined },
    };
  }
}

export async function handleAuthLogin({ body, headers = {} }) {
  if (!isAuthSecretConfigured()) {
    return {
      status: 503,
      body: { error: 'Server security key AUTH_SECRET is not configured. Please set AUTH_SECRET (32+ random characters) in environment variables.' },
    };
  }

  const username = String(body?.username || '').trim().slice(0, 80);
  const password = String(body?.password || '');
  const ip = getClientIp(headers);
  const rlKey = `login:${ip}:${username.toLowerCase() || 'anon'}`;

  const rl = await checkRateLimit(rlKey, { maxAttempts: 10, windowMs: 15 * 60 * 1000 });
  if (!rl.allowed) {
    return {
      status: 429,
      headers: { 'Retry-After': String(rl.retryAfterSec) },
      body: { error: `Too many sign-in attempts. Please wait ${Math.ceil(rl.retryAfterSec / 60)} minute(s) and try again.` },
    };
  }

  if (hasDatabase()) {
    try {
      const setup = await getAdminSetupState();
      if (setup.needsSetup) {
        return {
          status: 409,
          body: { error: 'No admin account exists yet. Please complete first-time admin setup.', needsSetup: true },
        };
      }
    } catch {
      return { status: 500, body: { error: 'Database error during sign-in. Please try again.' } };
    }
  } else if (!(process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD)) {
    return {
      status: 503,
      body: { error: 'DATABASE_URL is not configured on the server.' },
    };
  }

  let user = null;
  try {
    user = await verifyAdminCredentials(username, password);
  } catch {
    return { status: 500, body: { error: 'Authentication service error. Please try again.' } };
  }

  if (!user) {
    return { status: 401, body: { error: 'Invalid username or password' } };
  }

  await clearRateLimit(rlKey);

  const token = signSessionToken({
    id: user.id ?? null,
    username: user.username,
    display_name: user.display_name,
    email: user.email || '',
    role: user.role === 'staff' ? 'staff' : 'admin',
    tv: Number(user.token_version ?? 1),
    auth_source: user.auth_source || 'db',
  });
  return {
    status: 200,
    headers: { 'Set-Cookie': buildSessionCookie(token, isHttpsRequest(headers)) },
    body: { ok: true, token, user },
  };
}

export async function handleAuthSetup({ body, headers = {} }) {
  if (!hasDatabase()) {
    return { status: 503, body: { error: 'DATABASE_URL is required to create a database admin account.' } };
  }
  if (!isAuthSecretConfigured()) {
    return { status: 503, body: { error: 'AUTH_SECRET (32+ random characters) must be configured before setup.' } };
  }

  const ip = getClientIp(headers);
  const rl = await checkRateLimit(`setup:${ip}`, { maxAttempts: 5, windowMs: 15 * 60 * 1000 });
  if (!rl.allowed) {
    return {
      status: 429,
      headers: { 'Retry-After': String(rl.retryAfterSec) },
      body: { error: 'Too many setup attempts. Please wait and try again.' },
    };
  }

  const username = String(body?.username || '').trim();
  const displayName = String(body?.display_name || username || 'Store Owner').trim().slice(0, 120);
  const email = String(body?.email || '').trim().slice(0, 180);
  const password = String(body?.password || '');

  if (!USERNAME_RE.test(username)) {
    return { status: 400, body: { error: 'Username must be 3–80 characters (letters, numbers, dot, underscore, or hyphen).' } };
  }
  if (email && !EMAIL_RE.test(email)) {
    return { status: 400, body: { error: 'Please enter a valid email address.' } };
  }
  if (password.length < 6 || password.length > 128) {
    return { status: 400, body: { error: 'Password must be between 6 and 128 characters.' } };
  }

  try {
    const sql = getSql();
    await ensureAdminUsersTable(sql);
    const count = await getAdminCount();
    if (count > 0) {
      return { status: 403, body: { error: 'Admin account is already set up. Please sign in normally.' } };
    }

    const passwordHash = hashPassword(password);
    const rows = await sql`
      INSERT INTO admin_users (username, display_name, email, password_hash, role, token_version, last_login_at)
      VALUES (${username}, ${displayName}, ${email}, ${passwordHash}, 'admin', 1, NOW())
      RETURNING *
    `;
    const user = { ...mapAdminUserRow(rows[0]), auth_source: 'db' };
    const token = signSessionToken({
      id: user.id,
      username: user.username,
      display_name: user.display_name,
      email: user.email,
      role: user.role,
      tv: 1,
      auth_source: 'db',
    });
    return {
      status: 201,
      headers: { 'Set-Cookie': buildSessionCookie(token, isHttpsRequest(headers)) },
      body: { ok: true, token, user },
    };
  } catch {
    return { status: 500, body: { error: 'Failed to create admin account.' } };
  }
}

export async function handleAuthLogout({ headers }) {
  return {
    status: 200,
    headers: { 'Set-Cookie': buildClearSessionCookie(isHttpsRequest(headers)) },
    body: { ok: true },
  };
}

export async function handleAuthMe({ headers }) {
  const setup = await getAdminSetupState();
  const user = await getVerifiedSession(headers);
  if (!user) {
    return {
      status: 200,
      body: {
        authenticated: false,
        databaseConnected: setup.databaseConnected,
        needsSetup: setup.needsSetup,
      },
    };
  }

  return {
    status: 200,
    body: {
      authenticated: true,
      databaseConnected: setup.databaseConnected,
      needsSetup: false,
      user: {
        id: user.id ?? null,
        username: user.username,
        display_name: user.display_name,
        email: user.email || '',
        role: user.role === 'staff' ? 'staff' : 'admin',
        last_login_at: user.last_login_at || null,
        auth_source: user.auth_source || 'db',
      },
    },
  };
}

export async function handleAdminProfile({ method, query = {}, body = {}, headers = {} }) {
  const session = await getVerifiedSession(headers);
  if (!session) return { status: 401, body: { error: 'Admin sign-in required' } };
  if (!hasDatabase()) {
    return { status: 503, body: { error: 'DATABASE_URL not configured. Connect Neon PostgreSQL to manage admin profiles.' } };
  }

  const sql = getSql();
  await ensureAdminUsersTable(sql);

  if (method === 'GET') {
    try {
      // IDOR / Least privilege: staff can only view their own profile; only admins see the full admin list
      if (session.role !== 'admin') {
        const ownRows = session.id
          ? await sql`SELECT * FROM admin_users WHERE id = ${Number(session.id)} LIMIT 1`
          : await sql`SELECT * FROM admin_users WHERE LOWER(username) = LOWER(${session.username}) LIMIT 1`;
        const me = ownRows.length > 0 ? mapAdminUserRow(ownRows[0]) : null;
        return { status: 200, body: { ok: true, profile: me, admins: me ? [me] : [] } };
      }

      const rows = await sql`SELECT * FROM admin_users ORDER BY created_at ASC, id ASC`;
      const admins = rows.map(mapAdminUserRow);
      const me =
        admins.find((a) => (session.id ? a.id === Number(session.id) : a.username.toLowerCase() === String(session.username).toLowerCase())) ||
        null;
      return { status: 200, body: { ok: true, profile: me, admins } };
    } catch {
      return { status: 500, body: { error: 'Failed to load profile.' } };
    }
  }

  if (method === 'PUT' || method === 'PATCH') {
    try {
      const curRows = session.id
        ? await sql`SELECT * FROM admin_users WHERE id = ${Number(session.id)} LIMIT 1`
        : await sql`SELECT * FROM admin_users WHERE LOWER(username) = LOWER(${session.username}) LIMIT 1`;
      if (curRows.length === 0) {
        return { status: 404, body: { error: 'Admin user record not found in database.' } };
      }
      const existing = curRows[0];
      const nextUsername = String(body.username ?? existing.username).trim();
      const nextDisplayName = String(body.display_name ?? existing.display_name ?? '').trim().slice(0, 120) || nextUsername;
      const nextEmail = String(body.email ?? existing.email ?? '').trim().slice(0, 180);

      if (!USERNAME_RE.test(nextUsername)) {
        return { status: 400, body: { error: 'Username must be 3–80 characters (letters, numbers, dot, underscore, or hyphen).' } };
      }
      if (nextEmail && !EMAIL_RE.test(nextEmail)) {
        return { status: 400, body: { error: 'Please enter a valid email address.' } };
      }

      const updated = await sql`
        UPDATE admin_users
        SET username = ${nextUsername},
            display_name = ${nextDisplayName},
            email = ${nextEmail}
        WHERE id = ${existing.id}
        RETURNING *
      `;
      const user = { ...mapAdminUserRow(updated[0]), auth_source: 'db' };
      const token = signSessionToken({
        id: user.id,
        username: user.username,
        display_name: user.display_name,
        email: user.email,
        role: user.role,
        tv: user.token_version,
        auth_source: 'db',
      });
      return {
        status: 200,
        headers: { 'Set-Cookie': buildSessionCookie(token, isHttpsRequest(headers)) },
        body: { ok: true, token, user },
      };
    } catch (err) {
      const isDup = String(err.message).toLowerCase().includes('duplicate') || String(err.message).includes('23505');
      return { status: isDup ? 409 : 400, body: { error: isDup ? 'That username is already taken.' : 'Could not update profile.' } };
    }
  }

  // Create another admin account (admin role strictly required)
  if (method === 'POST') {
    if (session.role !== 'admin') {
      return { status: 403, body: { error: 'Only admins can create admin accounts.' } };
    }
    const username = String(body.username || '').trim();
    const displayName = String(body.display_name || username).trim().slice(0, 120);
    const email = String(body.email || '').trim().slice(0, 180);
    const password = String(body.password || '');
    const role = String(body.role || 'admin').trim() === 'staff' ? 'staff' : 'admin';

    if (!USERNAME_RE.test(username)) {
      return { status: 400, body: { error: 'Username must be 3–80 characters (letters, numbers, dot, underscore, or hyphen).' } };
    }
    if (email && !EMAIL_RE.test(email)) {
      return { status: 400, body: { error: 'Please enter a valid email address.' } };
    }
    if (password.length < 6 || password.length > 128) {
      return { status: 400, body: { error: 'Password must be between 6 and 128 characters.' } };
    }

    try {
      const hash = hashPassword(password);
      const rows = await sql`
        INSERT INTO admin_users (username, display_name, email, password_hash, role, token_version)
        VALUES (${username}, ${displayName}, ${email}, ${hash}, ${role}, 1)
        RETURNING *
      `;
      return { status: 201, body: { ok: true, admin: mapAdminUserRow(rows[0]) } };
    } catch (err) {
      const isDup = String(err.message).toLowerCase().includes('duplicate') || String(err.message).includes('23505');
      return { status: isDup ? 409 : 400, body: { error: isDup ? 'An admin with this username already exists.' : 'Could not create account.' } };
    }
  }

  if (method === 'DELETE') {
    if (session.role !== 'admin') {
      return { status: 403, body: { error: 'Only admins can delete admin accounts.' } };
    }
    const targetId = Number(query.id || body.id);
    if (!targetId || !Number.isInteger(targetId)) return { status: 400, body: { error: 'Valid admin id is required.' } };
    try {
      const [{ count }] = await sql`SELECT COUNT(*)::int AS count FROM admin_users`;
      if (count <= 1) {
        return { status: 400, body: { error: 'Cannot delete the last remaining admin account.' } };
      }
      if (session.id && Number(session.id) === targetId) {
        return { status: 400, body: { error: 'You cannot delete the account you are currently signed in with.' } };
      }
      const deleted = await sql`DELETE FROM admin_users WHERE id = ${targetId} RETURNING id`;
      if (deleted.length === 0) return { status: 404, body: { error: 'Admin account not found.' } };
      return { status: 200, body: { ok: true, deletedId: targetId } };
    } catch {
      return { status: 500, body: { error: 'Failed to delete admin account.' } };
    }
  }

  return { status: 405, body: { error: `Method ${method} not allowed` } };
}

export async function handleAdminPassword({ method, body = {}, headers = {} }) {
  if (method !== 'PUT' && method !== 'POST' && method !== 'PATCH') {
    return { status: 405, body: { error: 'POST or PUT required' } };
  }
  const session = await getVerifiedSession(headers);
  if (!session) return { status: 401, body: { error: 'Admin sign-in required' } };
  if (!hasDatabase()) {
    return { status: 503, body: { error: 'DATABASE_URL not configured. Connect Neon PostgreSQL to update passwords.' } };
  }

  const ip = getClientIp(headers);
  const rl = await checkRateLimit(`pw:${ip}:${session.id || session.username}`, { maxAttempts: 8, windowMs: 15 * 60 * 1000 });
  if (!rl.allowed) {
    return {
      status: 429,
      headers: { 'Retry-After': String(rl.retryAfterSec) },
      body: { error: 'Too many password change attempts. Please wait and try again.' },
    };
  }

  const sql = getSql();
  await ensureAdminUsersTable(sql);

  const targetUserId = body.target_id ? Number(body.target_id) : null;
  const newPassword = String(body.new_password || '');
  const currentPassword = String(body.current_password || '');

  if (newPassword.length < 6 || newPassword.length > 128) {
    return { status: 400, body: { error: 'New password must be between 6 and 128 characters.' } };
  }

  try {
    // Admin resetting another admin user's password directly (revokes all their old sessions!)
    if (targetUserId && (!session.id || targetUserId !== Number(session.id))) {
      if (session.role !== 'admin') {
        return { status: 403, body: { error: 'Only admins can reset another user password.' } };
      }
      const targetRows = await sql`SELECT id, username FROM admin_users WHERE id = ${targetUserId} LIMIT 1`;
      if (targetRows.length === 0) return { status: 404, body: { error: 'Target admin account not found.' } };
      const newHash = hashPassword(newPassword);
      await sql`
        UPDATE admin_users
        SET password_hash = ${newHash},
            token_version = token_version + 1
        WHERE id = ${targetUserId}
      `;
      return { status: 200, body: { ok: true, message: `Password reset for ${targetRows[0].username}. Their old sessions have been signed out.` } };
    }

    // Current admin updating their own password (requires current password)
    if (!currentPassword) {
      return { status: 400, body: { error: 'Please enter your current password.' } };
    }

    const curRows = session.id
      ? await sql`SELECT * FROM admin_users WHERE id = ${Number(session.id)} LIMIT 1`
      : await sql`SELECT * FROM admin_users WHERE LOWER(username) = LOWER(${session.username}) LIMIT 1`;
    if (curRows.length === 0) {
      return { status: 404, body: { error: 'Admin account not found in database.' } };
    }
    if (!verifyPasswordHash(currentPassword, curRows[0].password_hash)) {
      return { status: 401, body: { error: 'Current password is incorrect.' } };
    }

    const newHash = hashPassword(newPassword);
    const updatedRows = await sql`
      UPDATE admin_users
      SET password_hash = ${newHash},
          token_version = token_version + 1
      WHERE id = ${curRows[0].id}
      RETURNING *
    `;
    const user = { ...mapAdminUserRow(updatedRows[0]), auth_source: 'db' };
    // Re-issue a fresh session cookie/token so this device stays signed in while older sessions are revoked
    const token = signSessionToken({
      id: user.id,
      username: user.username,
      display_name: user.display_name,
      email: user.email,
      role: user.role,
      tv: user.token_version,
      auth_source: 'db',
    });
    return {
      status: 200,
      headers: { 'Set-Cookie': buildSessionCookie(token, isHttpsRequest(headers)) },
      body: { ok: true, token, message: 'Password updated successfully. Other devices have been signed out.' },
    };
  } catch {
    return { status: 500, body: { error: 'Failed to update password.' } };
  }
}

export async function handleGetSettings() {
  if (!hasDatabase()) {
    return { status: 200, body: { mode: 'local', settings: DEFAULT_SETTINGS } };
  }
  try {
    const sql = getSql();
    await ensureSettingsColumns(sql);
    const rows = await sql`SELECT * FROM store_settings WHERE id = 1 LIMIT 1`;
    return { status: 200, body: { mode: 'neon', settings: mapSettingsRow(rows[0]) } };
  } catch (err) {
    return { status: 500, body: { error: `Failed to fetch store settings: ${err.message}` } };
  }
}

export async function handleUpdateSettings({ body, headers }) {
  const session = await getVerifiedSession(headers);
  if (!session) return { status: 401, body: { error: 'Admin sign-in required' } };
  if (session.role !== 'admin') return { status: 403, body: { error: 'Only admins can update store settings.' } };
  if (!hasDatabase()) {
    return { status: 503, body: { error: 'DATABASE_URL not configured. Connect Neon PostgreSQL to save cloud settings.' } };
  }
  try {
    const sql = getSql();
    await ensureSettingsColumns(sql);
    const curRows = await sql`SELECT * FROM store_settings WHERE id = 1 LIMIT 1`;
    const cur = mapSettingsRow(curRows[0]);
    const logo_url = sanitizeImageUrl(body.logo_url ?? cur.logo_url ?? '', 650000);
    const maps_url = sanitizeMapsValue(body.maps_url ?? cur.maps_url ?? '');
    const rawContent = body.site_content !== undefined ? body.site_content : cur.site_content;
    const site_content = sanitizeSiteContent(rawContent);
    if (JSON.stringify(site_content).length > 2200000) {
      return { status: 400, body: { error: 'Page content / slideshow images are too large. Please compress images or use image URLs.' } };
    }
    const next = {
      store_name_en: String(body.store_name_en ?? cur.store_name_en).trim().slice(0, 200),
      store_name_te: String(body.store_name_te ?? cur.store_name_te).trim().slice(0, 200),
      powered_by_en: String(body.powered_by_en ?? cur.powered_by_en).trim().slice(0, 200),
      powered_by_te: String(body.powered_by_te ?? cur.powered_by_te).trim().slice(0, 200),
      logo_url,
      tagline_en: String(body.tagline_en ?? cur.tagline_en).trim().slice(0, 255),
      tagline_te: String(body.tagline_te ?? cur.tagline_te).trim().slice(0, 255),
      owner_name_en: String(body.owner_name_en ?? cur.owner_name_en).trim().slice(0, 120),
      owner_name_te: String(body.owner_name_te ?? cur.owner_name_te).trim().slice(0, 120),
      phone: String(body.phone ?? cur.phone).trim().slice(0, 40),
      whatsapp: String(body.whatsapp ?? cur.whatsapp).replace(/\D/g, '').slice(0, 20),
      address_en: String(body.address_en ?? cur.address_en).trim().slice(0, 500),
      address_te: String(body.address_te ?? cur.address_te).trim().slice(0, 500),
      maps_url,
      hours_en: String(body.hours_en ?? cur.hours_en).trim(),
      hours_te: String(body.hours_te ?? cur.hours_te).trim(),
      announcement_en: String(body.announcement_en ?? cur.announcement_en).trim(),
      announcement_te: String(body.announcement_te ?? cur.announcement_te).trim(),
      show_dp_public: body.show_dp_public !== undefined ? Boolean(body.show_dp_public) : cur.show_dp_public,
      show_pv_public: body.show_pv_public !== undefined ? Boolean(body.show_pv_public) : cur.show_pv_public,
      default_lang: (body.default_lang ?? cur.default_lang) === 'te' ? 'te' : 'en',
      home_delivery_enabled: body.home_delivery_enabled !== undefined ? Boolean(body.home_delivery_enabled) : cur.home_delivery_enabled,
      price_list_note: String(body.price_list_note ?? cur.price_list_note).trim(),
      site_content,
    };

    const rows = await sql`
      INSERT INTO store_settings (
        id, store_name_en, store_name_te, powered_by_en, powered_by_te, logo_url, tagline_en, tagline_te,
        owner_name_en, owner_name_te, phone, whatsapp, address_en, address_te, maps_url,
        hours_en, hours_te, announcement_en, announcement_te,
        show_dp_public, show_pv_public, default_lang, home_delivery_enabled, price_list_note, site_content
      ) VALUES (
        1, ${next.store_name_en}, ${next.store_name_te}, ${next.powered_by_en}, ${next.powered_by_te}, ${next.logo_url}, ${next.tagline_en}, ${next.tagline_te},
        ${next.owner_name_en}, ${next.owner_name_te}, ${next.phone}, ${next.whatsapp}, ${next.address_en}, ${next.address_te}, ${next.maps_url},
        ${next.hours_en}, ${next.hours_te}, ${next.announcement_en}, ${next.announcement_te},
        ${next.show_dp_public}, ${next.show_pv_public}, ${next.default_lang}, ${next.home_delivery_enabled}, ${next.price_list_note}, ${JSON.stringify(next.site_content)}::jsonb
      )
      ON CONFLICT (id) DO UPDATE SET
        store_name_en = EXCLUDED.store_name_en,
        store_name_te = EXCLUDED.store_name_te,
        powered_by_en = EXCLUDED.powered_by_en,
        powered_by_te = EXCLUDED.powered_by_te,
        logo_url = EXCLUDED.logo_url,
        tagline_en = EXCLUDED.tagline_en,
        tagline_te = EXCLUDED.tagline_te,
        owner_name_en = EXCLUDED.owner_name_en,
        owner_name_te = EXCLUDED.owner_name_te,
        phone = EXCLUDED.phone,
        whatsapp = EXCLUDED.whatsapp,
        address_en = EXCLUDED.address_en,
        address_te = EXCLUDED.address_te,
        maps_url = EXCLUDED.maps_url,
        hours_en = EXCLUDED.hours_en,
        hours_te = EXCLUDED.hours_te,
        announcement_en = EXCLUDED.announcement_en,
        announcement_te = EXCLUDED.announcement_te,
        show_dp_public = EXCLUDED.show_dp_public,
        show_pv_public = EXCLUDED.show_pv_public,
        default_lang = EXCLUDED.default_lang,
        home_delivery_enabled = EXCLUDED.home_delivery_enabled,
        price_list_note = EXCLUDED.price_list_note,
        site_content = EXCLUDED.site_content
      RETURNING *
    `;

    return { status: 200, body: { ok: true, settings: mapSettingsRow(rows[0]) } };
  } catch (err) {
    return { status: 500, body: { error: err.message } };
  }
}

export async function handleProducts({ method, query = {}, body = {}, headers = {} }) {
  const session = await getVerifiedSession(headers);
  const isAdmin = Boolean(session);
  const id = query.id ? Number(query.id) : null;

  if (!hasDatabase()) {
    if (method === 'GET') {
      return { status: 200, body: { mode: 'local', products: [], message: 'DATABASE_URL not set; frontend uses bundled catalog.' } };
    }
    return { status: 503, body: { error: 'DATABASE_URL not configured. Connect Neon PostgreSQL to persist changes.' } };
  }

  const sql = getSql();
  await ensureMetaTables(sql);

  if (method === 'GET') {
    try {
      const settingsRows = await sql`SELECT show_dp_public, show_pv_public FROM store_settings WHERE id = 1 LIMIT 1`;
      const showDpPublic = Boolean(settingsRows[0]?.show_dp_public);
      const showPvPublic = Boolean(settingsRows[0]?.show_pv_public);
      const includeAll = isAdmin && query.includeHidden === 'true';

      const rows = includeAll
        ? await sql`SELECT * FROM products ORDER BY is_featured DESC, category ASC, name ASC`
        : await sql`SELECT * FROM products WHERE show_on_store = TRUE ORDER BY is_featured DESC, category ASC, name ASC`;

      const products = rows.map((row) => {
        const p = mapProductRow(row);
        if (!isAdmin && !showDpPublic) {
          delete p.dp;
          delete p.planned_from1;
          delete p.planned_from2;
          delete p.planned_to;
        }
        if (!isAdmin && !showPvPublic) {
          delete p.pv;
        }
        return p;
      });

      return { status: 200, body: { mode: 'neon', products } };
    } catch (err) {
      return { status: 500, body: { error: `Database query failed: ${err.message}` } };
    }
  }

  if (!isAdmin) {
    return { status: 401, body: { error: 'Admin sign-in required' } };
  }

  if (method === 'POST') {
    try {
      const item = sanitizeProductInput(body);
      const rows = await sql`
        INSERT INTO products (
          sku, name, name_te, brand, company, category, sub_category, source, pack_size,
          mrp, dp, selling_price, pv, planned_from1, planned_from2, planned_to,
          image_url, description, in_stock, is_featured, show_on_store
        ) VALUES (
          ${item.sku}, ${item.name}, ${item.name_te}, ${item.brand}, ${item.company}, ${item.category}, ${item.sub_category},
          ${item.source}, ${item.pack_size}, ${item.mrp}, ${item.dp}, ${item.selling_price}, ${item.pv},
          ${item.planned_from1}, ${item.planned_from2}, ${item.planned_to},
          ${item.image_url}, ${item.description}, ${item.in_stock}, ${item.is_featured}, ${item.show_on_store}
        )
        RETURNING *
      `;
      return { status: 201, body: { ok: true, product: mapProductRow(rows[0]) } };
    } catch (err) {
      const isDup = String(err.message).toLowerCase().includes('duplicate') || String(err.message).includes('23505');
      return { status: isDup ? 409 : 400, body: { error: isDup ? 'A product with this SKU already exists' : err.message } };
    }
  }

  if (method === 'PUT' || method === 'PATCH') {
    const targetId = id || Number(body.id);
    if (!targetId) return { status: 400, body: { error: 'Product id is required' } };
    try {
      const curRows = await sql`SELECT * FROM products WHERE id = ${targetId} LIMIT 1`;
      if (curRows.length === 0) return { status: 404, body: { error: 'Product not found' } };
      const existing = mapProductRow(curRows[0]);
      const item = sanitizeProductInput(body, existing);
      const rows = await sql`
        UPDATE products SET
          sku = ${item.sku},
          name = ${item.name},
          name_te = ${item.name_te},
          brand = ${item.brand},
          company = ${item.company},
          category = ${item.category},
          sub_category = ${item.sub_category},
          source = ${item.source},
          pack_size = ${item.pack_size},
          mrp = ${item.mrp},
          dp = ${item.dp},
          selling_price = ${item.selling_price},
          pv = ${item.pv},
          planned_from1 = ${item.planned_from1},
          planned_from2 = ${item.planned_from2},
          planned_to = ${item.planned_to},
          image_url = ${item.image_url},
          description = ${item.description},
          in_stock = ${item.in_stock},
          is_featured = ${item.is_featured},
          show_on_store = ${item.show_on_store}
        WHERE id = ${targetId}
        RETURNING *
      `;
      return { status: 200, body: { ok: true, product: mapProductRow(rows[0]) } };
    } catch (err) {
      const isDup = String(err.message).toLowerCase().includes('duplicate') || String(err.message).includes('23505');
      return { status: isDup ? 409 : 400, body: { error: isDup ? 'A product with this SKU already exists' : err.message } };
    }
  }

  if (method === 'DELETE') {
    if (session.role !== 'admin') {
      return { status: 403, body: { error: 'Only admins can delete products.' } };
    }
    const targetId = id || Number(body.id);
    if (!targetId) return { status: 400, body: { error: 'Product id is required' } };
    try {
      const rows = await sql`DELETE FROM products WHERE id = ${targetId} RETURNING id`;
      if (rows.length === 0) return { status: 404, body: { error: 'Product not found' } };
      return { status: 200, body: { ok: true, deletedId: targetId } };
    } catch (err) {
      return { status: 500, body: { error: err.message } };
    }
  }

  return { status: 405, body: { error: `Method ${method} not allowed` } };
}

export async function handleProductsBulk({ method, body = {}, headers = {} }) {
  if (method !== 'POST') return { status: 405, body: { error: 'POST required' } };
  const session = await getVerifiedSession(headers);
  if (!session) return { status: 401, body: { error: 'Admin sign-in required' } };
  if (session.role !== 'admin') return { status: 403, body: { error: 'Only admins can bulk import products.' } };
  if (!hasDatabase()) return { status: 503, body: { error: 'DATABASE_URL not configured' } };

  const items = Array.isArray(body.products) ? body.products : [];
  if (items.length === 0) return { status: 400, body: { error: 'No products provided' } };
  if (items.length > MAX_BULK_ITEMS) {
    return { status: 400, body: { error: `Maximum ${MAX_BULK_ITEMS} products allowed per import batch.` } };
  }

  const sql = getSql();
  await ensureMetaTables(sql);
  let upserted = 0;
  try {
    for (const rawItem of items) {
      const item = sanitizeProductInput(rawItem);
      await sql`
        INSERT INTO products (
          sku, name, name_te, brand, company, category, sub_category, source, pack_size,
          mrp, dp, selling_price, pv, planned_from1, planned_from2, planned_to,
          image_url, description, in_stock, is_featured, show_on_store
        ) VALUES (
          ${item.sku}, ${item.name}, ${item.name_te}, ${item.brand}, ${item.company}, ${item.category}, ${item.sub_category},
          ${item.source}, ${item.pack_size}, ${item.mrp}, ${item.dp}, ${item.selling_price}, ${item.pv},
          ${item.planned_from1}, ${item.planned_from2}, ${item.planned_to},
          ${item.image_url}, ${item.description}, ${item.in_stock}, ${item.is_featured}, ${item.show_on_store}
        )
        ON CONFLICT (sku) DO UPDATE SET
          name = EXCLUDED.name,
          name_te = EXCLUDED.name_te,
          brand = EXCLUDED.brand,
          company = EXCLUDED.company,
          category = EXCLUDED.category,
          sub_category = EXCLUDED.sub_category,
          source = EXCLUDED.source,
          pack_size = EXCLUDED.pack_size,
          mrp = EXCLUDED.mrp,
          dp = EXCLUDED.dp,
          selling_price = EXCLUDED.selling_price,
          pv = EXCLUDED.pv,
          image_url = COALESCE(NULLIF(EXCLUDED.image_url, ''), products.image_url),
          description = EXCLUDED.description,
          in_stock = EXCLUDED.in_stock,
          is_featured = EXCLUDED.is_featured,
          show_on_store = EXCLUDED.show_on_store
      `;
      upserted++;
    }
    return { status: 200, body: { ok: true, upserted } };
  } catch (err) {
    return { status: 400, body: { error: err.message, upserted } };
  }
}

function sanitizeCompanyInput(body, existing = null) {
  const name = String(body.name ?? existing?.name ?? '').trim();
  if (!name) throw new Error('Company name is required');
  if (name.length > 120) throw new Error('Company name must be 120 characters or fewer');

  const logo_url = sanitizeImageUrl(body.logo_url ?? existing?.logo_url ?? '', 650000);
  const rawSort = body.sort_order ?? existing?.sort_order ?? 0;
  const sort_order = Number.isFinite(Number(rawSort)) ? Math.max(-9999, Math.min(9999, Math.round(Number(rawSort)))) : 0;

  return {
    name,
    name_te: String(body.name_te ?? existing?.name_te ?? '').trim().slice(0, 120),
    description: String(body.description ?? existing?.description ?? '').trim().slice(0, 1000),
    logo_url,
    sort_order,
    is_active: body.is_active !== undefined ? Boolean(body.is_active) : existing?.is_active ?? true,
  };
}

export async function handleCompanies({ method, query = {}, body = {}, headers = {} }) {
  const session = await getVerifiedSession(headers);
  const isAdmin = Boolean(session);
  const id = query.id ? Number(query.id) : null;

  if (!hasDatabase()) {
    if (method === 'GET') {
      return { status: 200, body: { mode: 'local', companies: [] } };
    }
    return { status: 503, body: { error: 'DATABASE_URL not configured. Connect Neon PostgreSQL to persist companies.' } };
  }

  const sql = getSql();
  await ensureMetaTables(sql);

  if (method === 'GET') {
    try {
      const includeAll = isAdmin && query.includeInactive === 'true';
      const rows = includeAll
        ? await sql`
            SELECT co.*,
              COUNT(DISTINCT p.id)::int AS product_count,
              COUNT(DISTINCT b.id)::int AS brand_count
            FROM companies co
            LEFT JOIN products p ON p.company = co.name
            LEFT JOIN brands b ON b.company = co.name
            GROUP BY co.id
            ORDER BY co.sort_order ASC, co.name ASC
          `
        : await sql`
            SELECT co.*,
              COUNT(DISTINCT p.id) FILTER (WHERE p.show_on_store = TRUE)::int AS product_count,
              COUNT(DISTINCT b.id) FILTER (WHERE b.is_active = TRUE)::int AS brand_count
            FROM companies co
            LEFT JOIN products p ON p.company = co.name
            LEFT JOIN brands b ON b.company = co.name
            WHERE co.is_active = TRUE
            GROUP BY co.id
            ORDER BY co.sort_order ASC, co.name ASC
          `;
      return { status: 200, body: { mode: 'neon', companies: rows.map(mapCompanyRow) } };
    } catch (err) {
      return { status: 500, body: { error: `Failed to fetch companies: ${err.message}` } };
    }
  }

  if (!isAdmin) {
    return { status: 401, body: { error: 'Admin sign-in required' } };
  }

  if (method === 'POST') {
    try {
      const item = sanitizeCompanyInput(body);
      const rows = await sql`
        INSERT INTO companies (name, name_te, description, logo_url, sort_order, is_active)
        VALUES (${item.name}, ${item.name_te}, ${item.description}, ${item.logo_url}, ${item.sort_order}, ${item.is_active})
        RETURNING *
      `;
      return { status: 201, body: { ok: true, company: mapCompanyRow({ ...rows[0], product_count: 0, brand_count: 0 }) } };
    } catch (err) {
      const isDup = String(err.message).toLowerCase().includes('duplicate') || String(err.message).includes('23505');
      return { status: isDup ? 409 : 400, body: { error: isDup ? 'A company with this name already exists' : err.message } };
    }
  }

  if (method === 'PUT' || method === 'PATCH') {
    const targetId = id || Number(body.id);
    if (!targetId) return { status: 400, body: { error: 'Company id is required' } };
    try {
      const curRows = await sql`SELECT * FROM companies WHERE id = ${targetId} LIMIT 1`;
      if (curRows.length === 0) return { status: 404, body: { error: 'Company not found' } };
      const existing = mapCompanyRow(curRows[0]);
      const item = sanitizeCompanyInput(body, existing);

      const rows = await sql`
        UPDATE companies SET
          name = ${item.name},
          name_te = ${item.name_te},
          description = ${item.description},
          logo_url = ${item.logo_url},
          sort_order = ${item.sort_order},
          is_active = ${item.is_active}
        WHERE id = ${targetId}
        RETURNING *
      `;

      // Keep products & brands aligned when a company is renamed
      if (existing.name !== item.name) {
        const nextSource = item.name.toUpperCase() === 'RCM' ? 'RCM' : 'OTHER';
        await sql`UPDATE products SET company = ${item.name}, source = ${nextSource} WHERE company = ${existing.name}`;
        await sql`UPDATE brands SET company = ${item.name}, source = ${nextSource} WHERE company = ${existing.name}`;
      }

      const [{ pcnt }] = await sql`SELECT COUNT(*)::int AS pcnt FROM products WHERE company = ${item.name}`;
      const [{ bcnt }] = await sql`SELECT COUNT(*)::int AS bcnt FROM brands WHERE company = ${item.name}`;
      return { status: 200, body: { ok: true, company: mapCompanyRow({ ...rows[0], product_count: pcnt, brand_count: bcnt }) } };
    } catch (err) {
      const isDup = String(err.message).toLowerCase().includes('duplicate') || String(err.message).includes('23505');
      return { status: isDup ? 409 : 400, body: { error: isDup ? 'Another company already uses this name' : err.message } };
    }
  }

  if (method === 'DELETE') {
    if (session.role !== 'admin') {
      return { status: 403, body: { error: 'Only admins can delete companies.' } };
    }
    const targetId = id || Number(body.id);
    if (!targetId) return { status: 400, body: { error: 'Company id is required' } };
    try {
      const curRows = await sql`SELECT * FROM companies WHERE id = ${targetId} LIMIT 1`;
      if (curRows.length === 0) return { status: 404, body: { error: 'Company not found' } };
      const existing = curRows[0];
      const [{ cnt }] = await sql`SELECT COUNT(*)::int AS cnt FROM products WHERE company = ${existing.name}`;
      if (cnt > 0) {
        return {
          status: 409,
          body: { error: `Cannot delete "${existing.name}" because ${cnt} product(s) still use it. Move or delete those products first.` },
        };
      }
      await sql`DELETE FROM companies WHERE id = ${targetId}`;
      return { status: 200, body: { ok: true, deletedId: targetId } };
    } catch (err) {
      return { status: 500, body: { error: err.message } };
    }
  }

  return { status: 405, body: { error: `Method ${method} not allowed` } };
}

function sanitizeCategoryInput(body, existing = null) {
  const name = String(body.name ?? existing?.name ?? '').trim();
  if (!name) throw new Error('Category name is required');
  if (name.length > 120) throw new Error('Category name must be 120 characters or fewer');

  const image_url = sanitizeImageUrl(body.image_url ?? existing?.image_url ?? '', 650000);
  const rawSort = body.sort_order ?? existing?.sort_order ?? 0;
  const sort_order = Number.isFinite(Number(rawSort)) ? Math.max(-9999, Math.min(9999, Math.round(Number(rawSort)))) : 0;

  return {
    name,
    name_te: String(body.name_te ?? existing?.name_te ?? '').trim().slice(0, 120),
    description: String(body.description ?? existing?.description ?? '').trim().slice(0, 1000),
    image_url,
    sort_order,
    is_active: body.is_active !== undefined ? Boolean(body.is_active) : existing?.is_active ?? true,
  };
}

function sanitizeBrandInput(body, existing = null) {
  const name = String(body.name ?? existing?.name ?? '').trim();
  if (!name) throw new Error('Brand name is required');
  if (name.length > 120) throw new Error('Brand name must be 120 characters or fewer');

  const logo_url = sanitizeImageUrl(body.logo_url ?? existing?.logo_url ?? '', 650000);
  const rawCompany = String(body.company ?? existing?.company ?? '').trim().slice(0, 120);
  const rawSource = String(body.source ?? existing?.source ?? '').toUpperCase();
  const company = rawCompany || (rawSource === 'OTHER' ? 'Other' : 'RCM');
  const source = company.toUpperCase() === 'RCM' ? 'RCM' : 'OTHER';

  return {
    name,
    name_te: String(body.name_te ?? existing?.name_te ?? '').trim().slice(0, 120),
    company,
    source,
    description: String(body.description ?? existing?.description ?? '').trim().slice(0, 1000),
    logo_url,
    is_active: body.is_active !== undefined ? Boolean(body.is_active) : existing?.is_active ?? true,
  };
}

export async function handleCategories({ method, query = {}, body = {}, headers = {} }) {
  const session = await getVerifiedSession(headers);
  const isAdmin = Boolean(session);
  const id = query.id ? Number(query.id) : null;

  if (!hasDatabase()) {
    if (method === 'GET') {
      return { status: 200, body: { mode: 'local', categories: [] } };
    }
    return { status: 503, body: { error: 'DATABASE_URL not configured. Connect Neon PostgreSQL to persist categories.' } };
  }

  const sql = getSql();
  await ensureMetaTables(sql);

  if (method === 'GET') {
    try {
      const includeAll = isAdmin && query.includeInactive === 'true';
      const rows = includeAll
        ? await sql`
            SELECT c.*, COUNT(p.id)::int AS product_count
            FROM categories c
            LEFT JOIN products p ON p.category = c.name
            GROUP BY c.id
            ORDER BY c.sort_order ASC, c.name ASC
          `
        : await sql`
            SELECT c.*, COUNT(p.id) FILTER (WHERE p.show_on_store = TRUE)::int AS product_count
            FROM categories c
            LEFT JOIN products p ON p.category = c.name
            WHERE c.is_active = TRUE
            GROUP BY c.id
            ORDER BY c.sort_order ASC, c.name ASC
          `;
      return { status: 200, body: { mode: 'neon', categories: rows.map(mapCategoryRow) } };
    } catch (err) {
      return { status: 500, body: { error: `Failed to fetch categories: ${err.message}` } };
    }
  }

  if (!isAdmin) {
    return { status: 401, body: { error: 'Admin sign-in required' } };
  }

  if (method === 'POST') {
    try {
      const item = sanitizeCategoryInput(body);
      const rows = await sql`
        INSERT INTO categories (name, name_te, description, image_url, sort_order, is_active)
        VALUES (${item.name}, ${item.name_te}, ${item.description}, ${item.image_url}, ${item.sort_order}, ${item.is_active})
        RETURNING *
      `;
      return { status: 201, body: { ok: true, category: mapCategoryRow({ ...rows[0], product_count: 0 }) } };
    } catch (err) {
      const isDup = String(err.message).toLowerCase().includes('duplicate') || String(err.message).includes('23505');
      return { status: isDup ? 409 : 400, body: { error: isDup ? 'A category with this name already exists' : err.message } };
    }
  }

  if (method === 'PUT' || method === 'PATCH') {
    const targetId = id || Number(body.id);
    if (!targetId) return { status: 400, body: { error: 'Category id is required' } };
    try {
      const curRows = await sql`SELECT * FROM categories WHERE id = ${targetId} LIMIT 1`;
      if (curRows.length === 0) return { status: 404, body: { error: 'Category not found' } };
      const existing = mapCategoryRow(curRows[0]);
      const item = sanitizeCategoryInput(body, existing);

      const rows = await sql`
        UPDATE categories SET
          name = ${item.name},
          name_te = ${item.name_te},
          description = ${item.description},
          image_url = ${item.image_url},
          sort_order = ${item.sort_order},
          is_active = ${item.is_active}
        WHERE id = ${targetId}
        RETURNING *
      `;

      // Keep products aligned when a category is renamed
      if (existing.name !== item.name) {
        await sql`UPDATE products SET category = ${item.name} WHERE category = ${existing.name}`;
      }

      const [{ cnt }] = await sql`SELECT COUNT(*)::int AS cnt FROM products WHERE category = ${item.name}`;
      return { status: 200, body: { ok: true, category: mapCategoryRow({ ...rows[0], product_count: cnt }) } };
    } catch (err) {
      const isDup = String(err.message).toLowerCase().includes('duplicate') || String(err.message).includes('23505');
      return { status: isDup ? 409 : 400, body: { error: isDup ? 'Another category already uses this name' : err.message } };
    }
  }

  if (method === 'DELETE') {
    if (session.role !== 'admin') {
      return { status: 403, body: { error: 'Only admins can delete products.' } };
    }
    const targetId = id || Number(body.id);
    if (!targetId) return { status: 400, body: { error: 'Category id is required' } };
    try {
      const curRows = await sql`SELECT * FROM categories WHERE id = ${targetId} LIMIT 1`;
      if (curRows.length === 0) return { status: 404, body: { error: 'Category not found' } };
      const existing = curRows[0];
      const [{ cnt }] = await sql`SELECT COUNT(*)::int AS cnt FROM products WHERE category = ${existing.name}`;
      if (cnt > 0) {
        return {
          status: 409,
          body: { error: `Cannot delete "${existing.name}" because ${cnt} product(s) still use it. Move or delete those products first.` },
        };
      }
      await sql`DELETE FROM categories WHERE id = ${targetId}`;
      return { status: 200, body: { ok: true, deletedId: targetId } };
    } catch (err) {
      return { status: 500, body: { error: err.message } };
    }
  }

  return { status: 405, body: { error: `Method ${method} not allowed` } };
}

export async function handleBrands({ method, query = {}, body = {}, headers = {} }) {
  const session = await getVerifiedSession(headers);
  const isAdmin = Boolean(session);
  const id = query.id ? Number(query.id) : null;

  if (!hasDatabase()) {
    if (method === 'GET') {
      return { status: 200, body: { mode: 'local', brands: [] } };
    }
    return { status: 503, body: { error: 'DATABASE_URL not configured. Connect Neon PostgreSQL to persist brands.' } };
  }

  const sql = getSql();
  await ensureMetaTables(sql);

  if (method === 'GET') {
    try {
      const includeAll = isAdmin && query.includeInactive === 'true';
      const rows = includeAll
        ? await sql`
            SELECT b.*, COUNT(p.id)::int AS product_count
            FROM brands b
            LEFT JOIN products p ON p.brand = b.name
            GROUP BY b.id
            ORDER BY b.name ASC
          `
        : await sql`
            SELECT b.*, COUNT(p.id) FILTER (WHERE p.show_on_store = TRUE)::int AS product_count
            FROM brands b
            LEFT JOIN products p ON p.brand = b.name
            WHERE b.is_active = TRUE
            GROUP BY b.id
            ORDER BY b.name ASC
          `;
      return { status: 200, body: { mode: 'neon', brands: rows.map(mapBrandRow) } };
    } catch (err) {
      return { status: 500, body: { error: `Failed to fetch brands: ${err.message}` } };
    }
  }

  if (!isAdmin) {
    return { status: 401, body: { error: 'Admin sign-in required' } };
  }

  if (method === 'POST') {
    try {
      const item = sanitizeBrandInput(body);
      const rows = await sql`
        INSERT INTO brands (name, name_te, company, source, description, logo_url, is_active)
        VALUES (${item.name}, ${item.name_te}, ${item.company}, ${item.source}, ${item.description}, ${item.logo_url}, ${item.is_active})
        RETURNING *
      `;
      return { status: 201, body: { ok: true, brand: mapBrandRow({ ...rows[0], product_count: 0 }) } };
    } catch (err) {
      const isDup = String(err.message).toLowerCase().includes('duplicate') || String(err.message).includes('23505');
      return { status: isDup ? 409 : 400, body: { error: isDup ? 'A brand with this name already exists' : err.message } };
    }
  }

  if (method === 'PUT' || method === 'PATCH') {
    const targetId = id || Number(body.id);
    if (!targetId) return { status: 400, body: { error: 'Brand id is required' } };
    try {
      const curRows = await sql`SELECT * FROM brands WHERE id = ${targetId} LIMIT 1`;
      if (curRows.length === 0) return { status: 404, body: { error: 'Brand not found' } };
      const existing = mapBrandRow(curRows[0]);
      const item = sanitizeBrandInput(body, existing);

      const rows = await sql`
        UPDATE brands SET
          name = ${item.name},
          name_te = ${item.name_te},
          company = ${item.company},
          source = ${item.source},
          description = ${item.description},
          logo_url = ${item.logo_url},
          is_active = ${item.is_active}
        WHERE id = ${targetId}
        RETURNING *
      `;

      // Keep products aligned when a brand is renamed
      if (existing.name !== item.name) {
        await sql`UPDATE products SET brand = ${item.name} WHERE brand = ${existing.name}`;
      }

      const [{ cnt }] = await sql`SELECT COUNT(*)::int AS cnt FROM products WHERE brand = ${item.name}`;
      return { status: 200, body: { ok: true, brand: mapBrandRow({ ...rows[0], product_count: cnt }) } };
    } catch (err) {
      const isDup = String(err.message).toLowerCase().includes('duplicate') || String(err.message).includes('23505');
      return { status: isDup ? 409 : 400, body: { error: isDup ? 'Another brand already uses this name' : err.message } };
    }
  }

  if (method === 'DELETE') {
    if (session.role !== 'admin') {
      return { status: 403, body: { error: 'Only admins can delete products.' } };
    }
    const targetId = id || Number(body.id);
    if (!targetId) return { status: 400, body: { error: 'Brand id is required' } };
    try {
      const curRows = await sql`SELECT * FROM brands WHERE id = ${targetId} LIMIT 1`;
      if (curRows.length === 0) return { status: 404, body: { error: 'Brand not found' } };
      const existing = curRows[0];
      const [{ cnt }] = await sql`SELECT COUNT(*)::int AS cnt FROM products WHERE brand = ${existing.name}`;
      if (cnt > 0) {
        return {
          status: 409,
          body: { error: `Cannot delete "${existing.name}" because ${cnt} product(s) still use it. Move or delete those products first.` },
        };
      }
      await sql`DELETE FROM brands WHERE id = ${targetId}`;
      return { status: 200, body: { ok: true, deletedId: targetId } };
    } catch (err) {
      return { status: 500, body: { error: err.message } };
    }
  }

  return { status: 405, body: { error: `Method ${method} not allowed` } };
}
