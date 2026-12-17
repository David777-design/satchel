// Small helpers shared by the API routes. Files in api/_lib are not exposed as routes.

export function send(res, status, data, cacheSeconds = 0) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', cacheSeconds ? `public, s-maxage=${cacheSeconds}, stale-while-revalidate=86400` : 'no-store');
  res.status(status).send(JSON.stringify(data));
}

export function allow(req, res, methods) {
  if (methods.includes(req.method)) return true;
  res.setHeader('Allow', methods.join(', '));
  send(res, 405, { error: 'Method not allowed' });
  return false;
}

// Best-effort rate limit per IP. Memory resets when the function goes cold,
// which is fine for a student project; use Upstash Ratelimit for anything bigger.
const hits = new Map();
export function rateLimit(req, res, { limit = 10, windowMs = 60_000 } = {}) {
  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  const now = Date.now();
  const list = (hits.get(ip) || []).filter(t => now - t < windowMs);
  list.push(now);
  hits.set(ip, list);
  if (list.length > limit) {
    send(res, 429, { error: 'Too many requests. Wait a minute and try again.' });
    return false;
  }
  return true;
}

export function body(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  try { return JSON.parse(req.body || '{}'); } catch { return {}; }
}
