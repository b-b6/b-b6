"""
Motion-design renderer (optimised): 3D photo cards + calm subtitles, 60 fps, 1080x1080.
"""
import math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W = H = 1080
FPS = 60
F_CAM = 1450.0
FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

C_BG_TOP = np.array([18, 16, 26], dtype=np.float32)
C_BG_BOT = np.array([8, 7, 12], dtype=np.float32)
ACCENT = (245, 197, 128)
ACCENT2 = (122, 176, 255)

QR = 4                      # background downscale factor
QW, QH = W // QR, H // QR
HW_, HH_ = W // 2, H // 2

# ---------- precomputed grids ----------
_QY, _QX = np.mgrid[0:QH, 0:QW].astype(np.float32)
_QY /= QH; _QX /= QW
_FY, _FX = np.mgrid[0:H, 0:W].astype(np.float32)
_VIGNETTE = np.clip(1.0 - 0.34 * np.clip(
    np.sqrt(((_FX - W / 2) / (W / 2)) ** 2 + ((_FY - H / 2) / (H / 2)) ** 2) - 0.35, 0, None) ** 1.6, 0, 1
)[..., None].astype(np.float32)
del _FY, _FX

_GRAIN = None
def grain_tiles(n=6, amount=2.6, seed=11):
    global _GRAIN
    if _GRAIN is None:
        rng = np.random.default_rng(seed)
        _GRAIN = [rng.normal(0, amount, (H, W, 1)).astype(np.float32) for _ in range(n)]
    return _GRAIN


# ---------- math ----------
def ease_out_cubic(p):
    p = 0.0 if p < 0 else (1.0 if p > 1 else p); return 1 - (1 - p) ** 3

def ease_in_out(p):
    p = 0.0 if p < 0 else (1.0 if p > 1 else p); return 3*p*p - 2*p*p*p

def rot3(x, y, z, rx=0.0, ry=0.0, rz=0.0):
    ca, sa = math.cos(rx), math.sin(rx)
    y, z = y * ca - z * sa, y * sa + z * ca
    cb, sb = math.cos(ry), math.sin(ry)
    x, z = x * cb + z * sb, -x * sb + z * cb
    cc, sc = math.cos(rz), math.sin(rz)
    x, y = x * cc - y * sc, x * sc + y * cc
    return x, y, z

def project(p):
    x, y, z = p
    z = z if z > 1.0 else 1.0
    return (W * 0.5 + F_CAM * x / z, H * 0.5 + F_CAM * y / z)

def homography(src, dst):
    A, b = [], []
    for (u, v), (x, y) in zip(dst, src):
        A.append([u, v, 1, 0, 0, 0, -x * u, -x * v]); b.append(x)
        A.append([0, 0, 0, u, v, 1, -y * u, -y * v]); b.append(y)
    coef = np.linalg.solve(np.array(A, dtype=np.float64), np.array(b, dtype=np.float64))
    return tuple(coef.tolist())


# ---------- background (low-res compute, upscaled) ----------
_AC = np.array(ACCENT, dtype=np.float32)[None, None, :]
_AC2 = np.array(ACCENT2, dtype=np.float32)[None, None, :]
_WARM = np.array([255, 240, 220], dtype=np.float32)[None, None, :]
_BG_SEED = (C_BG_TOP[None, None, :] * (1 - np.clip(_QY * 0.85 + 0.15 * (_QX * 0.4), 0, 1)[..., None])
            + C_BG_BOT[None, None, :] * np.clip(_QY * 0.85 + 0.15 * (_QX * 0.4), 0, 1)[..., None]).astype(np.float32)

