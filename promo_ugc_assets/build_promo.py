"""BarberMap vertical promo: illustrated background + actual local app captures.
Audio: only promo_ru_assets/elevenlabs_voice.mp3. Product clips are screen
recordings of this repository's local web pages; booking is a demo page.
Dependencies: pillow, numpy, imageio-ffmpeg. Run from repository root.
"""
import math, os, subprocess, argparse
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
import numpy as np
from imageio_ffmpeg import get_ffmpeg_exe

W,H,FPS=1080,1920,30
DURATION=39.36
OUT='promo_barbermap_ugc_ru.mp4'
VOICE='promo_ru_assets/elevenlabs_voice.mp3'
ASSET='promo_ugc_assets'
FF=get_ffmpeg_exe()
NAVY=(12,25,44,255); WINE=(122,28,45,255); WHITE=(255,255,255,255); MUTED=(208,215,225,255)
FONTS={}
def f(size,heavy=True):
    key=(int(size),heavy)
    if key not in FONTS:FONTS[key]=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf' if heavy else '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',int(size))
    return FONTS[key]
def text(d,xy,s,size,color=WHITE,bold=True,anchor=None): d.text(xy,s,font=f(size,bold),fill=color,anchor=anchor)
def rr(d,box,r,fill,outline=None,width=1):d.rounded_rectangle(tuple(map(int,box)),radius=r,fill=fill,outline=outline,width=width)
def textfit(d,xy,s,size,maxwidth,color=WHITE,bold=True):
    while d.textlength(s,font=f(size,bold))>maxwidth and size>12: size-=1
    text(d,xy,s,size,color,bold)
def cover(im,size):
    w,h=size; scale=max(w/im.width,h/im.height); im=im.resize((int(im.width*scale)+1,int(im.height*scale)+1),Image.Resampling.LANCZOS)
    x=(im.width-w)//2;y=(im.height-h)//2
    return im.crop((x,y,x+w,y+h))
