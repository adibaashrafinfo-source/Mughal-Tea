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
- **Phases 6–7** — not started.

## Local development

Frontend only (mock mode, no backend needed):

```bash
cd web
cp .env.example .env
npm install
npm run dev
```

Tests: `npm run test` (Vitest). Typecheck: `npx tsc -b`.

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
