# MCP 連携機能設計書（mcp-server）

> **位置づけ:** 本リポジトリの**主役である MCP サーバー（`mcp-server/`）**の設計です。既存の Petclinic REST API をラップし、AI クライアント向けに Tools / Resources を公開します。
> **関連:** 使い方・環境変数は [mcp-server/README.md](../../mcp-server/README.md) / 通信の中身は [CursorとMCPのやり取り](../../mcp-server/docs/CursorとMCPのやり取り.md) / 導入時の方針は [導入計画書（履歴）](履歴/導入計画書.md)

## 1. 概要

AI クライアント（Cursor / VS Code など）から、自然言語の指示で業務データを照会・登録できるようにします。MCP サーバーは既存の Spring Boot API とは**別プロセス**で、REST を呼ぶだけの薄いラッパーです。業務ロジックは持ちません。

| 項目 | 決定内容 |
| --- | --- |
| 構成 | 独立した `mcp-server/` を新設し、既存 REST API を呼び出す |
| 技術 | Java 17、Spring Boot 3.5.8、Spring AI 1.1.2（`spring-ai-starter-mcp-server-webmvc`）、`RestClient`、Maven |
| トランスポート | Streamable HTTP（`POST /mcp`）。コンテナ間・外部 HTTP 接続も対象 |
| 提供機能 | Tools 12 種（参照 6、登録 3、個人情報の同意 3）、Resources 1 種（OpenAPI 仕様） |
| 実行環境 | `docker-compose.dev.yml` に `mcp-server` を追加し、Dev Container と共存 |

対象外: 呼び出し先（`src/`・`client/`）の仕様変更、削除・更新系ツール（誤操作防止のため提供しない）、獣医・診療科・ペット種別・ユーザーの登録。

## 2. 全体構成

```mermaid
flowchart LR
    AI["Cursor / VS Code<br/>MCP クライアント"] -->|"Streamable HTTP"| MCP
    Browser["ブラウザ"] --> Frontend

    subgraph main["本リポジトリの主役"]
        MCP["mcp-server/<br/>ポート 8090"]
    end

    subgraph sample["呼び出し先・照合用サンプル"]
        Frontend["client/<br/>ポート 4444"]
        Backend["src/ REST API<br/>ポート 9966"]
        DB[("HSQLDB")]
    end

    MCP -->|"HTTP JSON"| Backend
    Frontend -->|"HTTP JSON"| Backend
    Backend --> DB

    classDef main fill:#dcfce7,stroke:#15803d,stroke-width:2px,color:#14532d
    classDef sample fill:#dbeafe,stroke:#1d4ed8,stroke-width:2px,color:#1e3a8a
    class MCP main
    class Frontend,Backend,DB sample
```

緑＝MCP サーバー（主役）、青＝Petclinic サンプル。

- MCP は DB に直接つながらず、必ず REST API を経由します。API のバリデーションや認証設定がそのまま効きます。
- 画面と MCP は同じ API を使うため、MCP で登録したデータは画面にも反映されます。HSQLDB はメモリ上なので、`backend` の再起動で初期状態に戻ります。

> Mermaid が描画されないときは、`.vscode/settings.json` の `markdown.mermaid.enabled`、または拡張機能 `bierner.markdown-mermaid` を有効にしてください（Dev Container には入っています）。

## 3. ディレクトリ構成

`mcp-server/src/main/java/org/springframework/samples/petclinic/mcp/` の下:

| パッケージ | 内容 |
| --- | --- |
| `tools/` | `@McpTool`。`OwnerTools`、`PetTools`、`PetTypeTools`、`VetTools`、`VisitTools`、`PersonalDataConsentTools` |
| `resources/` | `OpenApiResource`（`@McpResource`） |
| `client/` | `PetclinicApiClient`（REST 呼び出し）、`ApiErrorTranslator`、`PetclinicApiException`、`dto/` |
| `privacy/` | 同意ゲート（`PersonalDataConsentAspect`）、同意の保持、検出・仮名化、セッション ID の取り出し |
| `config/` | 接続設定、`RestClientConfig`、`OriginValidationFilter`、`[mcp-trace]` のフィルター・Aspect・インターセプター |

