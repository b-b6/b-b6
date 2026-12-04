#!/usr/bin/env python3
"""BarberMap — Russian ElevenLabs promo, scene-per-sentence cut.

1080x1920 / 30 fps. Uses only the selected voiceover, no music or SFX.
Every narration beat gets its own visual: street search -> unanswered chat ->
empty chair -> reset statement -> map & cabinet -> GPS booking -> schedule/QR/
percentage -> CTA.
"""
import math
import os
import subprocess
import sys

import imageio_ffmpeg
import numpy as np
import qrcode
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(ROOT, "promo_story_assets")
SCREENS = os.path.join(ROOT, "promo_ugc_assets")
AUDIO = os.path.join(ROOT, "promo_ru_assets", "elevenlabs_voice.mp3")
OUT = os.path.join(ROOT, "promo_barbermap_story_ru.mp4")

W, H, FPS = 1080, 1920, 30
DUR = 39.36

NAVY = (12, 25, 44)
NAVY_L = (24, 43, 69)
BURG = (122, 28, 45)
BURG_D = (92, 18, 32)
ACCENT = (198, 62, 86)
CREAM = (246, 239, 230)
MUTED = (176, 186, 200)

FB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FR = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

_cache = {}


def font(path, size):
    key = (path, size)
    if key not in _cache:
        _cache[key] = ImageFont.truetype(path, size)
    return _cache[key]


