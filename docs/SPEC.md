# Mughal Tea — Website Specification (SPEC.md)

Client: Mughal Tea ("Shob Se Sheera Cha"), Chattogram · Agency: Abrar IT · Ref: quotation AIT/MT/2026/001
Languages: **Bangla (default) + English**, switchable at runtime.

> Authority order when anything conflicts: **(1)** `design-reference/*.reference.html` + screenshots (look & layout) → **(2)** `data/content.json` (copy & product data) → **(3)** this SPEC (behaviour) → **(4)** your own judgement (only where silent).

---

## 1. Pages & routes

| Route | Page | Reference file |
|---|---|---|
| `/` | Landing page (single long page) | `design-reference/landing.reference.html`, `landing.screenshot.jpg` |
| `/product/:slug` | Product details (`mughal-gold`, `mughal-diamond`, `mughal-silver`) | `product-gold|diamond|silver.reference.html`, `product-gold.screenshot.jpg` |
| `/order-success/:orderNo` | Order confirmation (see §5.6) | not designed — match checkout success card style |
| `/privacy` `/terms` `/refund` `/shipping` | Policy pages (placeholder text, both languages) | footer links |
| `/admin` … | Admin panel (§8) | functional, simple, use brand navy/gold |

All pages get the same top announcement bar + header + footer + floating WhatsApp button.

The reference HTML files are **pure static HTML + inline styles + a small `<style>` block**. They are the pixel authority: copy structure, spacing, font sizes, radii, colours **exactly**. Convert inline styles to Tailwind classes / CSS modules faithfully — do not "improve" the design.

## 2. Landing page — section order (top → bottom)

| # | id | Background | Content |
|---|---|---|---|
| 0 | — | `#07142F`-ish bar | Announcement bar: 3 short messages (COD, free delivery >৳1,500, hotline) |
| 1 | — | white, bottom border `#EDE5CC` | Header: logo (68px tall) · nav (আমাদের চা, তুলনা, সুবিধা, কেন মুগল টি, অর্ডার) · cart pill (navy, gold text, shows count) · **+ language switch (new, see §4)** |
| 2 | `top` | `linear-gradient(135deg,#0B1E4A,#07142F 70%)` | Hero: eyebrow pill, 2-line headline (line 1 white, line 2 gold `#F2CF63`), sub, 2 CTAs (gold filled "চা কিনুন" → `#products`; outlined "হোয়াটসঅ্যাপে অর্ডার" → wa.me), 3 ticks. Right: cream rounded panel with gold border containing 3 floating packs (Diamond left rotated −6°, Gold centre larger/front, Silver right +6°), plus decorative gold arcs behind |
| 3 | — | white | Trust strip: 4 icon+title+sub items |
| 4 | `products` | `#FBF7EC` | Section header + **3 product cards** (see §3) |
| 5 | `compare` | white | 3-product comparison table (div-based `role="table"`), rows: Tea Category, মূল আকর্ষণ, উপযোগিতা, প্যাকেজিং |
| 6 | `brand` | `#F4EEDC` | "কেন বেছে নেবেন Mughal Tea?" — 2 paragraphs, quote line, 5 checklist points |
| 7 | `facility` | white | 6 facility cards (3×2 grid) |
| 8 | `why` | `#0A4D3A` (tea green) | 3 numbered reasons, gold numerals |
| 9 | `checkout` | `#F4EEDC` | Checkout (§5) |
| 10 | — | white | Dealer CTA band |
| 11 | — | `#07142F` | Footer: logo (110px), blurb, quick links, policies, contact, payment line, © + "Design: Abrar IT" |
| — | — | fixed | WhatsApp floating button (bottom-right) with pulsing ring + tooltip pill "অর্ডার করতে মেসেজ দিন" |

## 3. Product card (landing) — SIMPLE by request

The client explicitly asked for **only**: image · name · headline · price (+ size and quantity selectors + two buttons). **No long text, no feature bullets** on the card.

Card anatomy (top→bottom): tinted image panel (theme `tint`, image with `mix-blend-mode:multiply`, product image links to its details page) with navy badge chip top-left → name (Noto Serif Bengali / Playfair, navy) → headline (muted) → size pills (১০০/২০০/৫০০ গ্রাম; selected = navy bg + gold text, idle = white + sand border) → price `৳ ৪৮০` big + `/ ৫০০ গ্রাম` small, qty stepper (− n +) on the right → two buttons: outlined "কার্টে যোগ করুন" (label flips to "যোগ হয়েছে" for 1.5 s) and filled navy "এখনই অর্ডার করুন" (adds to cart and smooth-scrolls to `#checkout`). Card hover: lift 6px + soft navy shadow.

Behaviour: size and qty are **per-product** state. Price shown = price of the selected size (quantity does not change the displayed unit price).

