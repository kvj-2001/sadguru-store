import { handleAuthMe } from '../_lib/handlers.js';
import { sendVercel } from '../_lib/http.js';

export default async function handler(req, res) {
  sendVercel(res, await handleAuthMe({ headers: req.headers || {} }));
}
