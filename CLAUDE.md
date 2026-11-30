# CLAUDE.md — Mughal Tea website (build instructions)

You are building the production website for **Mughal Tea** ("Shob Se Sheera Cha", Chattogram, Bangladesh) for the agency **Abrar IT**. The design is **already approved**. Your job is to implement it **same-to-same**, make it fully functional (cart, checkout, admin), bilingual (**Bangla + English**), and deployable to cPanel.

Read in this order before writing any code:
1. `docs/SPEC.md` — complete blueprint (pages, behaviour, API, security, deploy).
2. `data/content.json` — all copy + product data, every string `{bn,en}`.
3. `data/design-tokens.json` — colours, fonts, motion.
4. `design-reference/` — **pixel authority**: `landing.reference.html`, `product-{gold,diamond,silver}.reference.html` (static HTML with the exact inline styles) and the `.screenshot.jpg` files. Open them in a browser (they load `../assets/*.jpg`; fonts need internet or install `@fontsource`).
5. `database/schema.sql` — MySQL schema.

## Non-negotiable rules
1. **Match the design exactly.** Port markup, spacing, sizes, radii, colours, shadows, animations from the reference HTML. Do not restyle, "modernise", add sections, or change copy. When the reference is silent (mobile, admin, error states) follow SPEC §6/§8 and the same visual language (navy/gold/cream, rounded 24px cards).
2. **No hard-coded user-facing strings** in components — everything via `content.json` + a `t()` helper. Every string exists in bn and en.
3. **Bangla digits in bn, Latin digits in en** (prices, qty, grams, counts, phone display, order numbers).
4. **Server is the source of truth for prices/totals.** Client numbers are display-only.
5. **The final site runs on cPanel (PHP + MySQL), not Vercel.** Vercel is only a temporary preview. Do not use Next.js/Vercel-only features, serverless functions, Vercel Blob/KV/Postgres, or any Node runtime in production.
6. Product images have white backgrounds → use `mix-blend-mode: multiply` on tinted panels (never on the navy hero — the hero uses the cream panel).
7. Keep the health-benefit **disclaimer** and don't add medical claims.
8. Don't invent missing client data (email, Facebook, map, merchant numbers). Hide those UI slots until values exist (SPEC §13).
9. Don't commit secrets. Provide `.env.example` only.

## Tech stack (fixed)
* **Frontend:** Vite + React 18 + TypeScript, Tailwind CSS 3/4, React Router, `react-helmet-async`, `vite-ssg` or a post-build prerender script (SPEC §9). State: React Context + `useReducer` (cart, locale). No heavy UI kit.
* **Fonts:** `@fontsource/hind-siliguri`, `@fontsource/noto-serif-bengali`, `@fontsource/playfair-display` (self-hosted, subset).
* **Backend:** plain **PHP 8.x** + PDO (MySQL, utf8mb4), no framework (small helper lib in `api/lib`). Must run on typical cPanel shared hosting.
* **Images:** originals in `assets/`; generate WebP at build via `sharp`.
* **Tests:** Vitest for helpers (money, digits, validation, free-delivery logic) + Playwright screenshot test at 1360px against the references.

## Target repo layout
```
/ (repo root)
  CLAUDE.md  docs/  data/  database/  design-reference/  assets/      ← from this handoff package (keep)
  web/                       ← Vite app
    src/{components,sections,pages,admin,i18n,lib,hooks,styles}/
    public/{assets,favicon,robots.txt}
    vercel.json  .env.example  vite.config.ts  tailwind.config.ts
  server/                    ← what gets uploaded to public_html/api
    api/ …  (see SPEC §11)
    .htaccess.example
  scripts/{deploy-cpanel.md, build-release.sh, prerender.ts}
  .github/workflows/deploy.yml   (optional FTP deploy)
```
`scripts/build-release.sh` must produce a ready-to-upload folder `release/public_html/` (dist + api + uploads placeholder + `.htaccess`).

## Build phases — do them in order, verify each before moving on

**Phase 0 — Setup:** scaffold `web/`, Tailwind theme from `design-tokens.json`, fonts, i18n provider (`bn` default, `en`), `formatNumber`, `formatMoney`, content loader, route skeleton. Commit.

**Phase 1 — Landing page static:** implement every section of SPEC §2 pixel-matched to `landing.reference.html` using `content.json`. Include all animations (WhatsApp pulse, pack float, hover lift) + `prefers-reduced-motion`. Verify with a 1360px screenshot overlay vs `landing.screenshot.jpg`.

**Phase 2 — Interactivity:** product-card size/qty/add, cart context + localStorage, checkout form, zone/payment selection, free-delivery bar, totals, empty state, validation, language switch (header pill). Responsive pass (SPEC §6).

