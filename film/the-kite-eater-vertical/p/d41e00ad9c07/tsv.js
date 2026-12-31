'use strict';
// The Kite Eater, vertical (9:16), in the tree service vertical style (made from The Midnight Scratch vertical's kit, as The Sunny Room, The Storm and The View verticals). A text-and-shapes layout in cut wood:
// a live-edge plank, log rounds with growth rings and bark, a tree tag, orange ring arcs and hemlock sprigs,
// carrying the client's own pitch, with The Kite Eater's own 3D paper film seen through them.
// film/ is The Kite Eater's live page (film/the-kite-eater/p/2086f3e9d4ad/) with one line added to film.js
// (window.__film = { cam, R }), so this page can aim the film's own camera and draw it at any size.
// GENERIC down to the line "FILM-SPECIFIC" (copy as is for another tree service film); the shots after it are The Kite Eater's.
// Guide: Drive > For Claude Duet > How to make a Pocket Watch film > Vertical films (9x16), "Tree service vertical style".
const W=1080,H=1920,TAU=Math.PI*2,Q=new URLSearchParams(location.search);
const C=document.getElementById('v'),coarse=matchMedia('(pointer:coarse)').matches&&!navigator.webdriver&&!Q.has('hq');
C.height=coarse?1440:1920;C.width=C.height*9/16;const S=C.height/H;
let g=C.getContext('2d'),T=0,RT=0,CL=null,V=null;
let OFF=.9,DUR=29;   // the film clock starts 0.9 s late (vertical.lead): black to 0.35 s, a fade up to empty paper by 0.9 s, then everything animates in. 29 s long (vertical.duration).
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k,lin=(a,b,t)=>clamp((t-a)/(b-a));
const ease=(a,b,t)=>{const k=lin(a,b,t);return k*k*(3-2*k)},easeT=(a,b)=>ease(a,b,T);
function pop(a,b,t=T){const k=lin(a,b,t);if(k<=0)return 0;if(k>=1)return 1;const c=1.6;return 1+(c+1)*(k-1)**3+c*(k-1)**2}
// smooth through keys [[t,v],...]
function kf(t,K){if(t<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(t<K[i][0])return mix(K[i-1][1],K[i][1],ease(K[i-1][0],K[i][0],t));return K[K.length-1][1]}
// straight lines through keys: the film's own clock for a stretch of the vertical clock
function lk(t,K){if(t<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(t<=K[i][0])return mix(K[i-1][1],K[i][1],lin(K[i-1][0],K[i][0],t));return K[K.length-1][1]}
const rnd=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};

// ---------- the film: The View's own renderer and camera, cropped to any rectangle of its 1600x900 frame
const frameEl=document.getElementById('film');let FW=null,F=null,hook=null;
async function connect(){
 await new Promise(ok=>{const look=()=>{try{const w=frameEl.contentWindow;if(w&&typeof w.renderAt==='function'&&w.__film&&w.filmReady)return ok()}catch(e){}setTimeout(look,60)};look()});
 FW=frameEl.contentWindow;await FW.filmReady;F=FW.__film;
 FW.filmLook={phoneFx:'none',webFx:'none'};   // the truck's own digits stay still: this film's phone bounces and rings on the card
 const cam=F.cam,own=cam.updateProjectionMatrix.bind(cam);
 // renderAt sets the camera, then may update it more than once: apply the change once, to the film's own values
 let df=null,dp=null;cam.updateProjectionMatrix=function(){if(hook){const p=cam.position;if(hook.fov&&cam.fov!==df){cam.fov=Math.atan(Math.tan(cam.fov*Math.PI/360)*hook.fov)*360/Math.PI;df=cam.fov}
  if(!dp||dp[0]!==p.x||dp[1]!==p.y||dp[2]!==p.z){p.x+=hook.dx||0;p.y+=hook.dy||0;p.z+=hook.dz||0;dp=[p.x,p.y,p.z]}}else df=dp=null;own()};
 F.R.setPixelRatio(1);
 // the film's own fades to and from black are drawn with its flat camera: the vertical does its own fades, so skip them
 const draw=F.R.render.bind(F.R);F.R.render=(sc,c)=>{if(!c.isOrthographicCamera)draw(sc,c)}
}
// The film at its own time ft, the part of its frame centred on (cx,cy) and span film pixels wide, drawn w by h.
// adj = {fov, dx, dy, dz} widens or moves the film's camera for this one picture (fov 1.5 = half as wide again).
function film(ft,cx,cy,span,w,h,adj){
 const sh=span*h/w;cx=clamp(cx,span/2,1600-span/2);cy=clamp(cy,sh/2,900-sh/2);
 const pw=Math.max(2,Math.round(w*S)),ph=Math.max(2,Math.round(h*S)),q=pw/span;
 F.R.setSize(pw,ph,false);hook=null;F.cam.setViewOffset(1600*q,900*q,(cx-span/2)*q,(cy-sh/2)*q,pw,ph);
 hook=adj||null;FW.renderAt(clamp(ft,0,30));hook=null;return F.R.domElement
}
function filmAt(x,y,w,h,ft,cx,cy,span,adj){g.drawImage(film(ft,cx,cy,span,w,h,adj),x,y,w,h)}
const fullBleed=(ft,cx,adj)=>filmAt(0,0,W,H,ft,cx,450,506.25,adj);   // the whole 900 height of the film, 506 wide

// ---------- canvases off screen: round windows are cut out there, never with a big clip on the screen canvas
const pads={};
function pad(id){const c=pads[id]||(pads[id]=document.createElement('canvas'));if(c.width!==C.width||c.height!==C.height){c.width=C.width;c.height=C.height}
 const x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.globalAlpha=1;x.clearRect(0,0,c.width,c.height);x.setTransform(S,0,0,S,0,0);x.imageSmoothingQuality='high';return c}
function offscreen(fn,id='off'){const c=pad(id),old=g;g=c.getContext('2d');try{fn()}finally{g=old}return c}
function cutCircle(c,x,y,r){const o=c.getContext('2d');o.setTransform(S,0,0,S,0,0);o.globalCompositeOperation='destination-in';o.beginPath();o.arc(x,y,Math.max(r,0),0,TAU);o.fill();o.globalCompositeOperation='source-over';return c}
function masked(id,x,y,r,fn){if(r<1)return;g.drawImage(cutCircle(offscreen(fn,id),x,y,r),0,0,W,H)}

// ---------- cut wood: colours, shadows and shapes (all tree service verticals use these)
const P={brand:'#2f6a48',dark:'#1d4a38',orange:'#e0662f',orangeD:'#a9461f',sap:'#f4d58e',sapD:'#d9b06a',heart:'#b9814c',bark:'#5b3a24',barkD:'#3a2414',birch:'#f6eedd',birch2:'#eadcbf',cream:'#fff4dc',ink:'#1d3b30',needle:'#2c6146',needle2:'#4f8a5c'};
function shade(d){g.shadowColor='rgba(28,30,18,.36)';g.shadowBlur=d*2.1*S;g.shadowOffsetX=d*.35*S;g.shadowOffsetY=d*.8*S}
function bevel(p,w=5){g.save();g.clip(p);g.lineWidth=w;g.strokeStyle='rgba(255,250,235,.30)';g.translate(-w*.35,-w*.45);g.stroke(p);g.translate(w*.7,w*.9);g.strokeStyle='rgba(0,0,0,.24)';g.stroke(p);g.restore()}
function fillP(p,c,d=8,bv=5){g.save();if(d)shade(d);g.fillStyle=c;g.fill(p);g.restore();if(bv)bevel(p,bv)}
const circ=(x,y,r)=>{const p=new Path2D();p.arc(x,y,Math.max(r,0),0,TAU);return p};
function wobble(x,y,r,amp,seed,n=90){const p=new Path2D();for(let i=0;i<=n;i++){const a=i/n*TAU,k=r+amp*(Math.sin(a*7+seed)*.5+Math.sin(a*13+seed*2.1)*.3+(rnd(seed+i)-.5)*.5);i?p.lineTo(x+Math.cos(a)*k,y+Math.sin(a)*k):p.moveTo(x+Math.cos(a)*k,y+Math.sin(a)*k)}p.closePath();return p}
// growth rings printed on a log face
function rings(x,y,r,col,alpha,seed=3,n=8){g.save();g.globalAlpha*=alpha;g.strokeStyle=col;g.lineWidth=Math.max(1.6,r*.012);const ox=x+r*.07,oy=y-r*.05;
 for(let i=1;i<=n;i++){const rr=r*Math.pow(i/(n+.6),.85);g.stroke(wobble(mix(ox,x,i/n),mix(oy,y,i/n),rr,rr*.025,seed+i*3,60))}g.restore()}
// A log round: bark under the face (the tree style's "darker sheet"), a thin sapwood ring, growth rings.
function logRound(x,y,r,face='brand',s=1){
 const bw=Math.max(8,r*.075),light=face==='sap';
 fillP(wobble(x,y,r,r*.018,x*.01+y*.003),P.bark,10*s,0);
 g.save();g.globalAlpha*=.35;g.strokeStyle=P.barkD;g.lineWidth=2.4;for(let i=0;i<26;i++){const a=i/26*TAU+rnd(i+x)*.1;g.beginPath();g.moveTo(x+Math.cos(a)*(r-bw*.9),y+Math.sin(a)*(r-bw*.9));g.lineTo(x+Math.cos(a+.02)*(r-2),y+Math.sin(a+.02)*(r-2));g.stroke()}g.restore();
 fillP(circ(x,y,r-bw),light?P.sapD:'#e7c48a',0,0);
 const fp=circ(x,y,r-bw-Math.max(3,r*.022));fillP(fp,light?P.sap:P[face]||face,0,4);
 rings(x,y,r-bw-6,light?P.heart:'#123826',light?.45:.38,x*.02);
}
// a quarter of growth rings in orange, glued at a corner
function ringArcs(x,y,r,a0,a1){g.save();shade(4);g.strokeStyle=P.orange;g.lineCap='round';[[r,16],[r-34,10],[r-58,6]].forEach(([rr,w])=>{g.lineWidth=w;g.beginPath();g.arc(x,y,rr,a0,a1);g.stroke()});g.restore()}
// a hemlock sprig: a twig with short flat needles on both sides
function sprig(x,y,a,s=1,seed=1){g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);shade(3);g.strokeStyle='#6b4a2c';g.lineWidth=4;g.lineCap='round';g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(60,-8,120,0);g.stroke();
 for(let i=0;i<14;i++){const t=i/14,px=8+t*110,py=-Math.sin(t*Math.PI)*4,L=mix(24,12,t);[-1,1].forEach(sd=>{g.fillStyle=(i+sd+seed)%3?P.needle:P.needle2;g.save();g.translate(px,py);g.rotate(sd*(1.15+rnd(i*3+sd+seed)*.25));g.beginPath();g.ellipse(L/2,0,L/2,3.6,0,0,TAU);g.fill();g.restore()})}
 g.restore()}
