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
- それ以外の話者は左側（白の吹き出し）
- **両側とも話者名を必ず表示する**（人が chat.png で役割を確認するため）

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
AVATAR_SIZE = 44

BG_COLOR = (178, 205, 226)  # LINE のトーク背景に近い色
HEADER_COLOR = (88, 117, 146)
SELF_BUBBLE = (142, 228, 113)  # LINE の緑の吹き出し
OTHER_BUBBLE = (255, 255, 255)
SELF_AVATAR = (90, 170, 80)
OTHER_AVATAR = (255, 255, 255)
TEXT_COLOR = (30, 30, 30)
NAME_COLOR = (60, 60, 60)
TIME_COLOR = (90, 90, 90)

SELF_SPEAKER = "実装エージェント"
# 表示用の明示ラベル（JSON の speaker 値はそのまま。役割は2役のまま）
SPEAKER_LABELS = {
    "実装エージェント": "実装エージェント",
    "レビューエージェント": "レビューエージェント（オーケストレータ）",
}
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


def speaker_label(speaker: str) -> str:
    return SPEAKER_LABELS.get(speaker, speaker or "不明なエージェント")


def speaker_initial(speaker: str) -> str:
    label = speaker_label(speaker)
    return label[:1] if label else "?"


def draw_bubble(draw: ImageDraw.ImageDraw, y: int, lines: list[str],
                font: ImageFont.FreeTypeFont, color: tuple, time_text: str,
                time_font: ImageFont.FreeTypeFont, align_right: bool) -> int:
    line_height = font.size + LINE_GAP
    text_width = max((font.getlength(line) for line in lines), default=0)
    bubble_width = int(text_width) + BUBBLE_PAD * 2
    bubble_height = line_height * len(lines) - LINE_GAP + BUBBLE_PAD * 2

    if align_right:
        left = WIDTH - PADDING - AVATAR_SIZE - 12 - bubble_width
        time_x = left - 8 - time_font.getlength(time_text)
    else:
        left = PADDING + AVATAR_SIZE + 12
        time_x = left + bubble_width + 8

    draw.rounded_rectangle([left, y, left + bubble_width, y + bubble_height],
                           radius=16, fill=color)
    for i, line in enumerate(lines):
        draw.text((left + BUBBLE_PAD, y + BUBBLE_PAD + i * line_height), line,
                  font=font, fill=TEXT_COLOR)
    draw.text((time_x, y + bubble_height - time_font.size - 2), time_text,
              font=time_font, fill=TIME_COLOR)
    return bubble_height


def draw_speaker_header(
    draw: ImageDraw.ImageDraw,
    y: int,
    speaker: str,
    name_font: ImageFont.FreeTypeFont,
    align_right: bool,
) -> int:
    """アバター＋話者名を描き、吹き出し開始 y までの高さを返す。"""
    label = speaker_label(speaker)
    initial = speaker_initial(speaker)
    name_h = name_font.size + 6
    avatar_fill = SELF_AVATAR if align_right else OTHER_AVATAR
    initial_fill = (255, 255, 255) if align_right else NAME_COLOR

    if align_right:
        ax0 = WIDTH - PADDING - AVATAR_SIZE
        ax1 = WIDTH - PADDING
        name_w = name_font.getlength(label)
        name_x = ax0 - 10 - name_w
    else:
        ax0 = PADDING
        ax1 = PADDING + AVATAR_SIZE
        name_x = PADDING + AVATAR_SIZE + 12

    draw.ellipse([ax0, y, ax1, y + AVATAR_SIZE], fill=avatar_fill)
    # 初期はアバター中央付近に
    init_w = name_font.getlength(initial)
    draw.text(
        (ax0 + (AVATAR_SIZE - init_w) / 2, y + (AVATAR_SIZE - name_font.size) / 2 - 1),
        initial,
        font=name_font,
        fill=initial_fill,
    )
    draw.text((name_x, y), label, font=name_font, fill=NAME_COLOR)
    return name_h


def render(data: dict, output: Path) -> None:
    font = load_font(FONT_SIZE)
    name_font = load_font(NAME_SIZE)
    time_font = load_font(TIME_SIZE)
    title_font = load_font(NAME_SIZE)
    legend_font = load_font(18)
    messages = data.get("messages", [])
    title = data.get("title", "会話ログ")

    # 高さを先に計算する（両側とも名前行あり）
    max_text_width = BUBBLE_MAX_WIDTH - BUBBLE_PAD * 2
    layouts = []
    header_h = 78  # タイトル＋凡例
    total = header_h + 20
    for msg in messages:
        lines = wrap_text(msg.get("text", ""), font, max_text_width)
        height = (font.size + LINE_GAP) * len(lines) - LINE_GAP + BUBBLE_PAD * 2
        is_self = msg.get("speaker") == SELF_SPEAKER
        name_h = name_font.size + 6
        layouts.append((msg, lines, height, is_self, name_h))
        total += name_h + height + MESSAGE_GAP
    total += PADDING

    image = Image.new("RGB", (WIDTH, max(total, 200)), BG_COLOR)
    draw = ImageDraw.Draw(image)
    draw.rectangle([0, 0, WIDTH, header_h], fill=HEADER_COLOR)
    draw.text((PADDING, 12), title, font=title_font, fill=(255, 255, 255))
    legend = "左: レビューエージェント（オーケストレータ）　右: 実装エージェント"
    draw.text((PADDING, 44), legend, font=legend_font, fill=(220, 230, 240))

    y = header_h + 20
    for msg, lines, height, is_self, name_h in layouts:
        draw_speaker_header(draw, y, msg.get("speaker", ""), name_font, align_right=is_self)
        y += name_h
        bubble_color = SELF_BUBBLE if is_self else OTHER_BUBBLE
        draw_bubble(draw, y, lines, font, bubble_color,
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
