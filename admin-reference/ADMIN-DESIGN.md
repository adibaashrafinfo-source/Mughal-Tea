# Admin Panel — design & behaviour spec

**Pixel authority:** `admin-*.reference.html` (static, responsive — open at any width; CSS media queries switch layouts) and `*.screenshot.jpg` (1440px desktop, 390px mobile). `Admin.source.dc.html` is the original design-component source containing all sample data, state logic and CSS (read it for exact behaviour; it is NOT production code).
All reference HTML loads `../assets/*.jpg` (logo + packs) and Google Fonts (self-host with `@fontsource` in production).

## Layout system
* ≥960px: fixed 268px navy sidebar (`linear-gradient(180deg,#0B1E4A,#07142F)`, logo, 8 nav items with gold active state + count badges, "সাইট দেখুন" link, profile chip) + cream (`#F6F1E3`) content area, top bar with page title/subtitle, search, বাংলা|EN pill, bell with red badge, content padding 24/34px.
* <960px: sidebar hidden; top bar = logo + title + bell + avatar; **bottom tab bar** (ড্যাশবোর্ড, অর্ডার, প্রোডাক্ট, ইনভেন্টরি, আরও) with gold badges; "আরও" opens a bottom sheet (রিপোর্ট, কুরিয়ার, সেটিংস, প্রোফাইল, সাইট দেখুন). Tables become stacked cards (hidden secondary columns, status chip + action buttons below). Tabs/filters become horizontally scrollable pills. KPI grid 4 → 2 columns. Tap targets ≥44px.
* ≤1180px: two-column dashboards collapse to one column.
* Cards: white, 1px `#EDE5CC`, radius 20px. Status chips: ok `#E3F3EA/#0A4D3A`, low `#FBF1D4/#8A6200`, out `#FDE8E6/#B42318`, info `#E3EEFB/#1B4F9C`, shipped `#0B1E4A/#F2CF63`. Toggle: 48×28, on = `#0A4D3A`. Buttons: primary navy+gold text, gold, outline, small.

## Screens (route → reference file)
| Route | File | Key behaviour |
|---|---|---|
| `/admin` | admin-dashboard | Low-stock alert banner (only if any variant ≤ min); 4 KPIs (today's orders, today's sales, pending, low-stock count); 7-day sales area chart; low-stock list with +50 quick restock; recent orders; sales share donut; courier status mini-stats |
| `/admin/orders` | admin-orders | Status tabs with counts (সব/পেন্ডিং/কনফার্মড/শিপড/ডেলিভারড/বাতিল); row actions: pending → "কনফার্ম করুন"; confirmed w/o courier → "কুরিয়ারে পাঠান" (creates consignment, sets shipped, shows courier + tracking). Add: order detail drawer, print invoice/label, CSV export |
| `/admin/products` | admin-products | Left list (image, name, active chip, category, price range, total stock); right edit panel: active toggle, name, headline, badge, category, per-size price steppers (±5) with stock chip; Save; "সাইটে দেখুন" |
| `/admin/inventory` | admin-inventory | Alert banner + "সবগুলো +৫০ রিস্টক"; KPIs (total units, low, out, stock value); table: product/size/SKU, stock, level bar (stock ÷ 2×min, colour by status), min, status chip, −10/+10/+50 adjust; filter tabs সব/কম স্টক/শেষ; right: default-min stepper, dashboard alert toggle, SMS alert toggle, recent stock movements timeline. **Status rule:** `stock<=0` → out; `stock<=min` → low; else ok |
| `/admin/reports` | admin-reports | Period tabs ৭ দিন/৩০ দিন/চলতি বছর; KPIs (revenue, orders, AOV, delivery success %); bar chart (last bar gold); top products, zone split, payment split; daily summary table; CSV + PDF export |
| `/admin/courier` | admin-courier | Provider cards (Steadfast/Packzy, Pathao, RedX) with connect/disconnect + test connection; Steadfast config form (API key/secret masked, webhook URL, default pickup address); toggles: auto-send on confirm, collect COD, tracking SMS; KPIs (balance, success %, in transit, returned); recent consignments table with status chips |
| `/admin/settings` | admin-settings | Store info; delivery fee steppers (±10) + free-delivery threshold (±100); payment toggles (COD, bKash TrxID, Nagad TrxID, Card = phase 2); notification toggles; users & roles (Owner/Staff) + invite |
| `/admin/profile` | admin-profile | Avatar card + stats, language pills, personal info, change password, 2FA toggle, recent sessions |
| mobile sheet | admin-mobile-more-sheet | Bottom sheet opened by the "আরও" tab |

## Data → DB mapping
* Variants: `product_variants.stock_qty`, `min_stock`, `sku`; each +/- writes a row to **`stock_movements`** (reason `stock_in|manual_out|order|return|correction`, `balance_after`). Placing an order decrements stock inside the same transaction and logs `reason='order'`; cancelling/returning restores it.
* Alerts: `SELECT … WHERE stock_qty IS NOT NULL AND stock_qty <= min_stock` (also drives bell badge + sidebar badge + optional SMS via sms.net.bd once per crossing, not every request).
* Courier: **`courier_providers`** (keys encrypted with an `APP_KEY` from `.env`, never returned to the browser — show only masked suffix) and **`courier_consignments`**. "কুরিয়ারে পাঠান" calls the Steadfast API server-side (`POST /create_order` with invoice=order_no, recipient_name/phone/address, cod_amount = total for COD else 0), stores consignment id + tracking code; webhook `api/courier/webhook.php` (verify secret) updates status → also updates `orders.status` (in_transit→shipped, delivered, returned).
* Reports: aggregate from `orders` / `order_items` (exclude cancelled); delivery success = delivered ÷ (delivered+returned).
* Samples in the HTML (orders, names, balances, charts) are placeholders — never ship them.

## Build notes for Claude Code
1. Implement as part of `web/src/admin/*` (React Router `/admin/*`, lazy-loaded, `noindex`). Use the same Tailwind theme/tokens; port the reference CSS classes faithfully.
2. UI language: Bangla (labels from a separate `admin.bn/en` dictionary); the বাংলা|EN pill must really work.
3. All mutations hit the PHP API with CSRF + session auth (SPEC §8, §11); optimistic UI is fine but re-fetch on error.
4. Verify with Playwright screenshots at 1440 and 390 against the `.screenshot.jpg` files for every screen.
