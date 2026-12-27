'use strict';
// The Red Door, vertical (9:16). A text-and-shapes layout: paper panels, circles and cards in the
// client's color carry the client's own pitch, and The Red Door's paper scenes sit inside them.
// base.js is The Red Door's live film.js, unchanged. This file only frames its scenes.
const W=1080,H=1920;
const coarse=matchMedia('(pointer:coarse)').matches&&!navigator.webdriver&&!opt.has('hq');
screenC.height=coarse?1440:1920;screenC.width=screenC.height*9/16;
const S=screenC.height/H,HI=coarse?1.35:2.2;
let T=0,off=null,brand='#4d7b2b',brandDark='#345a1c';

// Sharper paper for close framing: bake The Red Door's layers at a higher scale.
const _bake=bake;
bake=function(key,w,h,fn,s=1.25){
 if(s===1)return _bake(key,w,h,fn,s);
 let s2=Math.min(Math.max(s,HI*s/1.25),Math.max(s,2.2)),m=s2/1.25;
 return _bake(key,w,h,()=>{let c=g,o=c.setTransform.bind(c);c.setTransform=(a,b,cc,d,e,f)=>o(a*m,b*m,cc*m,d*m,e*m,f*m);try{fn()}finally{delete c.setTransform}},s2)
};
// Keep paper shadows the same size relative to the paper at any zoom.
const _cast=cast;
cast=d=>{if(!d)return _cast(0);let m=g.getTransform();_cast(d*Math.hypot(m.a,m.b)/1.2)};

const easeT=(a,b)=>ease(a,b,T);
function pop(a,b,time=T){let k=sat((time-a)/(b-a));if(k<=0)return 0;let c=1.6;return 1+(c+1)*(k-1)**3+c*(k-1)**2}
function view(x0,y0,k,cx,cy,fn){g.save();g.translate(x0,y0);g.scale(k,k);g.translate(-cx,-cy);fn();g.restore()}
function scene(rd,fn){let keep=t;t=rd;seed=45;fn();t=keep}
function circlePath(x,y,r){let p=new Path2D();p.arc(x,y,Math.max(r,0),0,TAU);return p}
function ring(x,y,r,w,a0,a1,c,d=6){let p=new Path2D();p.arc(x,y,r,a0,a1);p.arc(x,y,r-w,a1,a0,true);p.closePath();fill(p,c,d)}
function dots(x,y,dx,dy,cols,rows,gap,c,maxR){
 g.fillStyle=c;
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
  let f=1-Math.hypot(i/cols,j/rows)/1.05;if(f<=0)continue;
  g.beginPath();g.arc(x+dx*(i*gap+(j%2)*gap/2),y+dy*j*gap*.87,maxR*f,0,TAU);g.fill()
 }
}
// Chrome can blacken a whole on-screen canvas when a big paper tile is drawn through a large
// clip, so round windows are drawn on their own canvas and cut out there instead.
const pads={};
function pad(id){let c=pads[id]=pads[id]||document.createElement('canvas');if(c.width!==screenC.width||c.height!==screenC.height){c.width=screenC.width;c.height=screenC.height}
 let x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.clearRect(0,0,c.width,c.height);x.setTransform(S,0,0,S,0,0);x.imageSmoothingQuality='high';return c}
function offscreen(fn,id='off'){let c=pad(id),old=g;g=c.getContext('2d');fn();g=old;return c}
function masked(id,x,y,r,fn){
 if(r<1)return;
 let c=offscreen(fn,id),o=c.getContext('2d');o.globalCompositeOperation='destination-in';o.fillStyle='#000';o.beginPath();o.arc(x,y,r,0,TAU);o.fill();o.globalCompositeOperation='source-over';
 g.drawImage(c,0,0,W,H)
}
// A whole frame shrinks away inside a circle (the Short's scene change).
function shrinkOut(fn,a,b,x1,y1){
 let k=easeT(a,b),r=mix(1180,0,k**.9),x=mix(540,x1,k),y=mix(960,y1,k),sc=mix(1,.34,k);
 sc=Math.min(1,Math.max(sc,2.05*r/W));
 if(r<2)return;
 let img=offscreen(fn,'prev');
 fill(circlePath(x,y,r),cream,12);
 masked('shrink',x,y,r,()=>{g.translate(x,y);g.scale(sc,sc);g.translate(-540,-960);g.drawImage(img,0,0,W,H)})
}
// A new frame opens out of a growing circle.
function irisIn(fn,a,b,x,y){
 let k=easeT(a,b),r=mix(0,1250,k*k);if(r<2)return;
 fill(circlePath(x,y,r),cream,14);
 masked('iris',x,y,r,fn)
}

