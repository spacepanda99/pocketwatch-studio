"""Check the delivered movie after decoding every frame."""
import subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
outdir=Path("out/v4")
video=outdir/"preview.mp4"
raw=subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(video),'-vf','scale=320:180','-pix_fmt','rgb24','-f','rawvideo','-'])
frames=np.frombuffer(raw,dtype=np.uint8).reshape((-1,180,320,3))
assert len(frames)==720
assert np.max(frames[[0,-1]])<=3
print('Decoded frames',len(frames),'first and last black')
luma=frames.astype('float32').mean(axis=-1)
d=np.abs(np.diff(luma,axis=0)).mean(axis=(1,2))
print('Greatest changes in adjacent frames',[(round(float((i+1)/24),3),round(float(d[i]),2)) for i in np.argsort(-d)[:14]])
print('Peak motion before flash',round(float(d[5:671].max()),2))
assert d[671]>50, 'Missing shutter at 28'
assert d[678:696].mean()<1, 'Photograph did not freeze'
assert np.all(np.diff(luma[696:720].mean(axis=(1,2)))<0), 'Fade interrupted'
print('Flash, photo hold and fade checked')
print('Unexpected black or white pictures',np.where((luma[5:700].mean(axis=(1,2))<5)|(luma[5:700].mean(axis=(1,2))>250))[0]+5)
def sheet(name,indices):
    out=Image.new('RGB',(5*320,200*((len(indices)+4)//5)),'#102b36')
    draw=ImageDraw.Draw(out)
    for i,n in enumerate(indices):
        x,y=i%5*320,i//5*200
        out.paste(Image.fromarray(frames[n]),(x,y))
        draw.text((x+6,y+181),f'{n/24:.3f} s',fill='white')
    out.save(outdir/name,quality=95)
cuts=[174,234,294,351,420,492]
print('Changes across the six planned cuts',[(i/24,round(float(d[i-1]),2)) for i in cuts])
sheet('joins.jpg',[i+j for i in cuts for j in (-4,-1,0,1,4)])
sheet('opening.jpg',[*range(8,108,5)])
sheet('photo.jpg',[*range(632,672,4),*range(672,680),696,700,704,708,712,716,719])
sheet('work.jpg',list(range(120,528,8)))

# Each thumbnail represents one second. One row equals the entire ending.
ink, bg, gold = '#fff9e9', '#0b2530', '#ffca62'
def font(size):
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed-Bold.ttf',size)
page = Image.new('RGB',(2020,1272),bg)
pen = ImageDraw.Draw(page)
pen.text((30,22),'The Listing Photo',fill=ink,font=font(49))
pen.text((1990,56),'30 seconds    /    One frame per second',font=font(29),fill='#bfdbdc',anchor='rm')
pen.rounded_rectangle((17,1014,2003,1251),radius=14,fill='#26404a',outline=gold,width=3)
for s in range(30):
    x,y=30+(s%6)*328,112+(s//6)*229
    color=gold if s>=24 else ink
    page.paste(Image.fromarray(frames[s*24+(18 if s==28 else 12)]),(x,y))
    pen.text((x+1,y+185),str(s)+'s',fill=color,font=font(23))
    if s in [0,5,24]:
        pen.text((x+318,y+199),{0:'Opening',5:'Roof work',24:'Ending'}[s],
                 font=font(23),fill=color,anchor='rm')
page.save(outdir/'Timeline.jpg',quality=94)
