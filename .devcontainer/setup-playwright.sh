#!/usr/bin/env bash
# Dev Container 作成後に Playwright（E2E）依存を入れる
set -euo pipefail

# Dockerfile に Node が無い／Feature 未適用時のフォールバック
if ! command -v npm >/dev/null 2>&1; then
  if [[ -x /workspace/.tools/node/bin/npm ]]; then
    export PATH="/workspace/.tools/node/bin:$PATH"
  else
    echo "[setup-playwright] npm が見つかりません。Dev Containers: Rebuild Container を実行するか、" >&2
    echo "  bash .devcontainer/install-node.sh を実行してください。" >&2
    exit 1
  fi
fi

cd /workspace/e2e

echo "[setup-playwright] npm install..."
npm install

echo "[setup-playwright] install Chromium (+ OS deps)..."
export PLAYWRIGHT_BROWSERS_PATH="${PLAYWRIGHT_BROWSERS_PATH:-/workspace/e2e/.browsers}"
npx playwright install --with-deps chromium

echo "[setup-playwright] done. Run: cd e2e && npm test"
echo "  (baseURL=${PLAYWRIGHT_BASE_URL:-http://frontend:4444})"
