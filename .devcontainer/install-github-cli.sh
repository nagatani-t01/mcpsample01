#!/usr/bin/env bash
# GitHub CLI (gh) を入れる。イメージに無い場合のフォールバック（ワークスペース内）。
set -euo pipefail

if command -v gh >/dev/null 2>&1; then
  echo "[install-github-cli] already on PATH: $(command -v gh) ($(gh --version | head -1))"
  exit 0
fi

GH_VERSION="${GH_VERSION:-2.63.2}"
ARCH="$(uname -m)"
case "$ARCH" in
  x86_64) GH_ARCH=amd64 ;;
  aarch64|arm64) GH_ARCH=arm64 ;;
  *) echo "[install-github-cli] unsupported arch: $ARCH" >&2; exit 1 ;;
esac

DEST="/workspace/.tools/gh"
mkdir -p /workspace/.tools
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

TARBALL="gh_${GH_VERSION}_linux_${GH_ARCH}.tar.gz"
URL="https://github.com/cli/cli/releases/download/v${GH_VERSION}/${TARBALL}"

echo "[install-github-cli] downloading gh v${GH_VERSION} (${GH_ARCH})..."
curl -fsSL "$URL" -o "$TMP/$TARBALL"
tar -xzf "$TMP/$TARBALL" -C "$TMP"
rm -rf "$DEST"
mkdir -p "$DEST/bin"
mv "$TMP/gh_${GH_VERSION}_linux_${GH_ARCH}/bin/gh" "$DEST/bin/gh"
chmod +x "$DEST/bin/gh"

echo "[install-github-cli] installed: $("$DEST/bin/gh" --version | head -1)"
echo "PATH に含める例:"
echo "  export PATH=\"/workspace/.tools/gh/bin:\$PATH\""
echo "初回はホスト側またはコンテナ内で認証してください:"
echo "  gh auth login"
