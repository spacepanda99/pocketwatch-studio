// The Whole Family Is Coming. Built on The Red Door v6 paper kit (film.js, shrubs.js, garden.js unchanged):
// same palette, cast shadows, grain, tree-maker plants, crew puppets, plates and truck. Dad is the Saturdays Back puppet.
// Stage is 1600 x 900. Everything below is cut live from card except the house plate and the leaf/flower atlas.
let bladeCount=0;// Only while baking: reading the live picture back stalls the whole page, several times a frame.
function flushEvery(n=60){if(g.canvas!==screenC&&++bladeCount%n===0)g.getImageData(0,0,1,1)}
function blade(x,y,h,w,lean,c,d=1.2){flushEvery();let p=new Path2D();p.moveTo(x-w,y);p.quadraticCurveTo(x-w*.25+lean*.45,y-h*.6,x+lean,y-h);p.quadraticCurveTo(x+w*.35+lean*.45,y-h*.55,x+w,y);p.closePath();fill(p,c,d)}
const tallPal=['#2f6b3c','#3f7f43','#5a9444','#78a646','#94b848','#b3c75a'];
function cam(cx,cy,s,fn){at(800,450,()=>{g.translate(-cx,-cy);fn()},0,s)}
// ------------------------------------------------------------ dusk
let DUSK=0;
function duskWash(k,x=0,y=0,w=1600,h=900){if(k<=0)return;g.save();g.globalCompositeOperation='multiply';g.globalAlpha=k;
 let z=g.createLinearGradient(0,y,0,y+h);z.addColorStop(0,'#4d4a8c');z.addColorStop(.55,'#8f6f9a');z.addColorStop(1,'#c78f72');g.fillStyle=z;g.fillRect(x,y,w,h);g.restore()}
