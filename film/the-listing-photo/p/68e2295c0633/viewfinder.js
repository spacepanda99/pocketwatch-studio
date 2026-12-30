'use strict';
function cropFraction(){return go(.62,1.67)}
function corners(x,y,w,h,n,col,weight,depth=2){
 for(const i of [0,1])for(const j of [0,1]){
  at(x+w*i,y+h*j,()=>{
   cast(depth);stroke('M0 '+n+'V0H'+n,col,weight);cast(0)
  },0,1-2*i,1-2*j)
 }
}
function finder(){
 const inShot=1-go(4.03,4.94);
 if(inShot<=0)return;
 const f=cropFraction(),x=58,y=198+f*246,w=1484,h=850-y;
 alpha(inShot,()=>{
  const shade='#08192cbd';
  R(0,0,1600,y,shade);R(0,y,x,h,shade);R(x+w,y,x,h,shade);R(0,850,1600,50,shade);
  for(let i=1;i<=2;i++){
   L(x+w*i/3,y,x+w*i/3,850,'#ffffff4a',1.6);
   L(x,y+h*i/3,x+w,y+h*i/3,'#ffffff50',1.6);
  }
  const ink=grad(y,h,'#fff4cc','#f2ebcd');
  for(let edge of [x,x+w])L(edge,y,edge,850,ink,3);
  for(let edge of [y,850])L(x,edge,x+w,edge,ink,3);

  corners(x,y,w,h,54,ivory,11);
  const gold='#ffcd53';
  R(732,y-8,136,16,gold,4,4);
  for(const dy of [-1,1])at(800,y+dy*23,()=>P('M-12 0L0 11L12 0Z',gold,2),0,1,dy);
  R(745,844,110,12,ivory,3,3);
  for(let edge of [x,x+w])R(edge-6,y+h*.5-40,12,80,ivory,3,3);
  // Small exposure ticks and a real paper camera silhouette in the lower margin.
  for(let i=-8;i<=8;i++)L(800+i*19,876,800+i*19,876-(i%4?6:14),i?'#e9efe5':gold,i?2:5);
  at(89,872,()=>{
   R(-23,-13,45,27,ivory,5);R(-9,-19,18,8,ivory,2);
   E(0,0,11,11,navy);E(0,0,7,7,cream);E(0,0,5,5,navy);E(16,-7,1.8,1.8,navy)
  },0,.84);

 })
}
function typeCut(str,x,y,size,w,face,kind){
 const f='900 '+size+'px '+face;
 g.font=f;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
 g.lineWidth=size*.135;g.strokeStyle='#10293b';cast(5);g.strokeText(str,x,y+size*.067,w);cast(0);
 g.strokeText(str,x,y,w);
 g.fillStyle='#90402e';g.fillText(str,x,y+size*.052,w);
 g.fillStyle=kind?grad(y-.43*size,size,'#fff3ac','#ffce54','#ff9948'):grad(y-.4*size,.91*size,'#ffffff','#fff5da','#ffcf94');
 g.fillText(str,x,y,w)
}
function hook(){
 const line=D.lines[0],words=line.text.split(' '),clk=T-line.from+D.wordStarts[0];
 const when=j=>clk-D.wordStarts[j],fade=1-go(line.to-.21,line.to+.04);
 if(fade<=0)return;
 function phrase(a,b,x,y,sz,width,face='Garden',gold=false){
  const ww=words.slice(a,b).map(s=>{g.font='900 '+sz+'px '+face;return g.measureText(s).width});
  const gap=.215*sz,k=Math.min(1,width/(ww.reduce((a,b)=>a+b,0)+(ww.length-1)*gap));
  const wid=(ww.reduce((a,b)=>a+b,0)+(ww.length-1)*gap)*k;
  let left=x-wid/2;
  ww.forEach((w,i)=>{
   const u=nudge((when(a+i)+.065)/.275);
   if(u)at(left+w*k*.5,y+22*(1-u),()=>{
    typeCut(words[a+i],0,0,sz,w*k,face,gold)
   },-.073*(1-u),1,u);
   left+=k*(w+gap)
  })
 }
 const swap=ease(2.68,2.91,clk);
 alpha(fade,()=>{
  alpha(1-swap,()=>at(-193,-508+43*cropFraction()-36*swap,()=>{
   const chars=Array.from(words[0].toUpperCase());
   const u=nudge((when(0)+.04)/.54),clipW=268*u;
   at(815,607,()=>{
    g.save();g.beginPath();g.rect(-clipW-9,-78,2*clipW+18,168);g.clip();
    const spacing=chars.map(ch=>ch==="I"?32:64);let cursor=-spacing.reduce((a,b)=>a+b,0)/2;
    for(let j=0;j<chars.length;j++){
     const q=nudge((when(0)+.035-.03*j)/.24);
     const middle=cursor+spacing[j]/2;cursor+=spacing[j];
     if(q)at(middle,(1-q)*24,()=>{
      typeCut(chars[j],0,0,111,65,'Round',true)
     },(1-q)*(j%2?-.29:.29),1,q)
    }
    g.restore();
    if(u){
     corners(-clipW,-67,2*clipW,134,25,'#123047',13);
     corners(-clipW,-70,2*clipW,134,25,'#fff2c8',8)
    }
   },-.025);
   phrase(1,3,1283,606,99,333);
   phrase(3,6,704,750,68,313);
   phrase(6,8,1164,744,98,556,'Garden',true)
  }));
  if(swap>0)alpha(swap,()=>at(-194,-460+34*(1-swap),()=>{
   phrase(8,10,990,587,108,713);
   phrase(10,12,994,727,150,772,'Garden',true);
   let u=ease(-.025,.34,when(11));
   if(u){g.save();g.beginPath();g.rect(594,773,810*u,75);g.clip();
    P('M613 828Q936 773 1357 793Q1367 795 1360 806Q960 784 613 828Z','#ed5936',4);
    stroke('M681 814Q979 784 1307 795','#ffc067',4);g.restore()}
  },-.03))
 })
}