ほかに、`pom.xml`、Maven Wrapper、本番用 `Dockerfile`、開発用 `Dockerfile.dev`（ソースをマウントして `spring-boot:run`）、`src/test/` があります。

## 4. レイヤー構成

`/mcp`（Spring AI MCP） → **Tools / Resources** → **PetclinicApiClient** → 既存 REST API の順に呼びます。

- **Tools / Resources**: MCP への入口。入力の簡単な検証（必須項目、日付形式）と、AI が読みやすい形への整形だけを担当します。
- **PetclinicApiClient**: 1 つの API 呼び出しに 1 つのメソッドを対応させます。
- **ApiErrorTranslator**: API のエラーや接続失敗を、原因と対処が分かるメッセージに変換します（6 章）。
- **privacy**: Tools の戻り値を AOP で検査し、個人情報を含み、同意が無ければ仮名化します（5.3 節）。

ツールの `description` は AI がツールを選ぶ手がかりになるため、用途と入力の制約を具体的に書きます。

## 5. 提供する機能

### 5.1 Tools

API のベース URL は、コンテナ間が `http://backend:9966/petclinic/api`、開発マシンからは `http://localhost:9966/petclinic/api` です。読み取り系は `readOnlyHint: true`、登録系は `readOnlyHint: false` かつ `destructiveHint: false`（追加のみ）を付けます。

| ツール | 種別 | 入力 | 呼び出す API |
| --- | --- | --- | --- |
| `list_owners` | 参照 | `lastName`（任意、前方一致） | `GET /owners` |
| `get_owner` | 参照 | `ownerId` | `GET /owners/{ownerId}` |
| `create_owner` | 登録 | `firstName`、`lastName`、`address`、`city`、`telephone`（すべて必須） | `POST /owners` |
| `list_pets` | 参照 | `ownerId`（任意） | `GET /pets` |
| `create_pet` | 登録 | `ownerId`、`name`、`birthDate`（`yyyy-MM-dd`）、`petTypeId` | `GET /pettypes`、`POST /owners/{ownerId}/pets` |
| `list_vets` | 参照 | なし | `GET /vets` |
| `list_pet_types` | 参照 | なし | `GET /pettypes` |
| `list_visits` | 参照 | `petId`（任意） | `GET /visits` |
| `create_visit` | 登録 | `ownerId`、`petId`、`description`、`date`（任意、省略時は当日） | `GET /owners/{ownerId}/pets/{petId}`、`POST …/visits` |
| `grant_personal_data_consent` | 同意 | `confirmed`（ユーザーが明示的に同意したときだけ `true`） | なし |
| `revoke_personal_data_consent` | 同意 | なし | なし |
| `get_personal_data_consent_status` | 同意 | なし | なし |

補足:

- **`create_owner`**: 制約は API（`OwnerFields`）に合わせます（`firstName` / `lastName` は英字のみ 1〜30 文字、`address` は 255 文字まで、`city` は 80 文字まで、`telephone` は数字のみ 20 文字まで）。MCP 側では重複して検証せず、API の結果を整形して返します。制約はツールの説明文に書き、AI が最初から正しい値を作れるようにします。
- **`create_pet`**: API はペット種別を `{"id": 1, "name": "cat"}` で受け取ります。AI には `petTypeId` だけを入力させ、`GET /pettypes` で名前を補います。存在しない ID なら、使える種別の一覧をエラーに含めます。
- **`create_visit`**: 存在しないペットを指定すると API は DB 制約違反（SQL を含む 400）を返すため、登録前にペットと飼い主の組み合わせを確認し、無ければ「見つかりません」を返します。
- **絞り込み**: API に `ownerId` / `petId` での検索が無いため、全件を取得して MCP 側で絞り込みます（サンプルの規模なら問題なし）。

### 5.2 Resources

`petclinic://openapi.yml`（`application/yaml`）で、バックエンドの OpenAPI 仕様を返します。読み込みのたびに `GET /petclinic/v3/api-docs.yaml` から取得するため、仕様の二重管理になりません。バックエンドが停止していれば、6 章の接続失敗メッセージを返します。

### 5.3 個人情報の保護（同意ゲート）

個人情報を含むツール結果は、**ユーザーの同意が無いあいだ仮名化／伏字**にして返します（`PersonalDataConsentAspect`。デモ用の機能で、`conceal` 系 MCP サーバーの考え方に倣っています）。

