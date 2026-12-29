from playwright.sync_api import sync_playwright
from pathlib import Path
import http.server,threading,sys,base64,os,io
from PIL import Image, ImageDraw,ImageFont
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a): pass
out=Path("out/v4")
out.mkdir(parents=True,exist_ok=True)
def capture():
 srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet)
 threading.Thread(target=srv.serve_forever,daemon=True).start()
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--disable-dev-shm-usage','--disable-gpu','--disable-accelerated-2d-canvas'])
  p=b.new_page()
  p.on('pageerror',lambda e:print('ERROR',e))
  p.goto('http://127.0.0.1:%d/web/'%srv.server_port)
  p.evaluate('window.filmReady')
  def snap(s,w=960,fmt="image/jpeg"):
   v=p.evaluate('''([s,w,fmt])=>{if(c.width!==w){c.width=w;c.height=w*9/16}renderAt(s);return c.toDataURL(fmt,.97).split(",")[1]}''',[s,w,fmt])
   return base64.b64decode(v)
  if 'play' in sys.argv:
   p.set_viewport_size({'width':820,'height':480})
   p.goto('http://127.0.0.1:%d/web/?play'%srv.server_port)
   p.evaluate('window.filmReady')
   p.wait_for_function('T>0.7')
   print('Live preview started',p.evaluate('[T,c.width,c.height,getComputedStyle(c).visibility]'),flush=True)
   p.set_viewport_size({'width':414,'height':780})
   p.wait_for_function('c.width<460')
   print('Resize',p.evaluate('[T,c.width,c.height]'),flush=True)
   p.wait_for_function('T>=30',timeout=42000)
   print('Preview played to black',p.evaluate('[T,g.getImageData(140,70,1,1).data[0]]'))
  elif 'film' in sys.argv:
   import subprocess
   inputs='ffmpeg -loglevel error -y -threads 1 -framerate 24 -f image2pipe -vcodec mjpeg -i -'.split()
   encoder='-pix_fmt yuv420p -c:v libx264 -threads 1 -preset veryfast -movflags +faststart -crf'.split()
   outputs=encoder+['17','out/v4/preview.mp4','-vf','scale=1280:720:flags=lanczos']+encoder+['20','out/v4/The-Listing-Photo.mp4']
   vid=subprocess.Popen(inputs+outputs,stdin=subprocess.PIPE)
   for i in range(720):
    vid.stdin.write(snap(i/24,1920))
    if i%48==0:print(i,flush=True)
   vid.stdin.close()
   assert vid.wait()==0
  elif 'check' in sys.argv:
   print(p.evaluate(Path("check-motion.js").read_text()),flush=True)
   import random
   times=[.52,1.48,2.39,3.92,4.5,5,6.3,8.51,9.63,10.95,13.21,14.24,15.91,16.72,17.8,18.12,18.78,19.66,19.98,20.61,21.32,22.47,24.49,25.04,25.25,25.53,26.15,26.7,26.78,27.21,27.8,28,28.42,28.5,28.62,28.95,29.5]
   frames={s:snap(s,fmt="image/png") for s in times}
   random.Random(38).shuffle(times)
   mismatches=[]
   for s in times:
    after=snap(s,fmt="image/png")
    if after!=frames[s]:
     a=Image.open(io.BytesIO(frames[s]));b1=Image.open(io.BytesIO(after))
     from PIL import ImageChops
     diff=ImageChops.difference(a,b1).convert("RGB")
     print('Delta',s,diff.getbbox(),diff.getextrema(),flush=True)
     diff.save(out/f'delta-{s}.png')
     mismatches.append(s)
   assert not mismatches, mismatches
   print('All shuffled seeks matched')
   assert snap(28.25)==snap(28.75)==snap(29)!=snap(29.375)
   assert snap(-1)==snap(0)==snap(30)==snap(31)
   hook,truck=snap(1.5),snap(24.94)
   p.evaluate('''()=>{D.lines[0].from+=.5;D.lines[0].to+=.5;D.graphics[0].from+=.5}''')
   assert snap(1.5)!=hook and snap(24.94)!=truck
   print('Retiming passed')
   p.evaluate('''async()=>{D.name="Sample Residential Roofing and Exterior Renovations";D.phone="000-000-0000";D.website="LongSampleCompanyName.example";mark=new Image();mark.src="data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="450" height="68"><rect fill="teal" width="450" height="68"/></svg>');await mark.decode();tiles.delete("truck")}''')
   (out/'swap-test.jpg').write_bytes(snap(27.5))
   print('Long name and wide logo rendered')
   print('Peak cached canvas MiB',p.evaluate('Array.from(tiles.values()).reduce((s,q)=>s+q.width*q.height*4,0)/2**20'))
  else:
   times=list(map(float,sys.argv[1:]))
   n=4 if len(times)>12 else 2
   w=400 if n==4 else 720
   h=w*9//16
   sheet=Image.new('RGB',(n*w,(h+26)*((len(times)+n-1)//n)),'#112f3a')
   d=ImageDraw.Draw(sheet)
   for i,s in enumerate(times):
    im=Image.open(io.BytesIO(snap(s,1600 if len(times)==16 else 960)))
    if s==2.39 and len(times)==16:im.save(out/'poster.jpg',quality=96)
    x,y=i%n*w,i//n*(h+26)
    sheet.paste(im.resize((w,h),Image.Resampling.LANCZOS),(x,y))
    d.text((x+12,y+h+4),f'{s:05.2f} s',font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',14),fill='#fff4cd')
   sheet.save(out/('contact-sheet.jpg' if len(times)==16 else 'proof.jpg'),quality=94)
  b.close()
 srv.shutdown()
if __name__=='__main__':capture()