// sawdust flecks scattered in a corner
function sawdust(x,y,w,h,n,seed){g.save();for(let i=0;i<n;i++){const px=x+rnd(seed+i)*w,py=y+rnd(seed+i*1.7)*h,s=3+rnd(seed+i*2.3)*7;g.fillStyle=i%3?P.sapD:P.heart;g.save();g.translate(px,py);g.rotate(rnd(i+seed)*6);g.fillRect(-s/2,-s/3,s,s*.6);g.restore()}g.restore()}
// faint wood grain across a shape
function grain(p,x,y,w,h,col='#0b2a1c',a=.10,seed=2){g.save();g.clip(p);g.globalAlpha*=a;g.strokeStyle=col;g.lineWidth=2.2;for(let i=0;i<Math.ceil(h/26);i++){const yy=y+i*26+rnd(seed+i)*10;g.beginPath();g.moveTo(x,yy);for(let k=1;k<=8;k++)g.lineTo(x+w*k/8,yy+Math.sin(k*1.3+i*.7+seed)*6);g.stroke()}g.restore()}
// The tree tag: a board with clipped corners, a darker board glued under it, a routed groove, two nails and a twine hole.
function tagPath(x,y,w,h,c){const p=new Path2D();p.moveTo(x+c,y);p.lineTo(x+w-c,y);p.lineTo(x+w,y+c);p.lineTo(x+w,y+h-c*.45);p.quadraticCurveTo(x+w,y+h,x+w-c*.45,y+h);p.lineTo(x+c*.45,y+h);p.quadraticCurveTo(x,y+h,x,y+h-c*.45);p.lineTo(x,y+c);p.closePath();return p}
function nail(x,y){g.save();shade(2);g.fillStyle='#4a4a46';g.beginPath();g.arc(x,y,9,0,TAU);g.fill();g.restore();g.fillStyle='#8c8c86';g.beginPath();g.arc(x-2.5,y-2.5,3.5,0,TAU);g.fill()}
function tagCard(x,y,w,h,face=P.brand,under=P.dark,o={}){
 const c=Math.min(46,h*.22);fillP(tagPath(x+9,y+12,w,h,c),under,6,0);const p=tagPath(x,y,w,h,c);fillP(p,face,10,5);grain(p,x,y,w,h,face===P.cream?P.heart:'#08251a',face===P.cream?.18:.12,x+y);
 const q=tagPath(x+16,y+16,w-32,h-32,Math.max(6,c-14));g.save();g.lineWidth=3;g.strokeStyle=face===P.cream?'rgba(120,80,40,.35)':'rgba(255,244,220,.34)';g.stroke(q);g.restore();
 if(o.nails!==false){nail(x+c*.75,y+c*.75);nail(x+w-c*.75,y+c*.75)}
 if(o.hole){g.fillStyle='#24170d';g.beginPath();g.arc(x+w/2,y+26,11,0,TAU);g.fill();g.save();shade(3);g.strokeStyle='#c9a46a';g.lineWidth=5;g.beginPath();g.moveTo(x+w/2,y+26);g.lineTo(x+w/2-28,y-90);g.moveTo(x+w/2,y+26);g.lineTo(x+w/2+28,y-90);g.stroke();g.restore()}
}
// The plank: a tall board with a live (bark) edge, a darker board glued under it.
function plankPath(x,y,w,h,side,seed){const p=new Path2D(),n=40,edge=k=>14*Math.sin(k*5+seed)+8*Math.sin(k*13+seed*2)+5*(rnd(seed+k*40)-.5);
 if(side>0){p.moveTo(x+w,y);p.lineTo(x+w,y+h);for(let i=n;i>=0;i--)p.lineTo(x+edge(i/n),y+h*i/n)}else{p.moveTo(x,y);p.lineTo(x,y+h);for(let i=n;i>=0;i--)p.lineTo(x+w+edge(i/n),y+h*i/n)}p.closePath();return p}
