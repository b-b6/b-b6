#!/usr/bin/env python3
"""BarberMap — third cut, built around the newest uploaded voiceover.

44.16 s / 1080x1920 / 30 fps. A new frame for every spoken beat:
a fresh generated scene for each of the first eight lines, then a
distinct product frame for every feature line. Only the supplied
voiceover is used, no music or SFX.
"""
import math
import os
import subprocess
import sys

import imageio_ffmpeg
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "promo_story_assets"))
import build_story as B  # noqa: E402

W, H, FPS, DUR = B.W, B.H, B.FPS, 44.16
NAVY, NAVY_L, BURG, ACCENT, CREAM, MUTED = B.NAVY, B.NAVY_L, B.BURG, B.ACCENT, B.CREAM, B.MUTED
BURG_D = B.BURG_D
FB, FR = B.FB, B.FR
ROOT = B.ROOT
ASSETS = os.path.join(ROOT, "promo_v3_assets")
AUDIO = os.path.join(ASSETS, "voice_sergey.mp3")
OUT = os.path.join(ROOT, "promo_barbermap_crm_ru.mp4")

font, ease, clamp01 = B.font, B.ease, B.clamp01
tracked_text, logo_mark, get_qr = B.tracked_text, B.logo_mark, B.get_qr
shadow_card, phone, vignette = B.shadow_card, B.phone, B.vignette
draw_logo_wordmark = B.draw_logo_wordmark

STILLS = {}
for key, name in {
    "house": "s1_full_house.png",
    "queue": "s2_queue.png",
    "mess": "s3_notebook_mess.png",
    "two": "s4_two_clients.png",
    "stress": "s5_stress.png",
    "calc": "s6_calculator_night.png",
    "percent": "s7_percent_hands.png",
    "resolve": "s8_resolve.png",
}.items():
    STILLS[key] = B.cover_img(os.path.join(ASSETS, name), 1188, 2112)


