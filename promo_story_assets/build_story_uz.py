#!/usr/bin/env python3
"""BarberMap — Uzbek promo cut, synced to the uploaded Uzbek voiceover.

46.32 s / 1080x1920 / 30 fps. Only the supplied voiceover is used.
Beat map follows the real pauses of the recording (2.23, 5.08, 9.47,
13.49, 18.33, 22.61, 26.10, 29.18, 31.99, 35.51, 37.79, 38.93 s).
"""
import math
import os
import subprocess
import sys

import imageio_ffmpeg
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_story as B  # noqa: E402  (shared art direction / helpers)

W, H, FPS, DUR = B.W, B.H, B.FPS, 46.32
NAVY, NAVY_L, BURG, ACCENT, CREAM, MUTED = B.NAVY, B.NAVY_L, B.BURG, B.ACCENT, B.CREAM, B.MUTED
FB, FR = B.FB, B.FR
ROOT = B.ROOT
OUT = os.path.join(ROOT, "promo_barbermap_story_uz.mp4")
AUDIO = os.path.join(ROOT, "promo_story_assets", "voice_uz.mp3")

font = B.font
ease = B.ease
clamp01 = B.clamp01
tracked_text = B.tracked_text
logo_mark = B.logo_mark
get_qr = B.get_qr
shadow_card = B.shadow_card
bg_frame = B.bg_frame
phone = B.phone
scrim = B.scrim
vignette = B.vignette


# ------------------------------------------------------------------ captions
CAPS = [
    dict(t0=0.05, t1=2.30, kicker="JAVOBSIZ QOʻNGʻIROQ",
         text="Bugun nechta\nqoʻngʻiroqqa\njavob bermadingiz?", size=78),
    dict(t0=2.32, t1=5.15, kicker="MIJOZ KELDI", text="Soch olishga\nkelgan edi"),
    dict(t0=5.15, t1=9.55, kicker="NATIJA", text="Javob yoʻq —\nmijoz boshqa\nbarbershopda", size=76),
    dict(t0=9.55, t1=13.55, kicker="HAR KUNI", text="3 ta qoʻngʻiroq —\nva mijoz ketdi", size=82),
    dict(t0=13.55, t1=18.40, kicker="HISOB", text="Oyiga\n*millionlab* soʻm"),
    dict(t0=18.40, t1=22.68, kicker="MUAMMO", text="Bu pul hech\nqayerda\nyozilmaydi", size=82),
    dict(t0=22.68, t1=26.15, kicker="BARBERMAP", text="Mijoz qoʻngʻiroq\nqilmaydi —\n*oʻzi yoziladi*", size=74),
    dict(t0=26.15, t1=29.25, kicker="ONLAYN NAVBAT", text="Vaqt va xizmatni\n*oʻzi* tanlaydi", size=80),
    dict(t0=29.25, t1=32.05, kicker="BILDIRISHNOMA", text="Xabar\ntelefoningizga\nkeladi", size=82),
    dict(t0=32.05, t1=35.60, kicker="NATIJA", text="Mijoz\n*sizda* qoladi", size=88),
    dict(t0=35.60, t1=37.85, kicker="BOSHLASH", text="Bitta havola,\n*bitta QR kod*", size=82),
    dict(t0=37.85, t1=39.00, kicker="BUGUN", text="*Bugundan*\nboshlang", size=88),
]


def draw_caption(img, cap, t):
    t0, t1 = cap["t0"], cap["t1"]
    if not (t0 <= t <= t1):
        return
    a = ease((t - t0) / 0.20) * (1 - ease((t - (t1 - 0.16)) / 0.16))
    slide = (1 - ease((t - t0) / 0.30)) * 32
    if a <= 0.01:
        return
    x, y = 86, 210 - int(slide)
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ld = ImageDraw.Draw(layer)
    kicker = cap.get("kicker")
    if kicker:
        fk = font(FB, 28)
        ld.rounded_rectangle((x, y + 4, x + 44, y + 10), radius=3, fill=ACCENT)
        tracked_text(ld, (x + 60, y - 8), kicker, fk, ACCENT, tracking=3)
    fh = font(FB, cap.get("size", 84))
    lines = B.wrap(ld, cap["text"], fh, 906)
    ly = y + (54 if kicker else 0)
    lh = int(fh.size * 1.12)
    for line in lines:
        parts = line.split("*")
        lx = x
        for i, part in enumerate(parts):
            col = ACCENT if i % 2 == 1 else CREAM
            ld.text((lx, ly), part, font=fh, fill=col)
            lx += ld.textlength(part, font=fh)
        ly += lh
    if a < 1:
        layer.putalpha(layer.getchannel("A").point(lambda v: int(v * a)))
    img.alpha_composite(layer)