function plank(x,y,w,h,side=1){const sd=side>0?-1:1;fillP(plankPath(x+12*sd,y+10,w,h,side,4),P.dark,8,0);fillP(plankPath(x-24*sd*-1*0,y,w,h,side,4),P.bark,10,0);
 const p=plankPath(side>0?x+20:x,y,w-20,h,side,4.6);fillP(p,P.brand,0,5);grain(p,x,y,w,h,'#08251a',.13,7)}

// ---------- words: Lilita for headlines and names (upright capitals), Round (Nunito 800) for the pitch.
// Each word is stamped on: it lands from a little larger, as if branded on the wood.
const FONT={head:s=>s+'px Lilita',body:s=>'800 '+s+'px Round'};
function layout(str,size,kind,maxW){g.font=FONT[kind](size);const lines=[];let cur=[];for(const w of str.split(' ')){const test=cur.concat(w).join(' ');if(cur.length&&g.measureText(test).width>maxW){lines.push(cur);cur=[w]}else cur.push(w)}if(cur.length)lines.push(cur);return lines}
function fit(str,kind,maxW,maxH,big,small,lh=1.1){for(let s=big;s>=small;s-=2){const lines=layout(str,s,kind,maxW);g.font=FONT[kind](s);if(lines.length*s*lh<=maxH&&lines.every(ws=>g.measureText(ws.join(' ')).width<=maxW))return{size:s,lines,lh:s*lh}}return{size:small,lines:layout(str,small,kind,maxW),lh:small*lh}}
function spread(words,a,b){const wts=words.map(w=>w.length+2),sum=wts.reduce((x,y)=>x+y,0);let acc=0;return wts.map(v=>{const s=mix(a,b,acc/sum);acc+=v;return s})}
function stamp(str,x,y,size,kind,c,start,o={}){
 const dur=o.dur||.3,k=lin(start,start+dur,T);if(k<=0)return 0;g.font=FONT[kind](size);const w=g.measureText(str).width,sc=mix(1.42,1,pop(start,start+dur));
 g.save();g.globalAlpha*=Math.min(1,k*2.2);g.translate(x+w/2,y-size*.34);g.scale(sc,sc);g.rotate((1-k)*-.05);g.translate(-w/2,size*.34);
 if(o.strip){const pd=size*.12;g.save();shade(4);g.fillStyle=o.strip;g.beginPath();g.roundRect(-pd,-size*.86,w+pd*2,size*1.06,6);g.fill();g.restore()}
 g.font=FONT[kind](size);g.textAlign='left';g.textBaseline='alphabetic';g.fillStyle=o.shadow||'rgba(10,30,20,.30)';g.fillText(str,2.5,3.5);g.fillStyle=c;g.fillText(str,0,0);g.restore();return w}
