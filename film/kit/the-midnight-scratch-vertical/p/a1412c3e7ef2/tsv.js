'use strict';
// The Midnight Scratch, vertical (9:16), in the tree service vertical style (made from The Sunny Room vertical's kit, as The Storm vertical and The View vertical). A text-and-shapes layout in cut wood:
// a live-edge plank, log rounds with growth rings and bark, a tree tag, orange ring arcs and hemlock sprigs,
// carrying the client's own pitch, with The Midnight Scratch's own 3D paper film seen through them.
// film/ is The Midnight Scratch's live page (film/the-midnight-scratch/p/fe04ce201f14/) with one line added to film.js
// (window.__film = { cam, R }), so this page can aim the film's own camera and draw it at any size.
// GENERIC down to the line "FILM-SPECIFIC" (copy as is for another tree service film); the shots after it are The Midnight Scratch's.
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
// the player's download of all the files (film/player.js): this page takes its own from it
 const own=async u=>{try{return parent!==window&&parent.filmPack?await parent.filmPack(u):null}catch{return null}};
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




// ======================= FILM-SPECIFIC: The Midnight Scratch's shots =======================
// Film clock (f) for each stretch of the vertical clock (v). Positions are in the film's 1600x900 frame.
// The Midnight Scratch (film clock, with the recorded voice's timing): 0.3-4.0 night, the girl wide awake in her little bed, twigs scratching at the frosty glass;
// 4.05 the big gust drags the branch across the glass; 4.3 she yanks the quilt over her head, the lump trembles, 4.8 and 6.4 she peeks with her flashlight;
// 5.4 Dad comes in and looks up at the branch; 7.0-8.2 dawn as the camera pushes out through the glass; 8.84 the side of the house (a hard switch in the film,
// hidden by its whip: the vertical opens it with its own rings); 9.0 the crew; cuts at 10.3, 11.1, 11.9, 12.95, 13.75; 14.25 she waves and the crew waves back;
// 15.0-15.9 dusk and snow, the camera pushes to her glowing window; 16.2 (after the film's dip to black, which the vertical skips) she sleeps through the snowstorm;
// 20.1 out through the glass and across to the truck in the fresh snow (20.8); the truck leaves at 28.5.
const fHead=v=>lk(v,[[0,.6],[2.95,3.9],[3.25,4.05],[4.95,5.5]]);   // wide awake; the beat word is scratched in; the gust lands as it finishes, then she dives under the quilt
const fRoom=v=>lk(v,[[4.95,5.5],[6.2,6.6],[7.4,8.1],[8.6,8.7]]);    // Dad looks up at the branch, the lump peeks with its flashlight, then dawn and out through the glass
const fSide=v=>lk(v,[[8.1,8.86],[17.45,15.38]]);   // one steady pace (0.7x): the crew comes, the pole saw's five cuts, she waves, the camera eases in on her at the glass (the film's dusk at 15.45 is left out: the payoff's rings open from her)
const fPay=v=>lk(v,[[17.45,16.3],[20.52,19.4]]);   // she sleeps right through the storm
const fEnd=v=>lk(v,[[20.52,19.4],[21.6,20.82],[26.4,28.45],[28.1,30]]);   // out through the glass to the truck; it leaves on the film's own clock 1.7 s before the end
const headX=v=>kf(v,[[0,1060],[2.95,1080],[3.5,960],[4.95,960]]),headY=v=>kf(v,[[0,520],[2.95,520],[3.5,450],[4.95,450]]);
const roomX=f=>kf(f,[[5.5,720],[6.6,700],[7.3,640],[7.9,660],[8.35,820],[8.7,860]]);   // Dad stays on the right, clear of the first log round, and leaves the frame as the camera passes his shoulder
const sideX=f=>kf(f,[[8.86,1080],[9.6,1000],[10.25,640],[11.8,450]]);   // her at the glass, then the pole saw and the limb it is cutting
const sawX=f=>kf(f,[[11.8,400],[13.0,360],[14.0,360],[14.3,700],[14.7,1080],[15.38,1120]]);   // the sawyer's face and his pole at each cut, then across to her at the glass for the wave
const sawY=f=>kf(f,[[11.8,440],[14.0,440],[14.7,500],[15.38,525]]);   // her face held above the tree tag
const payX=f=>kf(f,[[16.3,860],[16.8,920],[17.4,960],[18.0,1060],[18.6,1120],[19.4,1120]]);   // her sleeping face as the camera pulls back from the bed
const GUST=3.25;   // the gust, on the vertical clock: the twigs' shadow sweeps across the page, the wood jolts, and the claw drags gouges into the plank