def load_clip(name):
    p=subprocess.run([FF,'-v','error','-i',f'{ASSET}/screen_{name}.mp4','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE,check=True)
    n=430*850*3;return [Image.frombytes('RGB',(430,850),p.stdout[i:i+n]).convert('RGBA') for i in range(0,len(p.stdout),n) if len(p.stdout[i:i+n])==n]
def background():
    source=cover(Image.open(f'{ASSET}/barber_scene.png').convert('RGB'),(1120,1992))
    source=ImageEnhance.Color(source).enhance(.75)
    ov=Image.new('RGBA',source.size,(9,24,44,65));source=Image.alpha_composite(source.convert('RGBA'),ov)
    # Vertical grading reserves top/bottom safe areas for text.
    grad=np.zeros((1992,1120,4),dtype=np.uint8);grad[:,:,:3]=(5,13,27)
    for y in range(1992): grad[y,:,3]=int(max(0,170*(1-y/480)) + max(0,215*((y-1270)/722)))
    source.alpha_composite(Image.fromarray(grad,'RGBA'))
    return source

def ctext(d,y,s,size,color=WHITE):d.text((W//2,y),s,font=f(size),fill=color,anchor='mt')
def logo(d,x,y,scale=1):
    s=int(57*scale);rr(d,(x,y,x+s,y+s),13,(122,28,45,255));text(d,(x+s/2,y+s/2),'✂',int(30*scale),WHITE,anchor='mm')
    text(d,(x+s+15,y+4),'Barber',int(39*scale));text(d,(x+s+15+d.textlength('Barber',font=f(int(39*scale))),y+4),'Map',int(39*scale),(237,136,153,255))
def caption(im,t):
    seg=[(0,1.65,'Каждый день'),(1.65,4.36,'клиенты ищут стрижку'),(4.36,6.8,'Не могут дозвониться'),(6.8,9.64,'и уходят к конкурентам'),(9.64,12.2,'Кресло простаивает'),(12.2,15.22,'путаются записи'),(15.22,17.76,'Пора навести порядок'),(17.76,20.45,'BarberMap объединяет'),(20.45,22.3,'более 1000 барбершопов'),(22.3,24.68,'и кабинет управления'),(24.68,26.6,'Клиенты находят тебя'),(26.6,28.5,'и записываются онлайн'),(28.5,30.35,'Чёткое расписание'),(30.35,32.1,'Личный QR-код'),(32.1,34.36,'Расчёт процента за смену')]
    for a,b,s in seg:
        if a<=t<b:
            d=ImageDraw.Draw(im,'RGBA'); size=56
            while d.textlength(s,font=f(size))>930:size-=1
            bbox=d.textbbox((0,0),s,font=f(size));wd=bbox[2]-bbox[0]
            x=(W-wd)//2; y=1570;rr(d,(x-28,y-15,x+wd+28,y+85),18,(9,19,34,225))
            text(d,(x,y),s,size)
            break

def product_phone(im,screen,x,y,h,tag=None):
    w=int(h*430/850);x=int(x);y=int(y);w=int(w);h=int(h)
    sh=Image.new('RGBA',(w+80,h+80),(0,0,0,0));sd=ImageDraw.Draw(sh);rr(sd,(18,24,w+62,h+70),44,(0,0,0,145));sh=sh.filter(ImageFilter.GaussianBlur(20));im.alpha_composite(sh,(x-40,y-30))
    d=ImageDraw.Draw(im,'RGBA');rr(d,(x-10,y-10,x+w+10,y+h+10),39,(17,21,31,255),outline=(148,150,160,255),width=2)
    screen=screen.resize((w,h),Image.Resampling.LANCZOS)
    mask=Image.new('L',(w,h),0);ImageDraw.Draw(mask).rounded_rectangle((0,0,w,h),radius=30,fill=255)
    im.paste(screen,(x,y),mask)
    d=ImageDraw.Draw(im,'RGBA');rr(d,(x+w//2-38,y+7,x+w//2+38,y+17),5,(20,22,30,255))
    if tag:
        rr(d,(x+12,y+27,x+142,y+62),10,(12,25,44,230));text(d,(x+23,y+32),tag,18)

def timed_screen(clips,t):
    if 17.75<=t<20.5:
        c=clips['roles'];i=int((t-17.75)*4);return c[min(i,len(c)-1)],None
    if 20.5<=t<25.7:
        c=clips['map'];i=int((t-20.5)*5);return c[min(i,len(c)-1)],None
    if 25.7<=t<28.5:
        c=clips['booking'];i=int((t-25.7)*6);return c[min(i,len(c)-1)],'ДЕМО'
    if 28.5<=t<34.36:
        return clips['roles'][2],None
    return None,None

def frame(t,bg,clips):
    dx=int(18+10*math.sin(t*.17));dy=int(30+14*math.sin(t*.13));im=bg.crop((dx,dy,dx+W,dy+H)).copy();d=ImageDraw.Draw(im,'RGBA')
    logo(d,65,75,.85)
    if t<4.36:
        text(d,(70,225),'КЛИЕНТ ИЩЕТ',47,(235,219,224,255));text(d,(70,287),'ГДЕ ПОСТРИЧЬСЯ',61)
        rr(d,(70,386,215,393),3,WINE)
    elif t<9.64:
        text(d,(70,220),'НЕ ДОЗВОНИЛСЯ?',51)
        rr(d,(65,315,570,385),17,(122,28,45,240));text(d,(89,328),'УШЁЛ К КОНКУРЕНТУ',30)
    elif t<15.22:
        text(d,(70,220),'А У ТЕБЯ В САЛОНЕ',43,(235,219,224,255));text(d,(70,285),'ПУСТОЕ КРЕСЛО',56)
        rr(d,(65,385,506,451),16,(122,28,45,240));text(d,(87,397),'И ПУТАНИЦА В ЗАПИСЯХ',25)
    elif t<17.75:
        text(d,(70,230),'ПОРА НАВЕСТИ',51);text(d,(70,298),'ПОРЯДОК',70,(239,175,185,255))
    elif t<34.36:
        label=('ДЛЯ МАСТЕРА И САЛОНА' if t<20.5 else 'КЛИЕНТЫ НАХОДЯТ ВАС' if t<25.7 else 'ОНЛАЙН-ЗАПИСЬ' if t<28.5 else 'ВСЁ ДЛЯ РАБОТЫ')
        textfit(d,(68,245),label,38,940)
        screen,tag=timed_screen(clips,t)
        progress=min(1,(t-17.75)/.4) if t<18.15 else 1
        y=435+int((1-progress)*40)
        product_phone(im,screen,602,y,930,tag)
        d=ImageDraw.Draw(im,'RGBA')
        if 28.5<=t<34.36:
            labels=['РАСПИСАНИЕ','ЛИЧНЫЙ QR-КОД','РАСЧЁТ ПРОЦЕНТА']
            i=0 if t<30.35 else 1 if t<32.1 else 2
            rr(d,(65,1255,560,1340),19,(122,28,45,240));textfit(d,(88,1277),labels[i],31,445)
    else:
        # Clear call to action; no invented domain or live contact details.
        wash=Image.new('RGBA',(W,H),(8,18,34,210));im=Image.alpha_composite(im,wash);d=ImageDraw.Draw(im,'RGBA')
        logo(d,290,510,1.35)
        ctext(d,700,'КЛИЕНТЫ НАХОДЯТ ВАС',45)
        ctext(d,766,'ЗАПИСИ — В ПОРЯДКЕ',45,(236,167,180,255))
        rr(d,(145,1010,935,1135),27,(122,28,45,255));ctext(d,1040,'ОТКРЫТЬ BARBERMAP',40)
        ctext(d,1220,'Напишите @tu1anow',35,MUTED)
        return im.convert('RGB')
    caption(im,t)
    return im.convert('RGB')

def main():
    p=argparse.ArgumentParser();p.add_argument('--preview',action='store_true');args=p.parse_args()
    bg=background();clips={k:load_clip(k) for k in ('roles','map','booking')}
    if args.preview:
        os.makedirs(f'{ASSET}/preview',exist_ok=True)
        for t in [1.1,5.8,10.5,16.3,19,21.7,24.9,27.1,29.2,31.5,33.2,36.8]:
            frame(t,bg,clips).save(f'{ASSET}/preview/{t:04.1f}.jpg',quality=90);print(t,flush=True)
        return
    cmd=[FF,'-y','-v','error','-f','rawvideo','-vcodec','rawvideo','-s',f'{W}x{H}','-pix_fmt','rgb24','-r',str(FPS),'-i','-','-i',VOICE,'-map','0:v:0','-map','1:a:0','-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',OUT]
    proc=subprocess.Popen(cmd,stdin=subprocess.PIPE);n=math.ceil(DURATION*FPS)
    for i in range(n):
        proc.stdin.write(frame(i/FPS,bg,clips).tobytes())
        if i%150==0:print(i,'/',n,flush=True)
    proc.stdin.close();rc=proc.wait()
    if rc:raise RuntimeError(f'ffmpeg error {rc}')
    print('saved',OUT)
if __name__=='__main__':main()
