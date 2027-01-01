import { handleAuthLogin } from '../../api/_lib/handlers.js';
import { parseNetlifyBody, toNetlify } from '../../api/_lib/http.js';

export async function handler(event) {
  if (event.httpMethod !== 'POST') return toNetlify({ status: 405, body: { error: 'POST required' } });
  return toNetlify(await handleAuthLogin({ body: parseNetlifyBody(event), headers: event.headers || {} }));
}
