import sys, os, json, math, subprocess, time
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, '/tmp/video_work')
import engine
from engine import make_card, draw_card, draw_subtitle, to_img, ease_out_cubic, ease_in_out

FFMPEG = "/usr/local/lib/python3.11/dist-packages/imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-v9.0.2"
_GRAIN = engine.grain_tiles(6, 2.4)
IMG_DIR = '/tmp/video_work/img/'


def progress_bar(arr, p, alpha=0.22):
    if p <= 0:
        return arr
    sh, sw = 12, engine.W
    img = Image.new("L", (sw, sh), 0)
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([60, 3, 60 + max(4, int((sw - 120) * min(1.0, p))), 8], radius=3, fill=int(255 * alpha))
    a = np.asarray(img, dtype=np.float32)[..., None] / 255.0
    reg = arr[-46:-34]
    reg *= (1 - a)
    reg += a * np.array([245, 197, 128], dtype=np.float32)[None, None, :]
    return arr


def render_frame(t, tl, cards, fi):
    dur = tl['duration']
    beats = tl['beats']
    bc = [b['clause'] for b in beats]
    clause_ids = sorted(set(bc))
    last_clause = clause_ids[-1]
    cimg = {}
    for b in beats:
        cimg.setdefault(b['clause'], b['image'])

    # active clause
    ci = bc[0]
    for i, b in enumerate(beats):
        if b['start'] <= t:
            ci = bc[i]
        else:
            break
    # clause start time
    cl_start = min(b['start'] for b in beats if b['clause'] == ci)
    cl_end = max(b['end'] for b in beats if b['clause'] == ci)
    if ci < last_clause:
        next_cl_start = min(b['start'] for b in beats if b['clause'] == ci + 1)
    else:
        next_cl_start = dur
    cl_end = next_cl_start

    arr = engine.background(t, energy=0.6)
    arr = engine.composite_mask(arr, engine.decor_mask(t), (255, 226, 196))

    TRANS = 0.42
    # outgoing card
    if ci > 0 and (t - cl_start) < TRANS:
        p = min(1.0, max(0.0, ease_in_out((t - cl_start) / TRANS)))
        prev_img = cimg[ci - 1]
        draw_card(arr, cards[prev_img], (-690 * p, -104 - 24 * p, 1290 + 420 * p), (598, 598),
                  (0.02, 0.70 * p, 0.02), alpha=max(0.0, max(0.0, 1.0 - p) ** 1.6))

    # main card
    p_in = min(1.0, (t - cl_start) / 0.62)
    ep = ease_out_cubic(p_in)
    # slow push-in across clause
    span = max(1.0, cl_end - cl_start)
    push = (t - cl_start) / span
    ry_b = (1.0 - ep) * -0.42 + 0.070 * math.sin(t * 0.55)
    rz_b = 0.012 * math.sin(t * 0.42 + 0.6)
    rx_b = 0.042 * math.sin(t * 0.37) + (1 - ep) * 0.09
    cz_b = 1290 + 170 * (1 - ep) - 40 * push + 20 * math.sin(t * 0.6 + 1.1)
    cy_b = -104 + 7 * math.sin(t * 0.5 + 0.3)
    sz = 598 + 9 * math.sin(t * 0.45 + 2.0) + 20 * push
    alpha_b = ease_out_cubic(min(1.0, p_in * 2.2))
    x_b = 690 * (1.0 - ep)
    draw_card(arr, cards[cimg[ci]], (x_b, cy_b, cz_b), (sz, sz), (rx_b, ry_b, rz_b), alpha=alpha_b)

    # ---------- subtitle ----------
    bi = 0
    for i, b in enumerate(beats):
        if b['start'] - 0.02 <= t:
            bi = i
        else:
            break
    cur = beats[bi]
    ws = []
    for w in cur['words']:
        if t >= w['start'] - 0.08:
            a = min(1.0, (t - (w['start'] - 0.08)) / 0.20)
            ws.append((w['word'], a, False))
    if not ws and bi > 0 and t < cur['words'][0]['start']:
        k = max(0.0, 1.0 - (t - beats[bi - 1]['end']) / 0.30)
        if k > 0.02:
            ws = [(w['word'], k, False) for w in beats[bi - 1]['words']]
    # single active word = last started
    started = [w for w in cur['words'] if t >= w['start'] - 0.03]
    if started:
        act_word = started[-1]['word']
        ws = [(w, a, (w == act_word and t < started[-1]['end'] + 0.14)) for w, a, _ in ws]
    arr = draw_subtitle(arr, ws, sz=48, y_bottom=152, force_key=bi)

    arr = progress_bar(arr, t / dur, 0.22)
    arr *= engine._VIGNETTE
    arr += _GRAIN[fi % len(_GRAIN)]
    arr[..., 0] *= 1.012
    arr[..., 2] *= 0.992
    return to_img(arr)


def render(tl_path, out_path, audio_path=None, fps=60, t_start=None, t_end=None, quiet=False,
           frame_dir=None):
    tl = json.load(open(tl_path, encoding='utf-8'))
    dur = tl['duration']
    cards = {}
    for b in tl['beats']:
        p = IMG_DIR + b['image']
        if b['image'] not in cards:
            cards[b['image']] = make_card(p, 800, 800, radius=40)
    t0 = 0.0 if t_start is None else t_start
    t1 = dur if t_end is None else t_end
    n = int(round((t1 - t0) * fps))
    proc = None
    if out_path:
        cmd = [FFMPEG, "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{engine.W}x{engine.H}",
               "-r", str(fps), "-i", "-"]
        if audio_path:
            cmd += ["-ss", f"{t0:.3f}", "-t", f"{t1 - t0:.3f}", "-i", audio_path]
        cmd += ["-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p",
                "-movflags", "+faststart"]
        if audio_path:
            cmd += ["-c:a", "aac", "-b:a", "192k", "-shortest"]
        cmd += [out_path]
        proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, stderr=open("/tmp/video_work/ffmpeg.log","wb"))
    st = time.time()
    for i in range(n):
        t = t0 + i / fps
        frame = render_frame(t, tl, cards, i)
        if proc:
            proc.stdin.write(frame.tobytes())
        if frame_dir and i % 30 == 0:
            frame.save(os.path.join(frame_dir, f"f{i:05d}.png"))
        if i % 300 == 0:
            import gc; gc.collect()
        if not quiet and i % 240 == 0:
            el = time.time() - st
            print(f"  {i}/{n} t={t:5.1f}s {i/max(el,1e-9):.2f} fps  eta {(n-i)/max(i/max(el,1e-9),0.1)/60:.1f}m", flush=True)
    if proc:
        proc.stdin.close(); proc.wait()
    el = time.time() - st
    print(f"done frames={n} time={el:.0f}s fps={n/max(el,1e-9):.2f}")
    return out_path


if __name__ == '__main__':
    import argparse
    ap = argparse.ArgumentParser()
    ap.add_argument('tl'); ap.add_argument('out', nargs='?')
    ap.add_argument('audio', nargs='?')
    ap.add_argument('--from', dest='t0', type=float, default=None)
    ap.add_argument('--to', dest='t1', type=float, default=None)
    ap.add_argument('--frames', dest='frame_dir', default=None)
    a = ap.parse_args()
    if a.frame_dir:
        os.makedirs(a.frame_dir, exist_ok=True)
    render(a.tl, a.out, a.audio, t_start=a.t0, t_end=a.t1, frame_dir=a.frame_dir)
