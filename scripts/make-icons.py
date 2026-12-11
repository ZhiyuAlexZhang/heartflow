#!/usr/bin/env python3
"""Draw the app icons into public/icons/. The mark is Xing's duration lines: one long, two beats,
four short, white on HeartFlow blue. Run from the app folder: python3 scripts/make-icons.py"""
from PIL import Image, ImageDraw

BLUE = (28, 176, 246)  # --color-blue-500, #1CB0F6
S = 4  # supersample

def mark(size, radius_frac, inset_frac):
    """size px square. radius_frac: corner radius of the tile (0 = full bleed). inset_frac: margin around the lines."""
    n = size * S
    im = Image.new("RGBA", (n, n), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, n - 1, n - 1), radius=int(n * radius_frac), fill=BLUE)
    x0, x1 = n * inset_frac, n * (1 - inset_frac)
    w = x1 - x0
    h = w * 6 / 28          # line height
    gap = w * 3 / 28        # between rows
    g = w * 2 / 28          # between lines in a row
    top = (n - (3 * h + 2 * gap)) / 2
    for row, count in enumerate((1, 2, 4)):
        y = top + row * (h + gap)
        lw = (w - g * (count - 1)) / count
        for i in range(count):
            x = x0 + i * (lw + g)
            d.rounded_rectangle((x, y, x + lw, y + h), radius=h / 2, fill="white")
    return im.resize((size, size), Image.LANCZOS)

if __name__ == "__main__":
    out = "public/icons"
    mark(192, 0.27, 0.21).save(f"{out}/icon-192.png")
    mark(512, 0.27, 0.21).save(f"{out}/icon-512.png")
    mark(512, 0.0, 0.28).convert("RGB").save(f"{out}/icon-maskable-512.png")   # full bleed, lines inside the safe zone
    mark(180, 0.0, 0.22).convert("RGB").save(f"{out}/apple-touch-icon.png")    # iOS rounds the corners itself
    print("icons written to", out)
