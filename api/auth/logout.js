import { handleAuthLogout } from '../_lib/handlers.js';
import { sendVercel } from '../_lib/http.js';

export default async function handler(req, res) {
  sendVercel(res, await handleAuthLogout({ headers: req.headers || {} }));
}
