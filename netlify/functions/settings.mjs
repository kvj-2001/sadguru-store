import { handleGetSettings, handleUpdateSettings } from '../../api/_lib/handlers.js';
import { parseNetlifyBody, toNetlify } from '../../api/_lib/http.js';

export async function handler(event) {
  if (event.httpMethod === 'GET') {
    return toNetlify(await handleGetSettings());
  }
  if (['PUT', 'PATCH', 'POST'].includes(event.httpMethod)) {
    return toNetlify(await handleUpdateSettings({ body: parseNetlifyBody(event), headers: event.headers || {} }));
  }
  return toNetlify({ status: 405, body: { error: 'Method not allowed' } });
}
