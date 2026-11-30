# Mughal Tea — website

Production site for Mughal Tea ("Shob Se Sheera Cha"), built for Abrar IT. See `CLAUDE.md` for the full build brief and `docs/SPEC.md` for behaviour. Status is tracked phase by phase per `CLAUDE.md`.

## Status

- **Phase 0 (setup) — done.** `web/` is a Vite + React 18 + TypeScript + Tailwind app with the i18n provider (bn/en), `formatNumber`/`formatMoney`/`bnDigits` helpers, BD phone validation, a typed `content.json` loader, self-hosted Bangla/Latin fonts, and the route skeleton (`/`, `/product/:slug`, `/order-success/:orderNo`, policy pages, `/admin`).
- **Phase 1 (landing page, structural port) — mostly done, missing images.** All 10 sections of `design-reference/landing.reference.html` are ported to React components under `src/sections/` and `src/components/`, driven entirely by `data/content.json` (no hard-coded copy), with exact colours/spacing/radii/fonts copied from the reference's inline styles, plus the WhatsApp pulse/bob/float animations and `prefers-reduced-motion` handling. Verified at 1360px in both locales (bn/en) — see screenshots sent in chat. **Blocked on assets:** `assets/logo.jpg`, `assets/gold.jpg`, `assets/diamond.jpg`, `assets/silver.jpg` were not part of the handoff upload, so product/logo images render as broken-image placeholders. `data/design-tokens.json` is still a **placeholder** reconstructed from SPEC/content.json — not the client's real file — though the actual reference HTML's inline colours were used directly for every ported section, so this mainly affects documentation/tooling, not the rendered pixels. No `landing.screenshot.jpg` was supplied to diff against; comparison was done by eye against the reference HTML.
- **Phases 2–7** — not started. Product pages (`design-reference/product-{gold,diamond,silver}.reference.html`) are in the repo but not yet built (Phase 3); checkout form/zone/payment pills are visually wired but not yet backed by real cart state (Phase 2).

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
