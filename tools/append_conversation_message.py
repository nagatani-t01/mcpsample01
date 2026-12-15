#!/usr/bin/env python3
"""runs/.../conversation.json に1発言を追記する（LINE 風 chat.png の元データ）。"""

from __future__ import annotations

import argparse
import json
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

ALLOWED_SPEAKERS = ("実装エージェント", "レビューエージェント")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--run-dir", required=True, help="例: runs/T-004/20261214-101113")
    parser.add_argument("--speaker", required=True, choices=ALLOWED_SPEAKERS)
    parser.add_argument("--text", required=True, help="発言本文")
    parser.add_argument(
        "--time",
        default="",
        help="表示時刻 HH:MM（省略時は Asia/Tokyo の現在時刻）",
    )
    args = parser.parse_args()

    run_dir = Path(args.run_dir)
    path = run_dir / "conversation.json"
    if not path.exists():
        raise SystemExit(f"conversation.json がありません: {path}（先に init_run_dir.py を実行）")

    data = json.loads(path.read_text(encoding="utf-8"))
    if "messages" not in data or not isinstance(data["messages"], list):
        data["messages"] = []

    stamp = args.time.strip() or datetime.now(ZoneInfo("Asia/Tokyo")).strftime("%H:%M")
    data["messages"].append(
        {
            "speaker": args.speaker,
            "time": stamp,
            "text": args.text.strip(),
        }
    )
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"appended: {args.speaker} @ {stamp} -> {path}")


if __name__ == "__main__":
    main()
