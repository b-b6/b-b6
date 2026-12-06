# -*- coding: utf-8 -*-
"""Procedural 'app UI' cards in the video palette (dark glass + warm sand)."""
import math, numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

S = 800
FB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FR = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
SAND = (245, 197, 128)
TEAL = (122, 176, 255)
INK = (235, 232, 226)
DIM = (150, 152, 158)
DANGER = (232, 122, 106)
GOOD = (140, 205, 150)


def f(sz, bold=True):
    return ImageFont.truetype(FB if bold else FR, sz)


def base():
    y = np.linspace(0, 1, S, dtype=np.float32)[:, None, None]
    top = np.array([20, 24, 29], np.float32); bot = np.array([10, 12, 15], np.float32)
    img = top * (1 - y) + bot * y
    img = np.repeat(img, S, axis=1)
    # warm bloom top-left
    yy, xx = np.mgrid[0:S, 0:S].astype(np.float32)
    d = ((xx - S * 0.22) ** 2 + (yy - S * 0.18) ** 2) / (S * 0.55) ** 2
    img += np.exp(-d * 2.0)[..., None] * np.array([60, 42, 26], np.float32)
    d2 = ((xx - S * 0.85) ** 2 + (yy - S * 0.9) ** 2) / (S * 0.5) ** 2
    img += np.exp(-d2 * 2.2)[..., None] * np.array([18, 30, 48], np.float32)
    return Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))


def panel(img, box=(0, 0, 800, 800), r=1):
    d = ImageDraw.Draw(img, "RGBA")
    d.rounded_rectangle(box, radius=r, fill=(24, 28, 34, 255), outline=(255, 255, 255, 26), width=2)
    # top gloss
    gl = Image.new("L", (S, S), 0)
    ImageDraw.Draw(gl).rectangle([0, 0, S, 170], fill=22)
    gl = gl.filter(ImageFilter.GaussianBlur(38))
    img.paste(Image.new("RGB", (S, S), (255, 255, 255)), (0, 0), gl)
    d.rounded_rectangle(box, radius=r, outline=(255, 255, 255, 30), width=3)
    return img


