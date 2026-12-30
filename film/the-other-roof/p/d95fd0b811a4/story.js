'use strict';
const frame=(x,y,k,fn,roll=0)=>at(800,450,()=>{g.translate(-x,-y);fn()},roll,k);
function still(key,fn,scale=1){layer(key,0,0,1600,900,fn,scale)}
function tone(){
 still('corners',()=>{let v=g.createRadialGradient(775,405,262,789,422,946);v.addColorStop(0,'#43160e00');v.addColorStop(1,'#290f285b');R(0,0,1600,900,v)},.5);
 g.save();g.globalCompositeOperation='overlay';g.globalAlpha=.36;
 g.fillStyle=g.createPattern(bake('fibre',512,512,grain,1),'repeat');g.fillRect(0,0,1600,900);g.restore()
}
const blue=['#1b425d','#295570','#396684','#284b64','#3d7387','#234f66','#295f79'];
const faded=['#847063','#816557','#957967','#a48a70','#665757','#70615c','#715853'];
function tileFace(w,h,j,old=false){
 let c=(old?faded:blue)[j%7];
 R(0,0,w,h,c,2,2.6);P('M0 0H'+w+'L0 '+(h*.51)+'Z','#fcfbf21c');
 L(2,h-2,w-2,h-2,'#0e263a83',2);
 for(let l=0;l<7;l++){
  let x=w*(.1+.8*rnd()),y=(.25+rnd()*.64)*h;
  L(x,y,x+w*.059,y,'#fefce927',1.5)
 }
 if(old&&j%6===2){
  P('M0 '+(h*.63)+'L'+(w*.51)+' '+h+'H0Z','#412f30',2);
  P('M0 '+(h*.63)+'Q9 '+h+' '+(w*.51)+' '+h+'L'+(w*.12)+' '+(h*.32)+'Z','#ddb383',3)
 }
 if(old&&j%5===0)stroke('M'+(w*.46)+' '+h+'l-6 -6 7 -5 -10 -9','#4e4540',2.4)
}
function field(w,h,n,m,old=false){
 let dh=h/m,dw=w/n;
 R(0,0,w,h,'#1d3546',1,7);
 g.save();g.beginPath();g.rect(0,0,w,h);g.clip();
 for(let i=m-1;i>=0;i--)for(let j=-1;j<n;j++)
 at(dw*(j+.5*(i%2)),-2+dh*i,()=>tileFace(dw-1,dh+3,Math.floor(rnd()*35),old));
 g.restore()
}
function roofPlane(x,y,w,h,dx,old,small=false){
 at(x,y,()=>{
  g.save();g.transform(1,0,dx/h,1,0,0);
  field(w,h,small?5:13,small?5:9,old);
  g.restore();
  R(dx-3,h-1,w+7,small?11:19,cream,2,5);
  R(dx-2,h+3,w+6,small?4:6,'#ba8b54',1,1);
  let rh=small?10:19;
  for(let j=0;j<(small?5:14);j++)R(j*w/(small?5:14),-rh*.67,w/(small?5:14)+1,rh,old?'#694c41':'#163e59',2,3);
  if(!old)L(0,-rh*.56,w,-rh*.56,'#6190a3',small?2:4)
 })
}
function cloud(x,y,z){
 at(x,y,()=>P('M-184 0Q-184 -43 -127 -45Q-75 -149 20 -74Q90 -87 109 -33Q166 -41 181 0Z',ivory,5),0,z)
}
function pineTree(x,y,k){
 at(x,y,()=>{
  R(-14,-248,28,266,'#61372d',3,4);
  for(let j=0;j<4;j++){
   let w=135-21*j, y=-93-j*84;
   at(0,y,()=>{
    P('M0 -172L'+w+' 0H-'+w+'Z',cool[j],7);
    P('M0 -172V0H'+w+'Z','#06273345');
   })
  }
 },0,k)
}
function orchard(){
 R(0,0,1600,900,grad(0,670,'#3fa9c3','#95d8d8','#ffefbb'));
 glow(1250,132,460,'#fff8bbbd');E(1240,153,90,90,'#ffed9c',4);
 for(let j=0;j<8;j++)cloud(65+227*j,86+175*(.5+.5*sin(j*4.2)),.5+.44*rnd());
 for(let i=0;i<19;i++)E(i*98,521,169,145+113*rnd(),one(['#63a797','#599886','#3b8f77']),3);
 for(let i=0;i<10;i++)pineTree(i*181,605,.65+.49*rnd());
 R(0,586,1600,314,grad(586,319,'#79b244','#c1d557','#70af45'));
 for(let i=0;i<1300;i++){let x=rnd()*1600,y=600+300*rnd();L(x,y,x+4,y-5,'#f4fe8161',2)}
 for(let x of [39,1564]){
  R(x-29,295,59,382,'#80412a',10,7);
  for(let j=0;j<7;j++)bush(x+110*cos(j),257+127*sin(j),129,124,j%2?greens:cool,76,47)
 }
}
function pane(x,y,k=1,lit=false){
 at(x,y,()=>{
  for(let j of [-1,1]){
   R(j*101-22,-78,44,169,'#166967',3,6);
   for(let i=0;i<9;i++)R(j*101-19,-73+17*i,38,10,'#26847b',1,2)
  }
  R(-75,-95,150,195,cream,3,6);R(-63,-82,126,164,lit?'#ffba52':grad(-80,170,'#19415c','#6796a3'),0,4);
  P('M-61 34L37 -79H58L-58 61Z M-52 79L60 -54V-38L-36 79Z','#e1f7eb56');
  for(let j of [-1,1])L(-63,26*j,63,26*j,cream,6);
  L(0,-81,0,82,cream,7);R(-83,88,166,19,'#fff2d1',2,5)
 },0,k)
}
function chimney(x,y,z=1){
 at(x,y,()=>{
  R(0,0,112,160,'#973f2f',3,6);
  for(let i=0;i<6;i++){
   let w=i%2?65:38;
   R(1,i*26,w,24,'#d16644',1,2);R(w+3,i*26,108-w,24,'#bc5332',2,2)
  }
  R(-12,-9,136,25,cream,2,3);R(-11,-18,135,10,navy,2,4)
 },0,z)
}
function house(old){
 E(783,688,681,60,'#25432f77',7);
 R(217,328,1130,348,'#c79156',3,9);
 for(let j=0;j<13;j++)R(214,330+26*j,1137,25,j%2?'#ffcf80':'#f6c276',2,2);
 R(208,347,1145,52,'#772f2533');
 for(let x of [226,636,1321])R(x,337,24,332,cream,3,4);
 R(202,657,1152,26,'#ae674a',3,5);
 chimney(989,54,.86);
 roofPlane(421,116,757,237,226,old);
 P('M176 356L421 110L654 354Z',cream,8);
 P('M226 334L421 142L608 334Z','#168078',4);
 for(let j=0;j<8;j++)L(241+j*21,325-j*21,595-j*20,325-j*21,'#399a85',5);
 E(422,260,59,59,cream,5);E(422,260,45,45,navy,4);
 L(377,260,467,260,cream,6);L(422,215,422,305,cream,6);
 for(let j of [-1,1]){rod(421,112,421+j*240,356,27,old?'#6b554b':navy);rod(421,127,421+j*240,371,14,ivory)}
 pane(422,501,1.25);pane(1147,496,.97);
 R(747,389,203,279,cream,5,8);R(763,405,171,259,'#c63c25',3,6);
 E(849,472,51,51,honey,3);E(849,472,42,42,navy);L(808,472,890,472,cream,5);L(849,431,849,514,cream,5);
 R(782,537,129,103,'#de5732',3,3);E(912,548,9,9,honey,4);
 for(let j=0;j<3;j++)R(720-j*17,664+17*j,257+34*j,22,cream,4,5);
 P('M707 715H972L773 900H276Z','#e4bc80');
 for(let i=0;i<6;i++)L(708-71*i,715+i*31,971-33*i,715+i*31,'#af7652',4);
 for(let x of [188,443,620,1321,1475]){
  bush(x,647,113,68,cool,52,26);for(let j=0;j<6;j++)plant(x-70+26*j,711,18+13*rnd(),one(petals))
 }
}
function kennel(old){
 E(0,0,204,20,'#34412777',4);
 R(-160,-143,322,141,'#b9754e',5,6);
 for(let i=0;i<7;i++)R(-161,-139+20*i,324,18,'#f9bf68',1,2);
 R(-169,-18,335,17,cream,1,5);
 for(let x of [-161,19,144])R(x,-138,17,132,cream,2,3);
 roofPlane(-69,-236,168,101,92,old,true);
 P('M-181 -131L-69 -241L38 -131Z','#23877f',4);
 for(let j of [-1,1]){rod(-69,-236,-69+j*113,-129,18,old?'#70574b':navy);rod(-69,-226,-69+j*113,-119,9,cream)}
 E(-69,-168,23,23,cream,3);E(-69,-168,14,14,navy);
 L(-82,-168,-56,-168,cream,3);L(-69,-181,-69,-155,cream,3);
 P('M-130 -1V-65A58 58 0 0 1 -14 -65V-1Z',cream,3);
 P('M-118 0V-63A46 46 0 0 1 -26 -63V0Z','#2c2227',5);
 P('M-116 0Q-83 -35 -25 -14V0Z',cherry);
 // crooked cap and missing corner on the old roof
 if(old){at(53,-176,()=>{R(-37,-19,72,39,'#563f38',2,4);R(-29,-24,69,34,'#bea087',3,4)},.25)}
}
function neighborhood(old=true,little=true){
 still('summer',orchard,1.1);still('cottage'+old,()=>house(old),1.65);
 if(little)parlor(old);
}
function parlor(old){
 cameo('kennel'+old,490,375,()=>at(0,122,()=>kennel(old)),1217,695,1,0,1,2.1)
}
function petalsNear(n){
 for(let j of [0,1])at(1600*j,948,()=>cameo('hedge',756,572,()=>border(-197,247,.74),-28+n,14,.82),0,j?-1:1,1)
}
function homeShot(done){
 let zoom=done?go(18.25,20.34):go(1.22,3.22);
 let wide=done?go(17.22,18.44):go(.01,1.51);
 let z=(done?1.63:1.87)-(done?.54:.82)*wide+1.04*zoom;
 let u=mix(done?899:756,800,wide)+319*zoom,v=mix(done?296:263,450,wide)+219*zoom;
 frame(u,v,z,()=>{
  neighborhood(!done);
  if(done){
   let lift=go(17.25,18.09);
   roofer(872,137,.31,false,1,[284,122,305,248-139*lift]);
   roofer(1097,146,.33,true,-1,[248,193,299,242])
  }
  dog(909,818,.738,0,(done?-.28:.25)*pulse(done?19.56:2.13,done?21.16:4.16),done&&T>21.42?1:0,done?pulse(21.07,21.77):0);
  if(!done||T<21.42)tennis(968,797,1,.2);
  petalsNear(95-177*zoom);light()
 },.011*sin(PI*wide))
}
// Truck-mounted rail hoist. The camera travels with the sled.
function delivery(){
 let p=go(4.19,6.61),rise=939*p;
 frame(801,1334-rise,1.14,()=>{
  R(-100,-126,1800,2190,grad(-111,969,'#48aecc','#c7ebe0','#ffdeae'));
  still('highair',()=>{cloud(254,146,1.12);cloud(1411,211,.82);glow(1090,57,360,'#ffeeac99');chimney(385,189,1.49)});
  layer('elevation',-75,322,1780,1450,()=>{
   R(65,337,1665,1113,'#d69146');
   for(let i=0;i<25;i++)R(62,357+i*44,1670,44,'#ffcc7d',3,3);
   pane(383,937,2.37);pane(1427,937,2.37);
   field(1772,395,13,6,true);R(0,387,1772,43,cream,3,9);R(0,433,1772,36,'#aa693950');
   for(let j of [81,1610])R(j,433,48,1030,cream,3,8)
  },1.09);
  roofer(1147,235,.72,true,-1,[323,226,381,342-89*p]);
  at(774,1854,()=>ladder(1738,320),-1.682);
  at(958-112*p,1431-rise,()=>{
   R(-163,-124,326,227,'#a94220',11,9);R(-196,54,392,39,navy,6,4);
   for(let j=0;j<3;j++)bundle(-216,1-61*j,432,62);
   for(let x of [-167,129])R(x,-143,32,206,'#ef652b',5,4)
  },-.052);
  roofer(456,1141,.93,false,1,[291,191-133*p,335,259-127*p],0,true);
  light()
 },.035*cos(p*PI))
}
function roofStage(){
 still('height',()=>{
  R(0,0,1600,900,grad(0,549,'#58b0ce','#afddd9','#ffecb8'));glow(1096,126,417,'#fffdae99');
  cloud(124,173,.9);cloud(1395,103,1.07);
  for(let j=0;j<24;j++)pineTree(j*75,500,.33+.52*rnd());
  for(let j=0;j<5;j++){
   let x=405*j;R(x-159,319,307,160,'#d9ac6a',3,5);
   at(x,327,()=>P('M-200 0L-37 -103H81L200 0Z','#4b736d',6))
  }
  R(0,399,1600,502,'#a46037');
  for(let j=0;j<9;j++)at(0,396+65*j,()=>{
   R(0,0,1600,64,j%2?'#d99a54':'#edb465',0,4);
   for(let i=0;i<33;i++){
    let x=rnd()*1660-126,y=rnd()*52;
    stroke('M'+x+' '+y+'q86 -7 147 0t127 1','#94402052',2)
   }
   for(let i=0;i<4;i++){let x=125+i*478+j%2*167;L(x,0,x,64,'#8a4727',4);E(x+19,24,5,5,navy)}
  });
  R(0,383,1600,29,navy,3,3)
 })
}
function tear(){
 let p=go(6.58,9.35),a=go(6.85,7.61),b=go(8.06,8.82);
 frame(757+86*p,437,1.12+.19*p,()=>{
  roofStage();
  still('tearback',()=>{
   for(let i=0;i<4;i++){
    for(let j=1;j<6;j++)at(1236+174*j-100*(i%2),391+126*i,()=>tileFace(174,130,7+i*6+j,true))
   }
  });
  let push=go(6.65,7.27)-go(7.42,7.92)+go(7.98,8.46)-go(8.55,9.18);
  let x=440+261*p+36*push,y=241+51*push;
  let tilt=.71+.32*push;
  let tipX=x+478,tipY=681-92*push;
  let ax=tipX-390*cos(tilt),ay=tipY-390*sin(tilt),bx=tipX-220*cos(tilt),by=tipY-220*sin(tilt);
  roofer(x,y,.76,false,1,[(bx-x)/.76,(by-y)/.76,(ax-x)/.76,(ay-y)/.76]);
  at(tipX,tipY,()=>{
   R(-484,-13,513,26,'#a45027',7,4);R(-494,-21,102,42,navy,12,5);
   P('M-62 -9L42 -92L110 2L46 83Z','#607d83',6);
   for(let j=-2;j<=2;j++)L(83,j*24,116,j*22,'#b7cccb',18,2)
  },tilt);
  glove(bx,by,tilt,.82);glove(ax,ay,tilt,.83);
  for(let j=0;j<2;j++)for(let i=0;i<4;i++){
   let u=j?b:a, d=i*.06, q=sat((u-d)/(1-d));
   let X=919+j*250+350*q*(1+i*.26),Y=483+i*120-265*sin(PI*q)+557*q*q;
   at(X,Y,()=>tileFace(234,133,2+i*3+j*6,true),-.89*q+.014*i)
  }
  for(let i=0;i<12;i++){let h=(i%2?a:b);if(h>0&&h<1)R(tipX+h*376,678-298*sin(PI*h)*sin(i*6)+h*h*258,13,10,'#7e5245',2)}
  light()
 },.04-.095*p)
}
function membrane(){
 const p=go(9.28,11.91),x=418+897*p;
 frame(685+230*p,427,1.17,()=>{
  roofStage();
  R(0,397,x,513,'#287f83',2,6);
  g.save();g.beginPath();g.rect(0,396,x,516);g.clip();
  for(let j=0;j<7;j++){
   let y=420+78*j;
   g.setLineDash([21,17]);stroke('M0 '+y+'H1590','#b9dfcd88',4);g.setLineDash([]);
   for(let i=0;i<13;i++)at(130*i,y+37,()=>P('M-26 8L0 -10L26 8L19 12L0 -1L-19 12Z','#badfce70'))
  }
  g.restore();
  let cx=x-192;
  roofer(cx,225+9*sin(15*t),.66,true,1,[274,278,333,332]);
  at(x,393,()=>{
   R(-61,0,133,513,grad(0,482,'#1d918e','#37a1a0','#1e7172'),8,12);
   R(-38,2,27,493,'#83dcd460',8);
   E(4,494,67,35,'#b3d0be',4);
   for(let k=0;k<5;k++)E(4,494,61-10*k,33-5*k,k===4?'#0a3941':'#3d928b',2);
   at(3,493,()=>L(19,0,59,0,ivory,5),17*p,1,.54)
  },-.078);
  cuff(x-81,404,x+12,438,'#d38352',42,4);
  glove(x+29,450,.66,.8);
  at(x-113,670+38*sin(10*t),()=>{
   cuff(-1249,382,-67,32,'#298778',123,7);glove(0,0,-.25,1.66)
  });
  light()
 },.063-.13*p)
}
function install(){
 let p=go(11.89,15.42),z=1.26-.17*p;
 frame(650+186*p,394+47*p,z,()=>{
  roofStage();R(0,397,1600,522,'#196764');for(let i=0;i<6;i++)L(0,416+89*i,1600,416+89*i,'#8ac9b7',3);
  let speed=sin((t-11.93)*TAU/.65);
  let x=384+381*p;
  let hit=.5+.5*speed, hx=x+202,hy=367+61*hit;
  roofer(x,243+18*speed,.685,true,1,[336,328,202/.685,(hy-243-18*speed)/.685]);
  roofer(1365,236,.603,false,-1,[366,325,222,312-81*speed]);
  for(let j=0;j<6;j++)for(let i=-1;i<10;i++){
   let q=go(11.49+.512*j+.058*i,11.91+.512*j+.058*i);
   if(!q)continue;
   let u=174*i+(j%2)*87,y=815-84*j;
   at(u,y-95*(1-q),()=>{
    layer('tile'+((i+13+3*j)%7),-9,-9,193,112,()=>at(9,9,()=>tileFace(173,91,(i+13+3*j)%7)),1.35)
   },-.145*(1-q),1,.21+.79*q)
  }

  hammer(hx,hy,1.24+1.05*hit,.92);glove(hx,hy,.64,.79);

  if(T<13.5)at(1152+741*go(12.69,13.5),765+47*sin(7*T),()=>{
   cuff(392,114,22,0,'#268272',132,5);glove(0,0,3.41,1.84)
  });light()
 },-.077*(1-p))
}
function ridge(){
 const p=go(15.36,17.38);
 frame(805+142*p,445,1.37-.16*p,()=>{
  roofStage();
  still('ridgeply',()=>{at(0,414,()=>field(1600,506,9,6));R(0,388,1600,50,'#12394f',3,4)});
  for(let j=0;j<6;j++)R(171*j,369,172,76,'#3c6982',7,5);
  for(let j=0;j<3;j++)R(1224+158*j,369,153,76,'#3c6982',7,5);
  let press=go(15.44,16.11),hit=pulse(16.06,16.66)+pulse(16.72,17.26);
  let hx=909,hy=193+102*hit;
  let fx=1175,fy=199+194*press;
  at(1126,408-202*(1-press),()=>{
   R(-104,-40,210,78,navy,6,5);P('M-104 -40L-87 -73H89L106 -40Z','#6993a7',5);R(-102,-35,207,14,'#295570')
  },-.18*(1-press));
  cuff(1530,39,fx+24,fy-27,'#99492e',104,6);cuff(1720,-52,1452,117,'#168578',134,6);glove(fx,fy,2.44,1.35);
  cuff(454,124,hx,hy,'#d68452',111,8);cuff(97,-5,488,126,'#dc612d',158,6);
  hammer(hx,hy,1.08+.78*hit,1.02);glove(hx,hy,.48,1.47);
  if(hit>.8)for(let j=-1;j<=1;j++)spark(1030+j*45,351-16*cos(j),16*(hit-.8)*5);
  light()
 },-.041+.07*p)
}
function thanks(){
 let p=go(21.98,22.93),run=go(22.03,24.44),stoop=pulse(24.15,25.11);
 frame(800-(1-p)*377,450+(1-p)*101,1+1.15*(1-p),()=>{
  neighborhood(false,false);
  R(0,664,1600,242,'#4b6570');R(0,649,1600,53,'#d8b881',2,3);
  R(0,782,1600,122,'#fdd698',0,4);
  for(let j=0;j<9;j++)L(200*j,799,j*200-32,900,'#b99667',6);
  E(957,766,604,29,'#162d375f',6);
  at(348,99,()=>{
   layer('truck',0,0,1600,900,chassis,1.18);
   for(let x of [312,1252])cameo('wheels',280,280,()=>wheel(0),x,692);
   text(D.name,1022,328,69,828,navy,'Garden',1.6);
   L(642,365,1402,365,'#d59742',4);
   responsive(D.phone,1022,426,106,834,navy,true);
   responsive(D.website,1022,511,59,817,wine,false)
  },0,.798);
  let lift=go(25.12,25.69)-go(26.23,27.05);
  at(378,366,()=>{
   roofer(0,0,.536,true,-1,[111,315,218,302-355*lift],0,true);

  });
  let bx=-62+258*run,by=820;
  let held=T<24.59;
  dog(bx,by,.65+.06*(1-run),1-go(23.68,24.45),-.04+.31*go(25.14,25.67)-.43*go(26.7,27.22),held,stoop);
  if(!held){
   let q=go(24.59,25.51);
   tennis(273+37*q,794+12*q-38*Math.abs(sin(PI*q*2))*(1-q),.91,3*q)
  }
  for(let j of [0,1])at(j*1600,923,()=>cameo('kerbFlowers',420,409,()=>{
   fan(0,0,134,.55);bloom(62,-40,45,1);bloom(9,-77,39,5)
  },0,0),0,j?-1:1,1)
 })
}
function renderAt(seconds){
 t=T=Math.min(30,Math.max(0,seconds));seed=71;
 const z=screenC.width/1600;g.setTransform(z,0,0,z,0,0);
 R(0,0,1600,900,'#92d3da');
 if(t<4.2)homeShot(false);
 else if(t<6.6)delivery();
 else if(t<9.33)tear();
 else if(t<11.91)membrane();
 else if(t<15.39)install();
 else if(t<17.29)ridge();
 else if(t<22.03)homeShot(true);
 else thanks();
 tone();
 alpha(1-go(0,.19)+go(29.56,30),()=>R(0,0,1600,900,'#102b3e'))
}
window.renderAt=renderAt;
window.warm=function*(){for(const s of [1,3,5,7,9.9,12.52,16.9,18.8,20.62,24,28])yield ()=>renderAt(s)}
