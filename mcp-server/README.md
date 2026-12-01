# mcp-server — Petclinic MCP サーバー

このディレクトリが本リポジトリの**主役**です。既存の Petclinic REST API を、AI クライアント向けの **MCP（Streamable HTTP）** として公開します。

設計の詳細は [MCP連携機能設計書](../docs/MCP導入/MCP連携機能設計書.md)、リポジトリ全体の位置づけは [readme.md](../readme.md) を参照してください。

## 何を作っているか

| 層 | 役割 |
| --- | --- |
| Cursor など | MCP クライアント（自然言語 → ツール呼び出し） |
| **本サーバー** | Tools / Resources を公開。必要なら仮名化して返す |
| Petclinic API | 業務データの実体（本サーバーが HTTP で呼ぶだけ） |

ポイント:

- 業務ロジックは持たず、**REST の薄いラッパー**にする  
- トランスポートは **Streamable HTTP**（`POST /mcp`）  
- 個人情報は同意前に**仮名化／伏字**（conceal 相当のデモ）  
- `[mcp-trace]` で入出力と API 呼び出しを追える  

## ディレクトリ（実装の見方）

```text
mcp-server/src/main/java/.../mcp/
├── tools/          # @McpTool（Owner / Pet / Vet / Visit / 同意）
├── client/         # RestClient で既存 API を呼ぶ
├── privacy/        # 同意ゲート・仮名化・セッション
├── config/         # 接続先・Origin・トレース Aspect
└── resources/      # OpenAPI を MCP Resource として公開
```

## 起動

API（呼び出し先）が必要です。開発ではまとめて起動するのが簡単です。

```bash
# リポジトリルート — MCP + API + 画面
docker compose -f docker-compose.dev.yml up --build

# MCP だけ再起動する場合
docker compose -f docker-compose.dev.yml up --build mcp-server

# ローカル単体（API が localhost:9966 で動いていること）
cd mcp-server && ./mvnw spring-boot:run
```

| 場所 | URL |
| --- | --- |
| ホスト → MCP | `http://localhost:8090/mcp` |
| Compose 内 → MCP | `http://mcp-server:8090/mcp` |
| Compose 内 → API | `http://backend:9966/petclinic/api`（`PETCLINIC_API_BASE_URL`） |

Docker / Dev Container の前提は [環境構築手順](../docs/環境構築手順.md)。

## Cursor から接続する

1. **疎通**（Dev Container 内の例）

   ```bash
   curl -s -o /dev/null -w "api %{http_code}\n" http://localhost:9966/petclinic/api/pettypes
   curl -s -o /dev/null -w "mcp %{http_code}\n" http://mcp-server:8090/mcp
   ```

   ホスト側は `localhost`。コンテナ一覧はホストで `docker compose -f docker-compose.dev.yml ps`（Dev Container 内に `docker` CLI はありません）。

2. **`.cursor/mcp.json`** — Dev Container 利用時は `http://mcp-server:8090/mcp`（コンテナ名。マシン固有 IP は書かない）。  
   ホスト側 Cursor だけで Compose を動かす場合は `http://127.0.0.1:8090/mcp`。

3. **Cursor Settings → MCP** — `petclinic` を Reload → 接続済み（ツール約 9・リソース 1）。

4. **Agent で試す**

   ```text
   petclinic の MCP ツール list_pet_types を実行して、種別名を全部列挙して。
   petclinic の MCP ツール list_owners を、lastName に 鈴木 を渡して実行して。
   petclinic の MCP ツール get_owner を、ownerId に 1 を渡して実行して。
   ```

   照合用画面: http://localhost:4444

### つながらないとき

| 症状 | 確認 |
| --- | --- |
| Connection refused / `ECONNREFUSED 127.0.0.1:8090` | Dev Container 内の MCP クライアントはコンテナの loopback を見る。`.cursor/mcp.json` を `http://mcp-server:8090/mcp` にして Reload。ホスト直結なら `http://127.0.0.1:8090/mcp`（WSL2 は mirrored 推奨） |
| 氏名などが仮名 | 想定どおり。その都度同意を確認 → `grant_personal_data_consent`（`confirmed=true`）→ 同じツールを再実行（同意は 1 回で消費） |
| 結果が空／エラー | `backend` と `PETCLINIC_API_BASE_URL` |
| 一覧に出ない | `.cursor/mcp.json`、Reload、Compose 再起動 |

任意: `npx @modelcontextprotocol/inspector` → `http://localhost:8090/mcp`

## ログと通信の見方

```bash
# ホスト側
docker compose -f docker-compose.dev.yml logs -f mcp-server
docker compose -f docker-compose.dev.yml logs -f mcp-server 2>&1 | grep '\[mcp-trace\]'
```

リクエスト／レスポンスとソースの対応 → [docs/CursorとMCPのやり取り.md](docs/CursorとMCPのやり取り.md)

## 個人情報の仮名化（デモ機能）

MCP 経由の個人情報レスポンスは、**同意が無いあいだ仮名化／伏字**します。実名が必要なときは **その都度** ユーザーへ確認します。

流れ:

1. Agent が個人情報ツールを呼ぶ → 仮名で返る（または遮断）  
2. Agent がユーザーに「実名で取得してよいか」を訊く  
3. ユーザーが同意したら `grant_personal_data_consent`（`confirmed=true`）  
4. 同じツールを再実行 → **その 1 回だけ**実名  
5. 同意は消費される。別の照会でも実名が必要なら **また 2 から**

- **維持**: ID・構造・ペット種別・診療科  
- **仮名**: 氏名・市区町村・ペット名・来院メモ  
- **一部伏字**: 住所（先頭 3）、電話（先頭 3・末尾 2）  

同意ツール: `grant_personal_data_consent` / `revoke_personal_data_consent` / `get_personal_data_consent_status`  
無効化: `MCP_PERSONAL_DATA_CONSENT_REQUIRED=false`。遮断のみ: `MCP_PERSONAL_DATA_MASKING_ENABLED=false`

## 環境変数

| 変数 | 既定 | 意味 |
| --- | --- | --- |
| `PETCLINIC_API_BASE_URL` | `http://localhost:9966/petclinic/api` | 呼び出し先 API |
| `PETCLINIC_API_USERNAME` / `PASSWORD` | 空 | API が Basic 認証のとき |
| `MCP_SERVER_PORT` | `8090` | 待ち受け |
| `MCP_ALLOWED_ORIGINS` | `http://localhost,http://127.0.0.1` | Origin 検証 |
| `MCP_TRACE_ENABLED` | `true` | `[mcp-trace]` |
| `MCP_PERSONAL_DATA_CONSENT_REQUIRED` | `true` | 個人情報保護 |
| `MCP_PERSONAL_DATA_MASKING_ENABLED` | `true` | 同意前は仮名化 |
