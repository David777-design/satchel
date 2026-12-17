// POST /api/orders                  → place an order, returns { id, total, stored }
// GET  /api/orders?id=SAT-XXXX      → look up one order (phone number masked)
// GET  /api/orders  + header x-admin-key: <ADMIN_KEY>  → latest 50 orders, for the shop owner
import { send, allow, rateLimit, body } from './_lib/http.js';
import { ITEMS, DELIVERY_FEE, discountFor } from './_lib/catalog.js';
import { hasStore, redis } from './_lib/store.js';

const newId = () => 'SAT-' + Math.random().toString(36).slice(2, 7).toUpperCase();
const mask = p => String(p).replace(/\d(?=\d{3})/g, '•');

export default async function handler(req, res) {
  if (!allow(req, res, ['GET', 'POST'])) return;

  if (req.method === 'GET') {
    if (!hasStore) return send(res, 503, { error: 'Orders database is not set up yet.' });
    const { id } = req.query;
    if (id) {
      const raw = await redis('GET', `order:${String(id).toUpperCase()}`);
      if (!raw) return send(res, 404, { error: 'No order with that ID.' });
      const o = JSON.parse(raw);
      return send(res, 200, { ...o, phone: mask(o.phone) });
    }
    if (!process.env.ADMIN_KEY || req.headers['x-admin-key'] !== process.env.ADMIN_KEY) {
      return send(res, 401, { error: 'Admin key required.' });
    }
    const ids = await redis('LRANGE', 'orders', 0, 49);
    const orders = ids.length ? (await redis('MGET', ...ids.map(i => `order:${i}`))).filter(Boolean).map(JSON.parse) : [];
    return send(res, 200, { orders });
  }

  // POST: place an order
  if (!rateLimit(req, res, { limit: 5 })) return;
  const b = body(req);
  const name = String(b.name || '').trim().slice(0, 80);
  const phone = String(b.phone || '').replace(/[^\d+]/g, '').slice(0, 15);
  if (!name) return send(res, 400, { error: 'Please add your name or group name.' });
  if (phone.replace(/\D/g, '').length < 10) return send(res, 400, { error: 'Please add a valid phone number.' });
  if (!Array.isArray(b.items) || !b.items.length) return send(res, 400, { error: 'Your order is empty.' });

  // Never trust prices from the browser: re-price everything from the server catalogue.
  const lines = [];
  for (const it of b.items.slice(0, 50)) {
    const item = ITEMS.find(x => x.id === it.id);
    const q = Math.floor(Number(it.q));
    if (!item || !(q > 0 && q <= 9999)) continue;
    const d = discountFor(q);
    lines.push({ id: item.id, name: item.n, qty: q, rate: item.p, discount: d, amount: Math.round(item.p * q * (1 - d) * 100) / 100 });
  }
  if (!lines.length) return send(res, 400, { error: 'None of those items are in the catalogue.' });

  const delivery = b.delivery ? DELIVERY_FEE : 0;
  const total = Math.round((lines.reduce((s, l) => s + l.amount, 0) + delivery) * 100) / 100;
  const people = Math.min(500, Math.max(1, Math.floor(Number(b.people)) || 1));
  const order = { id: newId(), name, phone, people, delivery: Boolean(b.delivery), lines, total, status: 'received', createdAt: new Date().toISOString() };

  let stored = false;
  if (hasStore) {
    try {
      await redis('SET', `order:${order.id}`, JSON.stringify(order));
      await redis('LPUSH', 'orders', order.id);
      stored = true;
    } catch (e) {
      console.error('Saving order failed', e);
      return send(res, 500, { error: 'Could not save the order. Please try again.' });
    }
  } else {
    console.log('ORDER (no database configured):', JSON.stringify(order));
  }
  send(res, 201, { id: order.id, total, stored });
}