// a block of lines, centred or left aligned, each word stamped at its own time
function block(B,x,y,kind,c,align,times,o={}){let n=0;g.font=FONT[kind](B.size);const sp=g.measureText(' ').width;
 B.lines.forEach((ws,li)=>{g.font=FONT[kind](B.size);const widths=ws.map(w=>g.measureText(w).width),total=widths.reduce((a,b)=>a+b,0)+sp*(ws.length-1);let cx=align==='center'?x-total/2:align==='right'?x-total:x;
  ws.forEach((w,i)=>{const j=n++;stamp(w,cx,y+li*B.lh,B.size,kind,(o.colors&&o.colors[j])||c,times[j],{strip:o.strips&&o.strips[j]});cx+=widths[i]+sp})})}

// ---------- scene changes (tree style): a frame shrinks into a log round and rolls away; the next one opens through spreading rings
function rollOut(fn,a,b,dir=1){
 const k=easeT(a,b);if(k>=1)return;const r=mix(1180,330,ease(0,.55,k)),x=540+dir*ease(.42,1,k)*960,y=mix(960,1020,k),rot=dir*(x-540)/Math.max(r,1)*.9,sc=Math.min(1,Math.max(mix(1,.36,ease(0,.6,k)),2.05*r/W));
 const img=offscreen(fn,'prev');
 if(r<1150){g.save();g.translate(x,y);g.rotate(rot);g.translate(-x,-y);fillP(wobble(x,y,r+r*.07,r*.012,5),P.bark,12,0);g.restore()}
 const cut=offscreen(()=>{g.translate(x,y);g.rotate(rot);g.scale(sc,sc);g.translate(-540,-960);g.drawImage(img,0,0,W,H)},'roll');cutCircle(cut,x,y,r);g.drawImage(cut,0,0,W,H);
 const ra=ease(.15,.6,k);if(ra>0){g.save();g.translate(x,y);g.rotate(rot);g.translate(-x,-y);rings(x,y,r*.98,'#3b2414',.32*ra,11,7);g.restore()}
}
function ringsIn(fn,a,b,x,y){
 const k=easeT(a,b);if(k<=0)return;const r=mix(0,1720,k*k);
 [[70,P.orange,12],[40,P.sap,8],[0,P.bark,16]].forEach(([d,c,w])=>{const rr=r+d*(1-k*.6);if(rr<2)return;g.save();shade(4);g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,rr,0,TAU);g.stroke();g.restore()});
 if(r>2)masked('iris',x,y,r,fn)}

// ---------- paper behind everything, and the finish
let noise=null;
function birch(){g.fillStyle=P.birch;g.fillRect(0,0,W,H);g.save();g.globalAlpha=.07;g.strokeStyle=P.heart;g.lineWidth=2;for(let i=0;i<70;i++){const y=i*28+rnd(i)*12;g.beginPath();g.moveTo(0,y);for(let k=1;k<=6;k++)g.lineTo(W*k/6,y+Math.sin(k+i)*7);g.stroke()}g.restore()}
function finish(){
 if(!noise){noise=document.createElement('canvas');noise.width=noise.height=256;const x=noise.getContext('2d'),I=x.createImageData(256,256);for(let i=0;i<65536;i++){const v=rnd(i*.731)>.5?255:0;I.data.set([v,v,v,rnd(i+.37)*22],i*4)}x.putImageData(I,0,0)}
 g.save();g.globalCompositeOperation='soft-light';g.fillStyle=g.createPattern(noise,'repeat');g.fillRect(0,0,W,H);g.restore();
 const f=Math.max(1-lin(.35,.9,RT),lin(DUR-.66,DUR,RT));if(f>0){g.fillStyle=`rgba(0,0,0,${f})`;g.fillRect(0,0,W,H)}
}
// the client's logo on a cream tag hanging from twine
let logoImg=null;
function logoTag(x,y,w,h,s=1){if(s<=0)return;g.save();g.translate(x+w/2,y);g.scale(s,s);g.translate(-x-w/2,-y);tagCard(x,y,w,h,P.cream,P.sapD,{nails:false,hole:true});
 if(logoImg){const k=Math.min((w-60)/logoImg.width,(h-70)/logoImg.height),lw=logoImg.width*k,lh=logoImg.height*k;g.drawImage(logoImg,x+(w-lw)/2,y+44+(h-50-lh)/2,lw,lh)}g.restore()}