# ------------------------------------------------------------------ scenes
def scene_missed(t):
    """0 - 2.30  unanswered calls pile up on the barber's phone."""
    img = bg_frame("desk", t, 2.30, zoom=0.07, pan=(0.02, 0.0)).convert("RGBA")
    img = scrim(img, 200, 225)
    rows = [("Mijoz · 10:12", "javob yoʻq", 0.15),
            ("Mijoz · 11:40", "javob yoʻq", 0.70),
            ("Mijoz · 13:05", "javob yoʻq", 1.25)]
    for i, (who, st, ts) in enumerate(rows):
        a = ease((t - ts) / 0.35)
        if a <= 0:
            continue
        y = 1330 + i * 118 + (1 - a) * 24
        layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ld = ImageDraw.Draw(layer)
        ld.rounded_rectangle((86, y, 994, y + 96), radius=24, fill=(23, 37, 58, 244),
                             outline=(54, 74, 100, 220), width=2)
        ld.text((118, y + 26), who, font=font(FB, 30), fill=CREAM)
        ld.rounded_rectangle((760, y + 24, 962, y + 72), radius=24, fill=(122, 28, 45, 255))
        ld.text((784, y + 33), st, font=font(FB, 26), fill=(255, 232, 232))
        if a < 1:
            layer.putalpha(layer.getchannel("A").point(lambda v: int(v * a)))
        img.alpha_composite(layer)
    return img


def scene_waiting(t):
    """2.30 - 5.08  a client waits with the phone in his hand."""
    img = bg_frame("client", t, 2.78, zoom=0.07, pan=(-0.03, 0.0)).convert("RGBA")
    img = scrim(img, 190, 220)
    d = ImageDraw.Draw(img)
    # ringing call card
    a = ease((t - 0.15) / 0.40)
    if a > 0:
        y = 1180 + (1 - a) * 30
        card = shadow_card(img, (600, 210), (86, int(y)), 30, (23, 37, 58, 246), shadow=26, off=(0, 14))
        img.alpha_composite(card)
        d = ImageDraw.Draw(img)
        d.text((118, int(y) + 26), "Kiruvchi qoʻngʻiroq", font=font(FR, 28), fill=MUTED)
        d.text((118, int(y) + 68), "+996 700 ••• •••", font=font(FB, 42), fill=CREAM)
        ph = ((t - 0.2) % 1.0)
        r = 26 + 26 * ph
        d.ellipse((600 - r, int(y) + 100 - r, 600 + r, int(y) + 100 + r),
                  outline=(198, 62, 86, int(180 * (1 - ph))), width=5)
        d.ellipse((578, int(y) + 78, 622, int(y) + 122), fill=(198, 62, 86, 255))
        d.text((592, int(y) + 86), "☎", font=font(FB, 30), fill=(255, 240, 240))
    return img


