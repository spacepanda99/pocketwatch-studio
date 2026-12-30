'use strict';
const screenC=document.getElementById('c'),opt=new URLSearchParams(location.search);
window.duration=30;
let flora;
let g=screenC.getContext('2d',{alpha:false}),D,mark,seed=1,t=0;
const TAU=Math.PI*2,{sin,cos,PI,sqrt}=Math,cream='#fff1cc',ink='#123e42',honey='#f8b538',ivory='#fffae9',wine='#9e2226',teal='#18706c';
const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),one=a=>a[Math.floor(rnd()*a.length)],sat=x=>Math.max(0,Math.min(x,1)),mix=(a,b,k)=>a+(b-a)*k;
function ease(a,b,time=t){let k=sat((time-a)/(b-a));return k*k*(3-2*k)}
function at(x,y,fn,a=0,s=1,v=s){g.save();g.translate(x,y);g.rotate(a);g.scale(s,v);fn();g.restore()}
function alpha(k,f){if(k>0){g.save();g.globalAlpha*=k;f();g.restore()}}
function grad(y,h,...colors){let z=g.createLinearGradient(0,y,0,y+h);colors.forEach((c,i)=>z.addColorStop(i/(colors.length-1),c));return z}
function cast(d){g.shadowColor=d?'#1c1220a6':'transparent';let depth=g.canvas===screenC?Math.min(1,Math.hypot(g.getTransform().a,g.getTransform().b)):1;g.shadowOffsetX=d*.88*depth;g.shadowOffsetY=d*1.24*depth;g.shadowBlur=d*1.29*depth}
function fill(p,c,d=0){g.fillStyle=c;if(d)cast(d);g.fill(p);if(d){cast(0);g.save();g.clip(p);g.translate(-1.15,-1.52);g.lineWidth=3.2;g.strokeStyle='#28170d4e';g.stroke(p);
 g.translate(2.3,3.12);g.lineWidth=2.8;g.strokeStyle='#fff4cf75';g.stroke(p);g.restore()}}
function P(path,c,d){fill(new Path2D(path),c,d)}
function R(x,y,w,h,c,r=0,d=0){let p=new Path2D();p.roundRect(x,y,w,h,r);fill(p,c,d)}
function E(x,y,w,h,c,d=0){let p=new Path2D();p.ellipse(x,y,w,h,0,0,TAU);fill(p,c,d)}
function L(x,y,u,v,c,w=3,d=0){if(d)cast(d);g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.stroke();if(d)cast(0)}
function text(str,x,y,font,max,c,face='Round',d=0){g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.font='900 '+font+'px '+face;if(d)cast(d);g.fillText(str,x,y,max);if(d)cast(0)}
function badgeLogo(x,y,w,h){let k=Math.min(w/mark.width,h/mark.height);g.drawImage(mark,x-mark.width*k/2,y-mark.height*k/2,mark.width*k,mark.height*k)}
let tiles=new Map();
function bake(key,w,h,fn,s=1.25){if(tiles.has(key))return tiles.get(key);let old=g,o=document.createElement('canvas'),save=seed;o.width=w*s;o.height=h*s;g=o.getContext('2d');g.scale(s,s);seed=141;fn();g=old;seed=save;tiles.set(key,o);return o}
function layer(key,x,y,w,h,fn,s=1.25){g.drawImage(bake(key,w,h,fn,s),x,y,w,h)}
const greens=['#185544','#247150','#38884e','#649c43','#94b643','#bbcb4b'],cool=['#123f40','#105a50','#217968','#469875','#83b164','#b5ce76'];
function piece(sx,sy){
 let i=sx/256+6*sy/256;
 return bake('paper'+i,256,256,()=>g.drawImage(flora,sx,sy,256,256,0,0,256,256),1)
}
function leaf(x,y,len,width,a,c,d=1.8){
 let c1=greens.indexOf(c),c2=cool.indexOf(c);
 if(c1!==-1||c2!==-1){
  let sy=c1!==-1?512:768,sx=Math.max(c1,c2)*256;
  at(x,y,()=>{
   let ww=width*1.98;
   cast(Math.min(13,len*.095));g.drawImage(piece(sx,sy),-ww*.5,-len*1.05,ww,len*1.1);cast(0)
  },a);return
 }
 at(x,y,()=>{let q=new Path2D();q.moveTo(0,0);q.bezierCurveTo(-width,-len*.17,-width*.54,-len*.78,0,-len);q.bezierCurveTo(width*.76,-len*.8,width,-len*.22,0,0);fill(q,c,d);
 q=new Path2D();q.moveTo(0,0);q.lineTo(0,-len);q.bezierCurveTo(width*.76,-len*.8,width,-len*.22,0,0);fill(q,'#002f3938');L(0,0,0,-len*.76,'#fffbb650',len*.023)},a)}
