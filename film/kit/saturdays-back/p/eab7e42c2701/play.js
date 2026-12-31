const held=async u=>{try{return parent!==window&&parent.filmPack?await parent.filmPack(u):null}catch{return null}},readJ=async u=>{const b=await held(u);return b?JSON.parse(await b.text()):(await fetch(u)).json()},srcOf=async u=>{const b=await held(u);return b?URL.createObjectURL(b):u}
window.renderAt=function(seconds){
 t=30*sat(seconds/30);seed=45;const wide=Math.max(960,Math.min(1920,Math.round(innerWidth/16)*16));if(screenC.width!==wide){screenC.width=wide;screenC.height=wide*9/16}g.setTransform(wide/1600,0,0,wide/1600,0,0);g.imageSmoothingQuality='high';
 R(0,0,1600,900,ink);
 if(t<FENCE[0])show(CUTS_AT.filter(c=>t>=c).length);
 else if(t<FENCE[1])fenceWipe();
 else if(t<CLOUD[0])show(5);
 else if(t<CLOUD[1])cloudWipe();
 else show(6);
 if(t<4.75)openingWords();
 road();
 truckR(D.graphics.find(e=>e.type==='end card').from);
 plates();
 finish()
}
let playing=false,start=0,frame;
function toggle(){
 if(playing){cancelAnimationFrame(frame);playing=false;return}
 if(t>=29.98||!start&&!opt.has('t'))t=0;
 playing=true;start=performance.now()-t*1000;
 function tick(){renderAt((performance.now()-start)/1000);if(t<30)frame=requestAnimationFrame(tick);else playing=false}tick()
}
window.filmReady=(async()=>{
 D=await readJ('client/client.json');
 porchPlate=new Image();porchPlate.src='house.webp';
 flora=new Image();flora.src='folds.webp';
 mark=new Image();mark.src=await srcOf('client/'+D.logo);
 await Promise.all([porchPlate.decode(),flora.decode(),mark.decode(),document.fonts.load('900 64px Garden'),document.fonts.load('900 64px Round')]);
 const first=[1,4.2,5.8,7,10,12.4,14.3,15.7,16.6,17.6,19,23];
 for(const [i,time] of first.entries()){renderAt(time);window.filmStep=(i+1)/first.length;await new Promise(r=>setTimeout(r,20))}
 renderAt(opt.has('t')?Number(opt.get('t')):opt.has('play')?0:1.0);
 screenC.onclick=toggle;window.onkeydown=e=>{if(e.code==='Space'){e.preventDefault();toggle()}};
 if(opt.has('play'))toggle()
})();
