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
   if(hash(i*23)<.12)tuft(x+3,y,h*.88,2+k*2,lean-8,tallPal[4])
  }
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
  dadLegs(walk,pose.amp??.42,pose.lift??1);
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
function lake(time,jumpAt,live=false){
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
 let bx=1010,by=720+7*sin(time*2.1),rock=.035*sin(time*1.6);
 at(bx,by,()=>{
  if(live){
  const bite=ease(28.16,28.46)*(1-ease(28.46,28.66));
  const lift=ease(28.46,29.11);
  const swing=sin((t-29.11)*9)*Math.exp(-3*Math.max(0,t-29.11))*ease(28.93,29.12);
  const hx=-4-12*lift,hy=-111-60*lift+7*bite;
  const lean=.02-.074*lift;
  // Rotate the grip points into Dad's local space so the rod tracks his hands.
  const grip=(dx,dy)=>{
   const x=2*(hx+60+dx),y=2*(hy-104+dy);
   return [x*cos(lean)+y*sin(lean),-x*sin(lean)+y*cos(lean)]
  };
  dadSeated(-60,104,.5,{hands:[grip(-9,10),grip(10,-10)],mood:1,lean});
  const tipX=346-156*lift+16*bite,tipY=-372-139*lift+58*bite;
  const hookX=430-215*lift+26*swing,hookY=58+4*sin(time*2)+15*bite-276*lift;
  const rod=new Path2D();
  rod.moveTo(hx-24+11*lift,hy+29);rod.lineTo(hx,hy);
  rod.quadraticCurveTo(mix(hx,tipX,.58)+22*lift,mix(hy,tipY,.5)-78*lift-46*bite,tipX,tipY);
  g.lineWidth=6;g.lineCap='round';g.strokeStyle=col('#6b4a2e');cast(3);g.stroke(rod);cast(0);
  E(hx-4,hy+18,12,12,col('#9aa7a5'),2);
  g.beginPath();g.moveTo(tipX,tipY);g.quadraticCurveTo(mix(tipX,hookX,.74),mix(tipY,hookY,.45),hookX,hookY);g.strokeStyle=col('#fffbe8');g.lineWidth=3;g.stroke();
  const floatY=hookY-52*lift;
  E(hookX, floatY,12,12,col('#ea4320'),3);R(hookX-12,floatY,24,8,col(ivory),3,1);
   splash(410,59,t-28.51,.74);
   if(lift>0){
    g.save();g.beginPath();g.rect(0,-600,550,659);g.clip();
    at(hookX,hookY,()=>{
     g.translate(-60,0);fishShape('#ff8a2a','#d94a24')
    },-PI/2+.17*sin(24*t)+.16*swing,1.04);
    g.restore()
   }
  }else{
  dadSeated(-60,104,.5,{hands:[[96,-418],[128,-440]],mood:1,lean:.02,carry:()=>{}});
  // rod and line
  let hx=-60+.5*112,hy=104-.5*430;
  L(hx-24,hy+34,330,-360,col('#6b4a2e'),6,3);L(330,-360,346,-372,col('#6b4a2e'),3);
  E(hx-4,hy+18,12,12,col('#9aa7a5'),2);
  g.beginPath();g.moveTo(346,-372);g.quadraticCurveTo(410,-200,430,62+4*sin(time*2));g.strokeStyle=col('#fffbe8');g.lineWidth=2;g.stroke();
  E(430,58+4*sin(time*2),12,12,col('#ea4320'),3);R(418,58+4*sin(time*2),24,8,col(ivory),3,1);
  }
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
const dadX=time=>1040+36*Math.min(time,5.6);
function cam(cx,cy,s,fn){at(800,450,()=>{g.translate(-cx,-cy);fn()},0,s)}
function yardWorld(neat){
 layer('sky',0,0,1600,900,sky);shortLawnExt();layer('yard',0,0,1600,900,yard);if(neat)g.drawImage(stripes(),0,0,1600,1070);layer('house',0,0,1600,900,porch,2.2);layer('garden',0,0,1600,900,garden)
}
function bubbleAt(x){return [x+190,330]}
function shotYard(){
 let x=dadX(t),[bx,by]=bubbleAt(x),f=ease(D.opening.wordTimes[D.opening.rows[0]+D.opening.rows[1]]-.32,4.32);
 let s=Math.exp(mix(Math.log(5.8),Math.log(1.12),f)),cx=mix(bx,905,f),cy=mix(by,565,f);
 let tq=quant(t),bump=sat((t-4.55)/.32),tilt=.19*sin(PI*bump),pop=4.64,grow=ease(4.86,5.3);
 cam(cx,cy,s,()=>{
  yardWorld(false);
  g.drawImage(tallMain(),0,0,1600,1060);
  let cut=x+.55*150;
  g.save();g.beginPath();g.rect(cut+.55*160,0,2000,1000);g.clip();g.drawImage(tallStrip(),0,0,1600,1060);g.restore();
  let k=t<4.86?.14:.14+.86*grow+.12*sin(PI*sat((t-5.05)/.4));
  g.save();g.beginPath();g.rect(940,0,cut+.55*160-940,1000);g.clip();at(0,STRIP[1],()=>g.drawImage(tallStrip(),0,-STRIP[1],1600,1060),0,1,k);g.restore();
  let slump=ease(5.0,5.45),jolt=-10*sin(PI*bump);
  at(x,930+jolt*.4,()=>{
   pushMower(tilt,tq*5);
   dad(0,0,1,{walk:tq*TAU*.85,amp:.3,lean:.1-.06*sin(PI*bump)+.07*slump,mood:t>4.6?-1:0,
    hands:[[90,-342],[104,-340]]});
  },0,.55);
  g.drawImage(tallFront(),0,0,1600,1060);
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
 if(t<4.75)openingWords()
}

// The stride follows distance across the lawn. During each planted half
// cycle the boot travels backwards at the same rate as the ground.
function landscaper(man,x,ground,dist,grips,tool){
 const phase=dist/355,step=phase%1,hip=ground-262+5*cos(phase*TAU*2);
 const lean=man?.14:.08;
 E(x,ground-1,154,16,'#21382949',5);
 for(let i=0;i<2;i++){
  const p=(step+.5*i)%1, swing=sat(2*p-1),lift=sin(PI*swing);
  const root=x+(i?-27:23),ax=root+355*(.25-p+ease(0,1,swing)),ay=ground-30-51*lift;
  const dx=ax-root,dy=ay-hip,len=Math.hypot(dx,dy);
  const bend=sqrt(Math.max(0,127**2-len**2/4));
  const kneeX=root+dx/2+bend*dy/len,kneeY=hip+dy/2-bend*dx/len;
  const denim=i?'#265666':'#133f4b';
  cuff(root,hip,kneeX,kneeY,denim,62,5);
  cuff(kneeX,kneeY,ax,ay,denim,55,5);
  at(ax,ay,()=>{
   P('M-31 -17H22L33 0Q73 1 71 25H-32Z',i?'#874528':'#502d21',4);
   R(-34,21,108,10,'#332825',4,2);R(-34,-23,66,13,'#47778a',3,3);
   for(let j=0;j<3;j++)L(13+6*j,-6+j*6,26+6*j,-10+j*6,'#fcc56f',3)
  },.25*sin(swing*TAU))
 }
 // The shoulders follow the lean. The hands stay locked to the tool.
 const topX=x+sin(lean)*208,topY=hip-cos(lean)*208;
 const reach=(i)=>{
  const [tx,ty]=grips[i];
  const sx=topX+(i?-43:25),sy=topY+(i?76:63);
  at(sx,sy,()=>arm(0,0,(tx-sx)/.65,(ty-sy)/.65,man,!!i),0,.65)
 };
 reach(0);
 at(topX,topY,()=>worker(man,Math.abs(t-(man?7.56:12.26))<.064,true),lean,.63);
 tool();
 for(const [gx,gy] of grips)glove(gx,gy,.27,.63);
 reach(1)
}
function gardenFence(){
 R(0,0,2600,435,grad(0,330,'#63bace','#ffe9ac'));
 for(let i=0;i<12;i++){
  const x=125+i*219;
  E(x,126,164,96+hash(i)*70,i%2?'#4b9478':'#7fa953',5);
  E(x-65,120,112,65,'#96bb61',3)
 }
 for(let y of [156,293])R(0,y,2600,39,'#cca679',3,5);
 for(let i=0;i<35;i++)at(38+i*78,88+12*sin(i*.62),()=>{
  P('M-34 32L0 0L34 32V302H-34Z','#f9e7bf',5);
  P('M0 0L34 32V302H26V36Z','#e6c695');
  for(let y of [73,203])E(0,y,4,4,'#a5794c',1)
 });
 R(0,325,2600,110,grad(325,110,'#236747','#194e38'));
 for(let i=0;i<13;i++)bush(70+i*210,331,139,61+hash(i)*58,i%2?greens:cool,76,35);
 for(let i=0;i<66;i++)sprig(12+i*40,416,38+rnd()*34,rnd()-.5,cool,3);
 R(0,401,2600,30,grad(401,30,'#a16a39','#603b2a'));
 for(let j=0;j<17;j++){
  R(j*161,400,158,22,'#c88d50',4,2);
  R(j*161,400,158,5,'#f4c585',2)
 }
 R(0,422,2600,9,'#315834')
}
// Layered folded blades. Their roots remain fixed as the deck runs over them.
function turf(w,h){
 R(0,0,w,h,grad(0,h,'#689841','#95bf50','#b5cf62'));
 for(let j=-1;j<8;j++)P('M'+(j*434)+' 0 h217 l-320 '+h+' h-217Z','#e0ed8c43');
 for(let i=0;i<5200;i++){
  let x=rnd()*w,y=rnd()*h,k=.45+y/h;
  L(x,y,x+4*k,y-8*k,one(['#e3e787a8','#44804885','#53893368']),2*k)
 }
}
function tuft(x,y,h,w,dx,c){
 let p=new Path2D();p.moveTo(x-w,y);p.quadraticCurveTo(x-w+dx*.3,y-h*.65,x+dx,y-h);
 p.quadraticCurveTo(x+w+dx*.24,y-h*.5,x+w,y);p.closePath();fill(p,c);
 p=new Path2D();p.moveTo(x,y);p.lineTo(x+dx,y-h);p.quadraticCurveTo(x+w+dx*.24,y-h*.5,x+w,y);fill(p,'#00383545')
}
// Staggered bands of folded paper grass. Short blades in front break up
// the baseline, taller ones behind them catch the light.
function rough(w,h,rows,edge=false){
 const shades=['#19533a','#286e39','#3e8739','#579a3a','#78af40','#a4c84e','#bed666'];
 const pitch=edge?8:11;
 for(let row=0;row<rows;row++){
  const y=h-(rows-1-row)*(edge?10:24);
  for(let i=0;i<w/pitch;i++){
   const x=i*pitch+rnd()*pitch,drift=sin(.029*x+row)*6;
   const height=(edge?59:82)*(1+.16*sin(.04*x)+.1*cos(.098*x))*(.65+.55*rnd());
   const base=y-rnd()*(edge?5:11);
   const tone=Math.floor(rnd()*2)+((row+1)%3);
   for(let j=-1;j<=1;j++){
    const dx=(j+rnd()-.5)*(edge?14:20)+drift;
    const len=height*(.59+.53*rnd());
    tuft(x,base,len,(edge?2.6:3.4)+rnd()*2.5,dx,shades[tone+j+1])
   }
   if(i%2===0)tuft(x+4,base,height*.88,1.7,drift+5,shades[5])
  }
 }
}
function clippings(x,y,dist,n,height){
 for(let i=0;i<n;i++){
  const p=(dist/163+hash(i))%1;
  const len=8+hash(4*i)*17;
  alpha(1-p*p,()=>at(x-p*(65+175*hash(i*5)),y-height*hash(i*8)*4*p*(1-p)+p*38,
   ()=>P('M0 0Q7 -6 '+len+' 2L3 6Z',tallPal[i%6],1),i+p*11))
 }
}
function tire(x,y,r,dist){
 at(x,y,()=>{
  for(let j=0;j<20;j++)at(0,0,()=>R(-7,-56,14,10,'#172b30',2),j*TAU/20);
  E(0,0,53,53,'#203538',4);E(0,0,39,39,'#45585a',2);E(0,0,33,33,'#ffefba',3);
  E(0,0,24,24,'#9eada0',2);
  for(let j=0;j<5;j++)E(17*cos(j*TAU/5),17*sin(j*TAU/5),4,4,ink);
  E(0,0,10,10,honey,3)
 },dist/r,r/56)
}
function deck(){
 // Handle frame, throttle cable and collection bag.
 P('M-310 -187L-212 -211L-81 -145L-111 -55L-274 -52Z','#173e40',8);
 P('M-295 -174L-228 -185L-127 -138L-146 -73L-268 -71Z','#305b58',3);
 for(let i=0;i<6;i++)L(-265+i*18,-144,-252+i*18,-90,'#46736d',6);
 for(let j of [0,46]){
  L(-367+j,-288,-124+j,-82,ink,15,4);L(-365+j,-291,-121+j,-85,'#93b4ac',5)
 }
 P('M-356 -288 Q-324 -139 -8 -146L-8 -150Q-316 -144 -350 -288Z','#27373c');
 R(-395,-304,112,27,'#19373e',12,5);
 R(-374,-316,82,12,'#f5ae2b',6,2);
 // Cooling slots, recoil housing, oil cap and pressed deck.
 R(-82,-201,200,116,ink,19,7);R(-62,-213,161,33,'#485c5e',9,3);
 R(-79,-197,199,52,grad(-196,56,'#ffb434','#e96224'),17,5);
 R(-26,-228,73,18,'#243a42',6,4);
 for(let j=0;j<7;j++)R(-56+j*18,-184,9,25,'#842f23',4,1);
 E(91,-170,14,14,cream,2);
 for(let j=0;j<4;j++)R(-56,-142+j*9,148,4,'#55706a',2,1);
 P('M-185 -46L-169 -90Q-151 -117 -91 -117H134Q186 -113 206 -59V-34H-185Z',grad(-118,80,'#43a17a','#137364','#0d464d'),9);
 R(-176,-70,378,15,'#ffc449',5,4);R(-190,-45,402,19,ink,6,3);
 for(let x of [-56,61])E(x,-92,6,6,cream,2)
}
function mowing(){
 const u=t-5.6,dist=u*268,off=dist*.81,x=367+dist-off,ax=x+514,ground=637;
 const close=ease(8.65,10.25);
 cam(mix(800,ax-72,close),mix(450,549,close),1+.77*close,()=>{
  layer('fence',-off*.43,0,2600,435,gardenFence);
  layer('cut',-off,423,3000,505,()=>turf(3000,505));
  E(ax-70,ground-2,301,29,'#29482662',6);
  // The leading edge of the swath disappears beneath the housing.
  g.save();g.beginPath();g.moveTo(ax+92,340);g.lineTo(ax+92,580);
  g.quadraticCurveTo(ax+127,630,ax+178,658);g.lineTo(1800,658);g.lineTo(1800,340);g.clip();
  layer('high',-off,362,3000,291,()=>rough(3000,291,6));g.restore();
  landscaper(true,x,ground,dist,[[ax-315,345],[ax-373,346]],()=>{
   at(ax,ground,()=>{
    layer('deck',-422,-349,674,377,()=>at(422,349,deck),1.7);
    tire(-139,-66,66,dist);tire(159,-48,48,dist)
   })
  });
  clippings(ax-219,604,dist,20,85);
  g.save();g.beginPath();g.moveTo(ax+201,450);
  g.quadraticCurveTo(ax+155,587,ax+185,684);g.lineTo(1800,684);g.lineTo(1800,450);g.clip();
  layer('fringe',-off,485,3000,190,()=>rough(3000,190,2));g.restore();
  layer('frontRow',-off*1.07,743,3100,208,()=>rough(3100,208,2))
 })
}

// One continuous cross-section of lawn and paving for edging and cleanup.
// The curb slopes toward the camera. All cutting coordinates follow it.
const slope=.054;
function seamY(x){return 608+slope*(x-1040)}
function border(){
 layer('fence',0,-94,2600,435,gardenFence);
 layer('borderGrass',0,328,2600,410,()=>turf(2600,410));
 g.save();g.transform(1,slope,0,1,0,seamY(0));
 // A very short fringe above the dark reveal of the freshly cut soil.
 R(0,-19,2600,31,grad(-19,31,'#4c3023','#845234','#462e20'));
 for(let i=0;i<1950;i++)R(rnd()*2600,-13+rnd()*15,2+rnd()*7,1+rnd()*3,one(['#976342','#b18254','#362917']),1);
 R(0,-24,2600,12,'#345f2d',1,2);
 for(let i=0;i<1600;i++){
  const x=i*1.64;
  tuft(x,-13-3*rnd(),9+9*rnd(),3,(rnd()-.5)*7,one(tallPal))
 }
 // Bevel the walk so the exposed edge stays legible in the wide shot.
 R(0,0,2600,410,'#9f805f');
 for(let j=-1;j<=8;j++)at(j*386,0,()=>{
  P('M8 0H377Q386 0 385 11L338 405H-50L0 11Q1 0 8 0Z',grad(0,398,j%2?'#dac49e':'#e4d0ad','#f2deba','#fff1cf'),3);
  P('M2 11Q3 1 10 1H376Q384 1 383 11L379 15H3Z','#fff0c9');
  L(5,15,379,15,'#c2a27b',2);L(384,11,336,404,'#b29069',4);
  L(6,14,-43,403,'#fff1d3',3)
 });
 for(let i=0;i<2600;i++)E(rnd()*2600,18+rnd()*370,rnd()*2.6,1+1.4*rnd(),one(['#b579453d','#ffffefa6','#9e6a4633']));
 g.restore()
}
function edgeDisc(x,y,dist){
 // Keep the guide tire on top of the walk, and tuck the bottom
 // of the steel blade into the groove behind the paving lip.
 at(x,y,()=>{
  E(-38,10,148,10,'#51362054',5);
  tire(-114,-22,36,dist);
  g.save();g.beginPath();g.rect(-160,-140,270,140);g.clip();
  at(0,-49,()=>{
   E(0,0,62,62,'#273e40',3);E(0,0,59,59,'#e0ece1',2);
   E(0,0,53,53,grad(-53,106,'#91a9ae','#b6cac6','#778f94'));
   at(0,0,()=>{
    for(let j=0;j<3;j++)at(0,0,()=>{
     P('M-7 22L-16 46Q1 53 16 46L7 22Z','#425c62');
     P('M-21 31L-33 34L-32 29L-21 18Z','#e6f0e2')
    },j*TAU/3)
   },dist/14);
   P('M-86 12A86 86 0 0 1 86 12L67 14L61 -1L-63 -1L-75 32L-97 30Z','#9b3a21',5);
   P('M-82 6A82 82 0 0 1 82 6Z',grad(-78,86,'#ffc941','#f98520','#df521b'),6);
   P('M-72 -12Q-45 -85 30 -63Q-37 -76 -72 -12Z','#fff5ad');
   P('M-79 3H79V12H-83Z','#8f351d',2);
   for(let i=0;i<3;i++)L(16+i*13,-40,10+i*13,-27,'#aa421f',5,1);
   L(-114,27,-14,-1,ink,16,4);L(-111,23,-19,-4,'#789b92',4);
   E(-114,27,9,9,honey,2);E(0,0,28,28,ink,4);E(0,0,19,19,'#a7bcb4',3);
   E(0,0,10,10,gold,2);L(-4,3,4,-3,'#804219',3)
  });
  g.restore()
 },Math.atan(slope))
}
// Each clipping starts at the blade, arcs back and lands in world space.
// The blower picks up the very same pieces in the next shot.
function cuttings(off,bladeX,air=-500,airborne=false){
 for(let i=0;i<485;i++){
  const root=5*i+hash(i)*5,travel=61+hash(2*i)*134;
  const age=(bladeX-root)/travel;
  if(age<0 || (age<1)!==airborne)continue;
  const p=sat(age),landing=root-travel*(.53+hash(i*7)*.51);
  const x=mix(root,landing,p)-off;
  const y=seamY(x+off)-7+(.15+hash(i*11))*119*p*p-4*p*(1-p)*(28+hash(i*3)*89);
  const gust=sat((air+100-x)/435);
  if(gust>=1 || x>1650 || (x<-28 && !gust))continue;
  const length=8+12*hash(i*13),angle=hash(i)*TAU+6*p+gust*11;
  alpha(1-gust,()=>at(x+gust*(590+110*hash(i*9)),y-4*gust*(1-gust)*(43+96*hash(i*7))+131*gust*gust,()=>{
   P('M0 0 Q5 -3 '+length+' 0 L2 4Z',tallPal[1+i%4],.7)
  },angle))
 }
}
function edging(){
 const u=t-11.34,dist=u*274,off=dist*.56,x=404+dist-off,hx=x+524;
 const push=ease(11.68,13.34);
 const hy=seamY(hx+off),feet=seamY(x+off)+61;
 cam(mix(800,hx-73,push),mix(450,hy-33,push),1.03+.86*push,()=>{
  layer('border',-off,0,2600,910,border);
  g.save();
  g.transform(1,slope,0,1,0,seamY(off));
  // Only grass ahead of the moving cutter is long enough to overhang.
  g.beginPath();g.moveTo(hx+11,-132);g.lineTo(1800,-132);g.lineTo(1800,15);g.lineTo(hx-3,15);g.closePath();g.clip();
  layer('untrimmed',-off,-140,2600,144,()=>rough(2600,144,4,true));
  g.restore();
  cuttings(off,hx+off);
  const height=hy-49-feet;
  landscaper(false,x,feet,dist,[[x+192,feet-312],[x+63,feet-320]],()=>{
   at(x,feet,()=>{
    L(-55,-380,524,height,'#28454a',21,4);L(-52,-385,519,height-6,'#cce0d2',8);
    at(-23,-368,()=>{
     R(-85,-36,120,77,ink,16,5);R(-72,-39,91,64,'#e6672e',14,4);
     for(let k=0;k<4;k++)R(-57+14*k,-25,7,36,'#883820',3,1)
    },.46);
    L(25,-342,95,-306,ink,31,4);
    L(140,-280,161,-320,ink,13,3);L(161,-320,221,-299,ink,21,3);L(221,-299,210,-246,ink,13,3);
    L(406,height-61,524,height,'#145c5a',30,4);
    L(415,height-64,504,height-18,'#40a38a',6);
    for(let k=0;k<4;k++)L(450+k*9,height-48+k*4.5,444+k*9,height-38+k*4.5,ink,3)
   });
   edgeDisc(hx,hy,dist)
  });
  cuttings(off,hx+off,-500,true)
 })
}

function nozzleX(u){return mix(266,1720,ease(-.37,2.47,u))}
function blowing(){
 const u=t-13.49,nx=nozzleX(u),ny=709+13*sin(8*u);
 const x=nx-446,off=u*136;
 const scroll=330+off;
 layer('border',-scroll,0,2600,910,border);
 cuttings(scroll,Infinity,nx);
 for(let k=0;k<4;k++){
  const ph=(u*2.4+k/4)%1;
  alpha(.6*(1-ph),()=>{g.beginPath();g.moveTo(nx+20+ph*80,ny-10+k*8);g.quadraticCurveTo(nx+120+ph*160,ny-40+k*14,nx+220+ph*240,ny-6+k*10);g.strokeStyle='#fffbe8';g.lineWidth=4;g.lineCap='round';g.stroke()})
 }
 const dy=seamY(x+scroll)-585;
 landscaper(true,x,649+dy,off+nx-200,[[x+201,363+dy],[x+116,371+dy]],()=>{
  at(x,dy,()=>{
   L(184,422,380,ny-46,ink,46,5);
   L(181,411,370,ny-51,'#4c6863',12);
   L(366,ny-61,446,ny,'#f07f2e',47,5);
   L(371,ny-69,448,ny-10,'#ffb43b',9);
   at(442,ny,()=>R(-12,-33,30,64,ink,8,3),.58);
   R(90,354,141,79,ink,22,4);R(110,376,96,61,'#92bc53',12);
   R(66,391,173,94,'#dc6227',24,7);
   E(147,436,66,66,'#fb9a35',4);E(147,436,49,49,ink,5);
   for(let j=-3;j<=3;j++)L(147-sqrt(1800-144*j*j),436+12*j,147+sqrt(1800-144*j*j),436+12*j,'#59746e',5)
  })
 })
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
// One lakeside shot under the whole end card. The camera rises back
// from the road as the truck leaves, then follows the catch.
function lakeShot(){
 const park=ease(18.94,20.14)*(1-ease(27.35,28.68));
 const close=ease(27.61,29.28);
 const scale=1.06+.07*ease(18.1,20.42)+.34*close+.09*park;
 cam(mix(831,1034,close)+96*park,467+127*park+15*close,scale,()=>lake(t-17.2,1.46,true));
 if(park>0){
  const curb=900-210*park;
  R(0,curb,1600,215,'#617276');R(0,curb,1600,45,'#e4d2aa',2,5);
  for(let j=0;j<6;j++)R(322*j-46,curb+169,176,8,'#efdfaa',2)
 }
}
function iris(){
 let k=ease(18.1,18.66),r=Math.max(4,2100*k*k);
 neatShot();
 g.save();g.translate(1470,560);g.clip(cloudPath(r,r*.66,11,.22));g.translate(-1470,-560);lakeShot();g.restore();
 at(1470,560,()=>{g.save();g.lineWidth=10;g.strokeStyle='#fff6dc';cast(8);g.stroke(cloudPath(r,r*.66,11,.22));cast(0);g.restore()})
}

// ---------------------------------------------------------------- end card: the same truck, facing right, by the lake
function truckR(end){
 const arrive=sat((t-18.97)/(end-18.97)),depart=sat((t-26.94)/1.51);
 const v=-1610*(1-arrive)**2*(1+.77*arrive)+1610*depart**2*(1.68-.68*depart);
 if(Math.abs(v)>1600)return;
 const dy=210*(1-ease(18.94,20.14)*(1-ease(27.35,28.68)));
 E(800+v,801+dy,730,37,'#172a2b91',12);
 at(v,dy,()=>{
  const bounce=4*sin(arrive*18)*(1-arrive)-2*sin(depart*12)*depart;
  at(0,bounce,()=>{
   layer('truckR',0,0,1600,900,()=>{at(1600,0,chassis,0,-1,1);R(1087,397,370,160,ivory,20,1)});
   badgeLogo(1275,470,297,139);
   text(D.name,575,328,60,801,ink,'Garden',1.4);
   L(205,363,945,363,'#db9d45',3);
   responsive(D.phone,575,422,106,812,ink,true);
   responsive(D.website,575,500,63,770,wine,false);
  });
  for(let x of [348,1288])at(x,692,()=>layer("rolling", -132,-132,264,264,()=>at(132,132,()=>wheel(0)),1.6),v/122);
 });
 if(t>=end){
  let b=ease(end,24),a=ease(25.66,27.24);
  butterfly(1600-(1628-534*b-394*a),110-60*sin(b*PI)+19*sin(t*3)*(1-b)+18*b-224*a,.82)
 }
}