// ======================= FILM-SPECIFIC: The Kite Eater's shots =======================
// Film clock (f) for each stretch of the vertical clock (v). Positions are in the film's 1600x900 frame.
// The Kite Eater (film clock, real times from the recorded voice): 0-1.05 we ride with the girl's red kite high over the park; 1.05 a gust heels it over,
// 1.45 it dives, 2.12 the big shaggy oak swallows it; 2.12-4.3 the camera backs out of the crown and down to the girl, the crown hung with kites;
// 4.15 and 4.6 she tugs, 4.95 a leaf lands on her head, 5.3 she flops on the grass; 5.6 the crew walks in, 7.25 she pops up; 8.1-10.25 the camera rushes
// to the trunk and rises with the climber; cuts at 11.0, 12.0, 13.0, 14.0, 15.0 (each frees a kite); 15.05-16.75 we ride the red kite down into her hands;
// 16.75-20.1 the kids fly their kites over the thinned oak and the long lens follows the red kite over its top; 20.39 the film's match cut to the truck
// (a hard switch: the vertical swaps round windows instead, as The Sunny Room vertical does); the truck leaves at 28.5.
const fHead=v=>lk(v,[[0,0],[2.55,1.1],[2.95,1.62],[3.2,2.12],[4.95,4.3]]);   // the kite-cam, slowed while the line is read; the gust and the dive; the gulp lands on the beat; the pull-back
const fWork=v=>lk(v,[[4.95,4.3],[10.1,9.9]]);    // she tugs, gets a leaf on the head and flops; the crew walks in; up the trunk with the climber
const fSaw=v=>lk(v,[[10.1,9.9],[17.45,16.3]]);   // the climb's end, the five cuts, and the ride down with the red kite
const fPay=v=>lk(v,[[17.45,16.3],[19.4,18.6],[20.52,19.55],[22.3,20.33]]);   // into her hands; the kids launch; the red kite over the top of the oak; it eases into the sky (the film cuts at 20.39)
const fEnd=v=>lk(v,[[21.55,21.9],[26.4,28.45],[28.1,30]]);   // the truck at the park; it leaves on the film's own clock 1.7 s before the end
// a smooth path through keys [[t,v],...] that never stops at a key (Catmull-Rom), so the pans glide
function cr(t,K){const n=K.length;if(t<=K[0][0])return K[0][1];if(t>=K[n-1][0])return K[n-1][1];let i=1;while(t>K[i][0])i++;
 const p0=K[Math.max(0,i-2)],p1=K[i-1],p2=K[i],p3=K[Math.min(n-1,i+1)],u=(t-p1[0])/(p2[0]-p1[0]),dt=p2[0]-p1[0];
 const m1=(p2[1]-p0[1])/(p2[0]-p0[0]||1)*dt,m2=(p3[1]-p1[1])/(p3[0]-p1[0]||1)*dt,u2=u*u,u3=u2*u;
 return (2*u3-3*u2+1)*p1[1]+(u3-2*u2+u)*m1+(-2*u3+3*u2)*p2[1]+(u3-u2)*m2}
const GULP=3.2;   // the oak swallows the red kite, on the vertical clock: the window chomps, the plank jolts, leaves burst out of the crown onto the page
const headX=f=>cr(f,[[0,600],[1.05,600],[1.3,620],[1.62,640],[1.9,760],[2.12,880],[2.6,800],[3.3,860],[4.3,870]]);   // the kite on the window's left third; then the crown; then the oak and the girl at its foot
const headY=f=>cr(f,[[0,540],[1.05,540],[1.3,420],[1.62,390],[2.12,400],[3.3,430],[4.3,450]]);
const workX=f=>cr(f,[[4.3,780],[5.4,800],[6.4,900],[7.3,980],[7.9,930],[8.5,760],[9.0,680],[9.3,615],[9.9,605]]);   // the girl framed right, clear of the log rounds; the crew; then the climber at the trunk
const sawX=f=>cr(f,[[9.5, 614], [9.6, 610], [9.75, 604], [10.0, 601], [10.25, 651], [10.5, 717], [10.6, 672], [10.7, 571], [10.8, 520], [10.9, 503], [11.0, 504], [11.25, 516], [11.5, 521], [11.6, 519], [11.7, 509], [11.9, 479], [12.0, 472], [12.25, 520], [12.4, 581], [12.5, 614], [12.6, 592], [12.7, 543], [12.8, 515], [12.9, 503], [13.0, 502], [13.1, 514], [13.2, 531], [13.3, 538], [13.4, 532], [13.5, 522], [13.6, 517], [13.7, 513], [13.8, 507], [13.9, 495], [14.0, 482], [14.1, 484], [14.2, 503], [14.3, 529], [14.4, 551], [14.5, 557], [14.6, 543], [14.7, 521], [14.8, 504], [14.9, 492], [15.0, 486], [15.1, 492], [15.5, 975], [15.75, 900], [16.0, 960], [16.3, 1010]]);   // the climber's vest held at x 720 on screen (tracked every 0.1 s in the film, then smoothed), then the red kite riding down
const sawY=f=>kf(f,[[15.1,0],[15.3,391],[15.5,509],[16.3,509]]);   // the crop's top at the film's top while he works (he stays above the big log round and the tag), then lower with the kite
const payX=f=>cr(f,[[16.3,1000],[16.75,910],[17.25,820],[17.75,700],[18.5,660],[19.2,660],[19.6,600],[20.33,600]]);   // her catch, then her launch, then up with the red kite

