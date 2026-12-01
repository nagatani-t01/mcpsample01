#!/usr/bin/env bash
# Dev Container 作成後に Playwright（E2E）依存を入れる
set -euo pipefail

cd /workspace/e2e

echo "[setup-playwright] npm install..."
npm install

echo "[setup-playwright] install Chromium (+ OS deps)..."
export PLAYWRIGHT_BROWSERS_PATH="${PLAYWRIGHT_BROWSERS_PATH:-/workspace/e2e/.browsers}"
npx playwright install --with-deps chromium

echo "[setup-playwright] done. Run: cd e2e && npm test"
echo "  (baseURL=${PLAYWRIGHT_BASE_URL:-http://frontend:4444})"
