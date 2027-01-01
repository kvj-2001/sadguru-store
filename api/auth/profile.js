import { handleAdminProfile } from '../_lib/handlers.js';
import { parseVercelBody, sendVercel } from '../_lib/http.js';

export default async function handler(req, res) {
  const result = await handleAdminProfile({
    method: req.method,
    query: req.query || {},
    body: parseVercelBody(req),
    headers: req.headers || {},
  });
  sendVercel(res, result);
}