# ------------------------------------------------------------------ captions
CAPS = [
    dict(t0=0.05, t1=4.22, kicker="ЗНАКОМО?", text="Пятница. Вечер.\n*Полная посадка*", size=82),
    dict(t0=4.24, t1=8.14, kicker="ЗАПИСИ", text="Блокнот,\nдирект и чаты", size=86),
    dict(t0=8.18, t1=11.18, kicker="ИТОГ", text="Два клиента\nна *одно время*", size=80),
    dict(t0=11.20, t1=13.74, kicker="В ЗАЛЕ", text="Нервы\n*на пределе*", size=88),
    dict(t0=13.78, t1=15.25, kicker="КОНЕЦ СМЕНЫ", text="И *калькулятор*", size=88),
    dict(t0=15.30, t1=16.70, kicker="ВРУЧНУЮ", text="Процент\nсчитаешь сам", size=84),
    dict(t0=16.72, t1=20.20, kicker="ХВАТИТ", text="Терять клиентов\nи *время*", size=84),
    dict(t0=21.34, t1=24.16, kicker="BARBERMAP", text="Единая карта\nбарбершопов", size=80),
    dict(t0=24.18, t1=26.78, kicker="ДЛЯ ВЛАДЕЛЬЦЕВ", text="Бесплатная *CRM*\nдля мастеров", size=78),
    dict(t0=26.80, t1=29.18, kicker="РАСПИСАНИЕ", text="Без *накладок*", size=88),
    dict(t0=29.20, t1=32.41, kicker="АВТОМАТИЧЕСКИ", text="Выручка\nи процент", size=84),
    dict(t0=32.43, t1=35.95, kicker="ЗАПИСЬ", text="Личный QR\nи *кресла*", size=84),
    dict(t0=35.97, t1=38.21, kicker="КАРТА", text="Твоя точка\nуже *на карте*", size=78),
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
        ld.rounded_rectangle((x, y + 4, x + 44, y + 10), radius=3, fill=ACCENT)
        tracked_text(ld, (x + 60, y - 8), kicker, font(FB, 27), ACCENT, tracking=3)
    fh = font(FB, cap.get("size", 84))
    lines = B.wrap(ld, cap["text"], fh, 906)
    ly = y + (54 if kicker else 0)
    for line in lines:
        parts = line.split("*")
        lx = x
        for i, part in enumerate(parts):
            ld.text((lx, ly), part, font=fh, fill=ACCENT if i % 2 == 1 else CREAM)
            lx += ld.textlength(part, font=fh)
        ly += int(fh.size * 1.12)
    if a < 1:
        layer.putalpha(layer.getchannel("A").point(lambda v: int(v * a)))
    img.alpha_composite(layer)


# ------------------------------------------------------------------ helpers
def still(key, t, dur, zoom=0.08, pan=(0.0, 0.0)):
    return B.frame_from_bg(STILLS[key], t, dur, zoom=zoom, pan=pan)


def dark(alpha=225):
    return Image.new("RGBA", (W, H), (9, 18, 31, alpha))


def panel_bg(t, dur, glow=(0.5, 0.45)):
    img = Image.new("RGBA", (W, H), (10, 20, 35, 255))
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    dist = np.sqrt(((xx - W * glow[0]) / 760) ** 2 + ((yy - H * glow[1]) / 760) ** 2)
    g = np.clip(1 - dist, 0, 1)[..., None] ** 2
    arr = np.asarray(img, np.float32)
    arr[..., :3] = arr[..., :3] * (1 - g * 0.55) + np.array(B.BURG_D, np.float32) * (g * 0.55)
    img = Image.fromarray(arr.astype(np.uint8), "RGBA")
    d = ImageDraw.Draw(img)
    for i in range(0, W, 90):
        d.line((i, 0, i, H), fill=(16, 30, 50), width=1)
    return img


def photo_scene(key, t, dur, zoom=0.08, pan=(0.0, 0.0), top=195, bottom=232):
    img = still(key, t, dur, zoom=zoom, pan=pan).convert("RGBA")
    return B.scrim(img, top, bottom)


# ------------------------------------------------------------------ scenes
def s_house(t):
    """0 - 2.67  Friday night, every chair taken."""
    img = photo_scene("house", t, 2.67, zoom=0.09, pan=(0.02, 0.03))
    d = ImageDraw.Draw(img)
    a = ease((t - 0.55) / 0.4)
    if a > 0:
        layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ld = ImageDraw.Draw(layer)
        ld.rounded_rectangle((86, 1430, 470, 1500), radius=18, fill=(24, 39, 60, 235),
                             outline=(52, 72, 98, 200), width=2)
        ld.text((112, 1450), "ПТ · 19:40", font=font(FB, 30), fill=CREAM)
        ld.text((300, 1452), "всё занято", font=font(FR, 26), fill=MUTED)
        if a < 1:
            layer.putalpha(layer.getchannel("A").point(lambda v: int(v * a)))
        img.alpha_composite(layer)
    return img


def s_queue(t):
    """2.67 - 4.20  the queue keeps growing."""
    img = photo_scene("queue", t, 1.53, zoom=0.07, pan=(-0.02, 0.0))
    d = ImageDraw.Draw(img)
    a = ease((t - 0.15) / 0.35)
    if a > 0:
        layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ld = ImageDraw.Draw(layer)
        ld.rounded_rectangle((86, 1450, 520, 1520), radius=18, fill=(122, 28, 45, 240))
        ld.text((112, 1468), "очередь без записи", font=font(FB, 28), fill=CREAM)
        if a < 1:
            layer.putalpha(layer.getchannel("A").point(lambda v: int(v * a)))
        img.alpha_composite(layer)
    return img


def s_mess(t):
    """4.20 - 7.75  notes in a notebook, direct, chats."""
    img = photo_scene("mess", t, 3.55, zoom=0.08, pan=(0.0, -0.03), top=205, bottom=225)
    d = ImageDraw.Draw(img)
    chips = [("блокнот", 0.35, 1330), ("директ", 0.75, 1430), ("мессенджеры", 1.15, 1530)]
    for label, ts, y in chips:
        a = ease((t - ts) / 0.3)
        if a <= 0:
            continue
        layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ld = ImageDraw.Draw(layer)
        tw = ld.textlength(label, font=font(FB, 30))
        ld.rounded_rectangle((86, y, 86 + tw + 56, y + 70), radius=35,
                             fill=(24, 39, 60, 242), outline=(60, 80, 106, 220), width=2)
        ld.text((114, y + 17), label, font=font(FB, 30), fill=CREAM)
        if a < 1:
            layer.putalpha(layer.getchannel("A").point(lambda v: int(v * a)))
        img.alpha_composite(layer)
    return img


def s_two(t):
    """7.75 - 11.16  two clients, one slot."""
    img = photo_scene("two", t, 3.41, zoom=0.08, pan=(0.01, 0.0))
    d = ImageDraw.Draw(img)
    a = ease((t - 0.3) / 0.4)
    if a > 0:
        layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ld = ImageDraw.Draw(layer)
        ld.rounded_rectangle((86, 1400, 560, 1500), radius=22, fill=(122, 28, 45, 245))
        ld.text((116, 1418), "18:00 · два клиента", font=font(FB, 34), fill=CREAM)
        ld.text((116, 1458), "одно кресло", font=font(FR, 26), fill=(255, 220, 224))
        if a < 1:
            layer.putalpha(layer.getchannel("A").point(lambda v: int(v * a)))
        img.alpha_composite(layer)
    return img


def s_stress(t):
    """11.16 - 13.76  nerves."""
    return photo_scene("stress", t, 2.6, zoom=0.07, pan=(0.0, 0.02))


def s_calc(t):
    """13.76 - 15.30  calculator after closing."""
    return photo_scene("calc", t, 1.54, zoom=0.08, pan=(-0.02, 0.0))


def s_percent(t):
    """15.30 - 16.71  counting the share by hand."""
    return photo_scene("percent", t, 1.41, zoom=0.07, pan=(0.0, -0.02))


def s_resolve(t):
    """16.71 - 20.21  enough is enough."""
    return photo_scene("resolve", t, 3.5, zoom=0.06, pan=(0.0, 0.0))


def s_stinger(t):
    """20.21 - 21.30  brand beat in the pause."""
    img = Image.new("RGBA", (W, H), (8, 17, 29, 255))
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    dist = np.sqrt(((xx - 540) / 620) ** 2 + ((yy - 960) / 620) ** 2)
    g = np.clip(1 - dist, 0, 1)[..., None] ** 2
    arr = np.asarray(img, np.float32)
    arr[..., :3] = arr[..., :3] * (1 - g * 0.6) + np.array(BURG_D, np.float32) * (g * 0.6)
    img = Image.fromarray(arr.astype(np.uint8), "RGBA")

    a = ease(t / 0.35)
    m = logo_mark(int(150 * (0.9 + 0.1 * a)), color=CREAM, dot=ACCENT)
    if a < 1:
        m.putalpha(m.getchannel("A").point(lambda v: int(v * a)))
    img.alpha_composite(m, (540 - m.width // 2, 760))
    d = ImageDraw.Draw(img)
    f = font(FB, 110)
    tw = d.textlength("BarberMap", font=f)
    d.text((540 - tw / 2, 940 + int((1 - a) * 20)), "BarberMap", font=f, fill=CREAM)
    if a > 0.6:
        b = ease((a - 0.6) / 0.4)
        d.rectangle((540 - int(300 * b), 1100, 540 + int(300 * b), 1106), fill=ACCENT)
        fb = font(FR, 32)
        lbl = "единая карта · CRM"
        d.text((540 - d.textlength(lbl, font=fb) / 2, 1140), lbl, font=fb, fill=MUTED)
    return img


def s_map(t):
    """21.30 - 24.16  one map of every barbershop (real product asset)."""
    img = B.frame_from_bg(B.BG["map"], t, 2.86, zoom=0.13, pan=(0.0, -0.02)).convert("RGBA")
    img = B.scrim(img, 205, 225)
    d = ImageDraw.Draw(img)
    a = ease((t - 0.25) / 0.4)
    if a > 0:
        y = 1420 + (1 - a) * 30
        card = shadow_card(img, (560, 200), (86, int(y)), 30, (16, 27, 44, 244), shadow=26, off=(0, 14))
        img.alpha_composite(card)
        d = ImageDraw.Draw(img)
        val = 1000 + int(100 * ease((t - 0.3) / 1.6) / 10) * 10
        d.text((120, int(y) + 24), f"{val} +", font=font(FB, 74), fill=CREAM)
        d.text((124, int(y) + 124), "барбершопов на карте", font=font(FR, 28), fill=MUTED)
    return img


def s_crm(t):
    """24.16 - 26.78  free CRM for masters and owners (real UI)."""
    img = panel_bg(t, 2.62, glow=(0.72, 0.55))
    # phone with the real role/cabinet screen
    phone(img, B.FRAMES["roles"][3], (528, 640), scale=0.84)
    d = ImageDraw.Draw(img)
    a = ease((t - 0.3) / 0.4)
    if a > 0:
        rows = [("мастера", 0.35), ("владельцы", 0.55), ("бесплатно", 0.75)]
        y = 1260
        for label, ts in rows:
            aa = ease((t - ts) / 0.3)
            if aa <= 0:
                continue
            layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            ld = ImageDraw.Draw(layer)
            ld.rounded_rectangle((86, y, 470, y + 72), radius=36, fill=(24, 40, 62, 242),
                                 outline=(58, 78, 104, 220), width=2)
            ld.text((116, y + 18), label, font=font(FB, 30), fill=CREAM)
            if aa < 1:
                layer.putalpha(layer.getchannel("A").point(lambda v: int(v * aa)))
            img.alpha_composite(layer)
            y += 86
    return img


def s_schedule(t):
    """26.78 - 29.18  schedule without double bookings."""
    img = panel_bg(t, 2.4, glow=(0.4, 0.5))
    d = ImageDraw.Draw(img)
    d.text((86, 380), "СЕГОДНЯ", font=font(FB, 26), fill=MUTED)
    d.text((86, 424), "Пт, 27 ноября", font=font(FB, 40), fill=CREAM)

    days = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"]
    x0, y0, cw, chh = 176, 540, 124, 168
    booked = {(0, 0), (1, 1), (2, 0), (3, 2), (4, 0), (4, 1), (5, 2), (6, 1), (6, 3),
              (0, 3), (2, 4), (4, 3), (5, 4), (6, 4)}
    for i, day in enumerate(days):
        on = i == 4
        d.text((x0 + i * cw + 12, y0 - 46), day, font=font(FB, 28),
               fill=CREAM if on else MUTED)
    for c in range(7):
        for r in range(5):
            bx, by = x0 + c * cw + 6, y0 + r * chh + 6
            fill = (24, 40, 62, 255)
            d.rounded_rectangle((bx, by, bx + cw - 26, by + chh - 22), radius=16, fill=fill)
    for r in range(5):
        d.text((86, y0 + r * chh + 60), ["10:00", "12:00", "14:00", "16:00", "18:00"][r],
               font=font(FR, 24), fill=MUTED)
    n = 0
    for (c, r) in sorted(booked):
        ts = 0.35 + n * 0.14
        n += 1
        a = ease((t - ts) / 0.3)
        if a <= 0:
            continue
        bx, by = x0 + c * cw + 6, y0 + r * chh + 6
        layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ld = ImageDraw.Draw(layer)
        ld.rounded_rectangle((bx, by, bx + cw - 26, by + chh - 22), radius=16,
                             fill=(122, 28, 45, 255))
        ld.text((bx + 16, by + 28), "запись", font=font(FB, 22), fill=(255, 228, 228))
        if a < 1:
            layer.putalpha(layer.getchannel("A").point(lambda v: int(v * a)))
        img.alpha_composite(layer)
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((86, 1442, 116, 1458), radius=5, fill=(122, 28, 45, 255))
    d.text((130, 1432), "запись", font=font(FR, 26), fill=MUTED)
    d.rounded_rectangle((270, 1442, 300, 1458), radius=5, fill=(24, 40, 62, 255))
    d.text((314, 1432), "свободно", font=font(FR, 26), fill=MUTED)
    d.text((86, 1510), "Ни одна запись не пересекается", font=font(FB, 32), fill=CREAM)
    return img


def s_revenue(t):
    """29.18 - 32.41  revenue and percentage, counted automatically."""
    img = panel_bg(t, 3.23, glow=(0.62, 0.42))
    d = ImageDraw.Draw(img)

    # revenue card
    card = shadow_card(img, (560, 300), (86, 620), 30, (21, 36, 57, 248), shadow=26, off=(0, 14))
    img.alpha_composite(card)
    d = ImageDraw.Draw(img)
    d.text((118, 648), "ВЫРУЧКА ЗА СМЕНУ", font=font(FB, 24), fill=MUTED)
    val = int(12400 * ease((t - 0.2) / 1.4))
    d.text((116, 690), f"{val:,}".replace(",", " ") + " с", font=font(FB, 76), fill=CREAM)
    d.text((118, 800), "40% мастеру — 4 960 с", font=font(FR, 28), fill=MUTED)
    d.text((118, 850), "пример", font=font(FR, 22), fill=(120, 134, 152))

    # percent ring
    ring = shadow_card(img, (356, 300), (678, 620), 30, (21, 36, 57, 248), shadow=26, off=(0, 14))
    img.alpha_composite(ring)
    d = ImageDraw.Draw(img)
    cx, cy, r = 856, 760, 78
    d.arc((cx - r, cy - r, cx + r, cy + r), start=-90, end=-90 + int(360 * 0.4 * ease(t / 0.8)),
          fill=ACCENT, width=16)
    d.text((cx - d.textlength("40%", font=font(FB, 46)) / 2, cy - 30), "40%",
           font=font(FB, 46), fill=CREAM)
    d.text((700, 862), "процент за смену", font=font(FR, 24), fill=MUTED)

    # small note
    a = ease((t - 0.9) / 0.4)
    if a > 0:
        layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ld = ImageDraw.Draw(layer)
        ld.rounded_rectangle((86, 1010, 800, 1082), radius=36, fill=(24, 40, 62, 240),
                             outline=(58, 78, 104, 220), width=2)
        ld.text((118, 1026), "Считается само — без калькулятора", font=font(FB, 28), fill=CREAM)
        if a < 1:
            layer.putalpha(layer.getchannel("A").point(lambda v: int(v * a)))
        img.alpha_composite(layer)

    # small week chart
    a = ease((t - 1.2) / 0.5)
    if a > 0:
        layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ld = ImageDraw.Draw(layer)
        ld.text((86, 1180), "ЗА НЕДЕЛЮ", font=font(FB, 24), fill=MUTED)
        bars = [0.55, 0.72, 0.45, 0.9, 1.0, 0.86, 0.6]
        for i, hgt in enumerate(bars):
            bh = int(190 * hgt * ease((t - 1.3 - i * 0.06) / 0.4))
            bx = 92 + i * 92
            ld.rounded_rectangle((bx, 1470 - bh, bx + 56, 1470), radius=12,
                                 fill=(122, 28, 45, 235) if i == 4 else (30, 48, 72, 255))
        ld.line((86, 1478, 720, 1478), fill=(48, 68, 94, 255), width=2)
        if a < 1:
            layer.putalpha(layer.getchannel("A").point(lambda v: int(v * a)))
        img.alpha_composite(layer)
    return img


def s_qr(t):
    """32.41 - 35.95  personal QR and chair rental."""
    img = panel_bg(t, 3.54, glow=(0.45, 0.4))
    qr = get_qr().resize((400, 400), Image.LANCZOS)
    card = Image.new("RGBA", (qr.width + 80, qr.height + 80), (0, 0, 0, 0))
    cd = ImageDraw.Draw(card)
    cd.rounded_rectangle((0, 0, card.width - 1, card.height - 1), radius=36, fill=(246, 239, 230, 255))
    card.paste(qr, (40, 40))
    a = ease((t - 0.2) / 0.45)
    if a < 1:
        card.putalpha(card.getchannel("A").point(lambda v: int(v * a)))
    img.alpha_composite(card, ((W - card.width) // 2, 560 - int((1 - a) * 30)))

    d = ImageDraw.Draw(img)
    d.text((86, 1120), "barbermap.kg", font=font(FB, 52), fill=CREAM)
    chips = [("запись по QR", 0.7), ("аренда кресел", 0.95)]
    x = 86
    for label, ts in chips:
        aa = ease((t - ts) / 0.3)
        if aa <= 0:
            continue
        f = font(FB, 28)
        tw = d.textlength(label, font=f)
        layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ld = ImageDraw.Draw(layer)
        ld.rounded_rectangle((x, 1230, x + tw + 56, 1300), radius=35, fill=(24, 40, 62, 242),
                             outline=(58, 78, 104, 220), width=2)
        ld.text((x + 28, 1248), label, font=f, fill=CREAM)
        if aa < 1:
            layer.putalpha(layer.getchannel("A").point(lambda v: int(v * aa)))
        img.alpha_composite(layer)
        x += int(tw) + 76
    note_a = ease((t - 1.2) / 0.4)
    if note_a > 0:
        layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ld = ImageDraw.Draw(layer)
        ld.text((86, 1400), "Свой QR — у каждого мастера", font=font(FR, 28), fill=MUTED)
        if note_a < 1:
            layer.putalpha(layer.getchannel("A").point(lambda v: int(v * note_a)))
        img.alpha_composite(layer)
    return img


def s_point(t):
    """35.95 - 38.21  your pin is already on the map."""
    img = B.frame_from_bg(B.BG["map"], t, 2.26, zoom=0.16, pan=(0.0, 0.0)).convert("RGBA")
    img = B.scrim(img, 205, 230)
    ph = (t % 1.3) / 1.3
    r = 40 + 90 * ph
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ld = ImageDraw.Draw(layer)
    cx, cy = 540, 980
    ld.ellipse((cx - r, cy - r, cx + r, cy + r), outline=(198, 62, 86, int(170 * (1 - ph))), width=5)
    img.alpha_composite(layer)
    m = logo_mark(90, color=CREAM, dot=ACCENT)
    img.alpha_composite(m, (cx - 45, cy - 74))
    d = ImageDraw.Draw(img)
    card = shadow_card(img, (620, 150), (86, 1350), 28, (21, 36, 57, 246), shadow=24, off=(0, 12))
    img.alpha_composite(card)
    d = ImageDraw.Draw(img)
    d.text((118, 1378), "ВАША ТОЧКА", font=font(FB, 24), fill=ACCENT)
    d.text((118, 1418), "на карте BarberMap", font=font(FB, 34), fill=CREAM)
    return img


def s_cta(t):
    """38.21 - end  call to action."""
    img = panel_bg(t, 5.95, glow=(0.7, 0.75))
    a = ease((t - 0.1) / 0.5)
    draw_logo_wordmark(img, 86, 300 - int((1 - a) * 24), scale=1.12)
    d = ImageDraw.Draw(img)
    d.text((86, 470), "Заходи", font=font(FB, 92), fill=CREAM)
    d.text((86, 570), "в BarberMap", font=font(FB, 92), fill=CREAM)
    d.rounded_rectangle((86, 700, 86 + int(300 * ease((t - 0.45) / 0.5)), 708), radius=4, fill=ACCENT)
    d.text((86, 748), "карта · запись · CRM", font=font(FR, 32), fill=MUTED)

    b = ease((t - 0.6) / 0.4)
    if b > 0:
        bw, bh = 660, 120
        layer = Image.new("RGBA", (bw, bh), (0, 0, 0, 0))
        ld = ImageDraw.Draw(layer)
        ld.rounded_rectangle((0, 0, bw - 1, bh - 1), radius=60, fill=(246, 239, 230, 255))
        ld.text((42, 32), "barbermap.kg", font=font(FB, 48), fill=NAVY)
        ld.text((bw - 80, 28), "→", font=font(FB, 52), fill=BURG)
        if b < 1:
            layer.putalpha(layer.getchannel("A").point(lambda v: int(v * b)))
        img.alpha_composite(layer, (86, 850 + int((1 - b) * 20)))

    c = ease((t - 2.45) / 0.45)
    if c > 0:
        qr = get_qr().resize((250, 250), Image.LANCZOS)
        card = Image.new("RGBA", (qr.width + 56, qr.height + 56), (0, 0, 0, 0))
        cd = ImageDraw.Draw(card)
        cd.rounded_rectangle((0, 0, card.width - 1, card.height - 1), radius=28, fill=(246, 239, 230, 255))
        card.paste(qr, (28, 28))
        if c < 1:
            card.putalpha(card.getchannel("A").point(lambda v: int(v * c)))
        img.alpha_composite(card, (86, 1080))
        d = ImageDraw.Draw(img)
        d.text((412, 1120), "ID-пинкод", font=font(FB, 46), fill=CREAM)
        d.text((414, 1180), "бесплатно", font=font(FB, 46), fill=ACCENT)
        d.text((414, 1250), "сканируй и заходи", font=font(FR, 28), fill=MUTED)
    return img


SCENES = [
    (0.00, 2.67, s_house),
    (2.67, 4.20, s_queue),
    (4.20, 7.75, s_mess),
    (7.75, 11.16, s_two),
    (11.16, 13.76, s_stress),
    (13.76, 15.30, s_calc),
    (15.30, 16.71, s_percent),
    (16.71, 20.21, s_resolve),
    (20.21, 21.30, s_stinger),
    (21.30, 24.16, s_map),
    (24.16, 26.78, s_crm),
    (26.78, 29.18, s_schedule),
    (29.18, 32.41, s_revenue),
    (32.41, 35.95, s_qr),
    (35.95, 38.21, s_point),
    (38.21, DUR + 0.1, s_cta),
]


def render_frame(t):
    for (t0, t1, fn) in SCENES:
        if t0 <= t < t1:
            img = fn(t - t0)
            break
    else:
        img = s_cta(t - 38.21)
    img = img.convert("RGBA")
    cap = next((c for c in CAPS if c["t0"] <= t < c["t1"]), None)
    if cap:
        draw_caption(img, cap, t)
    if 0.0 <= t < 35.95 and not (20.21 <= t < 21.30):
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