// The film's own big moment on the page: the moon throws the bare twigs' shadow across the birch paper (swaying on twos), and at the gust it sweeps across.
function twig(x,y,a,len,w,d,seed){g.save();g.translate(x,y);g.rotate(a);g.lineCap='round';g.lineWidth=w;g.beginPath();g.moveTo(0,0);const bend=(rnd(seed)-.5)*.5;g.quadraticCurveTo(len*.5,len*bend*.3,len,len*bend*.1);g.stroke();
 if(d>0)for(let i=0;i<3;i++){const u=.35+i*.22;g.save();g.translate(len*u,len*bend*.25*u);twig(0,0,(i%2?1:-1)*(.45+rnd(seed+i)*.4),len*(.42-i*.06),w*.6,d-1,seed*1.7+i*3.1);g.restore()}g.restore()}
function twigShadow(k,sweep){if(k<=0)return;const st=Math.floor(T*12),sw=Math.sin(st*.9)*.03+(rnd(st)-.5)*.02;g.save();g.globalCompositeOperation='multiply';g.globalAlpha=.3*k;g.filter='blur(5px)';g.strokeStyle='#3c4a72';
 g.translate(-80,-120);g.rotate(sw+sweep*.9);twig(0,0,.55,720,26,3,2.3);twig(0,40,.95,560,20,3,5.1);twig(30,0,.25,640,18,2,7.7);g.restore();
 g.save();g.globalCompositeOperation='multiply';g.fillStyle=`rgba(70,86,140,${.12*k})`;g.fillRect(0,0,W,H);g.restore()}   // a cold moonlit wash on the paper
// claw marks dragged across the plank by the gust: pale sapwood gouges with a dark lip, drawn in as the branch drags
function gouges(k,top){if(k<=0)return;[[1050,0,640,300],[1060,80,660,380],[1066,170,690,460]].map(q=>[q[0],q[1]+top,q[2],q[3]+top]).forEach(([x0,y0,x1,y1],i)=>{const u=clamp(k*1.25-i*.12);if(u<=0)return;const x=mix(x0,x1,u),y=mix(y0,y1,u);
  g.save();g.lineCap='round';g.strokeStyle='rgba(8,30,20,.45)';g.lineWidth=12;g.beginPath();g.moveTo(x0+2,y0+5);g.quadraticCurveTo((x0+x)/2+40,(y0+y)/2-40,x+2,y+5);g.stroke();
  g.strokeStyle=P.sap;g.lineWidth=7;g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo((x0+x)/2+40,(y0+y)/2-40,x,y);g.stroke();g.strokeStyle='rgba(255,250,230,.6)';g.lineWidth=2;g.stroke();g.restore()})}
// the beat line, scratched into the wood a letter at a time in the film's own scratched hand (Rock Salt), shivering on twos
function scratchRows(str,maxW,maxH){let s=170;const rows=()=>{g.font=s+'px Scrawl';const L=[];let cur='';for(const w of str.split(' ')){const t=cur?cur+' '+w:w;if(cur&&g.measureText(t).width>maxW){L.push(cur);cur=w}else cur=t}if(cur)L.push(cur);return L};
 let L=rows();while(s>40&&(L.length*s*1.3>maxH||L.some(l=>g.measureText(l).width>maxW))){s-=4;L=rows()}return{s,L,h:L.length*s*1.3}}
function scratchLine(R,x,y,a,b){const{s,L}=R,n=L.join('').length;let k=0;g.font=s+'px Scrawl';g.textBaseline='alphabetic';
 L.forEach((line,li)=>{let cx=x;for(const ch of line){const at=mix(a,b,k/n),e=T-at;k++;g.font=s+'px Scrawl';const cw=g.measureText(ch).width;if(e>0&&ch!==' '){const j=Math.floor(T*12)+k*13,sh=(rnd(j)-.5)*2.2,sv=(rnd(j+.5)-.5)*2.2,gr=pop(at,at+.12);
   g.save();g.translate(cx+cw/2+sh,y+li*s*1.3+sv);g.rotate((rnd(j+.25)-.5)*.05);g.scale(mix(.4,1,gr),mix(.4,1,gr));g.globalAlpha*=clamp(e*8);
   g.fillStyle='rgba(6,28,18,.6)';g.fillText(ch,-cw/2+3,4);g.fillStyle=P.sap;g.fillText(ch,-cw/2,0);g.fillStyle='rgba(255,250,230,.45)';g.fillText(ch,-cw/2-1.2,-1.2);g.restore()}cx+=cw}})}

