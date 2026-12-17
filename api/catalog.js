// GET /api/catalog → { items: [...] }
import { send, allow } from './_lib/http.js';
import { ITEMS, DELIVERY_FEE } from './_lib/catalog.js';

export default function handler(req, res) {
  if (!allow(req, res, ['GET'])) return;
  send(res, 200, { items: ITEMS, deliveryFee: DELIVERY_FEE }, 300);
}
