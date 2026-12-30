'use strict';
// The cast is built around a common pair of eye and shoulder pivots.
const navy='#142f42',dark='#452233',copper='#ad4726',salmon='#e86b41',skyBlue='#298b94';
function rod(x,y,u,v,w,c,d=4){at(x,y,()=>R(-w/2,-w/2,Math.hypot(x-u,y-v)+w,w,c,w/2,d),Math.atan2(v-y,u-x))}
const chalk='#fff7df', wool='#dae6df', slate='#415770', fur='#27384d', cherry='#d64227';
function ladder(w,h){
 for(let j=0;j<Math.floor(w/78);j++)R(j*78+40,4,15,h-8,'#c5d6d3',3,3);
 for(let v of [0,h-12]){R(0,v,w,15,'#afc3c6',4,4);R(0,v,w,5,ivory,2);for(let u of [0,w-35])R(u,v,35,16,navy,3,2)}
}
function bundle(x,y,w,h){
 R(x,y,w,h,navy,5,5);for(let i=0;i<4;i++)R(x+7,y+h*i/4+1,w-14,h/6,i%2?'#356685':'#517994',2);
 R(x+29,y,w-58,h,'#eed098',2,3);R(x+48,y,12,h,cherry);R(x+w-60,y,12,h,cherry);
 for(let i=0;i<3;i++)at(x+w/2+(i-1)*32,y+h*.52,()=>P('M-13 4L0 -9L13 4L8 8L0 0L-8 8Z',navy))
}
// Knee, boot, shoulder and glove pivots. The tether stays at the back of the vest.
function roofer(x,y,k,b,dir,grip,high=0,standing=false){
 at(x,y,()=>{
  let [ax,ay,bx,by]=grip;
  if(!standing){
   stroke('M-79 174Q-264 359 -425 304','#714325',13);stroke('M-79 174Q-264 359 -425 304',saffron,7);
   R(-455,291,58,31,navy,6,3);E(-425,301,17,17,'#d3dbcf',3);E(-425,301,8,8,navy)
  }
  let foot=standing?805:543;
  for(let j of [-1,1]){
   let hip=j*69, knee=standing?hip:j===1?136:-63, heel=standing?hip+j*18:j===1?120:-239;
   cuff(hip,338,knee,standing?586:453,jean,104,7);
   cuff(knee,standing?580:453,heel,foot-41,'#2b5f70',89,7);
   R(knee-39,(standing?577:455)-36,87,76,'#283e50',22,5);
   at(heel,foot,()=>{
    R(-43,-84,87,89,'#884027',14,6);R(-45,-44,142,58,'#9e4b28',18,5);
    R(-49,5,152,22,'#362835',6,3);
    for(let j=0;j<3;j++)L(9,-66+13*j,39,-67+13*j,cream,5)
   },!standing&&j===-1?-1.25:0)
  }
  arm(65,130,ax,ay,b,false);
  g.save();g.beginPath();g.rect(-270,-220,525,593);g.clip();worker(b,sin(4.2*t+Number(b))>.989);g.restore();
  if(!standing){E(-90,157,23,22,navy,3);E(-90,157,12,12,cream,3)}
  glove(ax,ay,high);
  arm(-58,116,bx,by,b,true)
 },0,dir*k,k)
}
function hammer(x,y,a,z=1){
 at(x,y,()=>{
  R(-11,-139,22,208,'#ab5528',6,4);R(-15,-13,30,93,'#d44622',5,4);
  P('M-80 -129L-80 -165Q-30 -180 14 -161H66V-121H17Q-25 -151 -80 -129Z','#435665',5);
  R(53,-169,25,55,'#acc0c3',3,3);L(2,-154,45,-154,ivory,3)
 },a,z)
}
