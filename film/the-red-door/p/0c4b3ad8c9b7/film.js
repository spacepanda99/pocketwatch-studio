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
// Shadows grow and shrink with their piece, so paper looks the same however close the camera is.
function cast(d){let k=1;if(d){const m=g.getTransform();k=Math.hypot(m.a,m.b)/1.25}
 g.shadowColor=d?'#1c1220a6':'transparent';g.shadowOffsetX=d*.88*k;g.shadowOffsetY=d*1.24*k;g.shadowBlur=d*1.29*k}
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
 R(-320,-60,2240,1160,grad(0,555,'#62bbce','#b8e3da','#ffebbd'));
 for(let [x,y,s] of [[140,125,1],[1260,85,.7],[1510,240,1.1],[448,158,.5],[-170,205,.8],[1790,120,.75]])at(x,y,()=>P('M-151 0 Q-140 -40 -86 -39 C-72 -106 36 -117 61 -53 Q109 -64 126 -23 Q158 -24 181 0Z',ivory,6),0,s);
 for(let j of [-1,1])at(800+810*j,225,()=>{R(-210,120,425,400,'#dfa776',0,5);P('M-255 131L-12 -12L255 131Z','#478080',6);for(let i of [-1,1])R(113*i-38,161,76,133,'#f9dfaf',0,3);bush(0,290,228,115,cool,130,46)});
 for(let j of [-1,1])bush(800+1010*j,500,170,150,cool,110,46);
}
function porch(){
 cast(6);g.drawImage(porchPlate,0,0,1600,900);cast(0)
 for(let s of [-1,1])for(let i=0;i<14;i++)plant(800+378*s-105+16*i,601,10+5*rnd(),one(petals))
}
function yard(){
 R(0,560,1600,340,grad(560,340,'#558247','#9cbb49','#c6cf68'));
 for(let i=0;i<820;i++){let x=rnd()*1600,y=615+rnd()*295;L(x,y,x+rnd()*9-5,y-4-rnd()*7,one(['#b3ca5b','#639547','#e3e98d']),2)}
 P('M629 735H971L1113 900H487Z','#6e6043');
 for(let i=0;i<5;i++)at(800,745+29*i+3*i*i,()=>P('M-175 0H175L198 39H-198Z',i%2?'#efcf9e':'#f9deb3',3),0,1+i*.172,1+i*.168);
 for(let s of [-1,1])at(800,0,()=>{
 P('M800 691L250 634 Q169 703 217 774 Q363 861 800 774Z','#754328',7);
 for(let i=0;i<260;i++){let x=242+rnd()*550;R(x,709+rnd()*71,5+rnd()*11,4,one(['#a96034','#633920','#cc8042']),2)}
 },0,s,1)
}
function garden(){
 for(let j of [-1,1]){
 let X=n=>800+n*j;
 for(let i=0;i<4;i++)bush(X(336+i*154),686,97+i*11,[47,73,138,196][i]+rnd()*24,i%2?cool:greens,135,26);
 for(let i=0;i<7;i++)sprig(X(310+i*85),750,54+rnd()*63,(rnd()-.5)*1.2,cool);
 for(let i=0;i<34;i++)plant(X(223+i*18+rnd()*15),733+sin(i*.43)*13+rnd()*55,rnd()*12+11,one(petals));
 for(let i=0;i<8;i++)sprig(X(236+i*76),787,38+rnd()*16,(rnd()-.5)*1.65,greens,3)
 }
}
// Lawn and front walk.
function lawn(){
 R(-320,560,2240,640,grad(560,340,'#558247','#9cbb49','#c6cf68'));
 for(let i=0;i<1900;i++){let x=rnd()*2240-320,y=615+rnd()*560;L(x,y,x+rnd()*9-5,y-4-rnd()*7,one(['#b3ca5b','#639547','#e3e98d']),2)}
 P('M629 735H971L1290 1200H310Z','#6e6043');
 for(let i=0;i<10;i++)at(800,745+29*i+3*i*i,()=>P('M-175 0H175L198 39H-198Z',i%2?'#efcf9e':'#f9deb3',3),0,1+i*.172,1+i*.168);
}
// One planting bed, drawn once for each side of the steps. n runs outward from the front door.
const BED='M296 640L298 758C330 806 420 832 520 822C630 811 712 772 742 690L735 640Z';
function rim(k){ // the front edge of the bed as a curve, k from 0 to 1
 const p=k<.5?[[298,758],[330,806],[420,832],[520,822]]:[[520,822],[630,811],[712,772],[742,690]],u=k<.5?k*2:k*2-1,v=1-u;
 return [0,1].map(i=>v**3*p[0][i]+3*v*v*u*p[1][i]+3*v*u*u*p[2][i]+u**3*p[3][i])}
