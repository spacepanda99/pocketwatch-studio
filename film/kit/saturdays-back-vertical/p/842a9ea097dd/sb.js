// Saturdays Back. Built on The Red Door's paper kit (base.js): same palette, cast shadows, grain, plates and truck.
// Everything here is cut live from card on a 1600 x 900 stage. No pictures besides the house plate and the leaf/flower atlas.
const hash=i=>{let x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const sky1='#62bbce',olive='#7d8f4e',khaki='#cfa874',polo='#6f8fd8',dadSkin='#e9a06b',dadSkin2='#cf8656';
let PALE=0;
function hex(c){c=c.replace('#','');if(c.length===3)c=c.split('').map(z=>z+z).join('');return [0,2,4,6].map(i=>i<c.length?parseInt(c.slice(i,i+2),16):255)}
function col(c){if(!PALE)return c;let [r,gg,b,a]=hex(c),[R2,G2,B2]=[246,236,216],k=PALE;
 const h=v=>Math.round(v).toString(16).padStart(2,'0');return '#'+h(mix(r,R2,k))+h(mix(gg,G2,k))+h(mix(b,B2,k))+(a<255?h(a):'')}
function quant(time,fps=12){return Math.floor(time*fps)/fps}

// ---------------------------------------------------------------- grass
const notLawn=[new Path2D('M800 691L250 634 Q169 703 217 774 Q363 861 800 774Z'),new Path2D('M800 691L1350 634 Q1431 703 1383 774 Q1237 861 800 774Z'),new Path2D('M629 735H971L1165 980H435Z')];
// Chrome's recorded canvas can drop older strokes after many clipped fills in one go; a tiny read every few hundred keeps them.
let bladeCount=0;function flushEvery(n=250){if(g.canvas!==screenC&&++bladeCount%n===0)g.getImageData(0,0,1,1)}
function blade(x,y,h,w,lean,c,d=1.2){flushEvery();let p=new Path2D();p.moveTo(x-w,y);p.quadraticCurveTo(x-w*.25+lean*.45,y-h*.6,x+lean,y-h);p.quadraticCurveTo(x+w*.35+lean*.45,y-h*.55,x+w,y);p.closePath();fill(p,c,d)}
const tallPal=['#2f6b3c','#3f7f43','#5a9444','#78a646','#94b848','#b3c75a'];
function tallField(key,test,n,x0,x1,y0,y1,hmin,hmax,s=1.25){
 return bake(key,1600,1060,()=>{let pts=[];
  for(let i=0;i<n;i++){let x=x0+hash(i*3+key.length)*(x1-x0),y=y0+hash(i*7+key.length*13)*(y1-y0);if(test(x,y))pts.push([x,y,i])}
  pts.sort((a,b)=>a[1]-b[1]);
  for(let [x,y,i] of pts){let k=(y-560)/440,h=(hmin+(hmax-hmin)*hash(i*11))*(.55+.7*k);
   let lean=(hash(i*5)-.5)*h*.55;blade(x,y,h,3.2+5*k,lean,tallPal[Math.floor(hash(i*17)*6)],1+1.6*k);
   if(hash(i*23)<.018){L(x,y,x+lean*.8,y-h*1.15,'#7f9a3e',2+k*1.5,1);E(x+lean*.8,y-h*1.15,(3+3.5*k),(3+3.5*k),hash(i*29)<.6?'#ffd23a':'#fff7e2',2)}
   else if(hash(i*31)<.05){L(x,y,x+lean,y-h*1.2,'#b9a65a',2,1);E(x+lean,y-h*1.2,3,10+6*k,'#d8c477',1)}}
 },s)}
const weedy=(x,y,i)=>{};
const probe=document.createElement('canvas').getContext('2d');
const lawnTest=(x,y)=>{for(let p of notLawn)if(probe.isPointInPath(p,x,y))return false;return true};
const STRIP=[902,962];
function tallMain(){return tallField('tallA',(x,y)=>lawnTest(x,y)&&!(y>STRIP[0]&&y<STRIP[1]&&x>940),11000,0,1600,575,1000,44,82)}
function tallStrip(){return tallField('tallB',(x,y)=>lawnTest(x,y)&&y>STRIP[0]&&y<STRIP[1]&&x>940,1800,900,1600,STRIP[0],STRIP[1],62,104)}
function tallFront(){return tallField('tallC',(x,y)=>lawnTest(x,y),2400,0,1600,962,1030,56,96)}
function shortLawnExt(){R(0,895,1600,170,grad(895,170,'#8db24a','#a4c255'))}
function stripes(){
 return bake('stripes',1600,1070,()=>{
  for(let i=-6;i<14;i++){let x=i*150;g.fillStyle=i%2?'#d6e68a70':'#3f733450';g.beginPath();g.moveTo(x+260,575);g.lineTo(x+410,575);g.lineTo(x+150,1070);g.lineTo(x,1070);g.closePath();g.fill()}
  for(let i=0;i<1400;i++){let x=hash(i)*1600,y=575+hash(i+9)*495,h=5+hash(i+3)*7;L(x,y,x+1,y-h,one(['#b9d06099','#5f914299']),1.6)}
  g.globalCompositeOperation='destination-out';for(let p of notLawn){g.fillStyle='#000';g.fill(p)}g.globalCompositeOperation='source-over'
 })}

// ---------------------------------------------------------------- Dad
function limb(sx,sy,tx,ty,len,bendSign,c1,c2,w1,w2,d){
 let vx=tx-sx,vy=ty-sy,dist=Math.hypot(vx,vy)||1,h=sqrt(Math.max(0,len*len-dist*dist/4));
 let mx=(sx+tx)/2-vy/dist*h*bendSign,my=(sy+ty)/2+vx/dist*h*bendSign;
 cuffD(sx,sy,mx,my,c1,w1,d);cuffD(mx,my,tx,ty,c2,w2,d);return [mx,my]
}
function cuffD(x,y,u,v,c,w,d){let len=Math.hypot(u-x,v-y);at(x,y,()=>{R(-w*.45,-w/2,len+w*.9,w,col(c),w*.45,d);P('M0 '+(-w*.46)+'H'+len+'L'+(len+w*.3)+' '+(-w*.2)+'L0 0Z','#fff5c022')},Math.atan2(v-y,u-x))}
function shoe(x,y,a){at(x,y,()=>{P('M-26 -30 Q-28 0 -20 6 H58 Q74 4 70 -10 Q58 -28 22 -30Z',col('#f6f1e3'),4);R(-22,0,96,9,col(ink),4,2);R(-14,-34,34,12,col(ivory),5,2)},a)}
// Use ground travel in the puppet's coordinates. Each planted foot moves
// back exactly as fast as the lawn, then swings forward past the other foot.
function walkingPose(distance,step,lift){
 const phase=distance/step, rise=sin(PI*phase)**2;
 const feet=[0,1].map(side=>{
  const p=((phase+side)%2+2)%2;
  if(p<=1)return {x:step*(.5-p),up:0,angle:0};
  const u=p-1,arc=sin(PI*u);
  return {x:step*(ease(0,1,u)-.5),up:lift*arc,angle:.29*sin(TAU*u)*arc}
 });
 return {feet,bob:-lift*.22*rise}
}
function workBoot(x,y,a,front){
 at(x,y,()=>{
  const hide=front?'#a95730':'#793d27';
  P('M-46 -73H40L50 -50Q105 -48 111 -18V-10H-48Z',hide,6);
  R(-48,-80,89,19,front?'#cd7841':'#99512c',6,3);
  for(let i=0;i<3;i++)L(14+i*7,-56+i*9,47+i*7,-61+i*9,'#e1ad68',4);
  R(-51,-16,165,16,ink,6,3);
  R(-46,-4,45,7,ink,3)
 },a)
}
function crewLegs(pose){
 const {feet,floor}=pose;
 const length=(pose.restFloor-330-48+14)/2;
 feet.forEach(({x,up,angle},i)=>{
  const hip=i?-28:28,foot=x+hip*.55,y=floor-up;
  const cloth=i?'#215763':'#133c47';
  E(foot+24,floor+3,92-up*.55,10,'#172a2b38');
  limb(hip,329,foot,y-49,length,-1,cloth,cloth,105,86,6);
  workBoot(foot,y,angle,i)
 })
}
function crewStride(distance,step,baseY,ground,scale){
 const pose=walkingPose(distance/scale,step,66);
 pose.y=baseY+pose.bob*scale;
 pose.restFloor=(ground-baseY)/scale;
 pose.floor=pose.restFloor-pose.bob;
 return pose
}
function dadMowingLegs(pose){
 pose.feet.forEach(({x,up,angle},i)=>{
  const ankle=-9-up;
  E(x+17,0,53-up*.5,6,'#172a2b38');
  limb(i?-6:6,-318+pose.bob,x,ankle-21,152,-1,i?khaki:'#b98e5e',i?dadSkin:dadSkin2,52,38,5);
  at(x,ankle,()=>{R(-19,-58,39,35,ivory,8,2);shoe(0,0,0)},angle)
 })
}
function dadLegs(walk,amp=.42,lift=1){
 let hip=[0,-318];
 for(let j of [-1,1]){let ph=walk+(j<0?PI:0),sw=Math.sin(ph)*amp,up=Math.max(0,Math.cos(ph))*24*lift;
  let fx=hip[0]+sin(sw)*300,fy=-up;
  let [kx,ky]=limb(hip[0]+j*6,hip[1],fx,fy-28,150,-1,khaki,dadSkin,52,40,j<0?5:6);
  R(fx-19,fy-70,40,40,col(ivory),8,2);shoe(fx,fy-30,-.12*sw);
  if(j<0)g.globalAlpha*=1;
 }
}
function dadHead(mood=0){
 R(-8,-578,42,48,col(dadSkin2),14,3);
 E(14,-626,64,68,col(dadSkin),7);E(-14,-622,13,18,col(dadSkin2),3);
 E(74,-615,17,14,col(dadSkin),3);
 P('M38 -592 Q60 -606 84 -594 Q78 -578 60 -582 Q46 -578 38 -592Z',col('#7a4a2c'),3);
 if(mood>0){g.beginPath();g.moveTo(42,-571);g.quadraticCurveTo(58,-556,74,-572);g.strokeStyle=col('#5b2a1e');g.lineWidth=4;g.lineCap='round';g.stroke()}
 else{L(46,-568,70,-570,col('#5b2a1e'),4)}
 let lid=mood<0?.55:0;E(44,-638,6.5,8.5*(1-lid),col('#282127'));if(!lid)E(46,-641,2.2,2.6,ivory);
 L(32,-660+(mood<0?6:0),58,-664,col('#7a4a2c'),6);
 E(52,-606,12,7,'#f0807055');
 // bucket hat: crown glued over a separate brim, a little paper lure pinned to the band
 P('M-78 -652 Q12 -682 104 -654 Q114 -640 96 -636 Q12 -652 -70 -636 Q-90 -640 -78 -652Z',col('#6a7a40'),6);
 P('M-52 -654 Q-58 -726 12 -730 Q80 -728 76 -656Z',col(olive),6);
 R(-52,-672,128,16,col('#556431'),4,2);
 at(-20,-664,()=>{P('M0 0 Q14 -9 28 0 Q14 9 0 0Z M28 0 L38 -8 L38 8Z',col(honey),2);E(7,-1,2,2,col(ink))},.2)
}
function dadTorso(lean=0){
 P('M-58 -548 Q-86 -440 -64 -318 L76 -318 Q104 -430 62 -548 Q2 -566 -58 -548Z',col(polo),9);
 P('M-58 -548 Q-86 -440 -64 -318 L-20 -318 Q-50 -440 -30 -552Z','#00203a1c');
 P('M-6 -556 L22 -520 L46 -556Z',col('#5577c0'),3);P('M14 -556 L22 -520 L30 -556Z',col(ivory),1);
 E(20,-500,4,4,col(ivory),1);E(20,-475,4,4,col(ivory),1);
 R(-66,-336,146,24,col('#5b3a2a'),6,4);R(2,-334,22,20,col(honey),3,2);
 R(-66,-318,146,64,col(khaki),16,6);
}
// pose: {walk, lean, hands:[[x,y],[x,y]], mood, amp, lift, carry}
function dad(x,y,s,pose){
 at(x,y,()=>{
  let walk=pose.walk||0,bob=-Math.abs(cos(walk))*8*(pose.amp??.42)/.42;
  if(pose.stride){bob=pose.stride.bob;dadMowingLegs(pose.stride)}
  else dadLegs(walk,pose.amp??.42,pose.lift??1);
  at(0,bob,()=>{
   at(0,-318,()=>{g.translate(0,318);
    let sh=[24,-520],hb=pose.hands[0],hf=pose.hands[1];
    limb(sh[0]-26,sh[1]+6,hb[0],hb[1],118,1,polo,dadSkin,52,36,5);E(hb[0],hb[1],19,18,col(dadSkin),3);
    if(pose.behind)pose.behind();
    dadTorso();dadHead(pose.mood||0);
    if(pose.carry)pose.carry();
    limb(sh[0]+8,sh[1]+4,hf[0],hf[1],118,1,polo,dadSkin,54,38,7);E(hf[0],hf[1],20,19,col(dadSkin),4);
    if(pose.front)pose.front()
   },pose.lean||0)
  })
 },0,s)
}
function dadSeated(x,y,s,pose){
 at(x,y,()=>{at(0,0,()=>{
  let sh=[24,-520],hb=pose.hands[0],hf=pose.hands[1];
  limb(sh[0]-26,sh[1]+6,hb[0],hb[1],118,1,polo,dadSkin,52,36,5);E(hb[0],hb[1],19,18,col(dadSkin),3);
  dadTorso();dadHead(pose.mood||1);
  if(pose.carry)pose.carry();
  limb(sh[0]+8,sh[1]+4,hf[0],hf[1],118,1,polo,dadSkin,54,38,7);E(hf[0],hf[1],20,19,col(dadSkin),4)
 },pose.lean||0)},0,s)
}
// Push mower, local to Dad's feet. tilt lifts the front on the bump.
function pushMower(tilt=0,spin=0){
 at(400,-30,()=>{g.translate(-400,30);
  L(165,-108,96,-340,'#8c9b98',13,4);L(160,-104,92,-338,'#c9d6cf',5);
  R(70,-352,52,24,ink,10,3);
  P('M140 -100 Q150 -138 226 -140 L382 -136 Q428 -126 436 -70 L438 -44 L140 -44Z','#d4442f',8);
  P('M146 -96 Q156 -126 226 -128 L380 -124 Q414 -118 424 -92Z','#f26a48',1);
  R(146,-64,290,10,honey,4,2);
  R(236,-206,118,78,'#2c3c42',18,6);R(246,-222,98,24,'#45575c',11,3);R(258,-186,64,10,'#6d8083',4,1);
  E(356,-168,9,9,honey,2);L(356,-168,300,-200,'#3a2a22',2);
  for(let wx of [182,400])at(wx,-32,()=>{E(0,0,34,34,'#1c2f36',5);E(0,0,22,22,'#acbbaa',2);E(0,0,9,9,honey,1);L(cos(spin)*-18,sin(spin)*-18,cos(spin)*18,sin(spin)*18,ink,3)})
 },-tilt)
}

// ---------------------------------------------------------------- thought bubble
function cloudPath(rx,ry,n=11,puff=.24){
 let p=new Path2D(),pts=[];
 for(let i=0;i<n;i++){let a=i/n*TAU-PI/2,j=1+.06*Math.sin(i*2.7);pts.push([cos(a)*rx*j,sin(a)*ry*j])}
 p.moveTo(...pts[0]);
 for(let i=0;i<n;i++){let a=pts[i],b=pts[(i+1)%n],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,l=Math.hypot(mx,my)||1,k=1+puff*(1+.25*Math.sin(i*1.9));
  p.quadraticCurveTo(mx*k*1.02,my*k,b[0],b[1])}
 p.closePath();return p
}
const BUB={rx:182,ry:118};
function bubble(cx,cy,k,inner,time){
 // k: 0..1 how puffed up the cloud is
 if(k<=0)return;
 at(cx,cy,()=>{
  let outer=cloudPath(BUB.rx,BUB.ry),inn=cloudPath(BUB.rx*.9,BUB.ry*.86,11,.22);
  fill(outer,'#fff6dc',10);
  g.save();g.clip(inn);
  R(-BUB.rx,-BUB.ry,BUB.rx*2,BUB.ry*2,'#f3ead2');
  let sc=(BUB.rx*2*.92)/1600;at(0,6,()=>{g.translate(-800,-450);inner(time)},0,sc);
  g.restore();
  g.save();g.lineWidth=3;g.strokeStyle='#d9c39a';g.stroke(inn);g.restore();
 },.012*sin(time*1.7),k*(1+.012*sin(time*2.3)),k*(1-.01*sin(time*2.3)))
}
function trail(pts,k){for(let i=0;i<pts.length;i++){let [x,y,r]=pts[i],kk=sat(k*3-i*.6);if(kk>0)E(x,y,r*kk,r*.86*kk,'#fff6dc',5)}}
function confetti(cx,cy,age){
 if(age<0||age>1.6)return;
 let cols=['#fff6dc','#f3ead2','#cfe6e4','#d9ecd0','#fbe2b4','#ffffff'];
 for(let i=0;i<70;i++){
  let a=hash(i*3.1)*TAU,r=sqrt(hash(i*5.7)),x0=cos(a)*BUB.rx*r,y0=sin(a)*BUB.ry*r;
  let sp=260+380*hash(i*9.3),vx=cos(a)*sp*.9+(hash(i)-.5)*120,vy=sin(a)*sp*.7-260-160*hash(i*2.2);
  let x=cx+x0+vx*age,y=cy+y0+vy*age+520*age*age,rot=a+age*(6+8*hash(i*4.4))*(i%2?1:-1);
  let fade=1-sat((age-.9)/.7);
  alpha(fade,()=>at(x,y,()=>{let w=9+12*hash(i*8.8),h=5+8*hash(i*6.6);
   if(i%3===0)P('M0 -'+h+' L'+w+' '+h+' L-'+w+' '+h*.6+'Z',cols[i%6],2);else R(-w/2,-h/2,w,h,cols[i%6],2,2)},rot,1,.4+.6*Math.abs(cos(age*9+i))))
 }
}

// ---------------------------------------------------------------- the lake (dream when PALE>0)
function miniHouse(x,y){
 at(x,y,()=>{
  P('M-118 74 H124 L150 104 H-146Z',col('#8dbb50'),2);
  for(let i=0;i<4;i++)P('M'+(-120+i*62)+' 76 h31 l8 27 h-31Z',col('#b5d06a'),0);
  R(-80,0,160,76,col('#79b8b0'),3,4);P('M-96 4 L0 -58 L96 4Z',col('#1d4f55'),4);P('M-40 2 L0 -26 L40 2Z',col('#8fcac0'),1);
  E(0,-12,8,8,col(ivory),1);R(-10,32,20,44,col('#e0402c'),2,2);
  for(let s of [-1,1]){R(s*46-15,24,30,26,col('#f8d78f'),2,2);R(s*46-17,50,34,6,col('#c66a3a'),1,1)}
  R(62,-40,16,30,col('#b5543a'),1,2)
 })
}
function roundTree(x,y,s,pal){at(x,y,()=>{R(-6,-10,12,40,col('#6b4a2e'),3,2);E(0,-40,40,44,col(pal[2]),5);E(-14,-52,24,26,col(pal[3]),2);E(16,-30,24,22,col(pal[1]),2);E(-4,-62,14,14,col(pal[4]),1)},0,s)}
function fishShape(c1,c2){
 P('M-62 0 Q-28 -34 30 -18 Q52 -10 60 0 Q52 10 30 18 Q-28 34 -62 0Z',col(c1),4);
 P('M-58 0 Q-28 -20 20 -14 Q-6 -2 -58 0Z',col('#ffffff55'));
 P('M-60 0 L-96 -26 Q-88 0 -96 26Z',col(c2),3);P('M-10 -24 Q8 -44 22 -20Z',col(c2),2);P('M-6 20 Q8 34 16 18Z',col(c2),2);
 E(36,-5,6,6,col(ivory),1);E(38,-5,3,3,col(ink));
}
function splash(x,y,age,s=1){if(age<0||age>.7)return;let k=age/.7;
 alpha(1-k,()=>{for(let r=0;r<2;r++){let rr=(30+120*k)*(1+r*.5)*s;g.beginPath();g.ellipse(x,y,rr,rr*.22,0,0,TAU);g.strokeStyle=col('#e9fbff');g.lineWidth=5-2*r;g.stroke()}
 for(let i=0;i<8;i++){let a=-PI*(.15+.7*i/7),sp=170*s,px=x+cos(a)*sp*age,py=y+sin(a)*sp*age*1.5+380*age*age;E(px,py,7*s,9*s,col('#dff7fb'),1)}})}
function reeds(x,y,s,flip){at(x,y,()=>{for(let i=0;i<9;i++){let h=220+120*hash(i*3+x),a=(hash(i*7+x)-.5)*.5,lx=i*14;
 at(lx,0,()=>P('M-7 0 Q-10 '+(-h*.6)+' 4 '+(-h)+' Q10 '+(-h*.6)+' 8 0Z',col(cool[1+i%4]),3),a)}
 for(let i=0;i<3;i++)at(30+i*40,-200-40*hash(i+x),()=>{R(-7,-40,14,46,col('#7b4a2c'),7,2);L(0,-40,0,-60,col('#4b7a3a'),3)},(hash(i)-.5)*.3)},0,s,flip?-1:1)}
function lilyPad(x,y,s){at(x,y,()=>{P('M0 0 L40 -6 A60 22 0 1 1 30 10Z',col('#3f8b55'),3);P('M0 0 L26 -4 A40 14 0 1 1 20 6Z',col('#5fa863'),0)},0,s)}
// time: the lake's own clock. jumpAt: when the fish leaves the water.
function lake(time,jumpAt,boatOffset=0){
 R(0,0,1600,900,grad(0,580,col('#5fb9cf'),col('#bfe7de'),col('#ffeccb')));
 for(let [x,y,s] of [[180,110,.9],[1180,80,.7],[1460,210,1],[600,150,.55]])at(x+8*sin(time*.3+x),y,()=>P('M-151 0 Q-140 -40 -86 -39 C-72 -106 36 -117 61 -53 Q109 -64 126 -23 Q158 -24 181 0Z',col(ivory),6),0,s);
 P('M0 462 Q220 372 470 424 Q760 352 1040 414 Q1320 360 1600 424 V580 H0Z',col('#79ad95'),6);
 P('M0 512 Q300 444 620 494 Q980 434 1300 490 Q1460 466 1600 494 V580 H0Z',col('#4f8f78'),6);
 for(let i=0;i<16;i++){let x=40+i*104+30*hash(i),p=i%2?cool:greens;if(x>200&&x<420)continue;roundTree(x,540-10*hash(i*3),.8+.5*hash(i*5),p)}
 miniHouse(312,474);
 R(0,560,1600,22,col('#e9d29b'),0,3);
 R(0,578,1600,322,grad(578,322,col('#5ab7c6'),col('#2f88a0'),col('#226b84')));
 for(let j=0;j<8;j++){let y=606+j*40+j*j*2.4,w=90+j*22;
  for(let i=0;i<7;i++){let x=((i*263+j*97+time*(14+j*4))%1900)-150;R(x,y,w*(.7+.6*hash(i+j*7)),7+j*.9,col('#9fdbe0'),5,0)}}
 lilyPad(240,780,1.1);lilyPad(380,830,.8);lilyPad(1420,820,1);
 // the fish: same arc in the dream and in life
 let a=(time-jumpAt)/.92;
 splash(400,690,time-jumpAt,1);splash(600,700,time-jumpAt-.92,1.1);
 if(a>0&&a<1)at(mix(400,600,a),690-205*sin(PI*a),()=>fishShape('#ff8a2a','#e05a26'),-1.1+2.2*a,1.05,1.05);
 // the boat bobs; Dad fishes from it
 let bx=1010+boatOffset,by=720+7*sin(time*2.1),rock=.035*sin(time*1.6);
 at(bx,by,()=>{
  dadSeated(-60,104,.5,{hands:[[96,-418],[128,-440]],mood:1,lean:.02,carry:()=>{}});
  // rod and line
  let hx=-60+.5*112,hy=104-.5*430;
  L(hx-24,hy+34,330,-360,col('#6b4a2e'),6,3);L(330,-360,346,-372,col('#6b4a2e'),3);
  E(hx-4,hy+18,12,12,col('#9aa7a5'),2);
  g.beginPath();g.moveTo(346,-372);g.quadraticCurveTo(410,-200,430,62+4*sin(time*2));g.strokeStyle=col('#fffbe8');g.lineWidth=2;g.stroke();
  E(430,58+4*sin(time*2),12,12,col('#ea4320'),3);R(418,58+4*sin(time*2),24,8,col(ivory),3,1);
  P('M-250 -40 L250 -40 Q236 40 150 60 L-160 60 Q-236 40 -250 -40Z',col('#c2643a'),9);
  P('M-252 -42 L252 -42 L246 -24 L-246 -24Z',col('#e8a05e'),3);
  for(let k=0;k<2;k++)L(-210+k*12,-6+k*30,210-k*16,-6+k*30,col('#8b4527'),3);
  R(-30,-40,60,10,col('#7a3d22'),3,2);
 },rock);
 R(bx-300,by+40,600,30,col('#2f88a0'),12,0);R(bx-260,by+42,520,7,col('#9fdbe0'),4,0);
 reeds(-40,900,1.1,false);reeds(1660,920,1.0,true);
}

// ---------------------------------------------------------------- opening words: paper type hung on threads
function raisedWord(word,size,face,c,depth){
 g.save();g.font='900 '+size+'px '+face;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
 g.lineWidth=size*.19;g.strokeStyle='#97603f';cast(depth);g.strokeText(word,.7,1.65);cast(0);
 g.strokeStyle='#fff4cd';g.strokeText(word,0,0);g.fillStyle='#fdf8dc';g.fillText(word,0,0);g.fillStyle=c;g.fillText(word,0,0);g.restore()
}
function openingWords(){
 const line=D.lines[0],cfg=D.opening,words=line.text.split(/\s+/),time=Math.round(t*24)/24;
 let index=0;
 for(let row=0;row<3;row++){
  let big=row===2,face=big?'Garden':'Round',sz=big?112:72,chunk=words.slice(index,index+cfg.rows[row]);
  g.font='900 '+sz+'px '+face;
  let widths=chunk.map(w=>g.measureText(w).width),gap=big?30:20,total=widths.reduce((a,b)=>a+b,0)+gap*(chunk.length-1);
  let fit=Math.min(1,(big?1120:1050)/total),cursor=-total/2;
  for(let i=0;i<chunk.length;i++,index++){
   let str=chunk[i],w=widths[i],x=800+fit*(cursor+w/2),y=[122,222,345][row];cursor+=w+gap;
   let age=time-cfg.wordTimes[index],exit=ease(cfg.out+.035*index,cfg.out+.42+.035*index,time);
   if(age<=0||exit>=1)continue;
   let u=sat(age/(big?.3:.24)),p=1-(1-u)**3+sin(PI*u)*u*.2;
   let turn=.16*sin(10*age+index*.9)*Math.exp(-age*2.6),a=x+turn*30,b=y-(big?0:(1-p)*150)-620*exit*exit;
   let top=b-sz*.55;
   if(!big&&top>0){L(x,0,a,top,'#54271279',2,1);L(x-.6,0,a-.6,top,'#ffdc94',1)}
   let pop=big?p:1;
   at(a,b,()=>raisedWord(str,sz,face,big?'#a52021':'#103f40',big?6:4),big?.12*(1-u)*(index%2?1:-1):turn,fit*pop,fit*pop)
  }
 }
}

// ---------------------------------------------------------------- shot 1: Saturday, the shaggy lawn and the dream
const dadX=time=>1040+105*Math.max(0,Math.min(time,5.4)-3.35);
function cam(cx,cy,s,fn){at(800,450,()=>{g.translate(-cx,-cy);fn()},0,s)}
function yardWorld(neat){
 layer('sky',0,0,1600,900,sky);shortLawnExt();layer('yard',0,0,1600,900,yard);if(neat)g.drawImage(stripes(),0,0,1600,1070);layer('house',0,0,1600,900,porch,2.2);layer('garden',0,0,1600,900,garden)
}
function bubbleAt(x){return [x+190,330]}
function shotYard(){
 let x=dadX(t),[bx,by]=bubbleAt(x),f=ease(2.2,4.1);
 let s=Math.exp(mix(Math.log(5.1),Math.log(1.12),f)),cx=mix(bx,x-275,f),cy=mix(by,565,f);
 let bump=sat((t-4.55)/.32),tilt=.19*sin(PI*bump),pop=4.64,grow=ease(4.86,5.3);
 cam(cx,cy,s,()=>{
  yardWorld(false);
  g.drawImage(tallMain(),0,0,1600,1060);
  let cut=x+.55*150;
  g.save();g.beginPath();g.rect(cut+.55*160,0,2000,1000);g.clip();g.drawImage(tallStrip(),0,0,1600,1060);g.restore();
  let k=t<4.86?.14:.14+.86*grow+.12*sin(PI*sat((t-5.05)/.4));
  g.save();g.beginPath();g.rect(940,0,cut+.55*160-940,1000);g.clip();at(0,STRIP[1],()=>g.drawImage(tallStrip(),0,-STRIP[1],1600,1060),0,1,k);g.restore();
  const travel=(x-1040)/.55,stride=walkingPose(travel,144,46);
  const lean=.1-.06*sin(PI*bump)+.07*ease(5,5.45);
  // Transform both grips from the tilting mower into the leaning torso.
  const hands=[86,106].map(h=>{
   const dx=400+(h-400)*cos(tilt)-310*sin(tilt);
   const dy=288-(h-400)*sin(tilt)-310*cos(tilt)-stride.bob;
   return [dx*cos(lean)+dy*sin(lean),-318-dx*sin(lean)+dy*cos(lean)]
  });
  at(x,930,()=>{
   pushMower(tilt,travel/34);
   dad(0,0,1,{stride,lean,mood:t>4.6?-1:0,hands})
  },0,.55);
  g.drawImage(tallFront(),0,42,1600,1060);
  // the thought: three little circles lead up to a cloud with the lake inside
  if(t<pop+.06){
   let puff=1+.1*ease(pop-.04,pop+.06);
   trail([[x+44,516,8],[x+64,488,12],[x+92,456,16]],t<pop?1:0);
   PALE=.52;bubble(bx,by,puff,time=>lake(time,1.35),t);PALE=0
  }
  confetti(bx,by,t-pop-.04);
  if(t>pop&&t<pop+.5)for(let [px,py,r] of [[x+44,516,8],[x+64,488,12],[x+92,456,16]]){let a=(t-pop)/.5;alpha(1-a,()=>{for(let i=0;i<5;i++)E(px+cos(i*1.3)*a*60,py+sin(i*1.3)*a*50+80*a*a,r*.35,r*.3,'#fff6dc',1)})}
  if(t>4.95&&t<5.6){let a=(t-4.95)/.65;alpha(sin(PI*a),()=>at(x-4,930-.55*640+a*30,()=>P('M0 -14 Q9 0 0 8 Q-9 0 0 -14Z','#bfe8ff',2),0,1.4))}
 });
 if(t<4.55)openingWords()
}

// ---------------------------------------------------------------- shot 2: the crew mows
function siding(w){R(0,0,w,470,'#79b8b0');for(let y=14;y<460;y+=32){R(0,y,w,5,'#5d9c96');R(0,y+5,w,2,'#a7d6cc')}
 for(let x=180;x<w;x+=760){R(x,40,180,260,'#f0e2bf',6,6);R(x+14,54,152,232,'#30595f',4,2);L(x+90,54,x+90,286,'#f0e2bf',8);L(x+14,170,x+166,170,'#f0e2bf',8)}
 R(0,440,w,40,'#e8d3a8',0,6)}
function mowBack(){
 siding(2600);
 P('M0 470 H2600 V600 H0Z','#6b3f26',6);
 for(let i=0;i<900;i++){R(hash(i)*2600,480+hash(i+5)*110,6+10*hash(i+2),4,one(['#a96034','#633920','#cc8042']),2)}
 for(let i=0;i<9;i++)bush(140+i*300,470,150,120,i%2?cool:greens,140,40);
 for(let i=0;i<40;i++)plant(40+i*64+20*hash(i),560+16*hash(i*3),14+8*hash(i*7),one(petals));
}
function mowTall(){return bake('mowTall',2600,400,()=>{let pts=[];for(let i=0;i<5200;i++)pts.push([hash(i*3.3)*2600,140+hash(i*1.7)*260,i]);pts.sort((a,b)=>a[1]-b[1]);
 for(let [x,y,i] of pts){let k=(y-140)/260,h=(70+70*hash(i*11))*(.7+.5*k);blade(x,y,h,4+5*k,(hash(i*5)-.5)*h*.6,tallPal[Math.floor(hash(i*17)*6)],1.5+1.5*k)}})}
function mowShort(){return bake('mowShort',2600,400,()=>{
 R(0,0,2600,400,grad(0,400,'#8fb44c','#a9c75a'));R(0,140,2600,260,'#c6dc7a55');
 for(let i=0;i<3600;i++){flushEvery(400);let x=hash(i*3.3)*2600,y=8+hash(i*1.7)*392,h=(4+5*hash(i*4))*(.6+y/400);L(x,y,x+1.2,y-h,one(['#6c9a45aa','#b9d064aa','#88b14daa']),2.2+y/300)}})}
function bigMower(spin){
 // commercial walk-behind: two bars, a deck, a big rear wheel
 L(812,772,700,566,'#2b3b40',16,5);L(842,770,736,560,'#2b3b40',14,4);R(676,548,88,24,ink,10,4);L(700,600,740,596,'#8c9b98',6,2);
 R(868,664,150,100,'#2c3c42',18,7);R(880,646,126,28,'#45575c',12,3);R(892,684,70,12,'#6d8083',4,1);E(1000,700,10,10,honey,2);
 P('M780 760 Q790 730 860 728 L1080 730 Q1124 736 1126 790 L1126 846 L780 846Z','#1f6a5a',10);
 P('M786 758 Q796 740 860 740 L1078 742 Q1110 748 1114 770Z','#3c9a7f',1);R(788,812,336,14,honey,4,3);
 R(1088,780,40,30,'#173f3a',6,3);
 for(let [wx,wy,r] of [[830,850,52],[1092,866,30]])at(wx,wy,()=>{E(0,0,r,r,'#1c2f36',6);E(0,0,r*.62,r*.62,'#acbbaa',2);E(0,0,r*.26,r*.26,honey,1);L(cos(spin)*-r*.5,sin(spin)*-r*.5,cos(spin)*r*.5,sin(spin)*r*.5,ink,4)})
}
function mowing(){
 let u=t-5.6,off=u*170,tq=quant(t);
 let z=1+.045*ease(5.6,9.2);
 at(800,450,()=>{g.translate(-800,-450);
  layer('mowBack',-off,-60,2600,620,mowBack);
  g.drawImage(mowShort(),-off*1.15,500,2600,400);
  g.save();g.beginPath();g.rect(1100,0,600,900);g.clip();g.drawImage(mowTall(),-off*1.15,560,2600,400);g.restore();
  // clippings thrown out the back
  for(let i=0;i<26;i++){let a=(tq*1.8+hash(i))%1,x=790-a*260-hash(i*3)*40,y=812-sin(PI*a)*120*hash(i*5)-a*20;alpha(1-a,()=>leaf(x,y,18,8,a*9+i,greens[2+i%4],1))}
  const stride=crewStride(off*1.15,176,232,856,.84),oy=stride.y;
  at(560,oy,()=>{
   let h1=[(700-560)/.84,(560-oy)/.84],h2=[(742-560)/.84,(556-oy)/.84];
   arm(50,97,h1[0],h1[1],true,false);
   worker(true,Math.abs(t-7.6)<.06,stride);
   arm(-44,123,h2[0],h2[1],true,true)
  },0,.84);
  bigMower(off*1.15/52);
  g.save();g.beginPath();g.rect(1124,0,600,900);g.clip();g.drawImage(mowTall(),-off*1.15,760,2600,400);g.restore();
 },0,z)
}

// ---------------------------------------------------------------- shots 3 and 4: the walk is edged, then blown clean
function edgeLawn(){R(0,0,2600,580,grad(0,580,'#6f9f47','#9cbf55'));
 for(let i=0;i<6;i++)P('M'+(i*520-200)+' 0 h260 l260 580 h-260Z','#c9dc7a3a');
 for(let i=0;i<5000;i++){flushEvery(400);let x=hash(i*2.1)*2600,y=hash(i*4.3)*580,h=(4+5*hash(i))*(.5+y/580);L(x,y,x+1.2,y-h,one(['#5f8f40aa','#b9d064aa','#86b04caa']),2.4)}}
function walkSlab(){R(0,560,2600,360,grad(560,340,'#efe2c2','#e2d1ab'),0,6);
 for(let x=320;x<2600;x+=440){L(x,566,x-50,900,'#c5b38e',4);L(x+3,566,x-47,900,'#fff6dc',2)}
 for(let i=0;i<2200;i++)E(hash(i*1.3)*2600,570+hash(i*7.7)*330,1.3+hash(i)*1.8,1.2,one(['#c7b48f','#f9eed3','#b8a37c']))}
function runners(){return bake('runners',2600,200,()=>{for(let i=0;i<2000;i++){let x=hash(i*5.1)*2600,h=40+80*hash(i*2.9),lean=30+60*hash(i*8.1);
 flushEvery();let p=new Path2D();p.moveTo(x-4,30);p.quadraticCurveTo(x+lean*.4,30+h*.2,x+lean,30+h);p.quadraticCurveTo(x+lean*.3,30+h*.35,x+5,30);fill(p,tallPal[Math.floor(hash(i*3)*6)],1.6)}})}
function trimmer(x,y,spin){
 at(x,y,()=>{alpha(.55,()=>E(0,10,120,24,'#ffffff'));for(let k=0;k<2;k++)at(0,10,()=>L(-80,0,80,0,'#fff8e0',3),0,1,1);
  at(0,10,()=>{L(cos(spin)*-82,sin(spin)*-15,cos(spin)*82,sin(spin)*15,'#ffe9a8',3)});
  P('M-84 0 Q-80 -52 0 -58 Q80 -52 84 0Z','#f07f2e',6);E(0,-10,34,18,'#2c3c42',3)},0,1.2)
}
function edging(){
 let u=t-9.2,off=u*160,tq=quant(t),z=1+.045*ease(9.2,12.6),hx=930,hy=566+3*sin(tq*20);
 at(800,450,()=>{g.translate(-800,-450);
  layer('edgeLawn',-off,0,2600,580,edgeLawn);layer('walk',-off,0,2600,920,walkSlab);
  g.save();g.beginPath();g.rect(0,0,hx+10,900);g.clip();R(0,552,1600,12,'#6e4a2e',0,3);R(0,563,1600,4,'#3f2a1c');g.restore();
  g.save();g.beginPath();g.rect(hx-20,0,1400,900);g.clip();g.drawImage(runners(),-off,532,2600,200);g.restore();
  const stride=crewStride(off,172,190,802,.8),oy=stride.y,sx=470,sy=330;
  at(380,oy,()=>{let toL=(px,py)=>[(px-380)/.8,(py-oy)/.8];
   let a1=toL(mix(sx,hx,.12),mix(sy,hy,.12)),a2=toL(mix(sx,hx,.4),mix(sy,hy,.4));
   arm(50,97,a1[0],a1[1],false,false);worker(false,Math.abs(t-10.9)<.06,stride);
  },0,.8);
  L(sx,sy,hx,hy-30,'#2c3c42',14,5);L(sx+2,sy-2,hx+2,hy-32,'#6d8083',4);R(sx-40,sy-30,90,50,'#f07f2e',14,5);
  at(380,oy,()=>{let a2=[(mix(sx,hx,.4)-380)/.8,(mix(sy,hy,.4)-oy)/.8];arm(-44,123,a2[0],a2[1],false,true)},0,.8);
  trimmer(hx,hy,tq*40);
  for(let i=0;i<30;i++){let a=(tq*3+hash(i))%1,dir=hash(i*3)<.5?-1:1,x=hx+dir*(30+260*a*hash(i*5)),y=hy-10-260*a*hash(i*7)+380*a*a;alpha(1-a,()=>leaf(x,y,13,6,a*12+i,greens[1+i%5],1))}
 },0,z)
}
function nozzleX(u){return mix(560,1440,ease(.1,3.0,u))}
function blowing(){
 let u=t-12.6,tq=quant(t),z=1+.04*ease(12.6,15.9),nx=nozzleX(quant(u)),ny=724;
 at(800,450,()=>{g.translate(-800,-450);
  layer('edgeLawn',-260,0,2600,580,edgeLawn);layer('walk',-260,0,2600,920,walkSlab);R(0,552,1600,12,'#6e4a2e',0,3);R(0,563,1600,4,'#3f2a1c');
  for(let i=0;i<170;i++){let x0=hash(i*9.1)*1500+60,y0=590+hash(i*3.7)*290,rel=quant(u)-(ease(.15,3,0)*0);
   let tr=null;for(let k=0;k<=40;k++){if(nozzleX(k*.0825)>x0-110){tr=k*.0825;break}}
   let a=tr===null?-1:(quant(u)-tr)/.9;
   if(a>1)continue;
   if(a<0)at(x0,y0,()=>leaf(0,0,16,7,hash(i)*6,greens[1+i%5],1),0,1,.55);
   else{let x=x0+520*a+90*hash(i*2)*a,y=y0-170*a*hash(i*4)+260*a*a-60*a;alpha(1-a,()=>leaf(x,y,16,7,hash(i)*6+a*14,greens[1+i%5],1))}
  }
  for(let k=0;k<4;k++){let ph=(tq*2.4+k/4)%1;alpha(.6*(1-ph),()=>{g.beginPath();g.moveTo(nx+20+ph*80,ny-10+k*8);g.quadraticCurveTo(nx+120+ph*160,ny-40+k*14,nx+220+ph*240,ny-6+k*10);g.strokeStyle='#fffbe8';g.lineWidth=4;g.lineCap='round';g.stroke()})}
  const stride=crewStride(nx-560,217,200,813,.8),oy=stride.y;
  const wx=nx-420,bxh=nx-180,byh=ny-150+stride.bob*.4;
  at(wx,oy,()=>{let a1=[(bxh-40-wx)/.8,(byh-10-oy)/.8];arm(50,97,a1[0],a1[1],true,false);worker(true,Math.abs(t-14.2)<.06,stride)},0,.8);
  L(bxh,byh,nx,ny,'#f07f2e',30,6);L(bxh,byh-8,nx,ny-8,'#ffa25e',8);R(nx-8,ny-16,30,32,'#2c3c42',8,3);
  R(bxh-90,byh-60,130,90,'#2c3c42',22,7);R(bxh-78,byh-52,106,22,'#45575c',10,2);E(bxh-60,byh+12,12,12,honey,2);
  at(wx,oy,()=>{let a2=[(bxh+10-wx)/.8,(byh-30-oy)/.8];arm(-44,123,a2[0],a2[1],true,true)},0,.8)
 },0,z)
}

// ---------------------------------------------------------------- shot 5: the yard is done, Dad heads out
function neatShot(){
 let s=1.04+.04*ease(15.9,18.1),tq=quant(t),x=mix(160,1720,sat((t-16.25)/2.2));
 cam(800,560,s,()=>{
  yardWorld(true);
  if(t>16.25)at(x,930,()=>{
   dad(0,0,1,{walk:tq*TAU*2.1,amp:.5,lift:1.6,lean:-.03,mood:1,
    hands:[[36,-508],[70,-330]],
    behind:()=>{L(36,-508,-330,-830,'#6b4a2e',7,3);E(14,-488,14,14,'#9aa7a5',2);g.beginPath();g.moveTo(-330,-830);g.quadraticCurveTo(-360,-700,-340,-640);g.strokeStyle='#fffbe8';g.lineWidth=2;g.stroke();E(-340,-636,8,8,'#ea4320',2)},
    front:()=>{L(70,-330,70,-300,ink,4);R(26,-302,96,62,'#2f7d6b',8,5);R(26,-302,96,16,'#3c9a7f',6,2);E(74,-276,6,6,honey,1)}
   })
  },0,.55);
  g.drawImage(tallFrontNeat(),0,0,1600,1060);
  butterfly(560+60*sin(t*2.6),640+30*sin(t*4.1),.73)
 })
}
function tallFrontNeat(){return bake('neatFront',1600,1060,()=>{for(let i=0;i<2200;i++){let x=hash(i*1.9)*1600,y=962+hash(i*5.3)*70;if(!lawnTest(x,y))continue;blade(x,y,10+8*hash(i),3,(hash(i*2)-.5)*5,one(['#7fa947','#a8c85a','#93b84f']),1)}})}

// ---------------------------------------------------------------- shot 6: living the dream
function lakeShot(){
 let s=1.0+.05*ease(18.1,20.6);
 cam(820,470,s,()=>lake(t-18.1+.9,2.05))
}
function iris(){
 let k=ease(18.1,18.66),r=Math.max(4,2100*k*k);
 neatShot();
 g.save();g.translate(1470,560);g.clip(cloudPath(r,r*.66,11,.22));g.translate(-1470,-560);lakeShot();g.restore();
 at(1470,560,()=>{g.save();g.lineWidth=10;g.strokeStyle='#fff6dc';cast(8);g.stroke(cloudPath(r,r*.66,11,.22));cast(0);g.restore()})
}

// ---------------------------------------------------------------- end card: the same truck, facing right, by the lake
function truckR(end){
 layer('shore',0,0,1600,900,()=>{lake(3.3,99);R(0,690,1600,210,'#617276');R(0,690,1600,45,'#e4d2aa',2,5);for(let j=0;j<6;j++)R(322*j-46,859,176,8,'#efdfaa',2)},1.25);
 let v=-21*(1-ease(end,end+.62))+1730*sat((t-28.37)/1.64)**2;
 E(800+v,801,730,37,'#172a2b91',12);
 at(v,0,()=>{
  let bounce=2*sin((t-end)*4)+4*sin((t-end)*14)*(1-ease(end,end+.68));
  at(0,bounce,()=>{
   layer('truckR',0,0,1600,900,()=>{at(1600,0,chassis,0,-1,1);R(1087,397,370,160,ivory,20,1)});
   badgeLogo(1275,470,297,139);
   text(D.name,575,328,60,801,ink,'Garden',1.4);
   L(205,363,945,363,'#db9d45',3);
   responsive(D.phone,575,422,106,812,ink,true);
   responsive(D.website,575,500,63,770,wine,false);
  });
  for(let x of [348,1288])at(x,692,()=>wheel(-v/120));
  let b=ease(end,24),a=ease(26,28.4);
  butterfly(1600-(1628-534*b-394*a),110-60*sin(b*PI)+19*sin(t*3)*(1-b)+18*b-224*a,.82)
 })
}
