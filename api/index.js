import {
  handleHealth,
  handleAuthLogin,
  handleAuthLogout,
  handleAuthMe,
  handleAuthSetup,
  handleAdminProfile,
  handleAdminPassword,
  handleGetSettings,
  handleUpdateSettings,
  handleProducts,
  handleProductsBulk,
  handleCompanies,
  handleCategories,
  handleBrands,
} from './_lib/handlers.js';
import { parseVercelBody, sendVercel } from './_lib/http.js';

function getRouteSegments(req) {
  const query = req.query || {};
  let rawPath = '';

  if (query.__path) {
    rawPath = Array.isArray(query.__path) ? query.__path.join('/') : String(query.__path);
  } else {
    const urlObj = new URL(req.url || '/', 'http://localhost');
    rawPath = urlObj.pathname.replace(/^\/api\/?/, '');
  }

  return rawPath
    .split('/')
    .map((s) => s.trim())
    .filter(Boolean);
}

function buildQueryWithId(req, maybeId) {
  const query = { ...(req.query || {}) };
  delete query.__path;
  if (maybeId && !query.id) {
    query.id = maybeId;
  }
  return query;
}

export default async function handler(req, res) {
  const method = String(req.method || 'GET').toUpperCase();
  const headers = req.headers || {};
  const body = parseVercelBody(req);
  const segments = getRouteSegments(req);
  const [first = '', second = ''] = segments;

  try {
    // GET /api/health
    if (first === 'health') {
      return sendVercel(res, await handleHealth());
    }

    // /api/auth/*
    if (first === 'auth') {
      if (second === 'login') {
        if (method !== 'POST') return sendVercel(res, { status: 405, body: { error: 'POST required' } });
        return sendVercel(res, await handleAuthLogin({ body, headers }));
      }
      if (second === 'logout') {
        if (method !== 'POST') return sendVercel(res, { status: 405, body: { error: 'POST required' } });
        return sendVercel(res, await handleAuthLogout({ headers }));
      }
      if (second === 'me') {
        return sendVercel(res, await handleAuthMe({ headers }));
      }
      if (second === 'setup') {
        if (method !== 'POST') return sendVercel(res, { status: 405, body: { error: 'POST required' } });
        return sendVercel(res, await handleAuthSetup({ body, headers }));
      }
      if (second === 'profile') {
        const query = buildQueryWithId(req, segments[2]);
        return sendVercel(res, await handleAdminProfile({ method, query, body, headers }));
      }
      if (second === 'password') {
        return sendVercel(res, await handleAdminPassword({ method, body, headers }));
      }
      return sendVercel(res, { status: 404, body: { error: 'Auth route not found' } });
    }

    // /api/settings
    if (first === 'settings') {
      if (method === 'GET') {
        return sendVercel(res, await handleGetSettings());
      }
      if (method === 'PUT' || method === 'PATCH' || method === 'POST') {
        return sendVercel(res, await handleUpdateSettings({ body, headers }));
      }
      return sendVercel(res, { status: 405, body: { error: 'Method not allowed' } });
    }

    // /api/products & /api/products/bulk & /api/products/:id
    if (first === 'products') {
      if (second === 'bulk') {
        return sendVercel(res, await handleProductsBulk({ method, body, headers }));
      }
      const query = buildQueryWithId(req, second);
      return sendVercel(res, await handleProducts({ method, query, body, headers }));
    }

    // /api/companies & /api/companies/:id
    if (first === 'companies') {
      const query = buildQueryWithId(req, second);
      return sendVercel(res, await handleCompanies({ method, query, body, headers }));
    }

    // /api/categories & /api/categories/:id
    if (first === 'categories') {
      const query = buildQueryWithId(req, second);
      return sendVercel(res, await handleCategories({ method, query, body, headers }));
    }

    // /api/brands & /api/brands/:id
    if (first === 'brands') {
      const query = buildQueryWithId(req, second);
      return sendVercel(res, await handleBrands({ method, query, body, headers }));
    }

    return sendVercel(res, { status: 404, body: { error: 'API route not found' } });
  } catch {
    return sendVercel(res, { status: 500, body: { error: 'Unexpected server error.' } });
  }
}
