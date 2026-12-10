#!/usr/bin/env python3
"""Import character art from Xing's materials folder into public/img/<theme>/.

Two kinds of source art:
  - duration cards (A4, orange frame, character(s) above orange duration lines, logo bottom right):
    we keep the card cropped to its frame as a rhythm visual (card-<name>.jpg), and cut the first
    character out for the node (<name>.png).
  - standalone illustrations on white / cream: cut out and trimmed (<name>.png).
  - regions of a larger sheet, given as a fractional box (x0, y0, x1, y1):
      cover   a theme cover cropped from the lyric sheet's illustration (cover.jpg)
      crop    a painted region kept as a picture (<name>.jpg), for characters with no white-background art
      cutbox  a character on white inside a worksheet, cut out (<name>.png)

A source path starting with "@" is relative to the app folder (already-imported art).
Sources that are no longer in the materials folder are skipped; the art imported earlier stays.

Run from the app folder:  python3 scripts/import-art.py ["../HeartFlow Music and Movement"]
"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = sys.argv[1] if len(sys.argv) > 1 else "../HeartFlow Music and Movement"
OUT = "public/img"
L2 = "Level 2 Dalcroze II 课堂材料"
L3 = "Level 3 RS I 课堂材料"

TF = f"{L2}/L2 感恩节农场/L2 感恩节农场图片"
LA = f"{L2}/L3 秋末的舞曲/L3 秋末的舞曲 图片"
WHERE = f"{L3}/五彩秋天补充内容/树叶会飘向哪里？英文.jpg"

# (theme, name, source, kind[, box])  kind: card | frame | art | rgba | sheet | cover | crop | cutbox
JOBS = [
    ("autumn-story", "leaf", f"{L2}/L2 秋天的故事 图片/秋叶飘.png", "rgba"),
    ("autumn-story", "squirrel", f"{L2}/L2 秋天的故事 图片/松鼠跳.png", "art"),
    ("autumn-story", "bear", f"{L2}/L2 秋天的故事 图片/熊走路.png", "art"),
    ("autumn-story", "leaf-phrase", f"{L2}/L2 秋天的故事 图片/叶子短短长乐句.png", "frame"),
    ("autumn-story", "squirrel-phrase", f"{L2}/L2 秋天的故事 图片/松鼠短短长乐句.png", "frame"),
    ("autumn-story", "bear-phrase", f"{L2}/L2 秋天的故事 图片/熊短短长乐句.png", "frame"),
    ("autumn-story", "lyrics", f"{L2}/L2 秋天的故事 图片/秋天的故事歌词.png", "sheet"),

    ("halloween-3", "ghost", f"{L2}/L2 三拍子的万圣节 图片/幽灵飘.jpg", "card"),
    ("halloween-3", "skeleton", f"{L2}/L2 三拍子的万圣节 图片/骷髅走走走.jpg", "card"),
    ("halloween-3", "zombie", f"{L2}/L2 三拍子的万圣节 图片/僵尸一瘸一拐.jpg", "card"),
    ("halloween-3", "lyrics", f"{L2}/L2 三拍子的万圣节 图片/三拍子的万圣节歌词单.jpg", "sheet"),
    ("halloween-3", "patterns", f"{L2}/L2 三拍子的万圣节 图片/三拍子的基本节奏型.jpg", "sheet"),

    ("magic-house", "witch", f"{L3}/L3 万圣节魔法屋 图片/巫婆 飞.jpg", "card"),
    ("magic-house", "pumpkin", f"{L3}/L3 万圣节魔法屋 图片/南瓜 走.jpg", "card"),
    ("magic-house", "bat", f"{L3}/L3 万圣节魔法屋 图片/蝙蝠 扑腾.jpg", "card"),
    ("magic-house", "skeleton", f"{L3}/L3 万圣节魔法屋 图片/骷髅 咯噔咯噔.jpg", "card"),
    ("magic-house", "lyrics", f"{L3}/L3 万圣节魔法屋 图片/万圣节魔法屋歌词单.jpg", "sheet"),
    ("magic-house", "patterns", f"{L3}/L3 万圣节魔法屋 图片/两拍子的基本节奏型2.jpg", "sheet"),

    ("colorful-autumn", "stretch", f"{L3}/L3 五彩秋天 图片/孩子伸懒腰.png", "card"),
    ("colorful-autumn", "pick-throw", f"{L3}/L3 五彩秋天 图片/孩子捡抛树叶.png", "card"),
    ("colorful-autumn", "step", f"{L3}/L3 五彩秋天 图片/孩子踩树叶.png", "card"),
    ("colorful-autumn", "run", f"{L3}/L3 五彩秋天 图片/孩子小跑.png", "card"),
    ("colorful-autumn", "sun", f"{L3}/L3 五彩秋天 图片/1个太阳时值.jpg", "frame"),
    ("colorful-autumn", "wind", f"{L3}/L3 五彩秋天 图片/2个风时值.jpg", "frame"),
    ("colorful-autumn", "sun-art", f"{L3}/L3 五彩秋天 图片/太阳.png", "art"),
    ("colorful-autumn", "leaves-down", f"{L3}/L3 五彩秋天 图片/四片叶子向下飘.png", "art"),
    ("colorful-autumn", "rhythm", f"{L3}/L3 五彩秋天 图片/秋天的节奏.png", "sheet"),
    ("midautumn", "change-durations", " 中秋节主题 （L2-3）/Pictures/嫦娥奔月 时值.png", "sheet"),
    ("midautumn", "yutu-durations", " 中秋节主题 （L2-3）/Pictures/玉兔捣药 时值.png", "sheet"),
    ("midautumn", "rhythms", " 中秋节主题 （L2-3）/Pictures/嫦娥和玉兔的节奏.jpg", "sheet"),
    ("midautumn", "lyrics", " 中秋节主题 （L2-3）/Pictures/中秋节歌词单.PNG", "sheet"),
    ("colorful-autumn", "lyrics", f"{L3}/L3 五彩秋天 图片/五彩秋天歌词单.png", "sheet"),

    # --- added Dec 2026 -------------------------------------------------------------------------
    # theme covers, cropped from the illustration on each lyric sheet
    ("midautumn", "cover", "@public/img/midautumn/lyrics.jpg", "cover", (0.0, 0.56, 0.62, 0.93)),
    ("autumn-story", "cover", f"{L2}/L2 秋天的故事 图片/秋天的故事歌词.png", "cover", (0.42, 0.755, 0.90, 0.94)),
    ("halloween-3", "cover", f"{L2}/L2 三拍子的万圣节 图片/三拍子的万圣节歌词单.jpg", "cover", (0.42, 0.79, 0.90, 0.958)),
    ("thanksgiving-farm", "cover", f"{TF}/感恩节农场歌词单.png", "cover", (0.25, 0.53, 1.0, 0.848)),
    ("colorful-autumn", "cover", f"{L3}/L3 五彩秋天 图片/五彩秋天歌词单.png", "cover", (0.10, 0.69, 0.80, 0.96)),
    ("magic-house", "cover", f"{L3}/L3 万圣节魔法屋 图片/万圣节魔法屋歌词单.jpg", "cover", (0.0, 0.50, 0.38, 0.73)),
    ("late-autumn-dance", "cover", f"{LA}/a4大图-小鸟.jpg", "cover", (0.10, 0.40, 0.50, 0.68)),

    # 秋天的故事: the phrase worksheet
    ("autumn-story", "phrases", f"{L2}/L2 秋天的故事 图片/秋天的乐句活动单.png", "sheet"),

    # 五彩秋天 page ③: real up / down visuals, cut from the "Where Will the Leaves Go?" sheet
    ("colorful-autumn", "where-sheet", WHERE, "sheet"),
    ("colorful-autumn", "leaves-up-4", WHERE, "cutbox", (0.13, 0.225, 0.865, 0.36)),
    ("colorful-autumn", "leaves-down-4", WHERE, "cutbox", (0.13, 0.405, 0.865, 0.54)),
    ("colorful-autumn", "leaves-up-8", WHERE, "cutbox", (0.13, 0.585, 0.865, 0.72)),
    ("colorful-autumn", "leaves-down-8", WHERE, "cutbox", (0.13, 0.765, 0.865, 0.90)),
    ("colorful-autumn", "phrase-sheet", f"{L3}/L3 五彩秋天 图片/Musical Phrases of Autumn Leaves.jpg", "sheet"),

    # Level 2 · 感恩节农场
    ("thanksgiving-farm", "lyrics", f"{TF}/感恩节农场歌词单.png", "sheet"),
    ("thanksgiving-farm", "emma-life", f"{TF}/Emma_s Life on the Farm.jpg", "sheet"),
    ("thanksgiving-farm", "note-values", f"{TF}/音符的时值.jpg", "sheet"),
    ("thanksgiving-farm", "emma", f"{TF}/Emma_s Life on the Farm.jpg", "cutbox", (0.055, 0.378, 0.20, 0.481)),
    ("thanksgiving-farm", "farmer", f"{TF}/感恩节农场歌词单.png", "crop", (0.455, 0.53, 0.765, 0.749)),
    ("thanksgiving-farm", "turkey", f"{TF}/感恩节农场歌词单.png", "crop", (0.715, 0.562, 0.885, 0.682)),

    # Level 3 · 秋末的舞曲
    ("late-autumn-dance", "wind", f"{LA}/a4大图-风.jpg", "card"),
    ("late-autumn-dance", "bird", f"{LA}/a4大图-小鸟.jpg", "card"),
    ("late-autumn-dance", "rain", f"{LA}/a4大图-水滴.jpg", "card"),
    ("late-autumn-dance", "rhythm-wind", f"{LA}/a4大图-节奏1.jpg", "frame"),
    ("late-autumn-dance", "rhythm-bird", f"{LA}/a4大图-节奏3.jpg", "frame"),
    ("late-autumn-dance", "dog", f"{LA}/《秋末的舞曲》的曲式结构-英文.jpg", "cutbox", (0.452, 0.715, 0.552, 0.88)),
    ("late-autumn-dance", "listening-map", f"{LA}/秋末的舞曲-中文.jpg", "sheet"),
    ("late-autumn-dance", "form", f"{LA}/《秋末的舞曲》的曲式结构-英文.jpg", "sheet"),
    ("late-autumn-dance", "leaf-patterns", f"{LA}/秋风和秋叶的节奏型 中文.png", "sheet"),
]

def orange_mask(a):
    r, g, b = a[..., 0].astype(int), a[..., 1].astype(int), a[..., 2].astype(int)
    return (r > 200) & (g > 70) & (g < 200) & (b < 110) & (r - b > 110)

def runs(flags, min_gap):
    """[start, end) runs of True in a 1-D bool array, merging gaps shorter than min_gap."""
    idx = np.flatnonzero(flags)
    if idx.size == 0: return []
    out, s, p = [], idx[0], idx[0]
    for i in idx[1:]:
        if i - p > min_gap: out.append((s, p + 1)); s = i
        p = i
    out.append((s, p + 1))
    return out

def cutout(im, bg=None, tol=14, close=5):
    """Make the background transparent by flood-filling from the border. `close` dilates ink first so
    small gaps in an outline don't let the fill leak into white parts of a character (ghost, bones)."""
    a = np.asarray(im.convert("RGB")).astype(int)
    if bg is None:
        h, w, _ = a.shape
        corners = np.concatenate([a[:8, :8].reshape(-1, 3), a[:8, -8:].reshape(-1, 3), a[-8:, :8].reshape(-1, 3), a[-8:, -8:].reshape(-1, 3)])
        bg = np.median(corners, axis=0)
    dist = np.abs(a - np.array(bg)).max(axis=2)
    ink = Image.fromarray(((dist > tol) * 255).astype(np.uint8))
    if close: ink = ink.filter(ImageFilter.MaxFilter(close))
    m = Image.new("L", (ink.width + 2, ink.height + 2), 0)
    m.paste(ink, (1, 1))
    m = Image.eval(m, lambda v: 0 if v else 255)  # background candidates = 255
    ImageDraw.floodfill(m, (0, 0), 128, thresh=0)
    outside = np.asarray(m)[1:-1, 1:-1] == 128
    alpha = np.where(outside, 0, 255).astype(np.uint8)
    alpha = np.asarray(Image.fromarray(alpha).filter(ImageFilter.GaussianBlur(0.8)))
    rgba = np.dstack([np.asarray(im.convert("RGB")), alpha])
    return Image.fromarray(rgba, "RGBA")

