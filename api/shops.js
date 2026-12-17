// GET /api/shops?q=<area>&kind=print|stationery&radius=2000
// GET /api/shops?lat=..&lon=..&kind=print&radius=2000
// Free data from OpenStreetMap: Nominatim finds the area, Overpass finds the shops.
import { send, allow, rateLimit } from './_lib/http.js';

const UA = `Satchel-student-app/1.0 (${process.env.CONTACT_EMAIL || 'student project'})`;

const QUERIES = {
  print: ['nwr["shop"="copyshop"]', 'nwr["craft"="printer"]', 'nwr["shop"="stationery"]', 'nwr["office"="printing"]'],
  stationery: ['nwr["shop"="stationery"]', 'nwr["shop"="books"]', 'nwr["shop"="office_supplies"]', 'nwr["shop"="copyshop"]'],
};
const LABEL = { copyshop: 'Print & xerox', stationery: 'Stationery', books: 'Books & stationery', office_supplies: 'Office supplies', printer: 'Printing press', printing: 'Printing' };

function distance(a, b, c, d) {
  const R = 6371000, rad = x => (x * Math.PI) / 180;
  const h = Math.sin(rad(c - a) / 2) ** 2 + Math.cos(rad(a)) * Math.cos(rad(c)) * Math.sin(rad(d - b) / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
}

export default async function handler(req, res) {
  if (!allow(req, res, ['GET'])) return;
  if (!rateLimit(req, res, { limit: 15 })) return;

  const kind = QUERIES[req.query.kind] ? req.query.kind : 'print';
  const radius = Math.min(5000, Math.max(300, Number(req.query.radius) || 2000));
  let lat = Number(req.query.lat), lon = Number(req.query.lon), place = 'your location';

  try {
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      const q = String(req.query.q || '').trim().slice(0, 120);
      if (!q) return send(res, 400, { error: 'Type an area, college or city.' });
      const g = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`, {
        headers: { 'User-Agent': UA, 'Accept-Language': 'en' }, signal: AbortSignal.timeout(8000),
      }).then(r => r.json());
      if (!g.length) return send(res, 404, { error: `Couldn't find "${q}" on the map. Try adding the city name.` });
      lat = Number(g[0].lat); lon = Number(g[0].lon);
      place = g[0].display_name.split(',').slice(0, 2).join(',');
    }

    const query = `[out:json][timeout:20];(${QUERIES[kind].map(s => `${s}(around:${radius},${lat},${lon});`).join('')});out center tags 80;`;
    const o = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST', headers: { 'User-Agent': UA, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'data=' + encodeURIComponent(query), signal: AbortSignal.timeout(20000),
    });
    if (!o.ok) throw new Error('Overpass ' + o.status);
    const { elements = [] } = await o.json();

    const seen = new Set();
    const shops = elements.map(e => {
      const t = e.tags || {};
      const la = e.lat ?? e.center?.lat, lo = e.lon ?? e.center?.lon;
      const type = LABEL[t.shop] || LABEL[t.craft] || LABEL[t.office] || 'Shop';
      const address = [t['addr:housenumber'], t['addr:street'], t['addr:suburb'] || t['addr:neighbourhood'], t['addr:city']].filter(Boolean).join(', ');
      return { name: t.name || t['name:en'] || `Unnamed ${type.toLowerCase()} shop`, type, lat: la, lon: lo, address, phone: t.phone || t['contact:phone'] || '', hours: t.opening_hours || '', distance: distance(lat, lon, la, lo), named: Boolean(t.name) };
    })
      .filter(s => s.lat && !seen.has(s.name + s.lat.toFixed(4)) && seen.add(s.name + s.lat.toFixed(4)))
      .sort((a, b) => (b.named - a.named) || (a.distance - b.distance))
      .slice(0, 20)
      .sort((a, b) => a.distance - b.distance);

    send(res, 200, { place, lat, lon, shops }, 3600);
  } catch (e) {
    console.error(e);
    send(res, 502, { error: 'The map service is busy right now. Try again in a minute, or use the Maps links.' });
  }
}
