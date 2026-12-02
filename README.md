# Rooh by Rashmi

React + Vite storefront with a small Express server (AI Mixologist API, static hosting).

## Run

```bash
bun install            # or: npm install
cp .env.example .env   # set GEMINI_API_KEY and SITE_URL
bun run dev            # http://localhost:3000
```

## Deploy

```bash
SITE_URL=https://your-domain.com bun run build
bun run check:seo      # fails if canonical/sitemap/og URLs are wrong
NODE_ENV=production bun run start   # or: bun run start
```

* **`SITE_URL` is required at build time.** It feeds canonical tags, Open Graph images, JSON-LD,
  `sitemap.xml` and `robots.txt`. Without it the build warns and uses `https://example.com`.
* Behind a proxy/CDN (Cloud Run, Render, Fly, Nginx, Cloudflare) set `TRUST_PROXY=1` so the
  per-IP AI rate limit sees real client IPs.
* **Running more than one instance? Set `REDIS_URL`.** Rate limits, the AI response cache and the
  daily call budget are then shared; without it each instance counts separately. The server logs
  which backend is active at boot (`[guards] ... memory|redis`). If Redis fails it degrades to
  per-instance limits instead of going down.
* Better still, serve `dist/` from a CDN and route only `/api/*` to this server.

## Where things live

| What | Where |
|---|---|
| Products, prices, FAQs (single source of truth) | `src/data/catalog.ts` |
| SEO tags, JSON-LD, sitemap, robots, per-product pages | `scripts/seo.ts` (runs during `vite build`) |
| Title/description text shared by build and browser | `src/lib/seoText.ts` |
| AI endpoint protections (rate limit, cache, budget) | `server/guards.ts`, `server.ts` |

Add or change a product **only** in `catalog.ts`. The product page, sitemap entry, structured
data, and the AI Mixologist's attar notes are all generated from it.

## Product URLs

`/product/<id>` is a real URL. At build time each one is written to `dist/product/<id>/index.html`
with its own title, description, canonical, Open Graph tags, Product + Breadcrumb JSON-LD and a
text version of the content inside `#root` (React replaces it on load). In the browser, opening a
product pushes the same URL and updates the tags; back/forward work.

## Tests

```bash
bun run test
```

## Before launch: items that need business decisions

* Set `SCHEMA_INCLUDE_RATINGS=true` **only** if the star ratings come from real customer reviews.
* Add shipping and returns details to the Offer schema once the policies are final.
* The "50% introductory offer" compares a ₹749 price with a ₹1,499 MRP everywhere. Make sure that
  MRP is a genuine, previously charged price.
* Replace WhatsApp-only ordering with a real checkout when volume grows. Order taps are logged to
  stdout (and `ORDER_INTENT_LOG` if set) as a basic funnel.
