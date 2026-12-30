window.renderAt=function(seconds){
 t=30*sat(seconds/30);seed=45;const wide=Math.max(960,Math.min(1920,Math.round(innerWidth/16)*16));if(screenC.width!==wide){screenC.width=wide;screenC.height=wide*9/16}g.setTransform(wide/1600,0,0,wide/1600,0,0);g.imageSmoothingQuality='high';
 R(0,0,1600,900,ink);
 let end=D.graphics.find(e=>e.type==='end card').from;
 if(t<5.6)shotYard();
 else if(t<11.34)mowing();
 else if(t<13.49)edging();
 else if(t<15.9)blowing();
 else if(t<18.1)neatShot();
 else if(t<18.66)iris();
 else {lakeShot();truckR(end)}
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
 await Promise.all([porchPlate.decode(),flora.decode(),mark.decode(),document.fonts.load('900 64px Garden'),document.fonts.load('900 64px Round')]);
 for(let time of [1,6,10,12,14,17,19,23]){renderAt(time);await new Promise(r=>setTimeout(r,20))}
 renderAt(opt.has('t')?Number(opt.get('t')):opt.has('play')?0:1.0);
 screenC.onclick=toggle;window.onkeydown=e=>{if(e.code==='Space'){e.preventDefault();toggle()}};
 if(opt.has('play'))toggle()
})();
