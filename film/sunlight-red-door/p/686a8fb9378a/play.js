let shrubData;
window.renderAt=function(seconds){
 t=30*sat(seconds/30);seed=45;const wide=Math.max(960,Math.min(1920,Math.round(innerWidth/16)*16));if(screenC.width!==wide){screenC.width=wide;screenC.height=wide*9/16}g.setTransform(wide/1600,0,0,wide/1600,0,0);g.imageSmoothingQuality='high';
 R(0,0,1600,900,ink);
 let end=D.graphics.find(e=>e.type==='end card').from;
 if(t<9.66)reveal();
 else if(t<16.58)work();
 else truck(end);
 signs();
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
 D=await (await fetch('client/client.json')).json();
 porchPlate=new Image();porchPlate.src='house.webp';
 flora=new Image();flora.src='folds.webp';
 if(D.logo){mark=new Image();mark.src='client/'+D.logo}
 shrubData=await (await fetch('shrub.json')).json();
 await Promise.all([porchPlate.decode(),flora.decode(),mark&&mark.decode(),document.fonts.load('900 64px Garden'),document.fonts.load('900 64px Round')]);
 if(!mark)mark=nameMark();
 // draw every picture and sign once before the film starts, so nothing is made for the first time while it plays
 for(let time of [1,6,10,13,17,23,...D.graphics.filter(e=>e.type!=='end card').map(e=>Math.min(e.from+1.6,e.to-.4))])renderAt(time);
 renderAt(opt.has('t')?Number(opt.get('t')):opt.has('play')?0:2.8);
 screenC.onclick=toggle;window.onkeydown=e=>{if(e.code==='Space'){e.preventDefault();toggle()}};
 if(opt.has('play'))toggle()
})();