def ease(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def clamp01(x):
    return max(0.0, min(1.0, x))


def cover_img(path, w, h):
    im = Image.open(path).convert("RGB")
    s = max(w / im.width, h / im.height)
    im = im.resize((int(im.width * s + 0.5), int(im.height * s + 0.5)), Image.LANCZOS)
    left = (im.width - w) // 2
    top = (im.height - h) // 2
    return im.crop((left, top, left + w, top + h))


def bg_scaled(path, w=1188, h=2112):
    return cover_img(path, w, h)


def frame_from_bg(bg, t, dur, zoom=0.09, pan=(0.0, 0.0)):
    """Ken Burns crop out of an over-sized cover image."""
    p = clamp01(t / max(dur, 1e-6))
    z = 1.0 + zoom * ease(p)
    cw, ch = bg.width / z, bg.height / z
    cx = bg.width / 2 + pan[0] * (bg.width - cw) / 2
    cy = bg.height / 2 + pan[1] * (bg.height - ch) / 2
    box = (cx - cw / 2, cy - ch / 2, cx + cw / 2, cy + ch / 2)
    return bg.resize((W, H), Image.LANCZOS, box=box)


def vgrad(w, h, top_rgba, bottom_rgba):
    """Vertical gradient RGBA image."""
    a = np.linspace(0, 1, h, dtype=np.float32)[:, None, None]
    c = np.array(top_rgba, np.float32) * (1 - a) + np.array(bottom_rgba, np.float32) * a
    arr = np.repeat(c, w, axis=1)
    return Image.fromarray(arr.astype(np.uint8), "RGBA")


def scrim(img, top_alpha=210, bottom_alpha=235):
    out = img.convert("RGBA")
    g = vgrad(W, H, (7, 15, 27, top_alpha), (7, 15, 27, bottom_alpha))
    # keep the middle readable: fade the scrim out in the centre band
    mask = np.ones((H, 1, 1), np.float32)
    yy = np.arange(H, dtype=np.float32)[:, None, None]
    mid = np.clip(1 - np.abs(yy - H * 0.46) / (H * 0.40), 0, 1) ** 1.5
    strength = 1.0 - 0.75 * mid
    arr = np.array(g, np.float32)
    arr[..., 3] = arr[..., 3] * strength[:, :, 0]
    g = Image.fromarray(arr.astype(np.uint8), "RGBA")
    return Image.alpha_composite(out, g)


def vignette(img, strength=0.45):
    if "_vig" not in _cache:
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        d = np.sqrt(((xx - W / 2) / (W * 0.62)) ** 2 + ((yy - H / 2) / (H * 0.62)) ** 2)
        v = np.clip(1 - strength * np.clip(d, 0, 1) ** 2, 0, 1)[..., None]
        _cache["_vig"] = v
    a = np.asarray(img.convert("RGB"), np.float32) * _cache["_vig"]
    return Image.fromarray(a.astype(np.uint8), "RGB")


def rounded(draw, box, r, fill=None, outline=None, width=1):
    draw.rounded_rectangle(box, radius=r, fill=fill, outline=outline, width=width)


def shadow_card(base, size, pos, r, fill, shadow=40, off=(0, 18)):
    """Full-canvas layer holding a rounded card with a soft drop shadow."""
    w, h = size
    x, y = pos
    m = Image.new("L", base.size, 0)
    ImageDraw.Draw(m).rounded_rectangle(
        (x + off[0], y + off[1], x + off[0] + w, y + off[1] + h), radius=r, fill=170)
    m = m.filter(ImageFilter.GaussianBlur(shadow))
    layer = Image.new("RGBA", base.size, (0, 0, 0, 0))
    layer.paste(Image.new("RGBA", base.size, (0, 0, 0, 255)), (0, 0), m)
    cm = Image.new("L", base.size, 0)
    ImageDraw.Draw(cm).rounded_rectangle((x, y, x + w, y + h), radius=r, fill=255)
    layer.paste(Image.new("RGBA", base.size, fill), (0, 0), cm)
    return layer


def tracked_text(draw, pos, text, f, fill, tracking=0):
    x, y = pos
    for ch in text:
        draw.text((x, y), ch, font=f, fill=fill)
        x += draw.textlength(ch, font=f) + tracking
    return x


def tracked_width(draw, text, f, tracking=0):
    return sum(draw.textlength(c, font=f) + tracking for c in text) - tracking


def wrap(draw, text, f, maxw):
    lines = []
    for para in text.split("\n"):
        words = para.split(" ")
        cur = ""
        for wd in words:
            trial = (cur + " " + wd).strip()
            if draw.textlength(trial, font=f) <= maxw or not cur:
                cur = trial
            else:
                lines.append(cur)
                cur = wd
        lines.append(cur)
    return lines


# ---------------------------------------------------------------- screen vids
def load_video_frames(name):
    path = os.path.join(SCREENS, f"screen_{name}.mp4")
    gen = imageio_ffmpeg.read_frames(path, pix_fmt="rgb24")
    meta = next(gen)
    w, h = meta["size"]
    out = []
    for buf in gen:
        out.append(Image.frombytes("RGB", (w, h), buf))
    return out


def screen_at(frames, t, fps=5.0):
    i = int(t * fps) % len(frames)
    return frames[i]


# ---------------------------------------------------------------- UI pieces
def phone(base, scr, pos, scale=1.0, screen_ratio=(430, 850)):
    """Draw a clean phone mockup with a live app frame."""
    sw, sh = int(548 * scale), int(548 * 850 / 430 * scale)
    x, y = pos
    layer = shadow_card(base, (sw + 24, sh + 24), (x - 12, y - 12), 66, (16, 26, 42, 255), shadow=36, off=(0, 22))
    body = Image.new("RGBA", (sw + 24, sh + 24), (0, 0, 0, 0))
    d = ImageDraw.Draw(body)
    rounded(d, (0, 0, sw + 23, sh + 23), 66, fill=(28, 34, 48, 255))
    rounded(d, (8, 8, sw + 15, sh + 15), 58, fill=(10, 17, 29, 255))
    content = scr.resize((sw - 16, sh - 16), Image.LANCZOS)
    m = Image.new("L", (sw - 16, sh - 16), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, sw - 17, sh - 17), radius=52, fill=255)
    body.paste(content, (12, 12), m)
    layer.alpha_composite(body, (x - 12, y - 12))
    base.alpha_composite(layer)


def chip(base, pos, text, f, fg=CREAM, bg=(255, 255, 255, 26), pad=(26, 14), r=None, alpha=255):
    d = ImageDraw.Draw(base)
    tw = d.textlength(text, font=f)
    h = f.size + pad[1] * 2
    if r is None:
        r = h // 2
    layer = Image.new("RGBA", (int(tw) + pad[0] * 2 + 8, h + 8), (0, 0, 0, 0))
    ld = ImageDraw.Draw(layer)
    fill = bg if len(bg) == 4 else bg + (255,)
    ld.rounded_rectangle((0, 0, layer.width - 9, layer.height - 9), radius=r, fill=fill)
    ld.text((pad[0], pad[1] - 2), text, font=f, fill=fg)
    if alpha < 255:
        a = layer.getchannel("A").point(lambda v: int(v * alpha / 255))
        layer.putalpha(a)
    base.alpha_composite(layer, (int(pos[0]), int(pos[1])))
    return layer.width - 8


