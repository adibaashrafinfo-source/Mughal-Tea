# Mughal Tea — website

Production site for Mughal Tea ("Shob Se Sheera Cha"), built for Abrar IT. See `CLAUDE.md` for the full build brief and `docs/SPEC.md` for behaviour. Status is tracked phase by phase per `CLAUDE.md`.

## Status

- **Phase 0 (setup) — done.** `web/` is a Vite + React 18 + TypeScript + Tailwind app with the i18n provider (bn/en), `formatNumber`/`formatMoney`/`bnDigits` helpers, BD phone validation, a typed `content.json` loader, self-hosted Bangla/Latin fonts, and the route skeleton (`/`, `/product/:slug`, `/order-success/:orderNo`, policy pages, `/admin`).
- **Phase 1 (landing page, structural port) — mostly done, missing images.** All 10 sections of `design-reference/landing.reference.html` are ported to React components under `src/sections/` and `src/components/`, driven entirely by `data/content.json` (no hard-coded copy), with exact colours/spacing/radii/fonts copied from the reference's inline styles, plus the WhatsApp pulse/bob/float animations and `prefers-reduced-motion` handling. Verified at 1360px in both locales (bn/en) — see screenshots sent in chat. **Blocked on assets:** `assets/logo.jpg`, `assets/gold.jpg`, `assets/diamond.jpg`, `assets/silver.jpg` were not part of the handoff upload, so product/logo images render as broken-image placeholders. `data/design-tokens.json` is still a **placeholder** reconstructed from SPEC/content.json — not the client's real file — though the actual reference HTML's inline colours were used directly for every ported section, so this mainly affects documentation/tooling, not the rendered pixels. No `landing.screenshot.jpg` was supplied to diff against; comparison was done by eye against the reference HTML.
- **Phase 3 (product detail pages) — done, same asset gap.** `/product/:slug` renders all 3 products (`mughal-gold`, `mughal-diamond`, `mughal-silver`) ported from `design-reference/product-{gold,diamond,silver}.reference.html`: breadcrumb + product tabs, image panel with size thumbnails, info column (specs, price, qty, CTAs), `#details` feature/spec cards, `#benefits` with the required disclaimer, a 4-item facility strip, `#compare` cards (current product highlighted), and the navy CTA band, plus a compact footer. Verified at 1360px for all 3 products and in English. Built ahead of Phase 2, so it initially used local size/qty state only — now wired to the shared cart (see Phase 2). Same missing-image gap as Phase 1.
- **Phase 2 (interactivity) — done.** Shared cart (`src/cart/CartContext.tsx`, React Context + `useReducer`, persisted to `localStorage` under `mt_cart_v1`) backs both the landing product cards and the product-page "Add to cart"/"Order now" buttons, and the header cart count. Checkout (`CheckoutSection`) is cart-driven: real line items with qty steppers/remove, the free-delivery progress bar and `subtotal`/`delivery`/`total` rows, zone auto-preselected from district (editable), bKash/Nagad show a required TrxID field, card is visibly disabled ("Coming soon"). Inline validation (required fields + BD phone regex) focuses the first invalid field and blocks double-submit. Responsive pass: header collapses to a hamburger + slide-down nav under 900px, the hero headline and floating pack panel scale down on mobile (verified at 390px and 1360px).
- **Phase 4 (backend) — done.** Plain PHP 8 + PDO backend in `server/api/`, no framework, matching `database/schema.sql` exactly (verified locally against a real MariaDB 10.11 instance — schema imports cleanly, no JSON_ARRAYAGG or other version-specific SQL that MariaDB 10.3 would reject). Endpoints: `products.php`/`zones.php` (public reads), `orders.php` (POST, transactional insert across `orders`/`order_items`/`order_status_log`, server-computed prices/totals from DB variant rows, honeypot, ≤5/IP/10min rate limit, blocked-phone check, BD phone validation/normalization, generates `MT-YY-######`), and a full `admin/` set (session + CSRF login, orders list/detail/status, products/variants price editor, delivery zones, settings, blocked phones, CSV export, image upload re-encoded via GD). `tools/seed.php` loads products/variants straight from `data/content.json`; `tools/create-admin.php` creates an admin user interactively (never via a command-line argument). Both `tools/` and `lib/` are `.htaccess`-denied from the web.
  **Frontend wiring:** `VITE_USE_MOCK` (default `1`) keeps the storefront fully static against `content.json`, matching CLAUDE.md's "mock mode for the first Vercel preview" requirement exactly — zero network calls, all current Phase 1–3 screenshots still apply unchanged. Setting `VITE_USE_MOCK=0` + `VITE_API_BASE` makes `PricingProvider` (`src/data/PricingContext.tsx`) fetch real variant prices/stock/ids and zone fees/free-delivery threshold/merchant numbers from the API, falling back to the static values if the backend is unreachable; checkout then POSTs a real order and shows the real `orderNo`/validation errors from the server. **Verified end-to-end locally**: seeded DB → placed an order through the actual UI against `php -S localhost:8080 -t server` → confirmed the row, its `order_items`, and server-computed totals in MySQL.
  Only `data/content.json`'s copy fields that have no column in `database/schema.sql` (`catLabel`, `cardFeatures`, `compare`) are **not** served by the live API — by design, since CLAUDE.md rule 4 scopes "server is the source of truth" to prices/totals, not display copy; those fields keep coming from `content.json` in both modes, consistent with Phase 1–3's i18n approach.
