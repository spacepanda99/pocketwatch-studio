"""Make an offline review copy without changing the studio player's entry point."""
import base64
import json
import mimetypes
from pathlib import Path
import re
import sys
web=Path('web')
out=Path("out/v4")
out.mkdir(parents=True,exist_ok=True)
target=out/'The-Listing-Photo.html'
def data(name):
    path=web/name
    mime=mimetypes.guess_type(name)[0] or 'application/octet-stream'
    return 'data:'+mime+';base64,'+base64.b64encode(path.read_bytes()).decode('ascii')
page=(web/'index.html').read_text()
page=re.sub(r'url\((fonts/[^)]+)\)',lambda m:'url('+data(m[1])+')',page)
assets=['client/client.json','client/'+json.loads((web/'client/client.json').read_text())['logo'],'folds.webp','oak.json']
def script(match):
    code=(web/match[1]).read_text()
    if match[1]=='load.js':
        code='const packedFiles='+json.dumps({path:data(path) for path in assets})+';\n'+code
        code=code.replace('fetch(path)','fetch(packedFiles[path])').replace("const preview=opt.has('play');","const preview=false;")
    return '<script>'+code+'</script>'
page=re.sub(r'<script src="([^"]+\.js)"></script>',script,page)
page=page.replace('<canvas id=', '''<style>
body{background:#071d26;grid-template-rows:1fr 62px;font:14px system-ui;color:#fff6d8}
canvas{width:min(100vw,calc((100dvh - 62px)*16/9));height:auto;aspect-ratio:16/9}
nav{width:min(960px,94vw);display:flex;align-items:center;gap:1em}button{background:#ffcc62;color:#102f3b;border:none;padding:10px;width:76px;border-radius:6px;font:bold 14px system-ui;cursor:pointer}input{flex:1;min-width:0;accent-color:#ffcc62}output{min-width:85px;font-variant-numeric:tabular-nums}canvas{cursor:pointer}
</style><canvas id=''')
page+="""
<nav aria-label="Film controls"><button disabled id="run">Loading</button><input id="seek" type="range" min="0" max="720" value="0" step="1" aria-label="Frame" disabled><output id="tc">0.00 / 30 s</output></nav>
<script>
window.filmReady.then(async()=>{
 const btn=document.getElementById('run'),seek=document.getElementById('seek'),tc=document.getElementById('tc');
 let running=false,request=0,start=0,n=0,cover=true;
 fitPreview();renderAt(2.39);
 for(let draw of window.warm()){draw();renderAt(2.39);await new Promise(r=>setTimeout(r,0))}
 function show(value){
   cover=false;n=Math.min(720,Math.max(0,value));
   seek.value=n;tc.value=(n/24).toFixed(2)+' / 30 s';renderAt(n/24);
 }
 function stop(){running=false;cancelAnimationFrame(request);btn.textContent=n>=720?'Replay':'Play'}
 function tick(time){
   show(Math.max(n,Math.floor((time-start)*.024)));
   if(n===720)return stop();
   request=requestAnimationFrame(tick)
 }
 function toggle(){
  if(running)return stop();
  if(n===720||cover)show(0);
  start=performance.now()-n/.024;running=true;btn.textContent='Pause';request=requestAnimationFrame(tick)
 }
 btn.disabled=seek.disabled=false;stop();
 btn.onclick=screenC.onclick=toggle;
 seek.oninput=()=>{show(Number(seek.value));stop()};
 addEventListener('keydown',e=>{
   if(e.code==='Space'){e.preventDefault();toggle()}
   if(['ArrowLeft','ArrowRight'].includes(e.code)){
    e.preventDefault();show(n+(e.code==='ArrowRight'?1:-1));stop()
   }
 });
 addEventListener('resize',()=>{fitPreview();renderAt(cover?2.39:n/24)})
});
</script>"""
target.write_text(page)
print(target,target.stat().st_size)
if '--check' in sys.argv:
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--disable-gpu','--disable-dev-shm-usage'])
        tab=browser.new_page(viewport={'width':960,'height':610})
        errors=[]
        tab.on('pageerror',lambda e: (print(e,flush=True),errors.append(str(e))))
        tab.context.set_offline(True)
        tab.set_content(target.read_text())
        tab.wait_for_function('!document.getElementById("run").disabled')
        tab.click('#run')
        tab.wait_for_function('T>0.5 && document.getElementById("run").textContent==="Pause"')
        tab.keyboard.press('Space')
        for frame in (201,318,455,690):
            tab.evaluate('n=>{const slider=document.getElementById("seek");slider.value=n;slider.oninput()}',frame)
            assert tab.evaluate('T')==frame/24
        assert tab.evaluate('T')==28.75
        tab.keyboard.press('ArrowRight')
        assert tab.evaluate('T')==691/24
        tab.set_viewport_size({'width':398,'height':710})
        tab.wait_for_function('c.width<=420')
        assert tab.evaluate('T')==691/24
        tab.screenshot(path=str(out/'viewer-check.png'))
        assert not errors,errors
        print('Offline playback, pause, seeking, stepping and resize passed')
        browser.close()
