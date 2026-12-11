#!/usr/bin/env python3
"""エージェント同士の会話ログ（JSON）を LINE 風の PNG に変換する。

入力 JSON の形式:
{
  "title": "T-001 実行ログ",
  "messages": [
    {"speaker": "実装エージェント", "time": "10:02", "text": "..."},
    {"speaker": "レビューエージェント", "time": "10:03", "text": "..."}
  ]
}

- 話者が「実装エージェント」の発言は右側（緑の吹き出し）
- それ以外の話者は左側（白の吹き出し、名前付き）

使い方:
  python3 tools/render_line_chat.py runs/T-001/<日時>/conversation.json -o runs/T-001/<日時>/chat.png
"""

import argparse
import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

WIDTH = 720
PADDING = 24
BUBBLE_MAX_WIDTH = 480
FONT_SIZE = 26
NAME_SIZE = 22
TIME_SIZE = 18
LINE_GAP = 8
BUBBLE_PAD = 14
MESSAGE_GAP = 22

BG_COLOR = (178, 205, 226)  # LINE のトーク背景に近い色
HEADER_COLOR = (88, 117, 146)
SELF_BUBBLE = (142, 228, 113)  # LINE の緑の吹き出し
OTHER_BUBBLE = (255, 255, 255)
TEXT_COLOR = (30, 30, 30)
NAME_COLOR = (60, 60, 60)
TIME_COLOR = (90, 90, 90)

SELF_SPEAKER = "実装エージェント"
FONT_CANDIDATES = [
    "/mnt/c/Windows/Fonts/YuGothM.ttc",
    "/mnt/c/Windows/Fonts/meiryo.ttc",
    "/mnt/c/Windows/Fonts/msgothic.ttc",
    "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
    "/usr/share/fonts/truetype/noto/NotoSansCJK-Regular.ttc",
    "/usr/share/fonts/truetype/fonts-japanese-gothic.ttf",
    "/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf",
    "/usr/share/fonts/opentype/ipafont-gothic/ipagp.ttf",
]


def load_font(size: int) -> ImageFont.FreeTypeFont:
    for path in FONT_CANDIDATES:
        if Path(path).exists():
            return ImageFont.truetype(path, size)
    raise SystemExit("日本語フォントが見つかりません。FONT_CANDIDATES を確認してください。")


def wrap_text(text: str, font: ImageFont.FreeTypeFont, max_width: int) -> list[str]:
    """日本語は単語の区切りがないため、文字単位で折り返す。改行は保持する。"""
    lines: list[str] = []
    for paragraph in text.split("\n"):
        current = ""
        for char in paragraph:
            candidate = current + char
            if font.getlength(candidate) <= max_width:
                current = candidate
            else:
                lines.append(current)
                current = char
        lines.append(current)
    return lines


def draw_bubble(draw: ImageDraw.ImageDraw, x: int, y: int, lines: list[str],
                font: ImageFont.FreeTypeFont, color: tuple, time_text: str,
                time_font: ImageFont.FreeTypeFont, align_right: bool) -> int:
    line_height = font.size + LINE_GAP
    text_width = max((font.getlength(line) for line in lines), default=0)
    bubble_width = int(text_width) + BUBBLE_PAD * 2
    bubble_height = line_height * len(lines) - LINE_GAP + BUBBLE_PAD * 2

    if align_right:
        left = WIDTH - PADDING - bubble_width
        time_x = left - 8 - time_font.getlength(time_text)
    else:
        left = PADDING + 56  # 左側はアイコン分の余白
        time_x = left + bubble_width + 8

    draw.rounded_rectangle([left, y, left + bubble_width, y + bubble_height],
                           radius=16, fill=color)
    for i, line in enumerate(lines):
        draw.text((left + BUBBLE_PAD, y + BUBBLE_PAD + i * line_height), line,
                  font=font, fill=TEXT_COLOR)
    draw.text((time_x, y + bubble_height - time_font.size - 2), time_text,
              font=time_font, fill=TIME_COLOR)
    return bubble_height


def render(data: dict, output: Path) -> None:
    font = load_font(FONT_SIZE)
    name_font = load_font(NAME_SIZE)
    time_font = load_font(TIME_SIZE)
    title_font = load_font(NAME_SIZE)
    messages = data.get("messages", [])
    title = data.get("title", "会話ログ")

    # 高さを先に計算する
    max_text_width = BUBBLE_MAX_WIDTH - BUBBLE_PAD * 2
    layouts = []
    total = 90  # ヘッダー分
    for msg in messages:
        lines = wrap_text(msg.get("text", ""), font, max_text_width)
        height = (font.size + LINE_GAP) * len(lines) - LINE_GAP + BUBBLE_PAD * 2
        is_self = msg.get("speaker") == SELF_SPEAKER
        name_h = 0 if is_self else name_font.size + 6
        layouts.append((msg, lines, height, is_self, name_h))
        total += name_h + height + MESSAGE_GAP
    total += PADDING

    image = Image.new("RGB", (WIDTH, max(total, 200)), BG_COLOR)
    draw = ImageDraw.Draw(image)
    draw.rectangle([0, 0, WIDTH, 60], fill=HEADER_COLOR)
    draw.text((PADDING, 16), title, font=title_font, fill=(255, 255, 255))

    y = 90
    for msg, lines, height, is_self, name_h in layouts:
        if not is_self:
            draw.ellipse([PADDING, y, PADDING + 44, y + 44], fill=(255, 255, 255))
            draw.text((PADDING + 8, y + 10), msg.get("speaker", "?")[:1], font=name_font,
                      fill=NAME_COLOR)
            draw.text((PADDING + 56, y), msg.get("speaker", ""), font=name_font,
                      fill=NAME_COLOR)
            y += name_h
        bubble_color = SELF_BUBBLE if is_self else OTHER_BUBBLE
        draw_bubble(draw, 0, y, lines, font, bubble_color,
                    msg.get("time", ""), time_font, align_right=is_self)
        y += height + MESSAGE_GAP

    output.parent.mkdir(parents=True, exist_ok=True)
    image.save(output)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("input", type=Path, help="会話ログの JSON ファイル")
    parser.add_argument("-o", "--output", type=Path, required=True, help="出力する PNG のパス")
    args = parser.parse_args()

    data = json.loads(args.input.read_text(encoding="utf-8"))
    render(data, args.output)
    print(f"written: {args.output}")


if __name__ == "__main__":
    main()
