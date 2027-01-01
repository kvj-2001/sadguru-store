import { handleGetSettings, handleUpdateSettings } from './_lib/handlers.js';
import { parseVercelBody, sendVercel } from './_lib/http.js';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    return sendVercel(res, await handleGetSettings());
  }
  if (req.method === 'PUT' || req.method === 'PATCH' || req.method === 'POST') {
    return sendVercel(res, await handleUpdateSettings({ body: parseVercelBody(req), headers: req.headers || {} }));
  }
  sendVercel(res, { status: 405, body: { error: 'Method not allowed' } });
}
