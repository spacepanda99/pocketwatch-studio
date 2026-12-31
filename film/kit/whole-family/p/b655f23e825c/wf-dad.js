const hash=i=>{let x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const sky1='#62bbce',olive='#7d8f4e',khaki='#cfa874',polo='#6f8fd8',dadSkin='#e9a06b',dadSkin2='#cf8656';
let PALE=0;
function hex(c){c=c.replace('#','');if(c.length===3)c=c.split('').map(z=>z+z).join('');return [0,2,4,6].map(i=>i<c.length?parseInt(c.slice(i,i+2),16):255)}
function col(c){if(!PALE)return c;let [r,gg,b,a]=hex(c),[R2,G2,B2]=[246,236,216],k=PALE;
 const h=v=>Math.round(v).toString(16).padStart(2,'0');return '#'+h(mix(r,R2,k))+h(mix(gg,G2,k))+h(mix(b,B2,k))+(a<255?h(a):'')}
function quant(time,fps=12){return Math.floor(time*fps)/fps}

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