def scene_left(t):
    """5.08 - 9.47  no answer, the client books elsewhere."""
    img = bg_frame("client", t, 4.39, zoom=0.09, pan=(-0.04, 0.02)).convert("RGBA")
    img = scrim(img, 185, 230)
    cw, ch = 462, 268
    cx, cy = 566, 800
    a = ease((t - 0.15) / 0.35)
    if a > 0:
        card = shadow_card(img, (cw, ch), (cx, cy), 30, (23, 37, 58, 246), shadow=28, off=(0, 16))
        img.alpha_composite(card)
        d = ImageDraw.Draw(img)
        d.text((cx + 28, cy + 24), "Xabar", font=font(FB, 26), fill=MUTED)
        d.rounded_rectangle((cx + 28, cy + 66, cx + 420, cy + 162), radius=20, fill=(122, 28, 45, 255))
        d.multiline_text((cx + 52, cy + 86), "Yaxshimisiz? Bugun\nsoch olish mumkinmi?",
                         font=font(FR, 26), fill=CREAM, spacing=8)
        d.rounded_rectangle((cx + 28, cy + 186, cx + 268, cy + 238), radius=24, fill=(198, 62, 86, 255))
        d.text((cx + 52, cy + 196), "javob yoʻq", font=font(FB, 27), fill=(24, 12, 18))

    if t > 1.30:
        base_y = 1250
        a2 = ease((t - 1.30) / 0.4)
        rows = [("Boshqa barbershop", "yozildi", 1.35),
                ("Yana bitta salon", "yozildi", 1.65),
                ("Usta yaqinida", "yozildi", 1.95)]
        d = ImageDraw.Draw(img)
        d.text((86, base_y - 58), "Siz javob bermadingiz:", font=font(FR, 28), fill=MUTED)
        for i, (nm, st, ts) in enumerate(rows):
            aa = ease((t - ts) / 0.3)
            if aa <= 0:
                continue
            y = base_y + i * 100
            layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            ld = ImageDraw.Draw(layer)
            ld.rounded_rectangle((86, y, 994, y + 88), radius=22, fill=(22, 35, 54, 238))
            ld.text((116, y + 25), nm, font=font(FB, 28), fill=CREAM)
            ld.rounded_rectangle((786, y + 22, 962, y + 68), radius=23, fill=(38, 88, 66, 255))
            ld.text((812, y + 30), st, font=font(FB, 25), fill=(150, 226, 184))
            if aa < 1:
                layer.putalpha(layer.getchannel("A").point(lambda v: int(v * aa)))
            img.alpha_composite(layer)
    return img


def scene_daily(t):
    """9.47 - 13.49  three such calls a day, every day."""
    img = bg_frame("empty", t, 4.02, zoom=0.07, pan=(0.0, 0.02)).convert("RGBA")
    img = scrim(img, 180, 235)
    d = ImageDraw.Draw(img)
    a = ease((t - 0.20) / 0.40)
    if a > 0:
        y = 1180 + (1 - a) * 30
        card = shadow_card(img, (908, 300), (86, int(y)), 32, (19, 32, 51, 244), shadow=28, off=(0, 16))
        img.alpha_composite(card)
        d = ImageDraw.Draw(img)
        d.text((118, int(y) + 26), "KUNIGA", font=font(FB, 26), fill=MUTED)
        for i, tm in enumerate(["10:20", "14:05", "18:30"]):
            on = t > 0.45 + i * 0.24
            bx = 118 + i * 152
            d.rounded_rectangle((bx, int(y) + 74, bx + 132, int(y) + 152), radius=18,
                                fill=(122, 28, 45, 255) if on else (28, 44, 66, 255))
            d.text((bx + 20, int(y) + 98), tm, font=font(FB, 32),
                   fill=CREAM if on else MUTED)
        d.text((600, int(y) + 102), "javobsiz qoʻngʻiroq", font=font(FR, 26), fill=MUTED)
        d.text((118, int(y) + 200), "Har kuni — bir xil natija.", font=font(FB, 32), fill=CREAM)
        # leaving clients
        for i in range(4):
            if t > 1.9 + i * 0.25:
                d.ellipse((700 + i * 62, int(y) + 214, 736 + i * 62, int(y) + 250),
                          fill=(198, 62, 86, 255))
                d.text((712 + i * 62, int(y) + 220), "→", font=font(FB, 22), fill=NAVY)
    return img


