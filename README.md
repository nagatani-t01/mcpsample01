# Petclinic MCP サーバー構築サンプル

このリポジトリの主目的は、**既存 REST API をラップする MCP サーバー（`mcp-server/`）の構築・運用方法**を示すことです。

Petclinic（Spring Boot API ＋ React 画面）は、MCP の呼び出し先として動かす **サンプル業務アプリ**です。画面や API 単体の完成度より、「AI クライアント（Cursor など）↔ MCP ↔ REST API」のつなぎ方に焦点を当てています。

```text
Cursor (MCP クライアント)
    │  Streamable HTTP  (/mcp)
    ▼
mcp-server/          ← 本リポジトリの主役
    │  HTTP JSON
    ▼
Petclinic REST API   ← 既存アプリ（呼び出し先）
```

## まずやること（MCP を動かす）

```bash
# MCP + API + 画面（照合用）をまとめて起動
docker compose -f docker-compose.dev.yml up --build
# または Cursor: Dev Containers: Reopen in Container
```

| 用途 | URL |
| --- | --- |
| **MCP（主役）** | http://localhost:8090/mcp |
| API（MCP の呼び出し先） | http://localhost:9966/petclinic/ |
| 画面（結果照合用） | http://localhost:4444 |

1. `.cursor/mcp.json` は Dev Container 向けに `http://mcp-server:8090/mcp`（届かない場合は mcp-server/README）  
2. **Cursor Settings → MCP** で `petclinic` が接続済み  
3. Agent でツールを試す（例: `list_pet_types`）

詳細手順・トラブル・プライバシー・環境変数 → **[mcp-server/README.md](mcp-server/README.md)**  
通信の中身（JSON-RPC / `[mcp-trace]`）→ [mcp-server/docs/CursorとMCPのやり取り.md](mcp-server/docs/CursorとMCPのやり取り.md)

## ドキュメント（読む順の目安）

| 優先 | 内容 | 参照 |
| --- | --- | --- |
| 1 | MCP サーバーの使い方・接続 | [mcp-server/README.md](mcp-server/README.md) |
| 2 | MCP 設計（構成・ツール・方針） | [docs/MCP導入/MCP連携機能設計書.md](docs/MCP導入/MCP連携機能設計書.md) |
| 3 | 開発環境の起動（Docker / Dev Container） | [docs/環境構築手順.md](docs/環境構築手順.md) |
| 4 | Cursor↔MCP の通信可視化 | [mcp-server/docs/CursorとMCPのやり取り.md](mcp-server/docs/CursorとMCPのやり取り.md) |
| 参考 | 導入計画メモ（履歴） | [docs/MCP導入/0.概要.md](docs/MCP導入/0.概要.md) |
| 参考 | 呼び出し先 API / 画面の設計 | [docs/設計書_バックエンド.md](docs/設計書_バックエンド.md) / [docs/設計書_フロントエンド.md](docs/設計書_フロントエンド.md) |

## 付随するもの

| パス | 役割 |
| --- | --- |
| `mcp-server/` | **MCP サーバー本体**（Spring AI MCP、仮名化、トレース） |
| `src/` | Petclinic REST API（MCP が呼ぶ先） |
| `client/` | 照合用 UI |
| `e2e/` | 画面 E2E（Playwright）。MCP 本体の検証ではない |
| `docker-compose.dev.yml` | MCP 込みの開発起動 |

画面だけの Compose（`docker compose up`、MCP なし）もありますが、このサンプルの主経路ではありません。

## E2E（任意）

画面の回帰確認用です。MCP サーバーの動作確認には必須ではありません。

```bash
bash .devcontainer/install-node.sh && export PATH="/workspace/.tools/node/bin:$PATH"
bash .devcontainer/setup-playwright.sh
cd e2e && npm test
```
