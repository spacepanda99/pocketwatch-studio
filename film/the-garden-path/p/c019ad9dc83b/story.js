'use strict';
const frame=(x,y,k,fn,roll=0)=>at(800,450,()=>{g.translate(-x,-y);fn()},roll,k);
function still(key,fn,scale=1){layer(key,0,0,1600,900,fn,scale)}
function tone(){
 still('corners',()=>{let v=g.createRadialGradient(775,405,262,789,422,946);v.addColorStop(0,'#43160e00');v.addColorStop(1,'#290f285b');R(0,0,1600,900,v)},.5);
 g.save();g.globalCompositeOperation='overlay';g.globalAlpha=.36;
 g.fillStyle=g.createPattern(bake('fibre',512,512,grain,1),'repeat');g.fillRect(0,0,1600,900);g.restore()
}
function stone(x,y,z,a,col,shape=0){
 at(x,y,()=>{
 const p=shape?'M-151 -49L-111 -82L71 -77L158 -37L142 38L84 75L-96 68L-168 21Z':'M-160 -41L-76 -76L114 -80L166 -13L135 53L-72 77L-147 49Z';
 at(0,15,()=>P(p,'#8c6047',9));P(p,col,6);
 P('M-151 -43L-70 -73L94 -68L-98 -49L-145 -17Z','#fffbe447');
 for(let j=1;j<22;j++){let x=111*cos(7.38*j),y=43*sin(15.39*j);L(x,y,x+9+j%6,y-2,j%3?'#cc9a643f':'#fffeed66',3)}
 },a,z)
}
function paving(){
 R(0,0,1600,900,grad(0,900,'#488457','#9fc451','#77a33e'));
 for(let i=0;i<760;i++){let x=1600*rnd(),y=900*rnd();L(x,y,x+7,y-10,one(['#3c6b40','#b7ce5e','#dbdc73']),4)}
 for(let j of [0,1])at(1600*j,0,()=>{
  for(let i=0;i<8;i++){fan(55+i%3*97,145*i,196,i*.24+.72);bloom(83+i%3*96,142*i,50+rnd()*55,[1,2,3,5][i%4],i)}
 },0,j?-1:1,1);
 stone(609,1,1.83,.26,'#e4b982',1);stone(1021,889,2.32,-.26,'#ffdca8');
 for(let j=0;j<18;j++)fleck(392+852*(j%2)+sin(j*29)*112,874*rnd(),7+9*rnd())
}
function maryJane(x,y,angle,scale){
 at(x,y,()=>{
 R(-31,80,62,344,peach,24,4);
 R(-39,44,78,147,ivory,25,6);R(-45,163,90,25,cotton,10,4);
 R(-58,-95,116,213,'#662031',54,8);R(-53,-99,106,211,red,48,7);
 R(-37,-18,74,113,ivory,29,3);R(-51,5,102,24,'#d13530',4,4);
 E(-40,16,11,12,saffron,3);stroke('M-38 -54Q-30 -79 1 -81','#ff9683',6)
 },angle,scale)
}
function overhead(){
 let q=go(.18,1.02),w=go(1.05,1.68),lift=pulse(1.32,2.03);
 frame(800,450,1.25-.12*q+.29*w,()=>{
 still('top',paving);
 stone(800,426,2.63-.43*q,-.27+.19*q,grad(-72,136,'#ffedc4','#f4cb95'));
 for(let j of [-1,1])at(800,398,()=>{
  const x=389-63*q+613*w;
  cuff(x+484,-463-w*216,x,-31-227*w,teal,167,12);glove(x,-31-227*w,2.9,2.33-.32*q)
 },0,j,1);
 let a=go(1.38,2.01),b=go(1.77,2.53);
 maryJane(740-61*a,1001-544*a,-.17,.95+.36*lift);
 maryJane(957,1071-513*b,.11,1+.19*beatPath(1.8,2.46));
 bloom(1025,303,30,1,1);
 light()
 },.095-.18*go(0,2.3))
}
function beatPath(a,b){return pulse(a,b)}
function memoryGlow(){
 R(0,0,1600,900,grad(0,900,'#427974','#b3c878','#e8b34e'));glow(854,420,749,'#fff4be');
 for(let i=0;i<154;i++){let x=rnd()*1600,y=rnd()*900,r=5+rnd()*70;E(x,y,r,r,one(['#fff8c93a','#ffdf8b48','#fffdd63a']))}
 for(let j of [0,1])at(j*1600,0,()=>{
 fan(0,895,460,.64);bloom(60,785,162,3);bloom(265,915,141,2);bloom(21,493,86,1)
 },0,j?-1:1,1)
}
// The long finger is the stationary registration point across the time cut.
function hands(wedding,first){
 const close=first?go(2.41,3.2):wedding?go(19.27,19.98):1;
 let slide=(1-close)*133-32;
 still('haze',memoryGlow);
 frame(800,450,first?1.03+.19*close:wedding?1.07+.12*close:1.19-.15*go(20.37,21.55),()=>{
 at(767,435,()=>{
 at(108+slide,73+slide*.19,()=>{
 let k=wedding?1.23:.84;
 at(0,0,()=>{
 P('M-47 -71Q30 -94 139 -12L790 173L817 483L78 95Q19 109 -49 57L-120 5Z',peach,8);
 P('M16 -31Q-3 -107 -69 -98Q-128 -91 -116 -54L-52 -5Z',peach,6);
 if(wedding){
  P('M258 14L719 111L787 520L187 181Z','#fff8ddc9',6);
  for(let i=0;i<9;i++)fleck(255-8*i,15+i*20,19)
 }
 at(wedding?191:142,78,()=>{
  if(wedding)for(let j=-4;j<=4;j++)E(2*cos(j),j*19,11,11,ivory,4);
  else{R(-13,-74,26,152,red,5,4);posy(0,-8,1.74)}
 },.38)
 },0,k)
 });
 P('M-673 -622L-163 -229C-48 -207 -38 -142 -14 -91L62 117C87 193 12 211 -12 153L-68 22Q-136 50 -228 -57L-355 -99L-802 -372Z',grad(-230,412,'#db8048','#f09e65'),10);
 for(let j=0;j<3;j++)at(-196+44*j,-67+25*j,()=>{
 R(-24,-31,49,107-j*4,dadSkin,24,5);stroke('M-16 24L10 21','#b7553857',4)
 },-.49);
 P('M-177 -158Q-74 -170 -57 -104L-32 -36Q-33 -6 -64 -22L-118 -77L-184 -96Z','#e58c52',5);
 P('M-925 -499L-568 -839L-164 -280L-369 -29Z',wedding?formal:'#237c76',10);
 at(-272,-153,()=>{
 R(-173,-51,346,80,wedding?ivory:'#7fc2a1',9,8);E(104,-13,15,15,wedding?gold:ivory,4);
 if(wedding){R(-162,-125,324,82,suit,7,4);for(let i=0;i<3;i++)E(55+i*32,-85,11,11,honey,3)}
 },-.84);
 if(wedding){for(let j=0;j<4;j++)stroke('M-42 '+(56+7*j)+'l19 -9','#a4553559',2)}
 // The curled fingers gradually close over Dad's index finger.
 at(75+slide,71+slide*.19,()=>{
 let k=wedding?1.2:.86;
 at(0,0,()=>{
 for(let i=3;i>=0;i--){
  let l=133-i*11,r=24-i*1.2;
  at(-39+i*9,-55+37*i,()=>{
  R(-l*.53,-r,l,r*2,grad(-r,2*r,'#ffc68e','#f2a265'),r,5);
  R(-l*.48,-r*.61,r*1.28,r*1.02,'#ffd1a4',10);
  if(wedding&&i===2){R(-18,-r-2,17,r*2+5,gold,4,3);R(-13,-r-2,4,r*2+4,'#ffea96');P('M-24 -9L-7 -21L5 -6L-10 9Z',ivory,3);spark(-10,-7,25*pulse(19.82,20.3))}
  },.27*(1-close)-.15+i*.02)
 }
 },0,k)
 });
 },.015*sin(2*T));
 light()
 },-.035)
}
function fence(){
 R(0,0,1600,900,grad(0,660,'#59aeb2','#ffecae','#fff2cc'));
 glow(1038,167,595,'#fffbd3');
 for(let i=0;i<26;i++){let x=i*67;
 E(x,445,114,80+126*rnd(),one(['#8cb458','#7aaa67','#96bf57']),4);
 P('M'+x+' 604v-208l31 -27l31 27v208Z','#ffedc4',3)
 }
 R(0,463,1600,42,'#eec589',1,4);
 R(0,588,1600,312,grad(588,312,'#72ae54','#cee06f'));
 for(let j=0;j<5;j++)border(j*428-82,644,.897)
}
function treeLeaves(x,y,col,a=0){
 at(x,y,()=>{
 P('M0 -112L19 -58L57 -72L51 -29L96 -29L79 1L101 22L38 32L49 52L7 48L0 87L-8 48L-44 54L-38 32L-106 21L-76 1L-97 -30L-52 -28L-57 -69L-16 -56Z',col,4);
 L(0,-79,0,78,'#ffdfa480',4);
 for(let j of [-1,1])L(0,20,57*j,-7,'#ffdfa480',4)
 },a)
}
function drifting(count,age,autumn=false){
 for(let j=0;j<count;j++){
 let f=(age*(.108+.056*sin(j*28))+j*.61803+5)%1;
 let x=(j*577+115*f+91*sin(8*f+j)+1770)%1920-130,y=f*1140-130;
 if(autumn)at(x,y,()=>cameo('leaf'+(j%4),250,250,()=>treeLeaves(0,0,[gold,'#c34320','#ea792f','#ffe089'][j%4],0),0,0,1,f*7+j,1,.5),0,.14+.075*(j%4),.24*sin(j+f*11));
 else at(x,y,()=>cameo('flurry'+(j%3),54,54,()=>P('M-17 -9Q-7 -21 0 -11Q21 -24 16 1Q14 13 -7 20Z',j%3?'#fff7dc':'#ffad94',2),0,0),f*10+j,(.23+.22*(j%4)),.67*cos(j+f*16))
 }
}
function pathRow(scroll,y=742){
 let base=-(scroll%310);
 for(let j=0;j<8;j++)cameo('sandstone',362,174,()=>stone(0,0,1.02,-.013,'#efcc92'),base+310*j,y,1,0,.8,1.35);
}
function foreground(distance,wedding=false){
 let k=distance%810;
 for(let i=-1;i<4;i++){
 let x=i*810-k;
 if(x< -530||x>1810)continue;
 cameo('foreground'+wedding,940,370,()=>{
  for(let j=0;j<7;j++)fan(-315+j*97,201,142+89*rnd(),.67*sin(j*2));
  for(let j=0;j<7;j++)bloom(-301+j*96,147+54*sin(j*3.9),65+rnd()*51,wedding?(j%3?3:2):[2,3,1,0][j%4],j*.4)
 },x,804,1,0,1,1.02)
 }
}
function treeTrunk(x,a){
 at(x,0,()=>layer('tree',-610,-120,1220,1100,()=>at(610,120,()=>{
 P('M-145 952Q-21 533 -79 298L-270 -14H-79L22 156L103 -34H219Q74 190 62 333L140 925Z','#633136',8);
 P('M-80 885Q-11 559 -50 330L-13 352L-9 632L-35 882Z','#8d4731',3);
 for(let j=-2;j<=2;j++)fan(j*119,-5,241,PI+j*.4);
 for(let j=0;j<7;j++)foliage(-50+19*j,869,201,Math.sin(j*4),j%4)
 }),1),a)
}
function promise(homecoming=false){
 let u=homecoming?go(21.55,23.13):go(3.65,6.88),pan=homecoming?43:430*u;
 let z=homecoming?mix(1.35,1.04,u):1.018+1.16*(1-go(3.65,5.1));
 let cy=homecoming?mix(379,450,u):mix(681,450,go(3.65,5.1));
 frame(800+52*(homecoming?1-u:1-go(3.65,5.1)),cy,z,()=>{
 still('fence',fence);
 pathRow(pan);
 let a=homecoming?0:T*4.8,d=homecoming?0:1;
 const x=616+u*47,y=723;
 let hop=homecoming?0:67*pulse(4.27,4.98)+43*pulse(5.43,6.05);
 let h=[x+168,y-231-hop*.55];
 dad(x,y,1,a,d,false,h,1);
 girl(x+277,y+20-hop,.72,0,a*1.45+.7,d,[h[0]+18,h[1]+21],homecoming?go(21.53,21.99):0,!homecoming&&T<5.56);
 butterfly(1274-204*u,347-161*sin(u*5),.91);
 if(T>=6.24&&!homecoming){let tx=between(6.24,6.88,1920,805);treeTrunk(tx,.04)}
 foreground(168+pan*1.54);
 light()
 })
}
// A low hedge separates the family path from the work beds.
function workGarden(autumn,q){
 let old=t,dx=q*126;
 still('fence',fence);
 let k=.67,off=(autumn?641:0)-dx;
 t=autumn?9.69+3.15*q:5.94+3.68*q;
 at(off,0,autumn?tending:pruning,0,k);
 t=old;
 treeTrunk(off+(autumn?9:1054),.012);
 for(let j=0;j<5;j++)cameo('hedgerow',681,357,()=>{
  for(let i=0;i<9;i++)fan(i*61-222,145,153+83*rnd(),sin(i*4)*.51);
  for(let i=0;i<14;i++)bloom(i*38-233,24+42*sin(i*1.36),30+rnd()*23,[3,5,1,2][i%4],i)
 },j*486-dx,565,1,0,1,1.03);
 R(0,706,1600,194,grad(706,194,'#739d4c','#b4cc55'));
 pathRow(369*q,795)
}
function summer(){
 let q=go(6.88,9.75);
 workGarden(false,q);
 let x=848+552*q;
 girl(x,803,.98,1,T*8.4,1);
 butterfly(x+279,168+81*cos(T*5),1.24);
 foreground(541*q);
 if(T<7.4)treeTrunk(mix(805,-397,go(6.88,7.39)),.04);
 if(T>9.08)drifting(16,T-9.08,true);
 light()
}
function fall(){
 let q=go(9.75,12.18);
 workGarden(true,q);
 R(0,0,1600,900,'#f0942725');
 girl(78+555*q,804,1.04,2,T*6,1);
 foreground(695*q);
 drifting(27,T-9.08,true);light()
}
function graduation(){
 let q=go(12.18,13.35),tilt=1-(1-sat((T-13.14)/1.33))**2,k=1.045+.23*tilt;
 frame(800+200*go(13.35,14.72),451-673*tilt,k,()=>{
 layer('blue',0,-900,1600,1801,()=>{
 R(0,0,1600,1800,grad(0,1370,'#086583','#39a8bd','#fbe5ab'));
 glow(1160,556,596,'#fff5b1c7');
 for(let j=0;j<6;j++)at(170+1300*(j%2),302+j*137,()=>{
 for(let i=-3;i<=3;i++)E(i*57,0,67,32+32*cos(i*.88),'#fffee77a')
 });
 for(let j=0;j<2;j++)at(1600*j,1556,()=>{
  for(let i=0;i<10;i++)E(i*88,0,111,216+331*rnd()-20*i,one(['#7bb665','#468767','#95b954']),5);
  border(0,87,.92)
 },0,j?-1:1,1);
 R(0,1570,1600,260,'#9dbe50')
 },1);
 pathRow(80*q,766);
 girl(583+128*q,763-38*pulse(13.02,13.54),1,3,T*6,1-q);
 foreground(112*q);
 },-.061*tilt);
 drifting(45,T-12);
 light();
 alpha(go(14.47,14.87),()=>glow(1024,371,1820,'#fffef2','#fff9e0ec'))
}
function pavilion(){
 R(0,0,1600,900,grad(0,900,'#266367','#72a673','#ffe09c','#768e4c'));
 for(let j=0;j<48;j++){
  const x=1600*rnd(), y=660*rnd(),r=113+133*rnd();
  E(x,y,r,r,one(['#0b55445c','#759f5e84','#52955155']))
 }
 glow(832,282,765,'#fffbd7','#ffd37800');
 for(let i=0;i<196;i++){
  const r=5+48*rnd();
  E(rnd()*1600,rnd()*610,r,r,one(['#fff9da53','#ffec9841','#ffffff41']))
 }
 for(let i=0;i<2;i++)at(1600*i,0,()=>{
  stroke('M-10 9Q330 263 817 1','#675037',4);
  for(let j=0;j<13;j++){
   let u=j/13, x=660*u+157*u*u,y=9+508*u-516*u*u;
   L(x,y,x,y+18,ink,4);
   glow(x,y+26,46,'#ffef97');E(x,y+26,10,13,ivory,2)
  }
  R(294,-70,41,752,'#cb8444',0,7);
  P('M302 -100Q240 234 289 342Q187 535 236 687Q298 668 358 696L333 340Q473 297 740 -46Z','#fff8dfd9',5);
  P('M307 -100Q263 260 303 342L275 676L321 689L334 340Q346 177 470 -86Z','#fffefa9a',4);
  P('M304 -42Q482 205 867 -41L771 -78Z','#fff9ecd1',7);
  P('M304 -42Q461 259 794 -12Q549 120 304 -42Z','#fff7edc7',4);
  R(262,329,90,38,honey,6,7);
  for(let n=0;n<8;n++)fan(293,90*n,121,.47*sin(n*5));
  for(let n=0;n<8;n++)fan(256+n*77,-43+81*cos(n*.5),104,PI);
  for(let n=0;n<23;n++)bloom(251+n*26,-13+48*cos(n*.18)+19*sin(7*n),30+36*rnd(),[3,2,3,1,3][n%5],n);
  for(let j=0;j<18;j++)bloom(266+41*sin(j*4.4),18+j*37,25+38*rnd(),[3,2,3,5][j%4],j);
  border(-60,690,.93)
 },0,i?-1:1,1);
 R(0,678,1600,222,grad(678,222,'#8fb34d','#dfd785'));
 glow(735,157,320,'#ffeda140');
}
function wedding(){
 let enter=go(14.87,16.59),push=go(17.64,19.51),u=(T-14.87)/4.39;
 let cx=800+69*(1-enter)+56*push,cy=450-208*(1-enter)+46*push;
 let zoom=1+.92*(1-enter)+2.17*push;
 frame(cx,cy,zoom,()=>{
  still('arch',pavilion,1.48);
  pathRow(453*u,751);
  let a=3.88*(T-15),x=474+229*u,y=738,hand=[x+164,489+5*sin(a)];
  bridalVeil(x+313,y+15,.96,a+.23);
  dad(x,y,1,a,.74,true,hand,.24);
  girl(x+313,y+15,.96,4,a+.23,.75,[hand[0]+19,hand[1]+23],0,1);
  foreground(930*u,true);
 },.08*(1-enter));
 drifting(58,T-12);light();
 alpha(1-go(14.87,15.28),()=>glow(1024,371,1820,'#fffef2','#fff9e0ec'))
}
function closing(){
 still('drive',()=>{
  home(1,450,true);
  R(0,668,1600,238,'#536b70');R(0,668,1600,49,'#f2d1a6',2,5);
  for(let j=0;j<6;j++)R(338*j-101,786,187,8,'#ffe3bd',2);
 });
 E(800,757,622,31,'#162c389e',11);
 at(800-800*.796,115,()=>{
  layer('cart',0,0,1600,900,chassis,1.23);
  text(D.name,1025,328,60,801,ink,'Garden',1.4);
  L(655,363,1395,363,'#db9d45',3);
  responsive(D.phone,1025,422,106,812,ink,true);
  responsive(D.website,1025,500,63,770,wine,false);
  for(let x of [312,1252])cameo('parked-wheel',286,286,()=>wheel(0),x,692)
 },0,.796);
 still('rail',()=>{
  R(0,824,1600,76,grad(824,76,'#fcdfa1','#a15d35'),0,4);
  for(let j=0;j<10;j++)R(183*j,848,181,52,'#c68c58',4,2);
  for(let j of [0,1])at(1600*j,916,()=>{
   fan(0,0,213,.45);fan(209,63,182,-.2);
   bloom(83,-97,80,j?5:3,.6);bloom(199,-22,57,1);bloom(292,4,61,4)
  },0,j?-1:1,1)
 });
 const b=go(23.23,26.14);
 butterfly(47+137*b+164*sin(PI*b),456+370*b-116*sin(PI*b),1.17-.53*b);
 light()
}
function renderAt(seconds){
 T=Math.max(0,Math.min(30,seconds));t=T;seed=71;
 const mag=screenC.width/1600;g.setTransform(mag,0,0,mag,0,0);
 if(T<2.3)overhead();
 else if(T<3.65)hands(false,true);
 else if(T<6.88)promise();
 else if(T<9.75)summer();
 else if(T<12.18)fall();
 else if(T<14.87)graduation();
 else if(T<19.26)wedding();
 else if(T<21.55)hands(T<20.35,false);
 else if(T<23.12)promise(true);
 else closing();
 tone();
 alpha(1-go(0,.25)+go(29.37,29.96),()=>R(0,0,1600,900,'#081720'))
}
window.renderAt=renderAt;
window.warm=function*(){for(let cue of [2.6,4,8.2,11,13,17,26])yield ()=>renderAt(cue)};
