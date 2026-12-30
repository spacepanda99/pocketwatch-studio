// ------------------------------------------------------------ the backyard, wide
const EAVE1=[300,200],EAVE2=[950,200],POST=[1400,704,330];
function ringAt(time){
 let drop=ease(4.46,4.78,time),bounce=Math.abs(sin(PI*sat((time-4.78)/.3)))*28*(1-sat((time-4.78)/.3)),lift=ease(17.25,17.6,time);
 let y=mix(338,640,drop)-bounce;y=mix(y,338,lift);return [1400,y]
}
function sideTable(){R(96,812,420,22,'#b47a45',6,6);R(100,812,412,6,'#d39a5e',3,1);for(let x of [150,462])R(x-9,832,18,80,'#8a5b34',3,5)}
function yardLayers(after,dusk){
 layer(dusk?'backdropDusk':'backdrop',0,0,1600,900,()=>{let o=DUSK;DUSK=dusk;backdrop();DUSK=o});
 layer(after?'lawnNeat':'lawnPatchy',0,0,1600,905,()=>{after?neatLawn():patchyLawn();patio()});
 layer(after?'bedsAfter':'bedsBefore',0,0,1600,900,()=>{bedPlants();if(!after)bedWeeds()});
}
function strands(time,litK){
 let r=ringAt(time),low=sat((r[1]-338)/302),out=[];
 // Pull the strands taut as Dad hooks the ring, clear of the seated guests.
 let taut=ease(17.25,17.84,time);
 for(let [a,sag,n,off] of [[EAVE1,mix(150-86*taut,40,low),17,0],[EAVE2,mix(110-41*taut,30,low),7,9]])
  out.push(...strand(a,r,sag,n,i=>ease(.06*(i+off),.06*(i+off)+.18,litK*1.6),low>.05&&low<.98||time>4.5&&time<5.6?1:.2));
 at(r[0],r[1],()=>{g.beginPath();g.arc(0,0,9,0,TAU);g.strokeStyle='#6f6a62';g.lineWidth=4;cast(2);g.stroke();cast(0)});
 return out
}
function backyard(time,after,o={}){
 let dusk=o.dusk||0;
 yardLayers(after,0);
 if(dusk>0)alpha(dusk,()=>layer('backdropDusk',0,0,1600,900,()=>{let p=DUSK;DUSK=1;backdrop();DUSK=p}));
 hedgeRow(after?99:0,1.25);
 lightPost(POST[0],POST[1],POST[2]);
 let gl=strands(time,o.lit||0);
 grill(735,650,o.smoke||0);
 if(o.dad)o.dad();
 if(o.pop>0)familyTable(time,o.pop);
 sideTable();invitation(o.cardTime??9);
 if(dusk>0){duskWash(dusk*.82,0,0,1600,912);
  for(let [x,y,w,h] of [[70,266,234,204],[760,266,234,204],[462,310,106,70]])glowDot(x+w/2,y+h/2,w*.9,'#ffb85a',.35*dusk);
  glowDot(950,606,516,'#ffb85a',.22*(o.lit||0))}
 shine(gl.filter(([x,y])=>!o.lit||x<624||x>694||y<246),1);
 if(o.lit>0)for(let i=0;i<14;i++){let a=time*.6+i*1.7,x=520+620*hash(i*3.3)+40*sin(a),y=520+200*hash(i*7.1)+30*cos(a*1.3);if(x>565&&x<1320)continue;glowDot(x,y,16,'#fff2a0',o.lit*.5*(.5+.5*sin(time*4+i*2)))}
}
// ------------------------------------------------------------ shot 1: the invitation, then the yard
function shotOpen(){
 let pull=ease(2.8,4.2),s=Math.exp(mix(Math.log(3.4),Math.log(1.0),pull)),cx=mix(300,800,pull),cy=mix(724,462,pull);
 let shake=t>4.7&&t<5.0?3*sin(t*90)*(1-(t-4.7)/.3):0;
 cam(cx,cy+shake,s,()=>{backyard(t,false,{cardTime:t});popWord()});
 if(t<4.65)hangingWords()
}
// ------------------------------------------------------------ shot 3: shearing the hedge flat, close
const TZ=2.2;
function trimBack(){for(let i=0;i<12;i++){let x=560+i*110+30*hash(i),y=300;E(x,y-40,90,110+30*hash(i*3),i%2?'#9cc7b4':'#b2d3a8',4);E(x-30,y-90,50,50,i%2?'#a9d1bd':'#c1dcb4',2)}
 for(let [x,y,s] of [[900,90,.7],[1400,60,.9]])at(x,y,()=>P('M-151 0 Q-140 -40 -86 -39 C-72 -106 36 -117 61 -53 Q109 -64 126 -23 Q158 -24 181 0Z',ivory,6),0,s);fence(600,1760,300,600)}
