#!/usr/bin/env python3
"""自律開発ループ用の runs/<ID>/<日時>/ を作り、空の conversation.json を置く。"""

from __future__ import annotations

import argparse
import json
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--item-id", required=True, help="例: T-004")
    parser.add_argument(
        "--title",
        default="",
        help="conversation.json の title（省略時は項目IDから生成）",
    )
    parser.add_argument(
        "--runs-root",
        default="runs",
        help="runs ディレクトリ（既定: runs）",
    )
    args = parser.parse_args()

    stamp = datetime.now(ZoneInfo("Asia/Tokyo")).strftime("%Y%m%d-%H%M%S")
    run_dir = Path(args.runs_root) / args.item_id / stamp
    run_dir.mkdir(parents=True, exist_ok=True)

    title = args.title.strip() or f"{args.item_id} 実行ログ"
    conversation = {"title": title, "messages": []}
    (run_dir / "conversation.json").write_text(
        json.dumps(conversation, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    print(run_dir.as_posix())


if __name__ == "__main__":
    main()
