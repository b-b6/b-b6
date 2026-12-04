"""Range-aware local preview for the story promo."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re

VIDEO = Path(__file__).resolve().parent.parent / 'promo_barbermap_story_ru.mp4'
PAGE = '''<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>BarberMap — промо</title>
<style>
:root{color-scheme:dark}
body{margin:0;background:#0c192c;color:#f6efe6;font:16px/1.5 system-ui,-apple-system,Segoe UI,sans-serif;text-align:center;padding:28px 16px 48px}
h1{font-size:24px;margin:0 0 6px;letter-spacing:-.02em}
p{color:#9fb0c4;margin:0 0 22px}
video{display:block;background:#000;max-height:72vh;width:auto;max-width:100%;margin:0 auto 24px;border-radius:18px;box-shadow:0 24px 60px rgba(0,0,0,.55)}
a{display:inline-block;padding:15px 26px;border-radius:32px;background:#f6efe6;color:#0c192c;font-weight:700;text-decoration:none}
small{display:block;color:#7f92a8;margin-top:14px}
</style>
<h1>BarberMap — система для барбершопов</h1>
<p>Русская озвучка ElevenLabs · 39 секунд · 1080 × 1920 · 30 fps</p>
<video controls playsinline preload="metadata" src="/video.mp4"></video>
<a href="/video.mp4?download=1" download="promo_barbermap_story_ru.mp4">Скачать MP4 · 10,8 МБ</a>
<small>Сцены синхронизированы с озвучкой: поиск → молчание → пустое кресло → карта → запись → кабинет → CTA</small>'''.encode()


class Handler(BaseHTTPRequestHandler):
    def do_HEAD(self):
        self.respond(False)

    def do_GET(self):
        self.respond(True)

    def log_message(self, *a):
        pass

    def respond(self, body):
        path = self.path.split('?', 1)[0]
        if path == '/':
            self.send_response(200)
            self.send_header('Content-Type', 'text/html; charset=utf-8')
            self.send_header('Content-Length', str(len(PAGE)))
            self.end_headers()
            if body:
                self.wfile.write(PAGE)
            return
        if path not in ('/video.mp4', '/promo_barbermap_story_ru.mp4'):
            self.send_error(404)
            return
        size = VIDEO.stat().st_size
        start, end = 0, size - 1
        req = self.headers.get('Range')
        if req:
            m = re.fullmatch(r'bytes=(\d*)-(\d*)', req.strip())
            if not m or not (m[1] or m[2]):
                self.send_error(416)
                return
            if m[1]:
                start = int(m[1])
                end = min(int(m[2]), end) if m[2] else end
            else:
                start = max(0, size - int(m[2]))
            if start >= size or end < start:
                self.send_response(416)
                self.send_header('Content-Range', f'bytes */{size}')
                self.end_headers()
                return
        self.send_response(206 if req else 200)
        self.send_header('Content-Type', 'video/mp4')
        self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Content-Length', str(end - start + 1))
        if req:
            self.send_header('Content-Range', f'bytes {start}-{end}/{size}')
        if 'download=1' in self.path:
            self.send_header('Content-Disposition',
                             'attachment; filename="promo_barbermap_story_ru.mp4"')
        self.end_headers()
        if body:
            try:
                with VIDEO.open('rb') as f:
                    f.seek(start)
                    remain = end - start + 1
                    while remain:
                        chunk = f.read(min(remain, 65536))
                        if not chunk:
                            break
                        self.wfile.write(chunk)
                        remain -= len(chunk)
            except (BrokenPipeError, ConnectionResetError):
                pass


ThreadingHTTPServer(('0.0.0.0', 8081), Handler).serve_forever()
