'use strict';
// All distances are in unscaled artboard units. Artwork layers are cached locally.
const cv=document.getElementById('c'),main=cv.getContext('2d',{alpha:false,willReadFrequently:true});
let paper;let g=main,t=0,client,logo,seed=731,grain,sky,meadow,facade,truck,roofParts;
const PI=Math.PI,TAU=2*PI,{cos,sin,abs,min,max,floor,pow}=Math,
 ink='#18394a',cream='#fff1d2',ivory='#fff6df',red='#c54c37',gold='#ecaa38',jade='#217c79',slate='#34556a';
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const clamp=u=>min(1,max(0,u)),mix=(a,b,u)=>a+(b-a)*u,smooth=u=>(u=clamp(u),u*u*(3-2*u)),s=(a,b,x=t)=>smooth((x-a)/(b-a)),pulse=(a,b,c,d)=>s(a,b)-s(c,d);
function layer(w,h,fn,k=1){let c=document.createElement('canvas');c.width=Math.ceil(w*k);c.height=Math.ceil(h*k);let old=g;g=c.getContext('2d',{willReadFrequently:true});g.scale(k,k);fn();g=old;return c}
function group(x,y,r,k,h,fn){g.save();g.translate(x,y);g.rotate(r);g.scale(k,h);fn();g.restore()}
function at(x,y,fn,r=0,k=1){group(x,y,r,k,k,fn)}
function paint(p,col,z=0){if(z){g.save();g.translate(z*.46,z*.86);g.fillStyle='rgba(29,24,22,.23)';g.fill(p);g.restore();g.save();g.translate(0,z*.24);g.fillStyle='rgba(255,240,201,.94)';g.fill(p);g.restore()}g.fillStyle=col;g.fill(p)}
function box(x,y,w,h,c,z=0,r=0){let p=new Path2D();p.roundRect(x,y,w,h,r);paint(p,c,z)}
function oval(x,y,w,h,c,z=0,a=0){let p=new Path2D();p.ellipse(x,y,w,h,a,0,TAU);paint(p,c,z)}
function dot(x,y,r,c,z=0){oval(x,y,r,r,c,z)}
function poly(a,c,z=0){let p=new Path2D();p.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)p.lineTo(a[i],a[i+1]);p.closePath();paint(p,c,z)}
const path=(d,c,z)=>paint(new Path2D(d),c,z);
function line(x,y,X,Y,c,w,dash=[]){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.setLineDash(dash);g.stroke();g.setLineDash([])}
function stroke(d,c,w){g.strokeStyle=c;g.lineWidth=w;g.stroke(new Path2D(d))}
function shadow(n){g.shadowBlur=n;g.shadowColor='rgba(43,28,20,.34)';g.shadowOffsetX=n*.33;g.shadowOffsetY=n*.66}
function shade(x,y,X,Y,...cols){let f=g.createLinearGradient(x,y,X,Y);cols.forEach((c,i)=>f.addColorStop(i/(cols.length-1),c));return f}
function noise(){let a=layer(576,576,()=>{let im=g.createImageData(576,576);for(let i=0;i<im.data.length;i+=4){let q=128+66*(rand()+rand()-1);im.data.set([q,q,q,255],i)}g.putImageData(im,0,0);
for(let j=0;j<6400;j++){let x=rand()*576,y=rand()*576;line(x,y,x+rand()*7-3,y+rand()*5-2,rand()<.5?'#fffbdf42':'#1c171634',.35+rand())}});return main.createPattern(a,'repeat')}
function texture(w,h,alpha=.28){g.save();g.globalCompositeOperation='overlay';g.globalAlpha=alpha;g.fillStyle=grain;g.fillRect(0,0,w,h);g.restore()}
function type(txt,x,y,sz,col,font='Quilt',w=2000){g.font=sz+'px '+font;g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;g.fillText(txt,x,y,w)}
function skyArt(){
 box(0,0,2400,1300,shade(0,0,0,870,'#66a9bf','#b7dcde','#fff0cf'));
 at(453,281,()=>{for(let i=0;i<20;i++)at(0,0,()=>poly([-7,-99,0,-126,7,-99],'#ffe7a3',2),i*PI/10);dot(0,0,89,'#ffcb57',9);dot(-3,-4,80,'#ffd96d')});
 texture(2400,1300,.16)
}
function cloud(x,y,k){at(x,y,()=>{path('M-160 0 Q-161 -37 -111 -39 Q-111 -79 -56 -64 C-29 -165 98 -123 94 -55 Q147 -56 147 -19 Q183 -19 184 0Z','#fffbeb',9);path('M-160 0 Q-134 -14 -95 -11 Q-61 -32 14 -14 Q31 -26 102 -11 L184 0Z','#f4e9d2')},0,k)}
function landscape(){g.drawImage(sky,-240,-110);for(let [x,y,k] of [[-62,232,.8],[381,183,.59],[907,276,.64],[1813,190,1.14],[1396,87,.47],[2170,310,.7]])cloud(x-t*5,y,k);g.drawImage(meadow,-400,0)}
function hills(){
 for(let j=0;j<4;j++){
 let a=[0,1400];for(let x=0;x<=2800;x+=40)a.push(x,560+j*92+68*sin(x/211+j)+43*cos(x/126+3*j)+rand()*5);a.push(2800,1410);poly(a,['#72a5a3','#579087','#a2b85e','#73944f'][j],12)
 }
 for(let i=0;i<690;i++){let x=rand()*2800,y=906+rand()*296;oval(x,y,1+rand()*6,2,'#f4d37088')}

}
function bloom(x,y,k,r){at(x,y,()=>{line(0,0,0,158,'#30684e',5);for(let i=0;i<3;i++)oval((-1)**i*14,46+i*29,10,28,i%2?'#578853':'#38694f',3,(-1)**(i+1)*.72);for(let i=0;i<8;i++)at(0,0,()=>oval(0,-17,8.4,16,ivory,2),i*PI/4);dot(0,0,12,gold,3)},r,k)}
function house(){
 box(83,459,1216,620,'#346866',15);
 for(let i=0;i<18;i++)box(82,490+i*33,1218,31,i%2?'#71a49b':'#76a99f',4);
 for(let x of [58,1234])box(x,485,35,599,ivory,4);
 for(let x of [248,928]){
 box(x,593,206,254,ivory,13);box(x+10,604,186,226,shade(x,608,x+100,825,'#194d5a','#6dabb2'));
 for(let u of [0,1]){at(x+12+u*180,605,()=>path('M0 0H62Q51 68 22 118Q42 176 51 225H0Z','#ffedc6',3),0,1-0*u);if(u)break}
 group(x+194,605,0,-1,1,()=>path('M0 0H62Q51 68 22 118Q42 176 51 225H0Z','#ffedc6',3));
 box(x+98,603,10,229,ivory,3);box(x+10,712,185,9,ivory,3);box(x-12,834,230,19,cream,7);
 for(let u of [-62,212]){box(x+u,593,55,237,'#204452',5);for(let i=0;i<18;i++)line(x+u+5,604+i*12,x+u+49,604+i*12,'#13545a',3)}
 for(let i=0;i<11;i++){let X=x+12+i*18,Y=826-rand()*21;oval(X,Y+8,9,27,'#528155',2,rand()-.5);dot(X,Y-7,11,[red,ivory,gold][i%3],2)}
 box(x-6,825,218,36,'#aa5134',5);box(x-12,818,230,12,'#d86c40',4)
 }
 box(575,556,228,511,cream,12);box(591,571,196,493,'#984231',5);box(598,580,179,477,red,4);
 box(619,607,135,129,cream,4);box(627,615,119,113,'#396c77');box(681,611,9,122,ivory);box(625,666,125,9,ivory);
 for(let x of [618,692])box(x,768,63,183,'#ad3f30',3,3);dot(751,794,10,gold,4);
 for(let x of [528,845]){box(x-11,605,22,80,ink,6);box(x-18,626,36,50,gold,5);box(x-11,630,22,37,'#fff2b0');poly([x-26,625,x,601,x+26,625],ink,4)}
 box(13,479,1355,43,ivory,12);box(16,511,1346,10,'#cca371',3);box(30,522,1320,30,'#45291722');
}
function chimney(){
 box(0,-145,120,207,'#ae5543',6);
 for(let i=0;i<7;i++){box(0,-145+i*28,120,2,'#f4b27a');box(i%2?34:82,-145+i*28,3,28,'#f4b27a')}
 box(-14,-174,148,30,'#883f34',7);box(-15,-175,149,8,'#f19c65',3)
}
// The same straw broom and enamel pan return on two brass hooks.
// A child's old rain boot repurposed as a planter by the downspout.
function gardenLeaf(x,y,angle,size,tone){
 at(x,y,()=>{
  path('M0 0 Q-11 -15 0 -32 Q15 -13 0 0Z',tone,1.8);
  path('M0 0Q-11 -15 0 -32L1 -12Z','#fff39c46');
  stroke('M0 0 Q1 -9 0 -26','#d1cf7e',.7)
 },angle,size)
}
function petalWheel(x,y,r,n,base,tip){
 at(x,y,()=>{
  for(let i=0;i<n;i++)at(0,0,()=>{
   path('M0 -2Q-8 -10 -4 -18Q-2 -22 0 -19Q6 -23 5 -12L1 -2Z',base,.95);
   path('M0 -3Q-5 -9 -4 -16L0 -12L2 -5Z',tip);
   line(0,-6,.3,-15,'#ffb95984',.56)
  },TAU*i/n);
  dot(0,0,7.6,'#ab5523',1.35);dot(-.6,-1,6.8,'#eda525');dot(-1.4,-2.4,4.33,'#ffd152');
  for(let i=0;i<10;i++)dot(5*cos(i*.628),5*sin(i*.628)-.4,.72,i<5?'#a96528':'#ffedac')
 },.06*sin(t*2+x),r)
}
function luckyBug(x,y,k,tilt){
 at(x,y,()=>{
  for(let j=0;j<3;j++)line(-4+j*3,0,-5+j*3+sin(t*14+j),3.5,'#261f25',.9);
  dot(4,-1.6,3.7,'#242735',.6);
  line(5,-4,8,-7,'#292535',.73);line(6,-3,10,-5,'#292535',.76);
  dot(8,-7,.78,ink);dot(10,-5,.78,ink);
  oval(-1,0,6.6,2.3,ink,.5);
  path('M-8 1Q-8 -5 -3 -7Q3 -9 5 -1L5 1Z','#c73522',.8);
  path('M-7 -2Q-5 -9 1 -6L3 -4Z','#ff7150');
  for(let [x,y] of [[-5,-2],[-2,-5],[1,-2]])dot(x,y,1.16,'#282433');
  dot(-5,-5,.71,cream)
 },tilt,k)
}
function doorstep(){
 at(-4,565,()=>{
  oval(11,2,40,4.5,'#593c2c5c');
  oval(9,1,33,2.2,'#43352b80');
  // The stem flex is confined to the flowers. The boot stays planted.
  for(let i=0;i<4;i++){
   const x=[-11,17,5,32][i]+sin(t*2.6+i)*1.6,y=[-120,-155,-104,-122][i];
   stroke('M'+(i*5-11)+' -66 Q'+(i*4-16)+' -109 '+x+' '+y,'#254c3c',2.9);
   stroke('M'+(i*5-12)+' -66 Q'+(i*4-17)+' -109 '+x+' '+y,'#82a24d',1.1)
  }
  for(let [x,y,a,k] of [[1,-82,-.76,1.18],[-12,-90,-.64,.85],[5,-125,.87,.69],[4,-128,-.86,.88],[13,-84,1.22,.91],[13,-86,.78,1.16],[-7,-81,-1.34,1.04],[7,-85,-.3,.8]])gardenLeaf(x,y,a+.05*sin(t*3+y),k,y%2?'#387550':'#21644c');
  for(let i of [0,1,3,2]){
   let x=[-11,17,5,32][i]+sin(t*2.6+i)*1.6;
   petalWheel(x,[-120,-155,-104,-122][i],[.79,1.01,.7,.72][i],i%2?10:9,i===2?'#df5c36':ivory,i===2?'#a6382b':'#e4c79c')
  }
  oval(-1,-79,22,6,'#994121',2);
  path('M-21 -79Q1 -73 20 -79L15 -40Q14 -31 29 -29Q49 -28 46 -7L-20 -6Q-22 -17 -17 -31Z',shade(-21,-34,39,-35,'#c27117','#ffbd2a','#ffcf50','#ec9623','#ffc442'),2.4);
  path('M-18 -74L-12 -34Q-20 -9 -9 -8H-21L-17 -36Z','#ad5d21aa');
  path('M-13 -67L-6 -66L-8 -33L-13 -26Z','#ffed934f');
  path('M13 -25Q39 -28 41 -15Q25 -21 13 -18Z','#ffe58a');
  path('M-22 -80Q-5 -75 21 -80L20 -71Q0 -67 -22 -71Z','#d3492e',2.1);
  stroke('M-21 -79Q-5 -74 21 -79','#ff9463',1.45);
  stroke('M-20 -71Q-4 -68 19 -71',cream,.9);
  box(-22,-11,70,10,'#163d47',2,2);
  box(-22,-12,70,3.6,'#c5462c',1,1.4);
  line(-20,-9,46,-9,cream,1);
  for(let i=0;i<11;i++)box(-21+i*6.2,-4,5,5,ink,.5,.6);
  for(let j=0;j<5;j++)for(let i=0;i<3;i++)if(j<4||i<2)dot(-11+i*10+4*(j%2),-64+j*8,1.64,'#fff0b1');
  line(-18,-77,-17,-87,'#903324',3);line(-17,-86,-13,-77,'#e75831',2);
  for(let [x,y] of [[-13,-57],[9,-50],[36,-16],[20,-24]]){
   oval(x,y,1.52,2.32,'#a3562c5e',.3);dot(x-.33,y-.94,.82,ivory)
  }
  luckyBug(16+14*s(1.5,4.2),-30.5,1.05,.1)
 });
 for(let i=0;i<3;i++){
  let x=29+i*8,y=573+i%2*5;
  oval(x,y,4,1.8,i===1?'#ffe6ac':ivory,.8,i*.48)
 }
}