def banknote(scale=1.0):
    w, h = int(300 * scale), int(140 * scale)
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, w - 1, h - 1), radius=int(16 * scale), fill=(236, 228, 212, 255))
    d.rounded_rectangle((8 * scale, 8 * scale, w - 8 * scale, h - 8 * scale), radius=int(12 * scale),
                        outline=(122, 28, 45, 255), width=max(2, int(3 * scale)))
    d.ellipse((int(26 * scale), int(40 * scale), int(98 * scale), int(112 * scale)),
              outline=(122, 28, 45, 200), width=max(2, int(3 * scale)))
    d.text((int(120 * scale), int(56 * scale)), "soʻm", font=font(FB, int(40 * scale)), fill=(38, 48, 66))
    d.line((int(120 * scale), int(112 * scale), int(268 * scale), int(112 * scale)),
           fill=(122, 28, 45, 160), width=max(1, int(2 * scale)))
    return im


def scene_money(t):
    """13.49 - 18.33  money flying out of the empty chair."""
    img = bg_frame("empty", t, 4.84, zoom=0.10, pan=(0.0, 0.06)).convert("RGBA")
    img = img.filter(ImageFilter.GaussianBlur(3))
    img = Image.alpha_composite(img, Image.new("RGBA", (W, H), (8, 16, 29, 205)))
    base_bill = banknote(1.0)
    for i in range(7):
        ph = (t * 0.16 + i * 0.13) % 1.0
        x = 150 + (i * 137) % 760 + 60 * math.sin(ph * 6.28 + i)
        y = 1500 - ph * 900 + (i % 3) * 40
        a = int(230 * math.sin(min(1.0, ph * 2.2) * math.pi / 2) * (1 - max(0, ph - 0.75) / 0.25))
        if a <= 0:
            continue
        bill = base_bill.rotate(-14 + 28 * math.sin(ph * 6.28 + i), resample=Image.BICUBIC, expand=True)
        if a < 255:
            bill.putalpha(bill.getchannel("A").point(lambda v: int(v * a / 255)))
        img.alpha_composite(bill, (int(x), int(y)))

    # loss card
    a = ease((t - 0.5) / 0.5)
    if a > 0:
        y = 1250
        card = shadow_card(img, (640, 230), (86, y), 30, (24, 20, 30, 240), shadow=30, off=(0, 16))
        img.alpha_composite(card)
        d = ImageDraw.Draw(img)
        d.text((118, y + 28), "HAR OY YOʻQOTILGAN", font=font(FB, 24), fill=MUTED)
        d.text((116, y + 66), "daromad", font=font(FB, 68), fill=CREAM)
        d.rectangle((118, y + 160, 118 + int(520 * ease((t - 0.8) / 0.8)), y + 168), fill=ACCENT)
    return img


def scene_unrecorded(t):
    """18.33 - 22.61  the lost money is never written down anywhere."""
    img = bg_frame("empty", t, 4.28, zoom=0.13, pan=(0.02, 0.20)).convert("RGBA")
    img = Image.alpha_composite(img, Image.new("RGBA", (W, H), (8, 17, 30, 205)))
    d = ImageDraw.Draw(img)

    # ledger card
    a = ease((t - 0.25) / 0.4)
    if a > 0:
        cx, cy, cw, ch = 86, 980, 700, 330
        layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ld = ImageDraw.Draw(layer)
        ld.rounded_rectangle((cx, cy, cx + cw, cy + ch), radius=28, fill=(236, 228, 212, 245))
        for i, val in enumerate(["1 250 000", "980 000", "1 640 000"]):
            yy = cy + 44 + i * 84
            ld.text((cx + 34, yy), val, font=font(FB, 44), fill=(46, 54, 68))
            ld.text((cx + 34, yy + 52), "soʻm · yozilmagan", font=font(FR, 22), fill=(120, 110, 108))
            strike = ease((t - (0.9 + i * 0.35)) / 0.4)
            if strike > 0:
                ld.line((cx + 30, yy + 28, cx + 30 + int(330 * strike), yy + 28),
                        fill=(198, 62, 86, 235), width=7)
        if a < 1:
            layer.putalpha(layer.getchannel("A").point(lambda v: int(v * a)))
        img.alpha_composite(layer)
        d = ImageDraw.Draw(img)

    stamp = ease((t - 2.0) / 0.35)
    if stamp > 0:
        s = 1.0 + 0.08 * (1 - stamp)
        st_im = Image.new("RGBA", (520, 150), (0, 0, 0, 0))
        sd = ImageDraw.Draw(st_im)
        sd.rounded_rectangle((0, 0, 519, 149), radius=18, outline=(198, 62, 86, 255), width=7)
        sd.text((38, 40), "HECH QAYERDA", font=font(FB, 52), fill=(198, 62, 86, 255))
        st_im = st_im.rotate(-9, resample=Image.BICUBIC, expand=True)
        if stamp < 1:
            st_im.putalpha(st_im.getchannel("A").point(lambda v: int(v * stamp)))
        if s != 1.0:
            st_im = st_im.resize((int(st_im.width * s), int(st_im.height * s)), Image.LANCZOS)
        img.alpha_composite(st_im, (452, 782))
    return img


