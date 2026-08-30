"""Compose Makhdom service tiles locally in Sanam category-card style (fallback when OpenAI unavailable)."""
from __future__ import annotations

import json
import shutil
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parents[1]
PROMPTS = ROOT / "scripts" / "service-tile-prompts.json"
STORE = ROOT / "src" / "data" / "store-data.ts"
OUT = ROOT / "scripts" / "generated-service-tiles"
PUBLIC = ROOT / "public" / "category-tiles"
OUT.mkdir(parents=True, exist_ok=True)
PUBLIC.mkdir(parents=True, exist_ok=True)

W = H = 1024
BG = (246, 247, 249)

GLOW_RGB = {
    "popular": (186, 230, 253),
    "electrical": (253, 230, 138),
    "plumbing": (147, 197, 253),
    "ac": (103, 232, 249),
    "finishing": (196, 181, 253),
    "appliances": (148, 163, 184),
    "building": (168, 162, 158),
    "specialty": (110, 231, 183),
}


def load_font(size: int, bold: bool = True):
    candidates = [
        r"C:\Windows\Fonts\segoeuib.ttf",
        r"C:\Windows\Fonts\arialbd.ttf",
        r"C:\Windows\Fonts\tahoma.ttf",
        r"C:\Windows\Fonts\arial.ttf",
    ]
    if not bold:
        candidates = [r"C:\Windows\Fonts\segoeui.ttf", r"C:\Windows\Fonts\arial.ttf", *candidates]
    for p in candidates:
        if Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                pass
    return ImageFont.load_default()


def parse_icons() -> dict[str, str]:
    text = STORE.read_text(encoding="utf-8")
    icons: dict[str, str] = {}
    import re

    for m in re.finditer(
        r'\{ id: "(?P<id>[^"]+)"[^}]*icon: "(?P<icon>[^"]+)"',
        text,
    ):
        icons[m.group("id")] = m.group("icon")
    return icons


def draw_title(base: Image.Image, title: str) -> None:
    draw = ImageDraw.Draw(base)
    font = load_font(58)
    max_w = W - 96
    lines, cur = [], ""
    for ch in title:
        test = cur + ch
        bbox = draw.textbbox((0, 0), test, font=font)
        if bbox[2] - bbox[0] <= max_w:
            cur = test
        else:
            if cur:
                lines.append(cur)
            cur = ch
    if cur:
        lines.append(cur)
    y = 52
    for line in lines[:2]:
        bbox = draw.textbbox((0, 0), line, font=font)
        x = (W - (bbox[2] - bbox[0])) // 2
        draw.text((x, y), line, font=font, fill=(28, 32, 38, 255))
        y += (bbox[3] - bbox[1]) + 12


def make_glow(section: str) -> Image.Image:
    color = GLOW_RGB.get(section, (186, 230, 253))
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.ellipse((-180, int(H * 0.72), W + 180, H + 380), fill=(*color, 255))
    layer = layer.filter(ImageFilter.GaussianBlur(42))
    r, g, b, a = layer.split()
    a = a.point(lambda v: int(v * 0.58))
    return Image.merge("RGBA", (r, g, b, a))


def draw_hero_icon(base: Image.Image, icon: str) -> None:
    """Large emoji-style hero with soft shadow — Sanam tile feel."""
    draw = ImageDraw.Draw(base)
    font = load_font(320, bold=False)
    bbox = draw.textbbox((0, 0), icon, font=font)
    iw, ih = bbox[2] - bbox[0], bbox[3] - bbox[1]
    x = (W - iw) // 2 - bbox[0]
    y = int(H * 0.38) - ih // 2 - bbox[1]
    # shadow
    draw.text((x + 10, y + 18), icon, font=font, fill=(0, 0, 0, 35), embedded_color=True)
    draw.text((x, y), icon, font=font, embedded_color=True)


def compose(name: str, section: str, icon: str) -> Image.Image:
    base = Image.new("RGBA", (W, H), BG + (255,))
    base = Image.alpha_composite(base, make_glow(section))
    draw_hero_icon(base, icon)
    draw_title(base, name)
    return base.convert("RGB")


def main() -> None:
    items = json.loads(PROMPTS.read_text(encoding="utf-8"))
    icons = parse_icons()
    for item in items:
        slug = item["id"]
        out = OUT / f"{slug}.webp"
        pub = PUBLIC / f"{slug}.webp"
        tile = compose(item["name"], item["section"], icons.get(slug, "🔧"))
        tile.save(out, format="WEBP", quality=86, method=4)
        shutil.copy2(out, pub)
        print(f"ok {slug}", flush=True)
    print(f"DONE {len(items)} tiles", flush=True)


if __name__ == "__main__":
    main()
