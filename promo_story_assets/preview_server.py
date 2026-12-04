"""Range-aware local preview for the BarberMap promo cuts (RU + UZ)."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re

BASE = Path(__file__).resolve().parent.parent
VIDEOS = {
    '/video_uz.mp4': BASE / 'promo_barbermap_story_uz.mp4',
    '/video_ru.mp4': BASE / 'promo_barbermap_story_ru.mp4',
    '/video_crm.mp4': BASE / 'promo_barbermap_crm_ru.mp4',
}
PAGE = '''<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>BarberMap — промо</title>
<style>
:root{color-scheme:dark}
body{margin:0;background:#0c192c;color:#f6efe6;font:16px/1.5 system-ui,-apple-system,Segoe UI,sans-serif;text-align:center;padding:26px 16px 46px}
h1{font-size:23px;margin:0 0 4px;letter-spacing:-.02em}
p.sub{color:#9fb0c4;margin:0 0 18px}
.tabs{display:inline-flex;gap:4px;background:#132339;padding:5px;border-radius:32px;margin-bottom:20px;flex-wrap:wrap;justify-content:center}
.tabs button{border:0;background:transparent;color:#9fb0c4;font:600 14px system-ui;padding:10px 16px;border-radius:26px;cursor:pointer}
.tabs button.on{background:#f6efe6;color:#0c192c}
video{display:block;background:#000;max-height:66vh;width:auto;max-width:100%;margin:0 auto 20px;border-radius:18px;box-shadow:0 24px 60px rgba(0,0,0,.55)}
.actions{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}
a.dl{display:inline-block;padding:14px 24px;border-radius:30px;background:#f6efe6;color:#0c192c;font-weight:700;text-decoration:none}
a.alt{background:transparent;color:#f6efe6;border:1px solid #35506f}
small{display:block;color:#7f92a8;margin-top:16px;max-width:660px;margin-left:auto;margin-right:auto}
</style>
<h1>BarberMap — ролики под озвучки</h1>
<p class="sub">1080 × 1920 · 30 fps · только голос, без музыки</p>
<div class="tabs">
 <button id="bcrm" class="on" onclick="pick('crm')">Новый · CRM · 44 с</button>
 <button id="buz" onclick="pick('uz')">Узбекский · 46 с</button>
 <button id="bru" onclick="pick('ru')">Русский · 39 с</button>
</div>
<video id="v" controls playsinline preload="metadata" src="/video_crm.mp4"></video>
<div class="actions">
  <a class="dl" id="dl" href="/video_crm.mp4?download=1" download="promo_barbermap_crm_ru.mp4">Скачать новый · 11,7 МБ</a>
  <a class="alt" href="/video_uz.mp4?download=1" download="promo_barbermap_story_uz.mp4">Узбекская · 13,7 МБ</a>
  <a class="alt" href="/video_ru.mp4?download=1" download="promo_barbermap_story_ru.mp4">Русская · 10,8 МБ</a>
</div>
<small id="note">Новый ролик: под каждую фразу — свой кадр. Пятница, полная посадка, записи в блокноте и чатах, два клиента на одно время, нервы, калькулятор, процент вручную → BarberMap: карта, бесплатная CRM, расписание, выручка, QR, точка на карте.</small>
<script>
var META={
 crm:{src:'/video_crm.mp4',name:'promo_barbermap_crm_ru.mp4',label:'Скачать новый · 11,7 МБ',
      note:'Новый ролик: под каждую фразу — свой кадр. Пятница, полная посадка, записи в блокноте и чатах, два клиента на одно время, нервы, калькулятор, процент вручную → BarberMap: карта, бесплатная CRM, расписание, выручка, QR, точка на карте.'},
 uz:{src:'/video_uz.mp4',name:'promo_barbermap_story_uz.mp4',label:'Скачать UZ · 13,7 МБ',
     note:'Узбекская версия: звонки, ушедший клиент, пустое кресло, потерянные деньги, BarberMap, запись, QR.'},
 ru:{src:'/video_ru.mp4',name:'promo_barbermap_story_ru.mp4',label:'Скачать RU · 10,8 МБ',
     note:'Русская версия: та же сцена-за-фразой, озвучка ElevenLabs (Sergey).'}
};
function pick(k){
  var m=META[k],v=document.getElementById('v'),dl=document.getElementById('dl');
  ['crm','uz','ru'].forEach(function(x){document.getElementById('b'+x).classList.toggle('on',x===k)});
  v.src=m.src; dl.href=m.src+'?download=1'; dl.textContent=m.label; dl.download=m.name;
  document.getElementById('note').textContent=m.note;
  v.load(); v.play().catch(function(){});
}
</script>'''.encode()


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
        video = VIDEOS.get(path)
        if video is None or not video.exists():
            self.send_error(404)
            return
        size = video.stat().st_size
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
            self.send_header('Content-Disposition', f'attachment; filename="{video.name}"')
        self.end_headers()
        if body:
            try:
                with video.open('rb') as f:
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