// The film's own big moment on the page: the oak gulps the kite. The window chomps, the plank jolts, and cut-paper leaves burst out of the crown,
// tumble on twos and fall away behind the plank and off the page (none is left on the page to vanish: what is still falling rolls away with the page).
function paperLeaf(x,y,a,s,seed){g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);shade(3);const p=new Path2D();p.moveTo(-34,0);p.quadraticCurveTo(-6,-22,34,0);p.quadraticCurveTo(-6,22,-34,0);p.closePath();
 g.fillStyle=seed%3?P.needle2:'#7fb24f';g.fill(p);g.restore();g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);g.strokeStyle='rgba(20,60,30,.55)';g.lineWidth=2;g.beginPath();g.moveTo(-30,0);g.lineTo(30,0);
 for(let i=-1;i<=1;i++){g.moveTo(i*12,0);g.lineTo(i*12+10,-9);g.moveTo(i*12,0);g.lineTo(i*12+10,9)}g.stroke();g.restore()}
function leafBurst(){const e=T-GULP;if(e<=0)return;const st=Math.floor(T*12)/12-GULP;   // on twos, like the film's own paper
 for(let i=0;i<22;i++){const a=mix(-2.85,-.45,rnd(i*3.1)),sp=mix(520,980,rnd(i*5.7)),ox=300+Math.cos(a)*520,oy=1000+Math.sin(a)*520,ee=Math.max(0,st);
  const drag=1-Math.exp(-ee*2.2),x=ox+Math.cos(a)*sp*drag/2.2+Math.sin(ee*5+i)*38*Math.min(1,ee*2),y=oy+Math.sin(a)*sp*drag/2.2+420*ee*ee;
  if(y>H+80)continue;paperLeaf(x,y,ee*mix(-4,4,rnd(i*7.3))+a,mix(1.5,2.4,rnd(i*1.9))*Math.min(1,e*8),i)}}

function headline(){
 birch();
 const e=T-GULP,jolt=e>0&&e<.5?Math.sin(e*55)*14*(1-e/.5):0,chomp=e>0&&e<.45?Math.sin(e/.45*Math.PI)*(1-e/.45*.4):0;   // the gulp jolts the wood and squashes the window like a bite
 const cx=300,cy=1000,r=560,ft=fHead(T),hadj={fov:1.3};
 const s0=pop(0,.5);if(s0>0){g.save();g.translate(cx+jolt*.6,cy);g.scale(s0*(1+chomp*.05),s0*(1-chomp*.07));g.rotate((1-s0)*-.6+jolt*.0015);g.translate(-cx,-cy);logRound(cx,cy,r+46,'brand');
  masked('head',cx,cy,r,()=>filmAt(cx-r,cy-r,2*r,2*r,ft,headX(ft),headY(ft),720,hadj));g.restore()}
 const d0=ease(.3,.75,T);if(d0>0){g.save();g.globalAlpha=d0;
  sprig(110,1560,-.5,1.25*d0,2);sprig(70,1600,-.15,1.05*d0,5);sprig(330,180,2.9,1.2*d0,4);sprig(250,120,2.5,1.0*d0,7);
  ringArcs(-30,1960,mix(120,260,d0),-Math.PI/2,0);ringArcs(-40,-40,mix(110,250,d0),0,Math.PI/2);sawdust(20,1760,380,140,26,4);sawdust(30,250,400,130,22,21);g.restore()}
 leafBurst();   // behind the plank
 const py=mix(-H-40,0,pop(.12,.62));g.save();g.translate(jolt,py);plank(560,0,520,H,1);
 const hv=V.headline,hl=(hv.text||CL.lines[0].text).toUpperCase().split(' '),hi=hv.strips||hl.map((w,i)=>i).slice(-(hv.highlight||2));
 const B=fit(hl.join(' '),'head',415,980,170,60,1.0);
 const times=hv.wordTimes||spread(hl,.7,2.6),strips=hl.map((w,i)=>hi.includes(i)?P.orange:null),cols=hl.map(()=>P.cream);
 block(B,612,200+B.size*.9,'head',P.cream,'left',times,{strips,colors:cols});
 // the beat: GULP! stamped in sapwood right on the bite, landing big and squashing like a swallow
 const after=(hv.after||'').toUpperCase(),ay=200+B.size*.9+B.lines.length*B.lh+30,A=fit(after,'head',430,Math.min(330,1560-ay),230,60,1.0),at0=hv.afterTime||GULP;
 if(T>at0){const k=lin(at0,at0+.35,T),sq=e>0&&e<.6?Math.sin(e/.6*Math.PI*2)*.08*(1-e/.6):0;g.save();g.translate(612,ay+A.size*.1);g.scale(1+sq,1-sq);g.translate(-612,-ay-A.size*.1);
  block(A,612,ay+A.size*.1+A.size*.86,'head',P.sap,'left',spread(after.split(' '),at0,at0+.05),{});g.restore()}
 logoTag(640,1600,380,250,pop(.3,.7));
 g.restore();
}
function bubbles(){
 const b=V.bubbles,spots=[[290,1330,230],[820,1110,200],[330,1700,200]];
 b.forEach((u,i)=>{const [x,y,r]=spots[i],s=pop(u.from,u.from+.45);if(s<=0)return;g.save();g.translate(x,y);g.rotate((1-s)*.5*(i%2?1:-1));g.scale(s,s);g.translate(-x,-y);
  logRound(x,y,r,'sap');const ir=r-r*.075-14,inner=ir*1.42;
  if(u.small){const N=fit(u.text,'head',inner*1.04,inner*.6,110,30,.98),Sm=fit(u.small,'body',inner*.9,inner*.34,60,18,1.05);const tot=N.lines.length*N.lh+Sm.lines.length*Sm.lh+10,top=y-tot/2;
   block(N,x,top+N.size*.92,'head',P.ink,'center',spread(N.lines.flat(),u.from+.12,u.from+.4),{shadow:'rgba(90,60,30,.25)'});block(Sm,x,top+N.lines.length*N.lh+10+Sm.size*.9,'body',P.orangeD,'center',spread(Sm.lines.flat(),u.from+.3,u.from+.7))}
  else{const N=fit(u.text,'head',ir*1.62,ir*1.3,110,26,.98);const top=y-N.lines.length*N.lh/2;block(N,x,top+N.size*.9,'head',P.ink,'center',spread(N.lines.flat(),u.from+.12,u.from+.12+Math.min(1.4,N.lines.flat().length*.22)))}
  g.restore()})
}
// the park, the whole height of the film, a little wider than its own lens so the girl stands right of the log rounds
function work1(){const f=fWork(T);fullBleed(f,workX(f),{fov:V.workFov||1.15});bubbles()}
function circleText(){
 const ct=V.circleText,str=CL.lines[ct.line].text,a=ct.from||10.5,hold=ct.to||14.1,x=360,y=1500,r=420,s=pop(10.2,10.62)*(1-ease(hold,hold+.5,T));if(s<=0)return;
 g.save();g.translate(x,y);g.scale(s,s);g.translate(-x,-y);logRound(x,y,r,'brand');
 const B=fit(str,'body',r*1.28,r*1.22,90,30,1.1),words=B.lines.flat(),times=spread(words,a,ct.wordsTo||a+2.2),top=y-B.lines.length*B.lh/2+B.size*.86;
 block(B,x+10,top,'body',P.cream,'center',times,{shadow:'rgba(0,0,0,.32)'});g.restore()
}
function card(){
 const c=V.card,a=c.from,b=c.to,s=pop(a,a+.45)*(1-ease(b-.32,b,T));if(s<=0)return;const x=80,y=1290,w=920,h=480;
 g.save();g.translate(x+w/2,y+h/2);g.scale(s,s);g.rotate((1-s)*.08);g.translate(-x-w/2,-y-h/2);tagCard(x,y,w,h);sprig(x+w-40,y+h-10,-2.6,1.1,3);ringArcs(x+w+10,y-10,120,Math.PI*.5,Math.PI);
 const A=fit(c.text,'body',w-150,h*.34,110,30,1.06),Bc=fit(c.cta,'head',w-130,h*.42,150,40,1.0),wa=A.lines.flat(),wb=Bc.lines.flat();
 const w0=c.wordsFrom??.35,w1=c.wordsTo??2.25,ta=spread(wa,a+w0,a+mix(w0,w1,.5)),tb=spread(wb,a+mix(w0,w1,.53),a+w1),top=y+62;
 block(A,x+w/2,top+A.size*.9,'body',P.cream,'center',ta);block(Bc,x+w/2,top+A.lines.length*A.lh+22+Bc.size*.86,'head',P.sap,'center',tb,{strips:wb.map(()=>null)});
 g.restore()
}
// up in the crown with the climber, framed a little closer than the full height (span 440) and high, so he works above the big log round
function work2(){const f=fSaw(T);filmAt(0,0,W,H,f,sawX(f),sawY(f),480,{fov:V.sawFov||1.3})}
// after the rings open: closer on him at the crown's edge, cut by cut, then riding the red kite down to her hands, above the tree tag
function work3(){const f=fSaw(T),z=440;filmAt(0,0,W,H,f,sawX(f),sawY(f),z,{fov:V.sawFov||1.3})}
function payoff(){const f=fPay(T);fullBleed(f,payX(f),{fov:V.payFov||1.15})}
function at(v,fn){const keep=T;T=Math.min(T,v);fn();T=keep}