def logo_mark(size, color=CREAM, dot=BURG):
    im = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    s = size
    # pin
    d.ellipse((s * 0.14, s * 0.06, s * 0.86, s * 0.78), fill=color)
    d.polygon([(s * 0.28, s * 0.62), (s * 0.72, s * 0.62), (s * 0.5, s * 0.98)], fill=color)
    d.ellipse((s * 0.36, s * 0.28, s * 0.64, s * 0.56), fill=dot)
    # comb teeth notch on the left of the pin
    for i in range(4):
        y = s * (0.18 + i * 0.09)
        d.rounded_rectangle((s * 0.02, y, s * 0.16, y + s * 0.045), radius=s * 0.022, fill=color)
    return im


def qr_image(data, px=440):
    qr = qrcode.QRCode(version=None, error_correction=qrcode.constants.ERROR_CORRECT_M, box_size=10, border=2)
    qr.add_data(data)
    qr.make(fit=True)
    im = qr.make_image(fill_color="#0c192c", back_color="#f6efe6").convert("RGB")
    return im.resize((px, px), Image.NEAREST)


QR = None


def get_qr():
    global QR
    if QR is None:
        QR = qr_image("https://barbermap.kg", px=420)
    return QR


# ---------------------------------------------------------------- captions
def draw_caption(img, cap, t):
    """Left aligned kinetic caption: kicker + heavy headline with accent words."""
    t0, t1 = cap["t0"], cap["t1"]
    if not (t0 <= t <= t1):
        return
    a = ease((t - t0) / 0.20) * (1 - ease((t - (t1 - 0.18)) / 0.18))
    slide = (1 - ease((t - t0) / 0.32)) * 34
    d = ImageDraw.Draw(img)
    x = 86
    y = 210 - int(slide)
    if a <= 0.01:
        return

    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ld = ImageDraw.Draw(layer)

    kicker = cap.get("kicker")
    if kicker:
        fk = font(FB, 30)
        kx = x
        ld.rounded_rectangle((kx, y + 4, kx + 46, y + 10), radius=3, fill=ACCENT)
        tracked_text(ld, (kx + 62, y - 8), kicker, fk, ACCENT, tracking=4)

    fh = font(FB, cap.get("size", 92))
    lines = wrap(ld, cap["text"], fh, cap.get("maxw", 900))
    ly = y + (58 if kicker else 0)
    lh = int(fh.size * 1.12)
    for line in lines:
        # *word* -> accent colour
        parts = line.split("*")
        lx = x
        for i, part in enumerate(parts):
            col = ACCENT if i % 2 == 1 else CREAM
            ld.text((lx, ly), part, font=fh, fill=col)
            lx += ld.textlength(part, font=fh)
        ly += lh

    if a < 1:
        alpha = layer.getchannel("A").point(lambda v: int(v * a))
        layer.putalpha(alpha)
    img.alpha_composite(layer)


CAPS = [
    dict(t0=0.10, t1=4.40, kicker="КАЖДЫЙ ДЕНЬ", text="Люди ищут\n*стрижку* сейчас"),
    dict(t0=4.45, t1=6.95, kicker="ПРОБЛЕМА", text="Не дозвониться.\nНе дождаться."),
    dict(t0=6.95, t1=9.60, kicker="РЕЗУЛЬТАТ", text="Клиент ушёл\nк *конкурентам*"),
    dict(t0=9.70, t1=12.45, kicker="А В КРЕСЛЕ", text="Пусто."),
    dict(t0=12.45, t1=15.25, kicker="ЗАПИСИ", text="Блокнот\nи *путаница*"),
    dict(t0=17.90, t1=21.05, kicker="BARBERMAP", text="Все барбершопы\nна одной *карте*", size=92),
    dict(t0=21.15, t1=24.60, kicker="ДЛЯ БАРБЕРШОПА", text="Кабинет\n*управления*"),
    dict(t0=24.70, t1=28.45, kicker="ДЛЯ КЛИЕНТА", text="Рядом.\nИ запись\nв пару *кликов*", size=86),
]


