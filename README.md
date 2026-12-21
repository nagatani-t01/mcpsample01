# Petclinic MCP サーバー構築サンプル

既存 REST API をラップする **MCP サーバー（`mcp-server/`）の構築・運用方法**を示すサンプルです。

Petclinic（Spring Boot API ＋ React 画面）は、MCP の呼び出し先として動かす**サンプル業務アプリ**です。画面や API 単体の完成度より、「AI クライアント（Cursor など）↔ MCP ↔ REST API」のつなぎ方に焦点を当てています。

```text
Cursor (MCP クライアント)
    │  Streamable HTTP  (/mcp)
    ▼
mcp-server/          ← 本リポジトリの主役
    │  HTTP JSON
    ▼
Petclinic REST API   ← 既存アプリ（呼び出し先）
```

## クイックスタート

```bash
# MCP + API + 画面（照合用）をまとめて起動
docker compose -f docker-compose.dev.yml up --build
# または Cursor: Dev Containers: Reopen in Container
```

| 用途 | URL |
| --- | --- |
| **MCP（主役）** | <http://localhost:8090/mcp> |
| API（MCP の呼び出し先） | <http://localhost:9966/petclinic/> |
| 画面（結果照合用） | <http://localhost:4444> |

起動後の接続手順:

1. `.cursor/mcp.json` の URL を確認する（Dev Container 内の Cursor は `http://mcp-server:8090/mcp`、ホスト側は `http://127.0.0.1:8090/mcp`）。
2. **Cursor Settings → MCP** で `petclinic` が接続済みであることを確認する。
3. Agent でツールを試す（例: `list_pet_types`）。

詳細・トラブルシュート・個人情報の扱い・環境変数は [mcp-server/README.md](mcp-server/README.md) を参照してください。

## ドキュメント

全体の目次は **[docs/README.md](docs/README.md)** にあります。最初に読む順の目安は次のとおりです。

| 順 | 内容 | 参照 |
| --- | --- | --- |
| 1 | MCP サーバーの使い方・接続・ツール一覧 | [mcp-server/README.md](mcp-server/README.md) |
| 2 | MCP の設計（構成・ツール・エラー・セキュリティ） | [docs/MCP導入/MCP連携機能設計書.md](docs/MCP導入/MCP連携機能設計書.md) |
| 3 | 開発環境の起動（Docker / Dev Container） | [docs/環境構築手順.md](docs/環境構築手順.md) |
| 4 | Cursor ↔ MCP の通信の可視化 | [mcp-server/docs/CursorとMCPのやり取り.md](mcp-server/docs/CursorとMCPのやり取り.md) |
| 参考 | 呼び出し先 API / 画面の設計 | [バックエンド設計書](docs/設計書_バックエンド.md) / [フロントエンド設計書](docs/設計書_フロントエンド.md) |
| 参考 | 自律開発ループ（定期実行で `TODO.md` を消化する仕組み） | [docs/自律開発ループ設計書.md](docs/自律開発ループ設計書.md) |

## ディレクトリ

| パス | 役割 |
| --- | --- |
| `mcp-server/` | **MCP サーバー本体**（Spring AI MCP、仮名化、トレース） |
| `src/` | Petclinic REST API（MCP が呼ぶ先） |
| `client/` | 照合用 UI（React） |
| `e2e/` | 画面 E2E（Playwright）。MCP 本体の検証ではない |
| `docs/` | 設計書・手順書（目次は [docs/README.md](docs/README.md)） |
| `docker-compose.dev.yml` | MCP 込みの開発用起動（主経路） |
| `docker-compose.yml` | 画面 ＋ API のみ（MCP なし）。主経路ではない |
| `tools/` / `runs/` / `PROGRESS.md` / `TODO.md` | 自律開発ループ用（[設計書](docs/自律開発ループ設計書.md)） |

## E2E（任意）

画面の回帰確認用です。MCP サーバーの動作確認には必須ではありません。

```bash
bash .devcontainer/install-node.sh && export PATH="/workspace/.tools/node/bin:$PATH"
bash .devcontainer/setup-playwright.sh
cd e2e && npm test
```

## ライセンス

[LICENSE.txt](LICENSE.txt)（Apache License 2.0）を参照してください。