// The end card. The film cuts straight to the truck, so the payoff's round window rolls off to the right as the truck's rolls in from the left, like two logs:
// the red kite is still out over the oak in the first, and the whole truck is in the second, already framed (no push to the front of the truck and back).
function endWindow(id,x,y,r,rot,draw){if(pads[id])pads[id].width=0;   // a fresh sheet each frame: in Chrome this pad kept the last frame's window through clearRect
 const img=offscreen(()=>{logRound(540,y,r+44,'brand');masked(id+'m',540,y,r,draw)},id);
 g.save();g.translate(x,y);g.rotate(rot);g.translate(-540,-y);g.drawImage(img,0,0,W,H);g.restore()}
function endCard(){
 birch();ringArcs(-20,-20,230,0,Math.PI/2);ringArcs(W+20,H+20,250,Math.PI,Math.PI*1.5);sawdust(700,1830,360,80,20,9);sawdust(0,40,300,120,16,13);
 const L=V.endCard||{},cH=fit(V.card.cta.toUpperCase(),'head',980,250,150,40,.98),/* the log ring keeps 56px clear of the last line of the call to action */low=Math.max(0,(282+cH.size*.88+(cH.lines.length-1)*cH.lh+56-((L.windowY||930)-(L.windowR||370)-52))/2),wy=(L.windowY||930)+low,wr=(L.windowR||370)-low,k=easeT(20.52,21.2),y=mix(960,wy,k),r=mix(1150,wr,k);
 const sw=V.swap||[21.55,22.3],u=easeT(sw[0],sw[1]),dA=u*1100,dB=(1-u)*-1100;
 // the kites over the oak
 if(u<1){const ft=fPay(T),span=mix(506,L.skySpan||640,k),cy=mix(450,L.skyY||380,k),adj={fov:mix(V.payFov||1.15,1,k)};
  const draw=()=>{const Wd=mix(W,2*r,k),Hd=mix(H,2*r,k);filmAt(540-Wd/2,y-Hd/2,Wd,Hd,ft,mix(payX(ft),L.skyX||payX(ft),k),cy,span,adj)};
  if(k<.02)draw();else endWindow('endA',540+dA,y,r,dA/r,draw)}
 // the truck rolls in behind it
 if(u>0){const ft=fEnd(T),adj={fov:L.fov||1.9};endWindow('endB',540+dB,y,wr,dB/wr,()=>filmAt(540-wr,y-wr,2*wr,2*wr,ft,L.cx||800,L.cy||470,L.span||900,adj))}
 logoTag(390,50,300,200,pop(21.0,21.45));
 const hd=V.card.cta.toUpperCase(),Hd=fit(hd,'head',980,250,150,40,.98),hw=Hd.lines.flat();
 if(T>21.2)block(Hd,540,282+Hd.size*.86,'head',P.orange,'center',spread(hw,21.25,21.95),{shadow:'rgba(80,30,10,.25)'});
 const nm=L.name||CL.name,sm=L.small||'',N=fit(nm,'head',940,110,120,36,1.0),Sm=fit(sm,'body',800,60,58,24,1.0),ny=wy+wr+70;
 block(N,540,ny+N.size*.8,'head',P.brand,'center',spread(nm.split(' '),21.7,22.0),{shadow:'rgba(20,40,30,.22)'});
 if(sm)block(Sm,540,ny+N.lines.length*N.lh+Sm.size*.72,'body',P.orangeD,'center',spread(sm.split(' '),21.9,22.2));
 const py=ny+N.lines.length*N.lh+Sm.lines.length*Sm.lh+125;phone(540,py);
 const ut=V.urlTimes||[24.6,25.2],ps=pop(ut[0],ut[0]+.4);if(ps>0){const url=CL.website;g.font=FONT.body(54);const uw=g.measureText(url).width+130,uy=py+100;g.save();g.translate(540,uy);g.scale(ps,ps);const pp=new Path2D();pp.roundRect(-uw/2,-46,uw,92,46);fillP(pp,P.orange,8,4);
  g.fillStyle=P.cream;g.beginPath();g.arc(-uw/2+46,0,24,0,TAU);g.fill();g.fillStyle=P.orange;g.beginPath();g.moveTo(-uw/2+37,-10);g.lineTo(-uw/2+57,0);g.lineTo(-uw/2+37,10);g.fill();
  g.font=FONT.body(54);g.textAlign='center';g.fillStyle=P.cream;g.fillText(url,24,19);g.restore()}
}
// the phone number: each digit lights up orange and hops in turn, silently (client.json vertical.digits; no tones on phone numbers)
function phone(x,y){const num=CL.phone,D=V.digits||[];if(T<(D[0]||22)-.5)return;const sz=132;g.font=FONT.head(sz);const w=g.measureText(num).width;let cx=x-w/2,di=0;
 const show=pop((D[0]||22)-.5,(D[0]||22)-.1);g.save();g.globalAlpha*=clamp(show*1.5);
 for(const ch of num){const cw=g.measureText(ch).width;let hop=0,lit=0;if(/\d/.test(ch)){const at=D[di++]??99,u=lin(at,at+.42,T);hop=u>0&&u<1?Math.sin(u*Math.PI)*28:0;lit=u>0?Math.max(0,1-lin(at+.25,at+.9,T)):0}
  g.fillStyle='rgba(10,30,20,.25)';g.fillText(ch,cx+3,y+4-hop);g.fillStyle=lit>0?mixHex(P.ink,P.orange,lit):P.ink;g.fillText(ch,cx,y-hop);cx+=cw}g.restore()}
