# mcp-server — Petclinic MCP サーバー

> **位置づけ:** 本リポジトリの**主役**です。既存の Petclinic REST API を、AI クライアント向けの **MCP（Streamable HTTP）** として公開します。このファイルが、起動・接続・運用手順の**正本**です。
> **関連:** 設計は [MCP連携機能設計書](../docs/MCP導入/MCP連携機能設計書.md) / 通信の中身は [CursorとMCPのやり取り](docs/CursorとMCPのやり取り.md) / 環境（Docker）は [環境構築手順](../docs/環境構築手順.md) / リポジトリ全体は [README.md](../README.md)

## 目次

1. [何を作っているか](#1-何を作っているか)
2. [起動](#2-起動)
3. [Cursor から接続する](#3-cursor-から接続する)
4. [提供するツールとリソース](#4-提供するツールとリソース)
5. [個人情報の仮名化（デモ機能）](#5-個人情報の仮名化デモ機能)
6. [環境変数](#6-環境変数)
7. [ログと通信の見方](#7-ログと通信の見方)
8. [ディレクトリ構成](#8-ディレクトリ構成)

## 1. 何を作っているか

| 層 | 役割 |
| --- | --- |
| Cursor など | MCP クライアント（自然言語 → ツール呼び出し） |
| **本サーバー** | Tools / Resources を公開。必要なら仮名化して返す |
| Petclinic API | 業務データの実体（本サーバーが HTTP で呼ぶだけ） |

特徴:

- 業務ロジックは持たず、**REST の薄いラッパー**にする。
- トランスポートは **Streamable HTTP**（`POST /mcp`）。
- 個人情報は同意前に**仮名化／伏字**にする（conceal 相当のデモ）。
- `[mcp-trace]` ログで、入出力と API 呼び出しを追える。

## 2. 起動

呼び出し先の API が必要です。開発では、まとめて起動するのが簡単です。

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

Docker / Dev Container の前提と手順は [環境構築手順](../docs/環境構築手順.md) を参照してください。

## 3. Cursor から接続する

1. **疎通を確認する**（Dev Container 内の例）

   ```bash
   curl -s -o /dev/null -w "api %{http_code}\n" http://localhost:9966/petclinic/api/pettypes
   curl -s -o /dev/null -w "mcp %{http_code}\n" http://mcp-server:8090/mcp
   ```

   ホスト側では `localhost` を使います。コンテナ一覧は、ホストで `docker compose -f docker-compose.dev.yml ps` を実行します（Dev Container 内に `docker` CLI はありません）。

2. **`.cursor/mcp.json` の URL を、クライアントの実行場所に合わせる**

   | Cursor が動く場所 | URL |
   | --- | --- |
   | Dev Container の中 | `http://mcp-server:8090/mcp`（コンテナ名を使う。マシン固有の IP は書かない） |
   | ホスト側だけで Compose を動かす | `http://127.0.0.1:8090/mcp` |

   書き換えは `bash scripts/update-mcp-url.sh`（既定は Dev Container 向け）、ホスト向けは `--localhost` を付けて実行します。

3. **Cursor Settings → MCP** で `petclinic` を Reload し、接続済みになることを確認する（ツール 12・リソース 1）。

4. **Agent で試す**

   ```text
   petclinic の MCP ツール list_pet_types を実行して、種別名を全部列挙して。
   petclinic の MCP ツール list_owners を、lastName に 鈴木 を渡して実行して。
   petclinic の MCP ツール get_owner を、ownerId に 1 を渡して実行して。
   ```

   結果は照合用画面（<http://localhost:4444>）と見比べられます。

任意: `npx @modelcontextprotocol/inspector` を実行し、`http://localhost:8090/mcp` に接続すると、ツールを直接呼べます。

### つながらないとき

| 症状 | 確認すること |
| --- | --- |
| `Connection refused` / `ECONNREFUSED 127.0.0.1:8090` | Dev Container 内の MCP クライアントはコンテナの loopback を見る。`.cursor/mcp.json` を `http://mcp-server:8090/mcp` にして Reload。ホスト直結なら `http://127.0.0.1:8090/mcp`（WSL2 は mirrored 推奨） |
| 氏名などが仮名で返る | 想定どおり。[5 章](#5-個人情報の仮名化デモ機能)の手順で、その都度同意を確認する |
| 結果が空／エラー | `backend` が起動しているか、`PETCLINIC_API_BASE_URL` が正しいか |
| 一覧にツールが出ない | `.cursor/mcp.json`、Reload、Compose の再起動 |

## 4. 提供するツールとリソース

ツール 12 個とリソース 1 個です。入出力・呼び出す API・エラー文言の詳細は [設計書の 5〜6 章](../docs/MCP導入/MCP連携機能設計書.md#5-提供する機能)を参照してください。

| ツール | 種別 | 内容 |
| --- | --- | --- |
| `list_owners` | 参照 | 飼い主の検索（`lastName` 前方一致、省略時は全件） |
| `get_owner` | 参照 | 飼い主 1 件（ペットと来院記録を含む） |
| `create_owner` | 登録 | 飼い主の登録 |
| `list_pets` | 参照 | ペット一覧（`ownerId` で絞り込み可） |
| `create_pet` | 登録 | ペットの登録 |
| `list_vets` | 参照 | 獣医一覧（診療科を含む） |
| `list_pet_types` | 参照 | ペット種別一覧 |
| `list_visits` | 参照 | 来院記録一覧（`petId` で絞り込み可） |
| `create_visit` | 登録 | 来院記録の登録 |
| `grant_personal_data_consent` | 同意 | 実名での返却に同意する（1 回限り） |
| `revoke_personal_data_consent` | 同意 | 未消費の同意を取り消す |
| `get_personal_data_consent_status` | 同意 | 未消費の同意があるかを返す |

| リソース | 内容 |
| --- | --- |
| `petclinic://openapi.yml` | Petclinic API の OpenAPI 仕様（読み込みのたびに API から取得） |

削除・更新系のツールは提供しません。

## 5. 個人情報の仮名化（デモ機能）

MCP 経由の個人情報レスポンスは、**同意が無いあいだ仮名化／伏字**にします。実名が必要なときは**その都度**ユーザーへ確認します。

流れ:

1. Agent が個人情報を含むツールを呼ぶ → 仮名で返る（`MCP_PERSONAL_DATA_MASKING_ENABLED=false` のときは遮断）。
2. Agent がユーザーに「実名で取得してよいか」を尋ねる。
3. ユーザーが同意したら、`grant_personal_data_consent`（`confirmed=true`）を呼ぶ。
4. 同じツールを再実行する → **その 1 回だけ**実名で返る。
5. 同意は消費される。別の照会でも実名が必要なら、**また 2 から**行う。

| 扱い | 対象 |
| --- | --- |
| 維持 | ID、構造、ペット種別、診療科 |
| 仮名 | 氏名、市区町村、ペット名、来院メモ |
| 一部伏字 | 住所（先頭 3 文字を残す）、電話（先頭 3 文字・末尾 2 文字を残す） |

無効化・動作の切り替え:

| やりたいこと | 設定 |
| --- | --- |
| 個人情報保護をすべて無効にする | `MCP_PERSONAL_DATA_CONSENT_REQUIRED=false` |
| 仮名化せず、同意なしは遮断する | `MCP_PERSONAL_DATA_MASKING_ENABLED=false` |

## 6. 環境変数

| 変数 | 既定 | 意味 |
| --- | --- | --- |
| `PETCLINIC_API_BASE_URL` | `http://localhost:9966/petclinic/api` | 呼び出し先 API |
| `PETCLINIC_API_TIMEOUT` | `10s` | API 呼び出しのタイムアウト |
| `PETCLINIC_API_USERNAME` / `PETCLINIC_API_PASSWORD` | 空 | API が Basic 認証のとき |
| `MCP_SERVER_PORT` | `8090` | 待ち受けポート |
| `MCP_ALLOWED_ORIGINS` | `http://localhost,http://127.0.0.1` | Origin 検証（許可リスト） |
| `MCP_TRACE_ENABLED` | `true` | `[mcp-trace]` ログの出力 |
| `MCP_PERSONAL_DATA_CONSENT_REQUIRED` | `true` | 個人情報保護の有効化 |
| `MCP_PERSONAL_DATA_MASKING_ENABLED` | `true` | 同意前は仮名化（`false` なら遮断） |

## 7. ログと通信の見方

```bash
# ホスト側で実行
docker compose -f docker-compose.dev.yml logs -f mcp-server
docker compose -f docker-compose.dev.yml logs -f mcp-server 2>&1 | grep '\[mcp-trace\]'
```

リクエスト／レスポンスとソースの対応は [CursorとMCPのやり取り](docs/CursorとMCPのやり取り.md) を参照してください。

## 8. ディレクトリ構成

```text
mcp-server/src/main/java/.../mcp/
├── tools/          # @McpTool（Owner / Pet / PetType / Vet / Visit / 同意）
├── client/         # RestClient で既存 API を呼ぶ・エラー変換
├── privacy/        # 同意ゲート・仮名化・セッション
├── config/         # 接続先・Origin 検証・トレース
└── resources/      # OpenAPI を MCP Resource として公開
```
