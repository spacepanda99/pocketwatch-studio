'use strict';
const screenC=document.getElementById('c'),opt=new URLSearchParams(location.search);
window.duration=30;
let porchPlate,flora;
let g=screenC.getContext('2d',{alpha:false}),D,mark,seed=1,t=0;
const TAU=Math.PI*2,{sin,cos,PI,sqrt}=Math,cream='#fff1cc',ink='#123e42',honey='#f8b538',ivory='#fffae9',wine='#9e2226',teal='#18706c';
const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),one=a=>a[Math.floor(rnd()*a.length)],sat=x=>Math.max(0,Math.min(x,1)),mix=(a,b,k)=>a+(b-a)*k;
function ease(a,b,time=t){let k=sat((time-a)/(b-a));return k*k*(3-2*k)}
function at(x,y,fn,a=0,s=1,v=s){g.save();g.translate(x,y);g.rotate(a);g.scale(s,v);fn();g.restore()}
function alpha(k,f){if(k>0){g.save();g.globalAlpha*=k;f();g.restore()}}
function grad(y,h,...colors){let z=g.createLinearGradient(0,y,0,y+h);colors.forEach((c,i)=>z.addColorStop(i/(colors.length-1),c));return z}
function cast(d){g.shadowColor=d?'#1c1220a6':'transparent';g.shadowOffsetX=d*.88;g.shadowOffsetY=d*1.24;g.shadowBlur=d*1.29}
function fill(p,c,d=0){g.fillStyle=c;if(d)cast(d);g.fill(p);if(d){cast(0);g.save();g.clip(p);g.translate(-1.15,-1.52);g.lineWidth=3.2;g.strokeStyle='#28170d4e';g.stroke(p);
 g.translate(2.3,3.12);g.lineWidth=2.8;g.strokeStyle='#fff4cf75';g.stroke(p);g.restore()}}
function P(path,c,d){fill(new Path2D(path),c,d)}
function R(x,y,w,h,c,r=0,d=0){let p=new Path2D();p.roundRect(x,y,w,h,r);fill(p,c,d)}
function E(x,y,w,h,c,d=0){let p=new Path2D();p.ellipse(x,y,w,h,0,0,TAU);fill(p,c,d)}
function L(x,y,u,v,c,w=3,d=0){if(d)cast(d);g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.stroke();if(d)cast(0)}
function text(str,x,y,font,max,c,face='Round',d=0){g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.font='900 '+font+'px '+face;if(d)cast(d);g.fillText(str,x,y,max);if(d)cast(0)}
function badgeLogo(x,y,w,h){let k=Math.min(w/mark.width,h/mark.height);g.drawImage(mark,x-mark.width*k/2,y-mark.height*k/2,mark.width*k,mark.height*k)}
let tiles=new Map();
function bake(key,w,h,fn,s=1.25){if(tiles.has(key))return tiles.get(key);let old=g,o=document.createElement('canvas'),save=seed;o.width=w*s;o.height=h*s;g=o.getContext('2d');g.scale(s,s);seed=141;fn();g=old;seed=save;if(flushed){flushed=false;const c=document.createElement('canvas');c.width=o.width;c.height=o.height;c.getContext('2d').drawImage(o,0,0);tiles.set(key,c);return c}tiles.set(key,o);return o}
// The same drawing can be baked twice, once for the wide view and once sharper for the close one.
// Both start from the same seed, so every leaf and stone lands in the same place.
function region(key,x,y,w,h,s,fn){g.drawImage(bake(key,w,h,()=>{g.translate(-x,-y);fn()},s),x,y,w,h)}
// A very long drawing is finished in parts, or some browsers lose the first strokes.
let flushed=false;function flush(){g.getImageData(0,0,1,1);flushed=true}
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
function finish(){
 g.save();g.resetTransform();g.globalCompositeOperation='overlay';g.globalAlpha=.32;g.fillStyle=g.createPattern(bake('grain',512,512,grain,1),'repeat');g.fillRect(0,0,screenC.width,screenC.height);
 g.restore();let v=g.createRadialGradient(775,395,210,800,400,1010);v.addColorStop(0,'#61370000');v.addColorStop(1,'#35172c55');R(0,0,1600,900,v);
 alpha(1-ease(0,.19)+ease(29.34,29.88),()=>R(0,0,1600,900,'black'))}
