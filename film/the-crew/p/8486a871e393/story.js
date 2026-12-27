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
function stones(){
 let q=go(14.25,16.28);
 frame(800,450,1.38+.05*q,()=>{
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
  let u=go(14.38,15.27),v=go(15.28,16.14);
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
function avenue(){
 houseView();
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
// The nursery bed and the first pollinator.
function beds(x,y,k,flip=1){
 at(x,y,()=>layer('garden bed',-246,-558,942,687,()=>border(246,558,1),1.25),0,k*flip,k)
}
function houseView(){
 still('home',()=>home(1,450),1.23)
}
function planting(){
 const settle=go(.28,2.15),release=go(2.18,3.69),push=go(2.78,5.22);
 const lift=-136*(1-settle),z=1.06+3.94*push;
 frame(800+64*push,454-98*push,z,()=>{
  houseView();alpha(push*.84,()=>still("macro",morning));
  R(0,717,1600,190,'#9e5432');E(800,765,287,78,'#482327',6);
  for(let b of [false,true]){
   at(b?1193+78*release:407-78*release,296+57*settle-53*release,()=>{
    arm(66,129,303-94*release,266-84*(1-settle),b,false);
    at(0,0,()=>worker(b,pulse(b?.77:2.23,b?1.01:2.46)>.61),-.13-.15*settle+.16*release)
   },0,b?-1:1,1)
  }
  at(800,lift,()=>{
   cameo('rootball',724,690,()=>{
    P('M-143 118Q-135 307 -72 306H72Q135 307 143 118Z','#875030',9);
    for(let i=-3;i<=3;i++)stroke('M'+i*37+' 142Q'+i*19+' 243 '+(-i*25)+' 292','#e3b16b',5);
    for(let j=-2;j<=2;j++)sprig(0,181,288,j*.47,j%2?cool:greens);
    bush(0,12,229,128,cool,111,47);
    for(let j=0;j<10;j++)bloom(190*cos(j*2.4),32+107*sin(j*2.4),46+19*cos(j),[2,3,5,0][j%4],j);
    fan(-26,6,179,-.2)
   },0,483,1,0,1,1.8);
   at(64,372,()=>{
    bloom(0,0,96,0,.05*sin(t*2.6));
    let u=go(4.61,5.82),exit=go(6.35,6.86);
    let x=303-296*u-298*exit,y=-28+25*u+11*sin(8*t)*(1-u)-77*exit;
    if(t<4.61)return;
    E(x,y,42,9,'#75372655');
    bumble(x,y,-.54,u*(1-exit));
    for(let j=0;j<21;j++){
     let v=(t*.87+j*.39)%1;
     alpha(u*sin(v*PI),()=>E(17+56*sin(j+v*2),18-108*v,1.7,1.7,cream))
    }
   })
  });
  for(let side of [-1,1])at(800,0,()=>{
   let x=-392-78*release,y=296+57*settle-53*release;
   arm(x-23,y+121,-133-155*release,677+lift-85*release,side<0,true)
  },0,side,1);
  E(800,834,367,76,'#80442d',6);
  for(let j=0;j<15;j++)E(524+39*j,781+13*cos(j),25,16,j%2?'#9e5730':'#ad6134',4);
  beds(40,931,1.04);beds(1560,931,1.04,-1);light()
 },-.028*sin(PI*push))
}
// Cross-section with a curved, continuously excavated tunnel.
function earth(){
 layer('underground',0,545,1600,935,()=>{
  R(0,0,1600,935,grad(0,923,'#532535','#a65537','#73382f','#46202d'));
  for(let j=1;j<=5;j++){
   g.beginPath();g.moveTo(0,j*177-65);
   for(let i=0;i<=83;i++)g.lineTo(i*20,177*j-65+23*sin(i*.26+j)+24*cos(i*.08)+9*rnd());
   g.lineTo(1630,974);g.lineTo(0,974);g.closePath();
   g.fillStyle=['','#b5693c','#965131','#77352e','#61302c','#49212a'][j];cast(11);g.fill();cast(0)
  }
  for(let j=0;j<759;j++){
   let x=1600*rnd(),y=935*rnd(),r=2+15*rnd()**3;
   at(x,y,()=>E(0,0,r,r*.62,one(['#501f25a8','#d88446','#cb8e57','#ffc97056','#411d2980']),r>12?4:0),rnd()*3)
  }
  for(let j of [90,716,1230,1510])at(j,0,()=>{
   for(let b=-2;b<=2;b++){
    let u=0,v=0;
    for(let i=0;i<9;i++){
     let x=u+29*b+68*(rnd()-.5),y=v+24+44*rnd();
     rod(u,v,x,y,27-i*2.9,'#d29256',4);L(u-5,v,x-6,y,'#ffe69b',2.5);
     if(i>1)stroke('M'+u+' '+v+'q-7 32 23 49t-9 49','#d69b5d',4);
     u=x;v=y
    }
   }
  },0,j===716?1:.77,j===716?.91:.61)
 },1.13)
}
function soilCrew(){
 const depth=go(6.79,7.83)-go(8.74,9.78),swim=go(7.28,9.14);
 let focus=800+depth*(361*swim-185),dig=go(6.53,7.37)-go(7.44,8.19);
 frame(focus,450+depth*589,1.084+.40*depth,()=>{
  houseView();earth();
  if(depth<.95){
   for(let j=0;j<5;j++)beds(j*355,551,.66);
   at(829-226*dig,194+202*dig,()=>{
    cuff(373,-309,18,-61,'#de8a57',133,8);
    cuff(614,-396,312,-273,rose,153,8);
    R(-22,-127,44,307,'#8a4630',20,6);
    R(-33,-145,66,210,'#e06129',17,4);
    R(-32,54,64,25,honey,5,5);
    L(0,72,0,220,'#b1aba1',24,5);
    P('M-89 166Q0 126 89 166Q118 302 0 398Q-115 294 -89 166Z',grad(163,229,'#dce9df','#86a5ae'),6);
    P('M0 167Q76 140 82 194Q75 298 0 393Z','#517988');
    L(-55,192,-45,275,ivory,8);glove(-2,-34,2.64,2.02)
   },.55-.35*dig);
   for(let j=0;j<27;j++){
    let q=sat((t-6.9-rnd()*.44)*1.55),x=rnd(),y=rnd();
    if(q>0&&q<1)E(610+q*651*(x-.5),551+253*q*q-332*q*y,12,10,'#995338',3)
   }
  }
  let lead=206+954*swim;
  const wy=x=>935+68*sin(x*.013)+130*Math.exp(-((x-736)**2)/35471);
  g.beginPath();g.moveTo(-12,wy(-12));
  for(let i=0;i<=lead;i+=7)g.lineTo(i,wy(i));
  for(let [w,c] of [[111,'#db8a53'],[95,'#50202a'],[69,'#3d1620']]){
   g.lineWidth=w;g.strokeStyle=c;g.lineCap='round';g.stroke()
  }
  for(let j=19;j>=0;j--){
   let x=lead-j*19+6*sin(j*.7-12*t),y=wy(x);
   let r=32+6*sin(.9*j-9*t)-Math.max(j-14,0)*4;
   E(x,y,r,r,j===4||j===5?'#f9ab80':'#ed7068',4);E(x-3,y-r*.63,9,4,'#ffc8a6')
  }
  at(lead,wy(lead),()=>{
   E(0,0,64,56,'#ff8a84',7);E(-20,17,11,6,'#de4953');
   eye(1,-18,.83,8,-1,pulse(7.81,8.09));eye(39,-17,.61,7,-2,pulse(7.81,8.09));
   stroke('M10 15Q25 36 45 14',dark,5)
  },.32*cos(.013*lead));
  if(depth<.95)for(let j=0;j<11;j++){
   let x=166*j;fan(x,558,84+13*sin(j),.3);bloom(x-16,501,37,[3,5,1][j%3],j)
  }
 },-.039*sin(PI*depth))
}
function robin(x,y,k,fly=0,a=0){
 at(x,y,()=>{
  for(let j of [-1,1]){rod(j*18,35,j*19,75,6,leather);L(j*19-7,76,j*19+17,76,leather,7)}
  P('M-50 0L-162 -13L-148 9L-169 13L-151 25L-56 36Z',navy,6);
  E(-6,-4,95,70,'#335969',7);
  E(6,6,79,58,cream,6);E(27,-13,67,63,'#f36936',6);
  at(49,-51,()=>{
   E(0,0,55,54,navy,7);
   E(8,31,42,24,'#ed6330',3);
   P('M43 -3L90 10L43 19Z',honey,4);
   L(48,9,77,10,leather,3);
   eye(15,-7,.62,6,1,pulse(11.43,11.68))
  },-.32*pulse(11.1,11.95));
  at(-4,-18,()=>{
   P('M0 0Q-61 -74 -126 32Q-122 46 -92 39Q-80 61 -46 44Q-9 58 0 0Z','#32677a',6);
   for(let i=0;i<3;i++)stroke('M-26 2Q-48 18 -'+(65+18*i)+' '+(36-9*i),'#73a8ad',5)
  },.06+fly*(.6+1.14*sin(22*t)))
 },a,k,k)
}
function sapling(){
 let lift=go(9.95,11.41),set=go(9.32,10.51),flight=go(11.84,12.56);
 frame(800+208*lift,458-744*lift,1.12+.95*lift,()=>{
  R(-120,-864,1940,1890,grad(-691,1266,'#39a6cf','#9ce1e2','#ffedbe'));
  layer('tops',0,-773,1600,1699,()=>{
   for(let i=0;i<8;i++)at(i*209-51,77+i%3*203,()=>P('M-120 0Q-102 -38 -68 -31Q-2 -120 53 -34Q130 -36 161 0Z',cream,5));
   at(0,691,()=>houseView(),0,1,1.12);
   R(0,620,1600,71,grad(620,71,'#62bbce00','#62bbce'));
   for(let i=0;i<6;i++)bush(358*i,1292,211,117,cool,89,41);
   bush(601,272,410,282,greens,271,67);bush(948,181,384,198,cool,205,50);
   bush(1262,325,206,148,greens,111,58)
  });
  E(800,766,409,74,'#6c3829',6);
  let sway=.065*(1-set);
  at(800,749-44*(1-set),()=>{
   P('M-112 0Q-16 -134 -39 -531Q-66 -895 -38 -1230L-8 -1233Q-13 -768 34 -544Q26 -65 121 0Z','#925134',10);
   stroke('M-66 -46Q-11 -614 -28 -1001','#d48a48',14);
   stroke('M0 -806Q-244 -957 -249 -1167','#894b33',35);
   let bend=.07*(1-flight)-.072*sin(20*(t-11.84))*pulse(11.84,12.69);
   at(-7,-978,()=>{
    P('M-4 18Q244 -20 411 -133L414 -110Q276 -6 0 55Z','#82482e',6);
    for(let j=0;j<3;j++)cameo('twigs',330,330,()=>sprig(0,51,118,.55,greens),318+41*j,-63-20*j,1,.38*j);
    if(!flight)robin(227,-112,.88)
   },bend)
  },sway);
  if(flight)robin(1027+519*flight,-325-51*sin(PI*flight)+21*flight,.88+.46*flight,1,-.22*sin(PI*flight));
  if(lift<.95){
   for(let b of [false,true])at(b?1084:509,226+36*set,()=>{
    let p=39*sin(5*t+Number(b));
    arm(49,116,289,112+p,b,false);
    at(0,0,()=>worker(b,false),-.16+.04*cos(t*5));
    arm(-54,141,274,261+p,b,true)
   },0,b?-1:1,1);
   for(let j=0;j<4;j++)beds(j*422,930,.77)
  }
  light()
 })
}
function trim(){
 let before=t;t=6.01+(before-12.44)*1.29;
 frame(800,450,1.17-.15*go(12.44,14.25),()=>{pruning();beds(-65,989,.94);beds(1632,985,.82,-1)});
 t=before;
 let flight=go(12.43,14.09);
 robin(32+1780*flight,65+255*flight*flight,.55-.13*flight,1,.13*cos(PI*flight));light()
}
function watering(){
 const z=go(16.94,18.78)-go(19.28,20.43);
 frame(800+233*z,450+18*z,1.07+2.13*z,()=>{
  houseView();alpha(.83*z,()=>still("macro",morning));
  at(335,248,()=>{
   at(0,0,()=>worker(true,pulse(16.51,16.75)>.55),-.09);
   arm(59,136,339,154,true,false);
   stroke('M-493 559Q267 785 216 247L352 143',pine,33);
   stroke('M-493 551Q247 765 209 237L347 141','#4bae86',12);
   at(356,138,()=>{
    R(-99,-22,167,47,honey,12,6);R(25,-37,39,78,teal,9,4);
    for(let i=0;i<4;i++)R(-73+i*19,-23,9,50,leather,3,2)
   },-.42);
   arm(-32,119,225,222,true,true)
  });
  for(let j=0;j<3;j++)beds(650+j*434,898,.86);
  for(let j=0;j<7;j++)bloom(747+131*j,570+52*cos(j),76,j%5,j);
  at(827,636,()=>{
   leaf(0,0,344,128,0,'#80bc4a',6);
   for(let i=1;i<8;i++)L(0,-i*39,44,-i*39-40,'#e9eb8260',3)
  },.99);
  lady(1015+z*22,563-z*12,.52,0,0,-.49);
  for(let j=-3;j<=3;j++)for(let i=0;i<16;i++){
   let p=(t*1.6+i/16+j*.019)%1;
   let x=740+(315+j*31)*p,y=365-288*p+(417+24*j)*p*p;
   at(x,y,()=>E(0,0,8,3,'#afeffa',1),Math.atan2(-288+(834+48*j)*p,315+j*31));
   if((i+j)%6===0)spark(x,y,11*sin(PI*p))
  }
  let fall=go(17.64,18.56),q=go(18.54,19.31);
  at(967+36*fall-134*q,318+144*fall*fall+97*q,()=>{
   gem(0,0,16);spark(8,-9,13+13*pulse(18.34,18.89))
  });
  let fly=go(18.71,20.51);
  if(t>18.71)bumble(1410-1499*fly,495-72*fly+13*sin(8*t),-.38-.68*fly);
  light()
 },.025*sin(z*PI))
}
function brow(){
 let lift=go(20.25,20.76)-go(21.51,21.96),swipe=go(20.65,20.95)-go(21.36,21.61);
 frame(664+109*go(20.16,22.52),348,1.44,()=>{
  houseView();beds(1325,788,.98);
  at(578,392,()=>{
   layer('brow'+(swipe>.55),-261,-192,483,1086,()=>at(261,192,()=>paperWorker(true,swipe>.55,true)),1.42);
   at(109*lift,-122*lift,()=>crewHat(true),.23*lift);
   let held=go(20.14,20.51)-go(21.74,22.03);
   let bx=140+105*lift,by=247-315*held-127*lift;
   cuff(294,97,bx,by,'#dda06b',60,5);cuff(66,128,294,97,'#de632b',85,5);
   glove(bx,by,-2.13);
   let u=21+swipe*(19+48*cos((t-21.02)*5.3)),v=271-341*swipe;
   arm(-81,137,u,v,true,true);
   if(swipe>.46)for(let i=0;i<3;i++)spark(128+i*34,-111-27*sin(i*5),swipe*(10+8*sin(t*12+i)))
  });
  beds(123,824,.81);
  let fly=go(20.18,21.31);
  bumble(1110-76*fly+31*sin(5*t),410+51*sin(8*t)-197*go(21.61,22.19),-.97)
 })
}
function closing(){
 const zoom=go(22.71,23.42),k=1+3.18*(1-zoom);
 let land=go(22.03,22.50),wipe=go(22.46,22.71)-go(23.18,23.5);
 let bx=265-142*land,by=236+108*land-33*sin(PI*land);
 frame(800-(1-zoom)*(800-(bx+68))*4.18/k,450-(1-zoom)*(532-by)*4.18/k,k,()=>{
  still('road',avenue);
  E(800,783,703,27,'#162c3880',6);
  at(19,84,()=>truckArt(),0,.994);
  for(let j of [0,1])at(1600*j,934,()=>{
    fan(0,0,185,.12);bloom(18,-51,66,j?3:5);bloom(110,-36,50,1)
  },0,j?-1:1,1);
  
  bumble(bx,by,.88,land,wipe)
 })
}
function renderAt(seconds){
 T=Math.max(0,Math.min(30,seconds));t=T;seed=71;
 let mag=screenC.width/1600;g.setTransform(mag,0,0,mag,0,0);
 R(0,0,1600,900,'#91d5e4');
 if(t<6.64)planting();
 else if(t<9.52)soilCrew();
 else if(t<12.49)sapling();
 else if(t<14.25)trim();
 else if(t<16.28)stones();
 else if(t<20.2)watering();
 else if(t<22.03)brow();
 else closing();
 tone();alpha(1-go(0,.19)+go(29.39,29.99),()=>R(0,0,1600,900,'#06212c'))
}
window.renderAt=renderAt;
window.warm=function*(){for(let cue of [2.26,5.4,6.6,7.9,10.2,11.4,13,15,16.6,21.3,24.1])yield ()=>renderAt(cue)}
