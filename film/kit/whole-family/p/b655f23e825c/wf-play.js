const held=async u=>{try{return parent!==window&&parent.filmPack?await parent.filmPack(u):null}catch{return null}},readJ=async u=>{const b=await held(u);return b?JSON.parse(await b.text()):(await fetch(u)).json()},srcOf=async u=>{const b=await held(u);return b?URL.createObjectURL(b):u}
// ------------------------------------------------------------ player
function drawScene(seconds,resolution){
 t=30*sat(seconds/30);seed=45;g.setTransform(resolution,0,0,resolution,0,0);g.imageSmoothingQuality='high';
 R(0,0,1600,900,ink);
 if(t<BULB[0])show(CUTS_AT.filter(c=>t>=c).length);
 else if(t<BULB[1])bulbWipe();
 else if(t<CLOTH[0])show(5);
 else if(t<CLOTH[1])clothWipe();
 else show(6);
 if(t<4.65)hangingWords();
 plates();finish()
}
window.renderAt=function(seconds){drawScene(seconds,1.2)};
let movingFrame;
function draftFrame(seconds){if(!movingFrame){movingFrame=document.createElement('canvas');movingFrame.width=960;movingFrame.height=540}
 let full=g;g=movingFrame.getContext('2d',{alpha:false});try{drawScene(seconds,.6)}finally{g=full}
 g.save();g.resetTransform();g.drawImage(movingFrame,0,0,screenC.width,screenC.height);g.restore()}
let playing=false,start=0,frame;
function toggle(){
 if(playing){cancelAnimationFrame(frame);playing=false;renderAt(t);return}
 if(t>=29.98||!start&&!opt.has('t'))t=0;
 playing=true;start=performance.now()-t*1000;let slow=0,last=performance.now();
 function tick(){let now=performance.now(),seconds=(now-start)/1000;if(now-last>65)slow++;last=now;
  if(slow>=2&&seconds<30)draftFrame(seconds);else renderAt(seconds);if(t<30)frame=requestAnimationFrame(tick);else playing=false}
 tick()
}
window.filmReady=(async()=>{
 D=await readJ('client/client.json');
 porchPlate=null;flora=new Image();flora.src='folds.webp';mark=new Image();mark.src=await srcOf('client/'+D.logo);
 await Promise.all([flora.decode(),mark.decode(),document.fonts.load('900 64px Garden'),document.fonts.load('900 64px Round')]);
 const first=[1,4,5.7,7,9,10,11.5,12.6,14,15.6,17.5,18.4,20,23];
 for(const [i,time] of first.entries()){renderAt(time);window.filmStep=(i+1)/first.length;await new Promise(r=>setTimeout(r,20))}
 renderAt(opt.has('t')?Number(opt.get('t')):opt.has('play')?0:18.5);
 screenC.onclick=toggle;window.onkeydown=e=>{if(e.code==='Space'){e.preventDefault();toggle()}};
 if(opt.has('play'))toggle()
})();
