"""Check the delivered movie after decoding every frame."""
import subprocess, numpy as np
from PIL import Image, ImageDraw
from pathlib import Path
outdir=Path("out")
video=outdir/"preview.mp4"
raw=subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(video),'-vf','scale=320:180','-pix_fmt','rgb24','-f','rawvideo','-'])
frames=np.frombuffer(raw,dtype=np.uint8).reshape((-1,180,320,3))
assert len(frames)==720
assert np.max(frames[[0,-1]])<=3
print('Decoded frames',len(frames),'first and last black')
luma=frames.astype('float32').mean(axis=-1)
d=np.abs(np.diff(luma,axis=0)).mean(axis=(1,2))
print('Greatest changes in adjacent frames',[(round(float((i+1)/24),3),round(float(d[i]),2)) for i in np.argsort(-d)[:14]])
print('Identical pairs in the body',np.where(d[5:700]==0)[0]+5)
print('Unexpected black or white pictures',np.where((luma[5:700].mean(axis=(1,2))<5)|(luma[5:700].mean(axis=(1,2))>250))[0]+5)
def sheet(name,indices):
    out=Image.new('RGB',(5*320,200*((len(indices)+4)//5)),'#102b36')
    draw=ImageDraw.Draw(out)
    for i,n in enumerate(indices):
        x,y=i%5*320,i//5*200
        out.paste(Image.fromarray(frames[n]),(x,y))
        draw.text((x+6,y+181),f'{n/24:.3f} s',fill='white')
    out.save(outdir/name,quality=95)
sheet('every-second.jpg',list(range(12,720,24)))
sheet('joins.jpg',[*range(73,122,3),*range(359,423,5),*range(475,551,4)])
sheet('ladder.jpg',[*range(118,172,4),*range(176,284,6),*range(284,335,4)])
