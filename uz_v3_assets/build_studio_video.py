"""
BarberMap Uzbek Studio Reference Edition (1080x1920 @ 30fps)
Matches the sleek Soft-3D Geometric Vector Motion style of 1256552027005638440.mp4:
- Pre-rendered resvg_py volumetric gradients & soft shadows + dynamic articulated animation
- 3D perspective-warped counter phones, blurred DOF studio backdrops, lined paper notebook
- Top-center dark pill progress tracker + bottom single-word bold outlined captions
- Electric purple diamond-grid brand finale
- 100% synced word-for-word to Bugun nechta qo'ng'iroqqa javob.mp3 (uz_ref_assets/ref_audio.wav)
"""
import argparse, json, math, os, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from imageio_ffmpeg import get_ffmpeg_exe
from uz_v3_assets.svg_studio import build_sprites, svg_to_pil

W, H = 1080, 1920
FPS = 30
FFMPEG = get_ffmpeg_exe()

WHITE = (255, 255, 255, 255)
INK = (26, 24, 38, 255)
MUTED = (116, 122, 134, 255)
SUN_YELLOW = (255, 214, 10, 255)
BM_BLUE = (37, 99, 235, 255)
BM_GREEN = (22, 163, 106, 255)
CRIMSON = (239, 68, 68, 255)
PURPLE = (124, 58, 237, 255)

FONT_FILES = {
    "black": "promo_assets/fonts/Montserrat-ExtraBold.ttf",
    "bold": "promo_assets/fonts/Montserrat-Bold.ttf",
    "semi": "promo_assets/fonts/Montserrat-SemiBold.ttf",
    "reg": "promo_assets/fonts/Montserrat-Regular.ttf",
}
_FONTS = {}


def font(w, sz):
    s = max(8, int(round(sz)))
    k = (w, s)
    if k not in _FONTS:
        _FONTS[k] = ImageFont.truetype(FONT_FILES[w], s)
    return _FONTS[k]


def clamp(v, lo=0.0, hi=1.0):
    return lo if v < lo else (hi if v > hi else v)


def ease_out(p):
    p = clamp(p)
    return 1.0 - (1.0 - p) ** 3


def spring_pop(p):
    p = clamp(p)
    if p <= 0.0:
        return 0.0
    if p >= 1.0:
        return 1.0
    return 1.0 - math.exp(-8.5 * p) * math.cos(11.0 * p)


def tw_w(d, txt, f):
    b = d.textbbox((0, 0), txt, font=f)
    return b[2] - b[0]


def find_persp_coeffs(dst_pts, src_pts):
    matrix = []
    for p_dst, p_src in zip(dst_pts, src_pts):
        matrix.append([p_dst[0], p_dst[1], 1, 0, 0, 0, -p_src[0] * p_dst[0], -p_src[0] * p_dst[1]])
        matrix.append([0, 0, 0, p_dst[0], p_dst[1], 1, -p_src[1] * p_dst[0], -p_src[1] * p_dst[1]])
    A = np.matrix(matrix, dtype=np.float64)
    B = np.array(src_pts).reshape(8)
    res = np.linalg.solve(A, B)
    return np.array(res).reshape(8)