function shotTrim(){
 let hx=Math.min(trimX(t),1700),cx=Math.max(970,Math.min(hx-127,1450)),cy=421,z=TZ*(1+.03*ease(9.2,12.6));
 cam(cx,cy,z,()=>{
  layer('trimBack',600,40,1220,700,()=>{g.translate(-600,-40);R(600,0,1300,800,grad(0,560,'#62bbce','#b8e3da','#ffebbd'));trimBack()},2.2);
  R(600,600,1220,200,grad(600,160,'#7fa947','#a8c85a'));for(let i=0;i<900;i++){let x=600+hash(i*1.3)*1220,y=606+hash(i*2.9)*150;L(x,y,x+1,y-5-4*hash(i),one(['#b9d06099','#5f914299']),1.2)}
  hedgeRow(t,2.3)
 });
 // shears and the gardener in screen space; the blades meet on the cut line
 let cutY=450+(HB+CUT*HH/290-cy)*z,cutX=800+(hx-cx)*z;
 let dt=(t-TRIM0)%SNIP,open=t<TRIM0?1:1-ease(.0,.08,SNIP-dt)+ease(.02,.12,dt);
 let a=.08+.36*open,x=cutX-150,y=cutY+4,ox=x-442,oy=262+8*sin(t*4);
 at(ox,oy,()=>{let grip=x-ox-151*cos(a),v=y-oy;
  arm(50,97,grip,v-151*sin(a),false,false);at(0,0,()=>worker(false,Math.abs(t-11.2)<.06),.09+.024*sin(t*5));
  shears(x-ox,v,a);glove(grip,v-151*sin(a),a);arm(-44,123,grip,v+151*sin(a),false,true)})
}
// ------------------------------------------------------------ shot 4: hand weeding the beds, close
const WEEDS=[[930,712],[1290,700],[1650,716],[2010,706]],WT0=12.82,WDUR=.74;
function bedStrip(){
 R(0,0,2700,470,wall);for(let y=14;y<460;y+=32){R(0,y,2700,5,'#5d9c96');R(0,y+5,2700,2,'#a7d6cc')}
 for(let x of [380,1980]){R(x-16,40,300,330,trim,6,7);R(x,56,268,300,'#30595f',3,2);R(x,56,60,300,'#f8d78f',2,3);R(x+208,56,60,300,'#f8d78f',2,3);L(x+134,56,x+134,356,trim,10);R(x-26,360,320,22,'#d07a45',3,5);R(x-16,380,300,40,'#b85d33',2,4)}
 R(0,450,2700,32,'#e8d3a8',0,6);
 P('M0 478 H2700 V800 Q1350 830 0 800Z','#5e3824',7);
 for(let i=0;i<2600;i++)R(hash(i*2.3)*2700,486+hash(i*3.9)*310,6+9*hash(i),5,one(['#7a4527','#4a2a1b','#8f5631']),2,1);
 for(let [m,x,w] of [[5,240,440],[6,700,380],[7,1470,420],[5,1840,400],[6,2420,440]])bush(m,x,690,w,w*.74,m%2?cool:greens);
 seed=4242;for(let x=40;x<2700;x+=44)plant(x+rnd()*20,744+rnd()*30,18+rnd()*8,one(petals));
 for(let i=0;i<30;i++)at(i*92+20*hash(i),806,()=>{R(-46,-8,92,26,'#d9c8a0',6,4);R(-44,-8,88,8,'#efe2c2',4,1)});
 R(0,826,2700,90,grad(826,90,'#8db24a','#a4c255'))
}
function handAt(time){
 let i=Math.max(0,Math.min(3,Math.floor((time-WT0)/WDUR))),p=sat((time-WT0-i*WDUR)/WDUR),[wx,wy]=WEEDS[i];
 return {i,p,wx,wy}
}
function shotWeed(){
 let tq=quant(t),u=sat((t-12.6)/3.3),cx=mix(1010,1950,ease(0,1,u)),z=1+.03*u,shift=cx-800;
 at(800,450,()=>{g.translate(-800,-450);
  layer('bedStrip',-shift,0,2700,920,bedStrip);
  let {i,p,wx,wy}=handAt(tq),bx=1060+shift,by=848;
  // weeds still in the ground, holes where they were
  WEEDS.forEach(([x,y],k)=>{let pulled=k<i||k===i&&p>.22;if(pulled)E(x-shift,y+4,34,10,'#2e1a12',2);else weedClump(x-shift,y,2.0,k*3+1)});
  // the bucket the crew carries along
  at(1060,848,()=>{g.beginPath();g.ellipse(0,-120,92,70,0,PI,TAU);g.strokeStyle='#203238';g.lineWidth=7;cast(3);g.stroke();cast(0);P('M-86 -110 L86 -110 L68 40 L-68 40Z','#2f7d6b',8);P('M-86 -110 L-40 -110 L-30 40 L-68 40Z','#ffffff18');R(-92,-120,184,18,'#25655a',6,4);R(-80,-60,160,10,'#25655a',3,2);for(let k=0;k<Math.min(4,i+(p>.62?1:0));k++)at(-40+k*26,-104,()=>weedClump(0,0,.55,k*3+1),(k-1.5)*.25)});
  // the hand: down to the weed, up with it and its roots, over the bucket, let go
  let gx,gy,hold=0,a=2.05;
  let rest=[wx-shift+60,300];
  if(p<.22){let k=ease(0,.22,p);gx=mix(rest[0],wx-shift+8,k);gy=mix(rest[1],wy-70,k)}
  else if(p<.46){let k=ease(.22,.46,p);gx=wx-shift+8;gy=mix(wy-70,330,k);hold=1}
  else if(p<.64){let k=ease(.46,.64,p);gx=mix(wx-shift+8,1070,k);gy=mix(330,560,k);hold=1}
  else{let k=ease(.64,1,p),nx=i<3?WEEDS[i+1][0]-shift+60:1200;gx=mix(1070,nx,k);gy=mix(560,300,k);a=mix(2.05,2.3,k)}
  let drop=p>=.64&&p<.86?(p-.64)/.22:-1;
  if(drop>=0&&i<4)at(1070,560+drop*drop*190,()=>weedClump(0,0,1.8,i*3+1),drop*.8);
  cuff(gx+430,gy-560,gx,gy,'#1b7367',140,12);
  if(hold)at(gx-6,gy+70,()=>{for(let r=0;r<6;r++){g.beginPath();g.moveTo(-10+r*4,0);g.quadraticCurveTo(-20+r*8,30,-8+r*6+sin(t*9+r)*4,58+10*hash(r));g.strokeStyle='#d8c39a';g.lineWidth=2.4;g.stroke()}E(0,0,26,11,'#4a2a1b',2);weedClump(0,0,2.0,i*3+1)},.1*sin(t*7));
  glove(gx,gy,a,1.7)
 },0,z)
}
// ------------------------------------------------------------ shots 5 and 6: the yard is ready, then the evening
const DADS=.48;
function dadNeat(time){
 let tq=quant(time);
 if(time<15.98)return;
 let walk=tq*TAU*2.0;
 if(time<17.15){let k=sat((time-16.02)/1.13),x=mix(515,1348,k),y=mix(586,704,k*k);at(x,y,()=>dad(0,0,1,{walk,amp:.5,lift:1.3,mood:1,hands:[[30,-360],[70,-340]]}),0,DADS)}
 else if(time<17.7){let up=ease(17.22,17.55,time),[rx,ry]=ringAt(time);let lx=(rx-1352)/DADS,ly=(ry-704)/DADS;
  at(1352,704,()=>dad(0,0,1,{walk:0,amp:0,mood:1,lean:-.04*up,hands:[[30,-400],[mix(60,lx-6,ease(17.15,17.3,time)),mix(-320,ly+8,ease(17.15,17.3,time))]]}),0,DADS)}
 else if(time<18.55){let k=sat((time-17.72)/.83),x=mix(1352,652,k),y=mix(704,650,k);at(x,y,()=>dad(0,0,1,{walk,amp:.5,lift:1.3,mood:1,hands:[[30,-360],[70,-340]]}),0,-DADS,DADS)}
 else{let flip=sin(PI*sat(((time-18.9)%1.3)/.4));
  at(652,650,()=>dad(0,0,1,{walk:0,amp:0,mood:1,hands:[[60,-330],[150,-372-60*flip]],front:()=>{L(150,-372-60*flip,232,-400-80*flip,'#8c9b98',6,2);R(220,-414-86*flip,46,10,'#c9d6cf',3,2)}}),0,DADS)}
}
function shotEvening(){
 let move=ease(18.05,19.73),s=1+.39*move,cx=mix(800,950,move),cy=mix(455,571,move);
 let dusk=ease(18.1,18.7),pop=sat((t-18.2)/.9),lit=sat((t-18.75)/.6);
 cam(cx,cy,s,()=>backyard(t,true,{dusk,pop,lit,smoke:ease(18.6,19.2),dad:()=>dadNeat(t)}))
}
// ------------------------------------------------------------ end card: the same truck, facing right, in front of the house at dusk
function garland(){let gl=[];for(let [a,b,s,n] of [[[-30,26],[560,40],70,9],[[540,40],[1100,30],78,9],[[1080,30],[1640,46],66,9]])gl.push(...strand(a,b,s,n,()=>1,.3,.9));shine(gl,.9)}
function truckDusk(end){
 layer('streetDusk',0,0,1600,900,()=>{
  home(1,450);R(0,690,1600,210,'#617276');R(0,690,1600,45,'#e4d2aa',2,5);for(let j=0;j<6;j++)R(322*j-46,859,176,8,'#efdfaa',2);
  duskWash(.72);for(let [x,y] of [[340,560],[1260,560]])glowDot(x,y,150,'#ffb85a',.4)
 });
 let v=-21*(1-ease(end,end+.62))+1730*sat((t-28.37)/1.64)**2;
 E(800+v,801,730,37,'#172a2b91',12);
 at(v,0,()=>{
  let bounce=2*sin((t-end)*4)+4*sin((t-end)*14)*(1-ease(end,end+.68));
  at(0,bounce,()=>{
   layer('truck',0,0,1600,900,()=>at(1600,0,chassis,0,-1,1));
   badgeLogo(1275,470,297,139);text(D.name,575,328,60,801,ink,'Garden',1.4);L(205,363,945,363,'#db9d45',3);
   responsive(D.phone,575,422,106,812,ink,true);responsive(D.website,575,500,63,770,wine,false)
  });
  for(let x of [1288,348])at(x,692,()=>wheel(v/120))
 });
 garland()
}
// ------------------------------------------------------------ player
const SHOT={mow:5.6,trim:9.2,weed:12.6,neat:15.9};
function drawScene(seconds,resolution){
 t=30*sat(seconds/30);seed=45;g.setTransform(resolution,0,0,resolution,0,0);g.imageSmoothingQuality='high';
 R(0,0,1600,900,ink);
 let end=D.graphics.find(e=>e.type==='end card').from;
 if(t<SHOT.mow)shotOpen();
 else if(t<SHOT.trim)mowing();
 else if(t<SHOT.weed)shotTrim();
 else if(t<SHOT.neat)shotWeed();
 else if(t<end)shotEvening();
 else truckDusk(end);
 if(opt.get('dbg')&&window[opt.get('dbg')]){R(0,0,1600,900,'#f0f');let c=window[opt.get('dbg')]();g.drawImage(c,0,0,1600,1600*c.height/c.width)}
 if(opt.get('dbg')==='hedge'){R(0,0,1600,900,'#cfe6e4');at(-1500,-150,()=>{hedgeRow(0,1);at(0,330,()=>hedgeRow(99,1))},0,1.6);L(0,(HB+CUT*HH/290-150)*1.6+330*1.6,1600,(HB+CUT*HH/290-150)*1.6+330*1.6,'#f00',2)}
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
 D=await (await fetch('client/'+(opt.get('lang')==='es'?'es':'client')+'.json')).json();
 porchPlate=new Image();porchPlate.src='house.webp';flora=new Image();flora.src='folds.webp';mark=new Image();mark.src='client/'+D.logo;
 await Promise.all([porchPlate.decode(),flora.decode(),mark.decode(),document.fonts.load('900 64px Garden'),document.fonts.load('900 64px Round')]);
 for(let time of [1,4,7,10,14,17,19,23]){renderAt(time);await new Promise(r=>setTimeout(r,20))}
 renderAt(opt.has('t')?Number(opt.get('t')):opt.has('play')?0:19.6);
 screenC.onclick=toggle;window.onkeydown=e=>{if(e.code==='Space'){e.preventDefault();toggle()}};
 if(opt.has('play'))toggle()
})();
