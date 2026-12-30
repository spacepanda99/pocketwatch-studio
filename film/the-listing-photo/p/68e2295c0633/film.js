'use strict';
const cap=(x,a,b)=>Math.min(b,Math.max(a,x));
const nudge=k=>1-Math.pow(1-sat(k),3);
function landscape(cx,cy,k){

 R(0,0,1600,900,grad(0,705,'#218ba8','#99d8db','#ffe5ab'));
 let tx=1355-(cx-800)*.38,ty=116;
 glow(tx,ty,482,'#fff1a1cf');E(tx,ty,76,76,'#fff4b2',4);
 for(let j=-2;j<7;j++)cloud(361*j-100-(cx-520)*.25+T*(7+j%3),103+118*(.5+.5*sin(j*4.5)),.51+.22*cos(j*8));
 const horizon=450+(586-cy)*k;
 at(0,horizon,()=>{
  for(let row=0;row<2;row++){
   let scroll=(cx-520)*(.26+row*.23);
   layer('hills'+row,-240-scroll,-450,2560,500,()=>at(240,450,()=>{
   for(let j=-1;j<12;j++){
   let x=j*280-135;
   at(x,12,()=>{
    P('M-360 8L-104 -158L0 -196L68 -135L266 -50L354 4Z',row?'#338476':'#559b95',5);
    P('M0 -196L-45 -140L-24 -112L-155 -38L-175 0L318 0L68 -135Z','#122e4d30');
    if(!row)P('M-96 -161L0 -196L68 -135L12 -151L-2 -135L-22 -165Z',cream,3)
   },0,1,.8+.5*sin(j*6.8+row*5)+.35*(1-row))
  }
  }),1); }
  R(0,0,1600,890,grad(0,447,'#679e46','#b5cf61','#7fa940'));
  layer('grass',0,0,1600,652,()=>{
   for(let i=0;i<2200;i++){let x=rnd()*1600,y=rnd()*650;L(x,y,x+6,y-4,'#fffbd85c',1.4)}
  },1)
 });
}
// The post and the truck share a curb. Only the truck's travel turns the wheels.
function truckPose(when){
 const {post,ground,scale}=curb();
 const u=sat((T-when)/2.16);
 const distance=1625*(1-u)**1.55;
 return {x:post+(1294+distance)*scale,y:ground+108*scale,k:scale,distance};
}
function truck(when){
 const {x,y,k,distance}=truckPose(when);
 if(T<=when || x-760*k>=1600)return;
 E(x,y-3*k,722*k,26*k,'#112d4288',6);
 at(x-790*k,y-814*k,()=>{
  layer('truck',0,0,1600,900,()=>{
   chassis();
   g.save();g.beginPath();g.rect(331,188,155,172);g.clip();
   at(395,289,()=>worker(true,false),0,-.456,.456);g.restore();
   L(643,374,1405,374,'#c88034',4)
  },1.36);
  // The truck carries its lettering for the full drive, including partial views.
  text(D.name,1024,333,71,820,navy,'Garden',1);
  responsive(D.phone,1023,440,117,835,navy,true);
  // Descenders on a long domain need clearance over the rear wheel arch.
  const lowLetters=D.website.length>22 || /[gjqy]/i.test(D.website.slice(Math.floor(D.website.length*.60)));
  responsive(D.website,1023,lowLetters?526:539,65,828,wine,false);
  for(let xx of [312,1252])at(xx,692,()=>wheel(distance/122))
 },0,k)
}
function graphicCards(){
 for(let card of D.graphics){
  const {from:a,to:b,type}=card;
  if(type==='end card'||T<=a||T>=b)continue;
  let state=go(a,a+.22)-go(b-.18,b);
  const right=type==='badge',logo=type==='logo';
  at(right?1342:logo?1405:403,right?128:758,()=>{
   const w=right?413:logo?263:669;
   R(-w/2,-88,w,176,navy,24,9);R(-w/2+7,-81,w-14,162,cream,19,3);
   if(logo)badgeLogo(0,0,208,122);
   else if(type==='contact bar'){
    text(D.phone,0,-30,81,611,navy);text(D.website,0,43,49,609,wine)
   }else{
    text(card.text||D.name,0,card.small?-26:0,64,w-54,navy,'Garden');
    if(card.small)text(card.small,0,40,45,w-56,wine)
   }
  },0,1,state)
 }
}
// One push toward the work, then one pullback. Settle before the truck enters.
const closeStart=24,exposure=28;
function curb(){
 return {post:123,ground:738,sign:.862,scale:.679}
}
function lens(){
 // Cut from the lifted shingle to the roofer finishing the same course.
 if(T>=9.75&&T<12.25){
  const u=go(9.75,12.25);
  return {x:1154+57*u,y:206+32*u,k:2.98+.20*u}
 }
 const push=go(4.04,6.14);
 const wide=go(21.13,closeStart);
 const down=go(5.6,12.3)-go(14.46,21.92);
 const detail=go(6.06,11.35)-go(16.44,20.89);
 return {
  x:mix(mix(792,878+84*down,push),796,wide),
  y:mix(mix(375,151+102*down,push),517,wide),
  k:mix(mix(.86,1.54+.138*detail,push),.774,wide)
 }
}
function lawn(){
 picketFence();
 for(const x of [-95,134,416,1122,1401,1672]){
  for(let i=-3;i<=3;i++){
   let xx=x+i*33;plant(xx,851,19+13*rnd(),one(petals));fan(xx,879,37+28*rnd())
  }
 }
}
function world(){
 const {x:cx,y:cy,k}=lens();
 const day=go(14.6,22.2);
 landscape(cx,cy,k);
 frame(cx,cy,k,()=>{
  oak(.773,0,0);
  still('foundation',house,1.59);
  const loose=roofing();
  still('trim',front,1.64);
  for(let args of loose)flyingTab(...args);
  const stairs=go(4.31,4.8)-go(22.36,22.94);
  if(stairs>0)at(1393-93*stairs,721-386*stairs,()=>ladder(410,66),1.32,.96*stairs,.96);
  const working=go(4.5,4.95)-go(22.24,22.73);
  if(working>0){
   alpha(working,crew)
  }
  layer('fence',-418,554,2460,366,()=>at(418,-554,lawn),1.32);
 });
 const {post,ground,sign,scale}=curb();
 const blend=go(21.13,closeStart);
 const sx=mix(800+(44-cx)*k,post,blend),sk=mix(k,sign,blend);
 const sy=mix(450+(380-cy)*k,ground-449*sign,blend);
 if(sx+448*sk>0)at(sx,sy,saleSign,0,sk);
 const y=ground+32*scale+205*(1-go(22.23,closeStart));
 if(y<920){
  R(0,y,1600,405,grad(y,295,'#304254','#536475','#28364b'));
  R(0,y-14*scale,1600,29*scale,'#e5b680',3,5);
  R(0,y-14*scale,1600,12*scale,'#ffedbf',2,2);
  for(let i=-3;i<12;i++){
   const x=post+i*302*scale;
   L(x,y-13*scale,x,y+12*scale,'#9e775e',2);
   R(x,y+174*scale,153*scale,10*scale,cream,1,2)
  }
 }
 if(day>0)alpha(day,()=>glow(1350,86,720,'#ffcb683a'));
}

function renderAt(seconds){
 const clock=cap(seconds,0,30);
 T=t=Math.min(clock,exposure);seed=71;g.reset?.();
 let z=screenC.width/1600;g.setTransform(z,0,0,z,0,0);
 const when=D.graphics.find(c=>c.type==='end card')?.from??closeStart;
 const detail=detailShot();
 if(detail)detail();
 else world();
 finder();hook();
 if(!opt.has('clean')){graphicCards();truck(when)}
 tone();
 T=t=clock;
 photograph();
 alpha(1-go(0,.19)+go(29,29.96),()=>R(0,0,1600,900,'#000'))
}
window.renderAt=renderAt;
window.warm=function*(){for(let s of [2.39,4.08,5.9,8.4,10.5,13,18.7,22,25,27.5,28.8])yield()=>renderAt(s)}
