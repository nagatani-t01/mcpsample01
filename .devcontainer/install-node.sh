#!/usr/bin/env bash
# ワークスペース内に Node 20 を入れる（イメージ再ビルド前の応急処置）
set -euo pipefail

NODE_VERSION="${NODE_VERSION:-v20.18.1}"
ARCH="$(uname -m)"
case "$ARCH" in
  x86_64) NODE_ARCH=x64 ;;
  aarch64|arm64) NODE_ARCH=arm64 ;;
  *) echo "unsupported arch: $ARCH" >&2; exit 1 ;;
esac

DEST="/workspace/.tools/node"
mkdir -p /workspace/.tools
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

echo "[install-node] downloading Node ${NODE_VERSION} (${NODE_ARCH})..."
curl -fsSL "https://nodejs.org/dist/${NODE_VERSION}/node-${NODE_VERSION}-linux-${NODE_ARCH}.tar.gz" \
  -o "$TMP/node.tar.gz"
tar -xzf "$TMP/node.tar.gz" -C "$TMP"
rm -rf "$DEST"
mv "$TMP/node-${NODE_VERSION}-linux-${NODE_ARCH}" "$DEST"

echo "[install-node] installed: $("$DEST/bin/node" -v)"
echo "次を実行して PATH を通してください:"
echo "  export PATH=\"/workspace/.tools/node/bin:\$PATH\""
