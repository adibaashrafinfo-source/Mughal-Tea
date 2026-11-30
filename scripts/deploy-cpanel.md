# Deploying to cPanel

Two environments, same steps, different target:

- **Preview** (temporary, while Vercel still fronts the frontend): a test subdomain under the client's cPanel, e.g. `test.CLIENT-DOMAIN`, serving only `/api` (the frontend stays on Vercel; see `web/vercel.json`'s rewrite).
- **Final** (go-live): the real domain, serving everything — frontend and `/api` from the same origin. No CORS needed once you're here; see "Going live" below.

## 1. Build the release folder

From the repo root, with Node and PHP available locally:

```bash
npx playwright install chromium   # once, so the prerender step has a browser
./scripts/build-release.sh
```

This produces `release/public_html/` — the built frontend (`dist/*`), the PHP backend (`api/`), an `uploads/` placeholder with its PHP-execution-denying `.htaccess`, and the SPA `.htaccess`. It does **not** include any secrets or previously-uploaded images; those live only on the server (see steps 3–4).

## 2. Database

In cPanel → MySQL Databases, create a database and a user with full privileges on it. Then, via phpMyAdmin:

1. Import `database/schema.sql` (this also seeds `delivery_zones` and `settings`, with sample zone fees and empty bKash/Nagad numbers — the client edits these in `/admin` after go-live).
2. Products/variants are seeded separately in step 4 below, from `data/content.json` — not from `schema.sql`.

## 3. Upload

Via FTP/SFTP or cPanel File Manager:

1. Upload the **contents** of `release/public_html/` into the site's `public_html/` (for the preview environment, into the test subdomain's document root instead).
2. Create a `private/` directory **one level above** `public_html/` (outside the web root — cPanel typically gives you this as a sibling folder you can reach via FTP even though it's not served over HTTP). This is where `.env` and PHP error logs live; `server/api/config.php` already looks for `../../private/.env` relative to `api/`, which resolves there.
3. In `private/`, create `.env` from `server/.env.example`, filled in with:
   - the database credentials from step 2
   - `CORS_ALLOW_ORIGINS` — for the preview environment, the Vercel preview URL; for the final environment, you can leave this empty (same-origin, no CORS needed)
   - `UPLOADS_DIR` pointing at the absolute path of `public_html/uploads` on the server
   - `LOG_DIR` pointing at `private/logs` (create that folder too)
4. Make sure `uploads/` (inside `public_html/`) is writable by PHP (standard cPanel PHP-FPM ownership is usually fine by default; if uploads fail with a permissions error, `chmod 755 uploads`).

## 4. Seed products and create an admin, via cPanel's "Terminal" or SSH

```bash
cd public_html
php api/tools/seed.php
php api/tools/create-admin.php owner@client-email.com "Owner Name" owner
```

`create-admin.php` prompts for a password interactively — never pass it as a command-line argument (it would land in shell history and the server's process list).

## 5. SSL

Use cPanel's AutoSSL (or the client's existing certificate) so the site serves over HTTPS — `public_html/.htaccess` redirects HTTP → HTTPS and will loop if there's no valid certificate yet.

## 6. Smoke test

- Visit the domain: landing page loads, images load (once `assets/*.jpg` are in place — see the main README's known gaps), language switch works.
- Place a real order through the UI; confirm it appears in `/admin` → Orders.
- Log into `/admin` and confirm the dashboard stats match.
- Check `private/logs/php-error.log` is empty (or only has expected warnings).

## Going live (removing Vercel)

Once the final domain is pointed at this cPanel account:

1. Re-run `./scripts/build-release.sh` and upload fresh (so the frontend's `VITE_API_BASE=/api` same-origin build is what's live — Vercel's rewrite is no longer involved).
2. Update `private/.env`'s `CORS_ALLOW_ORIGINS` to drop the Vercel preview origin (same-origin now, so this can even be left empty).
3. Point the domain's DNS at cPanel (if it was pointing at Vercel) and remove the project from Vercel, or just stop using it — nothing in this repo depends on Vercel existing.
4. Update `web/vercel.json`'s destination domain if you keep a Vercel preview around for any reason (e.g. a staging alias) — otherwise it can be deleted along with the project.
5. Re-run the SEO prerender (`npm run prerender` from `web/`, or it's already part of `build-release.sh`) so `sitemap.xml`/canonical URLs reflect the real domain — update `web/src/lib/seo.ts`'s `SITE_URL` constant first (it's currently a documented placeholder, `https://mughaltea.com`).
