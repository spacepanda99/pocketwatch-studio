'use strict';
const cap=(x,a,b)=>Math.min(b,Math.max(a,x));
const nudge=k=>1-Math.pow(1-sat(k),3);
function heading(){
 const line=D.lines[0],words=line.text.split(' '),elapsed=T-line.from+D.wordStarts[0];
 const out=go(line.to+.12,line.to+.95);
 if(out===1)return;
 at(-642*out,0,()=>{
  // A second gable echoes the house. Its ridge folds onto the word "roof".
  layer('book',0,0,665,890,()=>{
   R(95,119,79,135,'#a3372c',4,5);R(85,112,99,29,'#ed7142',4,5);
   P('M-18 193L270 62L563 199L563 713L290 798L-18 720Z','#113646',12);
   P('M-18 211L269 83L547 207V698L283 776L-18 707Z','#126364',6);
   g.save();g.setLineDash([9,8]);stroke('M-10 220L269 98L532 220V684L283 758L-14 688','#ffd980',3);g.restore();
   P('M-12 173L268 43L600 195L588 229L269 86L-12 213Z','#be3926',7);
   stroke('M-12 182L268 53L594 202','#ff8750',9);
   stroke('M-10 215L268 89L581 228',cream,6);
   E(272,152,38,38,cream,5);E(272,152,30,30,navy,4);
   L(242,152,302,152,cream,5);L(272,122,272,182,cream,5)
  },1.3);
  function row(a,b,y,size,w,col,face='Round',cx=267){
   g.font='900 '+size+'px '+face;
   let widths=words.slice(a,b).map(v=>g.measureText(v).width);
   const gap=size*.21,ratio=Math.min(1,w/(widths.reduce((x,y)=>x+y)+gap*(b-a-1)));
   let x=cx-(widths.reduce((x,y)=>x+y)+gap*(b-a-1))*ratio/2;
   widths.forEach((width,i)=>{
    let j=i+a,progress=nudge((elapsed-D.wordStarts[j]+.065)/.27);
    const ww=width*ratio;
    if(progress>0)at(x+ww/2,y+22*(1-progress),()=>{
     text(words[j],0,5,size,ww,navy,face,2);text(words[j],0,0,size,ww,col,face,1)
    },0,1,progress);
    x+=ww+gap*ratio
   })
  }
  row(0,3,240,70,461,ivory,'Garden');row(3,6,318,67,464,ivory);
  let u=nudge((elapsed-D.wordStarts[6]+.12)/.4);
  if(u)at(0,407,()=>{
   P('M-10 -53L559 -53L581 53L-10 66Z','#aa3021',6);P('M-10 -61L560 -61L577 42L-10 52Z','#dd4326',5)
   // The headline hangs off a course of small, overlapping shingle tabs.
   for(let j=0;j<10;j++){
    let flip=nudge((elapsed-D.wordStarts[6]+.12-.05*j)/.25);
    if(flip)at(j*56,-66,()=>{R(0,0,56,13,j%2?'#ac3425':'#ba3e23',2,2);L(2,1,54,1,'#ffbb68',1)},0,1,flip)
   }
  },-.012,1,u);
  row(6,9,403,91,505,'#fff0b8','Garden');
  row(9,11,541,78,203,ivory,'Round',151);
  const s=nudge((elapsed-D.wordStarts[11]+.12)/.34);
  if(s)at(384,538-30*(1-s),()=>{
   P('M-111 -53L100 -69L118 53L-94 65Z','#bb611e',6);
   P('M-112 -61L100 -77L111 43L-103 58Z','#ffbd39',6)
  },.036,s);
  row(11,12,529,111,184,navy,'Garden',382);
  row(12,14,657,83,461,ivory,'Garden')
 })
}
const W=757,H=237,rh=H/9;
function rowOfTiles(row,old){
 layer('course'+row+old,-6,-4,W+12,rh+12,()=>{
  seed=37897+row*948;
  let w=W/13;
  for(let j=-1;j<13;j++)at(6+w*(j+(row%2)*.5),4,()=>{
   tileFace(w-.7,rh+1.2,Math.floor(35*rnd()),old)
  })
 },3)
}
function roofing(age){
 // Every course has one address on the roof, from the distant view through the close-up.
 at(421,116,()=>{
  g.transform(1,0,226/237,1,0,0);
  g.save();g.beginPath();g.rect(0,0,W,H);g.clip();
  layer('deck',0,0,W,H,()=>{
   R(0,0,W,H,'#6c4228');
   for(let i=0;i<7;i++){
    R(0,i*36,W,35,i%2?'#dc9656':'#efb86c',0,1);
    for(let j=0;j<38;j++){
     let x=rnd()*W,y=i*36+rnd()*33;
     stroke('M'+x+' '+y+'q20 -3 43 0t45 0','#88462756',.9)
    }
    for(let x=55+(i%2)*115;x<W;x+=232){
     L(x,i*36,x,i*36+35,'#814825',1.5);E(x-6,i*36+13,2,2,navy)
    }
   }
  },2);
  for(let i=8;i>=0;i--){
   let v=go(11.98+.126*i,12.57+.126*i);
   if(v<1)at(W*v,i*rh-17*sin(PI*v),()=>{
    if(age<1)rowOfTiles(i,false);
    alpha(age,()=>rowOfTiles(i,true))
   },-.02*sin(PI*v))
  }
  let roll=go(13.38,14.66);
  if(roll>0){
   R(0,0,W*roll,H,'#2a515d',0,3);
   for(let j=0;j<6;j++)L(0,j*44+11,W*roll,j*44+11,'#62858a',1);
   for(let j=0;j<12;j++)for(let i=0;i<5;i++)if(j*64+16<W*roll)E(j*64+16,i*44+18,1.75,1.75,'#aec8bc');
   if(roll<1)at(W*roll,0,()=>{
    R(-16,0,32,H,'#183a4a',3,4);R(-12,0,20,H,'#54808a',3);R(-7,0,5,H,'#a6c0b9',3)
   })
  }
  for(let i=8;i>=0;i--){
   const v=go(14.45+(8-i)*.211,14.92+(8-i)*.211);
   if(v>0)at(0,i*rh,()=>rowOfTiles(i,false),0,1,v)
  }
  g.restore();
 });
 at(421,116,()=>{
  const u=1-go(11.92,12.16)+go(16.53,16.88);
  if(u>0)layerRidge(u,age*(1-go(12,13)));
  R(223,236,764,19,cream,2,4);R(224,241,763,6,'#ba8b54',1,1)
 })
}
function layerRidge(u,v){
 at(0,-14*(1-u),()=>{
  for(let i=0;i<14;i++)R(i*W/14,-11,W/14+1,18,v>.6?'#694c41':'#163e59',2,2);
  L(0,-10,W,-10,cream,1.1)
 },0,1,u)
}
function crew(){
 const strike=(offset)=>{
  let a=(T+offset)*1.62,phase=a-Math.floor(a);
  return ease(.28,.52,phase)*(1-ease(.57,.97,phase))
 };
 for(let i=0;i<2;i++){
  const dir=i?-1:1,k=.224,hit=strike(i*.32),z=go(12,13.3)-go(14.6,16.6);
  const x=(i?1080:790)+z*23,y=106+z*37;
  const work=1-go(11.6,12.05)+go(14.77,15.28);
  const hx=x+dir*k*(246+33*sin(T*3)),hy=y+k*(mix(360-33*cos(4*T),285+hit*110,work));
  at(x,y,()=>{
   roofer(0,0,k,!!i,dir,[144,433,(hx-x)*dir/k,(hy-y)/k]);
   if(work)at(hx-x,hy-y,()=>{hammer(0,0,1.23+hit*.87,.23*work);glove(0,0,0,.23)},0,dir,1)
  })
 }
}
function landscape(cx,cy,k,fall,winter){
 const cold=go(7.12,8.12)-go(8.98,9.93);
 R(0,0,1600,900,grad(0,705,'#459cb7','#99d8db','#ffe5ab'));
 alpha(fall,()=>R(0,0,1600,900,grad(0,700,'#e38760','#ffc77b','#fff2c7')));
 alpha(cold,()=>R(0,0,1600,900,grad(0,700,'#4c799d','#a7c9e0','#ffe6ca')));
 let tx=1325-(cx-520)*.38,ty=142+87*fall+41*cold;
 glow(tx,ty,482,'#fff1a1cf');E(tx,ty,76,76,'#fff4b2',4);
 for(let j=-1;j<7;j++)cloud(361*j-125-(cx-520)*.25+T*(5+j%3),103+118*(.5+.5*sin(j*4.5)),.51+.22*cos(j*8));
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
  alpha(fall,()=>R(0,0,1600,900,grad(0,380,'#b59937','#efbf55')));
  alpha(winter,()=>R(0,0,1600,900,grad(0,400,'#add5e2','#fffaf0')));
  layer('grass',0,0,1600,652,()=>{
   for(let i=0;i<2200;i++){let x=rnd()*1600,y=rnd()*650;L(x,y,x+6,y-4,'#fffbd85c',1.4)}
  },1)
 });
}
function flurry(winter,fall){
 if(fall>0)alpha(fall*(1-winter),()=>{
  for(let i=0;i<44;i++){
   let s=(T-6.2)*.44+i*.763,v=s-Math.floor(s);
   let x=1360+360*sin(i*13)-v*(800+300*cos(i))+76*sin(10*v+i);
   leaf(x,-61+1070*v,21+21*sin(i*91)**2,11,6*v+i,['#e65e22','#ffa41d','#d04420'][i%3])
  }
 });
 alpha(winter,()=>{
  for(let i=0;i<228;i++){
   let x=(i*383+3856-T*138+25*sin(T*4+i))%1680-40,y=((T*(157+i%13*13)+i*167)%985)-40;
   E(x,y,2+i%6,2+i%6,'#fff9ed')
  }
 })
}
function flyingLeaf(){
 const u=(T-10.21)/1.14;
 if(u<0||u>1)return;
 const scale=.42+16*Math.pow(sin(PI*u),5);
 at(1930-2290*u,262+389*u,()=>{
  cameo('sweeper',290,440,()=>{
   P('M0 182C-76 120 -211 -45 0 -189C160 -80 148 34 0 182Z',grad(-192,370,'#aed444','#398338','#17634a'),5);
   P('M0 182V-189C160 -80 148 34 0 182Z','#103f4466');
   for(let j=-1;j<2;j+=2)for(let i=0;i<5;i++)L(0,124-i*49,j*(56+30*sin(.73*i)),-i*49+54,'#effc9866',1.3);
   L(0,203,0,-175,'#d8d577',4,1)
  },0,0,1,0,1,3)
 },.62+1.4*u,scale)
}
function truck(when){
 const enter=go(when-.4,when+1.12),exit=go(28.68,29.93);
 if(!enter)return;
 let dx=1640-1608*enter-1690*exit;
 E(dx+760,830,710,35,'#112d4288',7);
 at(dx,63,()=>{
  layer('truck',0,0,1600,900,()=>{
   chassis();
   g.save();g.beginPath();g.rect(331,188,155,172);g.clip();
   at(395,289,()=>worker(true,false),0,-.456,.456);g.restore();
   L(643,374,1405,374,'#c88034',4)
  },1.36);
  alpha(go(when+.87,when+1.16)-go(28.79,29.03),()=>{
  text(D.name,1024,333,71,820,navy,'Garden',1);
  responsive(D.phone,1023,440,117,835,navy,true);
  // Descenders on a long domain need clearance over the rear wheel arch.
  const lowLetters=D.website.length>22 || /[gjqy]/i.test(D.website.slice(Math.floor(D.website.length*.60)));
  responsive(D.website,1023,lowLetters?526:539,65,828,wine,false);
  });
  for(let xx of [312,1252])at(xx,692,()=>wheel(dx/115))
 },0,.956)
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
function renderAt(seconds){
 t=T=cap(seconds,0,30);seed=71;
 let z=screenC.width/1600;g.setTransform(z,0,0,z,0,0);
 const when=D.graphics.find(c=>c.type==='end card')?.from??22.1;
 const drift=go(-1,5.95),pan=go(5.05,7.94),push=go(9.69,12.35);
 const back=go(16.64,19.19),wide=go(18.6,when+.14),curb=go(when-.91,when+1.11);
 const age=go(6.24,9.92)-go(12.68,13.96);
 const winter=go(7.35,8.23)-go(8.94,9.92),fall=go(5.97,7.09)-go(8.14,8.93);
 const cx=488+45*drift+588*pan-190*push-75*back+14*wide-56*curb+24*sin(PI*go(12.24,16.69));
 const cy=413-10*drift-98*pan-131*push+205*back+29*wide+244*curb+39*pulse(12.31,16.46);
 const k=.944-.093*drift+.227*pan+1.845*push-1.887*back-.184*wide-.345*curb+.19*pulse(12.12,16.84);
 landscape(cx,cy,k,fall,winter);
 frame(cx,cy,k,()=>{
  oak(.225+.57*go(5.46,10.04),fall,winter);
  still('foundation',house,1.45);
  roofing(age);
  still('trim',front,1.65);
  alpha(age,()=>{for(let d of [-1,1]){
   rod(421,112,421+d*240,356,27,'#6b554b');rod(421,127,421+d*240,371,14,ivory)
  }});
  alpha(winter,()=>{
   P('M419 102L1178 103L1407 348L666 348Z','#effaf7',4);
   for(let j of [-1,1])rod(421,103,421+j*242,354,21,ivory);
   R(974,26,137,17,ivory,8,4);
   for(let x of [420,1147])R(x-93,596+(x===420?27:0),186,10,ivory,5,3)
  });
  const fold=1-go(5.79,6.23)+go(10.71,10.85);
  if(fold>0)at(1300+98*(1-fold),335+381*(1-fold),()=>ladder(410,66),1.32,.96*fold,.96);
  if(fold>0)at(0,238,()=>{g.translate(0,-238);
   crew()
  },0,1,fold)
 });
 const later=T>10.78;
 const fx=(later?653:441)-(cx-531)*.36;
 const fy=873+Math.max(405-cy,0)*2.45;
 if(T<7.88||T>16.5)frame(cx,cy,k,()=>family(fx,fy,later));
 flurry(winter,fall);
 if(curb>0){
  let y=930-316*curb;
  R(0,y,1600,500,'#475f72');R(0,y-19,1600,44,'#f0cc99',4,5);
  for(let i=0;i<8;i++)R(i*242,y+193,127,9,cream)
 }
 if(T<D.lines[0].to+1)heading();
 flyingLeaf();
 if(!opt.has('clean')){graphicCards();truck(when)}
 tone();
 alpha(1-go(0,.19)+go(29.23,29.88),()=>R(0,0,1600,900,'#000'))
}
window.renderAt=renderAt;
window.warm=function*(){for(let s of [3.9,6.6,8,10.78,12.4,17,20,25])yield()=>renderAt(s)}
