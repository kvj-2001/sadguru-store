import { handleAuthLogin } from '../_lib/handlers.js';
import { parseVercelBody, sendVercel } from '../_lib/http.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return sendVercel(res, { status: 405, body: { error: 'POST required' } });
  sendVercel(res, await handleAuthLogin({ body: parseVercelBody(req), headers: req.headers || {} }));
}