function mixHex(a,b,k){const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=p(a),B=p(b);return'rgb('+A.map((v,i)=>Math.round(mix(v,B[i],k))).join(',')+')'}

function frameV(){
 if(T<0){birch();return}
 if(T<5.55){if(T>=4.95){work1();rollOut(headline,4.95,5.55,1)}else headline();return}
 if(T<10.7){if(T>=10.1){work2();circleText();rollOut(work1,10.1,10.7,-1);return}work1();return}
 if(T<17.45){if(T<12.85){work2();ringsIn(work3,12.35,12.85,360,1500)}else work3();circleText();card();return}
 if(T<20.52){if(T<18.05){at(17.45,work3);ringsIn(payoff,17.45,18.05,V.payRings?.[0]??540,V.payRings?.[1]??700)}else payoff();card();return}
 endCard()
}
// ---------- player
window.duration=29;
window.renderAt=async t=>{RT=clamp(+t,0,DUR);T=RT-OFF;g.setTransform(S,0,0,S,0,0);g.imageSmoothingQuality='high';g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);frameV();finish();window.now=RT};
window.filmReady=(async()=>{
 [CL]=await Promise.all([fetch('film/client/client.json').then(r=>r.json()),document.fonts.load('80px Lilita'),document.fonts.load('800 80px Round')]);V=CL.vertical;
 if(V.lead!=null)OFF=V.lead;if(V.duration)window.duration=DUR=V.duration;if(CL.brand)P.brand=CL.brand;if(CL.brandDark)P.dark=CL.brandDark;
 logoImg=await new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src='film/client/logo.png'});
 await connect();await window.renderAt(+(Q.get('t')||0))})();
let playing=false,t0=0,start=0;
function tick(){if(!playing)return;const t=start+(performance.now()-t0)/1000;if(t>=DUR){playing=false;window.renderAt(DUR);return}window.renderAt(t);requestAnimationFrame(tick)}
function toggle(){if(!F)return;if(playing){playing=false;return}playing=true;start=(window.now||0)>=DUR-.1?0:(window.now||0);t0=performance.now();tick()}
C.addEventListener('click',toggle);addEventListener('keydown',e=>{if(e.code==='Space'){e.preventDefault();toggle()}});
if(Q.has('play'))window.filmReady.then(toggle);
