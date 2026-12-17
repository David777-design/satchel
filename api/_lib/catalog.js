// The stationery catalogue. Edit names and prices here; the website loads them from /api/catalog.
// `a` picks the drawing used on the card (see ART in js/shop.js).
export const ITEMS = [
  { id: 'nb',      n: 'Single-line notebook, 172 pages',   c: 'Paper',   a: 'book',     p: 60 },
  { id: 'lnb',     n: 'Long notebook A4, 200 pages',       c: 'Paper',   a: 'longbook', p: 95 },
  { id: 'ream',    n: 'A4 copier paper, 500 sheets',       c: 'Paper',   a: 'ream',     p: 320 },
  { id: 'graph',   n: 'Graph sheets, pack of 50',          c: 'Paper',   a: 'graph',    p: 70 },
  { id: 'lab',     n: 'Lab record book',                   c: 'Paper',   a: 'lab',      p: 85 },
  { id: 'sticky',  n: 'Sticky notes, 400 sheets',          c: 'Paper',   a: 'sticky',   p: 110 },
  { id: 'gel',     n: 'Gel pens, pack of 10',              c: 'Writing', a: 'pen',      p: 100 },
  { id: 'pencil',  n: 'HB pencils, box of 10',             c: 'Writing', a: 'pencil',   p: 50 },
  { id: 'hl',      n: 'Highlighters, set of 5',            c: 'Writing', a: 'hl',       p: 120 },
  { id: 'wbm',     n: 'Whiteboard markers, set of 4',      c: 'Writing', a: 'marker',   p: 90 },
  { id: 'eraser',  n: 'Eraser and sharpener combo',        c: 'Writing', a: 'eraser',   p: 40 },
  { id: 'folder',  n: 'Spiral file folder',                c: 'Files',   a: 'folder',   p: 40 },
  { id: 'pad',     n: 'Exam pad (clipboard)',              c: 'Files',   a: 'pad',      p: 80 },
  { id: 'stapler', n: 'Stapler with 1000 pins',            c: 'Tools',   a: 'stapler',  p: 120 },
  { id: 'kit',     n: 'Engineering drawing kit',           c: 'Tools',   a: 'kit',      p: 350 },
  { id: 'calc',    n: 'Scientific calculator',             c: 'Tools',   a: 'calc',     p: 650 },
];

export const DELIVERY_FEE = 40;

// Bulk discount per line item, by quantity. Keep in sync with tierOf() in js/shop.js.
export const discountFor = q => (q >= 100 ? 0.22 : q >= 50 ? 0.15 : q >= 10 ? 0.08 : 0);