def trim(im, pad=0.04):
    bbox = im.getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox()
    if not bbox: return im
    x0, y0, x1, y1 = bbox
    p = int(max(x1 - x0, y1 - y0) * pad)
    return im.crop((max(0, x0 - p), max(0, y0 - p), min(im.width, x1 + p), min(im.height, y1 + p)))

def fit(im, longest):
    im = im.copy(); im.thumbnail((longest, longest), Image.LANCZOS); return im

def card(src, theme, name):
    im = Image.open(src).convert("RGB")
    a = np.asarray(im)
    H, W, _ = a.shape
    om = orange_mask(a)
    rows = om.sum(axis=1); cols = om.sum(axis=0)
    frame_rows = np.flatnonzero(rows > W * 0.30)
    frame_cols = np.flatnonzero(cols > H * 0.12)
    top, bottom = frame_rows[0], frame_rows[-1]
    left, right = frame_cols[0], frame_cols[-1]
    pad = int(H * 0.012)
    # rhythm card: the frame with a little margin, logo excluded (it sits outside the frame)
    c = im.crop((max(0, left - pad), max(0, top - pad), min(W, right + pad), min(H, bottom + pad)))
    fit(c, 1400).save(f"{OUT}/{theme}/card-{name}.jpg", quality=86, optimize=True)
    # character region: inside the frame, above the duration lines. The lines are the lowest thin
    # orange band; each line is one note, and the first character stands above the first line.
    s = int(H * 0.02)
    iy0, iy1, ix0, ix1 = top + s, bottom - s, left + s, right - s
    inner = om[iy0:iy1, ix0:ix1]
    band_runs = runs(inner.sum(axis=1) > inner.shape[1] * 0.03, min_gap=3)
    band_runs = [r for r in band_runs if r[1] - r[0] < H * 0.03]
    by0, by1 = band_runs[-1]
    bars = runs(inner[by0:by1].sum(axis=0) > 0, min_gap=int(W * 0.004))
    bars = [b for b in bars if b[1] - b[0] > W * 0.02]
    bx0, bx1 = bars[0]
    grow = int((bx1 - bx0) * 0.25)  # characters overhang their line a little
    x0, x1 = ix0 + max(0, bx0 - grow), ix0 + min(inner.shape[1], bx1 + grow)
    y0, y1 = iy0, iy0 + by0 - int(H * 0.014)
    region = a[y0:y1, x0:x1].astype(int)
    ink = (255 - region.min(axis=2)) > 40
    col_runs = runs(ink.sum(axis=0) > 2, min_gap=int(W * 0.008))
    col_runs = [r for r in col_runs if r[1] - r[0] > W * 0.015]
    cx0, cx1 = col_runs[0]
    row_idx = np.flatnonzero(ink[:, cx0:cx1].sum(axis=1) > 1)
    cy0, cy1 = row_idx[0], row_idx[-1] + 1
    m = int(max(cx1 - cx0, cy1 - cy0) * 0.06)
    crop = im.crop((max(x0, x0 + cx0 - m), max(y0, y0 + cy0 - m), min(x1, x0 + cx1 + m), min(y1, y0 + cy1 + m)))  # never past the line
    fit(trim(cutout(crop, bg=(255, 255, 255), tol=18)), 640).save(f"{OUT}/{theme}/{name}.png", optimize=True)

