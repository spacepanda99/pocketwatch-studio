'use strict';
async function asset(path) {
  // The studio player can supply a same-origin pack. Otherwise use local assets.
  let host;
  try { if (parent !== window && typeof parent.filmPack === 'function') host=parent; }
  catch (e) { if (e.name !== 'SecurityError') throw e; }
  if (host) {
    const packed = await host.filmPack(path);
    if (packed) return packed;
  }
  const response = await fetch(path);
  if (!response.ok) throw new Error('Could not load '+path);
  return response.blob();
}
async function picture(path) {
  const img = new Image(), url = URL.createObjectURL(await asset(path));
  try { img.src = url; await img.decode(); return img; }
  finally { URL.revokeObjectURL(url); }
}
async function json(path) {return JSON.parse(await (await asset(path)).text())}
function fitPreview(){
  const w=Math.max(320,Math.min(1280,Math.ceil(Math.min(innerWidth/16,innerHeight/9))*16));
  screenC.width=w;
  screenC.height=w*9/16;
}
window.filmReady = (async () => {
  const [client, atlas, oak] = await Promise.all([
    json('client/client.json'),picture('folds.webp'),json('oak.json'),
    document.fonts.load('900 64px Garden'),document.fonts.load('900 64px Round')
  ]);
  D=client; flora=atlas;
  D.graphics??=[];
  const hook=D.lines[0];
  if(!D.wordStarts)D.wordStarts=hook.text.split(' ').map((_,i,words)=>mix(hook.from,hook.to,i/words.length));
  mark=await picture('client/'+(D.logo||'logo.png'));
  oakBuild(oak);
  const preview=opt.has('play');
  if(preview){
    fitPreview();
    screenC.style.visibility="hidden";
    // Warm the paper layers ahead of the playback clock. Yield between views.
    for(const draw of window.warm()){
      draw();
      await new Promise(done=>setTimeout(done,0))
    }
  }
  // In the site player the frame is sized for the device (dpr is in the address): draw at that size.
  // Drawing 1920 wide on every screen is too slow to play smoothly.
  const fitFrame=()=>{
    const w=Math.max(480,Math.min(1920,Math.ceil(Math.min(innerWidth/16,innerHeight/9))*16));
    if(innerWidth&&innerHeight&&w!==screenC.width){screenC.width=w;screenC.height=w*9/16}
  };
  if(opt.has('dpr'))fitFrame();
  renderAt(Number(opt.get('t'))||0);
  screenC.style.visibility="visible";
  addEventListener('resize',()=>{if(preview)fitPreview();else if(opt.has('dpr'))fitFrame();renderAt(T)});
  if(preview){
    let start;
    function loop(now){
      start??=now;
      const s=(now-start)/1000;
      renderAt(s);
      if(s<window.duration)requestAnimationFrame(loop)
    }
    requestAnimationFrame(loop)
  }
})();
