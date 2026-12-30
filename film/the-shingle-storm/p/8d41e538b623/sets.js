'use strict';
const frame=(x,y,k,fn,roll=0)=>at(800,450,()=>{g.translate(-x,-y);fn()},roll,k);
function still(key,fn,scale=1){layer(key,0,0,1600,900,fn,scale)}
function tone(){
 still('corners',()=>{let v=g.createRadialGradient(775,405,262,789,422,946);v.addColorStop(0,'#43160e00');v.addColorStop(1,'#290f285b');R(0,0,1600,900,v)},.5);
 g.save();g.globalCompositeOperation='overlay';g.globalAlpha=.36;
 g.fillStyle=window.fiberPattern||=g.createPattern(bake('fibre',512,512,grain,1),'repeat');g.fillRect(0,0,1600,900);g.restore()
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
function house(old=false){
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
