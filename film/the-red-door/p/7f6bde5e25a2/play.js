let shrubData;
window.renderAt=function(seconds){
 t=30*sat(seconds/30);seed=45;const wide=Math.max(960,Math.min(1920,Math.round(innerWidth/16)*16));if(screenC.width!==wide){screenC.width=wide;screenC.height=wide*9/16}g.setTransform(wide/1600,0,0,wide/1600,0,0);g.imageSmoothingQuality='high';
 R(0,0,1600,900,ink);
 const end=D.graphics.find(e=>e.type==='end card').from;
 cam=look(t);
 world();
 if(t<13)reveal();
 if(t>3&&t<13.2)raking();
 planting();
 barrow();
 if(t<3.65)openingTitle();
 truck(end);
 butterflyFlight();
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
 D=await (await fetch('client/'+(opt.get('lang')==='es'?'es':'client')+'.json')).json();
 porchPlate=new Image();porchPlate.src='house.webp';
 flora=new Image();flora.src='folds.webp';
 mark=new Image();mark.src='client/'+D.logo;
 shrubData=await (await fetch('shrub.json')).json();
 await Promise.all([porchPlate.decode(),flora.decode(),mark.decode(),document.fonts.load('900 64px Garden'),document.fonts.load('900 64px Round')]);
 const first=[2.85,6,7.8,9.8,11.4,13.5,15,17,18.6,23];
 for(const [i,time] of first.entries()){renderAt(time);window.filmStep=(i+1)/first.length;await new Promise(done=>setTimeout(done))}
 renderAt(opt.has('t')?Number(opt.get('t')):opt.has('play')?0:2.8);
 screenC.onclick=toggle;window.onkeydown=e=>{if(e.code==='Space'){e.preventDefault();toggle()}};
 if(opt.has('play'))toggle()
})();