def scene_online(t):
    """22.61 - 26.10  BarberMap: the client books himself."""
    img = bg_frame("map", t, 3.49, zoom=0.10, pan=(0.0, -0.02)).convert("RGBA")
    img = scrim(img, 190, 225)
    frames = B.FRAMES["booking"]
    phone(img, frames[2], (548, 620), scale=0.86)
    d = ImageDraw.Draw(img)
    a = ease((t - 0.6) / 0.4)
    if a > 0:
        d.rounded_rectangle((86, 1240, 470, 1300), radius=16, fill=(20, 34, 53, 245))
        d.text((106, 1254), "BarberMap · onlayn", font=font(FB, 26), fill=CREAM)
    return img


def scene_choose(t):
    """26.10 - 29.18  the client picks service and time."""
    img = bg_frame("home", t, 3.08, zoom=0.07, pan=(-0.02, 0.0)).convert("RGBA")
    img = scrim(img, 185, 220)
    frames = B.FRAMES["booking"]
    phone(img, frames[16], (520, 640), scale=0.92)
    return img


def scene_notify(t):
    """29.18 - 31.99  a booking notification reaches the barber's phone."""
    img = bg_frame("desk", t, 2.81, zoom=0.06, pan=(0.03, 0.0)).convert("RGBA")
    img = scrim(img, 195, 225)
    a = ease((t - 0.20) / 0.40)
    if a > 0:
        y = 1120 + (1 - a) * 40
        card = shadow_card(img, (760, 240), (86, int(y)), 30, (246, 239, 230, 250), shadow=30, off=(0, 16))
        img.alpha_composite(card)
        d = ImageDraw.Draw(img)
        d.rounded_rectangle((112, int(y) + 26, 188, int(y) + 102), radius=20, fill=(122, 28, 45, 255))
        m = logo_mark(48, color=(246, 239, 230), dot=(122, 28, 45))
        img.alpha_composite(m, (126, int(y) + 40))
        d = ImageDraw.Draw(img)
        d.text((206, int(y) + 26), "BarberMap · yangi navbat", font=font(FB, 26), fill=(52, 66, 86))
        d.text((206, int(y) + 74), "Bugun, 18:00 — soch olish", font=font(FB, 32), fill=(18, 30, 48))
        d.text((206, int(y) + 126), "Mijoz: Aziz · tasdiqlandi", font=font(FR, 26), fill=(110, 120, 132))
        d.rounded_rectangle((206, int(y) + 178, 470, int(y) + 222), radius=22, fill=(122, 28, 45, 255))
        d.text((228, int(y) + 186), "Qabul qilindi", font=font(FB, 25), fill=CREAM)
    return img


def scene_kept(t):
    """31.99 - 35.51  the client stays yours."""
    img = bg_frame("home", t, 3.52, zoom=0.09, pan=(-0.02, 0.02)).convert("RGBA")
    img = scrim(img, 180, 225)
    d = ImageDraw.Draw(img)
    a = ease((t - 0.5) / 0.4)
    if a > 0:
        y = 1180 + (1 - a) * 26
        card = shadow_card(img, (720, 190), (86, int(y)), 28, (246, 239, 230, 250), shadow=28, off=(0, 16))
        img.alpha_composite(card)
        d = ImageDraw.Draw(img)
        d.ellipse((114, int(y) + 44, 206, int(y) + 136), fill=(38, 88, 66, 255))
        d.text((140, int(y) + 58), "✓", font=font(FB, 50), fill=(210, 245, 225))
        d.text((232, int(y) + 42), "Navbat tasdiqlandi", font=font(FB, 36), fill=(18, 30, 48))
        d.text((232, int(y) + 96), "Mijoz sizda qoldi", font=font(FR, 28), fill=(110, 120, 132))
    return img


