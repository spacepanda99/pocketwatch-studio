'use strict';
// Cut on a change of material. The wide shot keeps its own absolute clock.
function detailShot(){
 if(T>=7.25&&T<9.75)return liftDetail;
 if(T>=12.25&&T<14.625)return rollDetail;
 if(T>=17.5&&T<20.5)return fastenDetail;
 return null
}
function woodClose(){
 layer('woodClose',-250,-220,2100,1340,()=>{
  for(let i=0;i<6;i++){
   const y=i*230;
   R(0,y,2100,230,'#703f29');
   R(0,y,2100,225,grad(y,225,i%2?'#efb267':'#f0be78',i%2?'#da904c':'#edab63'),3,5);
   for(let j=0;j<48;j++){
    let a=rnd()*2100,b=y+8+rnd()*204;
    at(a,b,()=>stroke('M0 0 Q61 -8 140 -2 T339 -4',j%2?'#ac5d3159':'#fff3ba80',1.7))
   }
   const x=i%2?560:1390;
   L(x,y,x,y+225,'#6e4027',5);
   for(let dy of [39,187])for(let side of [-1,1])E(x+side*29,y+dy,6,6,'#86573b',2);
   at(900+cos(i*7)*740,y+118,()=>{
    for(let j=0;j<4;j++)E(0,0,72-j*19,20-j*5,j%2?'#e5a15b':'#b6743e')
   },-.042)
  }
 },1.2)
}
function mineralFace(id,old){
 const key='mineral'+id+old;
 layer(key,-16,-16,600,376,()=>at(16,16,()=>{
  const c=old?['#9b7b6c','#836458','#977669','#715749'][id]:['#23465d','#17435d','#24536b','#32647d'][id];
  R(0,4,550,312,old?'#4d322c':'#0b2334',5,10);
  R(0,0,550,307,c,5,3);
  P('M1 1H549L0 204Z','#ffebbb0d');
  seed=891+id*42;
  for(let j=0;j<900;j++){
   const x=4+rnd()*530,y=5+rnd()*295;
   R(x,y,3+rnd()*9,2+rnd()*4,j%2?'#fff1c724':'#01142438',1)
  }
  for(let j=0;j<17;j++)L(16+j*31,22,33+j*31,22,'#ffefcc63',2.8);
  L(5,300,544,300,old?'#bd8d70':'#57859b',3);
  if(old){
   if(id!==0)at(55*(id-1),0,()=>{
   stroke('M324 307L309 267L334 251L303 208L311 176','#4b302b',6);
   stroke('M310 268L282 259L266 236','#4b302b',3);
   });
   if(id===3||id===2)return;
   P('M0 188Q52 274 176 307H0Z','#452c29',4);
   P('M0 188Q75 288 176 307Q83 232 0 188Z','#f2c899',9);
   P('M0 188Q52 265 176 307Q72 291 0 265Z','#bd9074',6)
  }
 }),1.28)
}
function course(old){
 for(let row=2;row>=0;row--)for(let j=-2;j<=2;j++){
  if(row===0&&!j)continue;
  const x=499+j*555+(row%2)*278,y=245+row*270;
  if(x>1800||x< -840)continue;
  at(x,y,()=>mineralFace((row+j+4)%4,old))
 }
}
// Palm, four articulated leather fingers and contrast stitching on the cuff.
// The fingers point right before mirroring for the opposite hand.
function mitt(x,y,angle,size,side=1,grip=0){
 at(x,y,()=>{
  R(-990,-97,890,200,side>0?'#21857d':'#e26538',42,13);
  R(-990,52,882,46,'#15273840',22);
  R(-292,-98,34,194,'#f9ae45',6,5);R(-266,-97,22,193,'#fff2af',3,2);
  R(-134,-112,194,225,'#bf5926',60,12);
  R(-136,-117,185,215,'#f8a22a',57,6);
  for(let j=0;j<4;j++){
   let y=-115+55*j,len=[151,173,158,120][j]-grip*46;
   R(-14,y+5,len,56,'#be5a22',24,5);
   R(-14,y,len,53,grad(y,54,'#ffd164','#f8a72a'),24,4);
   L(len-68,y+12,len-68,y+39,'#df8623',3)
  }
  R(-212,-121,96,241,'#a54727',12,7);
  R(-203,-116,79,222,'#cf622c',8,3);
  for(let j=-100;j<100;j+=21)L(-189,j,-189,j+10,'#ffbd74',3);
  at(-88,29,()=>{
   R(0,0,184,84,'#be5d20',42,9);
   R(0,-6,184,77,'#ffc24d',37,4);
   L(118,5,118,53,'#df8623',3)
  },-.59-.34*grip)
 },angle,side*size,size)
}
function liftDetail(){
 const reach=go(7.25,7.96),peel=go(7.95,8.75),out=go(8.68,9.76);
 frame(788+53*go(7.25,9.75),450,1.035,()=>{
  woodClose();course(true);
  // The glove catches the curled corner, then lifts the whole worn tab.
  at(1049-477*out,244-690*out,()=>{
   at(-550,0,()=>{
    E(271,204,247,121,'#492f2538',16);
    mineralFace(1,true)
   },0,1,1-.25*peel);
   mitt(-538-692*(1-reach),230-58*peel+160*(1-reach),-.18,.89,1,peel)
  },.21*peel+.22*out);
  for(let i=0;i<14;i++){
   const f=go(8.57+i*.022,9.16+i*.023);
   if(f>0&&f<1)at(579+53*(i%8)+f*87*cos(i),422-120*sin(f*PI)+431*f*f,()=>R(0,0,12,9,i%2?'#865d4b':'#d5a879',1,2),f*8,1-f)
  }
 },-.058)
}
function rollDetail(){
 const u=go(12.22,14.66),x=-26+1674*u;
 frame(800,450,1.035,()=>{
  woodClose();
  R(-250,643,2100,590,'#1e485c',0,7);
  for(let y of [846,1025])for(let i=-180;i<1850;i+=54)L(i,y,i+21,y,'#dfddaa',3);
  R(-250,-180,x+246,915,'#235364',0,5);
  for(let y=-63;y<730;y+=179){
   L(-250,y,x-6,y,'#77999c',3);
   for(let i=-180;i<x-32;i+=54)L(i,y+14,i+21,y+14,'#dfddaa',3)
  }
  // A turning cylinder, wound layers at its lower end, and a travelling seam.
  at(x,0,()=>{
   R(-95,-262,190,991,grad(-240,980,'#406d76','#2a5b69'),4,20);
   let shade=g.createLinearGradient(-95,0,95,0);
   ['#092b40','#326b78','#5b9195','#285765','#102e3e'].forEach((c,i)=>shade.addColorStop(i/4,c));
   R(-95,-262,190,991,shade);
   for(let i=0;i<5;i++){
    let a=x/95+i*TAU/5;
    if(cos(a)>0)L(95*sin(a),-220,95*sin(a),719,'#a1c7c361',3*cos(a))
   }
   for(let j=0;j<9;j++)E(0,727,95-j*8,41-j*3.6,j%2?'#63868b':'#1b4656');
   E(0,727,32,14,'#e1b76f',2);E(0,728,22,9,'#472f25');
   mitt(8,232+.12*(x-800),1.34,1,1,.27)
  })
 },.091)
}
function fastenDetail(){
 const seat=go(17.51,18.28),slide=go(19.82,20.43);
 const hit=go(18.57,18.96)-go(18.99,19.27)+go(19.32,19.58)-go(19.61,19.88);
 const drive=.47*go(18.915,18.98)+.53*go(19.54,19.61);
 const lift=1-go(18.14,18.57)+go(19.75,20.25);
 frame(783+41*go(17.5,20.5),293,1.06,()=>{
  R(-250,-250,2200,1400,'#234f5a');
  course(false);
  at(499-130*(1-seat),245-737*(1-seat),()=>{
   mineralFace(3,false);
   mitt(56-826*go(18.3,18.86),171,-.28,.81,1,.45)
  },.139*(1-seat));
  // The face descends on the nail's centre and follows the shortening shaft.
  const headY=325-82*(1-drive);
  if(seat>.96)alpha(go(18.19,18.36),()=>{
   R(845,headY,16,337-headY,'#9bacae',4,4);
   E(853,headY+6,38,14,'#465961',5);E(853,headY,38,14,'#c1d6d0',4)
  });
  at(853+381*lift,headY+3-146*(1-hit)-560*lift,()=>{
   R(-25,-191,1027,70,'#91411f',18,12);
   R(-14,-193,968,49,'#e2893a',12,6);
   R(364,-204,537,89,'#b33025',22,6);
   for(let j=0;j<20;j++)R(385+j*25,-205,12,87,'#e85130',4,3);
   P('M-74 -26V-102Q-135 -220 -78 -413Q-5 -343 70 -268L75 -27Z','#334655',12);
   P('M-53 -48V-110Q-101 -240 -78 -413Q-32 -327 62 -260L62 -48Z','#758993',5);
   P('M-78 -413L-20 -288L-63 -324Z','#233748');
   R(-84,-73,168,69,'#30414d',10,7);R(-84,-59,168,55,'#bbd2d7',9,5);
   L(-72,-15,69,-15,'#eef0db',6);
   mitt(539,-158,.15,.96,-1,1)
  },-.21+.21*hit,.865);
  if(slide>0)for(let x of [-334,221,776,1331])at(x,72-601*(1-slide),()=>mineralFace(x<750?0:2,false))
 },-.064)
}