def background(t, energy=0.0):
    img = _BG_SEED.copy()
    for i, (col, sp, rad, amp) in enumerate([(_AC, 0.19, 0.85, 0.20), (_AC2, 0.13, 0.70, 0.16)]):
        cx = 0.5 + 0.34 * math.sin(t * sp + i * 2.1)
        cy = 0.42 + 0.26 * math.cos(t * sp * 1.3 + i * 1.7)
        r = rad * (1.0 + 0.06 * math.sin(t * 0.7 + i))
        dx = (_QX - cx) / r; dy = (_QY - cy) / r
        glow = np.exp(-(dx * dx + dy * dy) * 2.2) * (amp + energy * 0.10)
        img += glow[..., None] * col
    band_y = 0.5 + 0.45 * math.sin(t * 0.24)
    band = np.exp(-((_QY - band_y) ** 2) / (2 * (0.10) ** 2)) * 0.05
    img += band[..., None] * _WARM
    small = Image.fromarray(np.clip(img * 1.0, 0, 255).astype(np.uint8))
    return np.asarray(small.resize((W, H), Image.BILINEAR), dtype=np.float32)


# ---------- cards ----------
_CARD_CACHE = {}

def make_card(path, w=760, h=760, radius=36):
    key = (path, w, h, radius)
    if key in _CARD_CACHE:
        return _CARD_CACHE[key]
    src = Image.open(path).convert("RGB")
    sw, sh = src.size
    s = max(w / sw, h / sh)
    src = src.resize((max(1, int(sw * s)), max(1, int(sh * s))), Image.BILINEAR)
    sw, sh = src.size
    src = src.crop(((sw - w) // 2, (sh - h) // 2, (sw - w) // 2 + w, (sh - h) // 2 + h)).convert("RGBA")
    mask = Image.new("L", (w, h), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, w - 1, h - 1], radius=radius, fill=255)
    card = src
    g = Image.new("L", (w, h), 0)
    dg = ImageDraw.Draw(g)
    for i in range(0, int(h * 0.42), 2):
        dg.line([(0, i), (w, i)], fill=int(48 * (1 - i / (h * 0.42))))
    g = Image.composite(g, Image.new("L", (w, h), 0), mask)
    card = Image.composite(Image.new("RGBA", (w, h), (255, 255, 255, 255)), card, g)
    card.putalpha(mask)
    ImageDraw.Draw(card).rounded_rectangle([1, 1, w - 2, h - 2], radius=radius, outline=(255, 255, 255, 64), width=3)
    _CARD_CACHE[key] = card
    return card


def _warp(card, pts):
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    pad = 3
    x0, x1 = int(max(0, math.floor(min(xs) - pad))), int(min(W, math.ceil(max(xs) + pad)))
    y0, y1 = int(max(0, math.floor(min(ys) - pad))), int(min(H, math.ceil(max(ys) + pad)))
    if x1 - x0 < 2 or y1 - y0 < 2:
        return None
    bw, bh = x1 - x0, y1 - y0
    src = [(0, 0), (card.width, 0), (card.width, card.height), (0, card.height)]
    dst = [(p[0] - x0, p[1] - y0) for p in pts]
    coef = homography(src, dst)
    warped = card.transform((bw, bh), Image.PERSPECTIVE, coef, resample=Image.BILINEAR, fillcolor=(0, 0, 0, 0))
    return warped, (x0, y0, x1, y1)


def draw_card(canvas, card, center, size, rot, alpha=1.0, shadow=True):
    cx, cy, cz = center
    rx, ry, rz = rot
    hw, hh = size[0] / 2, size[1] / 2
    pts = []
    for (sx, sy) in [(-hw, -hh), (hw, -hh), (hw, hh), (-hw, hh)]:
        x, y, z = rot3(sx, sy, 0.0, rx, ry, rz)
        pts.append(project((cx + x, cy + y, cz + z)))
    res = _warp(card, pts)
    if res is None:
        return canvas
    warped, (x0, y0, x1, y1) = res
    sub = np.asarray(warped, dtype=np.float32)
    a = sub[..., 3:4] * (1.0 / 255.0)
    if alpha < 1.0:
        a *= alpha
    h_, w_ = y0 and 0 or 0, 0
    region = canvas[y0:y1, x0:x1]
    if shadow:
        m = (a[..., 0] * 255).astype(np.uint8)
        small = Image.fromarray(m).resize((max(1, (x1 - x0) // 4), max(1, (y1 - y0) // 4)), Image.BILINEAR)
        small = small.filter(ImageFilter.GaussianBlur(7))
        big = np.asarray(small.resize((x1 - x0, y1 - y0), Image.BILINEAR), dtype=np.float32) * (1 / 255.0) * 0.5
        # offset shadow
        dy, dx = 7, 3
        big = np.roll(np.roll(big, dy, axis=0), dx, axis=1)
        region *= (1 - big[..., None])
    region *= (1 - a)
    region += sub[..., :3] * a
    canvas[y0:y1, x0:x1] = region
    return canvas


# ---------- decor layers at half res ----------
def _decor_rings(t):
    img = Image.new("L", (HW_, HH_), 0)
    d = ImageDraw.Draw(img)
    specs = [((0.0, -20.0, 1500.0), 640, (1.15, 0.35 + 0.12 * math.sin(t * 0.3)), 1, 26),
             ((20.0, 10.0, 1350.0), 520, (1.35, -0.4 + 0.1 * math.cos(t * 0.24)), 1, 20)]
    for center, radius, tilt, width, lvl in specs:
        pts = []
        for i in range(97):
            a = 2 * math.pi * i / 96
            x, y, z = rot3(math.cos(a) * radius, math.sin(a) * radius, 0.0, tilt[0], tilt[1], 0.0)
            px, py = project((center[0] + x, center[1] + y, center[2] + z))
            pts.append((px / 2, py / 2))
        for i in range(len(pts) - 1):
            a_ = 0.35 + 0.65 * abs(math.sin((i / 96) * 2 * math.pi * 2))
            d.line([pts[i], pts[i + 1]], fill=int(lvl * a_), width=width)
    return img.filter(ImageFilter.GaussianBlur(0.7)).resize((W, H), Image.BILINEAR)


_DECOR_CACHE = {'key': None, 'mask': None}
def decor_mask(t):
    key = int(t * 6)
    if _DECOR_CACHE['key'] == key:
        return _DECOR_CACHE['mask']
    r = _decor_rings(t)
    p = _decor_particles(t)
    m = Image.fromarray(np.maximum(np.asarray(r, dtype=np.uint8), np.asarray(p, dtype=np.uint8)))
    _DECOR_CACHE['key'] = key; _DECOR_CACHE['mask'] = m
    return m


def _decor_particles(t, seed=5):
    rng = np.random.default_rng(seed)
    img = Image.new("L", (HW_, HH_), 0)
    d = ImageDraw.Draw(img)
    for i in range(48):
        base = (i * 0.61803398875) % 1.0
        ph = (base + t * (0.02 + 0.03 * base)) % 1.0
        x = (base * 3.1 % 1.0 - 0.5) * 1900
        y = (0.62 - ph) * 2200 - 200
        z = 900 + 700 * ((base * 7.7) % 1.0)
        sx, sy = project((x, y, z))
        if not (0 <= sx < W and 0 <= sy < H):
            continue
        r = max(0.8, 2.4 * (1200.0 / z))
        a = 0.34 * (1 - abs(ph - 0.5) * 1.4) * (1200.0 / z)
        if a <= 0.01:
            continue
        d.ellipse([sx / 2 - r, sy / 2 - r, sx / 2 + r, sy / 2 + r], fill=int(255 * min(1, a)))
    return img.filter(ImageFilter.GaussianBlur(0.8)).resize((W, H), Image.BILINEAR)


_COL_CACHE = {}
def composite_mask(canvas, mask_img, color):
    a = np.asarray(mask_img, dtype=np.float32)
    a *= (1.0 / 255.0)
    a = a[..., None]
    col = _COL_CACHE.get(color)
    if col is None:
        col = np.array(color, dtype=np.float32)[None, None, :]; _COL_CACHE[color] = col
    canvas *= (1.0 - a)
    canvas += a * col
    return canvas


# ---------- subtitles ----------
_FONTS = {}
def font(sz, bold=True):
    key = (sz, bold)
    if key not in _FONTS:
        _FONTS[key] = ImageFont.truetype(FONT_BOLD if bold else FONT_REG, sz)
    return _FONTS[key]


def wrap_words(words, fnt, max_w):
    lines, cur = [], []
    for wd in words:
        if fnt.getlength(" ".join(cur + [wd])) <= max_w or not cur:
            cur.append(wd)
        else:
            lines.append(cur); cur = [wd]
    if cur:
        lines.append(cur)
    return lines


_SUB_CACHE = {'back': {}, 'text': {}}
def draw_subtitle(canvas, words_alpha, max_w=900, sz=48, y_bottom=170, force_key=None):
    fnt = font(sz, bold=True)
    texts = [w for w, a, act in words_alpha if a > 0.02]
    if not texts:
        return canvas
    lines = wrap_words(texts, fnt, max_w)
    lh = int(sz * 1.40)
    block_h = lh * len(lines)
    top = H - y_bottom - block_h
    widest = max(fnt.getlength(" ".join(l)) for l in lines)
    box_key = (int(widest) // 8, len(lines), int(top))
    back = _SUB_CACHE['back'].get(box_key)
    if back is None:
        pad = 16
        bw = int(widest) + 86; bh = int(block_h) + 34
        bx0 = int(W / 2 - bw / 2); by0 = int(top - 20)
        small = Image.new("L", (bw + 2 * pad, bh + 2 * pad), 0)
        ImageDraw.Draw(small).rounded_rectangle([pad, pad, pad + bw - 1, pad + bh - 1], radius=28, fill=150)
        small = small.filter(ImageFilter.GaussianBlur(11))
        back = np.zeros((H, W), dtype=np.uint8)
        sx, sy = bx0 - pad, by0 - pad
        src = np.asarray(small, dtype=np.uint8)
        x0, y0 = max(0, sx), max(0, sy)
        x1, y1 = min(W, sx + src.shape[1]), min(H, sy + src.shape[0])
        back[y0:y1, x0:x1] = src[y0 - sy:y1 - sy, x0 - sx:x1 - sx]
        if len(_SUB_CACHE['back']) > 10: _SUB_CACHE['back'].clear()
        _SUB_CACHE['back'][box_key] = back
    a = back[..., None].astype(np.float32) * (1.0 / 255.0)
    canvas *= (1.0 - a)
    canvas += a * np.array((8, 8, 12), dtype=np.float32)[None, None, :]

    tkey = (force_key, tuple((w, int(a * 10), act) for w, a, act in words_alpha))
    cached = _SUB_CACHE['text'].get(tkey)
    if cached is not None:
        arr = np.asarray(cached, dtype=np.float32)
        a = arr[..., 3:4] * (1.0 / 255.0)
        canvas *= (1 - a); canvas += arr[..., :3] * a
        return canvas
    txt = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(txt)
    amap = {}
    for w, a, act in words_alpha:
        amap[w] = (a, act)
    for li, line in enumerate(lines):
        line_w = fnt.getlength(" ".join(line))
        x = W / 2 - line_w / 2
        y = top + li * lh
        for wd in line:
            a, act = amap.get(wd, (1.0, False))
            if act:
                d.text((x, y), wd, font=fnt, fill=(255, 252, 246, int(255 * a)))
                d.line([(x + 5, y + sz * 1.15), (x + fnt.getlength(wd) - 5, y + sz * 1.15)],
                       fill=(*ACCENT, int(170 * a)), width=3)
            else:
                d.text((x, y), wd, font=fnt, fill=(228, 224, 216, int(190 * a)))
            x += fnt.getlength(wd + " ")
    if len(_SUB_CACHE['text']) > 24: _SUB_CACHE['text'].clear()
    _SUB_CACHE['text'][tkey] = txt.copy()
    arr = np.asarray(txt, dtype=np.float32)
    a = arr[..., 3:4] * (1.0 / 255.0)
    canvas *= (1 - a)
    canvas += arr[..., :3] * a
    return canvas


def to_img(arr):
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