function glowDot(x,y,r,c,a=1){if(a<=0)return;g.save();g.globalCompositeOperation='lighter';g.globalAlpha=a;let z=g.createRadialGradient(x,y,0,x,y,r);z.addColorStop(0,c);z.addColorStop(1,'#00000000');g.fillStyle=z;g.fillRect(x-r,y-r,2*r,2*r);g.restore()}
// ------------------------------------------------------------ string lights
// A paper cord with little pear bulbs. lit(i) gives 0..1 for each bulb.
function catenary(a,b,sag,u){return [mix(a[0],b[0],u),mix(a[1],b[1],u)+sag*4*u*(1-u)]}
function strand(a,b,sag,n,lit,sway=0,scale=1){
 g.beginPath();for(let i=0;i<=40;i++){let [x,y]=catenary(a,b,sag,i/40);i?g.lineTo(x,y):g.moveTo(x,y)}
 cast(3*scale);g.strokeStyle='#2b2a2a';g.lineWidth=3.2*scale;g.stroke();cast(0);g.strokeStyle='#5b5650';g.lineWidth=1.1*scale;g.stroke();
 let glows=[];
 for(let i=1;i<n;i++){let u=i/n,[x,y]=catenary(a,b,sag,u),[x2,y2]=catenary(a,b,sag,u+.002),ang=Math.atan2(y2-y,x2-x)*.35+sway*sin(t*2.1+i*.8)*.25,k=lit(i);
  at(x,y,()=>{R(-4,0,8,9,'#2f3436',2,1.5);
   let c=k>0?'#ffe7a3':'#e9e2cc';
   P('M0 8 C-11 12 -12 28 0 34 C12 28 11 12 0 8Z',k>.5?'#fff3c4':c,2.2);
   P('M-3 13 C-7 17 -7 24 -2 28 C-4 22 -4 17 -3 13Z','#ffffff88');
   if(k>0)alpha(k,()=>P('M0 8 C-11 12 -12 28 0 34 C12 28 11 12 0 8Z','#ffd25e88'))
  },ang,scale);
  if(k>0)glows.push([x+sin(ang)*-20*scale,y+cos(ang)*21*scale,k])}
 return glows
}
function shine(glows,scale=1){for(let [x,y,k] of glows){glowDot(x,y,70*scale,'#ffcf6a',.55*k);glowDot(x,y,22*scale,'#fff1c0',.7*k)}}
// ------------------------------------------------------------ the back of the red-door house
const roofA='#1d4f55',roofB='#245e64',wall='#79b8b0',trim='#f4e6c4';
function houseBack(){
 // chimney first: it stands behind the roof
 R(150,-30,92,150,'#c0583a',0,6);for(let y=-20;y<110;y+=22)R(150,y,92,3,'#9b4430');R(138,-42,116,20,'#9e4430',3,5);
 P('M-90 186 L1130 186 L1006 46 L44 46Z',roofA,10);
 g.save();g.clip(new Path2D('M-90 186 L1130 186 L1006 46 L44 46Z'));for(let r=0;r<7;r++){let y=50+r*20;R(-100,y+16,1240,4,'#163a40');for(let x=-90+(r%2)*38;x<1140;x+=76)R(x,y,3,18,'#173f44');if(r%2)R(-100,y,1240,16,'#ffffff08')}g.restore();
 P('M44 46 L1006 46 L1012 54 L40 54Z','#123a40',2);
 R(-90,180,1220,16,trim,3,6);R(-90,196,1220,6,'#d9c79c');
 // siding wall
 R(-70,200,1160,362,wall,0,7);
 for(let y=214;y<556;y+=30){R(-70,y,1160,4,'#5d9c96');R(-70,y+4,1160,2,'#a7d6cc')}
 R(1082,196,22,366,trim,2,5);R(-70,546,1160,18,'#e8d3a8',0,5);
 for(let wx of [70,760]){
  R(wx-14,252,262,232,trim,6,7);
  let glass=DUSK>0?grad(266,200,'#ffd98a','#f2b35a'):'#30595f';
  R(wx,266,234,204,glass,3,2);
  if(!DUSK)for(let i=0;i<4;i++)R(wx+8+i*58,274,46,8,'#4b7a80');
  R(wx,266,52,204,'#f8d78f',2,3);R(wx+182,266,52,204,'#f8d78f',2,3);
  P('M'+wx+' 266 h52 q-14 120 -40 204 h-12Z','#efc275');P('M'+(wx+234)+' 266 h-52 q14 120 40 204 h12Z','#efc275');
  L(wx+117,266,wx+117,470,trim,9,2);L(wx,368,wx+234,368,trim,9,2);
  R(wx-22,474,278,18,'#d07a45',3,5);R(wx-14,490,262,30,'#b85d33',2,4)
 }
 // back door: the same red as the front
 R(424,276,182,286,trim,4,7);R(442,292,146,270,'#e3392a',3,5);
 R(462,310,106,70,'#30595f',3,2);if(DUSK)R(462,310,106,70,'#ffd98a',3,1);L(515,310,515,380,trim,6);L(462,345,568,345,trim,6);
 for(let [x,y,w,h] of [[462,400,48,66],[520,400,48,66],[462,478,48,64],[520,478,48,64]])R(x,y,w,h,'#c9301f',3,1.2);
 E(574,452,8,8,honey,2);
 // lantern
 at(640,330,()=>{P('M-26 -16 L0 -40 L26 -16Z',ink,3);R(-20,-16,40,56,ink,4,4);R(-13,-10,26,44,DUSK?'#ffe39a':'#f3d27a',2,1);R(-26,40,52,8,ink,2,3);E(0,-44,5,5,honey,1)},0,.9);
 R(406,560,218,16,'#efe0bd',3,4);R(396,574,238,14,'#e2cfa6',3,4)
}
function fence(x0,x1,top,bottom){
 R(x0,bottom-170,x1-x0,16,'#9c6b3d',2,4);R(x0,top+40,x1-x0,16,'#9c6b3d',2,4);
 for(let x=x0,i=0;x<x1;x+=46,i++){let h=top+4*hash(i*7.3);P('M'+x+' '+(h+14)+' L'+(x+21)+' '+h+' L'+(x+42)+' '+(h+14)+' V'+bottom+' H'+x+'Z',i%3===1?'#c6965e':i%3?'#cf9f66':'#c39058',4);
  L(x+12,h+40,x+12,bottom-10,'#b5844f',2);E(x+21,top+48,3,3,'#6c4a2c');E(x+21,bottom-162,3,3,'#6c4a2c')}
}
function farTrees(){for(let i=0;i<9;i++){let x=i*210-60;bush(17+i%4,x,330+18*hash(i),300,230+60*hash(i*3),i%2?cool:greens)}}
function backSky(){R(0,0,1600,620,grad(0,560,'#62bbce','#b8e3da','#ffebbd'));
 for(let [x,y,s] of [[1260,85,.8],[1490,200,1],[760,40,.5]])at(x,y,()=>P('M-151 0 Q-140 -40 -86 -39 C-72 -106 36 -117 61 -53 Q109 -64 126 -23 Q158 -24 181 0Z',ivory,6),0,s)}