// Words: laid out once, then each one rises in on its own time.
function layout(str,size,weight,maxW){
 g.font=weight+' '+size+'px Round';
 let lines=[],cur=[];
 for(let w of str.split(' ')){let test=cur.concat(w).join(' ');if(cur.length&&g.measureText(test).width>maxW){lines.push(cur);cur=[w]}else cur.push(w)}
 if(cur.length)lines.push(cur);return lines
}
function spread(words,a,b){
 let wts=words.map(w=>w.length+2),sum=wts.reduce((x,y)=>x+y,0),acc=0;
 return wts.map(v=>{let s=mix(a,b,acc/sum);acc+=v;return s})
}
function word(str,x,y,size,weight,c,align,start,skew=-.17,dur=.26){
 let k=easeT(start,start+dur);if(k<=0)return;
 alpha(k,()=>at(x,y+(1-k)*size*.55,()=>{
  g.transform(1,0,skew,1,0,0);g.font=weight+' '+size+'px Round';g.textAlign=align;g.textBaseline='alphabetic';
  g.fillStyle='#0c2a1a40';g.fillText(str,2.5,3.5);g.fillStyle=c;g.fillText(str,0,0)
 }))
}
// A block of words, left or right aligned, revealed in reading order.
function block(lines,x,y,size,weight,lh,c,align,times){
 let n=0;g.font=weight+' '+size+'px Round';let sp=g.measureText(' ').width;
 lines.forEach((ws,li)=>{
  let widths=ws.map(w=>{g.font=weight+' '+size+'px Round';return g.measureText(w).width});
  let total=widths.reduce((a,b)=>a+b,0)+sp*(ws.length-1),cx=align==='right'?x-total:x;
  ws.forEach((w,i)=>{word(w,cx,y+li*lh,size,weight,c,'left',times[n++]);cx+=widths[i]+sp})
 })
}