function headline(){
 birch();
 const e=T-GUST,jolt=e>0&&e<.5?Math.sin(e*55)*14*(1-e/.5):0;   // the gust jolts the wood
 twigShadow(ease(.25,1.3,T)*(1-ease(4.0,4.95,T)*.4),ease(GUST-.05,GUST+.3,T)-ease(GUST+.3,GUST+1.2,T)*.85);
 const cx=300,cy=1000,r=560,ft=fHead(T),hadj={fov:1.3};
 const s0=pop(0,.5);if(s0>0){g.save();g.translate(cx+jolt*.6,cy);g.scale(s0,s0);g.rotate((1-s0)*-.6+jolt*.0015);g.translate(-cx,-cy);logRound(cx,cy,r+46,'brand');
  masked('head',cx,cy,r,()=>filmAt(cx-r,cy-r,2*r,2*r,ft,headX(T),headY(T),720,hadj));g.restore()}
 const d0=ease(.3,.75,T);if(d0>0){g.save();g.globalAlpha=d0;
  sprig(110,1560,-.5,1.25*d0,2);sprig(70,1600,-.15,1.05*d0,5);sprig(330,180,2.9,1.2*d0,4);sprig(250,120,2.5,1.0*d0,7);
  ringArcs(-30,1960,mix(120,260,d0),-Math.PI/2,0);ringArcs(-40,-40,mix(110,250,d0),0,Math.PI/2);sawdust(20,1760,380,140,26,4);sawdust(30,250,400,130,22,21);g.restore()}
 const py=mix(-H-40,0,pop(.12,.62));g.save();g.translate(jolt,py);plank(560,0,520,H,1);
 const hl=CL.lines[0].text.toUpperCase().split(' '),hv=V.headline,hi=hv.strips||hl.map((w,i)=>i).slice(-(hv.highlight||2));
 const B=fit(hl.join(' '),'head',415,900,170,60,1.0);
 const times=hv.wordTimes||spread(hl,.7,2.6),strips=hl.map((w,i)=>hi.includes(i)?P.orange:null),cols=hl.map(()=>P.cream);
 block(B,612,230+B.size*.9,'head',P.cream,'left',times,{strips,colors:cols});
 const after=hv.after||'',ay=230+B.size*.9+B.lines.length*B.lh+30;
 const SR=scratchRows(after,440,1480-ay);gouges(ease(GUST,GUST+.35,T),Math.min(1120,ay+SR.h+50));   // the gouges sit in the bare wood under the words
 scratchLine(SR,600,ay+SR.s,hv.afterTime||2.45,(hv.afterTime||2.45)+(hv.afterDur||.7));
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
function room(){const f=fRoom(T);fullBleed(f,roomX(f),{fov:kf(f,[[7.1,1.35],[7.65,1]])})}   // a little wider in the room, so Dad stands clear of the log rounds; back to the film's own lens outside, where the lawn ends
const RINGS=[8.1,8.6];   // dawn through the leaves opens on the side of the house, from her window there
function work1(){if(T<RINGS[1]){room();if(T>=RINGS[0])ringsIn(work2,RINGS[0],RINGS[1],V.ringsAt?.[0]??860,V.ringsAt?.[1]??780)}else work2();bubbles()}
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
// the side of the house, framed a little closer than the full height (span 440) and low, so the crew stand above the big log round
function work2(){const f=fSide(T);filmAt(0,0,W,H,f,sideX(f),509,440)}
// after the rings open: closer on the pole saw at each cut, then across to her waving at the glass, and on to her glowing window as dusk and snow come
function work3(){const f=fSide(T),z=kf(T,[[12.35,440],[13.0,360],[15.5,360],[17.45,330]]);filmAt(0,0,W,H,f,sawX(f),sawY(f),z)}
function payoff(){const f=fPay(T);fullBleed(f,payX(f),{fov:kf(T,[[17.45,1],[18.6,1],[20.52,1.15]])})}
function at(v,fn){const keep=T;T=Math.min(T,v);fn();T=keep}

// The end card: the payoff shrinks into a log-round window, and the film's own camera rises out through her glass and glides on to the truck in the fresh snow.
function endCard(){
 birch();ringArcs(-20,-20,230,0,Math.PI/2);ringArcs(W+20,H+20,250,Math.PI,Math.PI*1.5);sawdust(700,1830,360,80,20,9);sawdust(0,40,300,120,16,13);
 const L=V.endCard||{},cH=fit(V.card.cta.toUpperCase(),'head',980,250,150,40,.98),/* the log ring keeps 56px clear of the last line of the call to action */low=Math.max(0,(282+cH.size*.88+(cH.lines.length-1)*cH.lh+56-((L.windowY||930)-(L.windowR||370)-52))/2),wy=(L.windowY||930)+low,wr=(L.windowR||370)-low,k=easeT(20.52,21.2),x=540,y=mix(960,wy,k),r=mix(1150,wr,k),ft=fEnd(T);
 const wide=ease(20.9,21.6,T),adj={fov:mix(kf(20.52,[[17.45,1],[18.6,1],[20.52,1.15]]),L.fov||1.3,wide)},span=L.span||900,cxF=mix(payX(19.4),L.cx||800,ease(20.6,21.6,T)),cyF=mix(450,L.cy||450,wide);
 if(k>.02)logRound(x,y,r+mix(0,44,k),'brand');
 masked('end',x,y,r,()=>{const Wd=mix(W,2*r,k),Hd=mix(H,2*r,k),ch=Math.min(900,mix(900,span,k));filmAt(x-Wd/2,y-Hd/2,Wd,Hd,ft,cxF,cyF,ch*Wd/Hd,adj)});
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
 if(FW&&FW.filmLook)FW.filmLook.openingWords='off';   // the opening line is on the plank, so the film's own scratched words on the glass stay off
 if(T<0){birch();return}
 if(T<5.55){if(T>=4.95){work1();rollOut(headline,4.95,5.55,1)}else headline();return}
 if(T<10.7){if(T>=10.1){work2();circleText();rollOut(work1,10.1,10.7,-1);return}work1();return}
 if(T<17.45){if(T<12.85){work2();ringsIn(work3,12.35,12.85,360,1500)}else work3();circleText();card();return}
 if(T<20.52){if(T<18.05){at(17.45,work3);ringsIn(payoff,17.45,18.05,V.payRings?.[0]??540,V.payRings?.[1]??980)}else payoff();card();return}
 endCard()
}
// ---------- player
window.duration=29;
window.renderAt=async t=>{RT=clamp(+t,0,DUR);T=RT-OFF;g.setTransform(S,0,0,S,0,0);g.imageSmoothingQuality='high';g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);frameV();finish();window.now=RT};
window.filmReady=(async()=>{
 [CL]=await Promise.all([own('film/client/client.json').then(async b=>b?JSON.parse(await b.text()):(await fetch('film/client/client.json')).json()),document.fonts.load('80px Lilita'),document.fonts.load('800 80px Round'),document.fonts.load('80px Scrawl')]);V=CL.vertical;
 if(V.lead!=null)OFF=V.lead;if(V.duration)window.duration=DUR=V.duration;if(CL.brand)P.brand=CL.brand;if(CL.brandDark)P.dark=CL.brandDark;
 const lb=await own('film/client/logo.png');logoImg=await new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=lb?URL.createObjectURL(lb):'film/client/logo.png'});
 await connect();await window.renderAt(+(Q.get('t')||0))})();
let playing=false,t0=0,start=0;
function tick(){if(!playing)return;const t=start+(performance.now()-t0)/1000;if(t>=DUR){playing=false;window.renderAt(DUR);return}window.renderAt(t);requestAnimationFrame(tick)}
function toggle(){if(!F)return;if(playing){playing=false;return}playing=true;start=(window.now||0)>=DUR-.1?0:(window.now||0);t0=performance.now();tick()}
C.addEventListener('click',toggle);addEventListener('keydown',e=>{if(e.code==='Space'){e.preventDefault();toggle()}});
if(Q.has('play'))window.filmReady.then(toggle);