# ---------------------------------------------------------------- scenes
BG = {}
for key, path in {
    "shop": "shop_diorama.png",
    "client": "client_diorama.png",
    "empty": "empty_shop_v2.png",
    "home": "client_home_diorama.png",
    "desk": "barber_desk.png",
    "map": "city_map.png",
}.items():
    BG[key] = bg_scaled(os.path.join(ASSETS, path))

FRAMES = {n: load_video_frames(n) for n in ("map", "roles", "booking")}


def bg_frame(key, t, dur, zoom=0.08, pan=(0.0, 0.0)):
    return frame_from_bg(BG[key], t, dur, zoom=zoom, pan=pan)


def scene_shop(t):
    """0 - 4.4  people looking for a haircut right now."""
    img = bg_frame("shop", t, 4.4, zoom=0.10, pan=(0.02, 0.04)).convert("RGBA")
    img = scrim(img, 200, 225)
    d = ImageDraw.Draw(img)
    # location pins popping around the shop
    pins = [(226, 1010, 0.15), (824, 940, 0.85), (196, 1370, 1.5), (864, 1300, 2.1)]
    for (px, py, ts) in pins:
        p = clamp01((t - ts) / 0.45)
        if p <= 0:
            continue
        s = 46 * (0.6 + 0.4 * ease(p))
        a = int(255 * p)
        pin = logo_mark(int(s * 2), color=(246, 239, 230), dot=ACCENT)
        img.alpha_composite(pin, (int(px - s), int(py - s * 1.6)))
        # pulse ring
        ph = ((t - ts) % 1.6) / 1.6
        if p >= 1:
            r = 30 + 60 * ph
            ring = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            ImageDraw.Draw(ring).ellipse((px - r, py + 6 - r * 0.42, px + r, py + 6 + r * 0.42),
                                         outline=(198, 62, 86, int(150 * (1 - ph))), width=4)
            img.alpha_composite(ring)
    return img


def scene_client(t):
    """4.4 - 9.7  unanswered messages, clients go to competitors."""
    img = bg_frame("client", t, 5.3, zoom=0.07, pan=(-0.05, 0.02)).convert("RGBA")
    img = scrim(img, 175, 230)
    d = ImageDraw.Draw(img)

    # chat card on the right
    cw, ch = 452, 262
    cx, cy = 578, 812
    appear = ease((t - 0.2) / 0.35)
    cy += (1 - appear) * 40
    card = shadow_card(img, (cw, ch), (cx, cy), 34, (23, 37, 58, 246), shadow=30, off=(0, 16))
    img.alpha_composite(card)
    d = ImageDraw.Draw(img)
    d.text((cx + 30, cy + 26), "Сообщение барбершопу", font=font(FB, 24), fill=MUTED)
    # outgoing bubble
    fx = cx + 30
    fy = cy + 78
    bub = "Здравствуйте! Есть окно\nсегодня вечером?"
    bb = d.multiline_textbbox((0, 0), bub, font=font(FR, 28), spacing=8)
    bw, bh = bb[2] + 48, bb[3] + 34
    d.rounded_rectangle((fx, fy, fx + bw, fy + bh), radius=22, fill=(122, 28, 45, 255))
    d.multiline_text((fx + 24, fy + 16), bub, font=font(FR, 28), fill=CREAM, spacing=8)
    # typing dots -> unanswered
    ty = fy + bh + 26
    dots = int((t - 1.0) * 3) % 4 if t > 1.0 else 0
    if t < 2.55:
        for i in range(3):
            on = i < dots
            d.ellipse((fx + 8 + i * 30, ty, fx + 28 + i * 30, ty + 20),
                      fill=(120, 133, 152, 255) if on else (52, 64, 84, 255))
        d.text((fx + 118, ty - 12), "печатает…", font=font(FR, 26), fill=(120, 133, 152))
    else:
        d.rounded_rectangle((fx, ty - 14, fx + 210, ty + 34), radius=24, fill=(198, 62, 86, 255))
        d.text((fx + 22, ty - 6), "нет ответа", font=font(FB, 30), fill=(24, 12, 18))

    # competitor chips 7.1 - 9.7
    if t > 2.90:
        a = ease((t - 2.90) / 0.4)
        base_y = 1330 + (1 - a) * 30
        lbl = "Пока вы молчите:"
        d.text((86, base_y - 62), lbl, font=font(FB, 30), fill=MUTED)
        names = ["Соседний барбершоп", "Салон через дорогу", "Мастер в 2 км"]
        yy = base_y
        for i, nm in enumerate(names):
            if t < 3.02 + i * 0.20:
                continue
            aa = ease((t - 3.02 - i * 0.20) / 0.3)
            x = 86 + i * 0
            wcard = 908
            layer = Image.new("RGBA", (wcard, 92), (0, 0, 0, 0))
            ld = ImageDraw.Draw(layer)
            ld.rounded_rectangle((0, 0, wcard - 1, 87), radius=22, fill=(22, 35, 54, 235))
            ld.text((28, 24), nm, font=font(FB, 30), fill=CREAM)
            ld.rounded_rectangle((wcard - 250, 22, wcard - 32, 68), radius=23, fill=(38, 88, 66, 255))
            ld.text((wcard - 226, 30), "ответил", font=font(FB, 26), fill=(150, 226, 184))
            if aa < 1:
                layer.putalpha(layer.getchannel("A").point(lambda v: int(v * aa)))
            img.alpha_composite(layer, (x, int(yy + (1 - aa) * 18 + i * 100)))
    return img