## 4. Bilingual (bn / en) — rules

* All strings come from `data/content.json` as `{bn,en}`. No hard-coded user-facing text in components.
* Default locale `bn`. Switch via a small pill toggle in the header (`বাংলা | EN`) styled like the cart pill/nav (navy/gold, same height). Persist in `localStorage` + `?lang=` URL param; set `<html lang>`. Do **not** change URL structure (single URL, client-side switch) unless SEO demands — see §9.
* **Digits:** in `bn` render all numbers (prices, quantities, grams, phone display, order number, counts) in Bangla digits via a `formatNumber(n, locale)` helper; in `en` use Latin digits. Thousands separator `1,500` / `১,৫০০`.
* Brand names (Mughal Gold/Diamond/Silver, Premium CTC, bKash etc.) stay in Latin in both locales where the design shows them in Latin.
* Font stack: Hind Siliguri for body (covers both), Noto Serif Bengali for Bangla headings, Playfair Display for Latin brand text/headings. In `en`, headings use Playfair Display.
* Layout must tolerate the English text being longer/shorter — don't fix widths on text containers.

## 5. Cart & checkout behaviour (ported from the prototype logic)

### 5.1 State
`cart: [{productId, sizeGrams, qty}]` persisted in `localStorage` (key `mt_cart_v1`) so it survives page navigation (landing ↔ product page). Cart count in header = sum of qty. **Initial cart is empty in production** (the prototype was pre-seeded with sample lines only for illustration).

### 5.2 Add to cart
Same product+size merges quantities. Landing card uses its selected size+qty; product page uses its own.

### 5.3 Checkout section layout
Two columns: left = form card, right = sticky order summary.
* **Delivery info:** name*, mobile* (BD format `^(?:\+?88)?01[3-9]\d{8}$`, normalise to `01XXXXXXXXX`), district* (select: Chattogram, Dhaka, Sylhet, Rajshahi, Khulna, Barishal, Rangpur, Mymensingh, Other), thana/upazila*, full address*, note (optional).
* **Delivery zone** (3 selectable cards, selected = cream bg `#FBF1D4` + 2px gold border): চট্টগ্রাম শহর ৳৬০ · ঢাকা ৳১০০ · সারা দেশ ৳১৩০. Auto-preselect from district (Chattogram→ctg, Dhaka→dhaka, else out) but the user can change it. **Fees are sample values — read from DB/`delivery_zones`, editable in admin.**
* **Payment method** (4 selectable cards same style): ক্যাশ অন ডেলিভারি, বিকাশ, নগদ, কার্ড.
  * Phase 1: `cod` works fully. `bkash`/`nagad`: show the merchant number (from `settings`) + a required TrxID field; order saved with `payment_status = pending_verification`. `card`: visible but disabled with "শীঘ্রই আসছে / Coming soon" (gateway = Phase 2, e.g. SSLCommerz/aamarPay).
* **Summary card:** each line = small pack thumb on its tint chip, name, "৫০০ গ্রাম · ৳ ৪৮০", qty stepper, line total, remove. Free-delivery progress bar (gold fill) with text "আর ৳ X কিনলেই ফ্রি ডেলিভারি" / "অভিনন্দন! আপনি ফ্রি ডেলিভারি পাচ্ছেন". Rows: সাবটোটাল, ডেলিভারি চার্জ (shows "ফ্রি" when subtotal ≥ ৳1,500; "—" when cart empty), **মোট** (large). Button "অর্ডার নিশ্চিত করুন" + small note "পেমেন্ট: {method} · নিরাপদ ও দ্রুত ডেলিভারি". Empty cart → friendly empty state + button to `#products`.
* **Totals are always recomputed on the server** from DB prices — never trust the client.

### 5.4 Validation UX
Inline errors under fields (bn/en messages in content.json), focus first invalid field, disable the submit button while submitting, prevent double submit.

### 5.5 Submit
`POST /api/orders` → on success: clear cart, show the success card (checkmark, "অর্ডার সম্পন্ন হয়েছে!", order number, "আরও অর্ডার করুন") in place of the form (same as prototype) **and** push to `/order-success/:orderNo` only if you add a route; simplest: in-place success card.

### 5.6 After order
Admin sees it instantly. Optionally (phase 2) send SMS via sms.net.bd and a WhatsApp deep-link for staff.

## 6. Responsiveness (design only exists at 1360px — derive the rest)

