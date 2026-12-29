'use strict';
function picketFence(){
 for(let d of [-1,1]){
  let start=d<0?-360:1094;
  for(let y of [688,783])R(start,y,795,24,'#d2af8c',3,5);
  for(let j=0;j<15;j++)at(start+23+j*54,725,()=>{
    P('M-20 101V-77L0 -100L20 -77V101Z','#fff3cd',4);
    P('M-19 -75L0 -99V101H-19Z','#fffbe5');
    for(let y of [-26,63])E(1,y,3.1,3.1,'#a78d6d',1)
  });
 }
}
function signpost(){
 // Paint, routed edges, screw heads and the two hanging eyes.
 E(0,449,112,12,'#12332766',3);
 R(-28,-34,53,481,'#b5875c',3,7);R(-27,-34,39,478,'#fff5d1',3,4);R(-33,-35,64,16,ivory,2,4);
 P('M-33 -34L0 -58L31 -34Z','#ffd597',2);P('M-33 -34L0 -58L-1 -34Z',ivory,2);
 R(-55,6,472,40,'#ba885e',3,7);R(-57,1,474,35,cream,2,5);R(-54,3,469,7,ivory,2);
 for(let x of [0,393])E(x,18,5,5,'#ad8055',1);
 for(let x of [90,353])E(x,44,9,9,navy,1)
}
function agentPanel(){
 R(42,74,361,155,navy,7,9);
 R(40,69,361,154,ivory,6,3);
 R(47,76,347,140,'#086369',3,4);
 R(54,83,333,126,'#ffcf76',2,1);R(57,86,327,120,'#12535b',2);
 for(const x of [90,353])E(x,92,4,4,cream,2);
 text('FOR SALE',220,153,70,303,ivory,'Garden',3);
 for(const x of [90,353])E(x,211,6.5,6.5,goldenBrass,1)
}
const goldenBrass='#ffb842';
function soldPanel(){
 R(42,74,361,155,'#781929',7,8);
 R(40,69,361,154,ivory,6,3);
 R(47,76,347,140,'#db3430',3,4);
 R(54,83,333,126,'#ffaf5f',2,1);R(57,86,327,120,'#b61d27',2);
 text('SOLD',220,154,100,286,ivory,'Round',3);
 for(const x of [90,353])for(const y of [92,211])E(x,y,5,5,goldenBrass,2)
}
function flipAngle(){
 const u=Math.max(0,T-27.12);
 return -.123*go(26.23,26.42)+(PI+.123)*go(26.42,27.12)+.27*sin(9*u)*Math.exp(-2.58*u)
}
function saleSign(){
 layer('post',-131,-76,580,559,()=>at(131,76,signpost),1.85);
 const angle=flipAngle(),side=cos(angle);
 // The board turns around its centre on two hanging wire loops.
 const a=Math.max(0,T-26.77);
 const swing=.056*sin(7.6*a)*Math.exp(-2.15*a);
 const dx=-104*sin(swing),dy=104*(cos(swing)-1);
 const half=77*Math.abs(side),thick=13*Math.abs(sin(angle));
 for(const d of [-1,1]){
  const x=220+d*131.5;
  const end=x+dx+half*sin(swing),bottom=146+dy+d*131.5*sin(swing)-half*cos(swing)+14;
  L(x,44,end,bottom,'#643320',6);L(x-1,44,end-1,bottom,'#ffd58f',3)
 }
 at(220+dx,146+dy,()=>{
  if(thick>.05)R(-179,-half-thick*.5,362,2*half+thick,'#b88346',3,4);
  if(half>.3)at(-220,-146*Math.abs(side)+thick*.5,()=>{
   if(side<0)layer('sold',11,32,422,227,()=>at(-11,-32,soldPanel),2);
   else layer('agent',11,32,422,227,()=>at(-11,-32,agentPanel),2)
  },0,1,Math.abs(side))
 },swing)
}
// Capture the exact frame, including the lettering. Keep the whole print in
// view with a deep white lower margin and a lifted edge on the paper backdrop.
let negative;
function photograph(){
 if(T<exposure)return;
 if(!negative)negative=document.createElement('canvas');
 if(negative.width!==screenC.width||negative.height!==screenC.height){
  negative.width=screenC.width;negative.height=screenC.height
 }
 negative.getContext('2d').drawImage(screenC,0,0);
 R(0,0,1600,900,grad(0,900,'#236267','#0b414b','#082c39'));
 glow(375,20,1180,'#c6f4ed28');
 at(800,443,()=>{
  R(-621,-391,1242,794,'#cfbea4',5,22);
  R(-621,-395,1242,794,grad(-395,794,'#fffefa','#fffef9','#fffaf1'),4,3);
  R(-582,-356,1164,659,'#4b5048',2);
  const px=negative.width/1600;
  g.drawImage(negative,21*px,12*px,1558*px,876*px,-580,-354,1160,653);
  R(-580,-354,1160,653,'#ffdc9e0a');
  L(-578,300,578,300,'#fff',2);
  L(-616,396,616,396,'#ebdece',2)
 },-.027);
 g.save();g.globalCompositeOperation='overlay';g.globalAlpha=.21;
 g.fillStyle=window.fiberPattern;g.fillRect(0,0,1600,900);g.restore();
 alpha(.95*(1-go(exposure,exposure+.17)),()=>R(0,0,1600,900,'#fffbf2'))
}