// ---------- 1. The headline: a tall paper panel and a round window on the house
function headline(){
 let v=D.vertical.headline,all=D.lines[0].text.toUpperCase().split(' '),hl=all.splice(all.length-v.highlight);
 let size=74,lines;
 for(;size>40;size-=2){lines=layout(all.join(' '),size,900,368);g.font='900 '+size+'px Round';if(lines.length<=5&&g.measureText(hl.join(' ')).width<340)break}
 let times=v.wordTimes||spread(all.concat(hl),D.lines[0].from,D.lines[0].to-.3),lh=size*1.08,y0=1010-(lines.length+1)*lh/2;
 block(lines,48,y0,size,900,lh,ivory,'left',times);
 // The last words sit on a red paper strip, the color of the door.
 let ts=times.slice(times.length-hl.length),k=pop(ts[0]-.05,ts[0]+.3);
 if(k>0){
  g.font='900 '+size+'px Round';let w=g.measureText(hl.join(' ')).width,y=y0+lines.length*lh+lh*.25;
  at(48+w/2+6,y-size*.36,()=>R(-w/2-22,-size*.68,w+44,size*1.36,wine,8,8),-.045,k);
  let sp=g.measureText(' ').width,x=48;
  hl.forEach((s,i)=>{word(s,x+4,y,size,900,ivory,'left',ts[i]);g.font='900 '+size+'px Round';x+=g.measureText(s).width+sp})
 }
}
function shot1(){
 R(0,0,W,H,grad(0,H,'#fff6dc','#ffefc8'));
 // Logo tab on the paper, as the Short keeps its logo at the top
 let lk=easeT(.15,.6);
 alpha(lk,()=>at(764,150-40*(1-lk),()=>{R(-262,-92,524,184,ivory,26,7);badgeLogo(0,0,452,150)}));
 // The round window: the red door, then the bushes close in over it
 let c=pop(.05,.75),r=478*c,cx=636,cy=1050;
 if(r>1){
  fill(circlePath(cx,cy,r),cream,13);
  let prog=easeT(2.35,4.45),k=mix(1.48,1.86,easeT(0,4.6)),fx=mix(842,800,easeT(0,4.6));
  masked('door',cx,cy,r,()=>scene(3.75+T,()=>view(cx,cy,k*c,fx,452,()=>home(1,450,false,prog))));
  ring(cx,cy,r+3,10,0,TAU,'#fff8e2',4)
 }
 // A honey ring rolls in at the bottom right
 at(1080,1920,()=>ring(0,0,262,58,PI,1.5*PI,honey,7),-1.2*(1-easeT(.6,1.4)));
 dots(1030,1250,-1,1,7,9,34,brand+'88',8*easeT(.8,1.3));
 // The panel slides in from the left
 let px=-470*(1-easeT(0,.42));
 at(px,0,()=>{
  R(0,-20,446,H+40,honey,0,7);R(0,-20,432,H+40,brand,0,10);
  dots(408,24,-1,1,12,10,30,brandDark,8.5);dots(24,1896,1,-1,12,10,30,brandDark,8.5);
  headline()
 })
}

// ---------- 2. Pruning, with three bubbles of the client's pitch
function bubble(x,y,r,b){
 let k=pop(b.from,b.from+.5);if(k<=0)return;
 at(x,y,()=>{
  E(0,0,r,r,brand,10);ring(0,0,r-14,4,0,TAU,'#ffffff30',0);
  let n=Math.floor(sat((T-b.from-.12)/.45)*(b.text.length+(b.small||'').length+1));
  if(b.small){
   text(b.text.slice(0,n),0,-26,82,r*1.6,ivory,'Garden',2);
   text(b.small.slice(0,Math.max(0,n-b.text.length-1)),0,48,36,r*1.66,'#ffd36a','Round',1)
  }else{
   let lines=layout(b.text,50,900,r*1.45),lh=56,y0=-(lines.length-1)*lh/2;
   let m=n;lines.forEach((ws,i)=>{let s=ws.join(' '),part=s.slice(0,Math.max(0,m));m-=s.length+1;
    at(0,y0+i*lh,()=>{g.transform(1,0,-.17,1,0,0);text(part,0,0,50,r*1.7,ivory,'Round',1.2)})})
  }
 },0,k)
}
function shot2(){
 let p=sat((T-4.5)/5.0),rd=Math.floor(mix(5.91,9.66,p)*12)/12;
 scene(rd,()=>view(540,960,2.1334,mix(470,850,ease(.05,1,p)),450,pruning));
 let b=D.vertical.bubbles;
 bubble(318,1190,196,b[0]);bubble(760,1395,176,b[1]);bubble(352,1630,182,b[2]);
}