def pill(d, xy, text, fnt, fg=INK, bg=(255, 255, 255, 16)):
    x0, y0, x1, y1 = xy
    d.rounded_rectangle(xy, radius=(y1 - y0) // 2, fill=bg)
    w = fnt.getlength(text)
    d.text(((x0 + x1) / 2 - w / 2, (y0 + y1) / 2 - fnt.size * 0.62), text, font=fnt, fill=fg)


def grain(img, amt=3.0):
    a = np.asarray(img, np.float32)
    a += np.random.default_rng(4).normal(0, amt, (S, S, 1)).astype(np.float32)
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def save(img, name):
    grain(img).save(f"/tmp/video_work/img/{name}", quality=95)
    print("saved", name)


# ---------- 10: percent math ----------
def c10():
    img = panel(base()); d = ImageDraw.Draw(img, "RGBA")
    d.text((130, 150), "Qo‘lda hisob", font=f(34), fill=DIM)
    # donut
    cx, cy, R = 300, 400, 105
    d.arc([cx - R, cy - R, cx + R, cy + R], 0, 360, fill=(255, 255, 255, 30), width=26)
    d.arc([cx - R, cy - R, cx + R, cy + R], -90, -90 + 130, fill=SAND, width=26)
    tw = f(52).getlength("36%")
    d.text((cx - tw / 2, cy - 40), "36%", font=f(52), fill=INK)
    # rows
    y = 250
    for label, val, col in [("Naqd", "240 000", INK), ("Karta", "510 000", INK), ("Jami", "750 000", SAND)]:
        d.text((500, y), label, font=f(28, False), fill=DIM)
        vw = f(34).getlength(val)
        d.text((700 - vw, y + 38), val, font=f(34), fill=col)
        d.line([(500, y + 92), (700, y + 92)], fill=(255, 255, 255, 20), width=1)
        y += 118
    d.line([(500, 500), (500, 640)], fill=(255, 255, 255, 20), width=1)
    mx, my = 640, 585
    d.text((500, 540), "qo‘lda", font=f(24, False), fill=DIM)
    d.line([(500, my + 40), (mx, my + 40)], fill=(255, 255, 255, 20), width=1)
    save(img, "ui_10_percent.jpg")


# ---------- 11: numbers don't match ----------
def c11():
    img = panel(base()); d = ImageDraw.Draw(img, "RGBA")
    d.text((130, 150), "Daftar", font=f(34), fill=DIM)
    rows = [("14:20", "Fade + soqol", "120 000"), ("15:05", "Buzzcut", "80 000"), ("16:40", "—", "0")]
    y = 230
    for t, s, v in rows:
        d.text((130, y), t, font=f(26, False), fill=DIM)
        d.text((230, y - 4), s, font=f(30), fill=INK)
        vw = f(30).getlength(v)
        d.text((690 - vw, y - 4), v, font=f(30), fill=INK)
        d.line([(130, y + 52), (690, y + 52)], fill=(255, 255, 255, 18), width=1)
        y += 84
    d.rounded_rectangle([130, 520, 690, 610], radius=20, fill=(232, 122, 106, 26), outline=(232, 122, 106, 90), width=2)
    d.text((162, 545), "Yozuv tushib qoldi", font=f(32), fill=DANGER)
    save(img, "ui_11_gap.jpg")


# ---------- 12: mismatch / dispute ----------
def c12():
    img = panel(base()); d = ImageDraw.Draw(img, "RGBA")
    d.text((130, 150), "Hisob-kitob", font=f(34), fill=DIM)
    d.text((130, 230), "Kassada", font=f(36, False), fill=DIM)
    d.text((130, 285), "780 000", font=f(84), fill=INK)
    d.text((130, 405), "Daftarda", font=f(36, False), fill=DIM)
    d.text((130, 460), "756 000", font=f(84), fill=INK)
    d.rounded_rectangle([130, 580, 690, 660], radius=18, fill=(232, 122, 106, 24))
    d.text((158, 600), "24 000 so‘m farq", font=f(34), fill=DANGER)
    save(img, "ui_12_diff.jpg")


# ---------- 13: distrust ----------
def c13():
    img = panel(base()); d = ImageDraw.Draw(img, "RGBA")
    cx, cy = 400, 330
    d.ellipse([cx - 92, cy - 92, cx + 92, cy + 92], outline=(255, 255, 255, 40), width=3)
    d.arc([cx - 92, cy - 92, cx + 92, cy + 92], -90, 40, fill=DANGER, width=6)
    # lock
    d.rounded_rectangle([cx - 42, cy - 12, cx + 42, cy + 52], radius=12, fill=(232, 122, 106, 210))
    d.arc([cx - 30, cy - 62, cx + 30, cy - 2], 180, 360, fill=(232, 122, 106, 210), width=12)
    d.text((130, 500), "Ishonch buziladi", font=f(40), fill=INK)
    d.text((130, 556), "raqamlar mos kelmasa", font=f(30, False), fill=DIM)
    save(img, "ui_13_trust.jpg")


# ---------- 14: instant result ----------
def c14():
    img = panel(base()); d = ImageDraw.Draw(img, "RGBA")
    d.text((130, 150), "Bugungi natija", font=f(34), fill=DIM)
    d.text((130, 210), "750 000", font=f(96), fill=INK)
    d.text((132, 330), "so‘m  ·  9 mijoz", font=f(32, False), fill=DIM)
    # sparkline
    pts = []
    vals = [0.2, 0.34, 0.3, 0.5, 0.62, 0.58, 0.82, 0.95]
    for i, v in enumerate(vals):
        pts.append((130 + i * 78, 640 - v * 190))
    d.line(pts, fill=SAND, width=5, joint="curve")
    for p in pts:
        d.ellipse([p[0] - 6, p[1] - 6, p[0] + 6, p[1] + 6], fill=SAND)
    save(img, "ui_14_result.jpg")


# ---------- 15: one place ----------
def c15():
    img = panel(base()); d = ImageDraw.Draw(img, "RGBA")
    d.text((130, 150), "Jadval + hisob", font=f(34), fill=DIM)
    # calendar grid
    x0, y0 = 130, 230
    for r in range(3):
        for c in range(4):
            box = [x0 + c * 62, y0 + r * 62, x0 + c * 62 + 50, y0 + r * 62 + 50]
            on = (r, c) in [(0, 1), (0, 3), (1, 0), (1, 2), (2, 1), (2, 3)]
            d.rounded_rectangle(box, radius=12, fill=(245, 197, 128, 40) if on else (255, 255, 255, 12))
    d.text((130, 440), "Bugun", font=f(30, False), fill=DIM)
    d.text((130, 486), "9 ta yozuv", font=f(40), fill=INK)
    d.text((130, 560), "Yakun", font=f(30, False), fill=DIM)
    d.text((130, 600), "750 000 so‘m", font=f(40), fill=SAND)
    d.rounded_rectangle([440, 230, 690, 660], radius=26, fill=(255, 255, 255, 10), outline=(255, 255, 255, 22), width=2)
    d.text((470, 260), "1 joyda", font=f(30), fill=TEAL)
    for i, h in enumerate([90, 140, 60, 170]):
        bx = 480 + i * 46
        d.rounded_rectangle([bx, 600 - h, bx + 26, 600], radius=8, fill=(122, 176, 255, 120))
    save(img, "ui_15_oneplace.jpg")


# ---------- 16: easier ----------
def c16():
    img = panel(base()); d = ImageDraw.Draw(img, "RGBA")
    cx, cy = 400, 300
    d.ellipse([cx - 86, cy - 86, cx + 86, cy + 86], fill=(140, 205, 150, 34), outline=(140, 205, 150, 160), width=3)
    d.line([(cx - 36, cy + 4), (cx - 8, cy + 34), (cx + 42, cy - 30)], fill=GOOD, width=12, joint="curve")
    d.text((130, 440), "Ish yengillashadi", font=f(44), fill=INK)
    d.text((130, 506), "daftar, kalkulyator, tortishuv —", font=f(28, False), fill=DIM)
    d.text((130, 546), "barchasi bitta joyda", font=f(28, False), fill=DIM)
    save(img, "ui_16_easy.jpg")


# ---------- 17: map ----------
def c17():
    img = panel(base()); d = ImageDraw.Draw(img, "RGBA")
    d.text((130, 150), "Barbers Map", font=f(38), fill=INK)
    # stylised streets
    for i in range(7):
        d.line([(120, 250 + i * 62), (690, 210 + i * 70)], fill=(255, 255, 255, 16), width=3)
    for i in range(6):
        d.line([(180 + i * 96, 220), (140 + i * 104, 680)], fill=(255, 255, 255, 12), width=3)
    pins = [(300, 350, True), (470, 300, False), (560, 470, False), (330, 520, True), (600, 590, False)]
    for x, y, hot in pins:
        col = SAND if hot else (255, 255, 255, 120)
        d.ellipse([x - 16, y - 16, x + 16, y + 16], fill=(*col, 255) if hot else col)
        d.ellipse([x - 26, y + 24, x + 26, y + 40], fill=(0, 0, 0, 40))
    save(img, "ui_17_map.jpg")


# ---------- 18: start ----------
def c18():
    img = panel(base()); d = ImageDraw.Draw(img, "RGBA")
    cx = 400
    d.ellipse([cx - 62, 190, cx + 62, 314], outline=SAND, width=4)
    d.line([(cx - 26, 252), (cx + 26, 252)], fill=SAND, width=4)
    d.text((150, 380), "Barbers Map", font=f(56), fill=INK)
    d.text((152, 452), "sahifasiga o‘ting", font=f(32, False), fill=DIM)
    d.rounded_rectangle([200, 540, 600, 630], radius=45, fill=(245, 197, 128, 235))
    tw = f(36).getlength("Boshlash")
    d.text((cx - tw / 2, 566), "Boshlash", font=f(36), fill=(24, 22, 20))
    save(img, "ui_18_start.jpg")


for fn in (c10, c11, c12, c13, c14, c15, c16, c17, c18):
    fn()
