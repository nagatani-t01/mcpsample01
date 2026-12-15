#!/usr/bin/env python3
"""summary.md を必須見出し付きで書く（意図との差分欄を含む）。"""

from __future__ import annotations

import argparse
from pathlib import Path

REQUIRED_HEADINGS = (
    "## 結果",
    "## 意図との差分",
    "## ゲート",
    "## 人が確認すること",
)


TEMPLATE = """# {item_id} 実行記録（{started}）

## 結果
- 項目: **{item_id}** {item_title}
- 状態: **{status}**
- ブランチ / PR: {branch_pr}

## 実施内容
{work}

## 意図との差分
- 意図どおりだった点: {matched}
- 逸脱・独断した点: {diverged}
- 次に人が決めたいこと: {ask_human}

## ゲート
{gates}

## 人が確認すること
- [ ] chat.png で意図の伝達と実行が一致しているか見る
- [ ] 意図との差分欄に見落としがないか見る
- [ ] PR をレビューし、問題なければマージして PROGRESS を done にする
"""


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--run-dir", required=True)
    parser.add_argument("--item-id", required=True)
    parser.add_argument("--item-title", default="")
    parser.add_argument("--started", default="", help="例: 2026-12-14 10:35")
    parser.add_argument("--status", required=True, help="pr-open / blocked / 作業なし など")
    parser.add_argument("--branch-pr", default="-")
    parser.add_argument("--work", default="- （記載なし）")
    parser.add_argument("--matched", default="-")
    parser.add_argument("--diverged", default="なし")
    parser.add_argument("--ask-human", default="なし")
    parser.add_argument("--gates", default="| ゲート | 結果 |\n| --- | --- |\n| （未記入） |  |")
    args = parser.parse_args()

    run_dir = Path(args.run_dir)
    run_dir.mkdir(parents=True, exist_ok=True)

    body = TEMPLATE.format(
        item_id=args.item_id,
        item_title=args.item_title.strip(),
        started=args.started.strip() or "（開始時刻未記入）",
        status=args.status.strip(),
        branch_pr=args.branch_pr.strip() or "-",
        work=args.work.strip(),
        matched=args.matched.strip(),
        diverged=args.diverged.strip(),
        ask_human=args.ask_human.strip(),
        gates=args.gates.strip(),
    )
    path = run_dir / "summary.md"
    path.write_text(body, encoding="utf-8")

    missing = [h for h in REQUIRED_HEADINGS if h not in body]
    if missing:
        raise SystemExit(f"summary.md に必須見出しがありません: {missing}")

    print(f"written: {path}")


if __name__ == "__main__":
    main()