function backdrop(){backSky();farTrees();fence(1040,1660,300,600);houseBack()}
// ------------------------------------------------------------ lawns
const notLawnY=592;
function lawnBase(){R(0,575,1600,330,grad(575,330,'#5f8a47','#93b64c','#bcc965'))}
function patchyLawn(){
 lawnBase();
 for(let i=0;i<42;i++){let x=hash(i*3.1)*1700-50,y=600+hash(i*5.3)*300,w=50+90*hash(i*2.7),k=(y-580)/320;
  E(x,y,w*(.6+k),w*.22*(.6+k),one(['#b9b862','#a9a35b','#c4bf72','#557f3d']),1)}
 let pts=[];for(let i=0;i<5200;i++){let x=hash(i*1.7)*1640-20,y=592+hash(i*4.1)*320;pts.push([x,y,i])}pts.sort((a,b)=>a[1]-b[1]);
 for(let [x,y,i] of pts){let k=(y-580)/320,tuft=hash(Math.floor(x/70)*13+Math.floor(y/40)*7)>.62,h=(tuft?34+36*hash(i):8+10*hash(i))*(.55+.8*k);
  blade(x,y,h,2.4+3.6*k,(hash(i*5)-.5)*h*.6,tallPal[Math.floor(hash(i*17)*6)],.8+1.2*k)}
 for(let i=0;i<46;i++){let x=hash(i*9.7)*1600,y=610+hash(i*6.1)*290,k=(y-580)/320,r=7+9*k;
  L(x,y,x+3,y-18*k-14,'#6c8f3a',2+k,1);
  if(i%3)daisy(x+3,y-18*k-14,r,'#ffbc21',i);else{E(x+3,y-18*k-14,r*1.1,r*1.1,'#fbf7ea',2);E(x+3,y-18*k-14,r*.35,r*.35,'#cdbf98')}}
}
function neatLawn(){
 lawnBase();
 for(let i=-6;i<16;i++){let x=i*150;g.fillStyle=i%2?'#d6e68a5c':'#3f733440';g.beginPath();g.moveTo(x+300,575);g.lineTo(x+450,575);g.lineTo(x+150,905);g.lineTo(x,905);g.closePath();g.fill()}
 for(let i=0;i<2400;i++){let x=hash(i)*1600,y=592+hash(i+9)*310,h=(4+5*hash(i+3))*(.6+(y-580)/320);L(x,y,x+1,y-h,one(['#b9d06099','#5f914299','#8db04d99']),1.6)}
}
// ------------------------------------------------------------ beds along the foundation
function bedSoil(x0,x1,front){P('M'+x0+' 548 H'+x1+' L'+(x1+10)+' '+(front-12)+' Q'+((x0+x1)/2)+' '+(front+14)+' '+(x0-10)+' '+(front-12)+'Z','#5e3824',6);
 for(let i=0;i<(x1-x0)*1.2;i++){let x=x0+hash(i*2.3+x0)*(x1-x0),y=552+hash(i*3.9+x0)*(front-560);R(x,y,5+8*hash(i),4,one(['#7a4527','#4a2a1b','#8f5631']),2,1)}
 R(x0-14,front-14,x1-x0+28,12,'#d9c8a0',5,4)}
