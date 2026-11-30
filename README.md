# Mughal Tea — website

Production site for Mughal Tea ("Shob Se Sheera Cha"), built for Abrar IT. See `CLAUDE.md` for the full build brief and `docs/SPEC.md` for behaviour. Status is tracked phase by phase per `CLAUDE.md`.

## Status

- **Phase 0 (setup) — done.** `web/` is a Vite + React 18 + TypeScript + Tailwind app with the i18n provider (bn/en), `formatNumber`/`formatMoney`/`bnDigits` helpers, BD phone validation, a typed `content.json` loader, self-hosted Bangla/Latin fonts, and the route skeleton (`/`, `/product/:slug`, `/order-success/:orderNo`, policy pages, `/admin`).
- **Phase 1 (landing page, pixel-matched) — blocked.** `design-reference/*.reference.html` + screenshots and `data/design-tokens.json` were not part of the handoff upload; `data/design-tokens.json` currently in this repo is a **placeholder** reconstructed from `docs/SPEC.md`/`data/content.json`, not the client's real file. Replace it and add the reference HTML/screenshots and `assets/` images before Phase 1 pixel-matching can start.
- **Phases 2–7** — not started.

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
