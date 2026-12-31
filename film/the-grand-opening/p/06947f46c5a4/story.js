'use strict';
const show=(x,y,k,fn)=>at(800,450,()=>{g.translate(-x,-y);fn()},0,k);
function still(key,fn,scale=.98){layer(key,0,0,1600,900,fn,scale)}
function setTime(a,fn){let save=t;t=a;fn();t=save}
function vignette(){
 let v=g.createRadialGradient(800,412,367,800,436,957);
 v.addColorStop(0,'#14283100');v.addColorStop(1,'#170e305f');R(0,0,1600,900,v);
 g.save();g.globalCompositeOperation='overlay';g.globalAlpha=.345;
 g.fillStyle=g.createPattern(bake('grain',512,512,grain,1),'repeat');g.fillRect(0,0,1600,900);g.restore()
}
function soil(){
 morning();
 for(let j=0;j<10;j++)fan(j*194,562,310+rnd()*220,rnd()-.6);
 P('M-50 461Q430 399 805 541T1650 426V955H-40Z',grad(450,450,'#603732','#a6592a','#512336'),6);
 for(let j=0;j<710;j++)at(rnd()*1600,518+rnd()*365,()=>R(0,0,12+56*rnd(),11,one(['#854129','#643127','#ca7441','#ad5636','#54292c']),5,2),rnd()-.5);
 for(let j of [0,1])border(1600*j,687,.96,j?-1:1);
 E(800,649,198,61,'#341c27',8)
}
function opening(){
 show(800,450,1.01+.092*go(0,3.85),()=>{
 still('bed',soil);
 let down=go(.14,1.84),pat=go(1.78,2.62),leave=go(2.43,3.43);
 let yy=mix(218,778,down);
 g.save();g.beginPath();g.rect(0,-20,1600,681);g.clip();
 at(800,yy,()=>{
 P('M-128 -140H128L94 4H-87Z','#43282a',6);
 for(let i of [-1,1]){stem(i*65,-131,81,i>0?2:3,i*.72);foliage(i*71,-138,176,i*1.35,4)}
 fan(0,-129,158);stem(0,-127,130,0,.047*sin(4*T));
 },.055*sin(5*T)*(1-pat));g.restore();
 for(let j of [-1,1])at(800,640,()=>{
  at(153*(1-pat),0,()=>layer('dirt',-20,-45,237,119,()=>{
  R(0,34,218,60,'#79402e',24);for(let i=0;i<52;i++)at(9+rnd()*187,13+rnd()*60,()=>R(0,0,20+rnd()*25,10,one(['#a4542b','#d78040','#79341b']),3,2),rnd()-.6)
  }));
  let x=142+75*sin(PI*pat)+480*leave,y=yy-865-323*leave+57*pat;
  cuff(705,-824,x,y,'#14685b',151,10);glove(x,y,2.63-.2*pat,2.06)
 },0,j,1);
 still('near',()=>{for(let i=0;i<16;i++)fan(i*116,944,90+rnd()*145,rnd()-.45);
 for(let j of [0,1]){bloom(1600*j,827,161,1);bloom(1600*j+(j?-1:1)*188,907,98,4)}});
 let z=go(1.55,3.26);
 lady(mix(-169,603,z),mix(65,647,z)-140*sin(PI*z),.61+.29*z,0,z<.985,-.24+.21*z);
 light()
 })
}
function greenRoom(){
 morning();
 for(let j of [0,1]){
  border(j*1600,758,1.21,j?-1:1);
  at(1600*j,0,()=>{fan(124,0,342,PI);fan(427,-63,218,PI)},0,j?-1:1,1)
 }
 for(let j=0;j<15;j++)fan(j*126,756,163+119*rnd(),rnd()-.5)
 for(let x of [516,772,1054])stem(x,618,98,x===772?1:3,.22*sin(x));
}
function bead(x,y,sz){
 at(x,y,()=>{
 E(0,1,56,13,'#1b27335c');
 P('M-44 -3Q-46 -13 -18 -20Q-6 -22 -6 -56V-175H7V-56Q9 -21 26 -17Q51 -8 43 -3Z',grad(-172,176,'#f5ac35','#ffe99c','#c96b16'),3);
 L(0,-157,0,-39,'#fff3bd',3);
 R(-18,-166,36,9,'#bc5a19',4,2);E(0,-187,24,23,grad(-210,44,'#fff6a2','#ffb020','#bc551c'),4);
 E(-8,-196,7,6,ivory)
 },0,sz)
}
function rope(x,y,u,v,r){
 let line='M'+x+' '+y+'Q'+(x+u)/2+' '+((y+v)/2+r)+' '+u+' '+v;
 stroke(line,'#761436',18);stroke(line,'#e32b42',12);stroke(line,'#ff7a62',4)
}
function lineUp(){
 let pull=go(4.41,6.95),k=mix(2.25,1,pull);
 show(mix(1085,800,pull),mix(487,450,pull),k,()=>{
 still('queue',greenRoom,1.18);
 // A distant switchback disappears among the stems.
 still('distant',()=>{
 P('M-5 305C465 84 707 522 1605 222L1605 326C709 568 370 238 -5 473Z',grad(245,180,'#9abb47','#217450'),6);
 stroke('M-5 305C465 84 707 522 1605 222','#cce780',5);
 stroke('M-5 359C465 148 747 560 1605 266','#c5da6f',5);
 for(let i=0;i<17;i++) {
 let x=i*98, y=346-83*sin(2.2+x*.006)*-1;
 foliage(x,503+45*sin(x),104+i%4*22,-.8,i%2?1:3)
 }
 for(let i=0;i<6;i++)fan(1055+110*i,595,130+55*sin(i),.7);
 bloom(1320,491,91,3);bloom(1540,484,95,1);bloom(1444,515,78,0);
 });
 for(let j=0;j<9;j++){
 let x=865-j*106-52*pull;
 at(x,281+115*ease(178,824,x),()=>lady(0,0,.43-.014*j,j%2+1,0,-.12),0,-1,1)
 }
 at(0,570,()=>layer('queueLeaf',0,0,1600,348,landingLeaf,1.15));
 let x=1104+30*go(3.84,4.68),z=20*go(4.65,6.82);
 for(let j=6;j>=0;j--){
 let u=x-j*186+z*(j?1:0),y=591+(.000137*(u-740)**2);
 if(j===1||j===4)monarch(u,y-134+16*sin(4*T+j),.757,j===1?0:1,.31,.52,j);
 else if(j===3)bumble(u,y-55,.86);
 else lady(u,y-20,j?1.02:1.25,j?1+j%2:0,0,-.08)
 }
 for(let j=0;j<6;j++)if(j%2===0)monarch(116+j*144,280+29*cos(j+T*3),.44,j%3,.38,.72,j);
 if(T>5.4){let z=go(5.4,6.5);monarch(1480-410*z,-141+440*z,.66,3,-.33,1)}
 still('sides',()=>{fan(-52,828,270,.54);fan(1600,797,320,-.5);bloom(1531,715,123,2);bloom(1403,830,94,1);bloom(43,737,95,5)});
 light()
 })
}
function crew(second){
 let q=Math.floor(T*12)/12;
 if(second)setTime(mix(9.66,12.85,sat((q-10.5)/3.29)),tending);
 else setTime(mix(5.91,9.64,sat((q-7.4)/3.1)),pruning);
 let a=go(7.4,13.8);
 at(0,751,()=>layer('ledge',0,0,1600,320,landingLeaf));
 let x=361+925*a;
 for(let j=0;j<12;j++){
 let px=x-j*149,py=790+(.000085*(px-700)**2);
 if(px< -120)continue;
 if(j===1||j===4||j===7)monarch(px,py-90+sin(T*5+j)*17,.55,j===1?0:1,.6,.81,j)
 else if(j===3)bumble(px,py-38,.61);
 else lady(px,py,.76,j?j%2+1:0)
 }
 if(second){
 for(let j=0;j<5;j++)bead(160+j*337,895,.56);
 for(let j=0;j<4;j++)rope(160+j*337,797,497+j*337,797,121)
 }
 for(let j of [0,1]){bloom(j*1600,869,118,j?0:3,.13*sin(T*2));bloom(j?1467:123,901,80,j?1:5,.11*cos(T*2))}
 light()
}
function terrace(){
 morning();
 // Cut-paper trees frame a low amber sun.
 for(let j=0;j<2;j++)at(j*1600,0,()=>{
  for(let i=0;i<6;i++){
   let x=i*115+22,y=145+33*i;
   E(x,y+222,122-i*8,264-i*19,['#27655e','#488768','#68a767','#8bb95a','#93c366','#aaca70'][i],6);
   stroke('M'+x+' 562v-218m0 109l42 -64m-42 112l-37 -82','#fff4b347',4)
  }
 },0,j?-1:1,1);
 glow(874,294,302,'#fffbcbf7');
 R(0,474,1600,465,grad(474,416,'#d3db6c','#8ab644','#277864'));
 for(let i=0;i<9;i++)at(814+53*sin(i*.83),474+i*15+i*i*4.9,()=>P('M-76 0L83 0L108 35H-106Z',i%2?'#ecb46e':'#ffdf95',4),0,.48+i*.34,.35+i*.22);
 for(let j of [-1,1])at(800,0,()=>{
  for(let i=0;i<6;i++)fan(144+i*103,490,92+23*i,.15);
  for(let i=0;i<20;i++)bloom(126+22*i,477-23*sin(i*.65),13+9*sin(i*4),i%5,.4);
 },0,j,1);
 glow(812,408,249,'#fff2aa68')
 for(let j=0;j<2;j++){
  for(let i=0;i<4;i++)border(1600*j+(j?-1:1)*(441-i*154),534+i*106,.40+.16*i,j?-1:1);
  border(j*1600,910,1.14,j?-1:1)
 }
}
function arch(){
 for(let j of [-1,1]){
  at(800,0,()=>{
   stroke('M-18 40C427 -63 599 204 574 743',pine,45);
   stroke('M0 40C427 -63 599 204 574 743','#d2bb54',5);
   for(let i=0;i<=24;i++){
    let a=i/24*PI*.5,x=570*sin(a),y=630-609*cos(a);
    at(x,y,()=>{foliage(0,0,108+62*rnd(),-.81,1);foliage(0,0,120+rnd()*74,1.07,4);foliage(0,0,115+54*rnd(),2.22,3)},a)
   }
   for(let i=0;i<12;i++){
    let a=i/12*1.57;
    bloom(570*sin(a),635-612*cos(a),53+(i%3)*19,[3,2,5,1,0,3][i%6],i*1.75)
   }
   for(let i=0;i<15;i++){let a=rnd()*1.57;bloom(492*sin(a),656-548*cos(a),18+rnd()*13,i%2?3:1)}
   fan(548,868,286,-.4)
  },0,j,1)
 }
}
function bow(x,y,sign){
 at(x,y,()=>{
 P('M0 0Q-95 24 -109 142L-65 115L-34 149Q-50 39 8 0',grad(2,104,'#971332','#ed3133'),6);
 P('M8 0Q-170 -145 -129 -13Q-118 52 8 8Z',grad(-68,90,'#ff8d71','#e82e37','#961c34'),6);
 P('M-13 3Q-116 -38 -116 -7Q-92 20 -13 3','#851434');
 R(-18,-25,45,50,'#e9373d',16,5);bloom(6,-2,26,3)
 },.05*sin(T*4),sign,1)
}
function band(){
 const cut=go(17.83,18.65);
 for(let j of [-1,1]){
  at(800+j*420,490,()=>{
   let x=422*(1-.97*cut),y=24+632*cut**2;
   let path='M0 -42Q'+(x*.58)+' '+(-19+cut*410)+' '+(x+3)+' '+(y-41)+'L'+(x+1-14*cut)+' '+y+'L'+(x+5)+' '+(y+42)+'Q'+x*.6+' '+(61+cut*410)+' 0 42Z';
   P(path,grad(-46,112,'#f67258','#d11c39','#ab1131'),6);
   for(let a of [-30,30])stroke('M0 '+a+'Q'+x*.54+' '+(19+cut*410+a)+' '+(x-7)+' '+(y+a),'#ffca6a',3)
  },0,-j,1);
  bow(800+j*420,490,-j)
 }
}
function ceremonial(pass){
 let arrive=go(14.85,16.07),snap=go(17.44,17.87),lift=go(18.02,18.78);
 if(!arrive||lift===1)return;
 let y=-580+840*arrive-811*lift;
 at(800,y,()=>{
 for(let j of [pass])at(0,0,()=>{
  P('M-21 15Q-21 191 -13 389Q15 377 23 235L23 -8Z',grad(0,380,'#899992','#e4ede1','#adc8ba'),6);
  P('M-18 29L-12 376L-4 328L-2 33Z',ivory);
  R(-17,-243,34,249,deep,16,7);R(-26,-257,52,146,'#b64426',14,5);R(-29,-134,58,16,saffron,4,4);
  cuff(-471,-349,-14,-179,teal,107,8);glove(-12,-181,0,1.27)
 },j*(-.49*(1-snap)+.034*snap),j,1);
 if(pass<0)return;
 E(0,0,41,41,'#875324',8);E(0,-3,35,35,saffron,3);E(0,-3,22,22,'#e68c18',1);L(-10,6,11,-12,cream,5)
 },.015*sin(T*3))
}
function flurry(){
 for(let i=0;i<79;i++){
  let a=i*2.3999,v=(T-17.85-(i%9)*.042)/(2.1+.43*cos(i));
  if(v<0||v>1.37)continue;
  let x=800+v*(900+420*sin(i))*cos(a),y=504-1460*v*(1+.34*sin(a))+v*v*1810;
  at(x,y,()=>P('M0 13Q-22 0 -7 -17Q14 -21 0 13',[rose,ivory,saffron,'#ff988a','#73dac4'][i%5],1),v*12+i,cos(21*v+i),.6+i%6*.12)
 }
}
function gates(){
 let open=go(18.08,20.74);
 show(800,450,1+.18*go(14.38,17.7)-.17*go(17.78,19.24),()=>{
 still('avenue',terrace);
 // Individual rosettes unfold down the two borders as the guests take off.
 for(let j=0;j<18;j++){
  let q=go(18.17+j*.071,18.99+j*.083);
  if(!q)continue;
  let scale=1+.15*sin(q*PI),x=(j%2?1:-1)*(235+j*19);
  bloom(800+x,510+15*j+39*sin(j*1.43),(28+3.9*j)*scale*q,[1,3,2,0,4,5][j%6],.75*q+.095*sin(T*2+j),.48+.43*q)
 }
 at(800,430,()=>layer('arch',-800,-430,1600,900,arch),0,1+open*1.05);
 let near=1+open*2;
 at(800,537,()=>{
 for(let j of [-1,1]){
  bead(j*420,325,2.31);
  bead(j*689,462,1.42);
  rope(j*420,-46,j*689,209,278)
 }
 },0,near);
 ceremonial(-1);
 at(800,537,()=>{g.translate(-800,-537);band()},0,near);
 ceremonial(1);
 let n=go(18.21,20.72);
 // The first ladybug alights on a dahlia while the others follow.
 if(T>18.21)for(let j=0;j<8;j++){
  let p=go(18.22+j*.16,20.8+j*.17);
  if(p>0&&p<1)lady(818+100*sin(j*2.41)*(1-p)+193*cos(j*3)*p,998-514*p+28*sin(p*PI*3+j),.68*(1-p),j%2+1,1,-p)
 }
 lady(640-98*n+180*sin(n*PI),843-320*n-110*sin(n*PI),1.30-.89*n,0,n>0&&n<1,-n*.25);
 if(T<20.38){let z=go(18.37,20.38);bumble(1052-149*z,780-327*z,.95*(1-z))}
 for(let j of [-1,1]){
  let z=go(18.06,19.45);
  monarch(800+j*(427+831*z),695-711*z+sin(T*4)*15,.91+z,j===1?1:2,j*.39,1)
 }
 for(let j=0;j<2;j++)cameo('floor'+j,640,390,()=>{fan(2,123,253);bloom(-127,9,117,1);bloom(40,85,130,j?2:0);bloom(210,37,65,3)},j*1600,848,1.25,0,1.25,1);
 flurry();light()
 });
 if(T>=18.08){
 for(let j=0;j<22;j++){
  let u=go(18.19+j*.078,20.6+j*.094);
  if(!u)continue;
  let a=j*2.4;
  monarch(820+u*(675*cos(a))+58*sin(8*u+j),512-253*u+u*Math.sin(a)*202-86*sin(PI*u)+u*19*sin(T*3+j),u*(.27+.29*(j%4)/4),j%4,.58*cos(9*u+j),.8+j%5*.12,j)
 }
 }
 if(T>20){
  let u=go(20.06,22.8);
  monarch(-194+1182*u,652-329*sin(3.08*u)-208*u,1.04+.32*u+10*go(22.16,22.82),0,.52*cos(5.2*u),.73)
 }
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
 let u=go(23.1,29.7),x=227+477*u+4*sin(T*5);
 latecomer(x,851,.86);
 let a=go(22.8,27.63);
 monarch(mix(1354,x-23,a)+133*sin(T*4)*(1-a),mix(66,708,a**4)-23*sin(10*a),.5-.18*a,0,-.42*cos(17*a),1-.68*a)
}
// A teal wing passes the lens, revealing the van across the road.
function transition(){
 let k=go(22.37,22.8)-go(22.8,23.19);
 if(k>0){
  let x=T<22.8?between(22.37,22.8,-1860,0):between(22.8,23.19,0,1860);
  at(x,0,()=>{P('M-90 -10H1600Q1900 450 1600 910H-90Q190 450 -90 -10Z',grad(0,900,'#0d525c','#36bdb2'),2);
  g.save();g.clip(new Path2D('M-90 -10H1600Q1900 450 1600 910H-90Q190 450 -90 -10Z'));for(let j=0;j<10;j++)at(0,920,()=>P('M0 0Q1250 -101 1980 -84L2030 79Z',j%2?'#05304338':'#ffe9aa2e'),-.16*j);
  for(let j=0;j<7;j++)E(1544,16+j*145,32,47,saffron);g.restore()
  },0,1,1)
 }
}
function renderAt(seconds){
 T=Math.min(30,Math.max(0,seconds));t=T;seed=71;
 const scale=screenC.width/1600;
 g.setTransform(scale,0,0,scale,0,0);
 if(T<3.84)opening();
 else if(T<7.4)lineUp();
 else if(T<13.8)crew(T>=10.5);
 else if(T<22.8)gates();
 else closing();
 signs();transition();vignette();
 alpha(1-go(0,.25)+go(29.37,29.96),()=>R(0,0,1600,900,'#081720'))
}
window.renderAt=renderAt;

// Have the studio preload the layered sets behind its poster.
window.warm=function*(){
 for(let cue of [4.1,8.1,12.5,16.3,20.7,25])yield ()=>renderAt(cue)
};
