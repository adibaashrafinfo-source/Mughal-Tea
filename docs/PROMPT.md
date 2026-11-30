# First prompt to paste into Claude Code

Put this whole folder (`mughal-tea-site/`) in an empty project directory, open Claude Code inside it, and paste:

---

You are in the Mughal Tea handoff package. First read `CLAUDE.md`, then `docs/SPEC.md`, `data/content.json`, `data/design-tokens.json`, `database/schema.sql`, and open every file in `design-reference/` (HTML + screenshots) so you know exactly what the approved design looks like.

Build the complete website following `CLAUDE.md` phases 0 → 7, in order. The stack is fixed: Vite + React + TypeScript + Tailwind for the frontend, plain PHP 8 + MySQL (PDO) for the backend on cPanel. Vercel is only a temporary preview — the final site is deployed to cPanel hosting, so nothing may depend on Vercel.

Requirements in short:
- Pixel-match the design in `design-reference/` (landing page + 3 product pages). Do not restyle or change copy.
- Bangla (default) and English with a header language switch; Bangla digits in Bangla mode.
- Product cards stay simple: image, name, headline, price, size + quantity, two buttons.
- Working cart, checkout (COD, bKash/Nagad manual TrxID, card disabled), free delivery above ৳1,500, server-side price calculation.
- Admin panel for orders, products/variant prices, delivery zones/settings.
- SEO, accessibility, performance, responsive (mobile/tablet derived from the desktop design).
- Output a ready-to-upload `release/public_html/` and a cPanel deploy guide.

Start with Phase 0 and Phase 1 now. After Phase 1, show me a 1360px screenshot comparison against `design-reference/landing.screenshot.jpg` and list any differences before continuing. Ask me only if something blocks you; otherwise make the most reasonable choice and note it.

---

Tips: run phases one at a time ("continue with Phase 2"), and after each phase ask Claude Code to re-verify against the screenshots.
