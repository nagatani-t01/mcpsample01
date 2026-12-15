#!/usr/bin/env python3
"""intent / conversation / summary を検証し、LINE 風 chat.png を生成する。"""

from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path

SUMMARY_REQUIRED = ("## 結果", "## 意図との差分", "## ゲート", "## 人が確認すること")
INTENT_REQUIRED = ("## 人の意図（要約）", "## 受け入れ条件", "## 未決・やらないこと")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--run-dir", required=True, help="例: runs/T-004/20261214-101113")
    parser.add_argument(
        "--allow-missing-summary",
        action="store_true",
        help="summary.md 未作成でも chat.png だけ生成する（途中確認用）",
    )
    args = parser.parse_args()

    run_dir = Path(args.run_dir)
    conversation = run_dir / "conversation.json"
    intent = run_dir / "intent.md"
    summary = run_dir / "summary.md"

    if not conversation.exists():
        raise SystemExit(f"missing: {conversation}")
    if not intent.exists():
        raise SystemExit(
            f"missing: {intent}\n"
            "先に tools/write_intent.py で意図を固定してください。"
        )

    intent_text = intent.read_text(encoding="utf-8")
    for heading in INTENT_REQUIRED:
        if heading not in intent_text:
            raise SystemExit(f"intent.md に必須見出しがありません: {heading}")

    data = json.loads(conversation.read_text(encoding="utf-8"))
    messages = data.get("messages") or []
    if not messages:
        raise SystemExit("conversation.json の messages が空です。作業中に追記してください。")

    # 意図固定の発言があるか（人間確認用）
    joined = "\n".join(str(m.get("text", "")) for m in messages)
    if "【意図の固定】" not in joined and "受け入れ条件" not in joined:
        print(
            "警告: 会話に意図固定の発言が見当たりません。"
            " write_intent.py --append-chat の利用を推奨します。",
            file=sys.stderr,
        )

    speakers = {m.get("speaker") for m in messages}
    if "実装エージェント" not in speakers:
        print("警告: 実装エージェントの発言がありません。", file=sys.stderr)
    if "レビューエージェント" not in speakers:
        print("警告: レビューエージェントの発言がありません。", file=sys.stderr)

    if not args.allow_missing_summary:
        if not summary.exists():
            raise SystemExit(
                f"missing: {summary}\n"
                "tools/write_summary.py で「意図との差分」欄付き summary を書いてください。"
            )
        summary_text = summary.read_text(encoding="utf-8")
        missing = [h for h in SUMMARY_REQUIRED if h not in summary_text]
        if missing:
            raise SystemExit(f"summary.md に必須見出しがありません: {missing}")
        if "独断" in summary_text and "逸脱・独断した点: なし" not in summary_text:
            # soft signal only
            pass

    # chat タイトルに項目IDを足して見やすくする
    item_guess = run_dir.parent.name
    title = str(data.get("title") or "")
    if item_guess and item_guess not in title:
        data["title"] = f"{item_guess} {title}".strip()
        conversation.write_text(
            json.dumps(data, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )

    out = run_dir / "chat.png"
    script = Path(__file__).resolve().parent / "render_line_chat.py"
    subprocess.run(
        [sys.executable, str(script), str(conversation), "-o", str(out)],
        check=True,
    )
    print(f"written: {out}")


if __name__ == "__main__":
    main()
