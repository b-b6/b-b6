"""Russian BarberMap promo for the user-provided ElevenLabs recording.
Requires pillow, numpy, resvg-py, imageio-ffmpeg. Run from repository root.
The phone screens are illustrative, not live product screenshots.
"""
import math, os, argparse, subprocess
from PIL import Image, ImageDraw, ImageFont
from imageio_ffmpeg import get_ffmpeg_exe
from uz_v3_assets.svg_studio import build_sprites
import uz_v3_assets.build_studio_video as v

W,H,FPS=1080,1920,30
DURATION=39.36
VOICE='promo_ru_assets/elevenlabs_voice.mp3'
OUT='promo_barbermap_elevenlabs_ru.mp4'
BOLD='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
REG='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
v.FONT_FILES.update({x:BOLD if x!='reg' else REG for x in v.FONT_FILES})
F={}
def font(size,bold=True):
    k=(int(size),bold)
    if k not in F: F[k]=ImageFont.truetype(BOLD if bold else REG,int(size))
    return F[k]
def centered(d,y,text,size=42,fill=(28,28,40,255),bold=True,stroke=0,stroke_fill=None):
    f=font(size,bold)
    while d.textbbox((0,0),text,font=f)[2]>970 and size>15:
        size-=2; f=font(size,bold)
    d.text((W/2,y),text,anchor='mt',font=f,fill=fill,stroke_width=stroke,stroke_fill=stroke_fill)
def txt(d,xy,text,size=32,fill=(27,31,41,255),bold=True,anchor=None):
    d.text(xy,text,font=font(size,bold),fill=fill,anchor=anchor)
def card(img,box,fill=(255,255,255,255),radius=32):
    v.soft_shadow_card(img,box,radius=radius,fill=fill,shadow_dy=12,shadow_alpha=48)
def paste(img,sprite,cx,cy,h,angle=0): v.paste_sprite(img,sprite,cx,cy,target_h=int(h),angle=angle)
def ease(x): return v.ease_out(x)
def pop(t): return min(1.06,max(.01,v.spring_pop(t/.4)))
def pin(d,x,y,s=1,col=(123,59,236,255)):
    r=18*s; d.ellipse((x-r,y-r*2,x+r,y),fill=col); d.polygon([(x-r*.75,y-r*.5),(x+r*.75,y-r*.5),(x,y+r*1.25)],fill=col); d.ellipse((x-r*.38,y-r*1.38,x+r*.38,y-r*.62),fill='white')
def screen(kind):
    im=Image.new('RGBA',(540,1060),(0,0,0,0)); d=ImageDraw.Draw(im,'RGBA')
    d.rounded_rectangle((0,0,539,1059),radius=66,fill=(29,31,43,255),outline=(90,94,112,255),width=4)
    d.rounded_rectangle((17,18,522,1041),radius=52,fill=(248,249,253,255))
    d.rounded_rectangle((199,32,341,58),radius=13,fill=(20,22,31,255))
    txt(d,(45,80),'BarberMap',29,(62,42,119,255)); d.ellipse((461,85,491,115),fill=(124,58,237,255))
    if kind in ('map','booking'):
        d.rounded_rectangle((35,135,505,200),radius=18,fill=(234,235,243,255))
        txt(d,(60,150),'Найти барбершоп',24,(110,117,132,255),False)
        d.rounded_rectangle((35,220,505,730),radius=25,fill=(224,239,230,255))
        d.rectangle((35,405,505,460),fill=(255,255,255,255));d.rectangle((280,220,330,730),fill=(255,255,255,255))
        d.line([(35,655),(190,505),(410,365),(505,282)],fill=(255,255,255,255),width=28)
        d.line([(40,292),(235,345),(497,535)],fill=(255,255,255,255),width=22)
        for x,y in [(120,320),(230,530),(395,300),(423,606),(150,660)]: pin(d,x,y,1)
        d.ellipse((254,452,304,502),fill=(48,132,247,70));d.ellipse((265,463,293,491),fill=(38,120,239,255),outline='white',width=3)
        d.rounded_rectangle((55,748,485,1004),radius=24,fill='white',outline=(228,230,237,255),width=2)
        txt(d,(75,770),'Барбершоп рядом',28);txt(d,(75,814),'Стрижка  ·  доступное время',20,(108,116,128,255),False)
        d.rounded_rectangle((76,866,465,965),radius=22,fill=(35,170,120,255))
        txt(d,(270,897),'Записаться',28,(255,255,255,255),anchor='mt')
    elif kind=='schedule':
        txt(d,(42,151),'Расписание',39);txt(d,(43,207),'Сегодня',24,(122,129,143,255),False)
        for i,(tm,service) in enumerate([('10:00','Стрижка'),('11:30','Стрижка + борода'),('14:00','Стрижка'),('16:00','Борода')]):
            y=260+i*156; d.rounded_rectangle((38,y,502,y+130),radius=22,fill=(255,255,255,255),outline=(229,232,240,255),width=2)
            d.rounded_rectangle((57,y+24,67,y+105),radius=5,fill=(34,178,129,255));txt(d,(86,y+23),tm,29);txt(d,(86,y+68),service,21,(106,115,129,255),False)
    elif kind=='call':
        d.rounded_rectangle((18,18,522,1041),radius=52,fill=(43,151,116,255))
        d.ellipse((159,199,381,421),fill=(236,252,244,255))
        txt(d,(270,250),'?',100,(33,149,107,255),anchor='mt')
        txt(d,(270,470),'Клиент',40,(255,255,255,255),anchor='mt')
        txt(d,(270,542),'Нет ответа',27,(225,252,240,255),anchor='mt')
        d.ellipse((188,743,352,907),fill=(235,74,87,255));txt(d,(270,785),'×',65,(255,255,255,255),anchor='mt')
    return im