def scene_empty(t):
    """9.7 - 15.25  empty chair, messy paper bookings."""
    # slow push towards the notebook at the end of the beat
    push = ease((t - 9.7) / 5.6)
    img = bg_frame("empty", t, 5.6, zoom=0.06 + 0.10 * push, pan=(0.0, 0.18 * push)).convert("RGBA")
    img = scrim(img, 165, 235)
    d = ImageDraw.Draw(img)

    if t >= 2.90:
        rows = [
            ("Пропущенный звонок", "3", 2.90),
            ("Записи в блокноте", "не разобрать", 3.20),
        ]
        px, py, wcard = 86, 1010, 560
        a = ease((t - 2.90) / 0.35)
        if a > 0:
            layer = Image.new("RGBA", (wcard, 212), (0, 0, 0, 0))
            ld = ImageDraw.Draw(layer)
            ld.rounded_rectangle((0, 0, wcard - 1, 207), radius=26, fill=(19, 32, 51, 244),
                                 outline=(52, 70, 96, 220), width=2)
            yy = 26
            for lbl, val, ts in rows:
                aa = ease((t - ts) / 0.3)
                if aa > 0:
                    ld.text((28, yy + 12), lbl, font=font(FR, 26), fill=MUTED)
                    ld.text((wcard - 30 - ld.textlength(val, font=font(FB, 30)), yy + 4), val,
                            font=font(FB, 30), fill=ACCENT if val == "3" else CREAM)
                    yy += 88
            if a < 1:
                layer.putalpha(layer.getchannel("A").point(lambda v: int(v * a)))
            img.alpha_composite(layer, (px, py))
    return img


