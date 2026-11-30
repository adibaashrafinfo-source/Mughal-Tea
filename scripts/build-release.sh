#!/usr/bin/env bash
# Builds a ready-to-upload release/public_html/ folder: the built frontend,
# the PHP backend (api/), an uploads/ placeholder, and .htaccess. Run this
# from the repo root: ./scripts/build-release.sh
#
# What it does NOT do: it never copies server/.env, server/private/, or any
# secrets — those stay out of the release and are created directly on the
# server (see scripts/deploy-cpanel.md).

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
WEB_DIR="$ROOT_DIR/web"
SERVER_DIR="$ROOT_DIR/server"
RELEASE_DIR="$ROOT_DIR/release"
PUBLIC_HTML="$RELEASE_DIR/public_html"

echo "==> Building frontend"
cd "$WEB_DIR"
npm ci
npm run build

echo "==> Prerendering public routes"
if [ "${SKIP_PRERENDER:-}" = "1" ]; then
  echo "    (skipping — SKIP_PRERENDER=1)"
else
  # Needs a Chromium: run `npx playwright install chromium` once beforehand,
  # or set PW_CHROMIUM_PATH to point at an existing one.
  node "$ROOT_DIR/scripts/prerender.mjs"
fi

echo "==> Assembling release/public_html"
rm -rf "$RELEASE_DIR"
mkdir -p "$PUBLIC_HTML"

cp -r "$WEB_DIR/dist/." "$PUBLIC_HTML/"
cp "$SERVER_DIR/.htaccess.example" "$PUBLIC_HTML/.htaccess"

mkdir -p "$PUBLIC_HTML/api"
rsync -a --exclude='.env' "$SERVER_DIR/api/." "$PUBLIC_HTML/api/"

mkdir -p "$PUBLIC_HTML/uploads"
cp "$SERVER_DIR/uploads/.htaccess" "$PUBLIC_HTML/uploads/.htaccess"

echo "==> Done"
echo ""
echo "release/public_html/ is ready to upload. It does NOT include:"
echo "  - server/.env or private/.env (create these directly on the server — see scripts/deploy-cpanel.md)"
echo "  - any previously uploaded product images in uploads/ (those live only on the server)"
echo ""
echo "Next: follow scripts/deploy-cpanel.md to upload and configure it."
