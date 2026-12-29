'use strict';
// A single set of addresses in the staggered roof grid. No other tiles move.
const pitch=226/237, tw=757/13, th=237/9;
const repair=[[3,8],[3,9],[4,9],[4,10],[5,8],[5,9]].map(([r,c],j)=>{
 const u=(c+.5*(r%2))*tw,v=r*th;
 return {r,c,j,u,v,x:421+u+tw/2+(v+th/2)*pitch,y:116+v+th/2,
         lift:5.27+j*.508,land:12.62-j*.55}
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
function oneTab(p){
 const old=T<p.land-.52;
 if(old&&T>=p.lift+.47)return;
 const q=old?go(p.lift,p.lift+.47):1-go(p.land-.52,p.land);
 const d=p.j%2?1:-1,arc=sin(q*PI),size=1-ease(.77,1,q)*.89;
 const dx=d*(68*q+arc*13),dy=-57*arc+17*q;
 if(q>0)at(p.x,p.y,()=>{g.transform(1,0,pitch,1,0,0);R(-28,-12,56,25,'#31233239')});
 at(p.x+dx,p.y+dy,()=>{
  g.transform(1,0,pitch*(1-q),1,0,0);
  layer('tab'+p.j+old,-35,-18,70,38,()=>at(35-tw/2,18-th/2,()=>{
   seed=113+p.j;
   tileFace(tw-.45,th+1,old?[2,5,8,14,20,10][p.j]:[4,2,0,5,2,1][p.j],old);
   if(old){
    stroke('M22 26l4 -7 -4 -2 9 -8','#432834',1.7);
    P('M39 26L58 26V14Z','#3c2a2e',1);
    P('M39 26L58 14Q43 18 41 11Z','#d2a371',1)
   }
  }),3)
 },d*(q*.49+arc*.26),size,size*(1-.27*arc))
}
function repairs(){
 layer('slate',390,71,1040,340,()=>at(-390,-71,roofBase),2.13);
 for(const p of repair){
  const u=go(8.04+(5-p.j)*.218,8.42+(5-p.j)*.218);
  if(u)at(p.x+pitch*th/2,p.y+th/2,()=>{
   g.transform(1,0,pitch,1,0,0);
   R(-tw/2,-th,tw,th,'#215359',1,1);L(-27,-2,27,-2,'#76a9a3',1);
   E(-23,-20,1.6,1.6,'#c6dccd');E(24,-20,1.6,1.6,'#c6dccd')
  },0,1,u)
 }
 for(let p of repair)oneTab(p);
}
function crew(){
 // The partners work inward from either side of the leak. Follow the active pair of tabs.
 const travel=go(5.76,7.67)-go(10.2,12.6);
 for(let i=0;i<2;i++){
  const d=i?-1:1,k=.237;
  const beat=(T*(i?4.32:4.8)+i*.33)%1;
  const hit=ease(.03,.46,beat)*(1-ease(.53,.98,beat));
  const s=sin(T*21+i*2),reach=sin(T*6.1+i);
  const coming=1-go(4.55,5.04),leaving=go(14.16,15.28);
  const x=(i?1185:910)+travel*37+reach*17+89*coming+(i?48:231)*leaving;
  const y=91+48*travel+6*cos(T*6+i)+5*hit+65*coming+80*leaving;
  const anchor=i?1169:803,sx=x-90*k*d,sy=y+157*k;
  const cord='M'+anchor+' 114Q'+(sx+anchor)/2+' '+(sy+38)+' '+sx+' '+sy;
  stroke(cord,'#58281c',3.7);stroke(cord,saffron,1.9);
  E(anchor,114,5,5,navy,2);E(anchor,114,2.7,2.7,cream);
  E(x-4,y+124,69,10,'#10253955');
  const hx=242+hit*45+reach*40,hy=208+hit*148;
  roofer(x,y,k,!!i,d,[188+47*reach,371+33*s,hx,hy],0,false,s);
  at(x+d*hx*k,y+hy*k,()=>{
   hammer(0,0,1.06+hit*1.19,.263);
   glove(0,0,0,.246)
  },0,d,1)
 }
}
