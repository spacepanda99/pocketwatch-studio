'use strict';
// Dad is built from his feet up. The trailing foot stays planted for half
// a stride and clears each shingle on the forward swing.
const robe='#bc4532',binding='#762d2a',faceTone='#eaa16e',hairColor='#4d302e';
const spring=(k)=>{let s=sat(k)-1;return 1+2.32*s*s*s+1.32*s*s};
function pajamaLeg(phase,stop){
 const v=phase%1, swing=sat((v-.5)*2), lift=sin(PI*swing);
 const x=(v<.5?100-400*v:-100+200*ease(0,1,swing))*(1-stop);
 const y=-21-82*lift*(1-stop),knee=54+55*lift+.36*x;
 const pants='#2d6171';
 rod(0,-247,knee,-129-58*lift,61,pants);
 rod(knee,-129-58*lift,x,y-9,58,pants);
 rod(knee-13,-118-58*lift,x-13,y-9,6,'#5998a5',0);
 at(x,y,()=>{
  R(-34,-49,69,29,'#83c6bd',7,3);R(-34,-46,69,6,ivory);
  R(-40,-16,131,41,navy,18,5);
  P('M-36 6V-21Q-17 -8 11 -24Q66 -54 88 -11L94 9Z','#e2893e',5);
  P('M1 -16Q20 -42 50 -36L72 -3L18 11Z','#ffcb63',3);
  L(19,-25,32,4,'#fff4b2',6)
 },-.35*lift*(1-stop))
}
function robeBody(){
 const shape=new Path2D('M-91 -361Q-96 -434 -35 -441L45 -431Q91 -427 99 -354L118 -129Q19 -94 -124 -122Z');
 fill(shape,robe,10);g.save();g.clip(shape);
 for(let j=-3;j<4;j++){
  R(44*j,-456,14,367,'#57142a44');R(44*j+18,-456,3,367,'#ffd89b66');
  R(-147,-283+44*j,289,14,'#641d2338');R(-147,-264+44*j,289,3,'#ffd89b62')
 }
 g.restore();
 P('M-14 -426L38 -340L83 -421Z',ivory,3);
 P('M52 -431L34 -337L80 -374L63 -392L83 -392Z','#98262a',4);
 P('M-36 -464Q36 -348 81 -275L102 -117L69 -110L46 -266L-62 -397L-39 -407L-69 -422Z','#ea7b48',6);
 stroke('M-40 -431L63 -274L87 -119','#ffcd86',4);
 R(-99,-297,209,39,binding,11,5);R(-98,-292,205,8,'#ff9d69',3);
 P('M21 -285L53 -219L21 -207L10 -267L2 -189L-26 -200L-6 -286Z',binding,4);
 R(-13,-299,46,49,'#d6623d',12,4);R(-93,-243,75,84,'#9f392e',12,4);R(-97,-246,83,17,'#ef8b52',6,3)
}
function bedhead(){
 E(-28,-21,118,118,hairColor,8);
 R(-83,-107,188,212,faceTone,72,6);
 P('M-83 -62Q-23 -155 82 -79Q110 -73 125 -117Q99 -107 88 -127Q70 -166 19 -162Q-56 -199 -96 -130L-122 -151L-112 -117Q-158 -84 -127 -19L-89 40L-59 4Z',hairColor,6);
 for(const [x,y,r] of [[-92,-98,48],[-33,-134,43],[23,-137,40],[72,-120,34],[-111,-42,36]]){
  E(x,y,r,r*.82,hairColor,3);stroke('M'+(x-r*.71)+' '+y+'q21 -31 '+(r*1.22)+' -17','#9b5a40',4)
 }
 P('M-95 -68Q-75 -94 -43 -73L-68 -12Z','#957469',3);
 E(-83,14,29,33,faceTone,5);E(-86,17,14,15,'#bc6743');E(-10,43,33,14,'#db7657')
}
function dadHead(look,surprise,smile,blink){
 cameo('bedhead',374,398,bedhead,0,0);
 for(const x of [-3,76]){
  const k=x===76?.78:1;
  E(x,-3,24*k,29*(1-.96*blink),ivory,2);
  if(blink<.65){E(x+8*k,-1-12*look,10*k,14,navy);E(x+11*k,-6-12*look,4,4,ivory)}
  at(x,-47-14*surprise,()=>rod(-17,0,13,-3,11,hairColor,2),.12+.21*surprise*(x===76?-1:1),k)
 }
 // Wire rims, reflection, and an articulated pair of brows.
 for(const x of [-4,80]){
  g.lineWidth=6;g.strokeStyle=navy;g.beginPath();g.arc(x,1,x<0?40:34,0,TAU);g.stroke();
  L(x-24,-14,x-10,-27,'#fff8e8ac',4)
 }
 rod(35,0,46,0,6,navy,2);rod(-77,-9,-44,0,6,navy,2);
 at(43,69,()=>{
  if(smile>.4)P('M-26 0Q4 11 33 -4Q4 38 -26 0Z',ivory,3);
  else E(2,0,20-8*surprise,3+12*surprise,dark,2)
 });
 for(const j of [-1,1])at(45,36-5*surprise,()=>P('M-2 0Q19 -15 37 3Q49 14 66 3Q53 37 -2 19Z',hairColor,4),.04*surprise,j,1);
 E(43,21,23,17,'#f6ae73',5);E(49,16,10,4,'#ffce91')
}
function coffee(){
 g.strokeStyle='#9b4526';g.lineWidth=18;g.beginPath();g.arc(-56,0,33,0,TAU);g.stroke();
 R(-65,-51,131,112,'#f5ab24',26,6);
 R(-65,-48,21,89,'#fff3c375',9);
 E(0,-47,65,16,ivory,4);E(0,-46,54,10,'#60332a');
 E(9,9,17,17,ivory,2);
 for(let i=0;i<10;i++)at(9,9,()=>L(0,24,0,34,ivory,5),i*TAU/10)
}
function dad(x,y,z,walk,look,surprise,smile,dir=-1){
 const step=walk/400,stop=ease(765,800,walk),bob=8*cos(4*PI*step)*(1-stop);
 const blink=Math.max(pulse(.94,1.15),pulse(3.01,3.21),pulse(14.93,15.16),pulse(26.6,26.82));
 at(x,y,()=>{
  E(0,14,182,23,'#14353852',3);
  for(let j of [1,-1])at(j*43,0,()=>pajamaLeg(step+(j+1)*.25,stop));
  at(0,bob,()=>{
   const armSwing=45*sin(step*TAU)*(1-stop);
   rod(-42,-375,-118+armSwing,-232,66,binding);E(-121+armSwing,-195,34,40,faceTone,4);
   cameo('robe',320,970,robeBody,0,0);
   at(1,-517,()=>dadHead(look,surprise,smile,blink),.16-.51*look+.022*sin(T*4));
   const cy=-300+15*surprise+5*sin(T*4);
   at(180,cy-21,()=>{
    cameo('mug',239,174,coffee,0,0);
    for(let i=0;i<2;i++){
     const k=(T*1.22+i*.47)%1;
     alpha(.6*sin(k*PI),()=>stroke('M'+(-14+26*i)+' '+(-61-k*85)+'q-23 -35 5 -50t-5 -44','#fffae8',7))
    }
   });
   rod(-80,-373,-67,-243,82,robe);rod(-67,-248,62,cy,77,'#d1593a');
   rod(47,cy-36,67,cy+36,28,binding);
   E(94,cy,33,38,faceTone,4);
   for(let i=0;i<3;i++)R(91,cy-20+14*i,30,12,'#ffbc85',6,2);
   E(104,cy-27,23,13,faceTone,3)
  })
 },0,z*dir,z)
}
function looseShingle(){
 P('M-116 -48L-18 -53L-9 -38L0 -51H112L119 37L86 47L57 43L54 4L48 46H-42L-51 36L-56 47L-115 43Z',navy,6);
 R(-111,-39,221,19,slate,2,3);
 for(let i=0;i<136;i++)R(-110+rnd()*212,-19+rnd()*53,3+rnd()*5,2+rnd()*4,one(['#6993a5','#385675','#224762']),1);
 for(let x of [-86,73]){E(x,-30,6,6,'#93acb2');E(x,-30,3,3,navy)}
 L(-104,40,-67,42,'#7992a2',4)
}
function frontYard(){
 R(0,0,1600,900,grad(0,640,'#53b7cc','#9ddcde','#ffe5a7'));
 glow(1410,119,410,'#fff9abcc');E(1410,119,77,77,'#ffec98',6);
 cloud(1069,141,.76);cloud(501,220,.91);
 for(let i=0;i<22;i++)pineTree(90*i,580,.71+.4*rnd());
 for(let i=0;i<4;i++){
  let x=205+i*414;R(x-145,362,300,210,one(['#dfa275','#f9cc86','#da7150']),2,4);
  at(x,370,()=>P('M-179 0L-52 -115H65L182 0Z','#426e79',6));
  pane(x,453,.62)
 }
 R(0,610,1600,290,grad(610,290,'#7ca639','#bdd45c'));
 for(let j=0;j<850;j++){let x=rnd()*1600,y=620+rnd()*280;L(x,y,x+2,y-8,'#799827',2)}
}
function pickets(){
 for(let i=0;i<34;i++)at(64*i,600,()=>{
  P('M2 33V-118L30 -150L58 -118V33Z','#ffdfaa',3);P('M2 33V-118L30 -150V33Z',cream);
  E(30,-101,4,4,'#89654d')
 });
 for(let j=0;j<16;j++){
  let x=j*141;bush(x,606,133,78,j%2?cool:greens,35,37);
  for(let k=0;k<4;k++)plant(x+k*29,663,19+10*rnd(),one(petals))
 }
}
function stroll(){
 const d=Math.min(800,211*T),walk=d*.91,look=go(3.37,4.13),shock=go(3.64,4.06);
 const x=1270-74*go(0,3.59)-78*go(3.91,4.97);
 still('street',frontYard,1.12);
 layer('pickets',-395+d*.42,0,2130,740,pickets,1);
 for(let j=0;j<4;j++){
  const sx=1048-187*j+walk;
  cameo('fallen',270,151,looseShingle,sx,793+(j%2)*28,.75,.19*sin(2+j),.49)
 }
 dad(x,764,.91,d,look,shock,0);
 for(let i=0;i<13;i++)at((168*i+walk*1.25)%1980-173,924,()=>cameo('fringe',411,293,()=>{
  fan(0,83,166,.27);bloom(-70,-27,50,2);bloom(47,12,64,1)
 },0,0,.76),0,1,1);
 light()
}