function sprig(x,y,len,a,pal=greens,n=4){
 at(x,y,()=>{L(0,0,0,-len,pal[1],len*.027,2);for(let i=1;i<=n;i++)for(let s of [-1,1]){let h=len*(.46-i*.04)*(.8+rnd()*.4);leaf(0,-len*i/(n+1),h,h*.48,s*(.72+rnd()*.5),pal[Math.min(5,i+Math.floor(2*rnd()))])}leaf(0,-len*.85,len*.39,len*.18,0,pal[5])},a)}
function bush(x,y,w,h,pal=greens,n=120,l=37){
 E(x,y,w*.91,h*.9,grad(y-h,h*2,pal[3],pal[1],pal[0]),9);
 for(let i=0;i<10;i++){
 let v=i/9;E(x+w*.67*cos(v*TAU),y+.64*h*sin(v*TAU),w*.34,h*.37,grad(y-h,2*h,pal[4],pal[1],pal[0]),6)
 }
 let a=[];for(let i=0;i<n*.62;i++){let p=rnd()*TAU,k=sqrt(rnd());a.push([cos(p)*k,sin(p)*k])}
 for(let [u,v] of a.sort((a,b)=>b[1]-a[1])){let len=l*(.74+.79*rnd()),idx=Math.floor(2.1-1.65*v-.6*u+rnd()*1.4);leaf(x+w*u,y+h*v,len,len*(.4+.28*rnd()),u*.97+rnd()*2.35-1.18,pal[Math.min(5,Math.max(0,idx))],2.5)}
}
function daisy(x,y,r,c,angle=0){
 let i=c===ivory?1:Math.max(0,petals.indexOf(c)),ss=2.25*r;
 at(x,y,()=>{cast(Math.min(17,r*.23));g.drawImage(piece((i%6)*256,Math.floor(i/6)*256),-ss/2,-ss/2,ss,ss);cast(0)},angle*.29)
}
function plant(x,y,r,c){
 let h=r*(2.2+rnd());L(x,y,x-3,y-h,'#29643a',r*.13,2);for(let j of [-1,1])leaf(x,y-h*.16,r*1.75,r*.6,j*1.06,greens[j+3]);daisy(x-3,y-h,r,c,rnd())}
const petals=['#ffe691','#fff8da','#ffbc21','#fff3d1','#ff922e','#e88577','#efc3ba','#ea4320','#fff8df'];
function grain(){
 let old=seed;seed=54321;let data=g.createImageData(512,512),a=data.data;
 for(let i=0;i<a.length;i+=4){let u=(rnd()+rnd()+rnd()-1.5)*54+128;a[i]=a[i+1]=a[i+2]=u;a[i+3]=255}g.putImageData(data,0,0);
 for(let i=0;i<8000;i++){let x=rnd()*512,y=rnd()*512;L(x,y,x+rnd()*10-5,y+rnd()*8-4,one(['#21110937','#ffffff42']),.7)}seed=old}
