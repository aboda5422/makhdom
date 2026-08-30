"""Split the dual rectangular Makhdom logo into dark/light and mark assets."""
from pathlib import Path
from PIL import Image

SRC = Path(
    r"C:\Users\aboda5422\.cursor\projects\c-Users-aboda5422-Documents-croooser-Makhdom"
    r"\assets\c__Users_aboda5422_AppData_Roaming_Cursor_User_workspaceStorage_1d273c2ccc6499e72f9c687def185155_images_ChatGPT_Image_30_______2026__05_29_06__-626a91b6-9073-441f-8ff0-837fcbae6ae6.jpg"
)
OUT = Path(r"C:\Users\aboda5422\Documents\croooser\Makhdom\public\brand")
OUT.mkdir(parents=True, exist_ok=True)

im = Image.open(SRC).convert("RGB")
w, h = im.size
print("source", w, h)

# Two stacked variants, equal halves
mid = h // 2
top = im.crop((0, 0, w, mid))  # dark-on-light
bot = im.crop((0, mid, w, h))  # light-on-dark


def trim(img: Image.Image, bg: tuple[int, int, int], thresh: int = 18) -> Image.Image:
    px = img.load()
    iw, ih = img.size
    minx, miny, maxx, maxy = iw, ih, 0, 0
    found = False
    for y in range(ih):
        for x in range(iw):
            r, g, b = px[x, y]
            if abs(r - bg[0]) > thresh or abs(g - bg[1]) > thresh or abs(b - bg[2]) > thresh:
                found = True
                minx = min(minx, x)
                miny = min(miny, y)
                maxx = max(maxx, x)
                maxy = max(maxy, y)
    if not found:
        return img
    pad = 8
    return img.crop(
        (
            max(0, minx - pad),
            max(0, miny - pad),
            min(iw, maxx + pad + 1),
            min(ih, maxy + pad + 1),
        )
    )


dark = trim(top, (255, 255, 255), 12)
light = trim(bot, (8, 18, 40), 28)
print("dark", dark.size, "light", light.size)

dark.save(OUT / "makhdom-logo-dark.png", quality=95)
light.save(OUT / "makhdom-logo-light.png", quality=95)

# Mark = left icon block (before the vertical divider ~ 28-34% of width)
dw, dh = dark.size
mark = dark.crop((0, 0, int(dw * 0.30), dh))
mark = trim(mark, (255, 255, 255), 12)
mark.save(OUT / "makhdom-logo-mark.png", quality=95)
print("mark", mark.size)
print("done")