CAPS=[(0,1.7,'Каждый день'),(1.7,4.35,'ищут стрижку'),(4.35,6.8,'Нет ответа'),(6.8,9.65,'уходят к конкурентам'),(9.65,12.2,'Пустое кресло'),(12.2,15.2,'путаница в записях'),(15.2,17.8,'Пора навести порядок'),(17.8,20.6,'BarberMap'),(20.6,22.5,'Более 1000 барбершопов'),(22.5,24.7,'Кабинет управления'),(24.7,26.5,'Поиск по GPS'),(26.5,28.5,'Запись за секунды'),(28.5,30.35,'Чёткое расписание'),(30.35,32.15,'Личный QR-код'),(32.15,34.35,'Расчёт процента')]
def caption(im,t):
    for a,b,text in CAPS:
        if a<=t<b:
            d=ImageDraw.Draw(im);y=1698-int(10*(1-ease((t-a)/.15)))
            centered(d,y,text,68,(255,255,255,255),stroke=8,stroke_fill=(28,19,43,255));break

def label(im, y, text, color=(255,255,255,255)):
    d=ImageDraw.Draw(im); centered(d,y,text,50,color,stroke=4,stroke_fill=(38,25,46,150))

def frame(t,env,sp,ui):
    im=Image.new('RGBA',(W,H),(0,0,0,255)); bob=math.sin(t*2.2)*10
    if t<4.35:
        im.alpha_composite(env['studio_blur_teal'])
        paste(im,sp['young_client'],230,1120+bob,670,angle=-3)
        paste(im,ui['map'],675,930-bob,1030,angle=-3)
        card(im,(265,210,820,330));d=ImageDraw.Draw(im);centered(d,235,'ГДЕ ПОДСТРИЧЬСЯ?',38,(31,38,47,255))
        v.draw_top_pill(im,'call_active')
    elif t<9.65:
        im.alpha_composite(env['studio_blur_purple']);lt=t-4.35
        paste(im,ui['call'],540+math.sin(t*30)*4,920,1000,angle=3)
        v.draw_ring_arcs(im,540,880,295,(t*1.6)%1.0)
        if lt>1.6:
            card(im,(80,1305,1000,1445),fill=(255,255,255,255));d=ImageDraw.Draw(im)
            d.ellipse((112,1335,194,1417),fill=(239,68,68,255));v.draw_cross(d,153,1376,15,(255,255,255,255),6)
            txt(d,(220,1348),'Клиент ушёл к конкуренту',35)
        v.draw_top_pill(im,'pain_nocall')
    elif t<15.2:
        lt=t-9.65
        if lt<2.8:
            im.alpha_composite(env['room_wall'])
            paste(im,sp['clock'],470,420,170);paste(im,sp['barber_torso'],805,900,445)
            paste(im,sp['barber_head_worried'],805,600,300);paste(im,sp['chair'],420,925,650)
            paste(im,sp['purple_bottle'],110,1190,250);paste(im,sp['blue_cup'],965,1200,190)
            card(im,(165,245,915,365));d=ImageDraw.Draw(im);centered(d,275,'КРЕСЛО ПРОСТАИВАЕТ',39,(33,37,46,255))
        else:
            im.alpha_composite(env['notebook']);d=ImageDraw.Draw(im)
            txt(d,(200,285),'Записи на сегодня',49,(50,49,57,255))
            for i,(tm,name) in enumerate([('10:00','клиент'),('11:30','запись?'),('11:30','запись?'),('14:00','не отвечал')]):
                y=440+i*180;txt(d,(205,y),tm,47,(56,65,88,255));txt(d,(430,y),name,42,(56,65,88,255),False)
            d.line((170,990,895,665),fill=(228,78,74,255),width=12)
            paste(im,sp['pencil_3d'],835,1190,650,angle=-30)
        v.draw_top_pill(im,'pain_notes')
    elif t<17.8:
        im.alpha_composite(env['studio_blur_teal']); paste(im,sp['bm_icon'],540,850,390*pop(t-15.2))
        label(im,1180,'НАВЕДЁМ ПОРЯДОК');v.draw_top_pill(im,'bm_link')
    elif t<24.7:
        im.alpha_composite(env['studio_blur_purple']);lt=t-17.8
        if lt<3.5:
            paste(im,ui['map'],540,920+bob,1080,angle=-3)
            card(im,(115,245,965,375));d=ImageDraw.Draw(im);centered(d,273,'БОЛЕЕ 1000 БАРБЕРШОПОВ',34,(40,37,54,255))
        else:
            paste(im,ui['schedule'],540,940+bob,1080,angle=3)
            card(im,(150,240,930,365));d=ImageDraw.Draw(im);centered(d,270,'КАБИНЕТ УПРАВЛЕНИЯ',36,(40,37,54,255))
        v.draw_top_pill(im,'bm_link')
    elif t<28.5:
        im.alpha_composite(env['studio_blur_teal']);paste(im,ui['booking'],540,930+bob,1130)
        card(im,(138,230,942,355));d=ImageDraw.Draw(im);centered(d,260,'РЯДОМ С ВАМИ  ·  GPS',38,(33,42,46,255))
        if t > 27.25:
            card(im,(210,1110,870,1250),fill=(34,170,120,255));d=ImageDraw.Draw(im)
            centered(d,1145,'ЗАПИСЬ ПОДТВЕРЖДЕНА',35,(255,255,255,255))
        v.draw_top_pill(im,'bm_done')
    elif t<34.35:
        im.alpha_composite(env['studio_blur_purple']);lt=t-28.5
        if lt<2.0:
            paste(im,ui['schedule'],540,930+bob,1090,angle=-2)
        elif lt<3.8:
            card(im,(160,460,920,1320));d=ImageDraw.Draw(im)
            centered(d,525,'ЛИЧНЫЙ QR-КОД',43,(34,35,52,255))
            # Decorative QR icon only: no claim that this illustration is scannable.
            v.draw_qr_graphic(d,540,920,360)
            centered(d,1190,'Иллюстрация QR-кода',27,(117,122,136,255))
        else:
            card(im,(120,500,960,1230));d=ImageDraw.Draw(im)
            centered(d,565,'РАСЧЁТ ЗА СМЕНУ',42,(40,40,56,255))
            d.ellipse((390,700,690,1000),fill=(236,228,255,255));centered(d,735,'%',155,(123,58,237,255))
            centered(d,1082,'Прозрачно и удобно',32,(91,96,111,255))
        v.draw_top_pill(im,'bm_done')
    else:
        im.alpha_composite(env['purple_outro']);lt=t-34.35
        paste(im,sp['bm_icon'],540,655,280*pop(lt))
        d=ImageDraw.Draw(im);centered(d,855,'BarberMap',84,(255,255,255,255));centered(d,975,'Онлайн-запись для барбершопов',34,(238,232,255,255))
        if lt>1.0:
            card(im,(190,1170,890,1290),fill=(255,214,42,255),radius=60);d=ImageDraw.Draw(im);centered(d,1194,'ПЕРЕХОДИ ПО ССЫЛКЕ',35,(29,27,37,255))
        if lt>2.1: centered(d,1370,'Откройте свой доступ',35,(255,255,255,255))
        return im.convert('RGB')
    caption(im,t)
    return im.convert('RGB')