// ---------- 3. Edging and planting, with the pitch in a big circle
function circleText(){
 let ln=D.lines[D.vertical.circleText.line],k=pop(9.5,10.05)*(1-easeT(14.15,14.45));
 if(k<=0)return;
 at(232,1672,()=>{E(0,0,440,440,brand,12);dots(300,-330,-1,1,6,6,30,brandDark,7)},0,k);
 if(k<.98)return;
 let lines=layout(ln.text,46,700,438),times=spread(ln.text.split(' '),Math.max(ln.from,9.95),ln.to-.5).map(s=>Math.max(s,10));
 block(lines,64,1388,46,700,57,ivory,'left',times)
}
function work3(time){
 if(time<12)scene(Math.floor(mix(9.66,12.88,sat((time-9.45)/2.55))*12)/12,()=>view(540,960,2.1334,mix(1010,1060,sat((time-9.45)/2.55)),450,tending));
 else scene(Math.floor(mix(12.88,16.58,sat((time-12)/4.55))*12)/12,()=>view(540,960,mix(2.2,2.3,sat((time-12)/4.6)),800,452,planting))
}
function card(){
 let c=D.vertical.card,ln=D.lines[c.line],k=pop(c.from,c.from+.45)*(1-easeT(c.to-.28,c.to));
 if(k<=0)return;
 let parts=ln.text.match(/[^.!?]+[.!?]*/g).map(s=>s.trim()),words=ln.text.split(' ');
 let blocks=parts.map(s=>layout(s,56,800,820)),hgt=blocks.reduce((a,b)=>a+b.length*66,0)+(blocks.length-1)*30+110,top=1780-hgt;
 at(540,top+hgt/2,()=>{
  R(-470,-hgt/2,940,hgt,brand,44,12);
  ring(-470,-hgt/2,150,40,PI,1.5*PI,honey,6);
  ring(470,hgt/2,150,40,0,PI/2,honey,6);
 },0,k,k);
 if(k<.97)return;
 let times=spread(words,Math.max(ln.from,c.from+.35),Math.min(ln.to,c.to-.55)),n=0,y=top+55+46;
 blocks.forEach((lines,i)=>{block(lines,960,y,56,800,66,ivory,'right',times.slice(n));n+=parts[i].split(' ').length;y+=lines.length*66+30})
}
function shot3(){
 work3(T);
 if(T>=11.6&&T<12.4)irisIn(()=>work3(12),11.75,12.25,232,1672);
 // the honey bar along the bottom, as in the Short
 R(W*(1-easeT(9.8,10.25))+W*easeT(14.1,14.4),1868,W,52,honey,0,7);
 circleText();card()
}

// ---------- 4. The payoff: the red door again, and someone finds it
function payoffView(x0,y0,k,cy){scene(T,()=>view(x0,y0,k,800,cy,()=>home(1,450,true)))}
function shot4(){payoffView(540,960,mix(2.6,2.2,easeT(16.55,20.5)),mix(476,452,easeT(16.55,20.5)))}

// ---------- 5. End card: the payoff shrinks into a circle and the truck pulls up in it
function smallTruck(v){
 E(800+v,846,330,18,'#172a2b80',10);
 at(800+v-336,500,()=>{
  layer('truck',0,0,1600,900,chassis);badgeLogo(1025,440,760,290);
  for(let x of [312,1252])at(x,692,()=>wheel(v/50));
 },0,.42)
}
function endCard(){
 let end=20.52,k=easeT(end,end+.8);
 R(0,0,W,H,grad(0,H,'#fff6dc','#ffefc8'));
 at(0,0,()=>ring(0,0,300,64,0,PI/2,honey,8),0,easeT(end+.3,end+.9));
 at(1080,1920,()=>ring(0,0,300,64,PI,1.5*PI,honey,8),0,easeT(end+.4,end+1));
 dots(1040,40,-1,1,8,8,32,brand+'99',8*easeT(end+.5,end+1));dots(40,1880,1,-1,8,8,32,brand+'99',8*easeT(end+.5,end+1));
 let r=mix(1180,420,k),cx=540,cy=mix(960,808,k),zk=mix(2.2,1.06,k),ly=mix(452,560,k);
 fill(circlePath(cx,cy,r),cream,14);
 masked('end',cx,cy,r,()=>scene(T,()=>view(cx,cy,zk,800,ly,()=>{
  home(1,450,true);
  alpha(easeT(end+.05,end+.5),()=>{R(-400,700,2400,600,'#617276');R(-400,700,2400,40,'#e4d2aa',2,5);for(let j=-2;j<8;j++)R(322*j-46,862,176,9,'#efdfaa',2)});
  let v=960*(1-easeT(end+.35,end+1.45))**1.4-2200*sat((T-28.37)/1.64)**2,bob=3*sin((T-end)*14)*(1-easeT(end+1.2,end+2));
  at(0,bob,()=>smallTruck(v))
 })));
 ring(cx,cy,r+3,11,0,TAU,'#fff8e2',4);
 // logo, name, phone and website: the swap slots
 let a=easeT(end+.55,end+1.05);
 alpha(a,()=>at(540,200-50*(1-a),()=>{R(-274,-98,548,196,ivory,28,8);badgeLogo(0,0,478,160)}));
 let b=easeT(end+.7,end+1.2);
 alpha(b,()=>at(0,40*(1-b),()=>{
  text(D.name,540,1330,70,980,ink,'Garden',1.4);
  L(200,1388,880,1388,'#db9d45',3);
  responsive(D.phone,540,1490,132,960,ink,true);
 }));
 let c=pop(end+.95,end+1.45);
 if(c>0)at(540,1660,()=>{
  R(-430,-66,860,132,honey,66,8);E(-364,0,48,48,brand,3);
  P('M-388 -4L-338 -26L-360 24L-364 4Z',ivory,2);
 },0,c);
 if(c>.98)responsive(D.website,578,1664,60,700,ink,false)
}

