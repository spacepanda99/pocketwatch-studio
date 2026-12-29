'use strict';
// A single set of addresses in the staggered roof grid. No other tiles move.
const pitch=226/237, tw=757/13, th=237/9;
const repair=[[6,9]].map(([r,c],j)=>{
 const u=(c+.5*(r%2))*tw,v=r*th;
 return {r,c,j,u,v,x:421+u+tw/2+(v+th/2)*pitch,y:116+v+th/2,
         lift:7.38,land:9.48}
});
function roofBase(){
 at(421,116,()=>{
  g.transform(1,0,pitch,1,0,0);
  g.save();g.beginPath();g.rect(0,0,757,237);g.clip();
  R(0,0,757,237,'#1a303e');
  for(let i=8;i>=0;i--)for(let j=-1;j<13;j++){
   const patch=repair.some(p=>i===p.r&&j===p.c);
   at((j+.5*(i%2))*tw,i*th,()=>{
    if(!patch)tileFace(tw-.5,th+1,Math.floor(35*rnd()));
    else{
     R(0,0,tw,th,'#9f5430',0,2);R(1,1,tw-1,th-2,'#e5a862');
     for(let n=0;n<4;n++)L(4+n*5,3+n*5,27+n*6,3+n*5,'#99522c91',.85);
     for(let x of [4,tw-6])E(x,7,1.6,1.6,'#663426')
    }
   })
  }
  g.restore()
 });
 for(let j=0;j<14;j++){
  R(421+j*757/14,105,757/14+1,18,'#163e59',2,2);
  L(422+j*757/14,106,421+(j+1)*757/14,106,cream,1)
 }
 R(644,352,764,19,cream,2,4);R(645,357,763,6,'#ba8b54',1,1);
}
// The loose tabs travel between two fixed resting places under the roofer's hands.
const tab=repair[0];
function tabPose(old){
 let q=old?go(tab.lift,8.35):1-go(8.82,tab.land);
 let lift=sin(PI*q);
 return {x:tab.x+(old?-37:2)*q,y:tab.y+(old?-37:33)*q-23*lift,rot:(old?.15:-.13)*q-.17*lift,
  shear:pitch*(1-.85*lift-.36*q),lift}
}
function paperTab(old){
 let {x,y,rot,shear,lift}=tabPose(old);
 if(old&&T>11.29){
  const liftOff=go(11.29,11.81);
  const {headX,headY}=bodyAt();
  x=mix(x,headX-37,liftOff);y=mix(y,headY+77,liftOff)-9*sin(liftOff*PI);
  rot+=1.23*liftOff;shear*=1-liftOff
 }
 at(x,y,()=>{
  g.transform(1,0,shear,1,0,0);
  if(lift>.01)alpha(lift,()=>R(-29,-6,60,25,'#17193562',3,6));
  layer('individual'+old,-38,-24,76,48,()=>at(38-tw/2,24-th/2,()=>{
   tileFace(tw-.45,th+1,old?5:2,old);
   if(old){
    stroke('M28 26l-3 -6 3 -4 -8 -8','#422833',2.5);
    P('M38 26L58 26V10Z','#392a38',2);
    P('M38 26L58 10Q42 20 37 7Z','#e7b165',3)
   }
  }),4)
 },rot)
}
function repairs(){
 layer('slate',390,71,1040,340,()=>at(-390,-71,roofBase),2.35);
 paperTab(true)
}
function ladderX(y){return 1290+(y-320)*.228}
function climbLadder(){
 for(let j=0;j<13;j++){
  const y=305+31*j,x=ladderX(y);
  rod(x-27,y,x+27,y,7,'#8da9b3',3);L(x-27,y-2,x+27,y-2,ivory,2)
 }
 for(let d of [-27,27]){
  rod(ladderX(280)+d,280,ladderX(696)+d,696,9,'#aac0cd',4);
  L(ladderX(280)+d-2,280,ladderX(696)+d-2,696,3,ivory,3);
  for(const y of [281,689])R(ladderX(y)+d-6,y-4,13,14,navy,3,2)
 }
}
function boots(x,y,rot){
 at(x,y,()=>{
  R(-11,-21,22,23,'#894127',4,3);R(-23,-10,34,11,'#ae5531',5,3);
  R(-24,-3,37,6,'#34283b',3,2);
  for(let j=0;j<3;j++)L(-12,-16+4*j,-5,-16+4*j,cream,1.5)
 },rot)
}
function bodyAt(){
 const ascend=go(4.63,6.14)-go(12.39,13.97),over=go(5.93,6.65)-go(11.83,12.56),kneel=go(6.32,7.18)-go(11.43,12.26);
 let headY=335-155*ascend-48*over+35*kneel;
 let headX=ladderX(headY+125)+19-57*over-39*kneel;
 return {ascend,over,kneel,headX,headY}
}
function fixRoof(){
 const {ascend,over,kneel,headX:x,headY:y}=bodyAt();
 const k=.225,step=ascend*5;
 const reach=go(7.02,7.56)-go(9.47,9.97);
 const lean=.12*kneel+.18*reach;
 const hipX=x,hipY=y+75;
 const dip=13*pulse(8.20,9.49);
 const faceX=hipX-74*sin(lean),faceY=hipY-74*cos(lean)+dip;
 const walk=go(5.92,6.67)-go(11.83,12.55);
 // Two contact points alternate on successive rungs. Rest the rear knee on the roof.
 function stride(j){
  const n=(step+j)/2;
  return 2*(Math.floor(n)+ease(.34,.94,n%1))-j
 }
 const tether='M1054 113Q'+(1054+faceX)/2+' '+(faceY+86)+' '+(faceX+26)+' '+(faceY+39);
 stroke(tether,'#593324',4);stroke(tether,golden,2);
 E(1054,113,6,6,navy,2);E(1054,113,3,3,cream);
 if(kneel)alpha(kneel,()=>E(x+13,297,73,9,'#17203870'));
 for(let j=0;j<2;j++){
  const d=j*2-1,offset=stride(j),on=go(5.89+j*.24,6.58+j*.24)-go(11.76-j*.2,12.45-j*.2);
  const climbY=519-31*offset;
  const footX=mix(ladderX(climbY)+d*10+8,x+d*18+(j?34:-3)*kneel,on);
  const footY=mix(climbY,320-25*kneel,on)-20*sin(on*PI);
  const kneeX=mix((hipX+footX)/2-15-10*cos(offset*PI),x+(j?7:-36),kneel);
  const kneeY=mix((hipY+footY)/2-6,y+114,kneel);
  rod(hipX+11*d,hipY,kneeX,kneeY,24,jean);
  rod(kneeX,kneeY,footX,footY-11,20,'#2b5c70');
  R(kneeX-11,kneeY-8,22,18,'#293d50',5,3);
  boots(footX,footY,j?kneel*1.12:0)
 }
 const old=tabPose(true),fresh=tabPose(false);
 const replace=go(8.31,8.82),release=go(9.44,9.98);
 const rest=go(6.44,7.35)-go(10.96,11.59);
 const shift=sin(PI*replace);
 let ax=mix(x-46,mix(old.x+21,fresh.x+17,replace)+6*release,rest);
 let ay=mix(y+76,mix(old.y+4,fresh.y+2,replace)-28*shift+7*release,rest);
 const tap=go(9.46,10.02)-go(10.02,10.24)+go(10.28,10.75)-go(10.75,10.94);
 const use=go(9.32,9.94)-go(10.94,11.54);
 const hammerAngle=1.97-1.2*tap-.62*(1-use);
 let bx=mix(x+16,1167,use),by=mix(y+75,255-19*tap,use);
 const retrieve=go(10.91,11.29),pack=go(11.29,11.81);
 ax=mix(ax,old.x+22,retrieve);ay=mix(ay,old.y+6,retrieve);
 ax=mix(ax,x-35,pack);ay=mix(ay,y+74,pack);
 const climbing=1-walk;
 for(let j=0;j<2;j++){
  const d=2*j-1,sy=286+(1-ascend)*85+14*cos(step*PI)*d;
  const sx=ladderX(sy)+d*26;
  if(!j){ax=mix(ax,sx,climbing);ay=mix(ay,sy,climbing)}
  else{bx=mix(bx,sx,climbing);by=mix(by,sy,climbing)}
 }
 // The shoulders and elbows share the head's forward pitch.
 function sleeve(near,hx,hy){
  let ox=faceX+(near?13:-12)+sin(lean)*27,oy=faceY+27;
  let dx=hx-ox,dy=hy-oy,dist=Math.max(1,Math.hypot(dx,dy));
  let bend=Math.min(30,Math.sqrt(Math.max(24,45*45-dist*dist*.25)));
  let ex=(ox+hx)/2+dy/dist*bend,ey=(oy+hy)/2-dx/dist*bend;
  cuff(ex,ey,hx,hy,'#d48a5a',14,3);
  cuff(ox,oy,ex,ey,'#de652f',21,4);
  cuff(mix(ox,ex,.82),mix(oy,ey,.82),ex,ey,'#fca35f',22,2)
 }
 sleeve(false,ax,ay);
 at(hipX,hipY,()=>{
  g.scale(1,1-dip/74);g.translate(0,-336);
  g.save();g.beginPath();g.rect(-248,-221,488,600);g.clip();
  worker(true,T>8.62&&T<8.74||T>11.28&&T<11.39);
  g.restore();E(-100,167,25,25,navy,2);E(-100,167,12,12,cream,2)
 },-lean,-k,k);
 if(T>11.45){
  const pouch=go(11.45,11.8);
  at(x-31,y+86,()=>{
   R(-22,-16,47,37,'#8f4124',5,3);
   R(-23,-18,48,9,'#cf7338',3,2);
   stitch('M-17 -7V15H19V-7','#efbb79',1,3);
   E(0,-6,3,3,golden,1)
  },0,1,pouch)
 }
 glove(ax,ay,2.08,k);
 sleeve(true,bx,by);
 if(walk>.01)at(bx,by,()=>hammer(0,0,hammerAngle,.185*walk),0,-1,1);
 glove(bx,by,2.12,k)
}
function crew(){
 climbLadder();
 paperTab(false);
 fixRoof()
}
