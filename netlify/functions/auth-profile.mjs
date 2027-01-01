import { handleAdminProfile } from '../../api/_lib/handlers.js';
import { parseNetlifyBody, toNetlify } from '../../api/_lib/http.js';

export async function handler(event) {
  const result = await handleAdminProfile({
    method: event.httpMethod,
    query: event.queryStringParameters || {},
    body: parseNetlifyBody(event),
    headers: event.headers || {},
  });
  return toNetlify(result);
}
