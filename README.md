# Mughal Tea — website

Production site for Mughal Tea ("Shob Se Sheera Cha"), built for Abrar IT. See `CLAUDE.md` for the full build brief and `docs/SPEC.md` for behaviour. Status is tracked phase by phase per `CLAUDE.md`.

## Status

- **Phase 0 (setup) — done.** `web/` is a Vite + React 18 + TypeScript + Tailwind app with the i18n provider (bn/en), `formatNumber`/`formatMoney`/`bnDigits` helpers, BD phone validation, a typed `content.json` loader, self-hosted Bangla/Latin fonts, and the route skeleton (`/`, `/product/:slug`, `/order-success/:orderNo`, policy pages, `/admin`).
- **Phase 1 (landing page, structural port) — mostly done, missing images.** All 10 sections of `design-reference/landing.reference.html` are ported to React components under `src/sections/` and `src/components/`, driven entirely by `data/content.json` (no hard-coded copy), with exact colours/spacing/radii/fonts copied from the reference's inline styles, plus the WhatsApp pulse/bob/float animations and `prefers-reduced-motion` handling. Verified at 1360px in both locales (bn/en) — see screenshots sent in chat. **Blocked on assets:** `assets/logo.jpg`, `assets/gold.jpg`, `assets/diamond.jpg`, `assets/silver.jpg` were not part of the handoff upload, so product/logo images render as broken-image placeholders. `data/design-tokens.json` is still a **placeholder** reconstructed from SPEC/content.json — not the client's real file — though the actual reference HTML's inline colours were used directly for every ported section, so this mainly affects documentation/tooling, not the rendered pixels. No `landing.screenshot.jpg` was supplied to diff against; comparison was done by eye against the reference HTML.
- **Phase 3 (product detail pages) — done, same asset gap.** `/product/:slug` renders all 3 products (`mughal-gold`, `mughal-diamond`, `mughal-silver`) ported from `design-reference/product-{gold,diamond,silver}.reference.html`: breadcrumb + product tabs, image panel with size thumbnails, info column (specs, price, qty, CTAs), `#details` feature/spec cards, `#benefits` with the required disclaimer, a 4-item facility strip, `#compare` cards (current product highlighted), and the navy CTA band, plus a compact footer. Verified at 1360px for all 3 products and in English. Built ahead of Phase 2, so it initially used local size/qty state only — now wired to the shared cart (see Phase 2). Same missing-image gap as Phase 1.
- **Phase 2 (interactivity) — done.** Shared cart (`src/cart/CartContext.tsx`, React Context + `useReducer`, persisted to `localStorage` under `mt_cart_v1`) backs both the landing product cards and the product-page "Add to cart"/"Order now" buttons, and the header cart count. Checkout (`CheckoutSection`) is now cart-driven: real line items with qty steppers/remove, the free-delivery progress bar and `subtotal`/`delivery`/`total` rows computed via `calcDelivery`, zone auto-preselected from district (editable), bKash/Nagad show a required TrxID field (the merchant numbers themselves are hidden per CLAUDE.md rule 8 — not supplied), card is visibly disabled ("Coming soon"). Inline validation (required fields + BD phone regex) focuses the first invalid field and blocks double-submit; a valid submit clears the cart and swaps in the success card with a generated order number. **This submit is a client-only mock** — there is no backend yet, so it does not persist anything or talk to a server; Phase 4 replaces it with the real `POST /api/orders.php` call where the server recomputes prices/totals. Responsive pass: header collapses to a hamburger + slide-down nav under 900px, the hero headline and the hero's floating pack panel scale down on mobile, and checkout/forms/pill groups reflow to a single column via the same flex-wrap patterns already in the design (verified at 390px and 1360px).
- **Phases 4–7** — not started.

## Local development

```bash
cd web
cp .env.example .env
npm install
npm run dev
```

Tests: `npm run test` (Vitest). Typecheck: `npx tsc -b`.

## Repo layout

See `CLAUDE.md` → "Target repo layout".