def paste_sprite(img, sp, cx, cy, target_h=None, scale=1.0, angle=0.0, shadow_dy=0):
    if target_h is not None:
        sc = target_h / sp.height
    else:
        sc = scale
    nw, nh = max(4, int(sp.width * sc)), max(4, int(sp.height * sc))
    im = sp.resize((nw, nh), Image.Resampling.BILINEAR)
    if abs(angle) > 0.2:
        im = im.rotate(angle, resample=Image.Resampling.BICUBIC, expand=True)
    px = int(cx - im.width // 2)
    py = int(cy - im.height // 2)
    if px + im.width <= 0 or px >= img.width or py + im.height <= 0 or py >= img.height:
        return
    sx0, sy0 = max(0, -px), max(0, -py)
    sx1, sy1 = min(im.width, img.width - px), min(im.height, img.height - py)
    if sx1 > sx0 and sy1 > sy0:
        img.alpha_composite(im.crop((sx0, sy0, sx1, sy1)), (max(0, px), max(0, py)))


def soft_shadow_card(img, box, radius=28, fill=WHITE, outline=None, outline_w=0, shadow_dy=14, shadow_alpha=48):
    x0, y0, x1, y1 = [int(v) for v in box]
    if x1 <= x0 or y1 <= y0:
        return
    pad = 28
    bx0, by0 = max(0, x0 - pad), max(0, y0 - pad)
    bx1, by1 = min(img.width, x1 + pad), min(img.height, y1 + pad + shadow_dy)
    if bx1 > bx0 and by1 > by0:
        ov = Image.new("RGBA", (bx1 - bx0, by1 - by0), (0, 0, 0, 0))
        od = ImageDraw.Draw(ov, "RGBA")
        od.rounded_rectangle((x0 - bx0, y0 - by0 + shadow_dy, x1 - bx0, y1 - by0 + shadow_dy),
                             radius=radius, fill=(14, 16, 26, shadow_alpha))
        ov = ov.filter(ImageFilter.GaussianBlur(12))
        img.alpha_composite(ov, (bx0, by0))
    d = ImageDraw.Draw(img, "RGBA")
    d.rounded_rectangle((x0, y0, x1, y1), radius=radius, fill=fill, outline=outline, width=outline_w)


def draw_check(d, cx, cy, sz=13, color=WHITE, width=5):
    d.line([(cx - sz * 0.65, cy + sz * 0.05), (cx - sz * 0.12, cy + sz * 0.55), (cx + sz * 0.72, cy - sz * 0.50)],
           fill=color, width=width, joint="curve")


def draw_cross(d, cx, cy, sz=12, color=CRIMSON, width=5):
    d.line([(cx - sz, cy - sz), (cx + sz, cy + sz)], fill=color, width=width)
    d.line([(cx - sz, cy + sz), (cx + sz, cy - sz)], fill=color, width=width)


def draw_star(d, cx, cy, r=11, color=SUN_YELLOW):
    pts = []
    for i in range(10):
        ang = -math.pi / 2 + i * math.pi / 5
        rad = r if i % 2 == 0 else r * 0.44
        pts.append((cx + math.cos(ang) * rad, cy + math.sin(ang) * rad))
    d.polygon(pts, fill=color)


def build_environments(sprites):
    envs = {}

    # 1. Warm Peach Barbershop Room base (top 63% peach sunlit wall + window beam, bottom 37% emerald counter)
    envs["room_wall"] = svg_to_pil('''<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
      <defs>
        <linearGradient id="wallG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#E79E70"/><stop offset="100%" stop-color="#D77F52"/>
        </linearGradient>
        <linearGradient id="winLight" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FFF5D6" stop-opacity="0.34"/><stop offset="100%" stop-color="#FFF5D6" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="deskG" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stop-color="#2FB58D"/><stop offset="55%" stop-color="#229775"/><stop offset="100%" stop-color="#19785C"/>
        </linearGradient>
        <linearGradient id="frontG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1A7D60"/><stop offset="100%" stop-color="#105944"/>
        </linearGradient>
      </defs>
      <rect width="1080" height="1180" fill="url(#wallG)"/>
      <!-- Baseboard stripe -->
      <rect x="0" y="965" width="1080" height="12" fill="#F4C7A6" opacity="0.45"/>
      <!-- Frosted sunlit window on left -->
      <rect x="38" y="425" width="300" height="390" rx="14" fill="#FCEFD2" opacity="0.58"/>
      <rect x="52" y="439" width="132" height="176" rx="8" fill="#FFFDF5" opacity="0.72"/>
      <rect x="192" y="439" width="132" height="176" rx="8" fill="#FFFDF5" opacity="0.72"/>
      <rect x="52" y="623" width="132" height="176" rx="8" fill="#FFFDF5" opacity="0.62"/>
      <rect x="192" y="623" width="132" height="176" rx="8" fill="#FFFDF5" opacity="0.62"/>
      <!-- Diagonal sunlight rays -->
      <polygon points="338,425 780,1080 340,1150 38,815" fill="url(#winLight)"/>
      <!-- Emerald Barber Counter -->
      <rect x="0" y="1148" width="1080" height="340" fill="url(#deskG)"/>
      <!-- Glossy diagonal counter highlight -->
      <polygon points="220,1148 520,1148 250,1488 0,1488" fill="#46CE9F" opacity="0.22"/>
      <rect x="0" y="1480" width="1080" height="18" fill="#166D53"/>
      <rect x="0" y="1498" width="1080" height="422" fill="url(#frontG)"/>
      <!-- Drawer pulls -->
      <rect x="220" y="1590" width="100" height="18" rx="9" fill="#0B3D2F" opacity="0.65"/>
      <rect x="760" y="1590" width="100" height="18" rx="9" fill="#0B3D2F" opacity="0.65"/>
    </svg>''')

    # 2. Overhead Emerald Flat-Lay Desk (f_008-009 style!)
    envs["desk_top"] = svg_to_pil('''<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
      <defs>
        <linearGradient id="dtG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#30B58E"/><stop offset="50%" stop-color="#229674"/><stop offset="100%" stop-color="#177459"/>
        </linearGradient>
      </defs>
      <rect width="1080" height="1920" fill="url(#dtG)"/>
      <polygon points="0,0 440,0 0,880" fill="#4AD2A6" opacity="0.16"/>
      <polygon points="560,1920 1080,1020 1080,1920" fill="#0F4D3B" opacity="0.25"/>
    </svg>''')

    # 3. Night Desk with Warm Wood & Stitched Leather Mat (f_010-011 style!)
    envs["night_desk"] = svg_to_pil('''<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
      <defs>
        <linearGradient id="ndW" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#282038"/><stop offset="60%" stop-color="#583C2B"/><stop offset="100%" stop-color="#3C261A"/>
        </linearGradient>
        <linearGradient id="ndB" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#171422"/><stop offset="100%" stop-color="#0E0B16"/>
        </linearGradient>
      </defs>
      <rect width="1080" height="1260" fill="url(#ndW)"/>
      <rect x="0" y="340" width="520" height="620" rx="18" fill="#FFF" opacity="0.06" transform="rotate(-12 200 600)"/>
      <rect x="0" y="1260" width="1080" height="660" fill="url(#ndB)"/>
      <rect x="590" y="1320" width="520" height="580" rx="20" fill="#3B223C" stroke="#6E4470" stroke-width="4" stroke-dasharray="14 10"/>
    </svg>''')

    # 4. Crisp Lined Cream Notebook (f_014 & f_021 exact style!)
    lines_svg = "".join(f'<line x1="0" y1="{280 + i*108}" x2="1080" y2="{280 + i*108}" stroke="#DFDDD2" stroke-width="3"/>' for i in range(15))
    envs["notebook"] = svg_to_pil(f'''<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
      <rect width="1080" height="1920" fill="#F8F5EC"/>
      {lines_svg}
      <line x1="158" y1="0" x2="158" y2="1920" stroke="#E5A2A2" stroke-width="4"/>
    </svg>''')

    # 5. Blurred Studio Backdrop for Hero iPhones (f_025/f_026/f_030 exact!)
    envs["studio_blur_purple"] = svg_to_pil('''<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
      <defs>
        <linearGradient id="bp" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#6B5A9B"/><stop offset="55%" stop-color="#473A6D"/><stop offset="100%" stop-color="#2D234A"/>
        </linearGradient>
      </defs>
      <rect width="1080" height="1920" fill="url(#bp)"/>
      <circle cx="210" cy="720" r="190" fill="#FDE68A" opacity="0.16"/>
      <rect x="640" y="420" width="320" height="220" rx="30" fill="#93C5FD" opacity="0.12"/>
      <rect x="0" y="1380" width="1080" height="540" fill="#1E7B5F" opacity="0.65"/>
    </svg>''').filter(ImageFilter.GaussianBlur(24))

    envs["studio_blur_teal"] = svg_to_pil('''<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
      <defs>
        <linearGradient id="bt" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#3BB992"/><stop offset="100%" stop-color="#176951"/>
        </linearGradient>
      </defs>
      <rect width="1080" height="1920" fill="url(#bt)"/>
      <circle cx="880" cy="480" r="240" fill="#A7F3D0" opacity="0.15"/>
      <circle cx="180" cy="1480" r="260" fill="#064E3B" opacity="0.22"/>
    </svg>''')

    envs["cream_clean"] = Image.new("RGBA", (W, H), (244, 241, 232, 255))

    # 6. Pre-blurred peach barbershop close-up background (f_005/f_006/f_017 style!)
    room_close = envs["room_wall"].crop((120, 120, 960, 1400)).resize((W, H), Image.Resampling.BILINEAR)
    paste_sprite(room_close, sprites["clock"], 520, 280, target_h=170)
    paste_sprite(room_close, sprites["narxlar"], 860, 340, target_h=210)
    envs["room_blur_peach"] = room_close.filter(ImageFilter.GaussianBlur(18))

    # 7. Electric Purple Diamond Grid Outro Background (f_037-039 exact!)
    diamonds = []
    sz = 110
    for r in range(-2, 38):
        for c in range(-2, 14):
            cx = c * sz + (sz // 2 if r % 2 else 0)
            cy = r * (sz // 2)
            diamonds.append(f'<rect x="{cx}" y="{cy}" width="64" height="64" rx="10" fill="#FFFFFF" opacity="0.06" transform="rotate(45 {cx+32} {cy+32})"/>')
    envs["purple_outro"] = svg_to_pil(f'''<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
      <defs>
        <radialGradient id="po" cx="50%" cy="45%" r="72%">
          <stop offset="0%" stop-color="#9B6CFF"/><stop offset="55%" stop-color="#763EE8"/><stop offset="100%" stop-color="#4C1D95"/>
        </radialGradient>
      </defs>
      <rect width="1080" height="1920" fill="url(#po)"/>
      {"".join(diamonds)}
    </svg>''')

    return envs


def draw_top_pill(img, stage):
    """
    Signature top pill capsule matching f_001..f_036:
    4 rounded icon slots: [0: No-Call], [1: Notebook], [2: Ringing Call], [3: BarberMap Link]
    stage:
      'call_active' -> 2=gold
      'pain_nocall' -> 0=gold
      'pain_notes'  -> 0=red_x, 1=gold
      'pain_call'   -> 0=red_x, 1=red_x, 2=gold
      'bm_link'     -> 0=red_x, 1=red_x, 2=red_x, 3=gold
      'bm_done'     -> 0=red_x, 1=red_x, 2=red_x, 3=green_check
    """
    px0, py0, px1, py1 = 310, 58, 770, 144
    soft_shadow_card(img, (px0, py0, px1, py1), radius=26, fill=(44, 48, 39, 232),
                     outline=(255, 255, 255, 42), outline_w=2, shadow_dy=8, shadow_alpha=45)
    d = ImageDraw.Draw(img, "RGBA")
    slot_w, slot_h, gap = 92, 66, 16
    sx0 = 336
    sy0 = 68

    states = ["idle", "idle", "idle", "idle"]
    if stage == "call_active":
        states[2] = "gold"
    elif stage == "pain_nocall":
        states[0] = "gold"
    elif stage == "pain_notes":
        states[0], states[1] = "red_x", "gold"
    elif stage == "pain_call":
        states[0], states[1], states[2] = "red_x", "red_x", "gold"
    elif stage == "bm_link":
        states[0], states[1], states[2], states[3] = "red_x", "red_x", "red_x", "gold"
    elif stage == "bm_done":
        states[0], states[1], states[2], states[3] = "red_x", "red_x", "red_x", "green_ok"

    for i in range(4):
        x = sx0 + i * (slot_w + gap)
        st = states[i]
        if st == "gold":
            bg = (74, 62, 34, 240)
            bd = SUN_YELLOW
            ic = SUN_YELLOW
        elif st == "red_x":
            bg = (88, 34, 34, 235)
            bd = CRIMSON
            ic = (225, 165, 165, 210)
        elif st == "green_ok":
            bg = (22, 101, 70, 245)
            bd = (52, 211, 153, 255)
            ic = WHITE
        else:
            bg = (58, 63, 52, 180)
            bd = (110, 118, 102, 130)
            ic = (165, 172, 160, 210)
        d.rounded_rectangle((x, sy0, x + slot_w, sy0 + slot_h), radius=14, fill=bg, outline=bd, width=3)
        cx, cy = x + slot_w // 2, sy0 + slot_h // 2

        if i == 0:  # No phone / block
            d.rounded_rectangle((cx - 10, cy - 15, cx + 10, cy + 15), radius=4, outline=ic, width=3)
            d.line([(cx - 14, cy - 14), (cx + 14, cy + 14)], fill=ic, width=3)
        elif i == 1:  # Notebook
            d.rounded_rectangle((cx - 12, cy - 14, cx + 12, cy + 14), radius=3, outline=ic, width=3)
            d.line([(cx - 6, cy - 5), (cx + 6, cy - 5)], fill=ic, width=2)
            d.line([(cx - 6, cy + 2), (cx + 6, cy + 2)], fill=ic, width=2)
            d.line([(cx - 6, cy + 9), (cx + 3, cy + 9)], fill=ic, width=2)
        elif i == 2:  # Phone handset
            d.arc((cx - 14, cy - 12, cx + 14, cy + 16), start=205, end=335, fill=ic, width=5)
            d.ellipse((cx - 15, cy - 2, cx - 7, cy + 8), fill=ic)
            d.ellipse((cx + 7, cy - 2, cx + 15, cy + 8), fill=ic)
        else:  # Link chain
            d.rounded_rectangle((cx - 16, cy - 7, cx + 2, cy + 7), radius=6, outline=ic, width=3)
            d.rounded_rectangle((cx - 2, cy - 7, cx + 16, cy + 7), radius=6, outline=ic, width=3)

        if st == "red_x":
            d.line([(x + 18, sy0 + 12), (x + slot_w - 18, sy0 + slot_h - 12)], fill=CRIMSON, width=4)
            d.line([(x + 18, sy0 + slot_h - 12), (x + slot_w - 18, sy0 + 12)], fill=CRIMSON, width=4)
        elif st == "green_ok":
            d.ellipse((x + slot_w - 20, sy0 - 8, x + slot_w + 4, sy0 + 16), fill=(34, 197, 94, 255), outline=WHITE, width=2)
            draw_check(d, x + slot_w - 8, sy0 + 4, sz=5, color=WHITE, width=3)


def draw_bottom_word_captions(img, word_beats, t, y_center=1715):
    """
    Exact single/two-word crisp bottom captions matching f_001..f_036:
    Big pure white bold sans-serif with heavy dark plum outline and subtle micro-pop.
    """
    cur = None
    for wb in word_beats:
        if wb["t0"] <= t <= wb["t1"]:
            cur = wb
            break
    if not cur:
        return
    txt = cur["text"]
    p = clamp((t - cur["t0"]) / 0.08)
    sc = 1.07 - 0.07 * ease_out(p)
    f = font("black", int(76 * sc))
    d = ImageDraw.Draw(img, "RGBA")
    w = tw_w(d, txt, f)
    if w > 960:
        f = font("black", int(76 * sc * 940 / w))
        w = tw_w(d, txt, f)
    col = SUN_YELLOW if cur["hi"] else WHITE
    x = W // 2 - w // 2
    y = y_center - int(38 * sc)
    d.text((x, y + 6), txt, font=f, fill=(22, 16, 36, 175), stroke_width=9, stroke_fill=(22, 16, 36, 175))
    d.text((x, y), txt, font=f, fill=col, stroke_width=8, stroke_fill=(24, 18, 42, 255))


def make_word_beats(timeline):
    """Break timeline phrases into punchy 1-2 word single-beat subtitles matching 1256552027005638440.mp4."""
    beats = []
    for ph in timeline["phrases"]:
        words = ph["words"]
        # Split multi-word tokens inside timeline cleanly so each beat has 1-2 crisp words
        flat = []
        for wt in words:
            parts = wt["w"].split()
            dur = (wt["t1"] - wt["t0"]) / max(1, len(parts))
            for idx, pt in enumerate(parts):
                flat.append({"w": pt, "hi": wt["hi"], "t0": wt["t0"] + idx * dur, "t1": wt["t0"] + (idx + 1) * dur})
        i = 0
        while i < len(flat):
            cur = flat[i]
            # Pair tiny prepositions/short words cleanly (<=13 chars)
            if i + 1 < len(flat) and len(cur["w"]) + 1 + len(flat[i + 1]["w"]) <= 12 and len(cur["w"]) <= 5:
                nxt = flat[i + 1]
                beats.append({"text": f"{cur['w']} {nxt['w']}", "hi": cur["hi"] or nxt["hi"], "t0": cur["t0"], "t1": nxt["t1"] + 0.06})
                i += 2
            else:
                beats.append({"text": cur["w"], "hi": cur["hi"], "t0": cur["t0"], "t1": cur["t1"] + 0.06})
                i += 1
    return beats


def render_phone_screen(kind, anim_p=0.0, sprites=None):
    """Render ultra-crisp 540x1060 iPhone canvas (used upright OR warped into 3D counter perspective!)."""
    pw, ph = 540, 1060
    card = Image.new("RGBA", (pw, ph), (0, 0, 0, 0))
    d = ImageDraw.Draw(card, "RGBA")

    # Outer dark slate aluminum bezel + screen area
    d.rounded_rectangle((0, 0, pw, ph), radius=76, fill=(28, 30, 36, 255), outline=(65, 68, 76, 255), width=4)
    sx0, sy0, sx1, sy1 = 18, 18, pw - 18, ph - 18

    if kind == "incoming_call":
        d.rounded_rectangle((sx0, sy0, sx1, sy1), radius=60, fill=(32, 182, 134, 255))
        # Soft diagonal gloss on glass
        ov = Image.new("RGBA", (pw, ph), (0, 0, 0, 0))
        od = ImageDraw.Draw(ov, "RGBA")
        od.polygon([(18, 18), (380, 18), (110, 1040), (18, 1040)], fill=(255, 255, 255, 24))
        card.alpha_composite(ov)
        d = ImageDraw.Draw(card, "RGBA")
        # Big glowing 3D circle avatar "M"
        d.ellipse((150, 185, 390, 425), fill=(248, 250, 252, 255), outline=(226, 232, 240, 255), width=4)
        d.text((pw // 2 - tw_w(d, "M", font("black", 104)) // 2, 245), "M", font=font("black", 104), fill=(22, 138, 98, 255))
        d.text((pw // 2 - tw_w(d, "Mijoz", font("black", 52)) // 2, 470), "Mijoz", font=font("black", 52), fill=WHITE)
        d.text((pw // 2 - tw_w(d, "qo‘ng‘iroq...", font("bold", 34)) // 2, 548), "qo‘ng‘iroq...", font=font("bold", 34), fill=(230, 255, 246, 255))
        # Red decline & green accept spheres (f_003 signature!)
        d.ellipse((86, 740, 214, 868), fill=(239, 68, 68, 255), outline=(254, 202, 202, 120), width=3)
        d.ellipse((326, 740, 454, 868), fill=(52, 211, 153, 255), outline=(167, 243, 208, 140), width=3)

    elif kind == "night_lock":
        d.rounded_rectangle((sx0, sy0, sx1, sy1), radius=60, fill=(29, 34, 128, 255))
        # Low battery red icon top right + big 23:41 clock (f_010-011 signature!)
        d.rounded_rectangle((435, 58, 488, 84), radius=6, outline=CRIMSON, width=4)
        d.rectangle((442, 65, 458, 77), fill=CRIMSON)
        d.text((pw // 2 - tw_w(d, "23:41", font("black", 96)) // 2, 118), "23:41", font=font("black", 96), fill=WHITE)
        sub_d = "Payshanba, 26-noyabr"
        d.text((pw // 2 - tw_w(d, sub_d, font("bold", 24)) // 2, 224), sub_d, font=font("bold", 24), fill=(205, 215, 255, 230))
        notifs = [
            ("Mijoz №1 · 19:20", "O‘tkazib yuborildi", (239, 68, 68, 255)),
            ("Mijoz №2 · 20:45", "Javob bo‘lmadi!", (239, 68, 68, 255)),
            ("Mijoz №3 · 22:10", "Boshqa salonga yozildi", (234, 88, 12, 255)),
        ]
        n_vis = 1 if anim_p < 0.35 else (2 if anim_p < 0.70 else 3)
        for ni in range(n_vis):
            ny = 290 + ni * 126
            d.rounded_rectangle((42, ny, pw - 42, ny + 108), radius=24, fill=(255, 255, 255, 242))
            d.ellipse((64, ny + 26, 120, ny + 82), fill=notifs[ni][2])
            d.text((84, ny + 36), "!", font=font("black", 32), fill=WHITE)
            d.text((138, ny + 20), notifs[ni][0], font=font("black", 24), fill=INK)
            d.text((138, ny + 56), notifs[ni][1], font=font("bold", 22), fill=CRIMSON)

    elif kind == "ig_profile":
        d.rounded_rectangle((sx0, sy0, sx1, sy1), radius=60, fill=(255, 255, 255, 255))
        d.text((52, 92), "sardor_barber", font=font("black", 32), fill=INK)
        d.ellipse((54, 158, 178, 282), fill=BM_BLUE, outline=(236, 72, 153, 255), width=5)
        d.text((98, 192), "S", font=font("black", 50), fill=WHITE)
        d.text((242, 182), "120", font=font("black", 30), fill=INK)
        d.text((238, 218), "post", font=font("semi", 21), fill=MUTED)
        d.text((365, 182), "2.4K", font=font("black", 30), fill=INK)
        d.text((342, 218), "obunachi", font=font("semi", 21), fill=MUTED)
        d.text((54, 306), "Sardor · Sartarosh", font=font("black", 28), fill=INK)
        d.text((54, 344), "Toshkent, Chilonzor", font=font("semi", 23), fill=MUTED)
        # Highlighted clickable BarberMap Bio Link Pill (f_025 signature!)
        pulse = 1.0 + 0.04 * math.sin(anim_p * 12)
        d.rounded_rectangle((46, 392, pw - 46, 462), radius=18, fill=(239, 246, 255, 255), outline=BM_BLUE, width=4)
        lnk = "barbermap.uz/sardor"
        d.text((pw // 2 - tw_w(d, lnk, font("black", 26)) // 2, 412), lnk, font=font("black", 26), fill=BM_BLUE)
        # Colorful portfolio 3x3 mosaic grid (f_025 signature!)
        colors = [(250, 204, 21), (34, 197, 94), (249, 115, 22),
                  (79, 70, 229), (253, 224, 71), (56, 189, 248),
                  (220, 38, 38), (16, 185, 129), (236, 72, 153)]
        gw = 148
        for idx, col in enumerate(colors):
            r, c = idx // 3, idx % 3
            gx = 40 + c * (gw + 8)
            gy = 492 + r * (gw + 8)
            d.rounded_rectangle((gx, gy, gx + gw, gy + gw), radius=12, fill=col)

    elif kind == "bm_booking":
        d.rounded_rectangle((sx0, sy0, sx1, sy1), radius=60, fill=(249, 248, 244, 255))
        # Header Bar with BarberMap logo (vector X close icon — zero unicode boxes!)
        draw_cross(d, 60, 104, sz=10, color=MUTED, width=4)
        if sprites and "bm_icon" in sprites:
            ic = sprites["bm_icon"].resize((40, 40), Image.Resampling.LANCZOS)
            card.alpha_composite(ic, (186, 84))
        d = ImageDraw.Draw(card, "RGBA")
        d.text((236, 88), "BarberMap", font=font("black", 28), fill=INK)
        # Purple gradient hero strip
        d.rounded_rectangle((30, 144, pw - 30, 270), radius=24, fill=(109, 40, 217, 255))
        d.ellipse((52, 214, 156, 318), fill=BM_BLUE, outline=WHITE, width=5)
        d.text((90, 242), "S", font=font("black", 44), fill=WHITE)
        d.text((178, 276), "Sardor Barber", font=font("black", 32), fill=INK)
        d.text((178, 318), "Chilonzor ·", font=font("bold", 22), fill=MUTED)
        draw_star(d, 322, 330, r=11, color=SUN_YELLOW)
        d.text((340, 318), "4.9", font=font("black", 22), fill=INK)
        # Masters circle selector (f_026 exact!)
        d.text((52, 368), "Usta", font=font("black", 24), fill=INK)
        masters = [("S", "Sardor", True), ("B", "Bekzod", False), ("A", "Aziz", False)]
        for mi, (ltr, nm, act) in enumerate(masters):
            mx = 96 + mi * 140
            fill_c = SUN_YELLOW if act else (238, 242, 248, 255)
            out_c = BM_BLUE if act else (220, 226, 236, 255)
            d.ellipse((mx - 42, 412, mx + 42, 496), fill=fill_c, outline=out_c, width=5 if act else 2)
            d.text((mx - tw_w(d, ltr, font("black", 32)) // 2, 434), ltr, font=font("black", 32), fill=INK)
            d.text((mx - tw_w(d, nm, font("bold", 20)) // 2, 506), nm, font=font("bold", 20), fill=INK if act else MUTED)
        # Services list (f_027 exact!)
        d.text((52, 558), "Xizmat & Vaqt", font=font("black", 24), fill=INK)
        servs = [("Soch olish · 40 daq", "30k", False), ("Soqol · 20 daq", "20k", False), ("Soch + soqol · 1 soat", "50k", True)]
        for si, (sn, sp_t, s_act) in enumerate(servs):
            sy = 602 + si * 78
            d.rounded_rectangle((46, sy, pw - 46, sy + 64), radius=18,
                                fill=(239, 246, 255, 255) if s_act else WHITE,
                                outline=BM_BLUE if s_act else (226, 232, 240, 255), width=3 if s_act else 2)
            d.text((70, sy + 18), sn, font=font("bold", 22), fill=INK)
            d.text((pw - 118, sy + 18), sp_t, font=font("black", 22), fill=BM_BLUE if s_act else MUTED)
        # Glowing CTA pill "Band qilish · 18:00" -> vector checkmark + "Band qilindi!"
        d.rounded_rectangle((46, 875, pw - 46, 975), radius=34, fill=PURPLE if anim_p < 0.7 else BM_GREEN)
        if anim_p >= 0.7:
            cta_t = "Band qilindi!"
            cw = tw_w(d, cta_t, font("black", 30))
            tx = pw // 2 - cw // 2 + 16
            draw_check(d, tx - 26, 924, sz=10, color=WHITE, width=5)
            d.text((tx, 906), cta_t, font=font("black", 30), fill=WHITE)
        else:
            cta_t = "Band qilish · 18:00"
            d.text((pw // 2 - tw_w(d, cta_t, font("black", 30)) // 2, 906), cta_t, font=font("black", 30), fill=WHITE)

    elif kind == "bm_confirmed":
        d.rounded_rectangle((sx0, sy0, sx1, sy1), radius=60, fill=(249, 248, 244, 255))
        if sprites and "bm_icon" in sprites:
            card.alpha_composite(sprites["bm_icon"].resize((42, 42), Image.Resampling.LANCZOS), (176, 84))
        d = ImageDraw.Draw(card, "RGBA")
        d.text((230, 88), "BarberMap", font=font("black", 30), fill=INK)
        # Big green check circle + confetti dots!
        d.ellipse((195, 210, 345, 360), fill=BM_GREEN)
        draw_check(d, 270, 285, sz=32, color=WHITE, width=11)
        for ci, (cx_p, cy_p, cc) in enumerate([(135, 220, PURPLE), (395, 230, SUN_YELLOW), (145, 355, BM_BLUE), (405, 365, CRIMSON)]):
            d.rounded_rectangle((cx_p, cy_p, cx_p + 16, cy_p + 10), radius=4, fill=cc)
        bt = "Band qilindi!"
        d.text((pw // 2 - tw_w(d, bt, font("black", 42)) // 2, 404), bt, font=font("black", 42), fill=INK)
        # Info rows
        d.rounded_rectangle((48, 488, pw - 48, 725), radius=24, fill=WHITE, outline=(226, 232, 240, 255), width=2)
        d.text((80, 520), "Payshanba · Bugun", font=font("bold", 25), fill=INK)
        d.text((80, 582), "18:00 · Aziz", font=font("black", 28), fill=BM_BLUE)
        d.text((80, 646), "Soch + soqol · Usta Sardor", font=font("semi", 23), fill=MUTED)
        d.rounded_rectangle((48, 775, pw - 48, 905), radius=22, fill=(254, 243, 199, 255))
        d.text((82, 804), "Tayyor yozuv avtomatik", font=font("black", 24), fill=INK)
        d.text((82, 842), "jadvalingizga tushdi!", font=font("bold", 22), fill=(180, 83, 9, 255))

    elif kind == "bm_schedule":
        # Exact f_030 Day Schedule UI!!
        d.rounded_rectangle((sx0, sy0, sx1, sy1), radius=60, fill=(249, 248, 244, 255))
        if sprites and "bm_icon" in sprites:
            card.alpha_composite(sprites["bm_icon"].resize((42, 42), Image.Resampling.LANCZOS), (176, 84))
        d = ImageDraw.Draw(card, "RGBA")
        d.text((230, 88), "BarberMap", font=font("black", 30), fill=INK)
        d.text((48, 172), "Bugun", font=font("black", 44), fill=INK)
        d.text((208, 186), "26-noyabr", font=font("bold", 24), fill=MUTED)
        d.rounded_rectangle((392, 178, 496, 224), radius=20, fill=(220, 252, 231, 255))
        d.text((414, 186), "6 ta", font=font("black", 24), fill=BM_GREEN)

        rows = [
            ("10:00", "Akmal", "Soch olish", (241, 245, 249, 255), False),
            ("11:30", "Bobur", "Soqol", (241, 245, 249, 255), False),
            ("13:00", "Diyor", "Soch + soqol", (237, 233, 254, 255), False),
            ("16:30", "Sherzod", "Soch olish", (224, 242, 254, 255), False),
            ("18:00", "Aziz", "Soch + soqol", (254, 240, 138, 255), True),
        ]
        for ri, (tm, nm, sv, bgc, is_new) in enumerate(rows):
            ry = 270 + ri * 140
            d.text((44, ry + 26), tm, font=font("bold", 22), fill=MUTED if not is_new else INK)
            d.rounded_rectangle((132, ry, pw - 42, ry + 112), radius=24, fill=bgc,
                                outline=SUN_YELLOW if is_new else (226, 232, 240, 255), width=4 if is_new else 1)
            d.ellipse((154, ry + 32, 202, ry + 80), fill=WHITE)
            d.text((169, ry + 41), nm[0], font=font("black", 24), fill=INK)
            d.text((222, ry + 22), nm, font=font("black", 26), fill=INK)
            d.text((222, ry + 60), sv, font=font("semi", 21), fill=MUTED)
            if is_new:
                d.rounded_rectangle((pw - 135, ry - 14, pw - 48, ry + 20), radius=14, fill=CRIMSON)
                d.text((pw - 122, ry - 7), "Yangi", font=font("black", 18), fill=WHITE)
            elif ri < 2:
                draw_check(d, pw - 74, ry + 56, sz=9, color=MUTED, width=4)

    elif kind == "counter_quiet":
        # f_034 blue lock screen lying quietly on counter with ready BarberMap booking!
        d.rounded_rectangle((sx0, sy0, sx1, sy1), radius=60, fill=(29, 36, 135, 255))
        d.text((pw // 2 - tw_w(d, "15:20", font("black", 96)) // 2, 118), "15:20", font=font("black", 96), fill=WHITE)
        d.rounded_rectangle((40, 290, pw - 40, 465), radius=26, fill=(255, 255, 255, 246))
        d.ellipse((62, 336, 128, 402), fill=BM_GREEN)
        draw_check(d, 95, 369, sz=15, color=WHITE, width=6)
        d.text((148, 326), "BarberMap", font=font("black", 28), fill=BM_GREEN)
        d.text((148, 366), "Yangi yozuv keldi!", font=font("black", 26), fill=INK)
        d.text((148, 406), "Aziz · 18:00 · 50 000", font=font("bold", 24), fill=MUTED)

    # Dynamic Island pill across all screens
    d = ImageDraw.Draw(card, "RGBA")
    d.rounded_rectangle((pw // 2 - 70, 34, pw // 2 + 70, 62), radius=14, fill=(14, 15, 18, 255))
    return card


def paste_perspective_phone(img, phone_rgba, dst_quad):
    """Warp crisp upright iPhone into 3D counter perspective with soft cast shadow underneath."""
    pw, ph = phone_rgba.size
    # Cast shadow quad shifted slightly down
    sh_ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(sh_ov, "RGBA")
    sh_pts = [(int(x), int(y + 18)) for (x, y) in dst_quad]
    sd.polygon(sh_pts, fill=(10, 14, 18, 115))
    sh_ov = sh_ov.filter(ImageFilter.GaussianBlur(14))
    img.alpha_composite(sh_ov)

    coeffs = find_persp_coeffs(dst_quad, [(0, 0), (pw, 0), (pw, ph), (0, ph)])
    warped = phone_rgba.transform((W, H), Image.Transform.PERSPECTIVE, coeffs, Image.Resampling.BICUBIC)
    img.alpha_composite(warped)


def draw_ring_arcs(img, cx, cy, rx, phase, color=WHITE, count=2):
    d = ImageDraw.Draw(img, "RGBA")
    for i in range(count):
        rp = (phase + i * 0.45) % 1.0
        off = int(rx + rp * 52)
        al = int(210 * (1.0 - rp))
        col = (color[0], color[1], color[2], al)
        d.arc((cx - off - 28, cy - 85, cx - off + 28, cy + 85), start=125, end=235, fill=col, width=7)
        d.arc((cx + off - 28, cy - 85, cx + off + 28, cy + 85), start=-55, end=55, fill=col, width=7)


def draw_qr_graphic(d, cx, cy, sz=170):
    half = sz // 2
    x0, y0 = cx - half, cy - half
    d.rounded_rectangle((x0 - 10, y0 - 10, x0 + sz + 10, y0 + sz + 10), radius=18, fill=WHITE, outline=(226, 232, 240, 255), width=3)
    cell = sz // 9
    for r in range(9):
        for c in range(9):
            in_tl = (r < 3 and c < 3)
            in_tr = (r < 3 and c >= 6)
            in_bl = (r >= 6 and c < 3)
            if in_tl or in_tr or in_bl or ((r * 7 + c * 5 + r * c) % 3 == 0):
                px, py = x0 + c * cell + 1, y0 + r * cell + 1
                d.rounded_rectangle((px, py, px + cell - 2, py + cell - 2), radius=3, fill=INK)


def draw_barbershop_scene(img, envs, sp, t, hair_mode="half", barber_mood="neutral",
                          client_mood="smile", phone_kind="incoming_call", phone_ring=0.0,
                          hold_tool="clipper", confetti_t=-1.0):
    img.alpha_composite(envs["room_wall"])
    # Wall props
    paste_sprite(img, sp["clock"], 470, 415, target_h=175)
    # Dynamic clock hands
    d = ImageDraw.Draw(img, "RGBA")
    d.line([(470, 415), (470 + int(math.sin(t * 0.4) * 38), 415 - int(math.cos(t * 0.4) * 38))], fill=INK, width=5)
    d.line([(470, 415), (470 + 36, 415 + 22)], fill=CRIMSON, width=4)
    paste_sprite(img, sp["narxlar"], 865, 395, target_h=215)
    # Waiting grandpa on purple sofa
    paste_sprite(img, sp["grandpa"], 225, 920, target_h=340)

    # Barber Sardor standing behind/right of chair
    bob = math.sin(t * 5.0) * 4
    paste_sprite(img, sp["barber_torso"], 790, 920 + bob, target_h=455)
    b_head = sp[f"barber_head_{barber_mood}"]
    paste_sprite(img, b_head, 790, 620 + bob, target_h=305)

    # Client in teal barber chair
    paste_sprite(img, sp["chair"], 475, 935, target_h=470)
    paste_sprite(img, sp["client_cape"], 475, 970, target_h=270)
    c_head_key = f"client_head_{hair_mode}_{client_mood}"
    paste_sprite(img, sp[c_head_key], 475, 735, target_h=295)

    # Sardor's animated arm + tool (shoulder anchored cleanly inside white shirt shoulder!)
    if hold_tool == "clipper":
        sx = int(math.sin(t * 28.0) * 3)
        paste_sprite(img, sp["arm_sleeve"], 692, 745, target_h=140, angle=62)
        paste_sprite(img, sp["arm_forearm"], 612 + sx, 732, target_h=140, angle=84)
        paste_sprite(img, sp["clipper"], 545 + sx, 720, target_h=62, angle=14)
    elif hold_tool == "happy_cut":
        ang_w = math.sin(t * 9.0) * 10
        paste_sprite(img, sp["arm_sleeve"], 692, 738, target_h=140, angle=64)
        paste_sprite(img, sp["arm_forearm"], 612, 690 + math.sin(t * 9) * 6, target_h=138, angle=82 + ang_w)
        paste_sprite(img, sp["comb"], 575, 648, target_h=54, angle=-75 + ang_w)
        paste_sprite(img, sp["arm_forearm"], 612, 755, target_h=138, angle=72)
        paste_sprite(img, sp["clipper"], 548, 742, target_h=60, angle=18)
    else:
        # Idle hands on waist
        paste_sprite(img, sp["arm_sleeve"], 655, 800, target_h=160, angle=-18)

    # Counter foreground props
    paste_sprite(img, sp["purple_bottle"], 115, 1185, target_h=250)
    paste_sprite(img, sp["blue_cup"], 960, 1200, target_h=190)

    # 3D Perspective Counter Phone!
    if phone_kind:
        ph_im = render_phone_screen(phone_kind, sprites=sp)
        shake = math.sin(t * 48.0) * 6 if phone_ring > 0 else 0
        quad = [
            (375 + shake, 1190),
            (695 + shake, 1190),
            (748 + shake, 1410),
            (332 + shake, 1410),
        ]
        paste_perspective_phone(img, ph_im, quad)
        if phone_ring > 0:
            draw_ring_arcs(img, 538 + int(shake), 1295, 195, (t * 2.1) % 1.0, color=WHITE, count=2)

    # Confetti shower when BarberMap resolves the day! (f_035 signature!)
    if confetti_t >= 0:
        d = ImageDraw.Draw(img, "RGBA")
        cols = [SUN_YELLOW, BM_GREEN, BM_BLUE, PURPLE, CRIMSON, WHITE]
        rng = np.random.default_rng(77)
        for ci in range(42):
            cx0 = int(rng.integers(60, W - 60))
            cy0 = int((rng.integers(-200, 1300) + confetti_t * rng.integers(140, 260)) % 1450)
            cw = int(rng.integers(12, 22))
            ch = int(rng.integers(8, 14))
            d.rounded_rectangle((cx0, cy0, cx0 + cw, cy0 + ch), radius=3, fill=cols[ci % len(cols)])


def render_frame(fi, envs, sp, tl, word_beats):
    t = fi / FPS
    cuts = tl["cuts"]
    img = Image.new("RGBA", (W, H), (0, 0, 0, 255))

    # =========================================================================
    # BEAT 0 (0.00 -> 2.60s): OVERHEAD EMERALD BARBER DESK FLAT-LAY (f_008-009)
    # =========================================================================
    if t < 2.60:
        img.alpha_composite(envs["desk_top"])
        # Floating soft-3D barber tools around vibrating hand + iPhone
        bob = math.sin(t * 3.5) * 6
        paste_sprite(img, sp["clipper"], 230, 490 + bob, target_h=125, angle=48)
        paste_sprite(img, sp["comb"], 810, 430 - bob, target_h=140, angle=24)
        paste_sprite(img, sp["scissors"], 885, 860 + bob, target_h=190, angle=68)
        paste_sprite(img, sp["towel"], 235, 1280 - bob, target_h=175, angle=14)
        paste_sprite(img, sp["wax"], 855, 1270 + bob, target_h=185)

        shake = math.sin(t * 48.0) * 8
        sc_p = 1.0 + 0.04 * ease_out(t / 2.4)
        paste_sprite(img, sp["hand_phone"], 545 + shake, 1080, target_h=int(980 * sc_p))
        draw_ring_arcs(img, 540 + int(shake), 885, 215, (t * 2.2) % 1.0, color=WHITE, count=2)

        # Popping missed-call badge above phone
        p_b = spring_pop((t - 0.55) / 0.30)
        if p_b > 0.04:
            by = int(310 - (1.0 - p_b) * 40)
            soft_shadow_card(img, (260, by - 46, 820, by + 46), radius=28, fill=(255, 255, 255, 248), outline=CRIMSON, outline_w=4)
            d = ImageDraw.Draw(img, "RGBA")
            txt = "JAVOB BERILMAGAN QO‘NG‘IROQ!"
            d.text((W // 2 - tw_w(d, txt, font("black", 24)) // 2, by - 14), txt, font=font("black", 24), fill=CRIMSON)

        draw_top_pill(img, "call_active")

    # =========================================================================
    # BEAT 1 (2.60 -> 5.38s): WARM BARBERSHOP MID-CUT -> CALL CLOSE-UP (f_001/003)
    # =========================================================================
    elif t < cuts[1]:
        lt = t - 2.60
        if lt < 1.50:
            draw_barbershop_scene(img, envs, sp, t, hair_mode="half", barber_mood="neutral",
                                  client_mood="smile", phone_kind="incoming_call", phone_ring=1.0, hold_tool="clipper")
        else:
            # Close-up ringing green iPhone snap (f_003 exact!)
            img.alpha_composite(envs["desk_top"])
            p = spring_pop((lt - 1.50) / 0.28)
            ph = render_phone_screen("incoming_call", sprites=sp)
            shake = math.sin(t * 50.0) * 10
            sc = 0.85 + 0.35 * p
            nw, nh = int(ph.width * sc), int(ph.height * sc)
            ph_r = ph.resize((nw, nh), Image.Resampling.BILINEAR).rotate(-2.5, resample=Image.Resampling.BICUBIC, expand=True)
            img.alpha_composite(ph_r, (W // 2 - ph_r.width // 2 + int(shake), H // 2 - ph_r.height // 2 + 20))
            draw_ring_arcs(img, W // 2 + int(shake), H // 2, 345, (t * 2.4) % 1.0, color=WHITE, count=2)
        draw_top_pill(img, "call_active")

    # =========================================================================
    # BEAT 2 (5.38 -> 9.74s): NO ANSWER -> RIVAL BARBERSHOP ACROSS STREET
    # =========================================================================
    elif t < cuts[2]:
        lt = t - cuts[1]
        if lt < 1.65:
            # Worried client mid-cut (f_006 exact!)
            img.alpha_composite(envs["room_blur_peach"])
            paste_sprite(img, sp["client_cape"], 540, 1520, target_h=640)
            paste_sprite(img, sp["client_head_half_worried"], 540, 910, target_h=720)
            # Red missed pill
            soft_shadow_card(img, (295, 270, 785, 360), radius=24, fill=(255, 255, 255, 248), outline=CRIMSON, outline_w=4)
            d = ImageDraw.Draw(img, "RGBA")
            mt = "JAVOB BO‘LMADI ✕"
            d.text((W // 2 - tw_w(d, mt, font("black", 32)) // 2, 297), "JAVOB BO‘LMADI", font=font("black", 32), fill=CRIMSON)
        else:
            # Soft-3D Competitor Split: Your Shop Missed vs Rival Shop Booked!
            img.alpha_composite(envs["studio_blur_purple"])
            slt = lt - 1.65
            p1 = spring_pop(slt / 0.30)
            p2 = spring_pop((slt - 0.55) / 0.30)
            # Left dimmed card: Sizning salon
            if p1 > 0.04:
                lx = int(-260 + p1 * 320)
                soft_shadow_card(img, (lx, 460, lx + 460, 760), radius=28, fill=(255, 255, 255, 240), outline=CRIMSON, outline_w=4)
                d = ImageDraw.Draw(img, "RGBA")
                d.text((lx + 38, 505), "SIZNING SALON", font=font("black", 28), fill=MUTED)
                d.text((lx + 38, 558), "JAVOB YO‘Q", font=font("black", 38), fill=CRIMSON)
                draw_cross(d, lx + 390, 580, sz=16, color=CRIMSON, width=6)
                d.text((lx + 38, 635), "Kreslo bo‘sh qoldi...", font=font("bold", 24), fill=MUTED)
            # Right glowing card: Raqobatchi + Happy young client sliding toward it!
            if p2 > 0.04:
                rx = int(1120 - p2 * 560)
                soft_shadow_card(img, (rx, 830, rx + 470, 1150), radius=28, fill=(28, 32, 46, 245), outline=SUN_YELLOW, outline_w=4)
                d = ImageDraw.Draw(img, "RGBA")
                d.text((rx + 38, 875), "RAQOBATCHI SALON", font=font("black", 26), fill=SUN_YELLOW)
                d.text((rx + 38, 926), "YOZILIB KETDI →", font=font("black", 38), fill=BM_GREEN)
                d.rounded_rectangle((rx + 38, 1005, rx + 390, 1075), radius=20, fill=BM_GREEN)
                draw_check(d, rx + 82, 1040, sz=10, color=WHITE, width=5)
                d.text((rx + 108, 1024), "Band qilindi", font=font("black", 26), fill=WHITE)
            cx_y = int(230 + ease_out(clamp(slt / 2.2)) * 220)
            paste_sprite(img, sp["young_client"], cx_y, 1210, target_h=430)
        draw_top_pill(img, "pain_nocall")

    # =========================================================================
    # BEAT 3 (9.74 -> 18.67s): 23:41 NIGHT LOCK -> 90 CLIENTS -> -4.5M SO'M!
    # =========================================================================
    elif t < cuts[3]:
        lt = t - cuts[2]
        if lt < 4.10:
            # Dusk night desk + 23:41 low-battery phone (f_010-011 exact!)
            img.alpha_composite(envs["night_desk"])
            ph = render_phone_screen("night_lock", anim_p=clamp(lt / 3.2), sprites=sp)
            ph_r = ph.resize((520, 1020), Image.Resampling.BILINEAR).rotate(-3, resample=Image.Resampling.BICUBIC, expand=True)
            img.alpha_composite(ph_r, (W // 2 - ph_r.width // 2, 280))
            # Bottom stat pill: Kuniga 3 ta -> Oyiga 90 ta mijoz!
            p_st = spring_pop((lt - 1.30) / 0.30)
            if p_st > 0.04:
                sy = int(1415 - (1.0 - p_st) * 40)
                soft_shadow_card(img, (150, sy - 65, 930, sy + 65), radius=28, fill=CRIMSON, outline=WHITE, outline_w=3)
                d = ImageDraw.Draw(img, "RGBA")
                st = "3 × 30 KUN = 90 TA MIJOZ YO‘Q!"
                d.text((W // 2 - tw_w(d, st, font("black", 33)) // 2, sy - 20), st, font=font("black", 33), fill=WHITE)
        else:
            # Close-up worried bearded Sardor (f_017 exact!) + bold -4,5 MLN SO'M math reveal!
            slt = lt - 4.10
            img.alpha_composite(envs["room_blur_peach"])
            paste_sprite(img, sp["barber_torso"], 540, 1380, target_h=560)
            paste_sprite(img, sp["barber_head_worried"], 540, 925, target_h=510)

            p_c = spring_pop(slt / 0.30)
            if p_c > 0.04:
                soft_shadow_card(img, (120, 260, 960, 410), radius=26, fill=(255, 255, 255, 248), outline=BM_BLUE, outline_w=3)
                d = ImageDraw.Draw(img, "RGBA")
                t1 = "90 TA MIJOZ × 50 000 SO‘M"
                d.text((W // 2 - tw_w(d, t1, font("black", 36)) // 2, 315), t1, font=font("black", 36), fill=INK)
            p_45 = spring_pop((slt - 1.45) / 0.32)
            if p_45 > 0.04:
                sc = 0.8 + 0.2 * p_45
                bx0, by0, bx1, by1 = int(540 - 440 * sc), 460, int(540 + 440 * sc), 675
                soft_shadow_card(img, (bx0, by0, bx1, by1), radius=34, fill=CRIMSON, outline=SUN_YELLOW, outline_w=5)
                d = ImageDraw.Draw(img, "RGBA")
                big = "-4,5 MILLION SO‘M"
                d.text((W // 2 - tw_w(d, big, font("black", int(62 * sc))) // 2, 505), big, font=font("black", int(62 * sc)), fill=WHITE)
                sub = "OYLIK KO‘RINMAS ZARAR"
                d.text((W // 2 - tw_w(d, sub, font("black", int(26 * sc))) // 2, 595), sub, font=font("black", int(26 * sc)), fill=SUN_YELLOW)
        draw_top_pill(img, "pain_notes")

    # =========================================================================
    # BEAT 4 (18.67 -> 22.86s): LINED PAPER NOTEBOOK — 0 SO'M RECORDED (f_014/021)
    # =========================================================================
    elif t < cuts[4]:
        lt = t - cuts[3]
        img.alpha_composite(envs["notebook"])
        d = ImageDraw.Draw(img, "RGBA")
        d.text((205, 195), "Bugun · Qayd daftar", font=font("black", 46), fill=CRIMSON)
        entries = [
            ("Akmal · 10:00", True, 305),
            ("Bobur · 11:30", True, 413),
            ("Qo‘ng‘iroq №1 · ?", False, 521),
            ("Qo‘ng‘iroq №2 · ?", False, 629),
            ("Qo‘ng‘iroq №3 · ?", False, 737),
        ]
        for ei, (txt, ok, ey) in enumerate(entries):
            al = 255 if ok else int(235 * (0.35 + 0.65 * clamp(1.0 - max(0.0, lt - 1.5) / 2.2)))
            col = (26, 24, 38, al) if ok else (220, 50, 50, al)
            d.text((205, ey), txt, font=font("bold", 38), fill=col)
            if ok:
                draw_check(d, 880, ey + 20, sz=13, color=BM_GREEN, width=6)
            elif lt > 0.5 + ei * 0.25:
                d.text((870, ey - 2), "?", font=font("black", 40), fill=(220, 50, 50, al))

        # 3D blue pencil writing / fading "?" rows
        pen_y = int(520 + ease_out(clamp(lt / 2.2)) * 270)
        paste_sprite(img, sp["pencil_3d"], 740, pen_y, target_h=340, angle=-28)

        p_z = spring_pop((lt - 1.2) / 0.30)
        if p_z > 0.04:
            soft_shadow_card(img, (185, 975, 925, 1140), radius=28, fill=(28, 30, 42, 246), outline=SUN_YELLOW, outline_w=3)
            d = ImageDraw.Draw(img, "RGBA")
            d.text((230, 1012), "HECH QAYERDA QAYD ETILMAYDI", font=font("black", 27), fill=WHITE)
            d.text((230, 1062), "YO‘QOTILGAN PUL: 0 SO‘M KO‘RINADI", font=font("black", 27), fill=SUN_YELLOW)
        draw_top_pill(img, "pain_call")

    # =========================================================================
    # BEAT 5 (22.86 -> 35.76s): INSTAGRAM -> BOOKING -> SCHEDULE -> HAPPY CUTTING!
    # =========================================================================
    elif t < cuts[5]:
        lt = t - cuts[4]
        if lt < 3.65:
            # 22.86 -> 26.51s: Blurred studio -> Instagram Bio Link -> BarberMap sheet rises (f_025-026!)
            img.alpha_composite(envs["studio_blur_purple"])
            ph_ig = render_phone_screen("ig_profile", anim_p=lt, sprites=sp)
            if lt > 1.75:
                # Smoothly slide BarberMap sheet onto the screen (f_026 exact!)
                sp_up = ease_out((lt - 1.75) / 0.55)
                ph_bm = render_phone_screen("bm_booking", anim_p=0.1, sprites=sp)
                y_cut = int(1060 * (1.0 - sp_up * 0.85))
                if y_cut < 1060:
                    ph_ig.alpha_composite(ph_bm.crop((0, y_cut, 540, 1060)), (0, y_cut))
            sc = 1.15
            ph_r = ph_ig.resize((int(540 * sc), int(1060 * sc)), Image.Resampling.BILINEAR)
            img.alpha_composite(ph_r, (W // 2 - ph_r.width // 2, 265))
            draw_top_pill(img, "bm_link")

        elif lt < 6.60:
            # 26.51 -> 29.46s: "Usta, vaqt va xizmatni o'zi tanlaydi." -> Confirmed card! (f_027-028!)
            slt = lt - 3.65
            img.alpha_composite(envs["cream_clean"])
            if slt < 1.95:
                ph_bm = render_phone_screen("bm_booking", anim_p=clamp(slt / 1.8), sprites=sp)
                ph_r = ph_bm.resize((640, 1255), Image.Resampling.BILINEAR)
                img.alpha_composite(ph_r, (W // 2 - 320, 225))
            else:
                ph_ok = render_phone_screen("bm_confirmed", anim_p=slt, sprites=sp)
                ph_r = ph_ok.resize((600, 1180), Image.Resampling.BILINEAR).rotate(-2, resample=Image.Resampling.BICUBIC, expand=True)
                img.alpha_composite(ph_r, (W // 2 - ph_r.width // 2, 245))
            draw_top_pill(img, "bm_done")

        elif lt < 9.50:
            # 29.46 -> 32.36s: "Sizning telefoningizga esa tayyor yozuv keladi." -> Day Schedule UI (f_030 exact!)
            slt = lt - 6.60
            img.alpha_composite(envs["studio_blur_teal"])
            ph_sc = render_phone_screen("bm_schedule", anim_p=slt, sprites=sp)
            p_in = spring_pop(slt / 0.35)
            ph_r = ph_sc.resize((640, 1255), Image.Resampling.BILINEAR).rotate(-1.5, resample=Image.Resampling.BICUBIC, expand=True)
            img.alpha_composite(ph_r, (W // 2 - ph_r.width // 2, int(235 + (1.0 - p_in) * 280)))
            draw_top_pill(img, "bm_done")

        else:
            # 32.36 -> 35.76s: "Ustangiz soch olishda davom etadi, mijoz ham sizda qoladi." -> Happy Cutting + CONFETTI! (f_035!)
            slt = lt - 9.50
            draw_barbershop_scene(img, envs, sp, t, hair_mode="neat", barber_mood="happy",
                                  client_mood="smile", phone_kind="counter_quiet", phone_ring=0.0,
                                  hold_tool="happy_cut", confetti_t=slt)
            draw_top_pill(img, "bm_done")

    # =========================================================================
    # BEAT 6 (35.76 -> 47.59s): LINK+QR -> RIVAL WARNING -> PURPLE FINALE (f_038)!
    # =========================================================================
    else:
        lt = t - cuts[5]
        if lt < 3.45:
            # 35.76 -> 39.21s: "Bitta havola. Bitta QR-kod. Bugundan ulaning!" (f_028 card aesthetic!)
            slt = lt
            img.alpha_composite(envs["cream_clean"])
            p_l = spring_pop(slt / 0.30)
            p_q = spring_pop((slt - 0.95) / 0.30)
            p_c = spring_pop((slt - 2.05) / 0.30)

            if p_l > 0.04:
                ly = int(520 - (1.0 - p_l) * 70)
                soft_shadow_card(img, (125, ly - 150, 955, ly + 150), radius=34, fill=WHITE, outline=BM_BLUE, outline_w=5)
                d = ImageDraw.Draw(img, "RGBA")
                d.ellipse((175, ly - 64, 305, ly + 64), fill=BM_BLUE)
                d.rounded_rectangle((200, ly - 20, 250, ly + 18), radius=12, outline=WHITE, width=7)
                d.rounded_rectangle((230, ly - 20, 280, ly + 18), radius=12, outline=SUN_YELLOW, width=7)
                d.text((340, ly - 54), "BITTA HAVOLA", font=font("black", 42), fill=INK)
                d.text((340, ly + 6), "barbermap.uz/sardor", font=font("bold", 34), fill=BM_BLUE)

            if p_q > 0.04:
                qy = int(930 - (1.0 - p_q) * 70)
                soft_shadow_card(img, (125, qy - 155, 955, qy + 155), radius=34, fill=WHITE, outline=BM_GREEN, outline_w=5)
                d = ImageDraw.Draw(img, "RGBA")
                draw_qr_graphic(d, 265, qy, sz=200)
                d.text((405, qy - 54), "BITTA QR-KOD", font=font("black", 42), fill=INK)
                d.text((405, qy + 8), "Skanerlang va yoziling", font=font("bold", 30), fill=MUTED)

            if p_c > 0.04:
                cy_b = int(1270 - (1.0 - p_c) * 40)
                soft_shadow_card(img, (210, cy_b - 58, 870, cy_b + 58), radius=34, fill=BM_GREEN, shadow_alpha=55)
                d = ImageDraw.Draw(img, "RGBA")
                ct = "BUGUNDAN ULANING!"
                d.text((W // 2 - tw_w(d, ct, font("black", 42)) // 2, cy_b - 24), ct, font=font("black", 42), fill=WHITE)
            draw_top_pill(img, "bm_done")

        elif lt < 7.05:
            # 39.21 -> 42.81s: "Telefoningizni ko'tarmagan har bir mijoz raqobatchingizga ketadi."
            slt = lt - 3.45
            img.alpha_composite(envs["desk_top"])
            shake = math.sin(t * 46.0) * 7
            paste_sprite(img, sp["hand_phone"], 340 + shake, 1080, target_h=780)
            draw_ring_arcs(img, 340 + int(shake), 940, 175, (t * 2.3) % 1.0, color=WHITE, count=2)
            # Right side: young client leaving right toward rival badge
            cx = int(680 + ease_out(clamp(slt / 2.6)) * 220)
            paste_sprite(img, sp["young_client"], cx, 840, target_h=440)
            soft_shadow_card(img, (550, 1090, 1015, 1265), radius=26, fill=(28, 30, 42, 245), outline=CRIMSON, outline_w=4)
            d = ImageDraw.Draw(img, "RGBA")
            d.text((585, 1125), "JAVOB YO‘Q?", font=font("black", 36), fill=CRIMSON)
            d.text((585, 1180), "MIJOZ RAQOBATCHIGA KETDI →", font=font("bold", 24), fill=WHITE)
            draw_top_pill(img, "pain_call")

        else:
            # 42.81 -> 47.59s: ELECTRIC PURPLE DIAMOND-GRID BRAND FINALE (f_037-039 EXACT STYLE!!)
            slt = lt - 7.05
            img.alpha_composite(envs["purple_outro"])

            p_ic = spring_pop(slt / 0.35)
            p_nm = spring_pop((slt - 0.35) / 0.35)
            p_btn = spring_pop((slt - 1.15) / 0.35)

            if p_ic > 0.04:
                ih = int(280 * p_ic)
                paste_sprite(img, sp["bm_icon"], W // 2, 690, target_h=max(24, ih))

            d = ImageDraw.Draw(img, "RGBA")
            if p_nm > 0.04:
                al = int(255 * clamp(p_nm))
                oy = int((1.0 - clamp(p_nm)) * 30)
                nm = "BarberMap"
                fn = font("black", 84)
                d.text((W // 2 - tw_w(d, nm, fn) // 2, 875 + oy), nm, font=fn, fill=(255, 255, 255, al))
                sub = "Sartaroshxonalar uchun onlayn bron"
                fs = font("bold", 34)
                d.text((W // 2 - tw_w(d, sub, fs) // 2, 995 + oy), sub, font=fs, fill=(237, 233, 254, al))

            # Kinetic headline synced to last spoken sentence ("BarberMapda mijoz qo'ng'iroq qilmaydi — o'zi yoziladi!")
            p_hl = ease_out(clamp((slt - 1.85) / 0.35))
            if p_hl > 0.04:
                hl = "Mijoz o‘zi yoziladi!"
                fh = font("black", 52)
                d.text((W // 2 - tw_w(d, hl, fh) // 2, 1110), hl, font=fh, fill=SUN_YELLOW)

            if p_btn > 0.04:
                bw = int(580 * clamp(p_btn))
                bh = 122
                bx0, by0, bx1, by1 = W // 2 - bw // 2, 1265, W // 2 + bw // 2, 1265 + bh
                soft_shadow_card(img, (bx0, by0, bx1, by1), radius=61, fill=SUN_YELLOW, shadow_dy=14, shadow_alpha=70)
                if p_btn > 0.55:
                    d = ImageDraw.Draw(img, "RGBA")
                    bt = "barbermap.uz →"
                    fb = font("black", 44)
                    d.text((W // 2 - tw_w(d, bt, fb) // 2, by0 + 34), bt, font=fb, fill=INK)
            # Clean finish has NO bottom duplicate word captions overlapping purple finale OR keep clean subtle bottom words?
            # Look at f_037-039: NO bottom captions over purple finale! Everything lives cleanly in the hero brand layout!
            return img.convert("RGB")

    draw_bottom_word_captions(img, word_beats, t, y_center=1715)
    return img.convert("RGB")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--preview", action="store_true")
    args = ap.parse_args()

    with open("uz_new_assets/timeline.json") as f:
        tl = json.load(f)
    sp = build_sprites()
    envs = build_environments(sp)
    word_beats = make_word_beats(tl)

    if args.preview:
        os.makedirs("uz_v3_assets/preview", exist_ok=True)
        ts_list = [1.0, 3.4, 4.7, 6.2, 8.2, 11.8, 16.5, 20.5, 24.0, 25.4, 28.0, 30.8, 34.2, 37.8, 41.0, 45.8]
        for idx, ts in enumerate(ts_list):
            fi = min(tl["n_frames"] - 1, int(round(ts * FPS)))
            im = render_frame(fi, envs, sp, tl, word_beats)
            out_p = f"uz_v3_assets/preview/skf_{idx:02d}_{ts:.1f}s.png"
            im.save(out_p)
            print("Saved", out_p)
        return

    cmd = [
        FFMPEG, "-y",
        "-f", "rawvideo", "-vcodec", "rawvideo",
        "-s", f"{W}x{H}", "-pix_fmt", "rgb24", "-r", str(FPS),
        "-i", "-",
        "-i", "uz_ref_assets/ref_audio.wav",
        "-c:v", "libx264", "-preset", "medium", "-crf", "18",
        "-pix_fmt", "yuv420p", "-profile:v", "high",
        "-c:a", "aac", "-b:a", "192k", "-shortest",
        "-movflags", "+faststart",
        "promo_barbermap_uz_pro.mp4",
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stderr=subprocess.PIPE)
    n_frames = tl["n_frames"]
    for fi in range(n_frames):
        im = render_frame(fi, envs, sp, tl, word_beats)
        proc.stdin.write(im.tobytes())
        if fi % 150 == 0 or fi == n_frames - 1:
            print(f"Rendered {fi + 1}/{n_frames} ({(fi + 1) * 100 // n_frames}%)", flush=True)
    proc.stdin.close()
    err = proc.stderr.read().decode("utf-8", errors="ignore")
    rc = proc.wait()
    if rc != 0:
        raise RuntimeError(f"ffmpeg failed ({rc}): {err}")
    print("DONE rendering promo_barbermap_uz_pro.mp4!")


if __name__ == "__main__":
    main()