function bed(side){
 seed=700+side;
 P(BED,'#623723',6);
 g.save();g.clip(new Path2D(BED));
 for(let i=0;i<3000;i++){if(i%240===0)flush();const x=296+rnd()*450,y=690+rnd()*138;at(x,y,()=>R(0,0,2+rnd()*8,1.5+rnd()*2.3,one(['#99532d','#66341e','#b66735','#7b4026','#4a2d21']),.7,.5),rnd()-.5)}
 g.restore();
 // Edging stones follow the curve, laid from the steps outward.
 const pts=[];for(let i=0;i<=200;i++)pts.push(rim(i/200));
 let run=0,next=14;
 for(let i=1;i<pts.length;i++){
  const [x,y]=pts[i],[a,b]=pts[i-1];run+=Math.hypot(x-a,y-b);
  if(run>=next){next+=27.5;const n=Math.round(next/27.5),ang=Math.atan2(y-b,x-a)*.55;
   at(x,y-6,()=>{R(-13,0,27,22,'#b88866',2.2,1.3);R(-13.5,-3,27,19,n%2?'#efd59d':'#ffe2ac',2,1.4)},ang)}
 }
 flush();
}
function hedge(side){
 seed=90+side*7;
 for(let i=0;i<4;i++){bush(372+i*128,[664,650,636,622][i],82+i*12,[56,74,104,140][i],i%2?cool:greens,135,26);flush()}
 for(let i=0;i<9;i++)sprig(330+i*52,744-3*(i%2),44+rnd()*44,(rnd()-.5)*1.1,i%2?greens:cool);
}
function beds(){
 const wide=880/cam.z;
  for(const side of [0,1])if(side?cam.x+wide>1040:cam.x-wide<560)at(800,0,()=>{
  region('bed'+side,250,430,670,430,2.2,()=>{hedgeAndBed(side)})
 },0,side?1:-1,1);
 // Close to the soil, a sharper copy of the right-hand bed fades in over itself.
 const sharp=ease(2.2,2.7,cam.z);
 if(sharp>0)alpha(sharp,()=>at(800,0,()=>region('bed-near',260,560,390,290,4.6,()=>hedgeAndBed(1))));
}
function hedgeAndBed(side){bed(side);hedge(side)}
// Flowers in small drifts. Each drift is one cut-out that unfolds from the soil.
const drifts=[0,1].map(side=>Array.from({length:15},(_,i)=>{
 const row=i%3,k=(i+.5)/15,n=322+k*380;
 const y=[752,772,790][row]-(k>.72?(k-.72)*150:0)-(k<.1?14:0);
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
// Planted by hand first, then the rest of the garden opens outward from that flower.
const PLANT=[1262,771];
function flowers(){
 for(const side of [0,1])for(const d of drifts[side]){
  const x=800+(side?1:-1)*d.n;
  if(side&&Math.abs(x-PLANT[0])<34)continue;
  const wait=side?Math.abs(x-PLANT[0])/330:.95+(d.n-300)/620,a=sat((t-15.34-wait)/.62);
  if(a<=0)continue;
  const pop=1-(1-a)**3+.34*sin(PI*a)*a,h=150*d.size;
  at(x,d.y+4,()=>g.drawImage(drift(d),-h/2,-h*.96,h,h),(1-a)*.5*(d.i%2?1:-1)+.012*sin(t*1.7+d.i),mix(.25,1,pop),pop)
 }
}
// Separate paper letters with a shared cut edge. Draw the backing for the
// whole line first, so the edge never covers a neighbouring letter.
function titleLine(words,starts,y,size,face,hero){
 g.save();
 g.font='900 '+size+'px '+face;g.textAlign='center';g.textBaseline='alphabetic';
 g.lineJoin='round';
 const tracking=hero?size*.036:0;
 const widths=words.map(w=>g.measureText(w).width+tracking*(w.length-1)),gap=size*(hero?.33:.27);
 const width=widths.reduce((a,b)=>a+b)+gap*(words.length-1);
 const scale=Math.min(1,(hero?970:1300)/width);
 let pen=-width/2;
 const parts=[];
 words.forEach((word,i)=>{
  let prefix='';
  for(const chr of hero?[...word]:[word]){
   const left=g.measureText(prefix).width,advance=g.measureText(chr).width;
   prefix+=chr;
   const x=pen+g.measureText(prefix).width-advance/2+tracking*(prefix.length-1);
   const n=parts.length,sign=n%2?1:-1;
   const u=sat((t-starts[i]-(hero?left/size*.075:0))/(hero?.39:.27));
   const out=ease(3.05+n*.025,3.35+n*.025);
   const pop=1-(1-u)**3+sin(PI*u)*u*(hero?.39:.33);
   const rise=(hero?123:67)*(1-pop)-out*out*124;
   parts.push({chr,x,dy:rise+(hero?-14:24)*(x/width)**2*4,
    angle:sign*(1-pop)*.43+sign*out*.25+(hero?-.065:.105)*x/(width/2),
    s:pop*(1-out)});
  }
  pen+=widths[i]+gap
 });
 g.translate(800,y);g.scale(scale,scale);
 for(let pass=0;pass<3;pass++)for(const {chr,x,dy,angle,s} of parts){
  if(s<.005)continue;
  at(x,dy-size*.35,()=>{
   if(pass<2){
    g.strokeStyle=pass?ivory:ink;g.lineWidth=size*(pass?.153:.181);
    if(!pass)cast(hero?8:5);
    g.strokeText(chr,0,size*(pass?.35:.397))
   }else{
    if(hero){
     g.fillStyle='#81232c';g.fillText(chr,0,size*.383);
     g.fillStyle=grad(-size*.4,size*.75,'#fa633e','#da3028','#ad1725')
    }else g.fillStyle=ink;
    g.fillText(chr,0,size*.35)
   }
  },angle,s,s*(1+.09*sin(PI*Math.min(s,1))))
 }
 g.restore();
 if(hero)for(const side of [-1,1]){
  const a=ease(side<0?1.88:2.18,side<0?2.32:2.62)*(1-ease(3.15,3.51));
  if(a>0)at(800+side*(width*scale/2+85),y-38,()=>{
   leaf(0,0,134,56,.45,greens[4]);leaf(0,0,111,51,1.32,cool[3]);
   leaf(0,0,85,39,2.15,greens[3]);daisy(0,0,49,ivory,4*a)
  },side*(a-1)*.85,side*a,a)
 }
}
function openingTitle(){
 const [lead,hero]=D.ribbon.map(line=>line.split(/\s+/));
 const spanish=D.lang==='es';
 titleLine(lead,spanish?[.16,.46,.87,1.07,1.42,1.57]:[.36,.66,.91,1.02,1.16,1.29,1.61,1.77],508,80,'Round',false);
 titleLine(hero,spanish?[1.72,2.22]:[1.89,2.14],742,211,'Garden',true)
}
// One camera for the whole film. Keys are [time, x, y, zoom, roll]; the path between them is
// smooth in position and speed, so the camera never jumps and never stops dead.
const KEYS=[
 [0,800,503,3.12,.012],[2.62,802,500,2.95,0],[4.35,705,522,2.2,-.010],[5.75,618,546,1.84,0],
 [7.3,640,550,1.88,.004],[8.85,672,560,1.95,.004],[9.2,700,566,1.96,.006],
 [9.85,985,648,1.86,.020],[10.55,1248,702,1.92,.002],[11.9,1266,720,2.06,0],
 [13.0,1262,745,4.0,-.006],[14.95,1262,747,4.2,.006],[15.42,1262,745,4.12,.006],
 [17.5,800,450,1,0],[17.9,800,450,1,0],[19.2,800,563,1,0],[30,800,563,1,0]];
const slopes=KEYS.map((_,i)=>[0,1,2,3].map(c=>{
 if(!i||i===KEYS.length-1)return 0;
 const v=q=>c===2?1/KEYS[q][3]:KEYS[q][[1,2,0,4][c]],h0=KEYS[i][0]-KEYS[i-1][0],h1=KEYS[i+1][0]-KEYS[i][0],d0=(v(i)-v(i-1))/h0,d1=(v(i+1)-v(i))/h1;
 if(d0*d1<=0)return 0;const a=2*h1+h0,b=h1+2*h0;return (a+b)/(a/d0+b/d1)}));
let cam={x:800,y:450,z:1,roll:0};
function look(time){
 let i=0;while(i<KEYS.length-2&&time>KEYS[i+1][0])i++;
 const h=KEYS[i+1][0]-KEYS[i][0],u=sat((time-KEYS[i][0])/h),u2=u*u,u3=u2*u;
 const [x,y,w,roll]=[0,1,2,3].map(c=>{const v=q=>c===2?1/KEYS[q][3]:KEYS[q][[1,2,0,4][c]];
  return (2*u3-3*u2+1)*v(i)+(u3-2*u2+u)*h*slopes[i][c]+(3*u2-2*u3)*v(i+1)+(u3-u2)*h*slopes[i+1][c]});
 return {x,y,z:1/w,roll}
}
// Paper stands at different depths. near>0 is closer to the lens and slides past faster; near<0 is behind.
const depth=(near,z=cam.z)=>z*(1-near)/(1-near*z);
function plane(near,fn){
 if(near*cam.z>.9)return;const s=depth(near);
 g.save();g.translate(800,450);g.rotate(cam.roll);g.scale(s,s);g.translate(-cam.x,-cam.y);fn();g.restore()
}
const BEDS=.03,SHRUB=.045,NEAR=.16;
function world(){
 // Layers that are completely covered by a nearer one are left out, so phones have less to draw.
 const high=477/cam.z,wide=848/cam.z,inside=cam.x-wide>225&&cam.x+wide<1375,top=cam.y-high,bottom=cam.y+high;
 if(top<580&&!(inside&&top>262))plane(-.5,()=>region('sky',-320,-60,2240,760,1.25,sky));
 plane(0,()=>{
  if(!(inside&&bottom<700))region('lawn',-320,560,2240,640,1.5,lawn);
  layer('house',0,0,1600,900,porch,2.2)
 });
 plane(BEDS,()=>{beds();if(t>15.3)flowers()});
}
// The overgrown shrub, the first gardener and the shears keep one coordinate space of their own.
function reveal(){
 plane(SHRUB,()=>at(240/1.74,503/1.74,()=>{shrubs();if(t>4.46)pruning()},0,1/1.74))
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
// Each cutting owns the twigs and foliage from one simulator limb. Draw
// the same cached piece on the stem and in the fall, rotating about the cut.
const snips=[
 {x:1040,y:542,time:5.74,scale:1.12,tint:0},
 {x:1263,y:553,time:6.75,scale:1.13,tint:1},
 {x:1044,y:791,time:7.78,scale:1.17,tint:1},
 {x:1263,y:795,time:8.80,scale:1.17,tint:0}
];
function shrubLimb(tint){
 const palette=tint?greens:cool;
 layer('simulator-limb'+tint,-249,-491,498,521,()=>at(249,491,()=>{
  for(const branch of shrubData.wood)for(let i=1;i<branch.length;i++){
   const [x,y,r]=branch[i-1],[nextX,nextY]=branch[i];
   L(x*2.18,y*3.25,nextX*2.18,nextY*3.25,palette[1],Math.max(2,1.8*r),1)
  }
  // The inner leaves form a dense crown. They leave with their own limb.
  for(const [x,y,w,h] of [[0,-298,133,130],[-76,-326,93,83],[74,-323,101,89],[0,-221,126,65],[0,-165,103,58],[-55,-178,69,55],[57,-177,75,58]])
   E(x,y,w,h,palette[1],5);
  for(let i=0;i<9;i++){
   const angle=-1.45+i*.36;
   leaf(82*sin(angle),-145+33*cos(angle),72,39,angle+PI,palette[2+i%4])
  }
  // The folded paper leaves follow the simulator's point and orientation.
  for(const [x,y,a,c] of shrubData.leaves){
   const size=79+(c%3)*8;
   leaf(x*2.35,y*3.25,size,size*.53,a,palette[1+c%5])
  }
 }),1.5)
}
function shrubs(){
 // The upper growth shares the lower stem until that stem is cut.
 for(let side=0;side<2;side++){
  const upper=snips[side],lower=snips[side+2];
  const tip=t<lower.time?upper:lower;
  L(lower.x+26,850,tip.x,tip.y,'#513e31',16,4);
  L(lower.x+24,845,tip.x,tip.y,'#8c754c',5);
  if(t>=tip.time)E(tip.x,tip.y,7,4,'#e4c389',1)
 }
 for(const [index,cut] of snips.entries()){
  const fall=t-cut.time;
  if(fall>=.85)continue;
  const age=Math.max(0,fall);
  const tip=cut.y;
  const dir=index%2?1:-1;
  at(cut.x+dir*240*age,tip+1550*age*age,()=>shrubLimb(cut.tint),dir*age*2.7,cut.scale,cut.scale)
 }
}
function pruning(){
 const index=snips.findIndex((cut,i)=>i===snips.length-1||t<(cut.time+snips[i+1].time)/2);
 const cut=snips[index],next=snips[index+1]??cut;
 const travel=next===cut?0:ease(cut.time+.18,(cut.time+next.time)/2);
 const prev=snips[index-1];
 // Travel to each marked twig and close the blades at the detachment time.
 const approach=prev?ease((prev.time+cut.time)/2,cut.time-.19):ease(4.67,5.47);
 const startX=prev?mix(prev.x,cut.x,.48):cut.x-248;
 const startY=prev?mix(prev.y,cut.y,.48):cut.y+34;
 const open=.035+.24*(1-ease(cut.time-.20,cut.time)+ease(cut.time+.03,cut.time+.20));
 const x=-572*ease(9.0,10.0)+mix(mix(startX,cut.x,approach),mix(cut.x,next.x,.48),travel)-232;
 const y=mix(mix(startY,cut.y,approach),mix(cut.y,next.y,.48),travel);
 const walk=ease(4.46,5.40)-1.3*ease(9.0,10.0);
 const ox=x-282-440*(1-walk),oy=Math.min(448,y-196);
 at(ox,oy,()=>{
  const handle=x-ox-152*cos(open),v=y-oy;
  arm(51,98,handle,v-152*sin(open),false,false);
  at(0,0,()=>worker(false,Math.abs(t-7.79)<.059),.06);
  shears(x-ox,v,open);
  glove(handle,v-152*sin(open),open);
  arm(-43,123,handle,v+152*sin(open),false,true)
 })
}
// Second gardener. He is already raking when the camera finds him, and leaves dragging the last leaves along.
const RAKE=[1276,720],RS=1/1.95;
const strokes=[[9.78,10.80,500],[10.80,11.80,552]];
function rakeHead(time){
 const i=time<strokes[1][0]?0:1,[a,b,lane]=strokes[i],p=sat((time-a)/(b-a)),v=ease(.16,.83,p),off=ease(11.74,12.85,time);
 if(time<a){const r=ease(9.0,9.72,time);return {x:828-398*r,y:lane-78*sin(PI*r),v:1-r,p:0,off:0}} // reaching out for the first stroke
 if(i===0&&p>.83){const r=ease(.83,1,p);return {x:828-398*r,y:mix(lane,strokes[1][2],r)-70*sin(PI*r),v:1-r,p,off}} // lifting back for the second
 return {x:430+398*v+off*760,y:lane+24*sin(PI*sat(p/.83)),v,p,off}
}
const litter=Array.from({length:30},(_,i)=>{seed=9000+i*77;for(let k=0;k<4;k++)rnd();const lane=i%2;
 return {x:430+rnd()*390,y:(lane?604:552)+rnd()*42,lane,a:rnd()*TAU,len:26+rnd()*15,c:i%5===0?'#efb23f':i%5===1?'#d9772f':one(greens.slice(2)),gap:rnd()*34}});
function litterAt(l,time){ // a leaf waits until the tines reach it, then rides in front of them
 const [a,b]=strokes[l.lane],p=sat((time-a)/(b-a));
 let x=l.x;if(p>.16)x=Math.max(x,430+398*ease(.16,.83,p)+18+l.gap);
 x+=ease(11.74,12.85,time)*760;return [x,l.y+3*sin(x*.05+l.a),l.a+(x-l.x)*.013]
}
// A few leaves from the last cut catch the air. The camera follows them down to the bed.
const drifting=[[8.80,10.28,610,560,.9],[8.86,10.42,520,622,-1],[8.92,10.5,700,585,1.2],[8.84,10.35,748,640,-.7],[8.98,10.6,575,600,.8],[8.90,10.2,470,570,1.1]];
function toRake(X,Y){return [800+(X-RAKE[0])/RS,450+(Y-RAKE[1])/RS]}
function raking(){
 plane(BEDS,()=>at(...RAKE,()=>{g.translate(-800,-450);
  const [sx,sy]=toRake((1230+240)/1.74,(640+503)/1.74);
  const h=rakeHead(t);
  for(const l of litter){const [x,y,a]=litterAt(l,t);leaf(x,y,l.len,l.len*.52,a,l.c,2)}
  for(const [i,[from,to,tx,ty,spin]] of drifting.entries()){
   if(t<from)continue;const k=sat((t-from)/(to-from)),e=k*(1.5-.5*k);
   let x=mix(sx+i*17-40,tx,e),y=mix(sy-60*(i%3),ty,k*k*.75+k*.25)-120*sin(PI*k)*(1-k)+20*sin(k*13+i)*(1-k),a=spin*(1-k)*7+i;
   const lane=ty>598?1:0,m=strokes[lane];if(k===1||t>m[0]+.25){const [q]=litterAt({x:tx,y:ty,lane,a:0,gap:i*7},t);if(k===1)x=q}
   leaf(x,y,48,26,a+.7*sin(k*11+i)*(1-k),i%2?greens[4]:cool[4],3)
  }
  if(t<13.4){
   const {v,p,off}=h,s=h.x,y=h.y,ox=1064-45*(1-v)+off*760,oy=244+9*cos(p*TAU)+10*Math.abs(sin(off*9));
   at(ox,oy,()=>{
    at(0,0,()=>worker(true,Math.abs(t-11.2)<.06),.22-.13*v);
    let dx=ox-s,dy=y-oy;const ax=135,ay=58;
    L(ax,ay,dx,dy,'#8b4e27',32,5);L(ax-4,ay-4,dx-5,dy-6,'#f2b969',19);
    L(dx,dy,dx,dy+21,ink,18,3);R(dx-133,dy+7,266,21,teal,10,5);
    for(let j=-5;j<=5;j++)L(dx+j*24,dy+17,dx+j*24+7,dy+61,ink,10,3);
    for(let f of [.68,.14])arm(f>.5?83:-57,130,mix(ax,dx,f),mix(ay,dy,f),true,f<.5)
   },0,-1,1)
  }
 },0,RS))
}
// The barrow with the clippings stands closest to the lens, so it slides across as the camera travels.
function barrowArt(){
 L(520,250,790,205,'#8b4e27',24,6);L(520,246,790,201,'#e0a45c',12);R(735,186,84,28,ink,14,4);
 for(const [x,y,k,a,q] of [[250,262,0,-.9,.30],[480,262,1,.85,.32],[330,250,1,-.35,.34],[415,254,0,.3,.36],[372,276,1,0,.36],[205,268,1,-1.25,.2],[548,272,0,1.25,.22]])at(x,y,()=>shrubLimb(k),a,q);
 L(520,420,600,560,'#8b4e27',24,5);
 P('M130 236H610L520 470H240Z','#1c6f68',10);P('M130 236H610L599 270H143Z','#2c988a',5);R(116,222,508,26,honey,12,5);
 E(210,512,76,76,ink,8);E(210,512,52,52,'#849990',3);
 for(let i=0;i<6;i++)L(210,512,210+48*cos(i*TAU/6),512+48*sin(i*TAU/6),ink,7);E(210,512,17,17,honey,2);
 L(210,512,320,440,ink,20,4)
}
function barrow(){
 if(t<3||t>13.2)return;
 plane(NEAR,()=>region('barrow',690,668,375,270,2.4,()=>at(1055,680,barrowArt,0,-.43,.43)))
}
// Gloves set the first flower. Its own space is centred on the planting spot.
const PS=1/4.6;
function planting(){
 if(t<12.5)return;
 plane(BEDS,()=>at(...PLANT,()=>{g.translate(-800,-560);
  const f=1-(1-sat((t-12.5)/1.85))**2.4,q=ease(14.30,14.9),up=ease(15.0,15.75),y=mix(-640,694,f),dig=ease(560,690,y);
  if(dig>0)E(800,560,mix(60,176,dig),mix(12,44,dig)*(1-.0*q),'#301f19',4);
  g.save();g.beginPath();g.rect(-400,-1600,2400,2173);g.clip();
  at(800,y,()=>layer('plug',-330,-560,660,570,()=>at(330,560,()=>{seed=58;
   P('M-122 -159H122L87 0H-87Z','#44251a',8);
   for(let i=-1;i<=1;i++)plant(i*74,-122,i?71:104,i?petals[2]:ivory);
   for(let j of [-1,1])sprig(j*52,-103,142,j*.92,cool)}),1.25),.047*sin(t*5)*(1-q));
  g.restore();
  if(dig>0)at(800,576,()=>{seed=77;E(0,-7,191*dig,47*q,'#683820',3);for(let i=0;i<70;i++){const u=rnd(),v=rnd(),c=one(['#96502b','#a86538','#79432a']);R((mix(150,0,q)+u*mix(70,185,q))*(i%2?1:-1)*mix(.55,1,dig),-v*(30+q*26)*dig,30*dig,13*dig,c,5,2)}});
  if(up<1)for(let j of [-1,1])at(800,0,()=>{
   const a=145+73*sin(q*PI)+560*up,b=y-142-q*9-760*up;
   at(a,b,()=>layer('sleeve',-90,-120,1870,240,()=>at(90,120,()=>cuff(1680,0,0,0,'#1b7367',150,13)),1),Math.atan2(-1050,1300));glove(a,b,2.65-.32*q,2)
  },0,j,1)
 },0,PS))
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
function wheel(){
 for(let i=0;i<26;i++)at(0,0,()=>R(-10,-122,22,12,'#172832',2),i*TAU/26);
 for(let [r,c] of [[118,'#1c2f36'],[95,'#31494e'],[86,'#132b34'],[71,ivory],[56,'#acbbaa'],[39,'#627c78'],[29,'#fbbe39']])E(0,0,r,r,c,3);
 for(let k=0;k<6;k++)E(cos(k*TAU/6)*48,sin(k*TAU/6)*48,5,5,ink,1)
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
// The camera settles on the finished house, then eases down to the curb as the truck rolls in.
function truck(end){
 const tilt=(cam.y-450)/113,curb=210*(1-tilt);
 if(t<17.95)return;
 at(0,curb,()=>{
  R(0,690,1600,212,'#617276');R(0,690,1600,45,'#e4d2aa',2,5);
  for(let j=0;j<6;j++)R(322*j-46,859,176,8,'#efdfaa',2)
 });
 const arrive=sat((t-18.0)/(end-18.0)),depart=sat((t-28.37)/1.64);
 const v=1610*(1-arrive)**2*(1+.7*arrive)-1730*depart**2;
 if(v<1600){
 E(800+v,801+curb,730,37,'#172a2b91',12);
 at(v,curb,()=>{
 const bounce=3*sin(23*arrive)*(1-arrive)+3*sin(13*depart)*depart;
 at(0,bounce,()=>{
 layer('truck',0,0,1600,900,chassis);
 text(D.name,1025,328,60,801,ink,'Garden',1.4);
 L(655,363,1395,363,'#db9d45',3);
 responsive(D.phone,1025,422,106,812,ink,true);
 responsive(D.website,1025,500,63,770,wine,false);
 });
 for(let x of [312,1252])at(x,692,()=>layer('tire',-132,-132,264,264,()=>at(132,132,wheel),1.6),v/122);
 });
 }
}
// One butterfly joins the last story picture to the truck: flower, front door, then the flowers on the rack.
const FLIGHT=[[14.65,1420,640],[15.42,1263,702],[15.85,1262,701],[16.55,1120,560],[17.5,905,560],[18.7,700,470],[19.7,880,250]];
function butterflyFlight(){
 if(t<14.65)return;
 let i=0;while(i<FLIGHT.length-2&&t>FLIGHT[i+1][0])i++;
 const p=q=>FLIGHT[Math.max(0,Math.min(FLIGHT.length-1,q))],u=sat((t-p(i)[0])/(p(i+1)[0]-p(i)[0])),c=k=>{
  const a=p(i-1)[k],b=p(i)[k],d=p(i+1)[k],e=p(i+2)[k];return .5*(2*b+(d-a)*u+(2*a-5*b+4*d-e)*u*u+(3*b-a-3*d+e)*u**3)};
 const rest=i===1?1:0,s=depth(BEDS),air=1-rest*(1-Math.abs(2*u-1)**6);
 let x=800+(c(1)-cam.x)*s+14*sin(t*3)*air,y=450+(c(2)-cam.y)*s+12*sin(t*5)*air;
 const go=ease(19.2,22.6),a=ease(26,28.4);
 x=mix(x,1094,go)-394*a;y=mix(y,68+19*sin(t*3)*(1-go),go)-70*sin(go*PI)-224*a;
 butterfly(x,y,mix(.73,.82,go)*cam.z**.45,rest?.35:1)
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
function butterfly(x,y,s,speed=1){
 let a=speed<1?.72+.2*sin(t*6):sin(t*17)*.34+.65;
 at(x,y,()=>{for(let j of [-1,1])at(0,0,()=>{
 P('M0 0Q-2 -40 41 -38Q51 -7 18 3Q41 18 16 27Q3 26 0 0Z',ink,2);
 P('M3 -3Q6 -32 34 -31Q33 -8 3 -3M4 2Q30 7 17 21Q8 19 4 2Z','#ff9d18',1);
 E(31,-25,3,3,cream);L(0,-6,7,-17,ink,2)},0,j*a,1);
 E(0,0,4,14,ink,1)},-.42,s)
}
