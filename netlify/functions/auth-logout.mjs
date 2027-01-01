import { handleAuthLogout } from '../../api/_lib/handlers.js';
import { toNetlify } from '../../api/_lib/http.js';

export async function handler(event) {
  return toNetlify(await handleAuthLogout({ headers: event.headers || {} }));
}