def scene_qr(t):
    """35.51 - 38.93  one link, one QR."""
    img = Image.new("RGBA", (W, H), (9, 19, 33, 255))
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    dist = np.sqrt(((xx - 540) / 620) ** 2 + ((yy - 900) / 620) ** 2)
    g = np.clip(1 - dist, 0, 1)[..., None] ** 2
    arr = np.asarray(img, np.float32)
    arr[..., :3] = arr[..., :3] * (1 - g * 0.5) + np.array(B.BURG_D, np.float32) * (g * 0.5)
    img = Image.fromarray(arr.astype(np.uint8), "RGBA")

    a = ease((t - 0.15) / 0.45)
    s = 0.94 + 0.06 * a
    qr = get_qr().resize((int(430 * s), int(430 * s)), Image.LANCZOS)
    card = Image.new("RGBA", (qr.width + 96, qr.height + 96), (0, 0, 0, 0))
    cd = ImageDraw.Draw(card)
    cd.rounded_rectangle((0, 0, card.width - 1, card.height - 1), radius=40, fill=(246, 239, 230, 255))
    card.paste(qr, (48, 48))
    if a < 1:
        card.putalpha(card.getchannel("A").point(lambda v: int(v * a)))
    img.alpha_composite(card, ((W - card.width) // 2, 640 - int((1 - a) * 30)))

    d = ImageDraw.Draw(img)
    d.text((86, 1200), "barbermap.kg", font=font(FB, 64), fill=CREAM)
    d.text((86, 1284), "Skayner qiling — tizimga kiring", font=font(FR, 28), fill=MUTED)
    chips = ["Navbat", "QR kod", "Hisob"]
    cx = 86
    for i, ch in enumerate(chips):
        a2 = ease((t - 0.6 - i * 0.12) / 0.35)
        if a2 <= 0:
            continue
        f = font(FB, 26)
        tw = d.textlength(ch, font=f)
        layer = Image.new("RGBA", (int(tw) + 56, 66), (0, 0, 0, 0))
        ld = ImageDraw.Draw(layer)
        ld.rounded_rectangle((0, 0, layer.width - 1, 61), radius=30, fill=(24, 39, 60, 240),
                             outline=(52, 72, 98, 220), width=2)
        ld.text((28, 16), ch, font=f, fill=CREAM)
        if a2 < 1:
            layer.putalpha(layer.getchannel("A").point(lambda v: int(v * a2)))
        img.alpha_composite(layer, (cx, 1470))
        cx += layer.width + 16
    return img


def scene_end(t):
    """38.93 - end  CTA."""
    img = Image.new("RGBA", (W, H), (10, 21, 37, 255))
    d = ImageDraw.Draw(img)
    for i in range(0, W, 90):
        d.line((i, 0, i, H), fill=(16, 30, 50), width=1)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    dist = np.sqrt(((xx - 760) / 760) ** 2 + ((yy - 1500) / 760) ** 2)
    g = np.clip(1 - dist, 0, 1)[..., None] ** 2
    arr = np.asarray(img, np.float32)
    arr[..., :3] = arr[..., :3] * (1 - g * 0.5) + np.array(B.BURG_D, np.float32) * (g * 0.5)
    img = Image.fromarray(arr.astype(np.uint8), "RGBA")

    full = bg_frame("desk", t, 7.4, zoom=0.07, pan=(0.0, 0.05)).convert("RGBA")
    shot = full.crop((0, 560, W, 1500)).resize((W, 820), Image.LANCZOS)
    m = Image.new("L", (W, 820), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, W - 1, 819), radius=48, fill=255)
    fade = Image.new("L", (W, 820), 255)
    fd = ImageDraw.Draw(fade)
    for i in range(80):
        fd.line((0, i, W, i), fill=int(255 * i / 80))
    img.paste(shot, (0, 1170), Image.composite(m, Image.new("L", (W, 820), 0), fade))

    a = ease((t - 0.15) / 0.5)
    B.draw_logo_wordmark(img, 86, 300 - int((1 - a) * 24), scale=1.1)
    d = ImageDraw.Draw(img)
    d.text((86, 460), "Barbershoplar", font=font(FB, 82), fill=CREAM)
    d.text((86, 552), "uchun tizim", font=font(FB, 82), fill=CREAM)
    d.rounded_rectangle((86, 668, 86 + int(300 * ease((t - 0.5) / 0.5)), 676), radius=4, fill=ACCENT)
    d.text((86, 712), "Navbat · mijozlar · hisob", font=font(FR, 32), fill=MUTED)

    b = ease((t - 0.65) / 0.4)
    if b > 0:
        bx, by, bw, bh = 86, 800, 660, 120
        layer = Image.new("RGBA", (bw, bh), (0, 0, 0, 0))
        ld = ImageDraw.Draw(layer)
        ld.rounded_rectangle((0, 0, bw - 1, bh - 1), radius=60, fill=(246, 239, 230, 255))
        ld.text((42, 32), "barbermap.kg", font=font(FB, 48), fill=NAVY)
        ld.text((bw - 80, 28), "→", font=font(FB, 52), fill=BURG)
        if b < 1:
            layer.putalpha(layer.getchannel("A").point(lambda v: int(v * b)))
        img.alpha_composite(layer, (bx, by + int((1 - b) * 20)))
        d = ImageDraw.Draw(img)
        d.text((92, 942), "Bugundan boshlang", font=font(FR, 30), fill=MUTED)
    return img


SCENES = [
    (0.00, 2.30, scene_missed),
    (2.30, 5.08, scene_waiting),
    (5.08, 9.47, scene_left),
    (9.47, 13.49, scene_daily),
    (13.49, 18.33, scene_money),
    (18.33, 22.61, scene_unrecorded),
    (22.61, 26.10, scene_online),
    (26.10, 29.18, scene_choose),
    (29.18, 31.99, scene_notify),
    (31.99, 35.51, scene_kept),
    (35.51, 38.93, scene_qr),
    (38.93, DUR + 0.1, scene_end),
]


def render_frame(t):
    for (t0, t1, fn) in SCENES:
        if t0 <= t < t1:
            img = fn(t - t0)
            break
    else:
        img = scene_end(t - 38.93)
    img = img.convert("RGBA")
    cap = next((c for c in CAPS if c["t0"] <= t < c["t1"]), None)
    if cap:
        draw_caption(img, cap, t)
    if 3.0 <= t < 38.93:
        m = logo_mark(34, color=CREAM, dot=ACCENT)
        img.alpha_composite(m, (752, 104))
        ImageDraw.Draw(img).text((794, 106), "BarberMap", font=font(FB, 26), fill=(246, 239, 230, 205))
    return vignette(img)


def main():
    ff = imageio_ffmpeg.get_ffmpeg_exe()
    n = int(round(DUR * FPS))
    cmd = [ff, "-y", "-hide_banner", "-loglevel", "error",
           "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
           "-i", AUDIO,
           "-map", "0:v:0", "-map", "1:a:0",
           "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
           "-profile:v", "high", "-level", "4.1",
           "-c:a", "aac", "-b:a", "192k", "-ar", "44100",
           "-t", f"{DUR:.2f}", "-movflags", "+faststart", OUT]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for i in range(n):
        p.stdin.write(render_frame(i / FPS).tobytes())
        if i % 90 == 0:
            print(f"{i}/{n} t={i / FPS:.1f}", flush=True)
    p.stdin.close()
    rc = p.wait()
    print("ffmpeg rc", rc, "->", OUT)
    return rc


if __name__ == "__main__":
    sys.exit(main())