const jean='#184a53',gold='#f8ae25',leather='#bf5c2b';
function worker(b,blink){
 layer('crew'+b+blink,-261,-192,483,1086,()=>at(261,192,()=>paperWorker(b,blink)),1)
}
function paperWorker(b,blink,bare=false){
 let skin=b?'#efaa72':'#a75435',hair=b?'#753d29':'#321f25',shirt=b?'#e17737':'#339785';
 R(-117,281,104,573,jean,44,9);R(14,268,98,588,'#245965',36,7);
 P('M-68 63Q-147 69 -144 208L-137 365L124 365L102 124Q102 67 50 60Z',shirt,10);
 R(-45,15,77,91,skin,25,5);
 P('M-72 52L-39 59Q-25 102 49 107L81 61L106 83L113 175L110 347H-131L-138 266L-70 202Z',jean,6);
 R(-26,194,119,95,'#367180',9,4);R(-25,194,116,15,jean,5,3);R(-136,320,259,29,'#61372a',4,5);
 E(-52,168,10,10,honey,3);E(94,160,9,9,honey,3);
 if(!b){P('M-84 9C-197 -18 -156 77 -235 96Q-183 174 -119 110Q-76 72 -84 9Z',hair,10);
 P('M-102 19Q-174 48 -182 100Q-138 84 -102 19Z','#5b332d',3);R(-134,-10,30,68,honey,9,4)}
 E(-9,-27,112,117,hair,9);R(-49,-98,148,182,skin,57,6);E(94,-10,23,15,skin,3);
 if(b){P('M-32 -15 Q6 40 44 20L100 13Q125 98 55 117Q-39 93 -32 -15Z',hair,5);P('M27 21Q50 -6 75 11Q103 -4 111 22Q68 38 27 21Z','#944c2e',3)}
 else{E(25,18,20,10,'#c06345');P('M-37 -54L-21 -51L-25 1L-41 -2Z',hair)}
 E(-29,-4,23,27,skin,4);E(-25,4,11,13,b?'#c97545':'#863829');if(!b)E(-26,21,8,8,honey,3);
 L(30,-58,58,-62,hair,7);E(52,-29,7,blink?1:11,'#282127');if(!blink)E(54,-33,2.5,3,ivory);
 P('M43 32Q57 41 81 31Q67 53 43 32Z',b?ivory:'#541d18');
 if(!b){R(14,-53,77,50,'#9febe540',12,1);L(-48,-51,97,-51,ink,9);L(14,-51,14,-16,ink,5);L(14,-13,84,-13,ink,5);L(84,-13,89,-50,ink,4);L(21,-39,32,-45,ivory,3)}
 for(let i=0;i<6;i++)E(-10+i*17,276,3,1.45,'#d2cc99');
 if(!bare){
  L(-95,94,77,314,'#f5b53b',26,4);L(69,103,-56,308,'#f5b53b',24,3);
  R(-26,198,44,42,'#263b42',6,4);R(-16,206,24,24,cream,3);R(-11,211,14,14,ink);
  R(-136,319,258,36,'#633929',5,4);R(-124,321,100,88,'#b6602b',11,5);L(-119,335,-30,335,'#f99a44',8);E(-73,360,7,7,honey);
  if(b){R(14,-53,77,50,'#9febe540',12,1);L(-48,-51,97,-51,ink,8);L(14,-51,14,-16,ink,5);L(14,-13,84,-13,ink,4);L(84,-13,89,-50,ink,4)}
 }
 const hc=b?'#feb933':'#ff7950';
 P('M-132 -64 C-137 -221 82 -212 109 -75L110 -55Z',hc,6);
 P('M-130 -66Q-121 -164 -43 -171Q-77 -140 -65 -62Z','#87391b40');
 R(-135,-82,290,28,b?'#ed9025':'#ca4423',12,4);
 L(-21,-174,-18,-88,hc,18,3);L(-50,-160,-48,-100,hc,11,2);
 P('M24 -115L54 -142L84 -115L74 -115L54 -130L34 -115Z',cream,1)
}
function glove(x,y,a,k=1){
 cameo('leatherGlove',142,105,()=>paperGlove(0,0,0),x,y,k,a,k,2)
}
function paperGlove(x,y,a,k=1){
 at(x,y,()=>{R(-59,-34,38,72,leather,7,4);R(-37,-35,78,72,gold,20,4);for(let j=0;j<4;j++)R(13,-34+j*17,41-j*3,19,'#ffc147',9,2);
 at(-16,-10,()=>R(-10,-14,54,26,'#ffcb4f',12,4),-.57)},a,k)
}
function cuff(x,y,u,v,c,w,d){
 let len=Math.hypot(u-x,v-y);
 at(x,y,()=>{R(-w*.43,-w/2,len+w*.86,w,c,w*.38,d);
 P('M0 '+(-w*.47)+'H'+len+'L'+(len+w*.3)+' '+(-w*.20)+'L0 0Z','#fff5c023');
 P('M0 '+(w*.45)+'H'+len+'L'+(len+w*.32)+' '+(w*.12)+'L0 '+(w*.32)+'Z','#00192926')
 },Math.atan2(v-y,u-x))
}
function arm(sx,sy,tx,ty,b,front){
 let vx=tx-sx,vy=ty-sy,len=Math.hypot(vx,vy),bend=front?Math.min(122,sqrt(Math.max(32,196**2-len**2/4))):48;
 let mx=(sx+tx)/2-vy/len*bend,my=(sy+ty)/2+vx/len*bend,a=Math.atan2(ty-my,tx-mx);
 cuff(mx,my,tx,ty,b?'#dda06b':'#914129',61,7);
 cuff(sx,sy,mx,my,b?'#df6930':'#238373',88,11);
 cuff(mix(mx,sx,.18),mix(my,sy,.18),mx,my,b?'#ffa654':'#55ae94',92,5);glove(tx,ty,a)
}
function chassis(){
 R(125,561,1371,121,'#162e34',29,12);
 // Rounded forward-control cab, sun visor and wheel opening
 P('M93 626V417 Q92 374 147 367 L197 197 Q210 151 267 151H490Q548 151 548 214V659H461 C450 486 183 486 178 660H117Q93 660 93 626Z',grad(142,533,'#338299','#155365','#15354a'),11);
 P('M119 396L174 382L220 210Q228 183 266 183H480Q515 183 515 220V395Z',ink,5);
 P('M190 368L235 214Q239 201 265 201H318V368Z M337 201H474Q497 201 497 223V368H337Z',grad(190,186,'#245160','#69a4a5'),4);
 P('M202 355L308 218V284L245 355Z M344 314L437 201H471L344 355Z M363 357L488 219V239L389 357Z','#e8f5dd4a');
 R(150,150,390,36,'#b73626',18,6);R(165,142,365,22,'#fd6640',11,3);
 R(127,370,415,12,honey,5,2);R(130,386,397,184,cream,25,6);R(143,397,370,160,ivory,20,1);
 badgeLogo(325,470,297,139);
 L(146,354,116,314,ink,10,3);R(91,251,41,82,ink,14,4);R(88,256,35,70,'#267874',13,2);
 R(461,352,48,10,cream,4,2);R(89,530,59,57,ink,18,4);R(88,533,44,44,'#ffdf82',15,4);R(87,585,47,15,'#fe8d27',4,3);
 R(53,627,141,43,'#94aba0',10,4);R(60,628,123,13,ivory,6,2);
 // Ladder rack and wrapped bundles.
 for(let i=0;i<2;i++)R(635+710*i,82,31,199,ink,6,5);
 at(522,59,()=>ladder(944,74),0);
 for(let i=0;i<3;i++)for(let k=0;k<2;k++)bundle(606+288*i,152+46*k,270,50);
 for(let x of [638,1344])R(x,54,19,195,'#e56131',3,3);
  for(let i=0;i<4;i++)R(568+290*i,189,24,335,ink,6,4);
 R(565,219,909,41,'#a76136',4,5);R(573,226,898,7,'#efb466',3);
 R(552,254,949,402,navy,14,10);R(565,268,922,354,honey,18,5);
 R(575,277,902,331,grad(282,310,'#fff9e1','#ffedbf'),13,5);
 for(let x of [594,1456])for(let y of [296,586])E(x,y,6,6,'#b67b3b',2);
 R(566,631,930,12,'#103939',4,3);R(1488,525,24,80,wine,5,3);R(1489,536,21,30,'#f76a2a',4,3);
 R(1421,643,104,30,'#849990',6,5);
 for(let x of [312,1252]){
 P('M'+(x-143)+' 692a143 143 0 0 1 286 0Z',ink,6);
 P('M'+(x-145)+' 685a145 145 0 0 1 290 0h-13a132 132 0 0 0 -264 0Z','#298a75',4)}
 R(543,669,338,38,ink,8,4);for(let i=0;i<4;i++)R(569+i*74,677,39,10,honey,4,2)
}
function wheel(a){
 for(let i=0;i<26;i++)at(0,0,()=>R(-10,-122,22,12,'#172832',2),i*TAU/26);
 for(let [r,c] of [[118,'#1c2f36'],[95,'#31494e'],[86,'#132b34'],[71,ivory],[56,'#acbbaa'],[39,'#627c78'],[29,'#fbbe39']])E(0,0,r,r,c,3);
 for(let k=0;k<6;k++)E(cos(k*TAU/6+a)*48,sin(k*TAU/6+a)*48,5,5,ink,1)
}
function responsive(s,x,y,size,w,c,phone){
 g.save();g.font='900 '+size+'px Round';g.fontKerning='none';
 const widths=Array.from(s,z=>g.measureText(z).width),total=widths.reduce((a,b)=>a+b,0);
 g.translate(x,y);g.scale(Math.min(w/total,1),1);
 let cursor=-total/2,n=0;
 Array.from(s).forEach((z,i)=>{
 let start=phone?(/\d/.test(z)?(D.digits?.[n++]??-2):-2):mix(...(D.urlTimes||[-2,-2]),i/s.length);
 let p=sin(PI*sat((t-start)/(phone?.35:.42)));
 at(cursor+widths[i]/2,-size*.086*p,()=>text(z,0,0,size,2*size,p>.41?(phone?wine:ink):c),0,1,1+p*.1);
 cursor+=widths[i]
 });g.restore()
}
