'use strict';
// The cast is built around a common pair of eye and shoulder pivots.
const navy='#142f42',dark='#452233',copper='#ad4726',salmon='#e86b41',skyBlue='#298b94';
function rod(x,y,u,v,w,c,d=4){at(x,y,()=>R(-w/2,-w/2,Math.hypot(x-u,y-v)+w,w,c,w/2,d),Math.atan2(v-y,u-x))}
const chalk='#fff7df', wool='#dae6df', slate='#415770', fur='#27384d', cherry='#d64227';
function lock(x,y,s,r,c){
 at(x,y,()=>{
  P('M-21 -12Q-36 29 7 46Q3 39 4 29Q22 42 33 30Q14 27 24 -6Q21 -29 -2 -28Q-17 -29 -21 -12Z',c,2.6);
  P('M-20 3Q-19 30 7 46Q-2 33 1 14Z','#20375519')
 },r,s)
}
function fluff(x,y,w,h,c,pal,count=18){
 E(x,y,w,h,c,6);
 for(let j=0;j<count;j++){
  let a=j*TAU/count;
  lock(x+.85*w*cos(a),y+.82*h*sin(a),.73+.23*cos(15*j),a-1.38,pal[j%pal.length])
 }
}
function tennis(x,y,k=1,r=0){
 at(x,y,()=>{
  E(0,0,33,33,'#c9e331',4);P('M-32 -6Q-23 37 28 11Q17 36 -9 32Q-34 22 -32 -6','#8fb42e');
  stroke('M-27 -17C-6 -21 -5 16 -27 17M27 -16C7 -22 3 13 29 15',ivory,4);
  E(-4,-19,9,5,'#ffffa7')
 },r,k)
}
function shagHead(blink){
 let tufts=[chalk,ivory,'#f3f0da',wool];
 fluff(-6,-6,108,104,chalk,tufts,21);
 for(let j of [-1,1])at(90*j,-20,()=>{
  P('M-29 -50Q25 -71 42 -23Q68 34 22 94L17 74L0 96Q-31 67 -29 -50Z',slate,7);
  lock(13,35,1,.05,fur);lock(24,-6,.86,-.37,'#566d80')
 },-.22*j,j,1);
 E(-33,3,49,56,slate,4);
 for(let j of [-1,1]){
  let x=13+47*j;
  E(x,3,23,blink?3:26,blink?fur:'#fcfbec',2);
  if(!blink){E(x+4,1,17,21,'#29212a');E(x+10,-6,6,7,'#fff');E(x+1,10,3,3,'#d8e1cc')}
 }
 for(let j=-2;j<=2;j++)lock(j*32,-68+7*cos(j*3),1.05,j*.33,j===-1?wool:chalk);
 lock(2,-98,1.08,.51,ivory);lock(-49,-84,.89,.27,ivory);
 E(16,71,51,39,'#492a32',3);
 for(let j of [-1,1]){
  E(14+32*j,45,43,32,ivory,5);
  for(let m=0;m<3;m++)E(16+j*(31+9*m),46+m%2*7,2.7,3,'#958874')
 }
 P('M-15 26C-29 12 -4 3 16 3C60 3 62 21 29 39Q15 52 -15 26Z','#1e2e3c',5);
 E(3,15,11,5,'#91a2a4')
}
function dog(x,y,z,walk=0,tilt=0,ball=0,lower=0,dir=1){
 let ph=14*T, bob=7*cos(2*ph)*walk+3*sin(4*T);
 let blink=sin(5*T-.3)>.986, sit=go(24.76,25.41), watch=T>22?go(24.75,25.47):0;
 at(x,y,()=>{
  E(-5,-2,184,24,'#15233256',5);
  at(-116,-112+46*sit,()=>{
   cameo('wag',192,146,()=>{P('M75 36Q-30 58 -79 -34Q-2 -45 78 1Z',slate,5);fluff(-47,-13,34,31,ivory,[wool,chalk],8)},-76,-18)
  },.4+.41*sin(T*(T>19?14:8)));
  for(let i=0;i<4;i++){
   let front=i>1, a=ph+(i%2)*PI+(front?PI:0);
   let px=(front?65:-105+55*sit)+24*(i%2)+walk*39*cos(a),py=-22-38*walk*Math.max(0,sin(a));
   rod(front?52:-89,-102+(front?0:51*sit),px-8,py,42,i%2?chalk:wool,4);
   E(px,py,42,23,i%2?chalk:wool,4);
   for(let j=0;j<2;j++)L(px+8+j*11,py+8,px+11+j*11,py+17,'#94aaac',2)
  }
  at(0,bob,()=>{
   cameo('shag',388,301,()=>{
    fluff(-36,16,106,92,slate,[fur,slate,'#607789'],24);
    fluff(58,7,61,88,ivory,[chalk,ivory,wool],16);
    R(-23,-51,165,32,cherry,12,4);E(76,-15,20,23,honey,4);E(75,-17,11,13,'#fcdf77')
   },-9,-153+12*sit,1,-.3*sit);
   if(sit>0)alpha(sit,()=>{
    E(-91,-70,61,61,slate,6);
    lock(-106,-71,.81,.5,fur);
    E(-56,-25,47,22,chalk,4)
   });
   at(55+35*lower+8*watch,-258+131*lower-23*sit,()=>{
    cameo('wool'+blink,354,328,()=>shagHead(blink),0,0,1,0,1,1.9);
    if(ball)tennis(21,92,1.22,.33);else{
     let v=17+6*sin(12*T);
     R(-2,77,39,23+v,'#ff837d',17,3);L(17,78,17,84+v,'#b44848',3)
    }
   },tilt+.036*sin(T*4)-.27*watch)
  })
 },0,z*dir,z)
}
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