- **対象**: 同意系 3 ツール以外のすべてのツール。戻り値に氏名・住所・電話などが含まれていれば検査にかかります。
- **ワンショット**: `grant_personal_data_consent` の同意は、実名を 1 回返すと消費されます。次に実名が必要なときは、再度ユーザーに確認して付与します。同意は `Mcp-Session-Id` ごとにメモリ上で保持し、MCP サーバーの再起動で失われます。
- **仮名化**: ID・構造・ペット種別・診療科は維持し、氏名・市区町村・ペット名・来院メモは仮名、住所と電話は一部を伏字にします。戻り値の型は変えません。
- **切り替え**: `MCP_PERSONAL_DATA_CONSENT_REQUIRED=false` で無効化、`MCP_PERSONAL_DATA_MASKING_ENABLED=false` で「仮名化せず、同意なしは遮断」に変わります。
- **ログ**: `[mcp-trace] personal-data phase=masked|revealed|blocked`（個人情報の値は出しません）。

利用者向けの手順は [mcp-server/README.md の 5 章](../../mcp-server/README.md#5-個人情報の仮名化デモ機能)を参照してください。

## 6. エラーハンドリング

API の応答を `ApiErrorTranslator` で `PetclinicApiException` に変換し、ツールのエラー結果（`isError: true`）として返します。メッセージには「何が起きたか」と「次に何をすればよいか」を含めます。

| 状況 | API の応答 | AI に返す内容（要旨） |
| --- | --- | --- |
| 接続失敗 | 接続拒否・名前解決失敗 | 接続できない。`backend` コンテナの起動を確認 |
| タイムアウト | 応答なし | 10 秒以内に応答しなかった。時間をおいて再試行 |
| データなし | 404、本文なし | 「飼い主 ID 999 は見つかりません。`list_owners` で ID を確認」 |
| 入力不正 | 400、`errors` **ヘッダー**に JSON 配列 | 項目ごとに 1 行で列挙（例: `telephone: must match "^[0-9]*$"（入力値: abc）`） |
| その他の 400 | 400、本文に `className` と `exMessage`（SQL を含むことがある） | クラス名だけ（例: `DataIntegrityViolationException`）。関連データの有無を確認 |
| 認証エラー | 401 / 403 | `PETCLINIC_API_USERNAME` / `PASSWORD` を確認 |
| サーバーエラー | 5xx | HTTP ステータスと、`backend` のログ確認を促す |

- 入力不正の詳細は本文ではなく `errors` ヘッダーに入っているため、ヘッダーを必ず読みます。
- `exMessage` の SQL・テーブル名や、スタックトレースは AI に返しません。詳細は MCP のログ（DEBUG）にだけ出します。想定外の例外は「内部エラー」として返します。

## 7. 設定

`application.yml` に既定値を書き、環境変数で上書きします。**環境変数の一覧は [mcp-server/README.md の 6 章](../../mcp-server/README.md#6-環境変数)が正本**です。

- Spring AI: `name: petclinic-mcp-server`、`type: SYNC`、`protocol: STREAMABLE`、`capabilities.tool` / `resource: true`。
- 呼び出し先: `petclinic.api.base-url` と `timeout`（既定 `10s`）。認証情報は空なら送りません。
- 既存バックエンドは `petclinic.security.enable=false`（認証なし）のため、通常は認証情報は不要です。有効にする場合も、認証情報はコミットせず環境変数で渡します。

## 8. Docker / Dev Container 連携

- **Compose**: `docker-compose.dev.yml` の `mcp-server` サービスを、API / 画面と一緒に起動します（主経路）。ソースをマウントし、`spring-boot:run` で動かします。
- **ポート**: `8090:8090` で公開します。`127.0.0.1:8090:8090` だと、Docker Desktop（WSL2）上で Windows 側の Cursor が `ECONNREFUSED` になることがあります。
- **`depends_on`**: 起動順だけで、API の準備完了は待ちません。MCP は起動時に API へ接続せず、ツール実行時に接続します。API が起動中なら、6 章の接続失敗メッセージを返します。
- **Dev Container**: `.devcontainer/devcontainer.json` の `runServices` に `mcp-server` を含めます（接続先 `service: backend` などは変更しません）。
- **クライアント設定**: `.cursor/mcp.json` の URL は、クライアントの実行場所で変わります。

  | クライアントの実行場所 | URL |
  | --- | --- |
  | Dev Container の中（リポジトリの既定） | `http://mcp-server:8090/mcp` |
  | 開発マシン（ホスト） | `http://127.0.0.1:8090/mcp` |

  接続手順とトラブルシュートは [mcp-server/README.md の 3 章](../../mcp-server/README.md#3-cursor-から接続する)が正本です。`scripts/update-mcp-url.sh` で書き換えられます。

## 9. セキュリティ

- **公開範囲**: MCP サーバーに認証は付けず、開発マシン上での利用を前提とします。Compose は `8090:8090` で公開するため、外部ネットワークへ届く環境では使わないでください。外部へ公開する場合は、トークン認証などを別途設計します。
- **Origin 検証**: `Origin` が `MCP_ALLOWED_ORIGINS` に無い要求は 403 で拒否し、ブラウザ上の悪意あるページからの DNS リバインディングを防ぎます。`Origin` の無い要求（エディタなどのネイティブクライアント）は受け付けます。
- **操作の範囲**: 削除・更新ツールは提供しません。登録系は、AI クライアント側で実行前に確認を求める設定を推奨します。
- **情報の扱い**: 同意が無いあいだ個人情報は仮名化します（5.3 節）。エラーに SQL やスタックトレースを含めず、リクエスト本文はログに出しません。
- **公開前チェック**: 認証情報、API キー、ローカル固有のパスやホスト名が、コード・設定・コミット履歴に無いことを確認します。ライセンスは既存と同じ Apache License 2.0 です。

## 10. テストと動作確認

### 10.1 自動テスト

| 対象 | 方法 | 確認内容 |
| --- | --- | --- |
| `PetclinicApiClient` | `MockRestServiceServer` | パス・クエリの組み立て、JSON の読み込み |
| `ApiErrorTranslator` | 単体テスト | 6 章の各状況のメッセージ |
| `privacy/` | 単体テスト | 検出、仮名化、同意の消費 |
| 各 Tools | クライアントをモック | 絞り込み、`create_pet` の種別補完、`create_visit` の事前確認 |

### 10.2 手動での動作確認

1. `docker compose -f docker-compose.dev.yml up --build` で起動し、MCP Inspector（`npx @modelcontextprotocol/inspector`）で `http://localhost:8090/mcp` に接続する。ツール 12・リソース 1 が見えることを確認する。Inspector は開発マシンか `frontend` コンテナで実行する（`backend` に Node.js はない）。
2. AI クライアントから指示を出し、結果が画面（<http://localhost:4444>）および API と一致することを確認する。

   | 指示の例 | ツール | 照合先 |
   | --- | --- | --- |
   | 「鈴木さんの飼い主情報を教えて」 | `list_owners` | Find Owners で `鈴木` を検索した結果。同意前は氏名が仮名 |
   | 「獣医の一覧と専門分野を見せて」 | `list_vets` | Veterinarians 一覧 |
   | 「飼い主 ID 999 を表示して」 | `get_owner` | 「見つかりません」が返る |
   | `backend` を停止して照会 | 任意 | 接続失敗のメッセージが返る |

登録系ツールは自動テストで確認し、手動確認は任意です（確認する場合は、画面を再読み込みして反映を見ます）。

### 10.3 やり取りの可視化

`MCP_TRACE_ENABLED`（既定 `true`）で、`[mcp-trace]` 行が inbound（`/mcp` への HTTP）→ tool（名前・引数）→ outbound-api（既存 REST 呼び出し）の順に出ます。JSON-RPC 本文はログに出しません。読み方は [CursorとMCPのやり取り](../../mcp-server/docs/CursorとMCPのやり取り.md) を参照してください。

## 11. 確認済みの事項

- Spring AI 1.1.2 と Spring Boot 3.5.8 を採用（`mcp-server/pom.xml`）。
- Dev Container 内の Cursor はコンテナの loopback を見るため、`http://mcp-server:8090/mcp` を使う（8 章）。
- 登録系ツールの実行前確認は AI クライアント側の設定に委ねている（9 章）。
