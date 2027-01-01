let shrubData;
window.renderAt=function(seconds){
 t=30*sat(seconds/30);seed=45;const wide=Math.max(960,Math.min(1920,Math.round(innerWidth/16)*16));if(screenC.width!==wide){screenC.width=wide;screenC.height=wide*9/16}g.setTransform(wide/1600,0,0,wide/1600,0,0);g.imageSmoothingQuality='high';
 R(0,0,1600,900,ink);
 const end=D.graphics.find(e=>e.type==='end card').from;
 const show=view=>{cam=look(t,view);world();
  if(view===0){reveal();barrow()}
  if(view===1){edging();barrow()}
  if(view===2)planting();
  if(view===3)planting()};
 if(t<GUST[0])show(0);
 else if(t<GUST[1]){show(0);g.save();g.clip(gustShape(gustAt()));show(1);g.restore()}
 else if(t<CUT)show(1);
 else if(t<BLOOM[0])show(2);
 else if(t<BLOOM[1]){show(2);opened(()=>show(3))}
 else show(3);
 if(t<3.65)openingTitle();
 truck(end);
 if(t<GUST[0]||t>GUST[1])plates();else{plates();gust()}
 butterflyFlight();
 finish()
}
let playing=false,start=0,frame;
function toggle(){
 if(playing){cancelAnimationFrame(frame);playing=false;return}
 if(t>=29.98||!start&&!opt.has('t'))t=0;
 playing=true;start=performance.now()-t*1000;
 function tick(){renderAt((performance.now()-start)/1000);if(t<30)frame=requestAnimationFrame(tick);else playing=false}tick()
}
// a company with no usable logo gets its name in the film's own lettering, one word to a line
function nameMark(){const c=document.createElement('canvas'),q=c.getContext('2d'),W=D.name.split(/\s+/).slice(0,4);while(W.length>1&&/^(&|and|of|the)$/i.test(W.at(-1)))W.pop();c.width=600;c.height=W.length*120+20;q.textAlign='center';q.textBaseline='middle';W.forEach((w,i)=>{q.font='900 112px Garden';q.font='900 '+Math.min(112,112*560/q.measureText(w).width)+'px Garden';q.fillStyle=i%2?wine:ink;q.fillText(w,300,70+i*120)});return c}
// the website's player holds the pictures and lists already (film/player.js); opened by itself, the page fetches them
const held=async u=>{try{return parent!==window&&parent.filmPack?await parent.filmPack(u):null}catch{return null}},readJ=async u=>{const b=await held(u);return b?JSON.parse(await b.text()):(await fetch(u)).json()},srcOf=async u=>{const b=await held(u);return b?URL.createObjectURL(b):u};
window.filmReady=(async()=>{
 D=await readJ('client/client.json');if(D.views)retime(D.views);
 porchPlate=new Image();porchPlate.src=await srcOf('house.webp');
 flora=new Image();flora.src=await srcOf('folds.webp');
 if(D.logo){mark=new Image();mark.src=await srcOf('client/'+D.logo)}
 shrubData=await readJ('shrub.json');
 await Promise.all([porchPlate.decode(),flora.decode(),mark&&mark.decode(),document.fonts.load('900 64px Garden'),document.fonts.load('900 64px Round')]);
 if(!mark)mark=nameMark();
 // every picture, sign and badge is drawn once before the film starts, so nothing is made for the first time while it plays
 const first=[2.85,6,7.8,10,11.4,13.5,15,15.9,17.5,23,...D.graphics.filter(e=>e.type==='badge').flatMap(e=>[e.from+.3,e.from+.8,Math.min(e.from+1.7,e.to-.4)])];
 for(const [i,time] of first.entries()){renderAt(time);window.filmStep=(i+1)/first.length;await new Promise(done=>setTimeout(done))}
 renderAt(opt.has('t')?Number(opt.get('t')):opt.has('play')?0:2.8);
 screenC.onclick=toggle;window.onkeydown=e=>{if(e.code==='Space'){e.preventDefault();toggle()}};
 if(opt.has('play'))toggle()
})();
