# 進捗（自律開発ループ）

設計: [docs/自律開発ループ設計書.md](docs/自律開発ループ設計書.md)

各項目の状態は `todo` / `in-progress` / `pr-open` / `done` / `blocked` のいずれか。
1 回の実行で触れる項目は 1 つだけ。

| ID | TODO.md の項目 | 状態 | ブランチ / PR | 最終結果 | 失敗理由 |
| --- | --- | --- | --- | --- | --- |
| T-001 | 多言語化（localization） | done | `auto/T-001-20261211-140046` / https://github.com/nagatani-t01/mcpsample01/pull/2 | サーバー検証メッセージ日本語化・locale=ja・Jestゲート最小修正。記録: `runs/T-001/20261211-140046/` | - |
| T-002 | サーバーとクライアントで、バリデーションのエラーメッセージを揃える | done | `auto/T-002-20261211-142242` / https://github.com/nagatani-t01/mcpsample01/pull/3 | NotEmpty/Digits 一致。電話は仕様どおり11桁（人修正後ゲート再計測 OK）。記録: `runs/T-002/20261211-142242/` / 再計測 `runs/T-002/20261211-151906/` | - |
| T-003 | フォームにエラーがないときだけ送信できるようにする | done | `auto/T-003-20261211-152956` / https://github.com/nagatani-t01/mcpsample01/pull/4 | 送信ボタンを必須未入力・fieldError 時に disabled。記録: `runs/T-003/20261211-152956/` | - |
| T-004 | `<a ... />` を `<Link ... />` に置き換える | done | `auto/T-004-20261214-101113` / https://github.com/nagatani-t01/mcpsample01/pull/5 | Menu と OwnersTable の内部リンクを Link 化。記録: `runs/T-004/20261214-101113/` | - |
| T-005 | テーブルをソート可能なテーブルにする（Table => Sortable Table） | pr-open | `auto/T-005-20261214-105015` / https://github.com/nagatani-t01/mcpsample01/pull/6 | サーバー SQL ソート（氏名・住所・市区町村）。電話は除外。記録: `runs/T-005/20261214-105440/` | - |
| T-006 | 有効な JSON にならない REST 呼び出し（500 など）を正しく扱い、必ず JSON が返るようにする。エラーはコンソールだけでなく画面にも表示する | todo | - | - | - |
| T-007 | fetch の呼び出しを専用の関数に集約し、エラー処理を追加する | todo | - | - | - |
| T-008 | OwnersPage を OwnerPage に名前変更する | todo | - | - | - |
| T-009 | HTTP API のエンドポイント、クライアントのフォルダ名、ページ名で、単数形と複数形を揃える | todo | - | - | - |
| T-010 | 飼い主の読み込み処理を一箇所にまとめ、API からの 404 を扱う | todo | - | - | - |
| T-011 | API から `isNew` を削除し、`id === null` で判定する | todo | - | - | - |
| T-012 | `IPetRequest` と `IEditablePet` をリファクタリングする（サーバー側の `PetRequest` も含む） | todo | - | - | - |
| T-013 | クライアント側のテストを整備する | todo | - | - | - |

`TODO.md` の残りの項目（Refactoring / New Features の一部）は、T-013 の完了後に追加する。