function frameV(){
 if(T<4.5)shot1();
 else if(T<9.45){shot2();if(T<5.12)shrinkOut(shot1,4.5,5.12,600,1150)}
 else if(T<16.55){shot3();if(T<10.07)shrinkOut(shot2,9.45,10.07,330,1500)}
 else if(T<20.52){if(T<17.2){shot3();irisIn(shot4,16.55,17.2,540,760)}else shot4()}
 else endCard()
}
function finishV(){
 g.save();g.resetTransform();g.globalCompositeOperation='overlay';g.globalAlpha=.3;g.fillStyle=g.createPattern(bake('grain',512,512,grain,1),'repeat');g.fillRect(0,0,screenC.width,screenC.height);g.restore();
 let v=g.createRadialGradient(540,900,380,540,960,1250);v.addColorStop(0,'#61370000');v.addColorStop(1,'#35172c40');R(0,0,W,H,v);
 alpha(1-easeT(0,.19)+easeT(29.34,29.88),()=>R(0,0,W,H,'black'))
}
window.duration=30;
window.renderAt=function(seconds){
 T=30*sat(seconds/30);t=T;seed=45;
 g.setTransform(S,0,0,S,0,0);g.imageSmoothingQuality='high';
 R(0,0,W,H,ink);frameV();finishV()
};
let playingV=false,startV=0,rafV;
function toggleV(){
 if(playingV){cancelAnimationFrame(rafV);playingV=false;window.onplaystate&&onplaystate(false);return}
 if(T>=29.98)T=0;
 playingV=true;startV=performance.now()-T*1000;window.onplaystate&&onplaystate(true);
 (function tick(){renderAt((performance.now()-startV)/1000);window.onframe&&onframe(T);if(T<30)rafV=requestAnimationFrame(tick);else{playingV=false;window.onplaystate&&onplaystate(false)}})()
}
window.toggleFilm=toggleV;window.seekFilm=s=>{let was=playingV;if(was)toggleV();renderAt(s);if(was)toggleV()};
window.filmTime=()=>T;window.filmPlaying=()=>playingV;
window.filmReady=(async()=>{
 D=await (await fetch('client/'+(opt.get('lang')==='es'?'es':'client')+'.json')).json();
 brand=D.brand||brand;
 porchPlate=new Image();porchPlate.src='house.webp';
 flora=new Image();flora.src='folds.webp';
 mark=new Image();mark.src='client/'+D.logo;
 await Promise.all([porchPlate.decode(),flora.decode(),mark.decode(),document.fonts.load('900 64px Garden'),document.fonts.load('900 64px Round'),document.fonts.load('700 64px Round')]);
 for(let time of [1,3,6,8,10.5,13,15,18,22,25])renderAt(time);
 renderAt(opt.has('t')?Number(opt.get('t')):1.9);
 if(!window.noClick){screenC.onclick=toggleV;window.onkeydown=e=>{if(e.code==='Space'){e.preventDefault();toggleV()}}}
 if(opt.has('play'))toggleV()
})();
