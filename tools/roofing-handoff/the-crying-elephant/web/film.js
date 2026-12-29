'use strict';
const cap=(x,a,b)=>Math.min(b,Math.max(a,x));
function landscape(cx,cy,k,fall,winter){
 const night=nightLevel(),dawn=4*night*(1-night);
 R(0,0,1600,900,grad(0,705,'#459cb7','#99d8db','#ffe5ab'));
 alpha(fall,()=>R(0,0,1600,900,grad(0,700,'#e38760','#ffc77b','#fff2c7')));
 alpha(dawn,()=>R(0,0,1600,900,grad(0,548,'#bd6981','#ff995b','#ffdf9e')));
 alpha(night,()=>R(0,0,1600,900,grad(0,655,'#0b1644','#33447b','#90648b')));
 alpha(night,()=>{const mx=319+274*(1-night),my=99+275*(1-night);glow(mx,my,144,'#fee0a88f');crescent(mx,my,.56)});
 let tx=1344-(cx-520)*.28,ty=118+360*night;
 alpha(1-night,()=>{glow(tx,ty,482,'#fff1a1cf');E(tx,ty,76,76,'#fff4b2',4)});
 for(let j=-1;j<7;j++)cloud(361*j-125-(cx-520)*.25+T*(5+j%3)+nightLevel()*426,103+118*(.5+.5*sin(j*4.5)),.51+.22*cos(j*8));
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
  // The truck carries its lettering for the full drive, including partial views.
  text(D.name,1024,333,71,820,navy,'Garden',1);
  responsive(D.phone,1023,440,117,835,navy,true);
  // Descenders on a long domain need clearance over the rear wheel arch.
  const lowLetters=D.website.length>22 || /[gjqy]/i.test(D.website.slice(Math.floor(D.website.length*.60)));
  responsive(D.website,1023,lowLetters?526:539,65,828,wine,false);
  for(let xx of [312,1252])at(xx,692,()=>wheel(dx/115-(T-23)*2.9))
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
const paneX=1120,paneY=500,ratio=.15;
function nightLevel(){return 1-go(4.28,4.91)+go(14.46,15.51)}
function shower(k){
 if(k<=0)return;
 alpha(k,()=>{
  for(let i=0;i<184;i++){
   const x=(8600+i*419-T*168)%1810-82,y=(i*311+T*(947+41*(i%9)))%1065-75;
   L(x+(i<60?5:2),y,x,y+(i<60?28:13),i%3?'#b3deff8e':'#a9f3ff60',i%4?1.8:3)
  }
 })
}
function windowFrame(){
 for(let x of [915,1260]){
  R(x,420,65,165,'#0f525c',3,4);
  for(let j=0;j<9;j++)R(x+3,426+17*j,59,11,'#19887f',2,1)
 }
 R(984,417,272,167,cream,3,6);R(992,421,256,158,'#8e5943',3,4);
 R(979,574,283,16,'#f9dbac',2,5);
}
function exterior(cx,cy,k,night,curb){
 landscape(cx,cy,k,night*.31,0);
 frame(cx,cy,k,()=>{
  oak(.72,0,0);
  still('house',house,1.7);
  repairs();
  still('trim',front,1.6);
  layer('casing',880,384,480,245,()=>at(-880,-384,windowFrame),2);
  const rise=go(4.62,4.87)-go(14,14.5);
  if(rise>0)alpha(rise,crew)
 });
 alpha(night,()=>{
  R(0,0,1600,900,grad(0,900,'#101032de','#101e4bb8','#0c1e43b9'));

  frame(cx,cy,k,()=>{
   glow(421,254,94,'#ffa72e5c');glow(416,508,190,'#ffb86062');
   glow(paneX,paneY,246,'#ffae5578')
  })
 });
 }
function bedroom(later){
 const drop=go(3.05,3.85);
 const down=go(16.95,18.34),up=go(19.24,20.39),dive=go(20.54,21.55);
 const tilt=later?down-up:drop;
 let zoom=later?1+.405*tilt+2.9*dive:1+.03*(1-go(.12,2.81));
 let eyeX=later?800+274*tilt-110*up:800;
 let eyeY=later?-91+676*tilt-181*up:-103+553*drop;
 at(0,0,()=>{g.translate(-eyeX,-eyeY);room(later)},0,zoom);
 if(!later){
  const line=D.lines[0];
  alpha(1-go(line.to-.21,line.to+.01),()=>{
   const shade=g.createRadialGradient(-495,143,22,-495,143,448);
   shade.addColorStop(0,'#111331db');shade.addColorStop(.5,'#181b43b5');shade.addColorStop(1,'#19153b00');
   R(-800,-450,1600,900,shade);
   at(-787,-412,letters)
  })
 }
}
function houseView(){
 const away=go(3.85,5.24)-go(14.84,16.92),tight=go(5.35,8.08)-go(11.77,14.48);
 const night=nightLevel();
 const k=Math.exp((1-away)*Math.log(1/ratio)+away*Math.log(1.27+tight*2.02));
 const cx=paneX-77*away**2+128*tight+127*pulse(4.37,7.8)+89*pulse(11.65,14.7);
 const cy=paneY-144*away**1.7-131*tight+9*pulse(4.26,5.28);
 const win=ratio*k,wx=800+(paneX-cx)*k,wy=450+(paneY-cy)*k;
 if(win<1-1e-9)exterior(cx,cy,k,night,0);
 const skyGlass=go(4.11,4.67)-go(15.64,16.43);
 at(wx,wy,()=>{
  g.beginPath();g.rect(-800,-450,1600,900);g.clip();
  if(skyGlass<1)bedroom(T>11);
  alpha(skyGlass,()=>{
   R(-800,-450,1600,900,grad(-450,900,'#183750','#6396a9'));
   alpha(night*.74,()=>R(-800,-450,1600,900,'#141937'));
   at(230*night,0,()=>P('M-1060 450L-219 -450H-37L-860 450Z M-758 450L76 -450H126L-702 450Z M-235 450L582 -450H749L-80 450Z','#fffaf436'));
   L(-800,7,800,7,cream,38,2);L(0,-450,0,450,cream,35,2)
  })
 },0,win);
 const wet=(1-go(4.26,4.72)+go(14.79,15.64))*go(3.94,4.26)*(1-go(15.86,16.89));
 shower(wet)
}
function renderAt(seconds){
 t=T=cap(seconds,0,30);seed=71;g.reset?.();
 let z=screenC.width/1600;g.setTransform(z,0,0,z,0,0);
 R(0,0,1600,900,midnight);
 const end=D.graphics.find(c=>c.type==='end card')?.from??22.7;
 if(T<21.55)houseView();else country();
 if(T>=20.39&&T<22.42)foreground();
 if(!opt.has('clean')){graphicCards();truck(end)}
 tone();
 alpha(1-go(0,.175)+go(29.24,29.87),()=>R(0,0,1600,900,'#000'))
}
window.renderAt=renderAt;
window.warm=function*(){for(let s of [2.14,3.94,4.7,5.5,8.6,13.8,18.8,21.6,25])yield()=>renderAt(s)}