def scene_statement(t):
    """15.25 - 17.8  reset line on brand navy."""
    img = bg_frame("empty", t, 2.6, zoom=0.10, pan=(0.0, -0.2)).convert("RGBA")
    img = img.filter(ImageFilter.GaussianBlur(9))
    img = Image.alpha_composite(img, Image.new("RGBA", (W, H), (8, 17, 30, 232)))
    d = ImageDraw.Draw(img)

    # brand mark + thin burgundy rules sweeping in
    if t > 0.05:
        a0 = ease((t - 0.05) / 0.4)
        layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        draw_logo_wordmark(layer, 86, 686, scale=0.9)
        if a0 < 1:
            layer.putalpha(layer.getchannel("A").point(lambda v: int(v * a0)))
        img.alpha_composite(layer)
        d = ImageDraw.Draw(img)
    p = ease((t - 0.05) / 0.6)
    d.rectangle((86, 800, 86 + int(908 * p), 806), fill=ACCENT)
    d.rectangle((86, 1246, 86 + int(908 * p), 1250), fill=(74, 38, 52))

    fh = font(FB, 104)
    lines = [("Пора привести", CREAM), ("работу", CREAM), ("в порядок.", ACCENT)]
    y = 858
    for i, (line, col) in enumerate(lines):
        a = ease((t - 0.20 - i * 0.16) / 0.35)
        if a <= 0:
            continue
        layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(layer).text((86, y + int((1 - a) * 26)), line, font=fh, fill=col)
        if a < 1:
            layer.putalpha(layer.getchannel("A").point(lambda v: int(v * a)))
        img.alpha_composite(layer)
        y += int(fh.size * 1.14)

    d = ImageDraw.Draw(img)
    fa = font(FB, 30)
    tracked_text(d, (90, 1290), "BARBERMAP — СИСТЕМА ДЛЯ БАРБЕРШОПОВ", fa, MUTED, tracking=3)
    return img


def draw_logo_wordmark(img, x, y, scale=1.0, color=CREAM):
    m = logo_mark(int(74 * scale), color=color, dot=ACCENT)
    img.alpha_composite(m, (int(x), int(y)))
    d = ImageDraw.Draw(img)
    f = font(FB, int(56 * scale))
    d.text((x + 92 * scale, y + 4 * scale), "BarberMap", font=f, fill=color)


def scene_map(t):
    """17.8 - 21.1  thousands of shops on one map."""
    img = bg_frame("map", t, 3.3, zoom=0.12, pan=(0.0, -0.03)).convert("RGBA")
    img = scrim(img, 210, 225)
    d = ImageDraw.Draw(img)

    # counter card
    appear = ease((t - 0.15) / 0.4)
    if appear > 0:
        cy = 1520 + (1 - appear) * 40
        card = shadow_card(img, (560, 210), (86, int(cy)), 30, (16, 27, 44, 242), shadow=26, off=(0, 14))
        img.alpha_composite(card)
        d = ImageDraw.Draw(img)
        val = 1000 + int(100 * ease((t - 0.10) / 1.5) / 10) * 10
        d.text((122, int(cy) + 28), f"{val:,}".replace(",", " ") + "+", font=font(FB, 86), fill=CREAM)
        d.text((126, int(cy) + 132), "барбершопов на карте", font=font(FR, 30), fill=MUTED)
    return img


def scene_cabinet(t):
    """21.1 - 24.7  barbershop management cabinet."""
    img = bg_frame("desk", t, 3.6, zoom=0.07, pan=(0.03, 0.0)).convert("RGBA")
    img = scrim(img, 190, 230)
    # dim the left side under the phone
    phone(img, FRAMES["roles"][3], (108, 640), scale=0.88)
    phone(img, FRAMES["roles"][3], (108, 640), scale=0.88)
    return img


def scene_booking(t):
    """24.7 - 28.5  client finds a barber nearby and books."""
    img = bg_frame("home", t, 3.8, zoom=0.08, pan=(-0.03, 0.0)).convert("RGBA")
    img = scrim(img, 190, 230)
    frames = FRAMES["map"] if t < 2.05 else FRAMES["booking"]
    phone(img, screen_at(frames, t), (92, 680), scale=0.90)
    d = ImageDraw.Draw(img)
    if t >= 2.05:
        d.text((96, 1712), "пример записи", font=font(FR, 26), fill=MUTED)
    return img