Breakpoints: `≥1200` = reference; `768–1199` tablet; `<768` mobile.
* Header → logo + cart + language + hamburger; nav in a slide-down panel.
* Hero: stack (text first, packs panel below, packs scaled ~0.6, keep the fan arrangement); headline ≈ 34–40px.
* Product cards: 3 → 2 → 1 columns (mobile: horizontal swipe is NOT required, just stack).
* Compare table: horizontally scrollable on mobile with sticky first column.
* Facility 3×2 → 2×3 → 1 column; Why 3 → 1; Checkout columns stack with the summary **above** the submit button; keep the summary non-sticky on mobile.
* Product page: image column on top, details below; mini size thumbnails stay in a row.
* Floating WhatsApp: 56px, bottom-right 16px; hide tooltip pill under 480px.
* Tap targets ≥44px. Test at 360, 390, 768, 1024, 1360, 1536.

## 7. Product details page — structure

1. Announcement bar + header (nav: হোম, বিবরণ, উপকারিতা, তুলনা).
2. Cream band: breadcrumb (হোম / আমাদের চা / {name}) on the left; **product tabs** (Gold | Diamond | Silver pills) on the right — tab click switches the product (route change to `/product/:slug`).
3. Two columns: **left** big tinted image panel (theme `tint`, 340px-wide pack with float animation, badge chip) + 3 mini size thumbnails below (pack image at widths 50/66/86px for 100/200/500g; selected has gold border + cream bg) ; **right**: category eyebrow (gold, letter-spaced), name (huge serif), subtitle (Playfair italic gold), headline with gold left bar, 2 intro paragraphs, divider, "প্যাকের পরিমাণ" size pills, price + qty stepper, two buttons (add to cart / order now), green WhatsApp link line, 3 small pill badges (COD, free delivery 1,500+, 100% fresh).
4. `#details`: two cards side by side — left cream card "কেন {name} অন্যান্য চায়ের থেকে আলাদা?" with 5 check-circle bullets; right navy card "প্রোডাক্ট তথ্য" spec table (Tea Category, মূল আকর্ষণ, উপযোগিতা, ব্যবহার, প্যাকেজিং, প্যাক সাইজ) gold values.
5. `#benefits`: "শরীরের জন্য সম্ভাব্য উপকারিতা" — 4 cards with icons + the disclaimer line (**must stay**: "এগুলো সম্ভাব্য উপকারিতা; ব্যক্তিভেদে ভিন্ন হতে পারে। এটি চিকিৎসা পরামর্শ নয়।").
6. Facilities strip (4 items, short text).
7. `#compare`: 3 cards; current product highlighted (gold border + glow, "আপনি দেখছেন" tag), others link to their page via "{name} দেখুন".
8. CTA band (navy) with tagline "Mughal Tea – A Sip of Tranquility in Your Daily Cup of Tea.", buttons "এখনই অর্ডার করুন" and "হোয়াটসঅ্যাপে জানুন".
9. Footer (compact version) + WhatsApp float.

"Order now" on the product page adds to cart and navigates to `/#checkout`.

## 8. Admin panel (`/admin`) — functional, not fancy

Login (email+password, session cookie, HttpOnly + Secure + SameSite=Lax, CSRF token on mutating requests, rate-limited). Screens:
1. **Orders** — table (order no, customer, phone, total, payment, status, date), filters (status/date/search phone), detail drawer (items, address, note, status log), status change buttons, courier ref field, printable invoice/label view, CSV export.
2. **Products** — edit name/headline/badge/image/features, active toggle, sort order; **variants price/stock editor** (this is how the sample 100g/200g prices get corrected).
3. **Delivery zones & settings** — fees, free-delivery threshold, bKash/Nagad numbers, WhatsApp/hotline.
4. **Blocked phones** list.
5. Dashboard cards (today/week orders, revenue, pending count) — nice-to-have.

## 9. SEO & performance

* Vite SPA is fine for the landing page, but make shareable previews work: set per-page `<title>`/meta/OG via `react-helmet-async`, **and** pre-render the 5 public routes at build time (`vite-ssg`, or a small post-build script that writes `index.html` copies with correct meta into `dist/product/mughal-gold/index.html` etc.). Needs `.htaccess` fallback (§11).
* Add JSON-LD: `Organization`, and `Product` (+ `Offer` in BDT) for each product page. `LocalBusiness` with the Chattogram address.
* `sitemap.xml`, `robots.txt`, canonical URLs, OG image (use the 3-pack hero composition export).
* Images: serve WebP/AVIF alongside the JPEG (generate at build with `sharp`), explicit width/height, `loading="lazy"` below the fold, hero image `fetchpriority="high"`. Self-host fonts via `@fontsource` (no Google CDN in production), `font-display: swap`, subset Bengali.
* Target Lighthouse mobile: Performance ≥ 90, Accessibility ≥ 95, SEO ≥ 95.

## 10. Accessibility
Semantic landmarks (`header/nav/main/footer`), one `h1` per page, visible focus ring (`2px #D9A520`, offset 2px), `aria-pressed` on size/zone/payment toggles, `aria-live="polite"` for cart count and the "added" confirmation, form labels + error `aria-describedby`, colour contrast ≥ AA (use `#8A6200` for gold text on light backgrounds, never `#D9A520`), `prefers-reduced-motion` honoured.

