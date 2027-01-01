'use strict';
// All distances are in unscaled artboard units. Artwork layers are cached locally.
const cv=document.getElementById('c'),main=cv.getContext('2d',{alpha:false,willReadFrequently:true});
let paper;let g=main,t=0,client,logo,seed=731,grain,sky,meadow,facade,quilt,truck,roofParts,card;
const PI=Math.PI,TAU=2*PI,{cos,sin,abs,min,max,floor,pow}=Math,
 ink='#18394a',cream='#fff1d2',ivory='#fff6df',red='#c54c37',gold='#ecaa38',jade='#217c79',slate='#34556a';
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const clamp=u=>min(1,max(0,u)),mix=(a,b,u)=>a+(b-a)*u,smooth=u=>(u=clamp(u),u*u*(3-2*u)),s=(a,b,x=t)=>smooth((x-a)/(b-a)),pulse=(a,b,c,d)=>s(a,b)-s(c,d);
function layer(w,h,fn,k=1){let c=document.createElement('canvas');c.width=Math.ceil(w*k);c.height=Math.ceil(h*k);let old=g;g=c.getContext('2d',{willReadFrequently:true});g.scale(k,k);fn();g=old;return c}
function group(x,y,r,k,h,fn){g.save();g.translate(x,y);g.rotate(r);g.scale(k,h);fn();g.restore()}
function at(x,y,fn,r=0,k=1){group(x,y,r,k,k,fn)}
function paint(p,col,z=0){if(z){g.save();g.translate(z*.46,z*.86);g.fillStyle='rgba(29,24,22,.23)';g.fill(p);g.restore();g.save();g.translate(0,z*.24);g.fillStyle='rgba(255,240,201,.94)';g.fill(p);g.restore()}g.fillStyle=col;g.fill(p)}
function box(x,y,w,h,c,z=0,r=0){let p=new Path2D();p.roundRect(x,y,w,h,r);paint(p,c,z)}
function oval(x,y,w,h,c,z=0,a=0){let p=new Path2D();p.ellipse(x,y,w,h,a,0,TAU);paint(p,c,z)}
function dot(x,y,r,c,z=0){oval(x,y,r,r,c,z)}
function poly(a,c,z=0){let p=new Path2D();p.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)p.lineTo(a[i],a[i+1]);p.closePath();paint(p,c,z)}
const path=(d,c,z)=>paint(new Path2D(d),c,z);
function line(x,y,X,Y,c,w,dash=[]){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.setLineDash(dash);g.stroke();g.setLineDash([])}
function stroke(d,c,w){g.strokeStyle=c;g.lineWidth=w;g.stroke(new Path2D(d))}
function shadow(n){g.shadowBlur=n;g.shadowColor='rgba(43,28,20,.34)';g.shadowOffsetX=n*.33;g.shadowOffsetY=n*.66}
function shade(x,y,X,Y,...cols){let f=g.createLinearGradient(x,y,X,Y);cols.forEach((c,i)=>f.addColorStop(i/(cols.length-1),c));return f}
function noise(){let a=layer(576,576,()=>{let im=g.createImageData(576,576);for(let i=0;i<im.data.length;i+=4){let q=128+66*(rand()+rand()-1);im.data.set([q,q,q,255],i)}g.putImageData(im,0,0);
for(let j=0;j<6400;j++){let x=rand()*576,y=rand()*576;line(x,y,x+rand()*7-3,y+rand()*5-2,rand()<.5?'#fffbdf42':'#1c171634',.35+rand())}});return main.createPattern(a,'repeat')}
function texture(w,h,alpha=.28){g.save();g.globalCompositeOperation='overlay';g.globalAlpha=alpha;g.fillStyle=grain;g.fillRect(0,0,w,h);g.restore()}
function type(txt,x,y,sz,col,font='Quilt',w=2000){g.font=sz+'px '+font;g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;g.fillText(txt,x,y,w)}
function skyArt(){
 box(0,0,2400,1300,shade(0,0,0,870,'#73bccb','#b5e0df','#ffeec9'));
 at(453,281,()=>{for(let i=0;i<20;i++)at(0,0,()=>poly([-7,-99,0,-126,7,-99],'#ffe7a3',2),i*PI/10);dot(0,0,89,'#ffcb57',9);dot(-3,-4,80,'#ffd96d')});
 texture(2400,1300,.16)
}
function cloud(x,y,k){at(x,y,()=>{path('M-160 0 Q-161 -37 -111 -39 Q-111 -79 -56 -64 C-29 -165 98 -123 94 -55 Q147 -56 147 -19 Q183 -19 184 0Z','#fffbeb',9);path('M-160 0 Q-134 -14 -95 -11 Q-61 -32 14 -14 Q31 -26 102 -11 L184 0Z','#f4e9d2')},0,k)}
function landscape(){g.drawImage(sky,-240,-110);for(let [x,y,k] of [[-62,232,.8],[381,183,.59],[907,276,.64],[1813,190,1.14],[1396,87,.47],[2170,310,.7]])cloud(x-t*5,y,k);g.drawImage(meadow,-400,0)}
function hills(){
 for(let j=0;j<4;j++){
 let a=[0,1400];for(let x=0;x<=2800;x+=40)a.push(x,560+j*92+68*sin(x/211+j)+43*cos(x/126+3*j)+rand()*5);a.push(2800,1410);poly(a,['#72a5a3','#579087','#a2b85e','#73944f'][j],12)
 }
 for(let i=0;i<690;i++){let x=rand()*2800,y=906+rand()*296;oval(x,y,1+rand()*6,2,'#f4d37088')}

}
function bloom(x,y,k,r){at(x,y,()=>{line(0,0,0,158,'#30684e',5);for(let i=0;i<3;i++)oval((-1)**i*14,46+i*29,10,28,i%2?'#578853':'#38694f',3,(-1)**(i+1)*.72);for(let i=0;i<8;i++)at(0,0,()=>oval(0,-17,8.4,16,ivory,2),i*PI/4);dot(0,0,12,gold,3)},r,k)}
function house(){
 box(83,459,1216,620,'#e6b677',15);
 for(let i=0;i<18;i++)box(82,490+i*33,1218,31,i%2?'#f4d398':'#f6d89f',4);
 for(let x of [112,1234])box(x,485,35,599,ivory,4);
 for(let x of [248,928]){
 box(x,593,206,254,ivory,13);box(x+10,604,186,226,shade(x,608,x+100,825,'#194d5a','#6dabb2'));
 for(let u of [0,1]){at(x+12+u*180,605,()=>path('M0 0H62Q51 68 22 118Q42 176 51 225H0Z','#ffedc6',3),0,1-0*u);if(u)break}
 group(x+194,605,0,-1,1,()=>path('M0 0H62Q51 68 22 118Q42 176 51 225H0Z','#ffedc6',3));
 box(x+98,603,10,229,ivory,3);box(x+10,712,185,9,ivory,3);box(x-12,834,230,19,cream,7);
 for(let u of [-62,212]){box(x+u,593,55,237,jade,5);for(let i=0;i<18;i++)line(x+u+5,604+i*12,x+u+49,604+i*12,'#13545a',3)}
 for(let i=0;i<11;i++){let X=x+12+i*18,Y=826-rand()*21;oval(X,Y+8,9,27,'#528155',2,rand()-.5);dot(X,Y-7,11,[red,ivory,gold][i%3],2)}
 box(x-6,825,218,36,'#aa5134',5);box(x-12,818,230,12,'#d86c40',4)
 }
 box(575,556,228,511,cream,12);box(591,571,196,493,'#984231',5);box(598,580,179,477,red,4);
 box(619,607,135,129,cream,4);box(627,615,119,113,'#396c77');box(681,611,9,122,ivory);box(625,666,125,9,ivory);
 for(let x of [618,692])box(x,768,63,183,'#ad3f30',3,3);dot(751,794,10,gold,4);
 for(let x of [528,845]){box(x-11,605,22,80,ink,6);box(x-18,626,36,50,gold,5);box(x-11,630,22,37,'#fff2b0');poly([x-26,625,x,601,x+26,625],ink,4)}
 box(13,479,1355,43,ivory,12);box(16,511,1346,10,'#cca371',3);box(30,522,1320,30,'#45291722');
}
function chimney(){
 box(0,-145,120,207,'#ae5543',6);
 for(let i=0;i<7;i++){box(0,-145+i*28,120,2,'#f4b27a');box(i%2?34:82,-145+i*28,3,28,'#f4b27a')}
 box(-14,-174,148,30,'#883f34',7);box(-15,-175,149,8,'#f19c65',3)
}
// Twelve pieced blocks. Insets and print patterns are individually clipped.
function patchwork(){
 box(0,0,880,680,'#853628');box(5,5,870,670,red,3);box(15,15,850,650,cream,2);box(31,31,818,618,ink,2)
 let colors=[red,'#348b84','#e9a93f','#2f5367','#d26548','#798c56'];
 function piece(a,c,m){
 poly(a,c,1.4);g.save();g.beginPath();for(let i=0;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.closePath();g.clip();
 if(m===1){for(let i=-200;i<250;i+=12)line(i,0,i+200,200,'#fff1cd44',3)}
 if(m===2){for(let i=3;i<206;i+=15)for(let j=4;j<205;j+=15)dot(i,j,2.3,'#fff9df99')}
 if(m===3){for(let i=0;i<210;i+=25)for(let j=0;j<210;j+=25){oval(i,j,2,6,'#ffefc276',0,.7);oval(i+8,j,2,6,'#ffefc276',0,-.7)}}
 g.restore()
 }
 for(let j=0;j<3;j++)for(let i=0;i<4;i++)at(40+i*200,40+200*j,()=>{
 let n=j*4+i,a=colors[[0,1,2,3,2,3,0,1,3,0,1,2][n]],b=colors[[2,3,0,1,1,4,3,2,4,1,2,0][n]];
 box(0,0,200,200,n%2?cream:a);
 for(let q=0;q<4;q++)at(100,100,()=>{g.translate(-100,-100);
 piece([0,0,50,0,50,50,0,50],n%2?b:cream,2);
 piece([50,0,150,0,100,50],n%2?a:b,1);
 piece([50,0,100,50,50,50],n%2?cream:ivory,0);
 piece([150,0,150,50,100,50],n%2?cream:ivory,0);
 piece([50,50,150,50,100,100],n%2?b:a,3);
 piece([0,0,50,50,0,50],n%2?a:b,1)
 },q*PI/2);
 poly([100,55,145,100,100,145,55,100],n%2?cream:b,2);
 for(let q=0;q<4;q++)at(100,100,()=>oval(0,-17,7,15,n%2?a:ivory,1),q*PI/2);
 dot(100,100,8,gold,2);g.strokeStyle='#432a2455';g.lineWidth=2;g.strokeRect(0,0,200,200);g.strokeStyle='#fffbdfaa';g.setLineDash([6,5]);g.strokeRect(5,5,190,190);g.setLineDash([])
 });
 for(let a of [9,24]){g.setLineDash([7,5]);g.lineWidth=2.3;g.strokeStyle=a==9?cream:red;g.strokeRect(a,a,880-2*a,680-2*a);g.setLineDash([])}texture(880,680,.41)
}
function vine(x,y,dir){
 group(x,y,0,dir,1,()=>{
  stroke('M0 0Q38 -15 75 6','#316449',2.8);
  for(let i=0;i<4;i++){
   let px=10+16*i,py=-4+Math.pow(px-36,2)*.007;
   oval(px,py-6,4.8,10,'#367868',1,-.86);oval(px,py+6,4.6,9,'#5e8d54',1,-2.1)
  }
  dot(6,0,5,red,1.5);dot(0,-9,4.2,gold,1.5)
 })
}
function label(){
 const fold=s(1.95,2.32);
 if(fold>=1)return;
 group(440,323,-.019,1,1-fold,()=>{
  // Notched linen label, folded binding, two running seams.
  let edge='M-324 -139H324Q324 -104 367 -104V104Q324 104 324 139H-324Q-324 104 -367 104V-104Q-324 -104 -324 -139Z';
  g.lineJoin='round';
  stroke(edge,'#732d22',22);stroke(edge,'#c45339',16);path(edge,ivory,4);
  g.setLineDash([6,4]);at(0,0,()=>stroke(edge,'#b9553c',2.6),0,.953);g.setLineDash([]);
  vine(-315,-62,1);vine(315,-62,-1);
  // Heart and looping thread are part of the quilt stitching.
  stroke('M-160 102Q-85 91 -15 101 M15 101Q85 91 160 102','#b9794f',2.4);
  path('M0 112C-33 92 -8 80 0 95C10 79 31 93 0 112Z','#bc432e',2);
  for(let side of [-1,1])at(287*side,98,()=>{
   dot(0,0,15,'#10505a',3);dot(-1,-1,12,'#328b82',1);dot(-5,-3,3,ink);dot(4,2,3,ink);
   line(-5,-3,4,2,cream,2.5)
  });
  for(let i=0;i<4;i++){
   let u=springLetter((t-client.wordStarts[i]+.04)/.19);
   if(!u)continue;
   let upper=i<2;
   let txt=client.words[i],x=[-78,130,-108,195][i],w=[253,148,389,199][i];
   at(x,(upper?-64:23)+14*(1-u),()=>{
    if(upper){
     g.letterSpacing='2.5px';type(txt.toUpperCase(),0,2,46,'#caa478','Sign',w);type(txt.toUpperCase(),0,0,46,ink,'Sign',w)
    }else{
     g.transform(1,0,-.135,1,0,0);
     type(txt,1,4.8,100,'#773020','Quilt',w);type(txt,0,0,100,'#be3e2b','Quilt',w);
     g.strokeStyle='#ffe6ab';g.lineWidth=1.3;g.setLineDash([2.5,4]);g.strokeText(txt,0,0,w)
    }
   },(1-u)*-.04,u)
  }
 })
}
function peg(x,y,a){at(x,y,()=>{box(-7,-33,15,77,'#976137',4,3);box(-10,-34,16,75,'#efbd76',3,3);line(-7,-27,-6,22,'#ffdda1',2);dot(1,3,6,ink,2);dot(1,3,3,'#d0ba8e')},a)}
function laundry(){
 if(t>5.66&&t<17.06||t>=22.1)return;
 let gust=sin(4.16*t+.32)*.63+.37*sin(2.4*t);
 let k=mix(1.63,.816,s(.87,2.94)),px=mix(949,383,s(.85,2.92)),py=mix(546,614,s(.83,2.92));
 let turn=mix(-.058,.038,s(.18,3.2));
 let retreat=s(4.35,5.69)-s(17.05,18.75);px-=1190*retreat;py+=432*retreat;
 at(px,py,()=>{g.translate(-440,-340);
 box(948,-104,34,1311,'#986338',6,4);box(948,-102,10,1300,'#e5b679',2);box(940,-112,48,20,'#855136',3);
 stroke('M-1400 -230 Q-150 -15 20 0 Q410 12 965 -4','#775334',8);stroke('M-1400 -233 Q-150 -18 20 -3 Q410 9 965 -7','#eadaac',4);
 g.transform(1,0,.052*gust,1,0,0);
 for(let i=0;i<880;i+=4){
 let f=i/880,h=680+18*sin(8*f+4*t)+9*sin(15*f-3*t)+11*gust*f;
 g.drawImage(quilt,i*2,0,8,1360,i,0,4.55,h);
 let a=.075*sin(f*18+t*3)+.04*sin(f*11-2*t);
 box(i,0,4,h,a<0?'rgba(25,18,27,'+(-a)+')':'rgba(255,242,203,'+a+')')
 }
 if(t<3)label();peg(47,0,.14);peg(832,0,-.12)
 },turn,k)
}
// Appliqué lettering: the inside of each paper letter is cut from three
// printed fabric shapes, with a dark backing and a narrow cream cut edge.
const fabricColors=['#b7402c','#185061','#d79222','#237975','#c95233','#253f56','#29796c','#a43129','#18576a'];
const letterCache=new Map();
function applique(letter,i,quilted){
 let key=[letter,i,quilted].join('/');
 if(letterCache.has(key))return letterCache.get(key);
 let tile=layer(192,192,()=>{
  g.font='142px Sign';g.textAlign='center';g.textBaseline='alphabetic';
  const m=g.measureText(letter),sy=103/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent);
  const width=letter==='W'?105:letter==='I'?37:letter==='?'?61:79;
  const sx=width/(m.actualBoundingBoxLeft+m.actualBoundingBoxRight);
  const color=quilted?fabricColors[i%9]:ink;
  function glyph(dx,dy,outline,fill){
   group(96+dx,87+dy,0,sx,sy,()=>{
    let x=(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,y=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;
    g.lineJoin='round';
    if(outline){g.strokeStyle=fill;g.lineWidth=outline;g.strokeText(letter,x,y)}
    g.fillStyle=fill;g.fillText(letter,x,y)
   })
  }
  glyph(0,0,0,color);
  g.globalCompositeOperation='source-atop';
  if(quilted){
   at(96,86,()=>{
    poly([-88,-61,86,18,86,90,-88,90],['#df663e','#307f7a','#b85130','#163e54','#a53732','#317e81','#165367','#dc762e','#2d8b82'][i%9]);
    poly([-80,70,80,-37,80,80,-80,80],['#92332c','#173a50','#f4b53a','#2a8d7f','#da6a30','#1e5066','#44928c','#a82e32','#1b4760'][i%9]);
    line(-80,70,80,-37,'#fff1c5bb',2.1,[4,4]);
    if(i%3===0)for(let x=-56;x<57;x+=12)for(let y=-58;y<0;y+=12)dot(x,y,1.75,'#ffedb8a8');
    if(i%3===1)for(let y=-130;y<35;y+=10)line(-60,y,60,y+55,'#fff3cf55',2);
    if(i%3===2)for(let x=-60;x<62;x+=23)for(let y=-55;y<0;y+=23)poly([x,y-5,x+3,y,x,y+5,x-3,y],'#fff1cfa8');
   },0,1)
  }else{
   box(0,110,192,60,'#0b2a3e');line(1,108,190,108,'#bcdcd68c',2,[5,5])
  }
  g.globalCompositeOperation='destination-over';
  glyph(0,0,13,'#fff3d6');glyph(1,3,16,'#cca477');glyph(2,6,17,'#163749');glyph(3,9,16,'#163749');glyph(5,14,18,'#11304338')
 },1.7);
 letterCache.set(key,tile);return tile
}
function springLetter(v){v=clamp(v);return 1+(v-1)**3*2.49+(v-1)**2*1.49}
function sewnHeading(){
 let units=[],pos=0;
 for(let j of [4,5,6]){
  const word=client.words[j].toUpperCase();
  for(let k=0;k<word.length;k++){
   let ch=word[k],w=(ch==='W'?120:ch==='?'?76:ch==='I'?52:94);
   units.push({ch,x:pos+w/2,k,j});pos+=w
  }
  if(j<6)pos+=38
 }
 const width=1270,ratio=width/pos;
 for(let {ch,x,k,j} of units){
  let start=client.wordStarts[j]-.04+k*(j===5?.028:.021),u=(t-start)/.202;
  if(u<=0)continue;
  let v=springLetter(u),dx=(x-pos/2)*ratio;
  let exit=s(4.46+.00014*(dx+675),4.79+.00014*(dx+675));
  if(exit===1)continue;
  let a=dx/675;
  let angle=.091*a+(j===5?.043*sin(k*4.12):0);
  let h=(j===5?.89:.79)*(1-exit);
  at(973+dx,84+30*a*a+3*sin(k*4.12)-116*(1-v)-108*exit,()=>{
   g.globalAlpha=clamp(u*4)*(1-exit);
   g.drawImage(applique(ch,k,j===5),-96,-87,192,192)
  },angle+(1-v)*.23,h*max(.02,v))
 }
}
// Original slanted brush lettering. Loose connecting strokes, broad downstrokes
// and the long final swash are separate cut layers.
const scriptWords=[
 {x:0,width:199,lines:[
  ['M-12 30 C-6 9 14 1 31 3 L79 85 Q81 19 100 4 Q110 -3 114 9',10],
  ['M29 6 L15 69 Q8 94 -9 90 Q-24 88 -16 73',10],
  ['M30 6 Q55 49 76 85',17],
  ['M129 36 C97 25 81 88 110 87 C134 86 144 35 124 36 C112 37 120 58 146 49',13],
  ['M173 11 L153 68 C146 95 174 91 187 68',14],['M142 40 L196 34',7]]},
 {x:232,width:112,lines:[
  ['M-10 69 Q11 53 26 31 C8 59 58 66 25 85 Q7 94 0 76',10],
  ['M22 39 C16 52 44 63 29 80',15],
  ['M34 80 Q45 80 60 62',6],
  ['M95 36 C65 25 46 87 76 87 C101 86 110 35 90 36 C77 37 86 61 114 49',13]]},
 {x:398,width:298,lines:[
  ['M-13 56 Q9 22 11 40 L-1 84 Q40 11 40 43 L28 83 Q77 8 70 48 L63 70 Q60 99 89 71',10],
  ['M10 40 L-2 84 M40 43 L28 83 M70 46 L63 71',15],
  ['M103 37 L92 69 C82 106 121 78 136 37 L126 68 C118 95 143 90 157 69',13],
  ['M192 49 C204 18 157 37 157 70 C157 99 197 89 215 55',13],
  ['M215 55 C264 12 239 -9 225 14 L201 83 Q251 6 245 52 L240 72 Q238 99 267 67',10],
  ['M225 14 L202 83 M245 48 L239 74',15],['M284 79 L285 78',18]]}
];
function retort(){
 let out=s(4.48,4.79);if(t<3.34||out>=1)return;
 at(1057,211-12*out,()=>{
  g.transform(1,0,-.10,1,-340,-44);
  const poses=scriptWords.map((obj,i)=>{
   let v=springLetter((t-client.wordStarts[i+7]+.04)/.188);
   return {obj,v}
  });
  g.lineCap='round';g.lineJoin='round';
  for(let [dx,dy,w,c] of [[4,10,17,'#16354456'],[2,6,15,ink],[0,1,13,ivory],[0,2,1,'#8c2b22'],[0,0,0,'#bf3928']]){
   for(let {obj:{x,width,lines},v} of poses){
    if(!v)continue;
    at(x+width/2+dx,dy+42+(1-v)*13,()=>{
     g.translate(-width/2,-42);
     for(let [d,n] of lines)stroke(d,c,n+w)
    },(1-v)*-.15,v)
   }
  }
  let sweep=s(4.04,4.32);
  if(sweep){
   g.save();g.beginPath();g.rect(-25,91,735*sweep,49);g.clip();
   path('M6 119Q287 79 673 107Q692 110 671 118Q345 94 6 119Z','#933e2e',3);
   path('M6 117Q287 77 673 105Q692 108 671 116Q345 92 6 117Z','#e65632',1);g.restore()
  }
 },-.011,1.035*(1-out))
}
function heading(){
 if(t<1.96||t>5)return;
 sewnHeading();retort()
}
// Staggered tabs share the same underlying work grid as the crew.
const patches=['001112233300','001112233300','455220011144','455220011144','113344522001','113344522001','442200335511'];
const tabColors=['#9c4b3c','#c48448','#526e75','#477e77','#824139','#b2986a','#26485d','#284e65','#34566b','#365870'];
function makeTab(col,id){
 box(2,2,110,80,'#132b34');
 poly([1,0,109,1,110,76,107,79,4,80,0,77],col,2);
 box(1,0,108,28,shade(0,0,0,29,'#12141d69','#1f303000'));line(2,78,107,77,'#ffdf9770',1.5);
 for(let i=0;i<238;i++){let x=rand()*106+2,y=rand()*74+2;box(x,y,rand()*3+1,rand()*1.8+.5,i%2?'#fff2cd3b':'#12182140')}
 if(id<6){for(let i=0;i<5;i++)line(5+rand()*88,14,10+rand()*86,14,'#302a2325',1);
 path('M12 80L17 64 22 63 27 48 25 65 19 68 17 80Z','#281b2338')}
 texture(110,80,.43)
}
function decking(){
 box(0,0,1320,504,'#996333');
 for(let j=0;j<10;j++)for(let i=-1;i<4;i++){
 let x=i*435+(j%2)*217,y=j*51;box(x,y,433,49,['#cf9359','#e4ad71','#df9d61'][(i+j+1)%3],1);
 for(let k=0;k<18;k++){let X=x+rand()*390,Y=y+rand()*49;line(X,Y,X+rand()*46,Y,'#793d283f',1.3)}
 for(let a of [7,428])for(let b of [7,42])dot(x+a,y+b,2.4,'#775438')
 }texture(1320,504,.57)
}
// Make each of the old tabs once. All runoff follows roof-space coordinates,
// but it stays clipped to its own tab when that piece leaves the roof.
const oldStock=new Map();
const oldColors=['#a5543d','#ba8047','#586a70','#487970','#874837','#a99672'];
function wornTab(row,col,id,x,y){
 const key=row*13+col;
 if(oldStock.has(key))return oldStock.get(key);
 const saved=seed;
 seed=59131+key*40133;
 let pitch=(rand()-.5)*.102,slip=rand()*4.5-1.4;
 let c=layer(116,91,()=>{
  g.translate(2,0);
  const left=rand()<.25?9+rand()*19:1+rand()*4;
  const right=rand()<.33?9+rand()*21:rand()*6;
  const chip=rand()<.42?rand()*23+6:2;
  const nick=24+rand()*57;
  const bottom=new Path2D();
  bottom.moveTo(110,0);bottom.lineTo(109,78-right);
  bottom.lineTo(110-right*.42,77-right*.61);bottom.lineTo(108-right,78);
  for(let xx=104-right;xx>left;xx-=3+rand()*4){
   const missing=chip*max(0,1-abs(xx-nick)/(chip*.53+1));
   bottom.lineTo(xx,78+sin(xx*.13+key)*1.4-rand()*2.7-missing)
  }
  bottom.lineTo(left,77);bottom.lineTo(left*.54,74-left*.2);
  bottom.lineTo(1,77-left);bottom.lineTo(0,0);bottom.closePath();
  // A black asphalt core and a torn, chalky paper edge underneath the surface.
  box(0,4,110,79,'#1d2020');
  g.save();g.translate(0,2);paint(bottom,'#9b7958');g.restore();
  paint(bottom,oldColors[id]);g.save();g.clip(bottom);
  box(0,0,110,80,shade(0,2,0,79,'#100e0fd6','#231b1975','#2019140c','#ebc39420','#372e2585'));
  box(0,0,110,81,shade(0,0,110,0,'#22191575','#29221d00','#fff7cf0c','#1c161560'));
  // Discolored areas and sparse, exposed granules on the flecked stock.
  box(0,0,110,80,rand()<.42?'#251c1a22':'#edbd8c13');
  for(let n=0;n<40;n++){
   let u=rand()*110,v=rand()*77;
   oval(u,v,2+rand()*17,1+rand()*7,n%4?'#281e1915':'#ffe0ad1c',0,rand()*.42-.21)
  }
  // Rivulets run through multiple courses, heavier on the chimney side.
  for(let [cx,top,len,w] of [[302,56,300,45],[498,5,275,36],[586,194,331,23],[791,50,330,55],[870,241,278,20],[1052,-16,393,31],[1113,-15,338,69],[1224,109,406,28],[210,306,215,31]]){
   if(x>cx+w*1.6||x+110<cx-w*1.6||y>top+len||y+81<top)continue;
   for(let n=0;n<19;n++){
    let offset=sin(cx+n*77.3)*w*(.23+.8*n/19),u=cx+offset-x;
    let depth=len*(.79+.2*cos(n*17.4))*(1-.44*abs(offset)/w);
    let v=top-y+9*sin(n*31),q=1.5+w*(.055+.16*(1-n/19));
    let color=shade(0,v,0,v+depth,'#15161514','#15171034','#15151328','#24231800');
    poly([u-q,v,u+q,v,u+q+4,v+depth*.37,u+6,v+depth,u-q+2,v+depth*.45],color);
   }
  }
  for(let n=0;n<180;n++){
   let u=rand()*110,v=rand()*82;
   box(u,v,.8+rand()*2.9,.7+rand()*1.9,n%4?'#161a1a57':'#ffe3bc66')
  }
  // Worn pale margins and hairline branches growing out of a larger split.
  g.strokeStyle='#d1b08296';g.lineWidth=2.3;g.stroke(bottom);
  if(rand()<.53){
   let u=20+rand()*65,dir=rand()>.5?1:-1;
   at(u,79,()=>{
    g.scale(dir,.68+rand()*.68);
    path('M-6 3L-1 -14L-4 -24L4 -30L2 -39L16 -52L7 -38L9 -29L1 -22L5 -15L1 3Z','#a6855e');
    path('M-4 5L1 -14L-3 -24L6 -30L3 -39L16 -52L6 -38L9 -29L1 -22L5 -15L2 4Z','#201e1b');
    path('M0 -21L-14 -32L-17 -31L-25 -43L-16 -34L-11 -34L1 -25Z','#211c19')
   })
  }
  if(key%11===7||key===56||key===37){
   // Dark, cracked roofing cement, with a worn fixing under it.
   let u=rand()*52+21;
   at(u,26,()=>{
    poly([-12,-8,9,-11,14,-2,9,3,12,13,5,21,4,30,1,16,-4,13,-11,4], '#242321dd');
    dot(0,0,6,'#7b4631',2);dot(-.7,-.6,4.1,'#a5825d');line(-3,1,2,-2,'#42352a',1.5)
   })
  }
  if(key%7===1||key%13===10||[17,18,24,36,44,46,47,61,68,76,79,80,83].includes(key)){
   let u=rand()*68+19,v=rand()<.7?15:67;
   for(let k=0;k<23;k++){
    let d=rand()*64-32,h=1-abs(d)/43,r=2+h*rand()*9;
    let X=u+d,Y=v+(rand()-.5)*h*19;
    oval(X,Y+3,r*1.3,r*.84,'#181c16a8');
    oval(X,Y,r*1.17,r*.81,['#545832','#666737','#4c5133','#747339'][k%4],0,rand()*.4);
    oval(X-1,Y-r*.45,r*.8,r*.31,'#9d9b55aa');
    dot(X-1,Y-r*.52,1.1,'#b8af6d')
   }
  }
  if(right>12){
   poly([83,78,108,77-right,109,81], '#382820');
   poly([78,80,105,74-right,96,70-right*.46], '#c99b69',2)
  }
  g.restore();
 },2.5);
 seed=saved;
 const item={c,pitch,slip};oldStock.set(key,item);return item
}
function tab(x,y,j,i,fresh=false){
 let lane=min(2,floor((x+54)/440)),col=(x+55-lane*440)/110;
 let id=fresh?6+(j*13+i*19+floor(i/3))%4:+patches[j][min(11,i)];
 let dist=abs(col-1.95),time=fresh?11.69+(6-j)*.739+lane*.157+dist*.081:5.27+j*.44+lane*.095+dist*.069;
 if(fresh&&t<time-.26||!fresh&&t>time+.93)return;
 let u=fresh?1-s(time-.26,time):s(time,time+.32),fly=fresh?0:s(time+.185,time+.93);
 let gust=pulse(2.53,3.19,4.32,4.88),fault=[[1,4],[3,6],[5,8],[2,10],[4,3],[5,5],[1,9],[3,9],[2,5]].some(([a,b])=>a===j&&b===i);
 let lift=fault&&!fresh?(.64+gust*(.61+.42*sin(t*7+i*3))):0;
 let worn=fresh?null:wornTab(j,i,id,x,y);
 let h=1-.21*lift-u*.13;
 if(lift&&u===0)poly([x,y+19,x+110,y+19,x+110,y+81,x+3,y+80],shade(x,y,x,y+72,'#0b2430','#191c22','#3e3533'));
 let X=x+55+u*(col-2)*16+fly*(lane-1)*70,Y=y-u*(fresh?42:22)+fly*1010;
 if(fly)Y+=fly*730;
 at(X,Y,()=>{
 if(u){g.save();g.globalAlpha=.14*u*(1-fly);box(-49,14+u*65,111,77,'#110d0c');g.restore()}
 g.scale(1,h);
 if(fresh)g.drawImage(roofParts.tabs[id],-55,0,111,81);
 else g.drawImage(worn.c,-57,worn.slip,116,91);
 if(lift&&u===0){
 let v=22*lift;
 group(0,0,0,(i+j)%3?1:-1,1,()=>{
  path('M-51 78 Q-9 76 51 '+(76-v)+' L43 '+(77-v*.39)+' L31 76 L21 74 L13 78Z',shade(8,78-v,8,79,'#dfc18e','#a67f58','#493827'),3);
  stroke('M-50 78 Q-9 76 51 '+(76-v),'#efcca0',1.75)
 })
 }
 },(fresh?-.17*u:worn.pitch+.31*u*(col-2)+fly*1.53)-lift*.07)
}
function shingles(fresh,falling){
 for(let j=6;j>=0;j--)for(let i=0;i<12+(j%2);i++){
 let x=i*110-(j%2)*55;
 let start=5.27+j*.44+min(2,floor((x+54)/440))*.095+abs((x+55)%440/110-1.95)*.069;
 if(!fresh&&((t>start)!==falling))continue;
 tab(x,j*72-4,j,i,fresh)
 }
}
// Crew coordinates are tied to the courses. The forward glove pivots about a fixed shoulder.
function limb(x,y,X,Y,w,col){line(x+3,y+5,X+3,Y+5,'#251b2544',w+1);line(x,y,X,Y,col,w);line(x-1,y-3,X-1,Y-3,'#ffffff1c',w*.48)}
function workGlove(x,y,angle){
 at(x,y,()=>{
  box(-20,-10,11,20,'#995022',2,2);
  box(-17,-11,6,22,'#f8cd76',1,2);
  box(-10,-12,21,24,'#ce7426',2,6);
  for(let f=0;f<4;f++)box(-7,-12+f*5.9,21-f,5.4,f%2?'#ed982f':'#f9b442',1.3,2.4);
  line(-12,-8,-12,8,'#a86c39',1,[1,2]);line(-6,9,4,9,'#ffd680',1.2);at(-4,-7,()=>box(-5,-4,17,8,'#ffcb62',1.6,4),-.44)
 },angle)
}
function hatTrim(){
 path('M-30 -20Q-24 -40 -10 -40L-13 -35Q-22 -32 -25 -20Z','#ffe39d');
 box(-34,-18,65,3,'#b96323',1.2,1);box(-7,-45,4,27,'#ffea9a',1,2);
 for(let i=0;i<3;i++)box(-28+i*5,-25,2.4,4,'#b2632c',0,1);
 box(10,-33,13,10,cream,1,2);poly([11,-28,16,-32,22,-28,22,-25,16,-29,11,-25],jade)
}
function worker(x,y,lane,phase,action,life){
 let shirt=[red,'#237977','#b84227'][lane],skin=['#cd8556','#a25a3c','#e5a269'][lane],hat=lane===1?gold:'#f8bd44';
 let bob=sin(phase*TAU)*4,hit=action==='nail'?pow(max(0,cos(phase*TAU)),5):0;
 let head=action==='strip'?8*sin(phase*TAU):hit*8;

 if(life<=0)return;
 if(y>66){let anchor=lane*440+113;line(anchor,0,x-117,y-67,'#664c33',6);line(anchor-1,0,x-118,y-67,cream,3);box(anchor-9,-7,19,13,slate,3,3)}
 at(x,y,()=>{
 oval(-90,4,112,16,'#15212d44'); // boots, bent legs
 at(-157,-10,()=>{box(-23,-39,30,47,'#603c2e',4,7);box(-31,-40,10,50,'#302929',3,4);box(-21,-12,40,23,'#69402d',4,6)},.18);
 line(-185,-49,-179,-5,'#251e1b',5);for(let k=0;k<4;k++)line(-165,-32+5*k,-156,-33+5*k,'#f4c483',1.9);
 limb(-93,-69,-43,-34,34,ink);limb(-43,-34,-80,-7,29,slate);
 limb(-122,-68,-95,-14,37,'#234861');limb(-98,-12,-156,-15,32,'#244961');
 box(-119,-27,37,28,'#163246',4,8);line(-143,-29,-143,-5,'#ba7543',5);
 line(-139,-23,-124,-23,'#eab260',1,[2,3]);line(-137,-6,-124,-6,'#eab260',1,[2,3]);
 box(-114,-22,28,18,'#355369',1,4);
 for(let k=0;k<3;k++)line(-109,-19+k*5,-92,-19+k*5,ink,1.7);
 let dy=bob+head;
 at(-104,-74,()=>{
 limb(22,-41,57,-17,21,shirt);limb(57,-17,62,25,17,skin);workGlove(62,31,1.46);
 path('M-34 7L-32 -53Q-21 -84 17 -70Q39 -63 39 -19L27 10Z',shirt,6);
 poly([-31,-48,-15,-68,21,4,0,9],gold,3);box(-34,-5,68,14,'#493431',4,4);
 box(-39,-7,35,37,'#925031',4,4);box(-41,-8,38,13,'#c38040',3,3);dot(-22,0,3,cream);box(-42,-37,8,29,'#e6d4ad',3);
 line(-21,-55,-4,-18,'#ffefc2',4);line(-35,9,-8,9,'#f6c47c',1.15,[2,2]);box(-19,-5,9,6,'#ffc47f',1,1);
 at(15,-80+dy*.47,()=>{
 box(-9,8,21,28,skin,1,4);oval(0,1,30,32,skin,4);oval(-13,-1,25,27,'#452d27',1);
 box(-4,-9,31,36,skin,1,8);dot(-6,4,9,skin);dot(28,9,6,skin);
 path('M0 13L16 20L31 16 Q30 36 14 34Q-3 30 0 13Z','#543327',2);
 line(-2,-3,30,-3,ink,5);box(12,-5,19,12,'#213649',2,4);line(17,-3,23,-3,'#83bdc0',2);
 path('M-37 -10Q-36 -44 -4 -44Q28 -44 34 -11Z',hat,4);box(-39,-15,86,10,'#f7b540',3,5);
 path('M-26 -19Q-22 -38 -8 -39L-16 -19Z','#ffe296');box(-8,-46,9,32,'#ffdb71',2,4)
 hatTrim();line(16,-3,20,-3,'#d8f7f7',1.6);line(24,-3,21,1,'#88bed1',2);
 oval(-10,5,4.6,6.3,'#80422e',1.5);dot(-9,4,3,'#efa853');
 },.21+.07*hit)
 },.12+dy*.001);
 let ax=-45,ay=-48+(action==='strip'?11*sin(phase*TAU):0);
 if(action==='nail'){
 let a=-(1-hit)*1.31;
 let delta=phase-Math.round(phase);
 if(phase>-.31&&phase<6.22&&abs(delta)<.22){
  let h=10*(1-s(-.105,.002,delta));
  line(0,1,0,1-h,'#537384',3);line(-.5,1,-.5,1-h,'#e8d6b9',1);oval(0,1-h,5,1.8,cream,1.4)
 }
 ax=-42+42*cos(a)-42*sin(a);ay=-42+42*sin(a)+42*cos(a);
 let gx=-42+12*cos(a)-12*sin(a),gy=-42+12*sin(a)+12*cos(a);
 limb(-95,-115,-75,-72+dy,26,shirt);limb(-75,-72+dy,gx,gy,19,skin);
 at(-42,-42,()=>{line(-12,-12,39,39,'#824429',10);line(-12,-15,39,36,'#da9a4c',5);line(28,26,42,39,'#f2c47c',2);
 at(36,35,()=>{path('M-31 9Q-28 -9 -8 -9H5L9 -6V6L1 8H-11Q-21 6 -31 12Z',ink,2.5);path('M-29 7Q-26 -7 -8 -7H5V-2H-12Q-21 -2 -29 7Z','#7396a8');box(6,-10,7,20,'#b6ced1',2,1.5);box(11,-9,2,18,'#456274');box(-7,-7,4,13,'#486578',1,1);line(-3,-6,3,-6,'#bed7d9',1);dot(-5,1,1.2,'#bfcdbf');line(7,-7,7,7,'#f2eee2',1.4)},.79)
 },a);workGlove(gx,gy,-.44+a*.46)
 }else{
 limb(-99,-119,-78,-70+dy,27,shirt);limb(-78,-70+dy,ax,ay,19,skin);
 if(action==='move'){
   line(-44,-49,25,-40,'#805131',9);line(-44,-52,25,-43,'#d99751',3);
   box(10,-57,22,35,ink,4,4);box(14,-56,9,34,'#9bb0b0',1,4);dot(21,-41,3,slate)
  }
 if(action==='strip'){line(-62,ay-18,3,0,'#9e592b',11);line(-62,ay-20,4,-3,'#edb260',5);poly([-15,-13,5,-10,23,5,-9,8],ink,3);line(-7,6,21,4,'#c8dfdf',2);dot(-4,-6,2.7,'#96b8c4')}
 workGlove(ax,ay,-.44)
 }
 },0,.94)
}
function crew(behind=false){
 if(t<4.53||t>18.3)return;
 for(let i=0;i<3;i++){
 let start=4.49+.095*i,life=s(start,start+.76)-s(16.95+.15*i,17.9+.15*i);
 if(!life)continue;
 let strip=(t-5.27-i*.095)/.44,nail=(t-11.79-i*.157)/.739;
 let nx=232+440*i;
 let steps=u=>floor(u)+s(.12,.87,u-floor(u));
 let X=nx+12*sin(PI*steps(strip)),Y=32+72*min(6,max(0,steps(strip)));
 if(strip<0){Y=mix(-54,32,s(start,5.27+i*.095));X=nx}
 if(t>8.16){
 let retreat=s(8.16+i*.09,i===0?8.87:9.24);
 X=mix(nx,i===1?180:nx,retreat);Y=mix(464,i===1?58:-62,retreat)
 }
 if(i===1&&t>=9.24){X=max(180,1380*s(8.56,11.33)-48);Y=58}
 if(t>=(i===2?10.93:10.27+i*.15)){
 let come=s(i===2?10.93:10.27+.15*i,11.61+.15*i);
 let n=steps(min(6,max(0,nail)));
 X=mix(X,nx+15*sin(n*PI),come);Y=mix(Y,455-72*min(6,n),come);
 Y=mix(Y,-56,s(16.85+i*.15,17.78+i*.15))
 }
 let action=t<8.38?'strip':t>11.53+i*.15?'nail':'move';
 if(behind!==(Y<0))continue;
 if(Y<0)Y*= -4;
 worker(X,Y,i,action==='strip'?strip:nail,action,life)
 }
}
function roof(){
 box(0,0,1320,508,'#233e49',15);if(t<17.85){
 g.drawImage(roofParts.deck,0,0,1320,504);
 if(t>8.56){
 let x=1380*s(8.56,11.33)-25;
 g.save();g.beginPath();g.rect(0,0,max(0,x),504);g.clip();g.drawImage(roofParts.felt,0,0);g.restore();
 if(x<1348){box(x-8,0,36,504,'#10212b4d');box(x-28,-7,55,520,shade(x-28,0,x+27,0,'#535765','#e6e5d8','#959b9a','#535867'),7,8);
 oval(x,510,27,12,'#353a3f',3);oval(x,511,17,8,'#a5906e');oval(x,511,11,6,'#392d2b');line(x+22*sin(x*.04),0,x+22*sin(x*.04),499,'#ffffff54',3)}
 }
 }
 g.save();g.beginPath();g.rect(0,-10,1320,520);g.clip();
 if(t<9.55)shingles(false,false);
 if(t>11.28)shingles(true,false);g.restore();
 let cap=1-s(4.79,5.5)+s(16.45,17.28);
 if(cap){
  let w=1324*cap;box(-2,-12,w,21,t<8?'#382d27':ink,6,4);
  for(let x=2;x<w-28;x+=86){
   if(t>=8)box(x,-11,min(w-x,83),15,slate,2,2);
   else at(x,-11+1.6*sin(x),()=>{
    box(0,0,min(w-x,82),14,['#673e32','#774d36','#564030','#784337'][floor(x/86)%4],2,2);
    if(x+78<w){line(3,2,48,2,'#b68f6d',1.4);poly([56,0,67,8,61,7,55,15,57,7,51,4],'#29201e')}
   },sin(x*3)*.033)
  }
 }
 if(t>=5.21&&t<9.6){g.save();g.beginPath();g.rect(0,-24,1320,2550);g.clip();shingles(false,true);g.restore()}
}
// Track in roof coordinates. A monotone Hermite spline carries velocity
// through a series of marked positions without overshooting at reversals.
// time, target x/y, magnification, roll, slope depth, lateral shear
const route=[
 [4.32,420,281.48148,1,0,.81,0],
 [5.32,594, 16,1.76,-.049,.91,-.04],
 [6.54,603,149,3.86,-.119,.98,-.10],
 [7.62,625,314,4.12,.014,1.03,.085],
 [8.13,578,376,3.03,.067,1.00,.12],
 [8.98,311,169,1.88,.04,.87,.045],
 [9.38,278, 12,2.27,-.012,.91,-.025],
 [9.93,581,-10,3.07,-.055,.96,-.095],
 [10.52,991,12,2.88,-.083,.975,-.123],
 [11.36,969,279,1.86,-.018,1.01,-.066],
 [12.15,1051,365,2.76,.055,1.035,.018],
 [12.85,1025,303,3.16,.093,1.01,.103],
 [13.81,676,203,3.59,.052,.967,.064],
 [14.45,626,132,4.16,-.035,.964,.004],
 [15.52,650, 68,8.36,-.112,.988,-.069],
 [16.02,655, 21,6.74,-.06,1.01,-.044],
 [17.30,650, 64,1.54,.026,.89,.018],
 [18.81,420,281.48148,1,0,.81,0]
];
function camera(){
 let b=route.findIndex(r=>r[0]>t);
 if(b<=0)return null;
 const a=b-1,dt=route[b][0]-route[a][0],u=(t-route[a][0])/dt;
 const slope=(i,k)=>(route[i+1][k]-route[i][k])/(route[i+1][0]-route[i][0]);
 function tangent(i,k){
  if(i===0||i===route.length-1)return 0;
  const l=slope(i-1,k),r=slope(i,k);
  return l*r<=0?0:2*l*r/(l+r)
 }
 return [1,2,3,4,5,6].map(k=>{
  let A=route[a][k],B=route[b][k];
  return mix(A,B,smooth(u))+dt*u*(1-u)*((1-u)*tangent(a,k)-u*tangent(b,k))
 })
}
function yard(){
 const pull=s(19.66,20.98),pan=s(20.22,22.1);
 const rig=camera(),intro=1-s(.8,2.99);
 const [rx,ry,z,lean,pitch,skew]=rig||[420-180*intro,(228-65*intro)/.81,1+.29*intro,0,.81,0];
 // Distant layers drift less than the roof, so the skyline moves behind the crew.
 const far=1+.035*(z-1);
 at(960,540,()=>{g.translate(-960-112*pan-(rx-420)*.115,-540-(ry-281.48148)*.12);landscape()},lean*.18,far);
 at(960-574*pan,540-232*pull,()=>{
 g.transform(1,0,skew,1,0,0);
 g.translate(-540-rx,-312-ry*pitch);
 at(540,312,()=>{
 g.drawImage(facade,-30,504*pitch-504,1380,1070);at(1100,0,chimney);
 // Bodies climb from behind the ridge and are occluded by the near slope.
 if(t>4.48&&t<18.26){g.save();g.beginPath();g.rect(-600,-430,2510,430);g.clip();g.scale(1,pitch);crew(true);g.restore()}
 group(0,0,0,1,pitch,()=>{
 roof();
 if(t>4.48&&t<18.26){g.save();g.beginPath();g.rect(-600,-430,2510,1130);g.clip();crew();g.restore()}
 });
 });
 if(pull){box(0,1320,3630,200,'#6c8f49')}
 for(let i=0;i<(pull?34:21);i++){
  let x=22+i*103,y=1030+66*cos(i*17)+190*pull;
  bloom(x,y,1.5+.42*sin(i*9),.22*sin(t*4+i*.3))
 }
 },lean,z*(1-.27*pull));
 group(960-906*pan,540-211*pull,0,1-.16*pull,1-.16*pull,()=>{
  g.translate(-960,-540);laundry();heading()
 })
}
// Layered paper truck. Keep the sign, wheels and glass in separate planes.
const steel='#8fa5a4',brass='#eca23d',darkTeal='#185762',bright='#62ada5',rubber='#182732';
function chrome(x,y,w,h,r=3){
 box(x,y,w,h,shade(x,y,x,y+h,'#e1e4d5','#98b1b2','#526b7b','#9badac'),3,r);
 line(x+r,y+1.5,x+w-r,y+1.5,'#fff7dc',2)
}
function rivet(x,y,r=3){dot(x,y,r+1,'#0e3545',1);dot(x-.5,y-.6,r,'#91afb1');line(x-r*.5,y-1,x+r*.5,y-1,ivory,1.25)}
function lens(x,y,w,h,col){
 box(x-3,y-3,w+6,h+6,'#192e38',3,5);box(x,y,w,h,col,2,4);
 box(x+2,y+1,w-4,h*.42,'#ffedc391',0,3);
 for(let X=x+5;X<x+w-2;X+=5)line(X,y+3,X,y+h-2,'#fffbd96b',1.6)
}
function wheel(x,y,spin){
 at(x,y,()=>{
 dot(0,0,117,'#102431',5);dot(0,0,110,'#242e38',3);
 for(let j=0;j<40;j++)at(0,0,()=>{line(-3,-115,2,-107,'#3d4850',3.6);line(1,-114,4,-109,'#13202c',2)},j*TAU/40+spin);
 dot(0,0,99,'#202a33',2);dot(0,0,91,'#0e202b');dot(0,0,87,'#303c45');
 dot(0,0,79,'#152130');dot(0,0,74,cream,3);dot(0,0,68,shade(-15,-68,20,68,'#f5edcf','#647c83','#d7e3d8'),3);
 dot(0,0,61,'#627782');dot(0,0,56,'#93a7a7',2);
 at(0,0,()=>{
 for(let j=0;j<8;j++)at(0,0,()=>{
  oval(0,-47,10,6,cream,1);oval(0,-48,9.5,6,ink);
  rivet(0,-31,3.7)
 },j*PI/4);
 },spin);
 dot(0,0,25,darkTeal,2);dot(0,0,21,brass,2);dot(0,0,16,shade(0,-16,0,16,'#ffe398','#d07c2f','#a94625'),1);
 stroke('M-12 -5Q-7 -15 5 -12',cream,3);
 stroke('M-93 -28Q-77 -79 -28 -93','#596169',2)
 })
}
function rack(){
 for(let x of [167,590,968]){
  box(x-10,35,35,60,ink,6,3);box(x-3,46,9,45,steel,2);
  box(x-29,80,72,13,darkTeal,4,3);rivet(x-18,87);rivet(x+32,87)
 }
 box(50,63,1145,11,'#123645',4,2);line(55,63,1190,63,steel,3);
 // Telescoping rails, end shoes, locks and rope
 for(let [left,right,y] of [[135,1374,-32],[52,1253,2]]){
  for(let x=left+27;x<right-5;x+=66){
   box(x,y+4,17,48,ink,3,2);box(x+1,y+7,12,46,steel,1,1);box(x+2,y+9,4,43,'#e5dacf')
  }
  for(let h of [y,y+41]){
   box(left,h,right-left,16,'#994521',4,3);box(left,h+1,right-left,10,'#dd6c35',2,3);
   line(left+5,h+1,right-6,h+1,'#ffb76a',2.8);
   for(let X=left+34;X<right;X+=66)dot(X,h+7,2.5,'#853620');
   for(let x of [left-2,right-17]){box(x,h-2,19,20,ink,2,3);rivet(x+9,h+7,2.6)}
  }
 }
 for(let x of [234,785,1105]){
  box(x-7,-38,30,102,'#103340',4,4);box(x-3,-37,18,101,jade,1,3);line(x+1,-33,x+1,59,bright,2);
  chrome(x-9,5,36,25);box(x-3,10,23,13,ink,0,2);box(x,11,17,9,'#efb149',1,1)
 }
 for(let i=0;i<4;i++)stroke('M'+(496+i*6)+' 11 q0 57 49 47 q44 -4 45 -49','#6d4126',6);
 for(let i=0;i<4;i++)stroke('M'+(495+i*6)+' 10 q0 57 49 47 q44 -4 45 -49','#edc692',3);
}
function cabGlass(){
 const glass='M1140 201Q1140 191 1152 191H1327Q1343 191 1350 205L1417 341H1140Z';
 path('M1129 198Q1129 180 1146 180H1330Q1349 180 1359 201L1432 351H1129Z',ink,5);
 path(glass,shade(1190,191,1270,342,'#478198','#a9cfd0','#f5d692'));
 g.save();g.clip(new Path2D(glass));
 path('M1140 343V303L1180 273L1302 308L1356 292L1435 318V346Z','#69938c');
 // Seat, driver in cap, steering column and jacket.
 box(1142,242,42,120,'#223948',5,14);box(1144,245,11,112,'#775742',2,6);
 line(1352,340,1316,306,ink,10);line(1301,278,1332,332,ink,11);line(1300,276,1325,319,steel,3);
 box(1201,257,32,42,'#ad6542',2,5);
 path('M1171 352L1177 308Q1181 279 1203 275L1240 279Q1260 283 1275 346Z',red,4);
 poly([1185,285,1199,278,1239,343,1222,344],gold,2);
 poly([1193,280,1201,270,1246,277,1240,293],'#87362b',2);
 oval(1218,237,36,38,'#df9560',3);
 path('M1184 224Q1171 245 1193 266L1207 265L1210 235 1244 228Z','#512f23');
 oval(1208,244,8,10,'#e09561',2);dot(1210,245,3,'#ac5634');
 poly([1248,232,1262,245,1249,248],'#c57747');
 path('M1216 249Q1231 261 1251 252L1256 262Q1250 280 1224 271Z','#5c3828',2);
 line(1219,233,1251,233,ink,5);box(1233,232,19,11,ink,2,4);line(1236,234,1244,234,steel,2);
 path('M1176 225Q1175 198 1205 198Q1236 194 1247 221Z','#224960',3);
 line(1180,224,1266,222,darkTeal,9);line(1219,220,1266,219,'#e2a03f',4);
 limb(1220,307,1254,327,31,'#aa3928');limb(1255,325,1305,301,18,'#d38856');dot(1305,300,12,'#efab76',3);
 poly([1318,346,1336,314,1417,298,1429,350],ink,4);
 poly([1168,191,1221,191,1147,342,1095,342],'#fff9de2b');
 poly([1336,188,1377,188,1304,345,1263,345],'#fff9de3b');
 poly([1323,188,1329,188,1255,345,1249,345],'#fff9de52');
 line(1151,196,1332,196,'#eeead18f',3);g.restore();
 line(1348,201,1405,335,ink,5);line(1353,202,1410,335,steel,3)
}
function cab(){
 path('M1080 591V150 Q1080 104 1121 104H1312Q1371 104 1394 154L1497 343L1637 354Q1691 358 1691 418V566L1660 589Z',shade(1150,147,1150,575,'#32948b','#207e78','#115361'),11);
 path('M1110 160V143Q1111 111 1141 111H1312Q1354 109 1381 158Z',ivory,4);
 box(1104,152,309,16,ink,4,7);box(1107,151,307,8,'#f9ddac',2,4);
 for(let x of [1154,1238,1322]){box(x-6,99,47,15,darkTeal,3,5);lens(x,96,32,12,'#f39324')}
 path('M1387 175 L1472 337 1443 337 1366 175Z',ink,3);
 poly([1391,186,1465,331,1452,331,1379,186],'#bbd6cf');
 line(1451,336,1420,266,ink,6);line(1421,267,1406,240,'#2f4e5c',4);
 cabGlass();
 path('M1484 350L1636 360Q1670 363 1680 394H1504Z','#3f9891',2);line(1508,359,1649,372,'#96cabb',4);
 box(1108,367,355,13,cream,2,3);box(1108,382,356,9,brass,2,2);
 stroke('M1121 172L1121 566Q1121 579 1135 579H1264L1289 502Q1320 429 1448 427V367',ink,4);
 stroke('M1126 176V561Q1126 574 1136 574H1259','#6da797',2);
 for(let y of [390,535]){box(1113,y,15,35,'#124554',2,3);line(1117,y+3,1117,y+32,steel,3)}
 box(1147,408,72,21,ink,2,8);chrome(1146,407,68,11,4);dot(1162,438,7,ink,2);rivet(1162,438,4);
 box(1134,572,121,6,brass,2,3);box(1097,594,164,25,ink,5,5);chrome(1094,592,169,17,4);
 for(let x=1106;x<1254;x+=14)line(x,595,x+5,602,'#526d72',3);
 // Two-point mirror bracket, side mirror and convex insert
 line(1441,354,1472,227,ink,7);line(1440,357,1488,309,ink,6);line(1439,350,1470,229,steel,2.6);
 box(1456,223,45,92,ink,4,8);chrome(1461,226,37,82,6);box(1466,231,25,48,'#53849a',1,5);line(1470,256,1484,235,'#d4ebdf',4);dot(1478,293,11,ink,2);dot(1477,292,8,'#a1c2c2');
 lens(1483,371,32,14,'#f9ad32');
 box(1514,398,109,64,darkTeal,2,8);
 for(let j=0;j<5;j++){let x=1526+18*j;line(x,410,x-3,449,ink,10);line(x+5,409,x+2,450,'#6dac9f',2)}
 box(1669,411,27,143,'#243d45',4,7);
 for(let j=0;j<9;j++)chrome(1670,415+j*15,26,6,2);
 box(1614,412,52,81,ink,3,12);chrome(1618,415,45,74,8);lens(1625,421,32,39,'#ffcd57');lens(1625,470,32,12,'#dd692c');
 chrome(1573,550,150,56,9);box(1574,574,148,11,ink,2,3);rivet(1606,592,4);rivet(1701,592,4);
}
function truckArt(){
 // Top clearance for the upper ladder rail.
 g.translate(0,52);
 box(58,506,1516,104,ink,9,16);
 box(43,591,1545,47,rubber,5,7);
 for(let x of [118,1278]){box(x,587,29,108,'#23303a',4,4);line(x+6,602,x+6,685,'#58646b',2)}
 rack();cab();
 // Double return on the cream sign panel, small fasteners and marker lights
 box(19,90,1095,490,ink,10,20);box(27,96,1077,478,'#a6aea0',4,17);
 box(35,103,1062,456,'#f1c17a',3,12);box(47,115,1038,432,shade(0,116,0,547,'#fff8e2','#fff0ce'),1,8);
 for(let x=68;x<1086;x+=57){rivet(x,108,2.3);rivet(x,538,2.3)}
 for(let x of [72,460]){
  let w=x===72?46:596;
  for(let y of [483,501,519]){line(x,y,x+w,y,'#dfc496',4);line(x,y+3,x+w,y+3,'#fffae2',3)}
 }
 for(let y=143;y<530;y+=47){rivet(40,y,2.7);rivet(1091,y,2.7)}
 for(let x of [76,525,1018])lens(x,90,44,12,'#e78329');
 for(let y of [154,329]){chrome(11,y,43,23,4);rivet(42,y+11,3);box(12,y-5,14,34,ink,3,3)}
 box(22,549,1083,26,brass,3);box(21,570,1093,18,jade,3);
 for(let x of [59,484,681,878,1035]){box(x,554,51,11,ivory,1,2);box(x,554,24,11,red,1,1)}
 box(2,419,42,119,ink,3,7);lens(9,428,28,42,red);lens(9,477,28,18,ivory);lens(9,502,28,25,gold);
 chrome(2,569,155,43,7);box(7,585,120,9,ink,1,2);rivet(23,600);
 // Underbody utility cabinets, recessed pulls and aluminum tread.
 box(455,586,608,95,ink,5,7);
 for(let i=0;i<3;i++)at(461+199*i,590,()=>{
  chrome(0,0,194,83,5);box(6,6,182,70,'#37616a',2,4);box(9,9,176,64,'#527d7c',1,4);
  for(let k=0;k<3;k++)for(let j=0;j<10;j++){
   let x=18+17*j,y=18+21*k;
   if(!k&&j>=3&&j<7)continue;
   line(x-3,y+4,x+3,y-3,'#28535a',2);line(x-1,y+5,x+5,y-2,'#83a8a0',2)
  }
  box(68,9,57,26,ink,1,4);chrome(74,12,45,11,2);rivet(96,28,3)
 });
 for(let x of [280,1438])at(x,602,()=>{
  path('M-148 12 A148 148 0 0 1 148 12Z',ink,5);
  stroke('M-144 9A144 144 0 0 1 144 9',darkTeal,28);
  stroke('M-145 9A145 145 0 0 1 145 9',jade,19);
  stroke('M-149 5A149 149 0 0 1 149 5','#8bc0af',4);
  stroke('M-133 7A133 133 0 0 1 133 7','#102a38',6);
  for(let j=0;j<=6;j++)rivet(-144*cos(j*PI/6),8-144*sin(j*PI/6),2.6)
 });
}
function brand(){
 if (client.graphics === false || client.graphics?.length === 0) return;
 let ratio=logo.width/logo.height,w=min(199,189*ratio),h=w/ratio;
 g.drawImage(logo,178-w/2,248-h/2,w,h);
 g.drawImage(logo,1211-w*.42/2,493-h*.42/2,w*.42,h*.42);
 type(client.name,674,178,74,ink,'Sign',763);
 line(314,231,1030,231,'#da8a37',5);
 let digits=client.phone,sz=107;
 g.font=sz+'px Sign';let ws=[...digits].map(a=>g.measureText(a).width+2),width=ws.reduce((a,b)=>a+b);
 let n=0;
 group(676,296,0,min(1,766/width),1,()=>{
 let x=-width/2;[...digits].forEach((ch,i)=>{
 let st=/[0-9]/.test(ch)?client.digits[n++]:99;let u=pulse(st-.07,st+.04,st+.16,st+.29);
 at(x+ws[i]/2,-7*u,()=>type(ch,0,0,sz,u>.15?'#c2402a':ink,'Sign'),0,1+.078*u);x+=ws[i]
 })
 });
 box(75,365,983,87,ink,3,10);type(client.website,567,405,64,cream,'Sign',923);
 let [a,b]=client.urlTimes;
 if(t>a&&t<b){let x=10+1140*(t-a)/(b-a);type(client.website,567,405,64,shade(x-97,0,x+97,0,cream,gold,cream),'Sign',923)}
}
// Stay in the yard. The camera eases back enough to see the curb.
// The truck drives in from fully off screen and brakes on its marks.
function arrival(){
 let p=s(19.66,20.98);
 if(!p)return;
 at(0,205*(1-p),()=>{
  box(0,904,1920,180,'#cfaa78',6);box(0,905,1920,15,'#f9e3b1',3);
  box(0,925,1920,174,'#657473');
  for(let i=0;i<8;i++)box(i*370-57-574*s(20.22,22.1),1010,189,16,cream,3,4)
 });
 if(t<=20.08)return;
 const u=clamp((t-20.08)/2.02),ease=(3*u-u*u*u)/2;
 const X=mix(-1758,98,ease),Y=234+205*(1-p);
 at(X,Y,()=>{
  oval(857,705,798,33,'#1b263755');
  for(let x of [280,1438])oval(x,715,113,10,'#101a2e80');
  g.drawImage(truck,0,-52,1735,792);
  for(let x of [280,1438])wheel(x,602,(X-98+574*(s(20.22,22.1)-1))/116);
  brand()
 })
}
function renderAt(seconds){
 t=min(30,max(0,Number(seconds)||0));g=main;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;box(0,0,1920,1080,'black');
 if(t>0&&t<30){yard();arrival();g.drawImage(paper,0,0);let fade=1-s(0,.19)+s(29.36,29.94);if(fade)box(0,0,1920,1080,'rgba(0,0,0,'+fade+')')}
}
// Studio pack, standalone review, or plain local HTTP.
async function asset(path) {
  let host;
  try {
    if (window.parent !== window && typeof parent.filmPack === 'function') host = parent;
  } catch (error) {
    if (error.name !== 'SecurityError') throw error;
  }
  if (host) {
    const blob = await host.filmPack(path);
    if (blob) return blob;
  }
  const response = await fetch(window.reviewAssets?.[path] || path);
  if (!response.ok) throw new Error('Cannot load ' + path);
  return response.blob();
}

async function setup(){
 client = JSON.parse(await (await asset('client/client.json')).text());
 client.words = client.lines[0].text.split(/\s+/);
 logo = new Image();
 const url = URL.createObjectURL(await asset('client/' + client.logo));
 try {
  logo.src = url;
  await logo.decode();
 } finally {
  URL.revokeObjectURL(url);
 }
 for (const family of ['Quilt', 'Sign']) {
  const data = await asset(family.toLowerCase()+'.ttf');
  document.fonts.add(await new FontFace(family, await data.arrayBuffer()).load());
 }
 grain=noise();
 paper=layer(1920,1080,()=>{g.fillStyle=grain;g.fillRect(0,0,1920,1080);let im=g.getImageData(0,0,1920,1080);for(let i=0;i<im.data.length;i+=4){let u=im.data[i]-128;im.data[i]=im.data[i+1]=im.data[i+2]=u<0?8:251;im.data[i+3]=abs(u)*.43}g.putImageData(im,0,0)});sky=layer(2400,1300,skyArt);meadow=layer(2800,1400,hills);facade=layer(1380,1070,house,1.3);quilt=layer(880,680,patchwork,2);truck=layer(1735,792,truckArt,1.5);
 roofParts={deck:layer(1320,504,decking,2.5),tabs:tabColors.map((c,i)=>layer(111,81,()=>makeTab(c,i),4)),felt:layer(1320,504,()=>{
 box(0,0,1320,504,'#45505b');for(let i=0;i<4;i++){let y=i*126;box(0,y,1320,122,'#737e83',4);line(1,y+16,1319,y+16,'#c9c3ae',2,[17,10]);for(let j=0;j<19;j++)dot(j*74+7,y+102,3,'#2f4654')}texture(1320,504,.24)})};
 Object.assign(window,{client,renderAt,duration:30});
 let params=new URLSearchParams(location.search);renderAt(+params.get('t')||0);
 if(params.has('play')){let start=performance.now();function tick(now){renderAt((now-start)/1000);if(t<30)requestAnimationFrame(tick)}requestAnimationFrame(tick)}
}
window.filmReady = setup();
