# Changes in this revision

## SEO
- Canonical, Open Graph, Twitter, JSON-LD now generated at build time with **absolute URLs** (`SITE_URL`).
- Sitemap and robots.txt generated with absolute URLs; `/api/` disallowed.
- **Real product URLs** (`/product/<id>`): pre-rendered HTML per product with unique title, description,
  canonical, Product + BreadcrumbList schema; home page has a crawlable text shell inside `#root`.
- Product cards are real `<a href>` links (modal still opens on plain click).
- JSON-LD generated from `catalog.ts` (no hand-copied duplicate). `aggregateRating` is off by default.
- Product schema uses per-page `Product`; home uses an `ItemList` of product URLs + FAQPage from `FAQS`.
- Real favicon set (ico/svg/png/apple-touch), web manifest.
- Removed the stray 1.4 MB duplicate site in `public/assets/aistudio/`.
- Meta descriptions no longer contain the "50% off" claim.
- Fixed a broken poster path (`/images/testimonial-ananya-poster.jpg` did not exist).

## Performance
- ~8.4 MB of JPEGs -> ~0.8 MB WebP (mood boards bundled+hashed; testimonial posters in `public/images/testimonials/`).
- 11 below-the-fold sections and 3 overlays are now code-split and loaded on approach / first open
  (d3, topojson, world-atlas, qrcode no longer block first load).
- d3 imports are named. Audio `preload="none"`. Font weights trimmed to those used.
- Server: gzip/brotli, long-cache immutable `/assets`, 7-day cache for other static files, `no-cache` HTML,
  real 404s for missing files and unknown API routes.

## Scalability / reliability / security
- AI Mixologist: per-IP minute+hour limits, response cache (24 h), in-flight de-duplication, bounded
  variation set, 25 s timeout, global daily call budget, response validation, `GEMINI_MODEL` env override.
- Server attar data derived from `catalog.ts` (verified identical to the old hand-written copy).
- Security headers + production CSP, `x-powered-by` off, graceful shutdown, `/healthz`.
- `start` now runs through `tsx` (moved to dependencies) so production boot no longer depends on Node's TS support.
- Bag and submitted reviews persist in `localStorage`.
- Order-intent logging endpoint (ids + quantities only).
- Tests (`bun run test`), post-build SEO checker (`bun run check:seo`), CI workflow.

## Run once after unzipping
`bun install` (adds `compression`; refreshes the lockfile), then set `SITE_URL` and build.

## Audit pass (review)
- `tsc --noEmit` is now clean (12 errors in `App.tsx` fixed: `lazyOnView` generic inference, `requestIdleCallback` narrowing); CI type-check is now blocking.
- 23 `<img>` tags gained `loading="lazy"` / `decoding="async"` (hero image untouched, keeps `fetchPriority="high"`).
- `.npmrc` with `legacy-peer-deps=true` so `npm install` works (plain npm hit an ERESOLVE peer conflict; bun was unaffected).

## Shared AI guards (Redis)
- New `server/store.ts`: rate limits, AI response cache and daily budget can live in Redis (`REDIS_URL`) so they hold across all instances. No `REDIS_URL` = in-memory as before. Redis errors fall back to per-instance protection (never open, never down). Boot log shows the active backend.
- Tests for both backends, cross-instance sharing and the failure fallback (`server/store.test.ts`, uses `ioredis-mock`).
- Fix: `/product/<id>` no longer 301-redirects to `/product/<id>/` (canonical tags have no trailing slash).