def feature_card(img, box, title, sub, kind, t, t0):
    a = ease((t - t0) / 0.34)
    if a <= 0:
        return
    x, y, w, h = box
    y = y + int((1 - a) * 44)
    layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    ld = ImageDraw.Draw(layer)
    ld.rounded_rectangle((0, 0, w - 1, h - 1), radius=30, fill=(20, 33, 52, 246), outline=(60, 78, 104, 200), width=2)
    # icon
    if kind == "calendar":
        ld.rounded_rectangle((34, 36, 118, 120), radius=12, fill=(198, 62, 86, 255))
        ld.rectangle((34, 54, 118, 66), fill=(18, 30, 48, 255))
        for i in range(3):
            for j in range(2):
                ld.rounded_rectangle((46 + i * 22, 78 + j * 18, 56 + i * 22, 88 + j * 18), radius=3, fill=CREAM)
    elif kind == "qr":
        q = get_qr().resize((84, 84), Image.NEAREST)
        layer.paste(q, (34, 36))
    else:
        ld.arc((34, 36, 118, 120), start=-90, end=-90 + int(360 * 0.72), fill=ACCENT, width=12)
        ld.text((58, 58), "%", font=font(FB, 40), fill=CREAM)
    ld.text((140, 34), title, font=font(FB, 40), fill=CREAM)
    ld.text((140, 88), sub, font=font(FR, 26), fill=MUTED)
    if a < 1:
        layer.putalpha(layer.getchannel("A").point(lambda v: int(v * a)))
    img.alpha_composite(layer, (x, y))


def scene_features(t):
    """28.5 - 34.4  schedule, personal QR, automatic percentage."""
    base = bg_frame("map", t, 5.9, zoom=0.05, pan=(0.0, 0.0)).convert("RGBA")
    base = base.filter(ImageFilter.GaussianBlur(16))
    img = Image.alpha_composite(base, Image.new("RGBA", (W, H), (9, 18, 31, 238)))
    d = ImageDraw.Draw(img)

    # header
    d.text((86, 236), "В КАБИНЕТЕ BARBERMAP", font=font(FB, 30), fill=ACCENT)
    d.text((86, 292), "Всё в одном месте", font=font(FB, 74), fill=CREAM)

    feature_card(img, (86, 500, 908, 172), "Расписание", "слоты, загрузка, запись", "calendar", t, 0.15)
    feature_card(img, (86, 716, 908, 172), "Личный QR", "клиент записывается сам", "qr", t, 2.00)
    feature_card(img, (86, 932, 908, 172), "Процент", "считается автоматически", "percent", t, 3.85)

    # live mini schedule strip appears with the first card
    a = ease((t - 0.45) / 0.4)
    if a > 0:
        layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ld = ImageDraw.Draw(layer)
        ld.text((86, 1180), "СЕГОДНЯ", font=font(FB, 26), fill=MUTED)
        times = ["10:00", "11:30", "13:00", "15:00", "16:30", "18:00"]
        busy = [1, 0, 1, 1, 0, 1]
        bx = 86
        for i, tm in enumerate(times):
            bw2 = 136
            on = busy[i]
            ld.rounded_rectangle((bx, 1230, bx + bw2 - 14, 1330), radius=18,
                                 fill=(122, 28, 45, 245) if on else (24, 40, 62, 245))
            ld.text((bx + 20, 1262), tm, font=font(FB, 30), fill=CREAM if on else MUTED)
            bx += bw2
        ld.rounded_rectangle((86, 1348, 110, 1364), radius=6, fill=(122, 28, 45, 245))
        ld.text((124, 1338), "запись", font=font(FR, 26), fill=MUTED)
        ld.rounded_rectangle((300, 1348, 324, 1364), radius=6, fill=(24, 40, 62, 245))
        ld.text((338, 1338), "свободно", font=font(FR, 26), fill=MUTED)
        if a < 1:
            layer.putalpha(layer.getchannel("A").point(lambda v: int(v * a)))
        img.alpha_composite(layer)
    d = ImageDraw.Draw(img)
    d.text((86, 1540), "Телефон · планшет · компьютер", font=font(FR, 30), fill=MUTED)
    d.rounded_rectangle((86, 1600, 440, 1606), radius=3, fill=(42, 60, 84))
    return img