const beds=[{x0:-60,x1:388,front:618,shrubs:[[5,40,230],[6,190,200],[7,330,170]]},{x0:792,x1:1046,front:618,shrubs:[[8,850,190],[9,990,210]]}];
function bedPlants(){
 for(let b of beds){bedSoil(b.x0,b.x1,b.front);
  for(let [m,x,w] of b.shrubs)bush(m,x,600,w,w*.72,m%2?cool:greens);
  seed=900+b.x0;for(let x=b.x0+20;x<b.x1;x+=34)plant(x+rnd()*14,598+rnd()*14,11+rnd()*6,one(petals))}
}
function weedClump(x,y,s,i){at(x,y,()=>still('weed'+i,-130,-210,260,240,()=>weedClump1(i)),0,s)}
function weedClump1(i){
 at(0,0,()=>{
  for(let k=0;k<7;k++){let a=-PI/2+(k-3)*.42+(hash(i*7+k)-.5)*.2,len=58+30*hash(i+k);
   at(0,0,()=>{let p=new Path2D();p.moveTo(0,0);for(let j=1;j<=6;j++){let yy=-len*j/6,w=(j%2?13:6)*(1-j/8);p.lineTo(w,yy)}p.lineTo(0,-len-6);for(let j=6;j>=1;j--){let yy=-len*j/6,w=(j%2?13:6)*(1-j/8);p.lineTo(-w,yy)}p.closePath();fill(p,tallPal[(k+i)%4],2)},a+PI/2)}
  for(let k=0;k<14;k++){let h=50+60*hash(i*3+k);blade((k-7)*4,0,h,3.5,(hash(i*5+k)-.5)*60,tallPal[1+(k+i)%5],1.4)}
  let h=110+40*hash(i);L(4,0,14,-h,'#6c8f3a',4,2);
  if(i%2)daisy(14,-h,15,'#ffbc21',i);else{E(14,-h,17,17,'#fbf7ea',3);E(14,-h,6,6,'#cdbf98');for(let q=0;q<10;q++)L(14,-h,14+cos(q*.63)*16,-h+sin(q*.63)*16,'#e9e2cc',1.2)}
 })
}
function bedWeeds(){for(let b of beds)for(let x=b.x0+30,i=0;x<b.x1-10;x+=58,i++)weedClump(x+18*hash(i+b.x0),604+8*hash(i*3),.62+.25*hash(i*5),i+(b.x0>0?20:0))}
function patio(){P('M362 576 H866 L916 664 H312Z','#e9dcbc',6);for(let i=1;i<5;i++)L(mix(362,312,i/5),576+88*i/5,mix(866,916,i/5),576+88*i/5,'#cdbd96',2.5);
 for(let i=1;i<6;i++)L(mix(362,866,i/6),576,mix(312,916,i/6),664,'#cdbd96',2.5)}
function grill(x,y,smoke=0){
 at(x,y,()=>{for(let s of [-1,1])L(s*34,-40,s*48,0,'#203238',7,3);L(0,-40,0,-4,'#203238',6,3);E(-48,0,9,9,'#203238',2);
  P('M-64 -92 Q-64 -42 0 -38 Q64 -42 64 -92Z','#1f5359',6);R(-70,-98,140,12,'#173f44',5,3);
  P('M-60 -98 Q-58 -150 0 -152 Q58 -150 60 -98Z','#24626a',6);E(0,-156,12,6,'#173f44',2);R(48,-118,30,8,'#c9a26a',3,2);
  P('M-46 -100 Q-44 -136 0 -140 Q-30 -130 -34 -100Z','#ffffff22')})
 for(let i=0;i<6;i++){let a=((t*.45+i/6)%1);if(smoke>0)alpha(smoke*(1-a)*.75,()=>E(x+10+sin(a*7+i)*24,y-170-a*180,16+22*a,13+18*a,'#f6f1e6',2))}
}
function lightPost(x,base,top){R(x-11,top,22,base-top,'#8a5b34',3,6);R(x-9,top,6,base-top,'#a8743f');R(x-15,top-8,30,12,'#6f4728',3,3);E(x,base,28,8,'#3c2a1c66')}
