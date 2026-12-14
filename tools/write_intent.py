#!/usr/bin/env python3
"""実行の意図・受け入れ条件を intent.md に固定し、会話の先頭にも残す。"""

from __future__ import annotations

import argparse
import subprocess
import sys
from pathlib import Path


TEMPLATE = """# 意図（この実行の正本）

- 項目ID: {item_id}
- 出典: {source}

## 人の意図（要約）

{intent}

## 受け入れ条件

{acceptance}

## 未決・やらないこと

{out_of_scope}

## 確認観点（人が chat.png を見るとき）

- [ ] 意図・受け入れ条件と実装は一致しているか
- [ ] 範囲外・独断はないか
- [ ] ゲート／テストの根拠は十分か
- [ ] 次に人が決めたい改善点はあるか
"""


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--run-dir", required=True)
    parser.add_argument("--item-id", required=True)
    parser.add_argument(
        "--intent",
        required=True,
        help="人の意図の要約（1〜数文）",
    )
    parser.add_argument(
        "--acceptance",
        default="",
        help="受け入れ条件（複数可。改行や / 区切り）",
    )
    parser.add_argument(
        "--out-of-scope",
        default="未記載の仕様選択は独断せず blocked にする。",
        help="やらないこと・未決の扱い",
    )
    parser.add_argument(
        "--source",
        default="PROGRESS.md / TODO.md",
        help="意図の出典",
    )
    parser.add_argument(
        "--append-chat",
        action="store_true",
        help="レビューエージェントとして conversation.json にも意図を追記する",
    )
    args = parser.parse_args()

    run_dir = Path(args.run_dir)
    run_dir.mkdir(parents=True, exist_ok=True)

    acceptance = args.acceptance.strip() or "（未記入 — 実装前に人またはレビューが具体化すること）"
    if "\n" not in acceptance and " / " in acceptance:
        acceptance = "\n".join(f"- {part.strip()}" for part in acceptance.split(" / ") if part.strip())
    elif "\n" not in acceptance and not acceptance.startswith("-"):
        acceptance = f"- {acceptance}"

    text = TEMPLATE.format(
        item_id=args.item_id,
        source=args.source.strip(),
        intent=args.intent.strip(),
        acceptance=acceptance,
        out_of_scope=args.out_of_scope.strip(),
    )
    path = run_dir / "intent.md"
    path.write_text(text, encoding="utf-8")
    print(f"written: {path}")

    if args.append_chat:
        chat_text = (
            f"【意図の固定】{args.item_id}\n"
            f"意図: {args.intent.strip()}\n"
            f"受け入れ条件:\n{acceptance}\n"
            f"未決・やらないこと: {args.out_of_scope.strip()}"
        )
        script = Path(__file__).resolve().parent / "append_conversation_message.py"
        subprocess.run(
            [
                sys.executable,
                str(script),
                "--run-dir",
                str(run_dir),
                "--speaker",
                "レビューエージェント",
                "--text",
                chat_text,
            ],
            check=True,
        )


if __name__ == "__main__":
    main()
