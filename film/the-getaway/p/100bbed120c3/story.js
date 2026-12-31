'use strict';
let T=0;
const scarlet='#da3a2b',red='#a72023',sun='#ffcc51',choc='#502920',tan='#f0a361',pale='#ffcb87',brown='#462629',navy='#133e47',blue='#17726f';
const e=(a,b)=>ease(a,b,T), lerp=(a,b,c,d)=>mix(c,d,e(a,b)),beat=(a,b)=>Math.sin(PI*e(a,b)),bounce=(a,b)=>{let z=e(a,b)-1;return 1+2.45*z**3+1.45*z*z};
function zoom(x,y,k,fn){at(800,450,()=>{g.translate(-x,-y);fn()},0,k)}
function pose(x,y,a,b,c,m=4){let r=Math.hypot(b-y,a-x);at(x,y,()=>R(-m/2,-m/2,r+m,m,c,m/2,4),Math.atan2(b-y,a-x))}
function bellcap(){
 E(0,-87,65,16,red,5);R(-62,-137,124,50,scarlet,12,5);
 R(-62,-102,124,10,sun,1,2);E(0,-136,62,12,red,4);E(0,-139,58,9,'#fa5740');
 L(-54,-133,-54,-108,'#f86e40',4);E(9,-117,11,11,honey,2);P('M2 -113L4 -122Q9 -130 14 -122L16 -113Z',cream);E(9,-111,2,2,ivory)
}
function kidFace(hat,bl,joy=false){
 E(-7,-14,77,79,brown,7);R(-55,-60,127,131,pale,48,6);
 E(70,7,13,9,tan,3);
 for(let j=0;j<6;j++)E(-55+j*22,-59-15*sin(j*.6),25,22,j%2?'#70362a':'#5d3024',3);
 P('M-59 -49Q-22 -62 -23 -36L-43 -7L-51 11L-64 -21Z',choc,3);
 E(-49,11,19,22,pale,3);E(-52,11,9,10,tan);
 E(9,23,16,9,'#f28660');for(let x of [0,8,17])E(x,18+x%3*3,1.6,1.6,'#a9522c');
 L(17,-28,43,-32,choc,5);
 if(bl||joy)P('M20 1Q32 -16 43 1Q32 -6 20 1Z',choc);else{E(33,-6,7,10,brown);E(35,-9,2,3,ivory)}
 P(joy?'M22 37Q41 46 58 30Q47 66 22 37':'M26 35Q42 42 57 30Q44 51 26 35',choc);
 if(joy)P('M27 39L52 35Q40 44 27 39',ivory);
 if(hat)at(-6,3,bellcap,-.115)
}
function tunic(){
 P('M-39 -216L-71 -113L73 -113L50 -212Q1 -235 -39 -216Z',red,6);
 R(-50,-220,103,112,scarlet,22,4);
 R(-21,-235,51,32,red,6,3);R(-22,-226,52,6,gold);
 R(-57,-122,118,10,honey,3,2);L(9,-211,9,-126,red,4);
 for(let j of [-1,1])for(let z=0;z<3;z++)E(9+18*j,-194+26*z,6,6,sun,2);
}
function cookie(x,y,bite){
 at(x,y,()=>{
  if(bite){g.clip(new Path2D('M-40 -40L-25 -40L-25 -21Q-16 -8 -9 -20Q3 -8 11 -25L10 -40H40V40H-40Z'))}
  E(0,0,31,30,'#a85527',4);E(-1,-3,30,29,'#efa73e',2);
  for(let j=0;j<8;j++)E(19*cos(2.4*j)*(j===7?.2:1),18*sin(2.4*j)-2,4,4,choc,1);

 },-.15)
}
function sleeve(x,y,ax,ay,ex,ey,c,skin,width){
 pose(x,y,ax,ay,c,width);pose(ax,ay,ex,ey,c,width-3);
 at(ex,ey,()=>{R(-22,-width/2,14,width,sun,2,3);E(7,0,width*.5,width*.44,skin,3);E(4,-width*.31,10,7,skin,2)},Math.atan2(ey-ay,ex-ax))
}
function luggage(x,y,s,c){
 at(x,y,()=>{
  R(-42,-142,84,49,brown,14,4);R(-27,-131,54,32,sun,6);
  R(-103,-111,206,118,c,14,6);R(-103,-110,206,16,'#fff2b43b',9);
  for(let i of [-1,1]){R(64*i-9,-111,18,116,leather,4,3);R(64*i-12,-69,24,21,honey,4,2)}
  at(-9,-55,()=>{R(-32,-22,64,44,cream,4,3);E(13,-8,7,7,honey);P('M-26 14L-9 -10L3 3L9 -1L26 14Z',teal)},-.23)
 },0,s)
}
function wagon(x,y,phase,loaded){
 at(x,y,()=>{
  E(0,0,195,13,'#311b1a66',3);
  pose(160,-65,320,-165,navy,12);
  R(-179,-82,357,48,red,9,4);
  if(loaded){luggage(69,-95,.96,'#15938b');luggage(-89,-85,.74,'#eb8833')}
  P('M-191 -117H190L170 -51H-164Z',scarlet,6);R(-196,-128,392,21,red,8,4);R(-188,-126,374,5,'#ff9270',2);
  for(let x of [-121,121])at(x,-43,()=>wheel(phase),phase,.35);
  P('M0 -105L6 -91L23 -88L10 -78L15 -62L0 -71L-16 -62L-10 -78L-23 -88L-6 -91Z',cream,2)
 })
}
function kid(x,y,k,phase,walk,palm=0,treat=0,munch=0,loaded=false,look=0){
 at(x,y,()=>{
  let bob=-9*walk*Math.abs(sin(phase));
  E(0,1,104,12,'#281e2760');
  wagon(-409,0,phase*1.2,loaded);
  for(let sign of [-1,1]){
   let dx=sign*(22+41*cos(phase)*walk),dy=-17-28*Math.max(0,sign*sin(phase))*walk;
   let knee=dx*.55+16*walk,cy=-69+bob/2;
   pose(23*sign,-115+bob,knee,cy,ink,38);pose(knee,cy,dx,dy,navy,34);
   R(dx-18,dy-6,65,23,brown,11,5);R(dx-19,dy+10,66,6,'#92432a',3)
  }
  at(0,bob,()=>{
   let hx=70+23*palm-10*munch+26*walk*cos(phase)*(1-treat),hy=-118-99*palm-55*munch-54*treat*(1-palm)-8*walk;
   sleeve(32,-198,65,-152,hx,hy,red,pale,35);
   tunic();
   at(1,-283,()=>kidFace(true,Math.sin(T*3.4)>.987,munch>.38||T>26),-.06-look+.06*sin(phase)*walk+.16*munch);
   if(palm>.15)at(hx,hy,()=>R(-8,-7,48,14,pale,7,3),-.1,palm)
   if(treat){cookie(hx+12,hy-30,T>21.50);E(hx+4,hy,14,10,tan,3)}
   sleeve(-32,-198,-62,-167,-89,-163-bob,scarlet,pale,37);
   R(-58,-220,47,14,sun,6,3);for(let j=0;j<6;j++)L(-53+7*j,-211,-54+7*j,-201,honey,3)
  })
 },0,k)
}
function kitchen(){
 R(0,0,1600,900,'#5ab3bc');
 for(let i=0;i<18;i++)R(0,i*53,1600,52,i%2?'#65aca9':'#74b9af',1,4);
 for(let i of [80,632,1452]){
  R(i-42,-30,84,490,teal,2,4);for(let j=0;j<15;j++)R(i-31,32*j,62,20,'#17625d',2,3)
 }
 for(let x of [147,784]){
  R(x,-54,597,492,ivory,3,10);R(x+29,-21,537,423,grad(0,432,'#18414a','#45848a'),1,6)
  for(let s of [-1,1])at(x+298,0,()=>P('M270 -15V403H195L217 236Q136 135 106 -14Z',gold,6),0,s,1)
  R(x-25,389,647,42,cream,3,8)
 }
 for(let i=0;i<2;i++)R(335+i*139,0,15,387,cream,2,4);
 bush(82,730,320,239,cool,163,68)
}
window.watchWindow=function(){
 let rise=e(2.65,3.37)-e(4.47,4.97)+e(5.27,5.9);
 g.save();g.beginPath();g.rect(817,0,525,389);g.clip();
 at(1090,264+345*(1-rise),()=>{
 R(-87,67,191,205,T>5?scarlet:teal,45,4);
 at(0,0,()=>kidFace(T>5,beat(3.81,4.02)>.52,T>5.87),-.10+.2*e(3.7,4.35),-1,1);
 },0,1.45);g.restore();
 for(let i of [-1,1])at(1087+i*112,388+100*(1-rise),()=>{if(rise>.8)for(let j=0;j<4;j++)R(-35+j*17,-18,18,37,pale,9,3)});
 if(T>5.5)for(let i=0;i<3;i++)at(919,89,()=>L(-23,0,-23-43*beat(5.58,6.66),0,sun,9,3),i*.61-.42,beat(5.58,6.66))
}
function adultFace(m){
 let skin=m?'#c96a3e':'#eda064',hair=m?'#341d27':'#5d3428';
 E(-10,-15,77,86,hair,6);
 if(m)for(let j=0;j<8;j++)E(-18+63*cos(j*.65+1.7),-24+60*sin(j*.65+1.7),37,37,hair,4)
 R(-48,-65,112,145,skin,46,4);E(63,7,17,12,skin,3);
 P('M-65 3Q-79 -123 10 -103Q77 -100 75 -56L-1 -32L-22 12Z',hair,3);
 E(-30,2,15,19,skin,3);if(m)E(-34,23,10,10,sun,3);
 if(!m){P('M-16 7Q1 46 67 29Q72 87 30 88Q-10 81 -16 7',hair,4);P('M24 34Q39 14 53 26Q59 23 73 31L73 37L55 34Z',choc,2)}
 P('M32 42Q48 48 61 38Q53 59 32 42',ivory,1)
 L(-34,-17,74,-17,navy,10,2);R(7,-22,61,44,navy,15,4);P('M12 6L32 -17H42L20 12Z','#598189');L(48,-13,35,2,'#92c4b2',4);
 if(m){P('M-65 -80Q-59 -152 4 -149Q67 -143 72 -81Z',gold,8);R(-66,-90,143,30,scarlet,5,3);E(6,-61,139,18,sun,7);daisy(-45,-83,22,ivory)}
}
function parent(x,y,m,walk,phase,sit,offer){
 let skin=m?'#c96a3e':'#eda064',shirt=m?'#e04c34':'#1b8884',pants=m?'#feaf41':'#ebc480';
 at(x,y,()=>{
 let top=-440+132*sit-9*walk*Math.abs(sin(phase));
 E(0,0,144,13,'#3b251a4d');
 for(let j of [1,-1]){
  let foot=j*(31+63*cos(phase)*walk)-93*sit,fy=-17-39*Math.max(0,j*sin(phase))*walk;
  let kx=foot*.5-72*sit+22*walk;
  pose(j*27,top+224,kx,-121,pants,49);pose(kx,-121,foot,fy,skin,36);
  R(foot-53,fy,83,17,choc,7,3);R(foot-30,fy-11,17,22,teal,3,3)
 }
 at(0,top,()=>{
 R(-30,-22,62,86,skin,8,3);
 P('M-60 54Q-48 32 -23 30L4 62L30 30Q70 32 75 98L88 228H-94Z',shirt,9);
 for(let j=0;j<8;j++)daisy(-51+(j%3)*48,91+Math.floor(j/3)*52,12,j%2?cream:petals[2])
 if(m)P('M-81 169H81L111 260H-121Z','#ed6d43',4)
 else{P('M-32 26L4 58L-20 85L-55 44Z','#6ab692',4);P('M30 22L4 58L33 81L53 39Z','#64b493',4)}
 at(-5,-24,()=>adultFace(m),-.06+.13*sit-.12*offer,T<14.39?.98:-.98,.98)
 });
 let tx=m?-81*sit:(-85*sit-127*offer),ty=m?top+205:top+205-12*offer-40*beat(17.5,19.22);
 let swing=57*walk*sin(phase);
 if(m){tx-=swing}else tx+=swing
 let side=1-2*e(14.2,14.45);
 let ex=side*64+tx*.46,ey=top+152-12*offer;
 pose(side*48,top+76,ex,ey,shirt,55);
 pose(ex,ey,tx,ty,skin,32);
 if(!m&&T>=17.42&&T<19.24)at(tx-6,ty-35,()=>cookie(0,0,false),0,e(17.42,17.88));
 E(tx,ty,24,18,skin,4);
 if(m){at(tx,ty-6,()=>{R(-22,-43,43,54,'#ffc144',6,3);L(4,-41,17,-83,ivory,6);E(-18,-48,16,16,'#fe8632',3);R(-27,-19,33,21,skin,10,2)})}
 })
}
function chair(x,y){
 at(x,y,()=>{
 E(0,5,176,22,'#46332266');
 for(let j=-2;j<=2;j++)at(38+j*47,-142,()=>R(-22,-263+Math.abs(j)*14,44,284,'#fdf1cf',18,6),j*.086)
 for(let j of [-1,1]){pose(124*j,-182,93*j,1,cream,24);R(j*112-33,-194,72,22,ivory,4,5)}
 R(-123,-136,272,37,cream,10,6);R(-122,-155,270,33,teal,10,4)
 })
}
function oasis(){
 R(0,0,1600,900,grad(0,450,'#61bcca','#ffedbc'));
 for(let x=0;x<1600;x+=60){R(x,259,57,310,cream,3,4);at(x,259,()=>P('M0 0L28 -30L57 0Z',cream,2))}
 R(0,439,1600,461,grad(439,450,'#68993c','#bed257'));
 for(let i=0;i<970;i++){let x=rnd()*1600,y=510+365*rnd();L(x,y,x+8,y-4,one(['#539047','#bfd864','#d8e076']),2)}
 for(let j=0;j<11;j++)bush(j*163,370+35*sin(j*2),163,141+rnd()*83,j%2?greens:cool,110,48)
 for(let j=0;j<57;j++)plant(j*30,535+23*sin(j*.48),17+20*rnd(),one(petals));
 for(let j=0;j<6;j++)bush(26+j*123,108+j%2*27,210,245,cool,228,48)
 bush(12,417,181,250,greens,286,53);bush(1555,88,192,247,cool,202,63);
 for(let i=0;i<15;i++)sprig(30+i*49,42,77+108*rnd(),3.14+(rnd()-.5)*2,cool)
 P('M-80 760Q482 653 984 612Q1414 581 1640 660V913H-20Z','#c3925d',6);
 for(let j=0;j<4;j++)for(let k=0;k<10;k++)R(-188+223*k+95*(j%2),758+93*j-k*12,216,86,one(['#ebc488','#ffdd9e','#f6d698']),7,4);
 R(1195,108,18,550,leather,7,6);
 E(1203,78,14,24,leather,3);
 for(let j=-4;j<4;j++)at(1203,72,()=>{
 let a=j*93,b=a+93;
 let path='M0 0Q'+a*.6+' 27 '+a+' 137Q'+(a+47)+' 193 '+b+' 137Q'+b*.6+' 27 0 0';
 P(path,j%2?'#f25e3c':ivory,6);
 },-.045)
 chair(1040,703);chair(1370,686)
}
function blooms(){
 for(let j of [0,1]){let x=j*1580;bush(x,902,253,114,cool,177,54);for(let i=0;i<12;i++)plant(x+(-1)**j*20*i,959,38+rnd()*22,one(petals))}
}
function title(){
 let z=e(19.81,20.28)*(1-e(22.18,22.6));if(z<.001)return;
 alpha(z,()=>at(374,93+37*(1-z),()=>{
 let shade=g.createRadialGradient(0,130,48,0,130,429);shade.addColorStop(0,'#062e29da');shade.addColorStop(1,'#09232300');R(-488,-320,976,900,shade);
 at(0,0,()=>{
 let a=D.closing;
 function titleLine(i,y,h,w,c){
 let q=bounce(19.81+i*.165,20.25+i*.165);
 if(q>0)at(0,y+24*(1-q),()=>{g.transform(1,0,-.11,1,0,0);text(a[i],1,5,h,w,'#422820','Garden',5);text(a[i],0,0,h,w,c,'Garden')},0,q)
 }
 titleLine(0,12,54,570,ivory);titleLine(1,99,100,584,sun);titleLine(2,199,119,580,ivory);
 let f=e(20.38,20.85);if(f>.01)at(0,0,()=>P('M-205 277Q5 243 211 269Q229 272 215 283Q0 263 -205 277Z',sun,3),0,f,1);
 for(let j of [-1,1])at(j*287,208,()=>{for(let l=0;l<3;l++)at(0,0,()=>L(18,0,51,0,sun,7,2),-.54+l*.52)},0,f*j,f)
 },-.066)
 }))
}
function gardenDay(){
 let march=sat((T-10.5)/5.55),walk=1-e(15.41,16.32),sit=e(16.44,17.33),pay=e(17.4,19.08)-e(19.3,19.94);
 let xp=lerp(9.85,16.47,-627,1040),xm=xp+330;
 let k=1+.166*(1-e(11.6,15.1))+.49*e(16.76,18.2)-.49*e(19.16,19.95);
 let cx=800-80*(1-e(11.6,15.1))+143*e(16.76,18.2)-143*e(19.16,19.95);
 let cy=450+30*(1-e(11.6,15.1))+65*e(16.76,18.2)-65*e(19.16,19.95);
 let bx=lerp(9.6,15.3,291,721)+Math.pow(e(21.29,23.85),1.35)*880;
 let drive=.73*(1-e(14.55,15.2))+e(21.35,21.97);
 let b=beat(21.04,21.91),h=e(17.03,17.58)-e(19.57,20.4);
 let wheelZoom=e(22.14,22.98);k+=wheelZoom*2.12;
 cx=mix(cx,bx-235,wheelZoom);cy=mix(cy,757,wheelZoom);
 cx=Math.max(800/k,Math.min(1600-800/k,cx));cy=Math.max(450/k,Math.min(900-450/k,cy));
 zoom(cx,cy,k,()=>{
 layer('oasis',0,0,1600,900,oasis);
 butterfly(655+116*sin(T*1.52),409+56*sin(T*2.66),.55)
 parent(xm,686,true,walk,xm/34,sit,0);
 parent(xp,703,false,walk,xp/34,sit,pay);
 kid(bx,800,1,bx/18,drive,h,T>=19.24?1:0,b,true,.20*h);
 layer('blooms',0,0,1600,900,blooms);
 });
 title()
}
function vanArt(){
 chassis();
 g.save();g.globalCompositeOperation='destination-out';R(338,203,154,163,'black',13);g.restore();
 R(338,203,154,163,'#59a7b944',12);P('M340 288L410 205H440L340 325Z','#ffffff45')
}
function street(){
 R(-300,-200,2200,1400,'#53686d');
 layer('road',0,0,1600,900,()=>{
  home(1,450,true);
  R(0,647,1600,253,'#53686d');R(0,647,1600,73,'#ffe3ac',2,7);
  for(let j=0;j<10;j++)L(j*197,647,j*197-24,717,'#dabc91',4)
  R(0,716,1600,22,'#ccaa7d',0,4);
  for(let j=0;j<6;j++)R(318*j-49,864,183,8,cream,2)
 });
 let x=T<24.35?mix(75,191,sat((T-22.9)/1.45)):191+(T-24.35)*310;

 kid(x,692,.725,x/19,1,0,1,beat(23.4,24.24)+beat(28.18,28.87),false,0);
 E(800,812,573,28,'#11232a88',9);
 at(800-800*.75,208,()=>{
  layer('theTruck',0,0,1600,900,vanArt);
  text(D.name,1025,328,60,801,ink,'Garden',1.4);
  L(655,363,1395,363,'#db9d45',3);
  responsive(D.phone,1025,422,106,812,ink,true);
  responsive(D.website,1025,500,63,770,wine,false);
  for(let a of [312,1252])at(a,692,()=>wheel(0))
 },0,.75)
}
courier=()=>{};
function renderAt(v){
 T=Math.floor(v*24+.0001)/24;t=T;seed=72;
 g.setTransform(1.2,0,0,1.2,0,0);
 let q=Math.floor(T*12)/12;
 if(T<2.625){t=mix(13.48,16.54,q/2.625);zoom(800,438,1.08+.055*T,planting)}
 else if(T<7.33){t=mix(5.91,9.64,(q-2.58)/4.75);zoom(800+95*e(3,5.4),450-60*e(3,5.4),1+.17*e(3,5.4),pruning)}
 else if(T<10.58){
 t=mix(9.66,12.87,(q-7.33)/3.25);tending();
 let x=-132+2340*sat((q-7.57)/3.14);
 kid(x,853,1.08,x/25,1,0,0,0,true)
 }
 else if(T<22.96)gardenDay();
 else{t=T;let a=e(23,23.46);zoom(mix(544,800,a),mix(723,450,a),1.49-.49*a,street)}
 t=T;finish()
}
window.renderAt=renderAt;