function sky(){
 R(0,0,1600,900,grad(0,555,'#62bbce','#b8e3da','#ffebbd'));
 for(let [x,y,s] of [[140,125,1],[1260,85,.7],[1510,240,1.1],[448,158,.5]])at(x,y,()=>P('M-151 0 Q-140 -40 -86 -39 C-72 -106 36 -117 61 -53 Q109 -64 126 -23 Q158 -24 181 0Z',ivory,6),0,s);
 for(let j of [-1,1])at(800+810*j,225,()=>{R(-210,120,425,400,'#dfa776',0,5);P('M-255 131L-12 -12L255 131Z','#478080',6);for(let i of [-1,1])R(113*i-38,161,76,133,'#f9dfaf',0,3);bush(0,290,228,115,cool,130,46)});
}
function porch(){
 cast(11);g.drawImage(porchPlate,0,0,1600,900);cast(0)
 for(let s of [-1,1])for(let i=0;i<14;i++)plant(800+378*s-105+16*i,601,10+5*rnd(),one(petals))
}
// Lawn and front walk.
function lawn(){
 R(-320,560,2240,640,grad(560,340,'#558247','#9cbb49','#c6cf68'));
 for(let i=0;i<1900;i++){let x=rnd()*2240-320,y=615+rnd()*560;L(x,y,x+rnd()*9-5,y-4-rnd()*7,one(['#b3ca5b','#639547','#e3e98d']),2)}
 // A narrow path of natural stones set in the grass. The beds keep the rest of the ground.
 seed=2207;
 for(let i=0,y=732;i<11;i++){
  const h=25+i*4.6,half=84+(y-720)*.36,two=i%2,split=two?(rnd()-.5)*half*.5:0;
  for(const [a,b] of two?[[-half,split-5],[split+5,half]]:[[-half*.86,half*.9]]){
   const w=b-a,x=800+a,j=()=>(rnd()-.5)*9;
   const q=`M${x+9+j()} ${y+j()*.4}Q${x+w/2} ${y-5+j()*.5} ${x+w-9+j()} ${y+j()*.4}Q${x+w+4} ${y+h*.5} ${x+w-7+j()} ${y+h-5}Q${x+w/2} ${y+h+3+j()*.5} ${x+8+j()} ${y+h-5}Q${x-4} ${y+h*.5} ${x+9} ${y}Z`;
   at(0,5,()=>P(q,'#5f5a36'));P(q,one(['#d2b083','#c79f70','#dbbd92','#bf9a72']),2.5)}
  for(let k=0;k<16;k++){const x=800+(rnd()*2-1)*half*1.08;L(x,y+h+7,x+rnd()*8-4,y+h-3-rnd()*6,one(['#7ea64c','#5d9345','#b3ca5b']),2)}
  y+=h+7}
}
// One planting bed, drawn once for each side of the steps. n runs outward from the front door.
const BED='M100 690L122 792C196 842 420 850 540 828C640 811 712 772 742 690Z';
function rim(k){ // the front edge of the bed as a curve, k from 0 to 1
 const p=k<.62?[[122,792],[196,842],[420,850],[540,828]]:[[540,828],[640,811],[712,772],[742,690]],u=k<.62?k/.62:(k-.62)/.38,v=1-u;
 return [0,1].map(i=>v**3*p[0][i]+3*v*v*u*p[1][i]+3*v*u*u*p[2][i]+u**3*p[3][i])}