def frame(src, theme, name):
    im = Image.open(src).convert("RGB"); a = np.asarray(im); H, W, _ = a.shape
    om = orange_mask(a)
    fr = np.flatnonzero(om.sum(axis=1) > W * 0.30); fc = np.flatnonzero(om.sum(axis=0) > H * 0.12)
    pad = int(H * 0.012)
    c = im.crop((max(0, fc[0] - pad), max(0, fr[0] - pad), min(W, fc[-1] + pad), min(H, fr[-1] + pad)))
    fit(c, 1400).save(f"{OUT}/{theme}/card-{name}.jpg", quality=86, optimize=True)

def art(src, theme, name):
    fit(trim(cutout(Image.open(src))), 640).save(f"{OUT}/{theme}/{name}.png", optimize=True)

def rgba(src, theme, name):
    fit(trim(Image.open(src).convert("RGBA")), 640).save(f"{OUT}/{theme}/{name}.png", optimize=True)

def sheet(src, theme, name):
    fit(Image.open(src).convert("RGB"), 1600).save(f"{OUT}/{theme}/{name}.jpg", quality=86, optimize=True)

def box_of(im, box):
    x0, y0, x1, y1 = box
    return im.crop((int(x0 * im.width), int(y0 * im.height), int(x1 * im.width), int(y1 * im.height)))

