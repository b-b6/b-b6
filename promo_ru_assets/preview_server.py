"""Simple range-aware preview for the finished promo."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re

VIDEO = Path(__file__).resolve().parent.parent / 'promo_barbermap_elevenlabs_ru.mp4'
PAGE = '''<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>BarberMap — промо</title><style>body{margin:0;background:#181225;color:#fff;font:16px system-ui,sans-serif;text-align:center;padding:28px 16px}h1{font-size:22px;margin:0 0 8px}p{color:#c7bedb;margin:0 0 20px}video{display:block;background:#000;max-height:74vh;width:auto;max-width:100%;margin:0 auto 20px;border-radius:14px}a{display:inline-block;padding:14px 24px;border-radius:28px;background:#ffd62a;color:#171224;font-weight:700;text-decoration:none}</style><h1>BarberMap — новый ролик</h1><p>Русская озвучка · 39 секунд · 1080 × 1920</p><video controls playsinline preload="metadata" src="/video.mp4"></video><a href="/video.mp4?download=1" download="promo_barbermap_elevenlabs_ru.mp4">Скачать MP4 · 2,6 МБ</a></html>'''.encode()
class Handler(BaseHTTPRequestHandler):
    def do_HEAD(self): self.respond(False)
    def do_GET(self): self.respond(True)
    def respond(self, body):
        path=self.path.split('?',1)[0]
        if path=='/':
            self.send_response(200); self.send_header('Content-Type','text/html; charset=utf-8'); self.send_header('Content-Length',str(len(PAGE)));self.end_headers()
            if body: self.wfile.write(PAGE)
            return
        if path!='/video.mp4': self.send_error(404); return
        size=VIDEO.stat().st_size; start=0; end=size-1; req=self.headers.get('Range')
        if req:
            m=re.fullmatch(r'bytes=(\d*)-(\d*)',req.strip())
            if not m or not (m[1] or m[2]): self.send_error(416);return
            if m[1]: start=int(m[1]);end=min(int(m[2]),end) if m[2] else end
            else: start=max(0,size-int(m[2]))
            if start>=size or end<start:
                self.send_response(416);self.send_header('Content-Range',f'bytes */{size}');self.end_headers();return
        self.send_response(206 if req else 200)
        self.send_header('Content-Type','video/mp4');self.send_header('Accept-Ranges','bytes')
        self.send_header('Content-Length',str(end-start+1))
        if req:self.send_header('Content-Range',f'bytes {start}-{end}/{size}')
        if 'download=1' in self.path:self.send_header('Content-Disposition','attachment; filename="promo_barbermap_elevenlabs_ru.mp4"')
        self.end_headers()
        if body:
            try:
                with VIDEO.open('rb') as f:
                    f.seek(start);remain=end-start+1
                    while remain:
                        chunk=f.read(min(remain,65536))
                        if not chunk:break
                        self.wfile.write(chunk);remain-=len(chunk)
            except (BrokenPipeError,ConnectionResetError):pass
ThreadingHTTPServer(('0.0.0.0',8080),Handler).serve_forever()
