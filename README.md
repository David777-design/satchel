# Satchel — the student super-app

File converters, a print cost estimator, nearby print and stationery shops, bulk stationery group orders and study tools, all in one website.

- **Frontend:** plain HTML, CSS and JavaScript modules. No build step, no framework.
- **Backend:** four Vercel serverless functions in `api/`. No npm dependencies.
- **File tools run in the browser.** PDFs, images and documents are never uploaded.

## Deploy to Vercel (about 5 minutes)

1. Push this folder to a new GitHub repository.
   ```bash
   git init && git add . && git commit -m "Satchel v1"
   git branch -M main
   git remote add origin https://github.com/<you>/satchel.git
   git push -u origin main
   ```
2. On [vercel.com](https://vercel.com), choose **Add New → Project** and import the repo.
   - Framework preset: **Other**
   - Build command and output directory: leave empty.
3. Click **Deploy**. The file tools, print estimator, shop finder, SGPA, attendance and timer already work.
4. Optional: to turn on the AI study buddy and saved orders, go to **Settings → Environment Variables**, add the keys below, then redeploy.

| Variable | What it does | Where to get it |
|---|---|---|
| `ANTHROPIC_API_KEY` | Powers the AI study buddy | [console.anthropic.com](https://console.anthropic.com) |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | Saves orders | Free at [upstash.com](https://upstash.com), or add Upstash from the Vercel Marketplace, which sets `KV_REST_API_URL` and `KV_REST_API_TOKEN` (both work) |
| `ADMIN_KEY` | Any long random string, used to list all orders | You make it up |
| `CONTACT_EMAIL` | Sent to OpenStreetMap, as its usage policy asks | Your email |

Without a database, orders still go through in **demo mode**: the customer gets an order ID, and the order is printed in the Vercel function logs.

## Run locally

```bash
npm i -g vercel
cp .env.example .env.local   # fill in what you have
vercel dev                   # http://localhost:3000, with the API
```
To look at the frontend only, run `npx serve .`. The API routes won't work that way.

## Project structure

```
index.html          page markup
css/styles.css      all styles (light and dark theme via CSS variables)
js/
  main.js           entry: tool grid, tool sheet, #hash routing, universal drop, Ctrl+K palette
  utils.js          shared helpers, on-demand library loader, downloads, api() fetch helper
  tools.js          the 11 file tools (each has html() and init())
  print.js          print cost estimator and nearby shop finder
  shop.js           stationery catalogue, group cart, order slip PDF, WhatsApp, place order
  study.js          SGPA/CGPA, attendance planner, focus timer, AI study buddy
api/
  catalog.js        GET  /api/catalog
  orders.js         POST /api/orders · GET /api/orders?id=SAT-XXXXX · GET /api/orders (admin)
  shops.js          GET  /api/shops?q=area or ?lat=&lon=  (OpenStreetMap, free)
  ai.js             POST /api/ai {mode, text}  (Claude)
  _lib/             shared code (not exposed as routes): catalogue, Redis client, HTTP helpers
vercel.json         function timeouts and security headers
```

## API reference

```bash
# Catalogue
curl https://your-site.vercel.app/api/catalog

# Place an order (prices are recalculated on the server, never trusted from the browser)
curl -X POST https://your-site.vercel.app/api/orders \
  -H "Content-Type: application/json" \
  -d '{"name":"CSE-B","phone":"9876543210","people":4,"delivery":true,"items":[{"id":"gel","q":12}]}'

# Look up an order
curl "https://your-site.vercel.app/api/orders?id=SAT-AB12C"

# List the latest 50 orders (shop owner)
curl -H "x-admin-key: $ADMIN_KEY" https://your-site.vercel.app/api/orders

# Shops near a place, or near coordinates
curl "https://your-site.vercel.app/api/shops?q=Connaught%20Place%20Delhi&kind=print&radius=2000"
```

## Customising

- **Prices and items:** edit `api/_lib/catalog.js`. Each item's `a` picks a drawing from `ART` in `js/shop.js`.
- **Discount tiers:** change `discountFor` in `api/_lib/catalog.js` and `tierOf` in `js/shop.js`. Keep the two the same.
- **Default print rates:** change the values in the "Edit shop rates" inputs in `index.html`.
- **AI prompts and model:** change `PROMPTS` in `api/ai.js`. To use another model, set `ANTHROPIC_MODEL`.
- **Colours and fonts:** change the CSS variables at the top of `css/styles.css`.

## How the file tools work

Libraries load from cdnjs only when a tool needs them:

| Tool | Library |
|---|---|
| PDF to image, PDF to Word, page count | pdf.js |
| Image to PDF, Word to PDF, Excel to PDF, order slip | jsPDF (+ html2canvas, + jspdf-autotable) |
| Merge, split, rotate and number pages | pdf-lib |
| Word reading | Mammoth |
| Excel and CSV reading | SheetJS |
| ZIP downloads and .docx writing | JSZip |
| QR codes | qrcode-generator |

The upscaler runs on canvas: it enlarges the image 2× at a time with high-quality smoothing, then applies an unsharp mask. It sharpens real detail but doesn't invent new detail.

## Known limits and ideas for v2

- **PDF to Word** keeps text, paragraphs and headings, but not the exact layout. Scanned PDFs have no text layer; adding OCR (Tesseract.js) would fix that.
- **Excel to PDF** uses built-in PDF fonts, so the ₹ sign and Indian scripts need an embedded font (`doc.addFont`).
- **Shop results** depend on what's mapped in OpenStreetMap. Students can add missing shops at openstreetmap.org.
- **Ideas for v2:** student login (Supabase or Clerk), an order status page and shop dashboard, UPI payment links per order, a true AI upscaler (Real-ESRGAN in a server function or with ONNX in the browser), and a PWA install.
