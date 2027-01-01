// Normalizes Vercel (req, res) and Netlify Functions (event) into one clean interface

export function parseVercelBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'object') return req.body;
  try {
    return JSON.parse(req.body);
  } catch {
    return {};
  }
}

export function getClientIp(headers = {}) {
  const xff = headers['x-forwarded-for'] || headers['X-Forwarded-For'] || '';
  if (xff) {
    return String(xff).split(',')[0].trim().slice(0, 64) || 'unknown';
  }
  const nf = headers['x-nf-client-connection-ip'] || headers['X-Nf-Client-Connection-Ip'] || '';
  if (nf) return String(nf).trim().slice(0, 64);
  const realIp = headers['x-real-ip'] || headers['X-Real-Ip'] || '';
  if (realIp) return String(realIp).trim().slice(0, 64);
  return 'unknown';
}

export function isHttpsRequest(headers = {}) {
  const proto = headers['x-forwarded-proto'] || headers['X-Forwarded-Proto'] || '';
  if (proto) return proto.includes('https');
  const host = headers.host || headers.Host || '';
  return !host.startsWith('localhost') && !host.startsWith('127.0.0.1');
}

const DEFAULT_API_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store, no-cache, must-revalidate, private',
  'X-Content-Type-Options': 'nosniff',
};

export function sendVercel(res, result) {
  res.statusCode = result.status || 200;
  for (const [k, v] of Object.entries(DEFAULT_API_HEADERS)) {
    res.setHeader(k, v);
  }
  if (result.headers) {
    for (const [k, v] of Object.entries(result.headers)) {
      res.setHeader(k, v);
    }
  }
  res.end(JSON.stringify(result.body));
}

export function toNetlify(result) {
  return {
    statusCode: result.status || 200,
    headers: {
      ...DEFAULT_API_HEADERS,
      ...(result.headers || {}),
    },
    body: JSON.stringify(result.body),
  };
}

export function parseNetlifyBody(event) {
  if (!event.body) return {};
  try {
    const raw = event.isBase64Encoded ? Buffer.from(event.body, 'base64').toString('utf8') : event.body;
    return JSON.parse(raw);
  } catch {
    return {};
  }
}
