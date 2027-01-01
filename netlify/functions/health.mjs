import { handleHealth } from '../../api/_lib/handlers.js';
import { toNetlify } from '../../api/_lib/http.js';

export async function handler() {
  return toNetlify(await handleHealth());
}
