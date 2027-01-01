import { handleProductsBulk } from '../_lib/handlers.js';
import { parseVercelBody, sendVercel } from '../_lib/http.js';

export default async function handler(req, res) {
  const result = await handleProductsBulk({
    method: req.method,
    body: parseVercelBody(req),
    headers: req.headers || {},
  });
  sendVercel(res, result);
}
