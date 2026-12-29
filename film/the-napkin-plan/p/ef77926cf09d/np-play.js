// np-play.js: the shots, the camera and the player. One renderer: the kitchen with the yard in its window; every shot is a camera on it.
const TL0=4.45,TL1=7.35,PIN=8.45,TAKE=10.55,TRUCK_IN=11.0;
const MS=.93,KS=.97;
let END=20.52;
// ------------------------------------------------------------ camera keys in kitchen space (log-scale zoom)
function camLerp(a,b,k){return [mix(a[0],b[0],k),mix(a[1],b[1],k),Math.exp(mix(Math.log(a[2]),Math.log(b[2]),k))]}
// yard point -> kitchen point
const Y2K=(x,y,z)=>[GLASS.x+.4*x,GLASS.y+.4*y,z*2.5];
const POV=[1080,370,2.5];
function clampYard(x,y,z){let hw=800/z+1,hh=450/z+1;return [Math.max(hw,Math.min(1600-hw,x)),Math.max(hh,Math.min(900-hh,y)),z]}
function camAt(time){
 const keys=[
  [0,[296,476,3.0]],[3.45,[300,477,3.1]],[4.45,[800,450,1.0]],[7.35,[786,454,1.02]],[8.62,[786,454,1.02]],[9.05,[330,474,2.6]],[9.45,[332,474,2.66]],
  [9.95,[700,384,1.2]],[10.95,[640,410,1.2]],[11.9,POV],[12.85,POV]];
 if(time>=12.85)return null;
 for(let i=0;i<keys.length-1;i++){let [t0,a]=keys[i],[t1,b]=keys[i+1];if(time<=t1)return camLerp(a,b,ease(t0,t1,time))}
}
// the close-up of each job: a slow move along the work, in yard space
function workCam(time){
 if(time<W.path1){let u=ease(W.path0,W.path1-.05,time),[x,y]=pathPt(mix(.9,.08,u));return Y2K(...clampYard(x+40,y-30,2.15))}
 if(time<W.pat1){let u=ease(W.pat0,W.pat1,time);return Y2K(...clampYard(mix(400,440,u),mix(690,706,u),mix(2.05,2.15,u)))}
 if(time<W.bed1){let u=ease(W.bed0,W.bed1,time);return Y2K(...clampYard(mix(250,420,u),505,2.3))}
 // the swing, then straight back out through the window to the kitchen
 let sw=Y2K(...clampYard(SW.x,560,1.92)),back=[900,420,1.3];
 return camLerp(sw,back,ease(W.sw1-.1,17.85,time))
}
function povCam(time){
 let down=[1080,700,2.5],k=ease(18.2,18.6,time),c=camLerp(down,POV,k);
 c=camLerp(c,Y2K(...clampYard(1010,560,1.14)),ease(19.35,20.15,time));
 // end card: straight to the whole truck parked at the curb
 let truck=Y2K(TRK.x+TRK.s*812,TRKY+TRK.s*452,.93/TRK.s);
 return camLerp(c,truck,ease(END-.45,END+.75,time))
}
// ------------------------------------------------------------ the yard, as built at this moment
function yardView(time,hi){
 let s=season(time),s0=Math.floor(s)%4,s1=(s0+1)%4,f=s-Math.floor(s);
 if(time>TL0&&time<TL1){yFarLayer(s0,false);if(f>0)alpha(f,()=>yFarLayer(s1,false))}
 else yFarLayer(0,hi);
 // the truck at the curb behind the fence
 let dx=truckArrive(time);
 if(dx!==null)at(TRK.x+dx,TRKY,()=>truckBody(time,END),0,TRK.s);
 let snow=time>TL0&&time<TL1?Math.max(0,1-Math.abs(s%4-2)*1.6):0;
 yFence(ease(12.0,12.3,time),snow);
 // lawn: bare and weedy, tidied around each job
 let lres=hi?2.2:.55;
 if(time>TL0&&time<TL1){layer('lawnB'+s0,0,FENCE_BASE,1600,450,()=>{g.translate(0,-FENCE_BASE);lawnBare(s0)},.55);if(f>0)alpha(f,()=>layer('lawnB'+s1,0,FENCE_BASE,1600,450,()=>{g.translate(0,-FENCE_BASE);lawnBare(s1)},.55))}
 else layer('lawnB0'+(hi?'h':''),0,FENCE_BASE,1600,450,()=>{g.translate(0,-FENCE_BASE);lawnBare(0)},lres);
 let tp=tidyPath(time);
 if(tp){g.save();g.clip(tp);layer('lawnN'+(hi?'h':''),0,FENCE_BASE,1600,450,()=>{g.translate(0,-FENCE_BASE);lawnNeat()},lres);g.restore()}
 let grow=time<TL0?0:ease(TL0,TL1,time);
 if(s%4<1.7||s%4>2.4||time<TL0||time>TL1)for(let [x,y,i] of YWEEDS){let k=1-tidyAt(x,y,time);if(k>0)weedClump(x,y,(.25+.55*(y-452)/448)*(.55+.55*grow)*(.8+.4*hash(i*2))*k,i)}
 // the bed
 bedSoilBuilt(time);
 for(let i=0;i<24;i++){let u=ease(edgeAt(i),edgeAt(i)+.14,time);if(u>0)at(0,-40*(1-u),()=>bedEdge1(i),0,1)}
 BEDSHRUBS.forEach((b,j)=>{let u=ease(shrubAt(j),shrubAt(j)+.26,time);if(u>0)at(0,-120*(1-u)**2,()=>bedShrub(j,1))});
 for(let f of BEDFLOWERS){let u=ease(flowerAt(f[4]),flowerAt(f[4])+.3,time);if(u>0)bedFlower(f,u)}
 // the patio
 if(time>W.pat0){let k=ease(W.pat0+.02,W.pat0+.3,time);g.save();g.beginPath();g.rect(mix(700,140,k),560,600,260);g.clip();patioBase(1);g.restore()}
 for(let f of FLAGS){let u=ease(flagAt(f.i),flagAt(f.i)+.16,time);if(u>0){let [cx,cy]=flagCenter(f);flagstone(f,mix(.8,1,u),mix(300,0,u)*(1-u),-90*sin(PI*u))}}
 // the path
 for(let o of STONES){let u=ease(stoneAt(o.i),stoneAt(o.i)+.14,time);if(u>0)at(mix(130,0,u)*(1-u),-60*sin(PI*u)*(1-u),()=>stone(o,mix(.85,1,u)))}
 crewAndKit(time);
 // the swing and its rider
 swingBuilt(time);
}
function bedSoilBuilt(time){let k=soilK(time);if(k<=0)return;g.save();g.beginPath();g.rect(-40,440,mix(0,760,k),140);g.clip();bedSoil(1);g.restore()}
function bedEdge1(i){let x=-10+i*29,u=x/700,y=mix(558,480,u*u)+2;R(x-13,y-6,26,10,i%2?'#d9c8a0':'#e8d9b4',4,3)}
function swingBuilt(time){
 if(time<W.walk1)return;// still on Ben's shoulder
 let raise=ease(...RAISE,time),k=mix(.13,1,raise);
 if(raise<1){// lying on the lawn, then tipped up on its feet
  at(SW.x,SW.base,()=>{g.translate(-SW.x,-SW.base);swingFrame(k)})}
 else swingFrame(1);
 let hang=ease(...HANG,time);
 if(hang>0){
  let ride=time>18.9,a=ride?.42*sin(2.7*(time-18.9))*ease(18.9,19.3,time):(1-hang)*.9*sin(9*(time-HANG[0]))*.3+(1-hang)*.35;
  g.save();if(hang<1){g.globalAlpha*=1}
  swingSeat(a*(hang<1?1:1),ride?len=>{at(4,len-4,()=>girl(0,0,-.36,{sitting:1,hands:[[-30,-300],[-6,-300]],mood:1,open:1}))}:null);
  g.restore()}
}
// ------------------------------------------------------------ the crew in the yard, shot by shot
function walkPos(a,b,t0,t1,time){let k=ease(t0,t1,time);return [mix(a[0],b[0],k),mix(a[1],b[1],k),k]}
function crewAndKit(time){
 if(time<W.walk0)return;
 const gate=[1245,470];
 if(time<W.walk1){ // walking in through the gate
  let [ax,ay]=walkPos(gate,[1100,600],W.walk0,W.walk1,time),[bx,by]=walkPos([gate[0]+40,gate[1]-6],[SW.x+150,700],W.walk0+.1,W.walk1-.05,time);
  let ph=time*13;
  // Ben carries the swing frame on his shoulder
  crewStand(true,bx,by,false,[[90,-30],[60,-40]],{walk:ph+1,carry:()=>at(40,-60,()=>{let s=1/crewS(by)*crewS(690);g.save();g.scale(s,s);swingFrame(1,false);g.restore()},PI/2-.1)});
  wheelbarrow(ax-120*wbS(ay),ay,wbS(ay),()=>stoneLoad(10),-time*6);
  crewStand(false,ax,ay,true,[[230,330],[250,350]],{walk:ph});
  return }
 if(time<W.path1){ // Ana lays the stepping stones, kneeling beside the path
  let i=Math.max(0,Math.min(9,9-Math.floor((time-stoneAt(9)+.05)/.1))),u=sat((time-stoneAt(i)+.05)/.1),o=STONES[i];
  let next=STONES[Math.max(0,i-1)],m=ppm(o.y)/ppm(700),px=mix(o.x,next.x,ease(.6,1,u))+120*m,py=mix(o.y,next.y,ease(.6,1,u))+30*m;
  let hp=handSpace(o.x,o.y-8,px,py,true,true),lift=sin(PI*u);
  crate(px+60*m,py+16*m,m,9-(9-i));
  crewKneel(false,px,py,true,[[hp[0]+30,hp[1]-60*lift],[hp[0]-20,hp[1]-60*lift]],{blink:Math.abs(time-13.5)<.06});
  wheelbarrow(1080,650,wbS(650),()=>stoneLoad(2),0);
  return }
 if(time<W.pat1){ // Ana sets the flagstones; the wheelbarrow beside her
  let i=Math.max(0,Math.min(FLAGS.length-1,Math.floor((time-flagAt(0)+.06)/.105))),u=sat((time-flagAt(i)+.06)/.105),[fx,fy]=flagCenter(FLAGS[i]);
  let px=720,py=800,hp=handSpace(mix(760,fx,ease(.1,.8,u)),mix(700,fy,ease(.1,.8,u))-10,px,py,true,true);
  wheelbarrow(800,720,wbS(720),()=>{for(let k=FLAGS.length-1;k>i;k--)at(-70+k*18,-118-k*3,()=>P(blob(34,10,k),'#d6c39b',2))},0);
  crewKneel(false,px,py,true,[[hp[0]+28,hp[1]],[hp[0]-24,hp[1]+6]],{blink:Math.abs(time-14.9)<.06});
  return }
 if(time<W.bed1){ // Ben plants the bed, shuffling from shrub to shrub
  wheelbarrow(800,720,wbS(720),null,0);
  let j=Math.max(0,Math.min(2,Math.floor((time-shrubAt(0)+.1)/.2))),[,sx,sb]=BEDSHRUBS[j],nx=BEDSHRUBS[Math.min(2,j+1)][1];
  let px=time<shrubAt(0)?BEDSHRUBS[0][1]+70:mix(sx+70,nx+70,ease(.72,1,sat((time-shrubAt(j)+.1)/.2))),py=610;
  if(time>flowerAt(0)-.1)px=mix(px,560,ease(flowerAt(0)-.1,flowerAt(0)+.3,time));
  let u=sat((time-shrubAt(j))/.26),done=time>shrubAt(2)+.3,tx=done?px-60:sx+10,ty=done?590:sb-120*(1-u)**2-8;
  let hp=handSpace(tx,ty,px,py,true,true);
  crewKneel(true,px,py,true,[[hp[0]+40,hp[1]],[hp[0]-30,hp[1]+10]],{blink:Math.abs(time-16.0)<.06});
  return }
 // the swing goes up; then they stand back; then they head out of the gate
 let lean=ease(...RAISE,time),wb=[SW.x-290,716];
 let ax=SW.x-165,ay=704,bx=SW.x+166,by=706;
 let out=ease(19.55,20.6,time);
 if(time>19.5){[ax,ay]=walkPos([SW.x-165,704],[1250,470],19.5,20.45,time);[bx,by]=walkPos([SW.x+166,706],[1300,470],19.62,20.6,time)}
 let wx=time>19.5?ax-110:wb[0],wy=time>19.5?ay+4:wb[1];
 let waving=time>17.6&&time<19.4?sin((time-17.6)*7)*.5:0;
 wheelbarrow(wx,wy,wbS(wy),null,time>19.5?-time*5:0);
 let ph=time*12;
 let apex=[SW.x,mix(SW.base-30,SW.top,lean)];
 let ra=handSpace(apex[0]-30,apex[1]+60,ax,ay,false,false),rb=handSpace(apex[0]+30,apex[1]+50,bx,by,true,false);
 let up=time<RAISE[1]+.1;
 crewStand(false,ax,ay,time>19.5?true:false,up?[[ra[0],ra[1]],[ra[0]-20,ra[1]+30]]:time>19.5?[[-120,330],[-140,350]]:null,{walk:time>19.5?ph:0});
 let hook=time>HANG[0]-.1&&time<HANG[1]+.1,hs=handSpace(SW.x+12,SW.top+60,bx,by,true,false);
 crewStand(true,bx,by,true,up?[[rb[0],rb[1]],[rb[0]-20,rb[1]+30]]:hook?[[hs[0],hs[1]],[hs[0]-10,hs[1]+20]]:waving?[[60,380],[200,-200+80*waving]]:null,{walk:time>19.6?ph+1:0,blink:Math.abs(time-18.2)<.06});
}
function crate(x,y,m,n){at(x,y,()=>{R(-60,-44,120,44,'#b47a45',4,4);for(let k=0;k<3;k++)R(-60,-44+k*15,120,4,'#8a5b34');for(let k=0;k<Math.min(n,4);k++)at(-34+k*22,-48,()=>P(blob(20,8,k+70),'#e9dcbc',2))},0,m)}
// ------------------------------------------------------------ the kitchen with its people, at any camera
function people(time){
 // the daughter
 let d={x:1720,face:-1,walk:0,hands:[[-30,-200],[60,-250]],mood:1,hop:0,open:0},carrySheet=time<PIN;
 if(time>=7.35){
  if(time<8.25){let k=sat((time-7.35)/.9);d.x=mix(1720,540,k);d.walk=time*11}
  else if(time<8.85){d.x=540;let up=ease(8.22,8.42,time)*(1-ease(8.62,8.85,time));let [hx,hy]=[ (540-SHEET.x)/KS,(SHEET.y-FLOOR)/KS];d.hands=[[-20,-190],[mix(60,hx,up),mix(-250,hy+30,up)]]}
  else if(time<9.3){d.x=mix(540,680,ease(8.85,9.3,time));d.walk=-time*10}
  else if(time<10.55){d.x=680;d.hop=-Math.abs(sin((time-10.1)*9))*26*ease(10.1,10.2,time)}
  else if(time<10.95){d.x=mix(680,470,ease(10.55,10.95,time));d.walk=time*11}
  else if(time<17.35){d.x=470;d.face=1;d.hop=-Math.abs(sin((time-11.4)*7))*18*ease(11.3,11.5,time)*(1-ease(12.3,12.5,time));d.hands=[[20,-200],[70,-210]]}
  else{d.face=1;let k=ease(17.35,17.9,time);d.x=mix(470,1760,k*k);d.walk=time*14;d.open=1}
 }
 // once she runs for the door she passes in front of Mom, so she is drawn after her
 const drawGirl=()=>{if(time>=7.2&&time<18.0)girl(d.x,FLOOR+(d.hop||0),KS*d.face,{walk:d.walk,amp:d.walk?.5:0,hands:d.hands,mood:d.mood,open:d.open||(time>9.3&&time<10.6?1:0),
  carry:carrySheet&&time>7.2?()=>{let [hx,hy]=d.hands[1];at(hx+20,hy-6,()=>sheet(),-.05,1/KS)}:null})};
 if(time<17.35)drawGirl();
 // Mom
 let m={x:1760,face:-1,walk:0,hands:[[-20,-330],[30,-330]],mood:1,carry:null};
 if(time>=8.5){
  if(time<9.3){m.x=mix(1760,860,ease(8.5,9.3,time,));m.walk=time*9}
  else if(time<10.0){m.x=860;let h=ease(9.6,9.85,time);m.heart=h*(1-ease(9.93,10.0,time));m.mood=time>9.7?2:1}
  else if(time<10.45){m.x=mix(860,440,ease(10.0,10.45,time));m.walk=time*9}
  else if(time<10.8){m.x=440;let [hx,hy]=[(440-(NAP.x+40))/MS,(NAP.y-FLOOR)/MS],r=ease(10.45,10.58,time)*(1-ease(10.66,10.8,time));m.hands=[[-20,-330],[mix(30,hx,r),mix(-330,hy,r)]]}
  else if(time<11.05){m.face=1;m.x=mix(440,600,ease(10.8,11.05,time));m.walk=time*9}
  else if(time<17.4){m.face=1;m.x=600;let ph=ease(11.05,11.3,time);let [px,py]=[(PHONE.x-600)/MS,(PHONE.y-FLOOR)/MS];
   m.hands=[[60,-470],ph<1?[mix(px,90,ease(11.15,11.3,time)),mix(py,-600,ease(11.15,11.3,time))]:[90,-600]];m.mood=1;
   if(time>16.9)m.hands=[[70,-470],[110,-460]]}
  else{m.face=1;m.x=600;m.hands=[[70,-470],[110,-460]]}
 }
 // where the napkin is: on the fridge, or in Mom's hand
 napHeld=time>TAKE+.12;
 let napAge=ease(TL0,TL1,time);
 if(time>=8.5&&time<18.2)mom(m.x,FLOOR,MS*m.face,{walk:m.walk,amp:m.walk?.42:0,hands:m.hands,mood:m.mood,heart:m.heart,
  front:napHeld?()=>{let [hx,hy]=m.hands[time<17.0?0:1];at(hx+16,hy-26,()=>napkin(napAge,0,.35),.1,.42/MS)}:null,
  carry:time>11.25&&time<16.9?()=>{let h=m.hands[1];at(h[0]-6,h[1]+6,phoneInHand,-.3)}:null});
 if(time>=17.35)drawGirl();
}
let napHeld=false;
function kitchen(time,hi,zoom=1,cx=800,cy=450){
 // the window fills the picture: nothing of the room can be seen, so none of it is painted
 let out=cx-800/zoom>=GLASS.x-.01&&cx+800/zoom<=GLASS.x+GLASS.w+.01&&cy-450/zoom>=GLASS.y-.01&&cy+450/zoom<=GLASS.y+GLASS.h+.01;
 if(!out){if(zoom<1.05)still('room',0,0,1600,900,room);else room();clockHands(time)}
 g.save();g.beginPath();g.rect(GLASS.x,GLASS.y,GLASS.w,GLASS.h);g.clip();
 at(GLASS.x,GLASS.y,()=>yardView(time,hi),0,.4);
 g.restore();if(zoom<2.45)alpha(1-ease(2.0,2.45,zoom),glassShine);sill();
 if(out){if(time>17.3&&time<18.1)people(time);return}
 if(!(time>11.15&&time<16.9))phoneFlat();
 fridge();spares();photos(time);
 if(time>=PIN)at(SHEET.x,SHEET.y,()=>sheet(),.03);
 let age=ease(TL0,TL1,time),key=TILES.find(o=>o.idx===D.opening.key);
 if(!(time>TAKE+.12)){
  let lift=time<TAKE?0:ease(TAKE,TAKE+.12,time),flutter=time<key.at?.75+.25*sin(time*5):1-ease(key.at-.02,key.at+.12,time);
  at(NAP.x,NAP.y-lift*20,()=>napkin(age,Math.max(0,flutter),.35*ease(TL0+1,TL1,time)),0,1+(time>key.at?.03*sin(PI*sat((time-key.at)/.16)):0))}
 magnets(time);
 people(time);
}
// ------------------------------------------------------------ first person: Mom's hands and the napkin
function povNapkin(time){
 if(time<17.85||time>19.7)return;
 let rise=ease(18.05,18.45,time),low=ease(18.85,19.62,time);
 let s=Math.exp(mix(Math.log(4.6),Math.log(1/NAPK*132/150*150/132),rise));
 s=mix(4.6,12.121,rise);
 let cx=800,cy=mix(560,450,rise)+1420*low,tilt=mix(-.04,0,rise)+.03*low;
 at(cx,cy,()=>{napkin(1,0,.35*(1-rise))},tilt,s,s*(1-.12*low));
 // her thumbs over the bottom corners of the napkin
 for(let j of [-1,1]){let hx=cx+j*(s*75-40*Math.min(1,s/12)),hy=cy+s*55;
  at(hx,hy,()=>{cuff(j*-60,260,0,40,momTop,170,8);E(0,40,70,60,momSkin,6);at(j*-10,0,()=>R(-26,-70,52,96,momSkin2,26,4),j*.25)},0,j<0?1:-1,1)}
}
// ------------------------------------------------------------ player
function drawScene(seconds,resolution){
 t=30*sat(seconds/30);seed=45;g.setTransform(resolution,0,0,resolution,0,0);g.imageSmoothingQuality='high';
 R(0,0,1600,900,ink);
 let c=t<12.85?camAt(t):t<17.85?workCam(t):povCam(t);
 let hi=c[2]>1.6;
 cam(c[0],c[1],c[2],()=>kitchen(t,hi,c[2],c[0],c[1]));
 povNapkin(t);
 plates();finish()
}
// inside the player the picture is drawn at the size of its frame, so a slow device can ask for a smaller one; on its own it is always 1920 x 1080
window.renderAt=function(seconds){
 if(parent!==window&&innerWidth>200){let w=Math.min(1920,innerWidth),h=Math.round(w*9/16);if(screenC.width!==w||screenC.height!==h){screenC.width=w;screenC.height=h}}
 drawScene(seconds,screenC.width/1600)};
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
 D=await (await fetch('client/'+'client.json')).json();
 END=D.graphics.find(e=>e.type==='end card').from;
 flora=new Image();flora.src='folds.webp';mark=new Image();mark.src='client/'+D.logo;
 await Promise.all([flora.decode(),mark.decode(),document.fonts.load('900 64px Garden'),document.fonts.load('900 64px Round')]);
 layoutTiles();
 // the street backdrop is by far the slowest thing to paint: a part at a time, all four seasons, before the first picture
 for(let [s,h] of [[0,'h'],[0,''],[1,''],[2,''],[3,'']])await bakeParts('yFar'+s+h,1600,460,yFarParts(s),h?3.4:1.25);
 for(let time of [1,5,9,12,13,15,16.5,19,23]){renderAt(time);await new Promise(r=>setTimeout(r,20))} // a breath between pictures, so the page around the film keeps working
 renderAt(opt.has('t')?Number(opt.get('t')):opt.has('play')?0:19.8);
 screenC.onclick=toggle;window.onkeydown=e=>{if(e.code==='Space'){e.preventDefault();toggle()}};
 if(opt.has('play'))toggle()
})();
// Graphics: the house plates, with every badge in the top right corner (film.js put one top left for The Whole Family).
function plates(){
 if(opt.get('graphics')==='0')return;
 for(let item of D.graphics){
  let {type,from,to}=item;if(t<=from||t>=to||type==='end card')continue;
  let k=ease(from,from+.37)*(1-ease(to-.32,to));
  if(type==='logo')at(1356+530*(1-k),741,()=>{R(-163,-88,326,177,ink,24,8);R(-155,-81,310,162,ivory,17,3);badgeLogo(0,0,284,132)});
  else if(type==='badge'){
   g.font='900 46px Round';let w=Math.min(520,Math.max(300,g.measureText(item.text).width+130)),x=1544-w/2;
   at(x,116,()=>{R(-w/2,-54,w,108,honey,54,6);R(-w/2+6,-49,w-12,96,ink,47,4);
    leaf(-w/2+55,19,44,22,-.53,'#c8e57a',2);leaf(-w/2+57,19,32,16,.71,'#93cf71',2);
    text(item.text,29,2,46,w-99,ivory)},-.055*k,k)
  }else{
   let name=type==='name plate';
   at(385-(1-k)*893,749,()=>{
    R(-320,-84,640,168,honey,23,7);R(-314,-79,628,155,name?ink:ivory,19,4);
    if(name){text(item.text,0,-25,87,570,cream,'Garden',3);text(item.small,0,45,48,565,'#ffc856')}
    else{text(D.phone,0,-30,73,580,ink);text(D.website,0,38,49,576,wine)}
   })
  }
 }
}