def scene_cta(t):
    """34.4 - end  CTA."""
    img = Image.new("RGBA", (W, H), (10, 21, 37, 255))
    # burgundy radial glow bottom
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    dist = np.sqrt(((xx - 700) / 700) ** 2 + ((yy - 1500) / 700) ** 2)
    g = np.clip(1 - dist, 0, 1)[..., None] ** 2
    arr = np.asarray(img, np.float32)
    arr[..., :3] = arr[..., :3] * (1 - g * 0.55) + np.array(BURG_D, np.float32) * (g * 0.55)
    img = Image.fromarray(arr.astype(np.uint8), "RGBA")

    # thin grid texture
    d = ImageDraw.Draw(img)
    for i in range(0, W, 90):
        d.line((i, 0, i, H), fill=(16, 30, 50), width=1)

    # full-bleed photo panel at the bottom
    full = bg_frame("desk", t, 5.0, zoom=0.06, pan=(0.0, 0.05)).convert("RGBA")
    shot = full.crop((0, 560, W, 1500)).resize((W, 860), Image.LANCZOS)
    m = Image.new("L", (W, 860), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, W - 1, 859), radius=48, fill=255)
    tm = Image.new("L", (W, 860), 255)
    td = ImageDraw.Draw(tm)
    for i in range(90):
        td.line((0, i, W, i), fill=int(255 * i / 90))
    img.paste(shot, (0, 1120), Image.composite(m, Image.new("L", (W, 860), 0), tm))

    d = ImageDraw.Draw(img)
    p = ease((t - 0.10) / 0.5)
    draw_logo_wordmark(img, 86, 300 - (1 - p) * 24, scale=1.15)
    d = ImageDraw.Draw(img)
    d.text((86, 470), "Система для", font=font(FB, 86), fill=CREAM)
    d.text((86, 566), "барбершопов", font=font(FB, 86), fill=CREAM)
    d.rounded_rectangle((86, 686, 86 + int(320 * ease((t - 0.60) / 0.5)), 694), radius=4, fill=ACCENT)
    d.text((86, 736), "Расписание · запись · клиенты", font=font(FR, 34), fill=MUTED)

    # CTA button
    a = ease((t - 0.72) / 0.4)
    if a > 0:
        scale = 1.0
        bx, by, bw, bh = 86, 860, 700, 128
        layer = Image.new("RGBA", (bw, bh), (0, 0, 0, 0))
        ld = ImageDraw.Draw(layer)
        ld.rounded_rectangle((0, 0, bw - 1, bh - 1), radius=64, fill=(246, 239, 230, 255))
        ld.text((44, 34), "barbermap.kg", font=font(FB, 52), fill=NAVY)
        ld.text((bw - 86, 30), "→", font=font(FB, 56), fill=BURG)
        if a < 1:
            layer.putalpha(layer.getchannel("A").point(lambda v: int(v * a)))
        img.alpha_composite(layer, (bx, by + int((1 - a) * 20)))
        d = ImageDraw.Draw(img)
        d.text((92, 1016), "Ссылка в описании", font=font(FR, 30), fill=MUTED)
    return img


SCENES = [
    (0.00, 4.40, scene_shop),
    (4.40, 9.70, scene_client),
    (9.70, 15.25, scene_empty),
    (15.25, 17.80, scene_statement),
    (17.80, 21.10, scene_map),
    (21.10, 24.70, scene_cabinet),
    (24.70, 28.50, scene_booking),
    (28.50, 34.40, scene_features),
    (34.40, DUR + 0.1, scene_cta),
]


def render_frame(t):
    for (t0, t1, fn) in SCENES:
        if t0 <= t < t1:
            img = fn(t - t0)
            break
    else:
        img = scene_cta(t - 34.4)
    img = img.convert("RGBA")
    cap = next((c for c in CAPS if c["t0"] <= t < c["t1"]), None)
    if cap:
        draw_caption(img, cap, t)
    # persistent small wordmark top-right from the map section on
    if 17.8 <= t < 34.4:
        m = logo_mark(36, color=(246, 239, 230), dot=ACCENT)
        img.alpha_composite(m, (742, 104))
        ImageDraw.Draw(img).text((788, 106), "BarberMap", font=font(FB, 27), fill=(246, 239, 230, 205))
    out = vignette(img)
    return out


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
        t = i / FPS
        fr = render_frame(t)
        p.stdin.write(fr.tobytes())
        if i % 60 == 0:
            print(f"{i}/{n}  t={t:.2f}", flush=True)
    p.stdin.close()
    rc = p.wait()
    print("ffmpeg rc", rc, "->", OUT)
    return rc


if __name__ == "__main__":
    sys.exit(main())