def main():
    a=argparse.ArgumentParser();a.add_argument('--preview',action='store_true');args=a.parse_args()
    sp=build_sprites();env=v.build_environments(sp); ui={k:screen(k) for k in ('map','booking','schedule','call')}
    if args.preview:
        os.makedirs('promo_ru_assets/preview',exist_ok=True)
        for t in [1.5,5.3,8.5,10.7,13.2,16,19.1,23.2,26,29.2,31.5,33,36.8]:
            p=f'promo_ru_assets/preview/{t:04.1f}.png';frame(t,env,sp,ui).save(p);print(p,flush=True)
        return
    ff=get_ffmpeg_exe(); n=math.ceil(DURATION*FPS)
    cmd=[ff,'-y','-v','error','-f','rawvideo','-vcodec','rawvideo','-s',f'{W}x{H}','-pix_fmt','rgb24','-r',str(FPS),'-i','-','-i',VOICE,'-map','0:v:0','-map','1:a:0','-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',OUT]
    p=subprocess.Popen(cmd,stdin=subprocess.PIPE)
    for i in range(n):
        p.stdin.write(frame(i/FPS,env,sp,ui).tobytes())
        if i%150==0: print(f'{i}/{n}',flush=True)
    p.stdin.close(); rc=p.wait()
    if rc: raise RuntimeError(f'ffmpeg failed {rc}')
    print('Saved',OUT)
if __name__=='__main__':main()