def cover(src, theme, name, box):
    fit(box_of(Image.open(src).convert("RGB"), box), 960).save(f"{OUT}/{theme}/{name}.jpg", quality=86, optimize=True)

def crop(src, theme, name, box):
    fit(box_of(Image.open(src).convert("RGB"), box), 640).save(f"{OUT}/{theme}/{name}.jpg", quality=88, optimize=True)

def cutbox(src, theme, name, box):
    fit(trim(cutout(box_of(Image.open(src).convert("RGB"), box), bg=(255, 255, 255), tol=18)), 640).save(f"{OUT}/{theme}/{name}.png")

if __name__ == "__main__":
    only = set(sys.argv[2:])
    Image.MAX_IMAGE_PIXELS = None
    for theme, name, src, kind, *box in JOBS:
        if only and name not in only and theme not in only: continue
        path = src[1:] if src.startswith("@") else os.path.join(ROOT, src)
        if not os.path.exists(path):
            print("skip", theme, name, "(source not in the materials folder; keeping what is already imported)")
            continue
        os.makedirs(f"{OUT}/{theme}", exist_ok=True)
        try:
            {"card": card, "frame": frame, "art": art, "rgba": rgba, "sheet": sheet, "cover": cover, "crop": crop, "cutbox": cutbox}[kind](path, theme, name, *box)
            print("ok  ", theme, name)
        except Exception as e:
            print("FAIL", theme, name, e)