**Phase 3 — Product pages:** `/product/:slug` for the 3 products matching the 3 product reference files, tabs, size thumbs, sticky header cart count, comparison cards, CTA band.

**Phase 4 — Backend:** `server/api` per SPEC §11 + `database/schema.sql`; `seed.php` loads products/variants from `data/content.json`; `create-admin.php`; endpoints; security checklist; rate limiting; honeypot; transaction on order insert. Wire the frontend (`VITE_API_BASE`), with a **mock-data mode** (`VITE_USE_MOCK=1`) so the UI works with no backend (useful for the first Vercel preview).

**Phase 5 — Admin panel:** SPEC §8 (orders, products+variants, zones/settings, blocked phones, CSV export, printable invoice).

**Phase 6 — SEO/perf/a11y:** SPEC §9–10, prerender, JSON-LD, sitemap, OG image, WebP, Lighthouse run, axe check.

**Phase 7 — Deploy:** `vercel.json` (SPA fallback + `/api/*` rewrite to the cPanel test subdomain), `.htaccess`, `.env.example`, `scripts/deploy-cpanel.md`, `build-release.sh`, optional GitHub Action. Document how to remove Vercel and go live on the final domain.

## Key snippets you must follow

**Money / free delivery**
```ts
const FREE_THRESHOLD = 1500; // from settings
delivery = subtotal === 0 || subtotal >= FREE_THRESHOLD ? 0 : zoneFee;
total = subtotal + delivery;
freeLeft = FREE_THRESHOLD - subtotal; // show "আর ৳ {freeLeft} কিনলেই ফ্রি ডেলিভারি" when > 0
freePct = Math.min(100, Math.round(subtotal / FREE_THRESHOLD * 100));
```

**Bangla digits**
```ts
const bnDigits = (s: string|number) => String(s).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[+d]);
const fmt = (n:number, loc:'bn'|'en') => loc==='bn' ? bnDigits(n.toLocaleString('en-US')) : n.toLocaleString('en-US');
```

**Selected/idle toggle styles (size, zone, payment pills)**
* size pill selected: `bg #0B1E4A, text #F2CF63, border 1.5px #0B1E4A`; idle: `bg #fff, text #0B1E4A, border 1.5px #D9D2BE`.
* zone/payment card selected: `bg #FBF1D4, text #0B1E4A, border 2px #D9A520`; idle: `bg #FFFEFA, border 1.5px #D9D2BE`.

**Phone validation:** `/^(?:\+?88)?01[3-9]\d{8}$/` → normalise to `01XXXXXXXXX`.

**`.htaccess` (public_html) — create this**
```apache
RewriteEngine On
RewriteCond %{HTTPS} !=on
RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
RewriteRule ^api/ - [L]
RewriteRule ^uploads/ - [L]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^ index.html [L]
<IfModule mod_headers.c>
  Header set X-Content-Type-Options "nosniff"
  Header set Referrer-Policy "strict-origin-when-cross-origin"
  Header set X-Frame-Options "SAMEORIGIN"
</IfModule>
<FilesMatch "\.(js|css|woff2|webp|jpg|png|svg)$">
  Header set Cache-Control "public, max-age=31536000, immutable"
</FilesMatch>
```
(`uploads/.htaccess`: `php_flag engine off` / `RemoveHandler .php` and deny `.php`.)

**vercel.json (preview only)**
```json
{ "rewrites": [
  { "source": "/api/:path*", "destination": "https://test.CLIENT-DOMAIN/api/:path*" },
  { "source": "/(.*)", "destination": "/index.html" } ] }
```

## How to verify (do this, don't assume)
* After each phase run the app, take Playwright screenshots at 1360px and compare with `design-reference/*.screenshot.jpg`; fix every visible difference (spacing, weight, colour, radius, image position).
* Toggle bn/en on every page and grep the DOM for leftover raw keys or untranslated strings.
* Place a real order against the PHP API locally (`php -S localhost:8080 -t server`) with a local MySQL; confirm DB rows and server-side totals.
* Run unit tests, `tsc --noEmit`, ESLint, Lighthouse, axe.

## Known assumptions (tell Abrar IT in your final report)
* 100g/200g prices and delivery fees are **sample** values (only 500g from quotation) — editable in admin.
* bKash/Nagad are **manual TrxID** in Phase 1; card gateway is Phase 2.
* Policy pages are templates pending client review; success-message wording is provisional.
* Marketing claims (chemical-free, direct from garden) come from the client and should be confirmed by them.

## Final report format (when finished)
Short bullet list: what was built per phase · how to run locally · how to deploy to cPanel · env vars needed · anything that deviates from the references (should be none) · open questions for the client.
