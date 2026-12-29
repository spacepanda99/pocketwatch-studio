'use strict';
const midnight='#172349',golden='#ffcc67',berry='#b3494c',pearl='#ffebc4';
function star(x,y,size,color=golden,a=0,d=2){
 at(x,y,()=>{
  const p=new Path2D();
  for(let j=0;j<10;j++){
   let r=size*(j%2?.5:1);
   p.lineTo(r*sin(j*PI/5),-r*cos(j*PI/5))
  }
  p.closePath();fill(p,color,d);
  P('M0 0L0 '+(-size)+'L'+(size*.29)+' '+(-size*.4)+'Z','#fffad265')
 },a)
}
function stitch(path,c,w=2,dash=6){
 g.save();g.setLineDash([dash,dash*.78]);stroke(path,c,w);g.restore()
}
function crescent(x,y,size){
 at(x,y,()=>{
  P('M41 -94C-93 -116 -154 70 -12 99Q64 113 97 38C-8 83 -72 -25 41 -94Z','#c7703f',6);
  P('M41 -99C-93 -121 -154 65 -12 94Q64 108 97 33C-8 78 -72 -30 41 -99Z',grad(-98,198,'#fff1a4','#ffc362','#f48a4c'),4);
  stitch('M7 -93C-98 -72 -100 73 4 85Q49 87 73 53','#fffac1',3);
 },-.18,size)
}
// The stuffed elephant wears stitched paper panels.
const outline='M-61 -72C-111 -101 -160 -69 -161 -17Q-161 39 -187 36Q-204 35 -199 10Q-212 3 -225 10C-237 91 -151 103 -129 44L-119 31Q-115 44 -98 51L-97 93Q-95 106 -52 101L-40 65Q1 80 47 62L57 99Q72 105 107 100L109 49C158 -1 108 -90 33 -83Q-7 -94 -61 -72Z';
const ear='M-95 -48C-67 -105 25 -99 6 -29C-4 18 -44 49 -69 25Q-89 7 -95 -48Z';
function plush(){
 at(915,720,()=>{

  P('M-59 28L-49 94Q-39 100 -15 92L-9 32M5 44L11 91Q26 100 46 93L63 35Z','#51597b',5);
  stroke('M94 -34Q153 -39 140 25','#575577',11);E(141,28,11,17,'#8e98b7',4);
  P(outline,grad(-86,185,'#bbcfe0','#90a8c6','#7890b1'),11);
  stitch('M-224 17C-225 76 -163 94 -137 43M-92 54L-88 94L-58 94M58 64L65 93L98 93L101 56M-24 -70Q33 -87 82 -59','#fff2dd',2.3);
  for(let x of [-84,71])for(let j=0;j<3;j++)E(x+j*10,94,5,6,'#fff3d7',1);
  P(ear,'#5c779b',7);at(-10,-6,()=>P(ear,grad(-80,115,'#ffc5af','#ee8c8a'),3),0,.79);
  stitch('M-83 -43C-58 -88 1 -78 -7 -35Q-33 33 -56 10','#ffe7c8',2.1,5);
  E(-120,-13,10,11,midnight,2);E(-123,-16,3.5,3.5,ivory);
  E(-116,12,13,7,'#df8292',2);
  for(let i=0;i<3;i++)stroke('M-157 '+(9+i*10)+'l10 3','#5e7194',2.4);
  star(49,-4,22,golden,.25,3)
 },-.09,.97)
}
function nursery(){
 R(-80,-90,1800,1200,grad(0,990,'#182850','#243d68','#112748','#101c38'));
 for(let i=-1;i<19;i++)R(i*98,206,48,876,'#83bbdb0a');
 for(let i=0;i<126;i++){
  let x=rnd()*1650,y=278+616*rnd();
  if(x<766&&y<720)continue;
  star(x,y,3+rnd()*7,one(['#fbe7a168','#cfdfff45','#f3df9e75']),i,0)
 }
 glow(1280,556,599,'#f8ad664f');
 // Back and side walls converge around the overhead plane.
 R(-460,-1080,2540,1390,grad(-811,1120,'#0c1c44','#283961','#192952'));
 P('M-380 -950L314 235V970H-380Z M2050 -950L1362 235V950H2050Z','#090d344f');
 for(const x of [314,1362])L(x,230,x,940,'#fdf7d441',4);
 const top='M-154 -1080L314 235H1362L1850 -1080Z';
 P(top,grad(-816,1070,'#907178','#b49490','#e7c4a0','#c19787'));
 g.save();g.clip(new Path2D(top));
 glow(1092,-129,680,'#ffedbaea','#f7dfb500');
 for(let i=0;i<1400;i++)E(rnd()*1630,rnd()*982-747,1+rnd()*3,1.4,'#5537450d');
 g.restore();
 const rim='M-154 -1080L314 235H1362L1850 -1080';
 for(const [h,w,c] of [[10,55,'#25163277'],[3,46,'#7e514c'],[0,37,'#f1bc8b'],[-6,24,'#ffe2af'],[-16,6,'#b67956'],[12,6,'#fff4ce']])at(0,h,()=>stroke(rim,c,w));
 // A cherry spindle bed, cream piping and a puffy layered pillow.
 P('M665 946V650Q663 594 755 591L1375 568L1447 483Q1499 418 1633 466L1648 961Z','#802e3a',11);
 P('M706 879V673Q700 620 785 620L1420 585L1468 501Q1510 449 1635 499V890Z','#bc4e48',7);
 stroke('M1465 567Q1502 460 1630 507','#ffb974',9);
 for(let x of [670,1558]){
  R(x-27,579,55,385,'#a13e40',22,7);
  R(x-15,586,11,330,'#ed7753',4,2);
  R(x-38,564,78,31,'#ec8a56',12,5);
  E(x,541,40,39,'#d66c46',6);E(x-9,531,18,15,'#f59451',2)
 }
 R(685,722,892,199,'#f5ce98',46,8);
 at(1222,661,()=>{
  const pillow='M-281 -134Q-227 -152 -173 -138C-22 -174 146 -137 232 -139Q311 -154 292 -68C309 -23 306 50 290 85Q320 150 239 139Q10 162 -192 132Q-295 159 -282 91Q-312 -39 -281 -134Z';
  P(pillow,grad(-125,277,'#ffe6bd','#fff4db','#e5baab'),10);
  at(0,0,()=>stitch(pillow,'#cc9d92',2),0,.94);
  for(let j=0;j<4;j++)stroke('M'+(222+j*14)+' -126l-18 47','#f1c8b3',4)
 },-.175);
}
function girl(){
 const hair='#592834',skin='#efa271';
 at(1156,561,()=>{
  // A tucked chin, layered curls, bow and closed lids.
  E(26,-12,178,155,'#311b32',12);
  E(141,-77,82,78,'#542235',9);
  for(let j=0;j<7;j++)E(65+130*cos(j*.53-1.67),-28+106*sin(j*.53-1.67),53,48,hair,5);
  R(-22,68,96,150,skin,37,5);
  E(-31,2,139,122,grad(-96,208,'#ffc389',skin,'#de795a'),7);
  E(98,40,30,32,skin,6);E(104,41,14,16,'#d46b54');
  P('M-161 -70Q-82 -218 86 -140C161 -114 179 -9 100 26Q36 18 4 -62Q-94 -34 -161 -70Z',hair,7);
  for(let j=0;j<5;j++)at(-136+54*j,-78-31*sin(j*.9),()=>{
   P('M-32 -14Q-22 -69 60 -34Q49 3 -21 21Q-7 5 -32 -14Z',j%2?'#723231':'#693034',4);
   stroke('M-17 -8Q1 -35 34 -26','#ad594b',4)
  },j*.14);
  at(105,-110,()=>{
   P('M0 0C-109 -93 -100 78 -5 21C91 104 105 -69 0 0Z','#df4250',6);
   P('M-4 9L-53 -12L-41 16Z M16 11L62 5L55 34Z','#922640');
   R(-15,-11,35,43,'#ff856e',12,5)
  },.25);
  for(let x of [-108,-8]){
   E(x,37,30,14,'#ee785f');
   at(x,2,()=>{
    stroke('M-26 1Q-5 27 22 2','#422035',7);
    for(let j=0;j<2;j++)L(-21+j*8,7+j*4,-29+j*9,14+j*5,'#422035',4);
    stroke('M-18 -17Q-7 -25 11 -19','#8e413a',4)
   });
   for(let j=0;j<3;j++)E(x+9*j-13,33+j%2*6,2,2,'#b24c45')
  }
  E(-64,34,12,8,'#d86a4e',2);
  stroke('M-82 62Q-64 71 -45 61','#873536',5)
 },-.17)
}
function covers(){
 const quilt=new Path2D('M548 933Q527 724 645 694Q821 682 976 712Q1117 756 1196 670Q1297 623 1396 722L1479 952Z');
 fill(quilt,'#18596b',11);
 g.save();g.clip(quilt);
 const palette=['#198184','#f58c5f','#f6bd59','#386a9c','#e05859','#56b5ac'];
 for(let j=0;j<3;j++)for(let i=0;i<10;i++)at(507+i*107,620+j*100,()=>{
  const color=palette[(i+3*j)%6];R(0,0,108,101,color,3,2);
  P('M0 0L108 101L0 101Z','#07314a1a');
  if((j+i)%2===1)star(54,52,28,pearl,.24,2);
  stitch('M7 7H100V93H7Z','#fff4cc95',2,5)
 });
 stroke('M563 801Q568 669 938 741Q1101 775 1212 699Q1314 638 1421 773','#e5cfaa',44);
 stroke('M563 801Q568 669 938 741Q1101 775 1212 699Q1314 638 1421 773','#ffedc5',31);
 g.restore();
}
function embrace(){
 // Sleeve comes around the toy and meets the palm on its belly.
 at(1133,766,()=>{
  P('M154 -47Q175 55 54 65L-80 45L-73 -20Q23 -1 63 -35Q106 -104 154 -47Z','#ce4854',8);
  for(let j=0;j<3;j++)star(5+j*48,25-7*j*j,12,cream,.22,1);
  R(-84,-22,35,73,'#ff9677',6,3);
  R(-164,-17,89,59,'#f3a374',26,5);
  R(-133,-30,42,23,'#ffbc8c',11,3);
  for(let j=0;j<3;j++)L(-157,1+j*11,-132,-1+j*11,'#cd6f57',2)
 },-.12)
}
function tearTime(){return D.lines[0].from+D.wordStarts[10]-D.wordStarts[0]}
function tear(){
 const start=tearTime(),pop=go(start-1.27,start-.43);
 const flight=sat((T-start+.43)/.74);
 const y=-122+36*pop+602*flight*flight;
 if(pop&&flight<1)at(1038+8*flight,y,()=>{
  const drop='M0 -40C-5 -21 -27 2 -25 15C-22 50 23 50 26 16Q27 3 0 -40Z';
  glow(0,0,80,'#83eaff59');stroke(drop,'#c5ffff',5);
  P(drop,grad(-29,67,'#c8fdff','#33d2f7','#1563b9'),4);
  P('M-2 -32C-3 -6 -28 7 -14 28Q-8 33 -6 29Q-17 7 -2 -32Z','#ecffff');
  E(10,25,5,4,'#a8ffff')
 },0,pop*(1-.17*flight),pop*(1+.19*flight));
 const splash=go(start+.30,start+.63);
 if(splash>0&&splash<1)at(1046,516,()=>{
  for(let j=-2;j<=2;j++)at(57*j*splash,(-59+5*j*j)*sin(splash*PI)+12*splash,()=>{
   E(0,0,9,14,'#d6ffff',1);E(1,2,7,12,'#57d1fa');
  },j*.49,1-splash*.94);
  E(0,3,39*splash,7*(1-splash),'#5dcefb')
 })
}
function room(later){
 layer('nursery',-200,-840,2000,1770,()=>at(200,840,nursery),1.17);
 if(!later)layer('blot',774,-409,760,554,waterMark,1);
 if(T<5||T>16){
  layer('bed',0,270,1600,630,()=>at(0,-270,()=>{E(1130,734,165,107,berry,5);girl();covers()}),1.6);
  if(later)layer('hug',558,522,805,377,()=>at(-558,-522,()=>{plush();embrace()}),1.8);
 }
 if(T<3.92||T>15)strings();
 if(!later)tear()
}
