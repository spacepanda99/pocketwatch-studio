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
function planks(){
 for(let i=0;i<11;i++){
  let x=i*160-81;
  at(x,0,()=>{
   P('M0 965V44L22 14L133 12L157 40V965Z',['#ac5933','#bd683c','#ce793e','#bc6138'][i%4],6);
   P('M5 965V44L23 19H136L142 27L33 31L15 50V965Z','#ffca804e');
   L(151,47,151,944,'#54242c47',7);
   for(let q=0;q<13;q++){
    let l=14+rnd()*129,v=rnd()*932;
    stroke('M'+l+' '+v+'q'+(rnd()*26-13)+' 71 2 144t0 131','#66222535',2+rnd()*3)
   }
   let y=175+621*rnd();
   for(let j=1;j<=3;j++)stroke('M75 '+(y-j*22)+'q'+j*19+' 34 1 '+j*44+'q-'+j*23+' -37 -1 -'+j*44,'#63232956',3);
   E(76,68,10,10,'#62372a',3);E(74,65,8,7,'#f3ce91')
  })
 }
}
function wall(y){
 layer('wall',0,y,1600,968,planks,1.2);
 R(0,y+100,1600,64,'#894227',2,8);R(0,y+98,1600,12,'#ec9a54',2,4);
 for(let i=0;i<11;i++)E(160*i,y+134,8,8,cream,3)
}
function through(){
 let back=go(.12,3.65);
 frame(926-126*back,500-50*back,1.57-.56*back,()=>{
  t=5.98+T*.88;pruning();t=T;
  for(let i=0;i<6;i++)bloom(1054+i*91,585+55*sin(i*5),37+15*sin(i),[1,2,3][i%3],.07*sin(T*3+i));
  foreground(510*back)
 });
 for(let j of [0,1])at(j*1600,900,()=>{
  let q=go(0,2.32);
  cameo('banks',1200,950,()=>border(-266,339,1.27),206-472*q,97-255*q,1.4-.44*q,.06*sin(2*T))
 },0,j?-1:1,1);
 light();
 if(T>2.36){
  let r=between(2.36,3.84,1050,201);
  g.save();let clip=new Path2D();clip.rect(0,0,1600,900);clip.moveTo(800+r,450);clip.arc(800,450,r,0,TAU);
  g.clip(clip,'evenodd');
  R(0,0,1600,900,'#66322a');
  frame(800,460,r/119,()=>wall(0));
  for(let j=0;j<4;j++){g.lineWidth=r*(.51-.115*j);g.strokeStyle=['#79342694','#ed965545','#6d2e2b','#301c26'][j];g.beginPath();g.arc(800,450,r,0,TAU);g.stroke()}
  g.restore()
 }
}
function knothole(){
 let r=between(3.94,5.42,238,112);
 R(0,0,1600,900,'#75332b');
 frame(800,464,r/94,()=>wall(0));
 at(800,450,()=>{
  for(let j=3;j>=0;j--)E(0,0,99+j*13,99+j*17,['#381a1c','#652523','#9a4225','#dc8448'][j],5);
  g.save();g.beginPath();g.arc(0,0,91,0,TAU);g.clip();
  R(-100,-100,200,200,skins[0]);
  eye(0,0,3.7,between(4.32,4.6,-7,6),0,pulse(4.66,4.89));
  g.restore()
 },0,r/100)
}
function stones(){
 let q=go(5.42,7.86);
 frame(800,450,1.25-.18*q,()=>{
  still('turf',()=>{
   R(0,0,1600,900,grad(0,900,'#3b875b','#b7ce59'));
   for(let i=0;i<551;i++){let x=1600*rnd(),y=900*rnd();L(x,y,x+10,y-13,one(['#d9ec855c','#16494946']),3)}
   for(let i=0;i<10;i++){
    let x=780+245*cos(i*.49),y=i*113-40;
    for(let j of [-1,1]){
     fan(x+j*451,y,201,1.57*j);
     bloom(x+j*409,y,71+34*sin(i*2),[2,3,5,1][i%4],i)
    }
   }
  });
  for(let j=0;j<7;j++){
   let x=791+215*cos(j*.78),y=6+j*163;
   if(j===3)continue;
   stone(x,y,1.32,.1*sin(j),j%2?'#f1d29e':'#ffe7bb',j%2)
  }
  let u=go(5.61,6.53),v=go(6.55,7.29);
  at(650,482,()=>{
   stone(0,0,2.11-u*.72,-.24+.19*u,'#ffddb1');
   for(let j of [-1,1])at(0,0,()=>{
    let h=322-114*u+638*v;
    cuff(h+553,228,h,15,teal,133,6);glove(h,15,3.24,2.16)
   },0,j,1)
  });
  light()
 },.18-.47*q)
}
function vista(){
 R(0,0,1600,900,grad(0,620,'#51bede','#b5e6db','#fff1c6'));
 glow(489,183,475,'#fff3c587');
 for(let i=0;i<5;i++)at(106+371*i,79+114*(i%2),()=>P('M-114 0Q-101 -60 -52 -41Q0 -137 71 -45Q122 -43 139 0Z',cream,5),0,.63+.33*(i%2));
 for(let j=0;j<19;j++)E(j*95,540,136,206+97*rnd(),one(['#73b960','#3b9272','#a2c84e','#449569']),4);
 for(let j of [0,1])at(1600*j,490,()=>{
  for(let i=0;i<4;i++)fan(37,41,235+i*24,1.01-.43*i);
  for(let i=0;i<7;i++)bloom(16+i%3*61,-i*41,61,i%3?3:2,i)
 },0,j?-1:1,1)
}
function audience(kind){
 const close=kind===2, full=kind===1;
 let y=full?522:550;
 let reveal=full?go(15.5,16.58):go(7.86,10.52);
 let zoom=close?1.91+.28*go(18.16,18.75):full?1+.46*(1-reveal):1.34-.32*reveal;
 frame(close?800:full?800:668+123*reveal,close?381:450,zoom,()=>{
  still('vista',vista);
  let people=full?[[5,104,1.03],[3,305,.91],[1,491,1],[4,1152,.79],[2,1321,1.14],[6,1516,.85],[0,800,1.31]]:close?[[0,800,1.38]]:[[0,490,1.24],[1,867,1.07],[2,1294,1.17]];
  let fingers=[];
  for(let [id,x,z] of people){
   let start=7.87+.49*id;
   let up=close?1-go(18.94,19.4):full?1:go(start,start+.56);
   let height=full?[175,149,170,194,239,132,130][id]:158;
   if(close)height=176;
   let fy=y+252*z-(252+height)*z*up+6*sin(T*4+id);
   R(x-89*z,fy+79*z,178*z,390*z,shirts[id],30,3);
   let surprise=close?go(18.19,18.57):0;
   let a=.072*sin(T*3+id);
   face(id,x,fy,z,0,a,surprise);
   if(id===0&&(full||close)){
    let lower=close?go(18.17,18.54):1-go(15.54,16.12);
    let by=fy+z*(151*lower-7);
    for(let j of [-1,1]){
     rod(x+j*91*z,fy+206*z,x+j*145*z,by+47*z,43*z,shirts[id]);
     E(x+j*110*z,by+19*z,28*z,37*z,skins[id],5)
    }
    binoculars(x,by,z*1.12,a)
   }else if(up>.41)fingers.push([x,z,id,up])
  }
  const dogX=full?1031:1096,hop=full?1:go(9.34,10.01),dogY=y+175-338*hop+8*sin(T*5);
  if(!close){
   for(let j of [-1,1])rod(dogX+j*65,dogY+92,dogX+j*73,y+132,44,skins[1]);
   puppy(dogX,dogY,full?.77:1);
   for(let j of [-1,1])E(dogX+j*63,dogY+91,20,31,skins[1],3)
  }
  wall(y);
  for(let [x,z,id,u] of fingers)for(let j of [-1,1])paw(x+j*77*z,y+27+45*(1-u),skins[id],j);
  foreground(T*23);
  light()
 })
}
function maple(x,y,z){
 cameo('maple',650,635,()=>{
  for(let j=0;j<6;j++)E(94*cos(j*1.05),122*sin(j*1.05),132,128,'#7d2833',11);
  for(let i=0;i<118;i++){
   let a=2.4*i,r=216*sqrt(i/118);
   at(r*cos(a),r*sin(a),()=>{
    let col=one(['#f48934','#c0372e','#e74725','#e4622b','#ffae39','#ad2929']);
    P('M0 -59L11 -25L39 -42L31 -8L61 -7L30 16L36 34L6 29L0 51L-5 28L-33 37L-29 16L-61 -8L-29 -9L-41 -40L-13 -27Z',col,3);
    L(0,-42,0,37,'#ffdf736b',3);for(let j of [-1,1])L(0,17,j*27,-16,'#ffdf736b',2)
   },a+.5,.62+.46*rnd())
  }
 },x,y,z,0,z,1.17)
}
function barrow(){
 let q=go(10.64,12.35);
 frame(800,450,1.09,()=>{
  still('vista',vista);wall(455);
  R(0,690,1600,210,'#97b750');
  for(let j=0;j<6;j++)cameo('bed',610,480,()=>border(-205,181,.79),j*423-445*q,509);
  let x=492+620*q;
  at(x,677+6*sin(T*19),()=>{
   L(-681,-229,157,-29,navy,33,5);L(-680,-228,-487,-183,honey,44,4);
   L(-301,-120,-297,28,navy,18,4);L(-314,32,-269,31,navy,14,3);
   at(-640,-401,()=>worker(true,false),.19,.84);
   cuff(-649,-320,-565,-204,'#ef8d35',64,5);glove(-557,-209,.27,1.22);
   E(122,-4,108,109,navy,7);E(122,-4,78,78,cream,4);E(122,-4,63,63,teal,5);
   for(let j=0;j<8;j++)at(122,-4,()=>L(0,0,57,0,mint,8,2),j*TAU/8+q*10);
   E(122,-4,23,23,honey,3);
   cameo('load',821,645,()=>{
    for(let i=0;i<3;i++)border(-226+157*i,129,.72);
    P('M-329 76L364 54L208 225L-196 225Z',grad(54,181,'#e35328','#b52929'),9);
    L(-217,109,243,92,'#ff965d',6);L(-344,74,376,50,'#ffcc58',23,5)
   },-61,-348,1,.023*sin(T*12))
  });
  foreground(q*963);light()
 });
 let x=2170-1370*go(11.29,12.35);
 at(x,450,()=>{
  P('M-94 574Q-23 150 -148 -380H135Q38 -211 72 572Z','#512a2a',8);
  maple(0,-295,1.77+1.67*go(11.87,12.35))
 })
}
function landscape(){
 R(0,0,1600,900,'#398056');
 for(let j=0;j<16;j++)R(j*104,0,105,900,j%2?'#96bf4c':'#86b847');
 for(let i=0;i<1300;i++){let x=1600*rnd(),y=rnd()*900;L(x,y,x+6,y-6,'#ffe68d4a',3)}
 // A pair of sinuous paths joins the patio to a pond and flower beds.
 for(let [w,c] of [[148,'#654733'],[134,'#d39e62'],[124,'#ffe5a9']]){
  stroke('M806 -30C350 211 1268 496 812 972',c,w);
  stroke('M828 409Q652 424 518 567T150 664',c,w*.7)
 }
 for(let i=0;i<18;i++){
  let u=i/18,v=1-u,x=806*v*v*v+1050*u*v*v+3804*u*u*v+812*u*u*u;
  let y=-30*v*v*v+633*u*v*v+1488*u*u*v+972*u*u*u;
  let angle=Math.atan2(241*v*v+570*v*u+476*u*u,-456*v*v+1836*v*u-456*u*u);
  at(x,y,()=>L(-59,0,59,0,'#c68d55',4),angle+PI/2)
 }
 at(408,292,()=>{
  let poolShape='M-186 -5C-255 -191 11 -235 73 -124C125 -53 251 -120 249 7C245 212 -137 191 -186 -5';
  P(poolShape,'#e4c686',11);at(0,0,()=>P(poolShape,grad(-161,301,'#135465','#36c1b1'),7),0,.89);
  for(let i=0;i<27;i++)L(155*sin(i*7),107*cos(i*6.7),24+155*sin(i*7),107*cos(i*6.7),'#adf3dc60',5);
  for(let j=0;j<6;j++){let x=-74+37*j,y=81*sin(j*1.5);E(x,y,33,31,teal,4);if(j%2)bloom(x,y,24,2)}
 },-.2);
 // Terrace, parasol, four chairs and their cast shadows.
 at(1234,327,()=>{
  E(0,0,223,223,'#774c37',14);E(0,0,213,213,'#e8b582',5);
  for(let i=0;i<26;i++)at(0,0,()=>L(0,0,206,0,'#bd865f',5),i*TAU/26);
  E(0,0,161,161,cream,4);
  for(let j=0;j<4;j++)at(0,0,()=>{R(-36,87,72,85,teal,6,6);R(-46,154,92,21,pine,7,5)},.38+j*PI*.5);
  for(let j=0;j<10;j++)at(0,0,()=>P('M0 0L-43 -132H43Z',j%2?rose:ivory,4),j*TAU/10);
  E(0,0,13,13,honey,4)
 });
 for(let j=0;j<42;j++){
  let x=j%2?1479+59*sin(j):112+58*sin(j),y=44*Math.floor(j/2);
  fan(x,y,168,1.6*(j%2?1:-1));
  bloom(x,y,39+21*cos(j),[1,3,0,2,4][j%5],j)
 }
 for(let j=0;j<34;j++){
  let x=j<16?j*44:1021+39*(j-16),y=853-60*cos(j*.48);
  fan(x,y,159,sin(j*3));bloom(x,y-47,34+7*sin(j),[3,1,5,2][j%4],j)
 }
 for(let j=0;j<14;j++){
  let x=94+j*121,y=7+28*sin(j*3);
  fan(x,y,180,PI);bloom(x,y+44,51,[3,4,1,2][j%4],j)
 }
 maple(1171,690,.59);maple(122,107,.78);
}
function aerial(){
 const q=go(12.35,15.38),zoom=1.02+1.94*(1-q);
 frame(800-371*(1-q),450+246*(1-q),zoom,()=>{
  still('plan',landscape,1.36);
  maple(413,732,.74);
  butterfly(729+139*q,533-307*q,.56)
 },-.31*(1-q));
 alpha(1-go(12.35,12.94),()=>maple(800,170,3.48-3*go(12.35,12.94)));
 light()
}
function avenue(){
 let old=t;t=25;home(1,450,true);t=old;
 R(0,663,1600,237,'#577177');R(0,660,1600,56,'#f8d59e',2,5);
 for(let j=0;j<6;j++)R(330*j,778,166,10,ivory,2);
 R(0,817,1600,83,grad(817,83,'#ffd693','#ab653e'),0,5);
 for(let j=0;j<10;j++)R(j*177,840,173,65,'#d8975f',4,3)
}
function truckArt(door=1){
 layer('truck',0,0,1600,900,chassis,1.31);
 // Sliding view of the door as it swings flush with the frame.
 if(door<1){
  R(327,199,183,328,'#122d35',18,6);
  at(331,199,()=>{
   R(0,0,183,339,teal,9,7);R(8,9,166,153,navy,5,4);
   R(8,182,165,148,cream,9,4);R(120,157,45,9,honey,4)
  },0,door,.99)
 }
 g.save();g.beginPath();g.rect(338,202,157,165);g.clip();
 at(413,292,()=>worker(true,pulse(25.1,25.31)>.65),.02*sin(4*T),-.422,.422);g.restore();
 if(T>19){
  text(D.name,1025,329,64,820,ink,'Garden',1.4);
  L(649,364,1398,364,'#db9d45',3);
  responsive(D.phone,1025,426,110,823,ink,true);
  responsive(D.website,1025,512,65,788,wine,false)
 }
 for(let x of [312,1252])cameo('parked-wheel',286,286,()=>wheel(0),x,692)
}
function slam(){
 still('road',avenue);
 frame(349,352,2.51+.22*go(17.42,18.16),()=>{
  truckArt(go(17.49,17.86));
  at(337,202,()=>{R(0,167,163,16,teal,2,4);L(5,19,5,151,ink,10)},0,1,1);
 },.018*pulse(17.84,18.02))
}
function chase(){
 let q=go(19.44,23.12),push=go(19.44,20.08),swing=go(21.21,23.12);
 let drift=1190*q;
 frame(794,449,1.14-.135*swing,()=>{
  still('vista',vista);
  R(0,515,1600,385,'#95bb50');
  R(0,690,1600,218,'#e7b370',3,6);
  for(let j=0;j<13;j++)L(j*176-drift%176,693,j*176-54-drift%176,900,'#a26447',4);
  g.save();g.beginPath();g.rect(0,0,1600,900);g.clip();
  at(-drift,0,()=>{
   for(let x of [0,1])at(1600*x,0,()=>{
    g.save();g.beginPath();g.rect(x===0?0:-3,0,x===0?1603:1605,701);g.clip();wall(169);g.restore()
   });
   R(347,154,580,529,grad(154,529,'#589d80','#274839'),5,8);R(357,584,566,107,'#a5c953');
   for(let j of [0,1])at(j?925:348,147,()=>{
    for(let k=0;k<4;k++){R(70*k,0,69,531,'#df8545',12,5);R(70*k+7,5,5,520,'#f1af69')}
    L(22,46,251,472,'#864326',43,6);R(0,61,272,31,'#773527',3,4);R(0,426,272,31,'#773527',3,4);
    E(254,265,23,23,navy,6);E(250,259,12,12,honey,4)
   },0,(j?-1:1)*(1.04-1.47*push),1);
   for(let j=0;j<5;j++)cameo('bed',610,480,()=>border(-205,181,.79),1269+389*j,537)
  });
  g.restore();
  if(swing>.18)alpha(go(21.95,22.83),()=>still("road",avenue));
  if(T>21.19)at(1725-1387*swing,129,()=>truckArt(),0,.783);
  let x=632+132*push+75*sin(q*3)-361*swing;
  if(T>=19.63){
   let rush=go(19.63,20.18);
   sprinter(x,636+149*rush,.52+.445*rush-.23*swing,0,(T-19.73)*10.9,push*(1-.65*swing),go(20.34,20.75));
  }
  alpha(1-swing,()=>foreground(drift*1.24));light()
 })
}
function closing(){
 still('road',avenue);
 E(934,760,617,28,'#162c3877',9);
 at(338,129,()=>truckArt(),0,.783);
 // The late arrivals are staggered in depth. The panel begins at x=770.
 for(let [id,s,when,x] of [[2,.54,26.04,99],[1,.63,24.74,223],[0,.75,22.08,401]]){
  const u=go(when,when+1.64),spd=1-go(when+.94,when+1.64);
  let spot=id===0?401+40*go(23.12,23.6):-162+(x+162)*u;
  if(spot< -130)continue;
  sprinter(spot,795+id*12,s,id,(T-19.73)*10.9,spd,id?go(when+.68,when+1.41):1-go(23.39,23.91),id?0:go(23.7,24.25)*(1-go(25.09,25.45)))
 }
 for(let j of [0,1])at(1600*j,913,()=>{
  fan(0,0,136,.12);bloom(18,-37,56,j?3:5);bloom(110,-11,42,1)
 },0,j?-1:1,1);
 light()
}
function renderAt(seconds){
 T=Math.max(0,Math.min(30,seconds));t=T;seed=71;
 let mag=screenC.width/1600;g.setTransform(mag,0,0,mag,0,0);
 if(T<3.94)through();
 else if(T<5.42)knothole();
 else if(T<7.86)stones();
 else if(T<10.64)audience(0);
 else if(T<12.35)barrow();
 else if(T<15.5)aerial();
 else if(T<17.42)audience(1);
 else if(T<18.16)slam();
 else if(T<19.44)audience(2);
 else if(T<23.12)chase();
 else closing();
 tone();alpha(1-go(0,.19)+go(29.39,29.99),()=>R(0,0,1600,900,'#06212c'))
}
window.renderAt=renderAt;
window.warm=function*(){for(let cue of [4.5,6,8.6,11.73,14,16.8,17.7,21.3,27])yield ()=>renderAt(cue)}
