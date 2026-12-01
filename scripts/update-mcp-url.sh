#!/usr/bin/env bash
# .cursor/mcp.json の petclinic URL を書き直す。
#
# 使い方:
#   bash scripts/update-mcp-url.sh                # Dev Container 向け: http://mcp-server:8090/mcp
#   bash scripts/update-mcp-url.sh --localhost    # ホスト直結向け: http://127.0.0.1:8090/mcp
#   bash scripts/update-mcp-url.sh --wsl-ip       # 旧 NAT 回避（非推奨・コミットしない）
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
MCP_JSON="$ROOT/.cursor/mcp.json"
MODE="mcp-server"

case "${1:-}" in
  "") ;;
  --localhost) MODE="localhost" ;;
  --wsl-ip) MODE="wsl-ip" ;;
  *)
    echo "不明な引数: $1" >&2
    echo "使い方: bash scripts/update-mcp-url.sh [--localhost|--wsl-ip]" >&2
    exit 1
    ;;
esac

resolve_wsl_ip() {
  local ip=""
  if command -v getent >/dev/null 2>&1; then
    ip="$(getent hosts host.docker.internal 2>/dev/null | awk '{print $1; exit}')"
  fi
  if [[ -z "${ip}" ]] && command -v getent >/dev/null 2>&1; then
    ip="$(getent hosts gateway.docker.internal 2>/dev/null | awk '{print $1; exit}')"
  fi
  if [[ -z "${ip}" ]]; then
    ip="$(hostname -I 2>/dev/null | awk '{print $1}')"
  fi
  printf '%s\n' "${ip}"
}

case "$MODE" in
  mcp-server) URL="http://mcp-server:8090/mcp" ;;
  localhost) URL="http://127.0.0.1:8090/mcp" ;;
  wsl-ip)
    IP="$(resolve_wsl_ip)"
    if [[ -z "${IP}" ]]; then
      echo "WSL / ホスト IP を取得できませんでした。" >&2
      exit 1
    fi
    URL="http://${IP}:8090/mcp"
    ;;
esac

mkdir -p "$(dirname "$MCP_JSON")"
cat >"$MCP_JSON" <<EOF
{
  "mcpServers": {
    "petclinic": {
      "url": "${URL}"
    }
  }
}
EOF

echo "updated: $MCP_JSON"
echo "url:     ${URL}"
echo
echo "Cursor Settings → MCP → petclinic を Reload してください。"
case "$MODE" in
  mcp-server)
    echo "Dev Container 内から Compose の mcp-server サービスへ接続します。"
    ;;
  localhost)
    echo "ホスト側 Cursor から公開ポート 8090 へ接続します（WSL2 は mirrored 推奨）。"
    ;;
  wsl-ip)
    echo "※ 環境固有 IP です。コミットしないでください。"
    ;;
esac