## 11. Backend (PHP 8.x on cPanel, MySQL, PDO)

```
public_html/
  index.html, assets/…            ← Vite build output (dist/*)
  .htaccess                       ← SPA fallback + HTTPS redirect + cache headers (see CLAUDE.md)
  api/
    config.php                    ← reads ../private/.env (outside web root if possible) ; sets CORS allow-list
    lib/ db.php, http.php, auth.php, validate.php, money.php, ratelimit.php
    products.php                  GET list / GET ?slug=
    zones.php                     GET delivery zones + settings subset (free threshold, pay numbers)
    orders.php                    POST create order
    admin/ login.php logout.php me.php orders.php order.php products.php variants.php zones.php settings.php upload.php export.php
    tools/ seed.php create-admin.php   ← CLI only (block via .htaccess in browser)
  uploads/                        ← product images (writable, no PHP execution via .htaccess)
```

### Public API contract
* `GET /api/products.php` → `{products:[{id,slug,name,category,badge:{bn,en},headline:{bn,en},…,image,theme,variants:[{id,sizeGrams,price,inStock}]}]}`
* `GET /api/zones.php` → `{zones:[{id,label:{bn,en},fee}], freeDeliveryThreshold, payments:{bkash:"01…",nagad:"01…"}}`
* `POST /api/orders.php`
  Request: `{name,phone,district,thana,address,note?,zoneId,paymentMethod,trxId?,locale,items:[{variantId,qty}],website}` (`website` = honeypot, must be empty)
  Server: validate → look up prices by `variantId` → compute subtotal, delivery (free if subtotal ≥ threshold), total → insert in a **transaction** (orders, order_items, order_status_log) → generate `order_no` `MT-YY-######`.
  Response `201`: `{ok:true, orderNo, total}`; `422`: `{ok:false, errors:{field:message}}` (messages in the request locale); `429` rate limited.
* Always JSON, UTF-8, correct HTTP codes. No stack traces to clients; log to `private/logs/`.

### Security checklist (mandatory)
PDO prepared statements only · `password_hash/verify` · session regeneration on login · CSRF token for admin mutations · login throttling (`login_attempts`) · order rate-limit (e.g. ≤5/IP/10 min via `order_rate_limit`) · honeypot · blocked_phones check · strict server-side validation · upload whitelist (jpg/png/webp, ≤2 MB, re-encode with GD, random filename, no PHP execution in `/uploads`) · CORS allow-list (the Vercel preview origin + final domain) · `.env` and `/api/tools` unreachable from the web · security headers via `.htaccess` (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, a sane CSP) · never expose DB credentials to the front-end.

## 12. Environments & deploy

* **Preview (temporary):** frontend on Vercel (`vercel.json` rewrites `/api/*` → `https://test.<client-domain>/api/*`, plus SPA fallback). API + MySQL on the client's cPanel under a test subdomain with SSL. `VITE_API_BASE=/api`.
* **Final:** remove Vercel. `npm run build` → upload `dist/*` to `public_html/`, `api/` and `uploads/` alongside, import `database/schema.sql`, run `seed.php`, `create-admin.php`, set `.env`. Same-origin → no CORS needed.
* Provide `scripts/deploy-cpanel.md` (manual FTP steps) and an optional GitHub Actions workflow that builds and FTP-deploys (`SamKirkland/FTP-Deploy-Action`) using repository secrets.
* Provide `.env.example` (never commit `.env`).

## 13. Data & content notes (flag to client)
* **Only the 500 g prices came from the quotation.** 100 g/200 g prices and delivery fees in `content.json` are **sample values**. Keep them admin-editable.
* Product/claim copy ("chemical-free", "direct from garden") and health-benefit wording comes from client copy — keep the disclaimer. Ask the client to confirm the claims.
* Missing from client: email, Facebook page, Google Maps link, bKash/Nagad merchant numbers, policy-page text, real order-success wording. Leave those slots hidden/empty rather than inventing values.
* Spelling: the design uses "মুগল টি" in nav/headings and "Mughal" in Latin. Keep exactly as in `content.json`.

## 14. Definition of done
1. Side-by-side screenshot at 1360px for landing + the 3 product pages is visually indistinguishable from the references (allow ≤2px font-rendering differences).
2. Language toggle switches **every** string and digit style on every page; no raw keys, no mixed languages.
3. Full order flow works on desktop and mobile; server-side totals match the UI; admin sees the order.
4. Lighthouse targets (§9) met; no console errors; keyboard-only navigation works.
5. `npm run build` output deploys to a clean cPanel account following `scripts/deploy-cpanel.md` with no code changes.