function broom(x,y,swing,hang=false){
 at(x,y,()=>{
  let end=hang?-196:-440;
  at(0,-68,()=>{
   box(-5,end+68,10,-end-55,'#683929',2,4);
   box(-4,end+69,7,-end-56,shade(-4,0,3,0,'#c67841','#f1ad5a','#a85e35'),0,3);
   line(-2,end+74,-2,5,'#ffe995',.7);
   if(hang){dot(0,end+76,2.4,'#43272b');dot(0,end+76,1.25,'#7e9190')}
   for(let i=0;i<7;i++)line(-5,-10+i*2,5,-8+i*2,'#993f2d',1.4)
  },hang?0:swing);
  poly([-11,-67,10,-67,32,-1,-32,-1], '#975328',3);
  for(let i=0;i<40;i++){
   let u=i/39,X=-31+62*u,xx=-10+20*u;
   let y1=-1.3+sin(i*35)*1.1;
   let flex=hang?0:8*pulse(.57,1.03,1.72,1.94);
   let d='M'+xx+' -66 Q'+X+' -20 '+(X-flex)+' '+y1;
   stroke(d,['#d78028','#f0aa2b','#ffe88a','#faca50','#ffdd6b','#e79829'][i%6],2.35);
   if(i%4===0)stroke(d,'#fff4ac',.65)
  }
  path('M-17 -53Q1 -49 17 -53L21 -41Q0 -37 -21 -41Z','#ae392b',1.6);
  stroke('M-17 -51 Q1 -48 17 -51','#fb7851',1.4);
  for(let i=-2;i<=2;i++){
   let y=-45-.065*i*i*6,x=i*7.1;
   poly([x-2.8,y,x,y-3,x+2.8,y,x,y+3],cream,.48);dot(x,y,.97,jade)
  }
  for(let j of [-37,-29])stroke('M-22 '+j+'Q0 '+(j+4)+' 22 '+j,ink,1.5);
  for(let i=-19;i<=19;i+=4)line(i,-36,i+1,-29,'#704926',.76);
  box(-12,-72,24,15,'#194753',2,2);box(-11,-71,22,3,'#4e9288');
  box(-11,-61,22,2,'#a5d6be');dot(0,-65,2.3,'#ffca66',1)
 },hang?-.035:0)
}
function dustpan(up){
 if(up){
  box(-6,-76,12,64,'#a0352b',2,4);box(-4,-75,8,59,'#ec6941',0,3);dot(0,-69,2.9,ink);
  poly([-44,24,-30,-24,30,-24,44,24],'#a83625',3);
  poly([-36,21,-26,-19,26,-19,36,21],'#eb6b43',1);
  box(-44,21,88,4,'#8e382c',1,1);line(-24,-17,25,-17,'#ffa571',1.5);
  return
 }
 at(71,-20,()=>{
   box(-7,-5,76,10,'#852e26',2,4);box(-6,-5,75,8,'#d84d34',0,3);line(0,-3,63,-3,'#ffac72',1.3);
   box(50,-2,14,3,ink,0,2)
 },-.91);
 path('M0 0L9 -16L63 -34Q71 -35 75 -30L88 -5Z','#9c352d',3);
 path('M0 0L11 -13L66 -28L83 -5Z','#e25a34',1);
 path('M3 -1L32 -12L70 -23L82 -4Z','#7d3528');
 stroke('M7 -14L64 -33Q73 -36 76 -29','#ff9663',1.7)
}
function hanging(){
 for(let [x,y] of [[250,311],[326,407]]){
  box(x-6,y-6,12,19,'#864933',2,3);dot(x,y-3,2.25,'#e3af61')
 }
 broom(243.4,499,0,true);
 at(326,476,()=>dustpan(true),-.017);
 for(let [x,y] of [[250,311],[326,407]]){dot(x,y,3.5,'#673b31',1);dot(x-.7,y-.9,2.55,'#eeb057')}
}
function puddle(){
 path('M75 550Q109 544 123 546Q137 542 181 543C237 542 224 548 260 548Q288 552 253 555Q269 563 228 562Q171 571 127 562Q62 562 89 555Q50 556 75 550Z','#638992',1);
 path('M79 550Q116 546 138 548Q151 544 194 546L211 549L163 551L205 555L155 559L108 557L131 552Z','#98c8c7');
 for(let i=0;i<9;i++){let x=103+(i*71)%133+4*sin(i+t*5),y=549+i%4*3;line(x,y,x+6+7*sin(i*8),y,'#f0f7dc',.75)}
}
function runoff(){
 const after=t>17;
 if(after){
  path('M139 493Q179 500 188 551L175 552Q172 513 135 502Z','#297b91',1.3);
  path('M139 493Q174 499 182 551L173 552Q171 514 135 501Z','#77c7d2');
  stroke('M139 495Q174 506 177 547',ivory,1.7);
  for(let i=0;i<10;i++){
   let v=(i*.113+t*1.8)%1;
   oval(139+50*v,496+55*v*v,.94,3.4,i%2?cream:'#caece1',0,-1+v)
  }
  for(let i=0;i<14;i++){
   let v=(t*2.1+i*.119)%1;
   oval(181+(i%2?1:-1)*v*(14+i*2),551-(6+i*.92)*sin(v*PI),1+sin(i)*.25,2,i%3?ivory:'#549fb2',.5,(i%2?1:-1)*(1-v*2))
  }
  for(let i=0;i<3;i++){
   let v=(t*1.42+i/3)%1;g.globalAlpha=1-v;
   g.beginPath();g.ellipse(181,552,1+v*46,1+v*6,0,0,TAU);g.strokeStyle=cream;g.lineWidth=1;g.stroke();g.globalAlpha=1
  }
 }else{
  for(let i=0;i<4;i++){
   let v=(t*1.15+.25*i)%1;
   oval(138+(i*2+14)*v,499+51*v*v,1.7,2+v*3,'#7bc3cf',.55,-.36);
   dot(137+(i*2+14)*v,498+51*v*v,.7,ivory)
  }
 }
}
function ground(){
 if(t>4.875&&t<17.5)return;
 puddle();runoff();if(t>17)return;
 let seed0=seed;seed=37;
 let u=s(.44,1.84),back=s(1.89,2.68),lift=sin(PI*back);
 let x=85+161*u-165*back,y=561-44*lift;
 const px=256;
 oval(px+45,562,51,4,'#56382e55');
 at(px,562,()=>dustpan(false));
 for(let i=0;i<595;i++){
  let a=rand()*2-1,b=rand(),r=.63+rand()*1.55;
  let X=173+61*a+rand()*18,Y=548+b*16-(1-abs(a))*rand()*20;
  if(i<72){X=108+rand()*142;Y=548+rand()*26}
  let front=70+171*u+25+rand()*30;
  let move=clamp((front-X)/33);
  let x2=px+5+rand()*56,y2=559-(1-abs(2*(x2-px)/65-1))*rand()*16-rand()*3;
  let x1=min(x2,max(X,front+rand()*21*move+u**7*31));
  let y1=mix(Y,y2,move)-sin(move*PI)*rand()*12;
  pebble(x1,y1,r,i)
 }
 at(px,562,()=>{
  path('M0 0L77 -7L81 -21L91 -7Q94 1 85 2H0Z','#a33629',1);
  path('M4 0L76 -6L82 -16L88 -7L86 -2Z','#ec623f');
  line(1,-1,76,-7,'#ffad6d',1.26)
 });
 if(t<4.875){
  g.globalAlpha=1-lift;oval(x,563,36,4,'#74432369');g.globalAlpha=1;
  broom(x,y,-.26-.40*u+.38*back)
 }
 // Another small shower of grit lands after the first pass.
 for(let i=0;i<141;i++){
  let v=(t-2.32-rand()*1.31)/.31;
  let speed=20+rand()*43,r=1+rand()*1.4;
  let hop=rand()*11,off=rand()*9-4;
  if(v<0)continue;
  let X=140+speed*min(1,v)+max(0,min(.36,v-1))*speed*.6;
  let Y=495+min(1,v*v)*58-max(0,1-abs(v-1.19)/.19)*hop;
  pebble(X,Y+off,r,i)
 }
 seed=seed0
}
function flaking(){
 if(t<4.0||t>5.38)return;
 let old=seed;seed=338;
 for(let i=0;i<74;i++){
  let v=(t-3.87-rand()*.98)/.72;
  let x=185+rand()*43,r=rand()*2.22+1.28,y=i%2?179:128,drift=(rand()-.72)*63;
  if(v<0||v>1)continue;
  pebble(x+drift*v,y+v*v*267,r,i)
 }
 seed=old
}
function weather(){
 let amount=1-s(.27,1.82)+pulse(17.5,18.36,19.8,20.5);
 if(amount<=0)return;
 box(0,0,1920,1080,'rgba(43,78,109,'+.087*amount+')');
 for(let i=0;i<114;i++){
  let y=(i*137.43+t*(750+i%5*204))%1340-106,x=(i*333.7-y*.21+230)%2280-120;
  g.globalAlpha=(.24+.27*(i%4)/4)*amount;
  line(x,y,x-6-i%4*2,y+26+i%4*9,'#ecffff',2+i%3)
 }g.globalAlpha=1
}
// Hand-placed display type. Each paper word has a bevel, a cream face edge
// and a separate shadow. Paper drops and the sweep arc follow the same beat.
function pop(i){
 let v=clamp((t-client.wordStarts[i])/.20);
 return 1+(v-1)**3*2.65+(v-1)**2*1.65
}
function word(i,x,y,w,h,color,face='Sign',tilt=0,wet=false){
 let u=pop(i);if(u<=0)return;
 at(x,y-26*(1-u),()=>{
  let txt=client.words[i].toUpperCase();
  g.font='160px '+face;g.textBaseline='alphabetic';g.textAlign='center';g.lineJoin='round';
  let m=g.measureText(txt),scale=w/(m.actualBoundingBoxLeft+m.actualBoundingBoxRight);
  group(0,0,0,scale,h/g.measureText('H').actualBoundingBoxAscent,()=>{
   let dx=(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2;
   function cast(X,Y,strokeW,c){
    g.strokeStyle=g.fillStyle=c;g.lineWidth=strokeW;
    if(strokeW)g.strokeText(txt,dx+X,57+Y);g.fillText(txt,dx+X,57+Y)
   }
   cast(8,19,20,'#15222b4d');cast(4,12,19,'#163344');cast(2,6,17,'#d09a60');cast(0,0,15,'#fff2d2');
   cast(0,0,0,wet?shade(0,-62,0,58,'#19607a','#153d55','#278fa7'):color)
  })
 },tilt,u)
}
function drop(x,y,k,r){
 at(x,y,()=>{
  path('M0 -24 Q-6 -9 -12 -1 A14 14 0 1 0 12 -1Z',ivory,5);
  path('M0 -16 Q-6 -5 -9 1 A10.5 10.5 0 1 0 9 1Z','#267893');
  oval(-5,6,2.6,4.3,'#99dee7',0,.36)
 },r,k)
}
function opening(){
 const opacity=1-s(4.57,4.79),enter=s(2.27,2.70);
 if(!opacity)return;
 g.save();
 g.globalAlpha=1-s(2.14,2.43);
 word(0,950,109,302,83,ink,'Quilt',-.063);
 word(1,1310,98,333,82,ink,'Quilt',-.01);
 word(2,1670,102,289,103,ink,'Sign',.058,true);
 if(t>.93)for(let i=0;i<3;i++)drop(1561+i*94,176+(i%2?14:0)+5*sin(i+7*t),pop(2)*(.66+.18*(i%2)),.27);
 g.globalAlpha=opacity;
 if(enter>0){
  at(1360+928*(1-enter),411,()=>{
   medallion(0,0,438);
   for(let side of [-1,1])group(0,0,0,side,1,()=>{
    poly([-6,-374,153,-294,126,-290,-6,-346],gold,5);
    line(0,-374,151,-294,cream,5)
   });
   box(90,-360,28,47,red,3);box(86,-366,37,10,cream,3);
   box(-19,-318,38,34,cream,4);
   for(let x of [-15,3])for(let y of [-314,-300])box(x,y,12,12,jade);
   for(let x of [-106,0,106])drop(x,304-abs(x)*.19,1.28,x*.002);
   g.translate(0,49);
   if(t>client.wordStarts[6]){
    let k=1;
    group(0,-93,0,k,1,()=>{
     poly([-325,-68,-437,-53,-392,7,-425,83,-280,58,296,58,419,83,386,7,433,-56,323,-70],'#954326',9);
     poly([-355,-60,-289,-57,-295,63,-352,38,343,41,293,66,277,-66],'#743527',5);
     path('M-353 -79Q0 -101 347 -78L350 42Q0 21 -351 43Z','#e6a342',7);
     stroke('M-341 -67Q0 -89 335 -67','#ffe5ac',3)
    })
   }
   word(6,-167,-116,264,68,ink,'Sign',-.043);
   word(7,54,-121,109,66,ink);
   word(8,212,-116,152,67,ink,'Sign',.043);
   if(t>client.wordStarts[9]){
    let q=pop(9);
    at(0,53,()=>{
     // Separate sloping paper letters and a narrow gold underline.
     poly([-415,126,-398,111,-329,102,-250,79,-210,91,-94,82,59,89,206,83,384,116,416,147,240,142,-84,136,-289,149],ink,9);
     let txt=client.words[9].toUpperCase();
     for(let [i,l] of [...txt].entries()){
      let x=i<4?-289+i*178:362;
      at(x,i===4?69:-13+13*abs(1.5-i),()=>{
       g.font='260px Sign';g.textBaseline='alphabetic';g.textAlign='center';g.lineJoin='round';
       let m=g.measureText(l);
       group(0,0,0,(i===4?44:157)/(m.actualBoundingBoxLeft+m.actualBoundingBoxRight),1.1,()=>{
        let Y=i===4?24:91;
        for(let [j,c] of [[19,'#13253166'],[12,ink],[6,'#e6a355'],[0,ivory]]){
         g.strokeStyle=c;g.lineWidth=17;g.strokeText(l,j*.41,Y+j)
        }
        g.fillStyle=shade(0,-112,0,91,'#e37337','#c44624','#9b291d');
        g.fillText(l,0,Y)
       })
      },(i-1.6)*.036)
     }
     path('M-386 134 Q-83 89 391 130L372 142Q-67 113 -367 150Z',cream,5);
     path('M-368 137 Q-93 97 386 130L359 137Q-99 109 -354 145Z',gold)
    },0,q)
   }
  },-.021,.79)
 }
 word(3,1128,248,32,75,'#b93821','Sign',-.067);
 word(4,1322,243,302,77,'#b93821','Sign',-.032);
 word(5,1570,238,140,76,'#b93821','Sign',.017);
 if(t>1.59 && enter<1){
  g.globalAlpha=opacity*(1-enter);
  group(1094,318,-.037,s(1.59,2.24),1,()=>{
   path('M0 0Q220 -33 558 -8L538 5Q288 -10 29 12Z',ivory,6);
   path('M21 2Q248 -30 544 -8L517 1Q265 -14 47 8Z','#ca522d')
  })
 }
 g.restore()
}

const tabColors=['#9c4b3c','#c48448','#526e75','#477e77','#824139','#b2986a','#26485d','#284e65','#34566b','#365870'];
function makeTab(col,id){
 box(2,2,110,80,'#132b34');
 poly([1,0,109,1,110,76,107,79,4,80,0,77],col,2);
 box(1,0,108,28,shade(0,0,0,29,'#12141d69','#1f303000'));line(2,78,107,77,'#ffdf9770',1.5);
 for(let i=0;i<238;i++){let x=rand()*106+2,y=rand()*74+2;box(x,y,rand()*3+1,rand()*1.8+.5,i%2?'#fff2cd3b':'#12182140')}
 if(id<6){for(let i=0;i<5;i++)line(5+rand()*88,14,10+rand()*86,14,'#302a2325',1);
 path('M12 80L17 64 22 63 27 48 25 65 19 68 17 80Z','#281b2338')}
 texture(110,80,.43)
}
function decking(){
 box(0,0,1320,504,'#996333');
 for(let j=0;j<10;j++)for(let i=-1;i<4;i++){
 let x=i*435+(j%2)*217,y=j*51;box(x,y,433,49,['#cf9359','#e4ad71','#df9d61'][(i+j+1)%3],1);
 for(let k=0;k<18;k++){let X=x+rand()*390,Y=y+rand()*49;line(X,Y,X+rand()*46,Y,'#793d283f',1.3)}
 for(let a of [7,428])for(let b of [7,42])dot(x+a,y+b,2.4,'#775438')
 }texture(1320,504,.57)
}
// Make each of the old tabs once. All runoff follows roof-space coordinates,
// but it stays clipped to its own tab when that piece leaves the roof.
const oldStock=new Map();
// Identical chips in the pan and embedded in the paper shingles.
const gravel=['#23292c','#383636','#191e24','#373d43','#4d5355','#b07b4c','#25292f','#615e59','#3a3d3e'];
function pebble(x,y,r,i){
 let c=gravel[i%9],d=i%2?.48:.28;
 poly([x-r,y,x-r*.54,y-r*.77,x+r*d,y-r*.92,x+r,y-r*.27,x+r*.62,y+r*.85,x-r*.59,y+r*.73],c,r*.57);
 poly([x-r,y,x-r*.54,y-r*.77,x+r*d,y-r*.92,x+r,y-r*.27,x,y-r*.14],'#fff2cf51');
}
function wornTab(row,col,id,x,y){
 let key=row*13+col;
 if(oldStock.has(key))return oldStock.get(key);
 let saved=seed;seed=23453+key*116245;
 let pitch=(rand()-.5)*.113,slip=rand()*6-2;
 const c=layer(116,91,()=>{
  g.translate(2,0);
  box(0,1,111,83,'#15191a'); // exposed asphalt at the joints
  let a=3+rand()*29,b=rand()*30;if(key%3===0||key%7===5){a*=.22;b*=.27}
  let p=new Path2D('M0 0H110V'+(80-b)+'L'+(110-b*.43)+' '+(80-b*.31));
  for(let i=107-b;i>a;i-=3+rand()*5)p.lineTo(i,76-4*sin(i*.08+key)-rand()*5);
  p.lineTo(a,74);p.lineTo(a*.48,73-a*.24);p.lineTo(0,75-a);p.closePath();
  g.save();g.translate(0,3.2);paint(p,'#a78461');g.restore();
  g.save();g.translate(0,1.45);paint(p,'#d1b18a');g.restore();
  paint(p,['#776e64','#777169','#716d68','#666564'][key%4]);g.save();g.clip(p);
  let u=22+rand()*65,v=32+rand()*29,w=14+rand()*36,h=12+rand()*20;
  if(key%4===0||key%5===3){h*=.24;w*=.39}if(key===15||key===28||key===27){w=37;h=25;u=54;v=48}
  let raw=new Path2D();
  for(let k=0;k<41;k++){
   let ang=k*TAU/40,r=.84+.21*rand()+.13*sin(ang*3+key);
   raw.lineTo(u+r*w*cos(ang),v+r*h*sin(ang))
  }raw.closePath();
  paint(raw,'#292723');
  g.save();g.clip(raw);
  for(let n=0;n<150;n++){
   let xx=rand()*102,yy=rand()*81;line(xx,yy,xx+6+rand()*14,yy-.7,rand()<.55?'#e1b87d1e':'#17141566',.65)
  }
  g.restore();
  for(let n=0;n<750;n++){
   let X=rand()*110,Y=rand()*77;
   if(((X-u)/w)**2+((Y-v)/h)**2<.65+rand()*.42)continue;
   if(n%4===0)pebble(X,Y,rand()*1.64+.43,n);
   else box(X,Y,.7+rand()*1.9,.55+rand(),['#dfcb9d8a','#29283299','#d5d7d060','#171b20a9'][n%4]);
  }
  for(let n=0;n<4;n++){let xx=rand()*110;box(xx,-1,2+rand()*15,78,shade(xx,0,xx,80,'#2423257a','#28170300'))}
  box(0,0,111,80,shade(0,0,0,80,'#151316df','#14131132','#8d592409','#24151636'));
  box(0,0,111,80,shade(0,0,110,0,'#26190977','#24191402','#392b1955'));
  if(key%5!==2){
   let X=10+rand()*78;
   at(X,79,()=>{path('M-6 1L-2 -13 -7 -24 2 -34 0 -42 8 -51 2 -40 5 -33 -4 -22 2 -14 3 3Z','#141519');
    stroke('M-7 -24L-15 -30 -18 -29 -24 -34','#19181b',1.32);
    stroke('M-7 0L-3 -12 -8 -24 1 -34','#d6af7f',.8)
   },rand()*.55-.30)
  }
  g.restore();
  if(a>14){
   poly([0,75-a,a,75,a*1.5,75,0,81],'#111518b0');
   poly([0,75-a,a,75,a*.93,81-a*.88],shade(0,75-a,a,75,'#716453','#d4b789','#73543d'),2);
   line(1,75-a,a*.93,81-a*.88,'#f8d49f',1)
  }
  if(b>16)poly([108,78-b,109-b,78,111-b*.64,75-b*.78],shade(108,78-b,109-b,78,'#786952','#dbb581','#69523b'),2)
 },3.3);
 seed=saved;let tab={c,pitch,slip};oldStock.set(key,tab);return tab
}

function tab(x,y,j,i,fresh=false){
 let lane=min(2,floor((x+54)/440)),col=(x+55-lane*440)/110;
 let id=fresh?6+(j*13+i*19+floor(i/3))%4:0;
 let dist=abs(col-1.95),time=fresh?11.69+(6-j)*.739+lane*.157+dist*.081:5.27+j*.44+lane*.095+dist*.069;
 if(fresh&&t<time-.26||!fresh&&t>time+.42)return;
 let u=fresh?1-s(time-.26,time):s(time,time+.32),fly=fresh?0:s(time+.065,time+.42);
 let gust=pulse(2.53,3.19,4.32,4.88),fault=[[1,4],[3,6],[5,8],[2,10],[4,3],[5,5],[1,9],[3,9],[2,5]].some(([a,b])=>a===j&&b===i);
 let lift=fault&&!fresh?(.64+gust*(.61+.42*sin(t*7+i*3))):0;
 let worn=fresh?null:wornTab(j,i,id,x,y);
 let h=1-.21*lift-u*.13;
 if(lift&&u===0)poly([x,y+19,x+110,y+19,x+110,y+81,x+3,y+80],shade(x,y,x,y+72,'#0b2430','#191c22','#3e3533'));
 let X=x+55+u*(col-2)*5,Y=y-u*(fresh?29:5);
 at(X,Y,()=>{
 if(u){g.save();g.globalAlpha=.14*u*(1-fly);box(-49,14+u*65,111,77,'#110d0c');g.restore()}
 g.scale(1,h*(1-fly));
 if(fresh)g.drawImage(roofParts.tabs[id],-55,0,111,81);
 else g.drawImage(worn.c,-57,worn.slip,116,91);
 if(lift&&u===0){
 let v=22*lift;
 group(0,0,0,(i+j)%3?1:-1,1,()=>{
  path('M-51 78 Q-9 76 51 '+(76-v)+' L43 '+(77-v*.39)+' L31 76 L21 74 L13 78Z',shade(8,78-v,8,79,'#dfc18e','#a67f58','#493827'),3);
  stroke('M-50 78 Q-9 76 51 '+(76-v),'#efcca0',1.75)
 })
 }
 },(fresh?-.17*u:worn.pitch+.034*u*(col-2))-lift*.07)
}
function shingles(fresh,falling){
 for(let j=6;j>=0;j--)for(let i=0;i<12+(j%2);i++){
 let x=i*110-(j%2)*55;
 let start=5.27+j*.44+min(2,floor((x+54)/440))*.095+abs((x+55)%440/110-1.95)*.069;
 if(!fresh&&((t>start)!==falling))continue;
 tab(x,j*72-4,j,i,fresh)
 }
}
// Crew coordinates are tied to the courses. The forward glove pivots about a fixed shoulder.
function limb(x,y,X,Y,w,col){line(x+3,y+5,X+3,Y+5,'#251b2544',w+1);line(x,y,X,Y,col,w);line(x-1,y-3,X-1,Y-3,'#ffffff1c',w*.48)}
function workGlove(x,y,angle){
 at(x,y,()=>{
  box(-20,-10,11,20,'#995022',2,2);
  box(-17,-11,6,22,'#f8cd76',1,2);
  box(-10,-12,21,24,'#ce7426',2,6);
  for(let f=0;f<4;f++)box(-7,-12+f*5.9,21-f,5.4,f%2?'#ed982f':'#f9b442',1.3,2.4);
  line(-12,-8,-12,8,'#a86c39',1,[1,2]);line(-6,9,4,9,'#ffd680',1.2);at(-4,-7,()=>box(-5,-4,17,8,'#ffcb62',1.6,4),-.44)
 },angle)
}
function hatTrim(){
 path('M-30 -20Q-24 -40 -10 -40L-13 -35Q-22 -32 -25 -20Z','#ffe39d');
 box(-34,-18,65,3,'#b96323',1.2,1);box(-7,-45,4,27,'#ffea9a',1,2);
 for(let i=0;i<3;i++)box(-28+i*5,-25,2.4,4,'#b2632c',0,1);
 box(10,-33,13,10,cream,1,2);poly([11,-28,16,-32,22,-28,22,-25,16,-29,11,-25],jade)
}
function worker(x,y,lane,phase,action,life){
 let shirt=['#217576','#ad4527','#295a75'][lane],skin=['#cd8556','#a25a3c','#e5a269'][lane],hat=lane===1?gold:'#f8bd44';
 let bob=sin(phase*TAU)*4,hit=action==='nail'?pow(max(0,cos(phase*TAU)),5):0;
 let head=action==='strip'?8*sin(phase*TAU):hit*8;

 if(life<=0)return;
 if(y>66){let anchor=lane*440+113;line(anchor,0,x-117,y-67,'#664c33',6);line(anchor-1,0,x-118,y-67,cream,3);box(anchor-9,-7,19,13,slate,3,3)}
 at(x,y,()=>{
 oval(-90,4,112,16,'#15212d44'); // boots, bent legs
 at(-157,-10,()=>{box(-23,-39,30,47,'#603c2e',4,7);box(-31,-40,10,50,'#302929',3,4);box(-21,-12,40,23,'#69402d',4,6)},.18);
 line(-185,-49,-179,-5,'#251e1b',5);for(let k=0;k<4;k++)line(-165,-32+5*k,-156,-33+5*k,'#f4c483',1.9);
 limb(-93,-69,-43,-34,34,ink);limb(-43,-34,-80,-7,29,slate);
 limb(-122,-68,-95,-14,37,'#234861');limb(-98,-12,-156,-15,32,'#244961');
 box(-119,-27,37,28,'#163246',4,8);line(-143,-29,-143,-5,'#ba7543',5);
 line(-139,-23,-124,-23,'#eab260',1,[2,3]);line(-137,-6,-124,-6,'#eab260',1,[2,3]);
 box(-114,-22,28,18,'#355369',1,4);
 for(let k=0;k<3;k++)line(-109,-19+k*5,-92,-19+k*5,ink,1.7);
 let dy=bob+head;
 at(-104,-74,()=>{
 limb(22,-41,57,-17,21,shirt);limb(57,-17,62,25,17,skin);workGlove(62,31,1.46);
 path('M-34 7L-32 -53Q-21 -84 17 -70Q39 -63 39 -19L27 10Z',shirt,6);
 poly([-31,-48,-15,-68,21,4,0,9],gold,3);box(-34,-5,68,14,'#493431',4,4);
 box(-39,-7,35,37,'#925031',4,4);box(-41,-8,38,13,'#c38040',3,3);dot(-22,0,3,cream);box(-42,-37,8,29,'#e6d4ad',3);
 line(-21,-55,-4,-18,'#ffefc2',4);line(-35,9,-8,9,'#f6c47c',1.15,[2,2]);box(-19,-5,9,6,'#ffc47f',1,1);
 at(15,-80+dy*.47,()=>{
 box(-9,8,21,28,skin,1,4);oval(0,1,30,32,skin,4);oval(-13,-1,25,27,'#452d27',1);
 box(-4,-9,31,36,skin,1,8);dot(-6,4,9,skin);dot(28,9,6,skin);
 path('M0 13L16 20L31 16 Q30 36 14 34Q-3 30 0 13Z','#543327',2);
 line(-2,-3,30,-3,ink,5);box(12,-5,19,12,'#213649',2,4);line(17,-3,23,-3,'#83bdc0',2);
 path('M-37 -10Q-36 -44 -4 -44Q28 -44 34 -11Z',hat,4);box(-39,-15,86,10,'#f7b540',3,5);
 path('M-26 -19Q-22 -38 -8 -39L-16 -19Z','#ffe296');box(-8,-46,9,32,'#ffdb71',2,4)
 hatTrim();line(16,-3,20,-3,'#d8f7f7',1.6);line(24,-3,21,1,'#88bed1',2);
 oval(-10,5,4.6,6.3,'#80422e',1.5);dot(-9,4,3,'#efa853');
 },.21+.07*hit)
 },.12+dy*.001);
 let ax=-45,ay=-48+(action==='strip'?11*sin(phase*TAU):0);
 if(action==='nail'){
 let a=-(1-hit)*1.31;
 let delta=phase-Math.round(phase);
 if(phase>-.31&&phase<6.22&&abs(delta)<.22){
  let h=10*(1-s(-.105,.002,delta));
  line(0,1,0,1-h,'#537384',3);line(-.5,1,-.5,1-h,'#e8d6b9',1);oval(0,1-h,5,1.8,cream,1.4)
 }
 ax=-42+42*cos(a)-42*sin(a);ay=-42+42*sin(a)+42*cos(a);
 let gx=-42+12*cos(a)-12*sin(a),gy=-42+12*sin(a)+12*cos(a);
 limb(-95,-115,-75,-72+dy,26,shirt);limb(-75,-72+dy,gx,gy,19,skin);
 at(-42,-42,()=>{line(-12,-12,39,39,'#824429',10);line(-12,-15,39,36,'#da9a4c',5);line(28,26,42,39,'#f2c47c',2);
 at(36,35,()=>{path('M-31 9Q-28 -9 -8 -9H5L9 -6V6L1 8H-11Q-21 6 -31 12Z',ink,2.5);path('M-29 7Q-26 -7 -8 -7H5V-2H-12Q-21 -2 -29 7Z','#7396a8');box(6,-10,7,20,'#b6ced1',2,1.5);box(11,-9,2,18,'#456274');box(-7,-7,4,13,'#486578',1,1);line(-3,-6,3,-6,'#bed7d9',1);dot(-5,1,1.2,'#bfcdbf');line(7,-7,7,7,'#f2eee2',1.4)},.79)
 },a);workGlove(gx,gy,-.44+a*.46)
 }else{
 if(action==='align'){
  // Slide the glove over the leading edge as each course settles.
  let phi=phase-Math.floor(phase);
  ax=-18+13*sin(phi*TAU);ay=-11-32*(1-cos(phi*TAU))*.5
 }
 if(action==='roll'){ax=3;ay=-18}
 if(action==='inspect'){ax=-40+21*sin((t-4.2)*6);ay=-19}
 limb(-99,-119,-78,-70+dy,27,shirt);limb(-78,-70+dy,ax,ay,19,skin);
 if(action==='move'){
   line(-44,-49,25,-40,'#805131',9);line(-44,-52,25,-43,'#d99751',3);
   box(10,-57,22,35,ink,4,4);box(14,-56,9,34,'#9bb0b0',1,4);dot(21,-41,3,slate)
  }
 if(action==='strip'){line(-62,ay-18,3,0,'#9e592b',11);line(-62,ay-20,4,-3,'#edb260',5);poly([-15,-13,5,-10,23,5,-9,8],ink,3);line(-7,6,21,4,'#c8dfdf',2);dot(-4,-6,2.7,'#96b8c4')}
 workGlove(ax,ay,action==="inspect"?1.1:action==="align"?.85:action==="roll"?.18:-.44)
 }
 },0,.94)
}
function crew(behind=false){
 if(t<3.6||t>18.3)return;
 for(let i=0;i<3;i++){
 let start=i===0?3.6:4.49+.095*i,life=s(start,start+.76)-s(16.95+.15*i,17.9+.15*i);
 if(!life)continue;
 let strip=(t-5.27-i*.095)/.44,nail=(t-11.79-i*.157)/.739;
 let nx=232+440*i;
 let steps=u=>floor(u)+s(.12,.87,u-floor(u));
 let X=nx+12*sin(PI*steps(strip)),Y=32+72*min(6,max(0,steps(strip)));
 if(strip<0){Y=mix(-54,32,s(start,5.27+i*.095));X=nx}
 if(i===0&&t<5.27){
  Y=mix(-60,132,s(3.6,4.21))-100*s(4.75,5.27);
  X=nx+12*pulse(3.6,4.3,4.75,5.27)
 }
 if(t>8.16){
 let retreat=s(8.16+i*.09,i===0?8.87:9.24);
 X=mix(nx,i===1?180:nx,retreat);Y=mix(464,i===1?58:-62,retreat)
 }
 if(i===1&&t>=9.24){X=max(180,1380*s(8.56,11.33)-48);Y=58}
 if(t>=(i===2?10.93:10.27+i*.15)){
 let come=s(i===2?10.93:10.27+.15*i,11.61+.15*i);
 let n=steps(min(6,max(0,nail)));
 X=mix(X,nx+15*sin(n*PI),come);Y=mix(Y,455-72*min(6,n),come);
 Y=mix(Y,-56,s(16.85+i*.15,17.78+i*.15))
 }
 let action=i===0&&t<4.98?'inspect':t<8.38?'strip':t>11.53+i*.15?'nail':'move';
 if(action==='nail'&&i===2)action='align';
 if(i===1&&t>=9.24&&t<10.42)action='roll';
 if(behind!==(Y<0))continue;
 if(Y<0)Y*= -4;
 worker(X,Y,i,action==='strip'?strip:nail,action,life)
 }
}
function roof(){
 box(0,0,1320,508,'#233e49',15);if(t<17.85){
 g.drawImage(roofParts.deck,0,0,1320,504);
 if(t>8.56){
 let x=1380*s(8.56,11.33)-25;
 g.save();g.beginPath();g.rect(0,0,max(0,x),504);g.clip();g.drawImage(roofParts.felt,0,0);g.restore();
 if(x<1348){box(x-8,0,36,504,'#10212b4d');box(x-28,-7,55,520,shade(x-28,0,x+27,0,'#535765','#e6e5d8','#959b9a','#535867'),7,8);
 oval(x,510,27,12,'#353a3f',3);oval(x,511,17,8,'#a5906e');oval(x,511,11,6,'#392d2b');line(x+22*sin(x*.04),0,x+22*sin(x*.04),499,'#ffffff54',3)}
 }
 }
 g.save();g.beginPath();g.rect(0,-10,1320,520);g.clip();
 if(t<9.55)shingles(false,false);
 if(t>11.28)shingles(true,false);g.restore();
 let cap=1-s(4.79,5.5)+s(16.45,17.28);
 if(cap){
  let w=1324*cap;box(-2,-12,w,21,t<8?'#382d27':ink,6,4);
  for(let x=2;x<w-28;x+=86){
   if(t>=8)box(x,-11,min(w-x,83),15,slate,2,2);
   else at(x,-11+1.6*sin(x),()=>{
    box(0,0,min(w-x,82),14,['#685e54','#524e4b','#494841','#655e54'][floor(x/86)%4],2,2);
    if(x+78<w){line(3,2,48,2,'#b68f6d',1.4);poly([56,0,67,8,61,7,55,15,57,7,51,4],'#29201e')}
   },sin(x*3)*.033)
  }
 }
 if(t>=5.21&&t<9.6){g.save();g.beginPath();g.rect(0,-24,1320,2550);g.clip();shingles(false,true);g.restore()}
}
// A matched opening and payoff. Move only within a shot, easing to rest.
// X and Y in roof coordinates, camera scale and slope foreshortening.
const walk=[180,992,4.46,.81], wide=[660,184,1.22,.91], road=[640,457,.756,.81];
function medallion(x,y,r){
 at(x,y,()=>{
  dot(6,12,402,'#1925354f',10);
  for(let i=0;i<48;i++){
   let a=TAU*i/48;
   dot(369*cos(a),369*sin(a),34,'#e69c37')
  }
  dot(0,0,382,ivory,5);
  dot(0,0,362,ink,5);
  dot(0,0,348,'#225561',3);
  g.save();g.setLineDash([11,11]);g.lineWidth=3.4;g.strokeStyle='#ffd18a';
  g.beginPath();g.arc(0,0,335,0,TAU);g.stroke();g.restore()
 },0,r/405)
}
function iris(from,to,start,end,x,y){
 let v=s(start,end);
 if(v<=0)return yard(from);
 if(v>=1)return yard(to);
 yard(from);
 const r=v*(Math.hypot(max(1920-x,x),max(1080-y,y))+44);
 g.save();g.beginPath();g.arc(x,y,r,0,TAU);g.clip();yard(to);g.restore();
 for(let [width,color] of [[33,ink],[25,gold],[11,cream]]){
  g.beginPath();g.arc(x,y,r,0,TAU);g.lineWidth=width*min(1,r/65);g.strokeStyle=color;g.stroke()
 }
}
// Cut on tool changes and carry the direction of the work through the cut.
// Keep the inspection at normal speed, then let the fold sequence catch up.
function edit(){
 const clock=t;
 if(t<4.875){yard(walk);return}
 if(t<8.75)t-=.735*(1-s(5.48,8.75));
 if(clock<6.375){
   const d=s(4.875,6.375,clock);
   yard([192-7*d,51-12*d,3.26+.13*d,.94])
 }else if(clock<9.5){
   const d=s(6.375,9.5,clock);
   yard([641+36*d,195+9*d,1.265,.927])
 }else if(clock<10.5){
   const d=s(9.5,10.5);
   yard([514+165*d,84,1.84,.95])
 }else if(clock<12.75){
   yard([664,223,1.261,.89])
 }else if(clock<14.25){
   const d=s(12.75,14.25);
   yard([992,240-44*d,3.01+.09*d,.945])
 }else if(clock<15.875){
   const d=s(14.25,15.875);
   yard([618+9*d,128-64*d,3.86+.16*d,.959])
 }else if(clock<17.75){
   const d=s(15.875,17.55);
   yard([660,184,1.273-.053*d,.91])
 }else if(clock<20.5){
   iris(wide,walk,17.75,18.5,490,524)
 }else{
   yard(road);arrival()
 }
 t=clock
}
let street,planks,shrub;
function setStreet(){
 street=layer(520,730,()=>{
  // Hand-cut siding, masonry foundation and a flagstone path
  box(0,0,520,510,'#27535a');
  for(let j=0;j<16;j++){
   let y=33*j-14;
   box(0,y,520,31,j%2?'#689f98':'#6ea39c',3);
   line(0,y+30,520,y+30,'#9dcabb',1);
   for(let i=0;i<25;i++){let X=rand()*500,Y=y+rand()*30;line(X,Y,X+rand()*53,Y-.2,rand()<.4?'#e9f9dc38':'#25464120',.55)}
  }
  box(0,467,520,68,'#8e7565');
  for(let j=0;j<3;j++)for(let i=-1;i<7;i++){
   let x=i*80+(j%2)*40,y=471+j*21;
   box(x,y,78,19,['#b99a7a','#a6866c','#b58e77','#c09875'][(i+4+j)%4],1,1);
   line(x+2,y+1,x+75,y+1,'#ffe6b46b',1)
  }
  box(-5,456,535,12,'#e7c28c',4);box(-5,455,530,5,ivory);
  for(let i=0;i<180;i++){let X=rand()*525,Y=534;poly([X-3,Y,X+rand()*12-5,Y-3-rand()*12,X+2,Y],['#506448','#6c8551','#97974e'][i%3],1)}
  box(0,534,520,200,'#84614d');
  for(let j=0;j<3;j++)for(let i=-1;i<5;i++){
   let X=i*168+(j%2)*73,Y=535+j*68;
   poly([X,Y,X+165,Y,X+151,Y+66,X-13,Y+66],['#dfbd92','#e1c395','#dab88a','#e3c398'][(i+3+j)%4],1);
   line(X,Y,X+164,Y,'#f8deaf',1.4);
  }
  for(let i=0;i<1250;i++){let X=rand()*520,Y=rand()*180+535;oval(X,Y,rand()*2+.2,rand()*.61+.12,i%2?'#8c615445':'#ffedbd80')}
  texture(520,730,.29)
 },3);
 shrub=layer(510,620,()=>{
  for(let i=0;i<9;i++){
   let x=95+rand()*333,y=120+rand()*184,r=65+rand()*70;
   oval(x,y,r*.86,r*1.12,['#286258','#60904b','#799949','#46764b'][i%4],6)
  }
  for(let i=0;i<470;i++){
   let x=55+rand()*415,y=57+rand()*391;
   if(((x-253)/211)**2+((y-250)/192)**2<.92)oval(x,y,4,9,i%4?'#88a444':'#43784c',1,rand()*2-1)
  }
  path('M228 618L247 338 136 190 249 309 256 146 267 345 397 230 270 370 289 618Z','#644336',7);
  line(249,356,240,608,'#906045',5)
 });
}
function pipe(){
 // downspout in coordinates relative to the eave
 const en=shade(62,0,103,0,'#759393','#ebe5cb',ivory,'#d5c6a2','#849999');
 box(62,4,40,453,en,5,2);
 for(let x of [66,71,90,95]){
   line(x,12,x,449,'#849f9788',1.4);line(x+1.5,11,x+1.5,449,'#fffadc',.9)
 }
 for(let y of [52,277,411]){
  box(56,y,52,11,'#85442d',3,1);box(56,y+1,52,8,shade(56,y,109,y,'#96513d','#e6a669','#b0633e','#71352b'),0,1);
  for(let x of [60,104]){dot(x,y+5,2.4,'#633825',.6);dot(x-.3,y+4.8,1.4,'#ffd993')}
 }
 poly([49,7,114,7,101,34,63,34],'#e1d9bc',3);box(60,32,44,6,ivory,1);
 path('M62 438H102L104 452L116 461L146 472L135 512L96 497L74 480L62 454Z',shade(80,490,109,453,'#879692','#d2ccaf','#fff6df','#ecdfbf'),4);
 for(let j=0;j<4;j++){
  let x=64+8*j;
  stroke('M'+x+' 443L'+(x+2)+' '+(454-j*.38)+'L'+(78+6*j)+' '+(480-4*j)+'L'+(101+4*j)+' '+(495-j*9),'#6f84806b',1)
 }
 box(60,434,44,7,'#fff1ce',2,1);
 at(139,490,()=>{
  box(-18,-22,19,44,'#c3b993',2,1);box(-18,-21,19,34,'#fff0cc');
  oval(0,0,10.4,23,'#fff1d3',2);oval(1,0,8.1,20,'#1b3237');oval(2,5,5.7,13,'#334e54')
 },.345)
}
function yard(view){
 const [rx,ry,z,pitch]=view, lean=0,skew=0;
 const ey=504*pitch,cy=ry<504?ry*pitch:ey+ry-504;
 at(960,540,()=>{
   g.translate(-960-(rx-630)*.07,-540-(ry-310)*.08);landscape()
 },lean*.11,1+.031*(z-1));
 at(960,540,()=>{
  g.transform(1,0,skew,1,0,0);g.translate(-rx,-cy);
  if(z<2.45||rx<510||rx>810){
   for(let [x,y,k] of [[-745,209,1.19],[-452,6,1.39],[1220,82,1.32],[1510,298,.93]])g.drawImage(shrub,x,y,510*k,620*k);
   box(-1580,ey+412,4220,1000,'#798f4b');
   for(let j=-13;j<42;j++){
    let x=j*58,Y=ey+362;
    if(x>=0&&x<1235)continue;
    poly([x,Y+158,x,Y,x+25,Y-19,x+51,Y,x+51,Y+158],'#f2dfb8',3)
   }
   box(-750,ey+422,3100,21,'#f8edc9',4);
   box(-950,ey+533,3520,200,'#dcbc92',4);
   box(-980,ey+621,3500,8,'#8f6d54',4)
  }
  g.drawImage(facade,-30,ey-504,1380,1070);
  if(rx<670||z<2.25){
   at(0,ey,()=>{
    g.drawImage(street,35,0,520,730);
    g.drawImage(facade,185*1.3,593*1.3,338*1.3,278*1.3,155,89,338,278);
    box(35,6,22,516,cream,4);
    pipe();
    if(t>17.25)hanging();
    if(t<4.875||t>17.45){ground();doorstep()}
   })
  }
  for(let i=0;i<15;i++){
   let x=i<4?-259+i*82:510+i*76;
   if((view===walk&&x<1)||(x>520&&x<816))continue;
   bloom(x,ey+437+36*sin(i*14),.93+.34*cos(i*7),.18*sin(t*3+i))
  }
  at(1070,0,chimney);
  if(t>=3.59&&t<18.26){g.save();g.beginPath();g.rect(-600,-430,2510,430);g.clip();g.scale(1,pitch);crew(true);g.restore()}
  if(ry<840 || z<2.5)group(0,0,0,1,pitch,()=>{
   roof();
   if(t>=3.59&&t<18.26){g.save();g.beginPath();g.rect(-600,-430,2510,1130);g.clip();crew();g.restore()}
   if(t<5.38)flaking()
  });
  at(0,ey,()=>{
   box(-16,-2,1352,23,'#a19b83',5,3);box(-16,-3,1352,16,'#e4dcc0',3,3);
   box(-20,-6,1360,8,ivory,1,2);
   for(let x=17;x<1319;x+=161){box(x,-4,9,24,'#b28a60',2);dot(x+4,10,1.6,cream)}
  });
 },lean,z);
 if(view===walk && t<4.875)opening();
 weather()
}

// Layered paper truck. Keep the sign, wheels and glass in separate planes.
const steel='#8fa5a4',brass='#eca23d',darkTeal='#185762',bright='#62ada5',rubber='#182732';
function chrome(x,y,w,h,r=3){
 box(x,y,w,h,shade(x,y,x,y+h,'#e1e4d5','#98b1b2','#526b7b','#9badac'),3,r);
 line(x+r,y+1.5,x+w-r,y+1.5,'#fff7dc',2)
}
function rivet(x,y,r=3){dot(x,y,r+1,'#0e3545',1);dot(x-.5,y-.6,r,'#91afb1');line(x-r*.5,y-1,x+r*.5,y-1,ivory,1.25)}
function lens(x,y,w,h,col){
 box(x-3,y-3,w+6,h+6,'#192e38',3,5);box(x,y,w,h,col,2,4);
 box(x+2,y+1,w-4,h*.42,'#ffedc391',0,3);
 for(let X=x+5;X<x+w-2;X+=5)line(X,y+3,X,y+h-2,'#fffbd96b',1.6)
}
function wheel(x,y,spin){
 at(x,y,()=>{
 dot(0,0,117,'#102431',5);dot(0,0,110,'#242e38',3);
 for(let j=0;j<40;j++)at(0,0,()=>{line(-3,-115,2,-107,'#3d4850',3.6);line(1,-114,4,-109,'#13202c',2)},j*TAU/40+spin);
 dot(0,0,99,'#202a33',2);dot(0,0,91,'#0e202b');dot(0,0,87,'#303c45');
 dot(0,0,79,'#152130');dot(0,0,74,cream,3);dot(0,0,68,shade(-15,-68,20,68,'#f5edcf','#647c83','#d7e3d8'),3);
 dot(0,0,61,'#627782');dot(0,0,56,'#93a7a7',2);
 at(0,0,()=>{
 for(let j=0;j<8;j++)at(0,0,()=>{
  oval(0,-47,10,6,cream,1);oval(0,-48,9.5,6,ink);
  rivet(0,-31,3.7)
 },j*PI/4);
 },spin);
 dot(0,0,25,darkTeal,2);dot(0,0,21,brass,2);dot(0,0,16,shade(0,-16,0,16,'#ffe398','#d07c2f','#a94625'),1);
 stroke('M-12 -5Q-7 -15 5 -12',cream,3);
 stroke('M-93 -28Q-77 -79 -28 -93','#596169',2)
 })
}
function rack(){
 for(let x of [167,590,968]){
  box(x-10,35,35,60,ink,6,3);box(x-3,46,9,45,steel,2);
  box(x-29,80,72,13,darkTeal,4,3);rivet(x-18,87);rivet(x+32,87)
 }
 box(50,63,1145,11,'#123645',4,2);line(55,63,1190,63,steel,3);
 // Telescoping rails, end shoes, locks and rope
 for(let [left,right,y] of [[135,1374,-32],[52,1253,2]]){
  for(let x=left+27;x<right-5;x+=66){
   box(x,y+4,17,48,ink,3,2);box(x+1,y+7,12,46,steel,1,1);box(x+2,y+9,4,43,'#e5dacf')
  }
  for(let h of [y,y+41]){
   box(left,h,right-left,16,'#994521',4,3);box(left,h+1,right-left,10,'#dd6c35',2,3);
   line(left+5,h+1,right-6,h+1,'#ffb76a',2.8);
   for(let X=left+34;X<right;X+=66)dot(X,h+7,2.5,'#853620');
   for(let x of [left-2,right-17]){box(x,h-2,19,20,ink,2,3);rivet(x+9,h+7,2.6)}
  }
 }
 for(let x of [234,785,1105]){
  box(x-7,-38,30,102,'#103340',4,4);box(x-3,-37,18,101,jade,1,3);line(x+1,-33,x+1,59,bright,2);
  chrome(x-9,5,36,25);box(x-3,10,23,13,ink,0,2);box(x,11,17,9,'#efb149',1,1)
 }
 for(let i=0;i<4;i++)stroke('M'+(496+i*6)+' 11 q0 57 49 47 q44 -4 45 -49','#6d4126',6);
 for(let i=0;i<4;i++)stroke('M'+(495+i*6)+' 10 q0 57 49 47 q44 -4 45 -49','#edc692',3);
}
function cabGlass(){
 const glass='M1140 201Q1140 191 1152 191H1327Q1343 191 1350 205L1417 341H1140Z';
 path('M1129 198Q1129 180 1146 180H1330Q1349 180 1359 201L1432 351H1129Z',ink,5);
 path(glass,shade(1190,191,1270,342,'#478198','#a9cfd0','#f5d692'));
 g.save();g.clip(new Path2D(glass));
 path('M1140 343V303L1180 273L1302 308L1356 292L1435 318V346Z','#69938c');
 // Seat, driver in cap, steering column and jacket.
 box(1142,242,42,120,'#223948',5,14);box(1144,245,11,112,'#775742',2,6);
 line(1352,340,1316,306,ink,10);line(1301,278,1332,332,ink,11);line(1300,276,1325,319,steel,3);
 box(1201,257,32,42,'#ad6542',2,5);
 path('M1171 352L1177 308Q1181 279 1203 275L1240 279Q1260 283 1275 346Z',red,4);
 poly([1185,285,1199,278,1239,343,1222,344],gold,2);
 poly([1193,280,1201,270,1246,277,1240,293],'#87362b',2);
 oval(1218,237,36,38,'#df9560',3);
 path('M1184 224Q1171 245 1193 266L1207 265L1210 235 1244 228Z','#512f23');
 oval(1208,244,8,10,'#e09561',2);dot(1210,245,3,'#ac5634');
 poly([1248,232,1262,245,1249,248],'#c57747');
 path('M1216 249Q1231 261 1251 252L1256 262Q1250 280 1224 271Z','#5c3828',2);
 line(1219,233,1251,233,ink,5);box(1233,232,19,11,ink,2,4);line(1236,234,1244,234,steel,2);
 path('M1176 225Q1175 198 1205 198Q1236 194 1247 221Z','#224960',3);
 line(1180,224,1266,222,darkTeal,9);line(1219,220,1266,219,'#e2a03f',4);
 limb(1220,307,1254,327,31,'#aa3928');limb(1255,325,1305,301,18,'#d38856');dot(1305,300,12,'#efab76',3);
 poly([1318,346,1336,314,1417,298,1429,350],ink,4);
 poly([1168,191,1221,191,1147,342,1095,342],'#fff9de2b');
 poly([1336,188,1377,188,1304,345,1263,345],'#fff9de3b');
 poly([1323,188,1329,188,1255,345,1249,345],'#fff9de52');
 line(1151,196,1332,196,'#eeead18f',3);g.restore();
 line(1348,201,1405,335,ink,5);line(1353,202,1410,335,steel,3)
}
function cab(){
 path('M1080 591V150 Q1080 104 1121 104H1312Q1371 104 1394 154L1497 343L1637 354Q1691 358 1691 418V566L1660 589Z',shade(1150,147,1150,575,'#32948b','#207e78','#115361'),11);
 path('M1110 160V143Q1111 111 1141 111H1312Q1354 109 1381 158Z',ivory,4);
 box(1104,152,309,16,ink,4,7);box(1107,151,307,8,'#f9ddac',2,4);
 for(let x of [1154,1238,1322]){box(x-6,99,47,15,darkTeal,3,5);lens(x,96,32,12,'#f39324')}
 path('M1387 175 L1472 337 1443 337 1366 175Z',ink,3);
 poly([1391,186,1465,331,1452,331,1379,186],'#bbd6cf');
 line(1451,336,1420,266,ink,6);line(1421,267,1406,240,'#2f4e5c',4);
 cabGlass();
 path('M1484 350L1636 360Q1670 363 1680 394H1504Z','#3f9891',2);line(1508,359,1649,372,'#96cabb',4);
 box(1108,367,355,13,cream,2,3);box(1108,382,356,9,brass,2,2);
 stroke('M1121 172L1121 566Q1121 579 1135 579H1264L1289 502Q1320 429 1448 427V367',ink,4);
 stroke('M1126 176V561Q1126 574 1136 574H1259','#6da797',2);
 for(let y of [390,535]){box(1113,y,15,35,'#124554',2,3);line(1117,y+3,1117,y+32,steel,3)}
 box(1147,408,72,21,ink,2,8);chrome(1146,407,68,11,4);dot(1162,438,7,ink,2);rivet(1162,438,4);
 box(1134,572,121,6,brass,2,3);box(1097,594,164,25,ink,5,5);chrome(1094,592,169,17,4);
 for(let x=1106;x<1254;x+=14)line(x,595,x+5,602,'#526d72',3);
 // Two-point mirror bracket, side mirror and convex insert
 line(1441,354,1472,227,ink,7);line(1440,357,1488,309,ink,6);line(1439,350,1470,229,steel,2.6);
 box(1456,223,45,92,ink,4,8);chrome(1461,226,37,82,6);box(1466,231,25,48,'#53849a',1,5);line(1470,256,1484,235,'#d4ebdf',4);dot(1478,293,11,ink,2);dot(1477,292,8,'#a1c2c2');
 lens(1483,371,32,14,'#f9ad32');
 box(1514,398,109,64,darkTeal,2,8);
 for(let j=0;j<5;j++){let x=1526+18*j;line(x,410,x-3,449,ink,10);line(x+5,409,x+2,450,'#6dac9f',2)}
 box(1669,411,27,143,'#243d45',4,7);
 for(let j=0;j<9;j++)chrome(1670,415+j*15,26,6,2);
 box(1614,412,52,81,ink,3,12);chrome(1618,415,45,74,8);lens(1625,421,32,39,'#ffcd57');lens(1625,470,32,12,'#dd692c');
 chrome(1573,550,150,56,9);box(1574,574,148,11,ink,2,3);rivet(1606,592,4);rivet(1701,592,4);
}
function truckArt(){
 // Top clearance for the upper ladder rail.
 g.translate(0,52);
 box(58,506,1516,104,ink,9,16);
 box(43,591,1545,47,rubber,5,7);
 for(let x of [118,1278]){box(x,587,29,108,'#23303a',4,4);line(x+6,602,x+6,685,'#58646b',2)}
 rack();cab();
 // Double return on the cream sign panel, small fasteners and marker lights
 box(19,90,1095,490,ink,10,20);box(27,96,1077,478,'#a6aea0',4,17);
 box(35,103,1062,456,'#f1c17a',3,12);box(47,115,1038,432,shade(0,116,0,547,'#fff8e2','#fff0ce'),1,8);
 for(let x=68;x<1086;x+=57){rivet(x,108,2.3);rivet(x,538,2.3)}
 for(let x of [72,460]){
  let w=x===72?46:596;
  for(let y of [483,501,519]){line(x,y,x+w,y,'#dfc496',4);line(x,y+3,x+w,y+3,'#fffae2',3)}
 }
 for(let y=143;y<530;y+=47){rivet(40,y,2.7);rivet(1091,y,2.7)}
 for(let x of [76,525,1018])lens(x,90,44,12,'#e78329');
 for(let y of [154,329]){chrome(11,y,43,23,4);rivet(42,y+11,3);box(12,y-5,14,34,ink,3,3)}
 box(22,549,1083,26,brass,3);box(21,570,1093,18,jade,3);
 for(let x of [59,484,681,878,1035]){box(x,554,51,11,ivory,1,2);box(x,554,24,11,red,1,1)}
 box(2,419,42,119,ink,3,7);lens(9,428,28,42,red);lens(9,477,28,18,ivory);lens(9,502,28,25,gold);
 chrome(2,569,155,43,7);box(7,585,120,9,ink,1,2);rivet(23,600);
 // Underbody utility cabinets, recessed pulls and aluminum tread.
 box(455,586,608,95,ink,5,7);
 for(let i=0;i<3;i++)at(461+199*i,590,()=>{
  chrome(0,0,194,83,5);box(6,6,182,70,'#37616a',2,4);box(9,9,176,64,'#527d7c',1,4);
  for(let k=0;k<3;k++)for(let j=0;j<10;j++){
   let x=18+17*j,y=18+21*k;
   if(!k&&j>=3&&j<7)continue;
   line(x-3,y+4,x+3,y-3,'#28535a',2);line(x-1,y+5,x+5,y-2,'#83a8a0',2)
  }
  box(68,9,57,26,ink,1,4);chrome(74,12,45,11,2);rivet(96,28,3)
 });
 for(let x of [280,1438])at(x,602,()=>{
  path('M-148 12 A148 148 0 0 1 148 12Z',ink,5);
  stroke('M-144 9A144 144 0 0 1 144 9',darkTeal,28);
  stroke('M-145 9A145 145 0 0 1 145 9',jade,19);
  stroke('M-149 5A149 149 0 0 1 149 5','#8bc0af',4);
  stroke('M-133 7A133 133 0 0 1 133 7','#102a38',6);
  for(let j=0;j<=6;j++)rivet(-144*cos(j*PI/6),8-144*sin(j*PI/6),2.6)
 });
}
function brand(){
 if (client.graphics === false || client.graphics?.length === 0) return;
 let ratio=logo.width/logo.height,w=min(199,189*ratio),h=w/ratio;
 g.drawImage(logo,178-w/2,248-h/2,w,h);
 g.drawImage(logo,1211-w*.42/2,493-h*.42/2,w*.42,h*.42);
 type(client.name,674,178,74,ink,'Sign',763);
 line(314,231,1030,231,'#da8a37',5);
 let digits=client.phone,sz=107;
 g.font=sz+'px Sign';let ws=[...digits].map(a=>g.measureText(a).width+2),width=ws.reduce((a,b)=>a+b);
 let n=0;
 group(676,296,0,min(1,766/width),1,()=>{
 let x=-width/2;[...digits].forEach((ch,i)=>{
 let st=/[0-9]/.test(ch)?client.digits[n++]:99;let u=pulse(st-.07,st+.04,st+.16,st+.29);
 at(x+ws[i]/2,-7*u,()=>type(ch,0,0,sz,u>.15?'#c2402a':ink,'Sign'),0,1+.078*u);x+=ws[i]
 })
 });
 box(75,365,983,87,ink,3,10);type(client.website,567,405,64,cream,'Sign',923);
 let [a,b]=client.urlTimes;
 if(t>a&&t<b){let x=10+1140*(t-a)/(b-a);type(client.website,567,405,64,shade(x-97,0,x+97,0,cream,gold,cream),'Sign',923)}
}
// Cut on the arrival. Keep the curb level while the truck brakes.
function arrival(){


 at(0,0,()=>{
  box(0,904,1920,180,'#cfaa78',6);box(0,905,1920,15,'#f9e3b1',3);
  box(0,925,1920,174,'#657473');
  for(let i=0;i<8;i++)box(i*370-57-270,1010,189,16,cream,3,4)
 });

 const u=clamp((t-20.5)/1.60),ease=(3*u-u*u*u)/2;
 const X=mix(-398,98,ease),Y=234;
 at(X,Y,()=>{
  oval(857,705,798,33,'#1b263755');
  for(let x of [280,1438])oval(x,715,113,10,'#101a2e80');
  g.drawImage(truck,0,-52,1735,792);
  for(let x of [280,1438])wheel(x,602,(X-98)/116);
  brand()
 })
}
function renderAt(seconds){
 // Direct seeks need the same round stroke ends as playback through the rain.
 main.lineCap='round';
 t=min(30,max(0,Number(seconds)||0));g=main;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;box(0,0,1920,1080,'black');
 if(t>0&&t<30){edit();g.drawImage(paper,0,0);let fade=1-s(0,.19)+s(29.36,29.94);if(fade)box(0,0,1920,1080,'rgba(0,0,0,'+fade+')')}
}
// Studio pack, standalone review, or plain local HTTP.
async function asset(path) {
  let host;
  try {
    if (window.parent !== window && typeof parent.filmPack === 'function') host = parent;
  } catch (error) {
    if (error.name !== 'SecurityError') throw error;
  }
  if (host) {
    const blob = await host.filmPack(path);
    if (blob) return blob;
  }
  const response = await fetch(window.reviewAssets?.[path] || path);
  if (!response.ok) throw new Error('Cannot load ' + path);
  return response.blob();
}

async function setup(){
 client = JSON.parse(await (await asset('client/client.json')).text());
 client.words = client.lines[0].text.split(/\s+/);
 logo = new Image();
 const url = URL.createObjectURL(await asset('client/' + client.logo));
 try {
  logo.src = url;
  await logo.decode();
 } finally {
  URL.revokeObjectURL(url);
 }
 for (const family of ['Quilt', 'Sign']) {
  const data = await asset(family.toLowerCase()+'.ttf');
  document.fonts.add(await new FontFace(family, await data.arrayBuffer()).load());
 }
 grain=noise();
 paper=layer(1920,1080,()=>{g.fillStyle=grain;g.fillRect(0,0,1920,1080);let im=g.getImageData(0,0,1920,1080);for(let i=0;i<im.data.length;i+=4){let u=im.data[i]-128;im.data[i]=im.data[i+1]=im.data[i+2]=u<0?8:251;im.data[i+3]=abs(u)*.43}g.putImageData(im,0,0)});sky=layer(2400,1300,skyArt);meadow=layer(2800,1400,hills);facade=layer(1380,1070,house,1.3);setStreet();truck=layer(1735,792,truckArt,1.5);
 roofParts={deck:layer(1320,504,decking,2.5),tabs:tabColors.map((c,i)=>layer(111,81,()=>makeTab(c,i),4)),felt:layer(1320,504,()=>{
 box(0,0,1320,504,'#45505b');for(let i=0;i<4;i++){let y=i*126;box(0,y,1320,122,'#737e83',4);line(1,y+16,1319,y+16,'#c9c3ae',2,[17,10]);for(let j=0;j<19;j++)dot(j*74+7,y+102,3,'#2f4654')}texture(1320,504,.24)})};
 Object.assign(window,{client,renderAt,duration:30});
 let params=new URLSearchParams(location.search);renderAt(+params.get('t')||0);
 if(params.has('play')){let start=performance.now();function tick(now){renderAt((now-start)/1000);if(t<30)requestAnimationFrame(tick)}requestAnimationFrame(tick)}
}
window.filmReady = setup();