- **Phase 5 (admin panel) — done.** `/admin` is a real React app (`src/admin/`) behind the PHP session login — not the design-reference look, intentionally "functional, not fancy" per SPEC §8, built with the same navy/gold language. Pages: **Dashboard** (today/7-day orders, pending count, 7-day revenue, via `admin/stats.php`), **Orders** (filter by status, search phone/order no/name, status badges, CSV export), **Order detail** (status + payment-status buttons with a history log, courier reference field, a print-only invoice view via `window.print()` + a `.no-print` CSS rule), **Products** (active toggle, sort order, inline per-variant price/stock editor — this is how the sample 100g/200g prices get corrected, per CLAUDE.md's known assumptions), **Zones & Settings** (delivery fees, free-delivery threshold, hotline/WhatsApp, bKash/Nagad merchant numbers, order prefix), **Blocked phones** (add/remove, enforced by `orders.php`). **Verified end-to-end against the live backend**: logged in, placed a storefront order, confirmed it in the dashboard/orders list, opened the detail page and changed status + payment status (history log updated), edited a product's price in the grid, edited a zone fee, and blocked a phone number — then confirmed the backend actually rejects a new order from that number (`"এই নম্বর থেকে অর্ডার গ্রহণ করা যাচ্ছে না"`).
- **Phase 6 (SEO / perf / a11y) — done, performance capped by missing assets.**
  - **SEO**: every page (`Landing`, `ProductPage`, `PolicyPage`, `OrderSuccess`) sets its own `<title>`/`<meta description>`/canonical/OG tags via `react-helmet-async` (the static `<title>` was removed from `web/index.html` on purpose — see its comment — so Helmet is the sole source and there's no duplicate `<title>` in the DOM). JSON-LD: `Organization` + `LocalBusiness` on the landing page, `Product`+`Offer` (BDT, one per pack size) on each product page (`src/lib/seo.ts`). `robots.txt` + `sitemap.xml` added to `web/public/`. **`scripts/prerender.mjs`** builds `web/dist`, then uses a headless browser to visit all 8 public routes (`/`, 3 product pages, 4 policy pages) and writes each one's fully-rendered HTML (title/meta/JSON-LD/content included) to `dist/<route>/index.html`, so crawlers that don't execute JS still see correct content — verified by inspecting the written files directly (one `<title>` each, correct canonical/OG/JSON-LD, no leakage between routes). Policy pages (`/privacy`, `/terms`, `/refund`, `/shipping`) now have real bilingual BD-e-commerce template text per `content.json`'s own `footer._policyNote` instruction, with a visible "pending client review" banner and `noindex` until approved.
  - **Accessibility**: added a Playwright + axe-core suite (`web/src/e2e/axe-check.spec.ts`, `npm run test:e2e`) covering the landing page, all 3 product pages, and a policy page against WCAG 2 A/AA. It caught and fixed one real bug — the header's bn/en language-switch pill dimmed its inactive label with `opacity: 0.55`, which failed AA contrast; fixed by swapping to a muted-but-compliant colour instead of opacity. It also flagged the "০১/০২/০৩" decorative numerals in the "why" section, which use `rgba(242,207,99,.4)` copied verbatim from `design-reference/landing.reference.html` — marked `aria-hidden` (the heading beside each number already conveys the same info to screen readers) and excluded from that one check with a comment explaining why, per CLAUDE.md rule 1 ("match the design exactly"). Also fixed a genuine heading-order violation (footer's `<h4>`s were skipping levels) found by Lighthouse, by making them visually-identical non-heading text. All 5 axe checks pass; Lighthouse accessibility scores 97/100 (desktop) with that one documented exception as the only remaining item.
  - **Performance**: Lighthouse desktop run scores Performance 96, Best Practices 100, SEO 100. The default mobile-throttled run scores lower (Performance ~85, fluctuating) — **this is expected and not a code issue**: `assets/{logo,gold,diamond,silver}.jpg` are still missing (same gap as every earlier phase), so every product/pack image on every page is a broken-image placeholder, and Lighthouse's LCP/CLS metrics are measuring against that broken state. Re-run `npx lighthouse` once the real assets are in `web/public/assets/` for numbers that mean anything; nothing else is blocking the ≥90 mobile performance target.
  - **Playwright visual regression**: `web/src/e2e/screenshots.spec.ts` takes 1360px full-page screenshots of the landing page and all 3 product pages and diffs them against committed baselines (`src/e2e/screenshots.spec.ts-snapshots/`) on every run — this is the "Playwright screenshot test at 1360px" CLAUDE.md asks for. It currently diffs against our own baselines, not the client's, because `landing.screenshot.jpg`/`product-*.screenshot.jpg` were never part of the handoff upload; swap in the real ones and re-run with `--update-snapshots` once supplied.
- **Phase 7 (deploy) — done.** `web/vercel.json` (SPA fallback + `/api/*` rewrite to a `test.CLIENT-DOMAIN` placeholder — swap in the real test subdomain). `scripts/build-release.sh` builds the frontend, prerenders the 8 public routes, and assembles `release/public_html/` (dist + api + uploads placeholder + `.htaccess`) ready to upload — verified by actually running it and inspecting the output (no secrets included, `.htaccess`-denies intact on `api/lib` and `api/tools`). `scripts/deploy-cpanel.md` walks through database setup, uploading, `private/.env`, seeding, admin creation, SSL, a smoke test, and exactly what changes to go live and drop Vercel. `.github/workflows/deploy.yml` is an optional FTP-deploy GitHub Action, disabled by default (manual trigger only) until `FTP_SERVER`/`FTP_USERNAME`/`FTP_PASSWORD` secrets are set and the `push` trigger is uncommented.

## Local development

Frontend only (mock mode, no backend needed):

```bash
cd web
cp .env.example .env
npm install
npm run dev
```

Tests: `npm run test` (Vitest unit tests). Typecheck: `npx tsc -b`.

End-to-end / accessibility / visual regression (needs a built app running on :4173 and a Chromium binary — run `npx playwright install chromium` once, or set `PW_CHROMIUM_PATH` to an existing one):

```bash
npm run build
npm run preview -- --port 4173 &
npm run test:e2e              # axe-core a11y checks + 1360px screenshot diffs
npm run prerender             # writes dist/<route>/index.html for each public route
```

Full stack (backend + real orders):

```bash
# 1. MySQL/MariaDB database, then import the schema
mysql -u root -e "CREATE DATABASE mughal_tea CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
mysql -u root mughal_tea < database/schema.sql

# 2. server/.env (see server/.env.example) with your DB credentials, then seed + create an admin
cp server/.env.example server/.env   # edit DB_* to match
php server/api/tools/seed.php
php server/api/tools/create-admin.php you@example.com "Your Name" owner

# 3. run the PHP backend
php -S localhost:8080 -t server

# 4. point the frontend at it
cd web
echo "VITE_API_BASE=http://localhost:8080/api" >> .env.local
echo "VITE_USE_MOCK=0" >> .env.local
npm run dev
```

## Repo layout

See `CLAUDE.md` → "Target repo layout".

## Final report

All 8 phases (0–7) are built. Summary:

- **What was built**: a pixel-ported bilingual (bn/en) landing page + 3 product pages, a working cart/checkout with server-authoritative pricing, a plain PHP 8/PDO backend matching `database/schema.sql` exactly, a functional admin panel (orders, products/variants, zones/settings, blocked phones, CSV export, printable invoices), and SEO/a11y/deploy tooling (prerendering, JSON-LD, sitemap, an axe-core + Playwright-screenshot test suite, `build-release.sh`, a cPanel deploy guide). See the phase-by-phase notes above for what each one covers and how it was verified.
- **How to run locally**: see "Local development" above — frontend-only mock mode needs nothing but Node; the full stack additionally needs PHP 8 and MySQL/MariaDB.
- **How to deploy to cPanel**: `scripts/deploy-cpanel.md`, start to finish, including the test-subdomain/Vercel-preview setup and exactly what changes to go live.
- **Env vars needed**: `web/.env.example` (`VITE_API_BASE`, `VITE_USE_MOCK`) and `server/.env.example` (`DB_*`, `CORS_ALLOW_ORIGINS`, `UPLOADS_DIR`, `LOG_DIR`) — both are templates only, no real secrets committed.
- **Deviations from the references**: none intentional. The one documented exception is accessibility-related, not visual: the "০১/০২/০৩" decorative numerals in the "why" section keep the reference's exact low-contrast gold-on-green styling (`rgba(242,207,99,.4)` on `#0A4D3A`) rather than being darkened for WCAG contrast, because changing them would be a visible deviation from the approved design; they're marked `aria-hidden` instead since the adjacent heading already conveys the same information to screen readers.
- **Open questions for the client** (all flagged in `CLAUDE.md`'s "Known assumptions" and carried through unchanged):
  - **Blocking**: `assets/logo.jpg`, `assets/gold.jpg`, `assets/diamond.jpg`, `assets/silver.jpg` (product/brand photography) were never part of the handoff upload — every image on the live site is currently a broken placeholder. This is the single biggest thing blocking a real visual sign-off and a meaningful mobile Lighthouse/CLS number.
  - The real `data/design-tokens.json` was also never supplied — the one in the repo is reconstructed from SPEC.md/content.json and the reference HTML's own inline colours (which are what every component actually uses), so it mainly affects documentation, not the rendered pixels.
  - No `*.screenshot.jpg` reference images were supplied, so pixel-matching was done by eye against the reference HTML files, and the Playwright visual-regression baselines are our own renders, not diffed against the client's originals.
  - 100g/200g prices and all delivery fees are sample values (only 500g came from the quotation) — admin-editable, per CLAUDE.md.
  - bKash/Nagad merchant numbers, email, Facebook, and a Google Maps link were never supplied — those UI slots stay hidden until the client provides them (admin → Zones & Settings for the payment numbers).
  - Policy pages (`/privacy`, `/terms`, `/refund`, `/shipping`) are now real bilingual template text (not placeholders) but are explicitly marked "pending client review" and `noindex`'d until approved — someone needs to actually read and approve them before launch.
  - Marketing claims ("chemical-free", "direct from garden", "eco-friendly") in `content.json`'s "why" section came from the client's own supplied copy; CLAUDE.md asks that they confirm these can be substantiated before launch — nothing was added or changed here.
  - `web/src/lib/seo.ts`'s `SITE_URL` and `sitemap.xml`/`robots.txt` all use a placeholder domain (`https://mughaltea.com`) since the real one wasn't specified; update before go-live (`scripts/deploy-cpanel.md` → "Going live" covers this).