function bed(side){
 seed=700+side;
 P(BED,'#4a2a1b',6);
 g.save();g.clip(new Path2D(BED));
 for(let i=0;i<4400;i++){if(i%240===0)flush();const x=98+rnd()*650,y=690+rnd()*156;at(x,y,()=>R(0,0,2+rnd()*8,1.5+rnd()*2.3,one(['#99532d','#66341e','#b66735','#7b4026','#4a2d21']),.7,.5),rnd()-.5)}
 g.restore();
 flush();
 // The lawn is cut clean along the bed and hangs over the soil a little.
 for(let i=0;i<=330;i++){const [x,y]=rim(i/330),n=rnd();L(x+n*4-2,y+7,x+rnd()*9-4.5,y-4-n*7,one(['#5d9345','#7fae4b','#b3ca5b','#3f7d45']),2.6,.8)}
 for(let i=0;i<24;i++){const y=700+i*4;L(101+(y-690)*.216-4+rnd()*3,y+5,97+(y-690)*.216+rnd()*8,y-7,one(['#5d9345','#7fae4b','#b3ca5b']),2.4,.6)}
 flush();
}
function hedge(side){
 seed=90+side*7;
 for(let i=0;i<4;i++){bush(372+i*128,[664,650,636,622][i],82+i*12,[56,74,104,140][i],i%2?cool:greens,135,26);flush()}
 for(let i=0;i<9;i++)sprig(330+i*52,744-3*(i%2),44+rnd()*44,(rnd()-.5)*1.1,i%2?greens:cool);
}
function beds(){for(const side of [0,1])at(800,0,()=>{bed(side);hedge(side)},0,side?1:-1,1)}
// Flowers in small drifts. Each drift is one cut-out that unfolds from the soil.
const drifts=[0,1].map(side=>Array.from({length:21},(_,i)=>{
 const row=i%3,k=(i+.5)/21,n=150+k*552;
 const y=[752,772,790][row]-(k>.8?(k-.8)*210:0)-(k<.1?10:0)+(k>.12&&k<.7?8:0);
 return {side,i,n,y,size:[1.02,.95,.86][row]}
}).sort((a,b)=>a.y-b.y));
function drift(d){
 bake('drift'+d.side+d.i,150,150,()=>{seed=300+d.side*50+d.i*11;
  sprig(47,141,46,-.5,cool,3);sprig(103,141,42,.55,greens,3);
  for(const [x,y] of [[52,136],[98,136],[76,142]])plant(x,y,14+rnd()*8,one(petals));
  sprig(75,146,24,rnd()-.5,greens,2)
 },3);
 return tiles.get('drift'+d.side+d.i)
}
// The finished garden: round shrubs and drifts of flowers, in the same soil as the overgrown ones.
function flowerbeds(){
 beds();
 for(const side of [0,1]){
  for(const [n,size] of [[166,1],[246,.82]]){const h=150*size;
   bake('box'+n,150,150,()=>{seed=60+n;L(75,146,75,110,'#513e31',9,2);bush(75,80,52,50,n>200?greens:cool,150,21)},3);
   g.drawImage(tiles.get('box'+n),800+(side?1:-1)*n-h/2,752-h*.97,h,h)}
  for(const d of drifts[side]){const h=150*d.size;g.drawImage(drift(d),800+(side?1:-1)*d.n-h/2,d.y+4-h*.96,h,h)}
 }
}
function banner(){
 for(let s of [-1,1])at(0,0,()=>P('M136 -18L233 -4L209 27L224 60L130 42Z',grad(-18,80,'#ffd256','#ed9526'),7),0,s,1);
 for(let s of [-1,1])at(0,0,()=>P('M180 42L136 57L135 18Z','#a44c23',3),0,s,1);
 P('M-180 -41 Q0 -59 180 -41L180 43 Q0 28 -180 43Z',grad(-50,92,'#fff8df','#ffe099'),11);
 text(D.ribbon[0],0,-26,19.8,339,ink,'Round',.64);text(D.ribbon[1],0,7,43,229,wine,'Garden',2.25);
 for(let s of [-1,1]){sprig(136*s,14,27,.9*s,greens,3);daisy(136*s,5,12,ivory)}
}
function home(scale,cy,finished,progress=1){
 at(800,450,()=>{g.translate(-800,-cy);layer('sky',0,0,1600,900,sky);layer('lawn',0,0,1600,900,lawn);layer('house',0,0,1600,900,porch,2.2);
 if(!finished)region('beds',0,430,1600,470,2.2,beds);
 if(finished){region('garden',0,430,1600,470,2.2,flowerbeds);
 if(t>=16.58 && t<D.graphics.find(e=>e.type==='end card').from){courier(); butterfly(482+41*sin(t*3),610+35*sin(5*t),.73)}
 }
 else if(t<3.72)at(800,562,()=>{banner()},.014*sin(t*3),.01+ease(D.lines[0].from-.1,D.lines[0].from+.36)*(.99-ease(D.lines[0].to-.04,D.lines[0].to+.68)));
 },0,scale);
 if(!finished){
 for(let j of [-1,1])at(800+j*(396+(1-progress)*1090),694+(1-progress)*371,()=>{
 layer('wild'+j,-610,-580,1220,850,()=>{seed=77+j*54;
 bush(610,514,427,325,j===1?cool:greens,850,62);
 for(let i=0;i<13;i++)sprig(275+rnd()*660,470,190+rnd()*202,(rnd()-.5)*1.56,i%3?cool:greens);
 for(let i=0;i<5;i++)bush(270+i*145,542+rnd()*93,153,165+rnd()*148,i%2?greens:cool,190,55);
 for(let i=0;i<10;i++)sprig(290+rnd()*650,772,180+rnd()*144,rnd()*2-1,greens);
 })},j*.028*sin(t*1.4+j),1.75-progress*.75)
 }
}
// Cut-paper puppets. Hands use tool-space coordinates, elbows are solved on each pose.
const jean='#184a53',gold='#f8ae25',leather='#bf5c2b';
function worker(b,blink){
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
 let hat=b?'#08645f':gold;
 P('M-124 -59 Q-128 -168 -22 -169 Q74 -171 99 -73Z',hat,6);
 P('M-62 -69 Q-63 -123 -16 -168Q-95 -169 -122 -57Z','#00000020');
 E(-22,-168,14,7,hat,2);
 P('M-123 -73Q59 -97 151 -82Q190 -76 146 -60L-125 -50Z',b?'#103f45':'#f28a25',5);
 at(31,-122,()=>{leaf(0,20,41,19,-.55,ivory);leaf(2,20,30,17,.69,cream)})
}
function glove(x,y,a,k=1){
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
function shears(x,y,a){
 for(let j of [-1,1])at(x,y,()=>{P('M-64 -14 L194 -13 Q256 -14 276 5 L-68 11Z',j<0?'#94adac':'#d4e3d2',5);
 L(-45,0,-180,0,ink,24,3);L(-118,0,-191,0,'#da5827',31,3)},j*a);
 E(x,y,21,21,jean,4);E(x,y,12,12,honey,3);L(x-5,y+2,x+5,y-2,leather)
}
function pruning(){
 let p=sat((t-5.91)/3.75);
 layer('prune',0,0,1600,900,()=>{
 g.translate(-240,-503);g.scale(1.74,1.74);layer('sky',0,0,1600,900,sky);layer('lawn',0,0,1600,900,lawn);layer('house',0,0,1600,900,porch,2.2);region('beds',0,430,1600,470,2.2,beds);
 g.setTransform(1.25,0,0,1.25,0,0);bush(72,757,262,188,cool,165,67);
 bush(1310,780,570,286,cool,960,60);bush(1155,763,420,235,greens,450,54)
 });
 let phase=(t-6.04)/1.13,cycle=sat(phase-Math.floor(phase)),a=.04+.38*(1-ease(.22,.39,cycle)+ease(.62,.92,cycle));
 let x=712+p*275,y=475+18*sin(phase*TAU);
 for(let i=0;i<3;i++){
 let atX=891+i*115,drop=(t-(6.46+i*1.13))/.84;
 if(drop<1)at(atX+Math.max(drop,0)*258,492+Math.max(drop,0)**2*490,()=>{
 layer('clip'+i,-275,-300,550,390,()=>{seed=95+i*456;for(let z=0;z<3;z++)sprig(275,318,142+66*rnd(),-.54+.51*z,z%2?greens:cool,4)})
 },Math.max(drop,0)*2.1);
 if(drop>0&&drop<1)for(let k=0;k<9;k++)leaf(atX+sin(k*5)*drop*267,467+drop*drop*655-290*drop*sin(k),49,21,k+drop*8,greens[k%6])
 }
 let ox=300+p*220,oy=271+7*sin(phase*TAU);
 at(ox,oy,()=>{
 let h=x-ox-151*cos(a),v=y-oy;
 arm(50,97,h,v-151*sin(a),false,false);
 at(0,0,()=>worker(false,Math.abs(t-7.79)<.059),.09+.03*sin(phase*TAU));
 shears(x-ox,v,a);glove(h,v-151*sin(a),a);arm(-44,123,h,v+151*sin(a),false,true)
 })
}
function bedBack(){
 R(0,0,1600,900,grad(0,900,'#a3c979','#628d48','#386136'));
 for(let i=0;i<7;i++)bush(i*290,150+rnd()*130,230,204,i%2?cool:greens,224,69);
 for(let i=0;i<17;i++)sprig(i*99,480,80+151*rnd(),rnd()-.5,i%2?greens:cool);
 P('M0 566Q261 381 939 442Q1324 445 1600 539V900H0Z','#623723',7);
 for(let i=0;i<1850;i++)at(rnd()*1600,456+rnd()*444,()=>R(0,0,rnd()*30+6,rnd()*9+4,one(['#99532d','#66341e','#b66735','#7b4026','#4a2d21']),3,1.6),rnd()-.5);
 // No stones: the lawn is cut clean along the soil and hangs over it a little.
 const edge=x=>742+26*cos(x/330);
 let q='M0 '+edge(0);for(let x=40;x<=1600;x+=40)q+='L'+x+' '+edge(x);P(q+'V900H0Z',grad(720,180,'#7fae4b','#a9c653'),5);
 for(let i=0;i<900;i++){const x=rnd()*1600,y=edge(x)+14+rnd()*150;L(x,y,x+rnd()*12-6,y-9-rnd()*12,one(['#b3ca5b','#639547','#d5dc80']),3)}
 for(let i=0;i<=420;i++){const x=i*3.82,y=edge(x);L(x,y+12,x+rnd()*16-8,y-8-rnd()*15,one(['#5d9345','#7fae4b','#b3ca5b','#3f7d45']),5,1.2)}
}
function tending(){
 layer('soil',0,0,1600,900,bedBack);
 let u=Math.max(0,(t-9.66)/1.61),p=u-Math.floor(u),v=ease(.2,.83,p),s=430+v*398,y=504+34*sin(PI*p)-85*(1-ease(0,.23,p)+ease(.83,1,p));
 for(let i=0;i<2;i++){
 let k=ease(i+.18,i+.82,u);
 at(495+i*45,566+63*i,()=>{for(let z=0;z<78;z++)R(187*rnd()-73+z*1.4,-67*rnd(),22+rnd()*25,10,one(['#ac5c32','#783721','#d69250']),3,1.8)},0,1+k*.8,1-.88*k)
 }
 let ox=1064-45*(1-v),oy=244+15*cos(p*TAU);
 at(ox,oy,()=>{
 at(0,0,()=>worker(true,Math.abs(t-11.8)<.06),.22-.13*v);
 let dx=ox-s,dy=y-oy;
 let ax=135,ay=58;
  L(ax,ay,dx,dy,'#8b4e27',32,5);L(ax-4,ay-4,dx-5,dy-6,'#f2b969',19);
 L(dx,dy,dx,dy+21,ink,18,3);R(dx-133,dy+7,266,21,teal,10,5);
 for(let j=-5;j<=5;j++)L(dx+j*24,dy+17,dx+j*24+7,dy+61,ink,10,3);
 for(let f of [.68,.14])arm(f>.5?83:-57,130,mix(ax,dx,f),mix(ay,dy,f),true,f<.5)
 },0,-1,1)
}
function planting(){
 layer('soil',0,0,1600,900,bedBack);
 for(let j of [-1,1])at(800,0,()=>layer('bouquet'+j,290,0,530,700,()=>{seed=58+j*6;for(let i=0;i<6;i++)plant(121+73*i,572,75+rnd()*46,one(petals))}),0,j,1);
 E(800,560,185,47,'#301f19',8);
 g.save();g.beginPath();g.rect(0,0,1600,573);g.clip();
 let f=ease(12.88,14.95),y=mix(-16,694,f),q=ease(14.92,15.68);
 at(800,y,()=>{
 P('M-122 -159H122L87 0H-87Z','#44251a',8);
 for(let i=-1;i<=1;i++)plant(i*74,-122,i?71:104,i?petals[2]:ivory);
 for(let j of [-1,1])sprig(j*52,-103,142,j*.92,cool)
 },.047*sin(t*5)*(1-q));
 g.restore();
 at(800,576,()=>{E(0,-7,191,47*q,'#683820',3);for(let i=0;i<100;i++){let x=(143*(1-q)+rnd()*181)*(i%2?1:-1);R(x,-rnd()*(36+q*22),30,13,one(['#96502b','#a86538','#79432a']),5,2)}});
 for(let j of [-1,1])at(800,0,()=>{
 let a=145+73*sin(q*PI)+420*ease(15.72,16.55),b=y-142-q*9-253*ease(15.72,16.55);
 cuff(a+519,-129,a,b,'#1b7367',150,13);glove(a,b,2.65-.32*q,2);
 },0,j,1);

}
function work(){
 let clock=t;
 let fn=t<9.66?pruning:t<12.88?tending:planting;
 let z=1+.045*(fn===pruning?ease(5.9,9.66):fn===tending?ease(9.66,12.88):ease(12.88,16.58));
 at(800,450,()=>{g.translate(-800,-450);t=Math.floor(clock*12)/12;fn();t=clock},0,z)
}
function chassis(){
 R(125,561,1371,121,'#162e34',29,12);
 // Rounded forward-control cab, sun visor and wheel opening
 P('M93 626V417 Q92 374 147 367 L197 197 Q210 151 267 151H490Q548 151 548 214V659H461 C450 486 183 486 178 660H117Q93 660 93 626Z',grad(142,533,'#278d79','#196d67','#104849'),11);
 P('M119 396L174 382L220 210Q228 183 266 183H480Q515 183 515 220V395Z',ink,5);
 P('M190 368L235 214Q239 201 265 201H318V368Z M337 201H474Q497 201 497 223V368H337Z',grad(190,186,'#245160','#69a4a5'),4);
 P('M202 355L308 218V284L245 355Z M344 314L437 201H471L344 355Z M363 357L488 219V239L389 357Z','#e8f5dd4a');
 R(150,150,390,36,'#e6a423',18,6);R(165,142,365,22,'#ffcf54',11,3);
 R(127,370,415,12,honey,5,2);R(130,386,397,184,cream,25,6);R(143,397,370,160,ivory,20,1);
 badgeLogo(325,470,297,139);
 L(146,354,116,314,ink,10,3);R(91,251,41,82,ink,14,4);R(88,256,35,70,'#267874',13,2);
 R(461,352,48,10,cream,4,2);R(89,530,59,57,ink,18,4);R(88,533,44,44,'#ffdf82',15,4);R(87,585,47,15,'#fe8d27',4,3);
 R(53,627,141,43,'#94aba0',10,4);R(60,628,123,13,ivory,6,2);
 // Rack, pots and the bent tines of a garden rake
 for(let i=0;i<3;i++)at(627+i*61,281,()=>{
 L(0,0,0,-192,'#b67539',17,3);
 if(i===0){R(-56,-198,112,12,ink,4,4);for(let j=-4;j<=4;j++)L(j*12,-198,j*12,-230,ink,6,2)}
 else{R(-32,-212,64,63,ink,15,3);R(-20,-196,40,35,'#7ec1ae',7,3)}
 },(i-1)*.28+.08);
 for(let i=0;i<8;i++){let x=810+82*i;
 sprig(x,296,126+rnd()*53,.68*rnd()-.35,i%2?greens:cool);
 R(x-37,212,83,95,'#c96736',6,3);R(x-44,208,92,14,'#e6854a',5,4)}
 for(let i=0;i<25;i++)plant(775+i*28,238,16+18*rnd(),one(petals));
 for(let i=0;i<4;i++)R(568+290*i,189,24,335,ink,6,4);
 R(565,219,909,41,'#a76136',4,5);R(573,226,898,7,'#efb466',3);
 R(552,254,949,402,teal,14,10);R(565,268,922,354,honey,18,5);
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
 let start=phone?(/\d/.test(z)?D.digits[n++]:-2):mix(...D.urlTimes,i/s.length);
 let p=sin(PI*sat((t-start)/(phone?.35:.42)));
 at(cursor+widths[i]/2,-size*.086*p,()=>text(z,0,0,size,2*size,p>.41?(phone?wine:ink):c),0,1,1+p*.1);
 cursor+=widths[i]
 });g.restore()
}
function truck(end){
 layer('street',0,0,1600,900,()=>{
 home(1,450,true);
 R(0,690,1600,210,'#617276');R(0,690,1600,45,'#e4d2aa',2,5);
 for(let j=0;j<6;j++)R(322*j-46,859,176,8,'#efdfaa',2)
 });
 let v=21*(1-ease(end,end+.62))-1730*sat((t-28.37)/1.64)**2;
 E(800+v,801,730,37,'#172a2b91',12);
 at(v,0,()=>{
 let bounce=2*sin((t-end)*4)+4*sin((t-end)*14)*(1-ease(end,end+.68));
 at(0,bounce,()=>{
 layer('truck',0,0,1600,900,chassis);
 text(D.name,1025,328,60,801,ink,'Garden',1.4);
 L(655,363,1395,363,'#db9d45',3);
 responsive(D.phone,1025,422,106,812,ink,true);
 responsive(D.website,1025,500,63,770,wine,false);
 });
 for(let x of [312,1252])at(x,692,()=>wheel(v/120));
 let b=ease(end,24),a=ease(26,28.4);
 butterfly(1628-534*b-394*a,110-60*sin(b*PI)+19*sin(t*3)*(1-b)+18*b-224*a,.82)
 })
}
function plates(){
 if(opt.get('graphics')==='0')return;
 for(let item of D.graphics){
 let {type,from,to}=item;if(t<=from||t>=to||type==='end card')continue;
 let k=ease(from,from+.37)*(1-ease(to-.32,to));
 if(type==='logo')at(1356+530*(1-k),741,()=>{R(-163,-88,326,177,ink,24,8);R(-155,-81,310,162,ivory,17,3);badgeLogo(0,0,284,132)});
 else if(type==='badge'){
 let x=from>9.4&&from<12?302:item.text.length>11?1308:1351;
 at(x,116,()=>{let w=item.text.length>11?460:354;
 R(-w/2,-54,w,108,honey,54,6);R(-w/2+6,-49,w-12,96,ink,47,4);
 leaf(-w/2+55,19,44,22,-.53,'#c8e57a',2);leaf(-w/2+57,19,32,16,.71,'#93cf71',2);
 text(item.text,29,2,46,w-99,ivory)},-.055*k,k)
 }else{
 let name=type==='name plate';
 at(385-(1-k)*893,749,()=>{
 R(-320,-84,640,168,honey,23,7);R(-314,-79,628,155,name?ink:ivory,19,4);
 if(name){text(item.text,0,-25,87,570,cream,'Garden',3);text(item.small,0,45,48,565,'#ffc856')}
 else{text(D.phone,0,-30,73,580,ink);text(D.website,0,38,49,576,wine)}
 })
 }
 }
}
function butterfly(x,y,s){
 let a=sin(t*17)*.34+.65;
 at(x,y,()=>{for(let j of [-1,1])at(0,0,()=>{
 P('M0 0Q-2 -40 41 -38Q51 -7 18 3Q41 18 16 27Q3 26 0 0Z',ink,2);
 P('M3 -3Q6 -32 34 -31Q33 -8 3 -3M4 2Q30 7 17 21Q8 19 4 2Z','#ff9d18',1);
 E(31,-25,3,3,cream);L(0,-6,7,-17,ink,2)},0,j*a,1);
 E(0,0,4,14,ink,1)},-.42,s)
}
function courier(){
 let u=sat((t-17.28)/3.33),p=ease(.48,1.07,u),z=1.07-p*.52;
 if(!u)return;
 let x=1775-887*(1-(1-sat(u/.58))**1.33)-29*p,y=928-201*p,walk=TAU*(u*6.3),turn=ease(.485,.57,u);
 E(x,y,117*z,19*z,'#49270953',5);
 at(x,y,()=>{
 let step=sin(walk),hop=-Math.abs(cos(walk))*7;
 for(let j of [-1,1]){
 let f=step*j,dx=j*24+f*63*(1-turn),dy=-11-23*Math.max(0,j*cos(walk));
 L(j*24,-155+hop,dx,dy,'#323c54',39,4);
 R(dx-37+turn*13,dy-9,58-12*turn,20,'#502e26',8,3)
 }
 at(0,hop,()=>{
 R(-69,-293,133,164,'#487fa1',32,6);R(-70,-155,136,15,'#283952',7,4);
 E(0,-333,55,59,'#663a28',5);
 if(turn<.55){
 R(-53,-363,68,88,'#ea9b62',24,4);E(-53,-322,11,9,'#e79960',1);E(-37,-334,5,7,ink);E(3,-316,12,13,'#eea470',2);
 R(-159,-254,121,95,'#c08040',3,5);R(-156,-251,86,89,'#eeb263',1,2);R(-125,-252,19,31,cream);R(-146,-218,37,19,ivory,1,1);
 L(14,-256,26,-181,'#416e95',42,4);L(28,-182,-61,-168,'#e79860',31,5);E(-65,-174,20,18,'#f0ad77',3);
 }else{
 L(-58,-244,-81,-188,'#346a90',39,3);L(55,-246,70,-196,'#39779b',38,3);L(44,-279,-45,-159,'#26344b',17,5);
 R(-79,-207,99,74,'#c67b38',8,6);R(-82,-212,103,34,'#de984d',8,3);E(-26,-178,6,6,honey,2)
 }
 P('M-60 -350 Q-60 -402 -3 -405 Q59 -402 58 -350Z','#31577e',4);
 R(-101+turn*40,-355,159-turn*40,14,'#204660',7,3);
 })
 },0,z)
}
