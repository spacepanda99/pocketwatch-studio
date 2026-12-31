'use strict';
// Saturdays Back, vertical (9:16). A text-and-shapes layout: paper panels, circles and cards in the
// client's color carry the client's own pitch, and Saturdays Back's paper scenes sit inside them.
// base.js and sb.js include walking poses for the vertical framing.
// GENERIC down to the line "FILM-SPECIFIC" (copy as is for another film); the shots after it are Saturdays Back's.
// Guide: Drive > For Claude Duet > How to make a Pocket Watch film > Vertical films (9x16).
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
// A block of words, revealed in reading order.
function block(lines,x,y,size,weight,lh,c,align,times){
 let n=0;g.font=weight+' '+size+'px Round';let sp=g.measureText(' ').width;
 lines.forEach((ws,li)=>{
  let widths=ws.map(w=>{g.font=weight+' '+size+'px Round';return g.measureText(w).width});
  let total=widths.reduce((a,b)=>a+b,0)+sp*(ws.length-1),cx=align==='right'?x-total:align==='center'?x-total/2:x;
  ws.forEach((w,i)=>{word(w,cx,y+li*lh,size,weight,c,'left',times[n++]);cx+=widths[i]+sp})
 })
}

// ---------- paper style for the shapes: a darker sheet glued under each one, a stitched edge and a tucked-in leaf
function stitch(p){g.save();g.setLineDash([16,11]);g.lineWidth=3.5;g.lineCap='round';g.strokeStyle='#fff6d86e';g.stroke(p);g.restore()}
function tuck(x,y,a,s=1){at(x,y,()=>{leaf(0,0,64,28,a-.5,'#94b643',2.4);leaf(4,2,50,23,a+.55,'#649c43',2.2);leaf(-2,3,40,19,a-1.3,'#bbcb4b',2)},0,s)}
function paperCircle(x,y,r){E(x+9,y+12,r,r,brandDark,6);E(x,y,r,r,brand,10);stitch(circlePath(x,y,r-17))}
function paperCard(x,y,w,h,r){R(x+9,y+12,w,h,brandDark,r,6);R(x,y,w,h,brand,r,10);let p=new Path2D();p.roundRect(x+17,y+17,w-34,h-34,Math.max(4,r-17));stitch(p)}
// the biggest size at which the words fill a space of maxW by maxH
function fit(str,weight,maxW,maxH,big,small,lh=1.12){
 for(let s=big;s>=small;s-=2){let lines=layout(str,s,weight,maxW);g.font=weight+' '+s+'px Round';
  if(lines.length*s*lh<=maxH&&lines.every(ws=>g.measureText(ws.join(' ')).width<=maxW))return {size:s,lines,lh:s*lh}}
 return {size:small,lines:layout(str,small,weight,maxW),lh:small*lh}
}

// ======================= FILM-SPECIFIC: Saturdays Back's shots =======================
// sb.js draws its own opening words inside shotYard(); the vertical shows its words in the panel instead.
openingWords=function(){};
// Meta's ad margins (top 14%, bottom 35%, sides 6%): every word, logo, card and badge sits inside
// x 90-900, y 285-1245. Pictures and plain shapes still fill the whole frame.
const PANEL=510,TX0=112;
let LEAD=.9,OUT_AT=27.2,DUR=29;   // black before the film starts, and when the truck leaves (film clock); filmReady reads D.vertical.lead
// ---------- 1. The headline: a tall paper panel and a round window on the dream, then the yard
function headline(){
 let v=D.vertical.headline,all=(v.text||D.lines[0].text).toUpperCase().split(' '),hl=all.splice(all.length-v.highlight),after=(v.after||'').toUpperCase();
 let size=110,lines,hls,afs=[];
 for(;size>44;size-=2){let mw=386-size*.2;lines=layout(all.join(' '),size,900,mw);hls=layout(hl.join(' '),size,900,mw-24);g.font='900 '+size+'px Round';
  afs=after?layout(after,size,900,mw):[];
  if((lines.length+hls.length*1.12+afs.length+.2)*size*1.04<=930&&lines.every(ws=>g.measureText(ws.join(' ')).width<=mw)&&hls.every(ws=>g.measureText(ws.join(' ')).width<=mw-24)&&afs.every(ws=>g.measureText(ws.join(' ')).width<=mw))break}
 let times=v.wordTimes||spread(all.concat(hl),D.lines[0].from,D.lines[0].to-.3),lh=size*1.04,rows=lines.length+hls.length*1.12+afs.length+(after?.2:0),y0=765-rows*lh/2+size*.8;
 block(lines,TX0,y0,size,900,lh,ivory,'left',times);
 let n=times.length-hl.length,y=y0+lines.length*lh+lh*.18;
 g.font='900 '+size+'px Round';let sp=g.measureText(' ').width;
 hls.forEach((ws,li)=>{
  let k=pop(times[n]-.05,times[n]+.3);g.font='900 '+size+'px Round';let w=g.measureText(ws.join(' ')).width;
  if(k>0)at(TX0+w/2+8,y-size*.36,()=>{R(-w/2-20,-size*.66+8,w+40,size*1.32,'#5e1215',8,5);R(-w/2-24,-size*.68,w+48,size*1.34,wine,8,8)},li%2?.035:-.045,k);
  let x=TX0;ws.forEach(s=>{word(s,x+6,y,size,900,ivory,'left',times[n++]);g.font='900 '+size+'px Round';x+=g.measureText(s).width+sp});
  y+=lh*1.12
 });
 // the beat ("in his dreams."), and only then the dream pops and the lawn shows
 // (the beat wraps onto as many lines as it needs, so the headline can stay big)
 if(after){let a=v.afterTime||2.85,aw=after.split(' ');block(afs,TX0,y+lh*.12,size,900,lh,honey,'left',aw.map((_,i)=>a+i*.16))}
}
// the vertical clock onto shotYard's own clock: the dream holds while the line is read,
// then the camera pulls back out of the cloud to Dad and the tall grass
function yardTime(time){
 const a=D.vertical.headline.pullBack||2.6;
 if(time<a)return time*2.2/a;
 if(time<3.72)return mix(2.2,4.1,(time-a)/(3.72-a));
 return Math.min(5.4,4.1+time-3.72)
}
function shot1(){
 R(0,0,W,H,grad(0,H,'#fff6dc','#ffefc8'));
 let lk=easeT(.15,.6);
 alpha(lk,()=>at(712,365-40*(1-lk),()=>{R(-174,-64,360,140,'#e8d6a6',22,4);R(-180,-70,360,140,ivory,24,7);badgeLogo(0,0,316,116)}));
 let c=pop(.05,.75),r=478*c,cx=680,cy=1050;
 if(r>1){
  fill(circlePath(cx,cy,r),cream,13);
  let rd=yardTime(T),u=ease(2.2,4.1,rd),w=ease(4.15,4.9,rd);
  let k=mix(1.55,1.3,u),fx=mix(850,1112,u),fy=mix(mix(640,570,u),655,w);
  masked('yard',cx,cy,r,()=>scene(rd,()=>view(cx,cy,k*c,fx,fy,shotYard)));
  ring(cx,cy,r+3,10,0,TAU,'#fff8e2',4)
 }
 dots(1030,1250,-1,1,7,9,34,brand+'88',8*easeT(.8,1.3));
 let px=-(PANEL+40)*(1-easeT(0,.42));
 at(px,0,()=>{
  R(0,-20,PANEL+16,H+40,honey,0,7);R(0,-20,PANEL+4,H+40,brandDark,0,4);R(0,-20,PANEL,H+40,brand,0,10);
  let p=new Path2D();p.rect(-40,22,PANEL-22+40,H-44);stitch(p);
  dots(PANEL-30,46,-1,1,12,10,30,brandDark,8.5);dots(24,1874,1,-1,12,10,30,brandDark,8.5);
  headline()
 })
 // Sweep both corners in together, above the sliding headline panel.
 const turn=-PI/2*(1-easeT(.6,1.4));
 at(0,0,()=>ring(0,0,262,58,0,PI/2,honey,7),turn);
 at(W,H,()=>ring(0,0,262,58,PI,1.5*PI,honey,7),turn);
}

// ---------- 2. The crew mows, with three bubbles of the client's pitch
// (named pitchBubble because sb.js already has a bubble(), the thought cloud)
function pitchBubble(x,y,r,b,tuckA){
 // a badge from the shared kit, or the name and the pitch on a stitched paper circle
 if(b.shape){if(T>b.from)at(x,y,()=>PW.BADGE[b.shape](b,T-b.from,0),0,b.size||1);return}
 let k=pop(b.from,b.from+.5);if(k<=0)return;
 at(x,y,()=>{
  paperCircle(0,0,r);const q=r/190;
  if(b.small){
   PW.paperLine(b.text,0,8*q,122*q,{cut:'sign',face:'Garden',max:r*1.5,s:1.6});
   R(-r*.86,40*q,r*1.72,62*q,'#8a5610',10,5);R(-r*.86,36*q,r*1.72,62*q,honey,10,3);
   PW.paperLine(b.small,0,82*q,45*q,{cut:'night',max:r*1.6,s:1.6})
  }else{
   const f=fit(b.text,900,r*1.36,r*1.15,Math.round(r*.46),30,1.08),n=f.lines.length;
   f.lines.forEach((ws,i)=>PW.paperLine(ws.join(' '),0,(i-(n-1)/2)*f.lh+f.size*.35,f.size,{cut:i===1||n===1?'sun':'sign',max:r*1.6,s:1.6}))
  }
  tuck(-r*.64,-r*.74,tuckA,r/190)
 },0,k)
}
function shot2(){
 let p=sat((T-4.95)/5.15),rd=Math.floor(mix(5.6,9.2,p)*12)/12;
 scene(rd,()=>view(540,960,2.0,674,420,mowing));
 let b=D.vertical.bubbles;
 pitchBubble(298,1000,190,b[0],-.3);pitchBubble(b[1].x,b[1].y,165,b[1],.2);pitchBubble(696,1050,180,b[2],-.5);
}

// ---------- 3. Edging, then the walk blown clean, with the pitch in a big circle, then the card
function circleText(){
 const ct=D.vertical.circleText,k=pop(10.15,10.68)*(1-easeT(ct.out,ct.out+.3));
 if(k<=0)return;
 const copy=D.lines[ct.line].text,words=copy.trim().split(/\s+/);
 const rows=ct.rows;
 let cursor=0;
 const lines=rows.reduce((a,b)=>a+b,0)===words.length
  ? rows.map(n=>{const start=cursor;cursor+=n;return words.slice(start,cursor).join(' ')})
  : fit(copy,900,530,455,82,36,1.05).lines.map(ws=>ws.join(' '));
 const r=386,gaps=Math.max(1,lines.length-1),step=Math.min(88,425/gaps);
 at(448,1010,()=>{
  paperCircle(0,0,r);
  tuck(224,-302,.48,1.2);
  const y0=-(lines.length-1)*step/2;
  lines.forEach((line,i)=>{
   const y=y0+i*step,start=mix(ct.from,ct.to,i/gaps);
   const enter=pop(start,start+.36);
   if(enter<=0)return;
   const last=i===lines.length-1;
   g.font='900 100px Round';
   const width=Math.min(656,2*Math.sqrt((r-47)**2-(Math.abs(y)+49)**2));
   const size=Math.min(last?98:87,100*width/g.measureText(line).width);
   const accent=last||i===1;
   // Each strip of type springs up from a slight tilt, then sits still.
   const lift=1-easeT(start,start+.31);
   at(0,y+28*lift,()=>{
    g.transform(1,0,-.09,1,0,0);
    PW.paperLine(line,0,size*.35,size,{cut:accent?'sun':'sign',max:width,s:1.6})
   },(i%2?1:-1)*lift*.055,.86+.14*enter,enter)
  });
  // A drawn flourish and a pair of leaves finish the last word.
  const u=easeT(12.44,12.86),y=-y0+62;
  if(u>0){
   g.beginPath();g.moveTo(-120,y);
   g.quadraticCurveTo(-120+110*u,y+20*u,-120+220*u,y+40*u-35*u*u);
   g.strokeStyle=honey;g.lineCap='round';g.lineWidth=8;g.stroke();
   let grow=pop(12.7,13.04);
   if(grow>0)tuck(100,y+5,1.1,.64*grow)
  }
 },0,k)
}
function work3(time){
 // the lawn runs on above the scene's top edge, so the workers get headroom at a slightly wider framing
 R(0,0,W,H,'#6f9f47');
 if(time<12.6){let p=sat((time-10.1)/2.5);scene(Math.floor(mix(9.2,12.6,p)*12)/12,()=>view(540,960,2.0,500,420,edging))}
 else{let rd=Math.floor(mix(12.6,15.9,sat((time-12.6)/4.85))*12)/12,nx=nozzleX(quant(rd-12.6));
  scene(rd,()=>view(540,960,2.0,Math.min(1600-270,Math.max(270,nx-316)),420,blowing))}
}
function card(){
 let c=D.vertical.card,ln=D.lines[c.line],k=pop(c.from,c.from+.45)*(1-easeT(c.to-.3,c.to));
 if(k<=0)return;
 let parts=ln.text.match(/[^.!?]+[.!?]*/g).map(s=>s.trim()),words=ln.text.split(' ');
 let fs=parts.map((s,i)=>fit(s,i===parts.length-1?900:800,690,i===parts.length-1?180:210,i===parts.length-1?80:68,36,1.1));
 let hgt=fs.reduce((a,f)=>a+f.lines.length*f.lh,0)+(fs.length-1)*34+120,top=1233-hgt;
 at(490,top+hgt/2,()=>{
  ring(-400,-hgt/2,156,42,PI,1.5*PI,honey,6);
  paperCard(-400,-hgt/2,800,hgt,46);
  ring(400,hgt/2,156,42,0,PI/2,honey,6);
  tuck(-346,-hgt/2+18,-.4,1.1);
  g.translate(-490,-(top+hgt/2));
  let times=spread(words,c.from+(c.wordsFrom||.4),c.from+(c.wordsTo||1.7)),n=0,y=top+60;
  fs.forEach((f,i)=>{let last=i===fs.length-1;y+=f.size*.86;block(f.lines,834,y,f.size,last?900:800,f.lh,last?'#ffd36a':ivory,'right',times.slice(n));n+=parts[i].split(' ').length;y+=f.lines.length*f.lh-f.size*.86+34})
 },0,k,k)
}
function shot3(){
 work3(T);
 if(T>=12.2&&T<13)irisIn(()=>work3(12.6),12.35,12.85,250,1200);
 R(W*(1-easeT(10.2,10.65))+W*easeT(14.15,14.45),1868,W,52,honey,0,7);
 circleText();card()
}

// ---------- 4. The payoff: the lawn is done, Dad heads out, and a paper cloud opens on the real lake
const LAKE_AT=18.8;   // when the cloud starts to open
function neatV(time){
 let rd=Math.floor(mix(16.7,18.1,sat((time-17.45)/1.35))*12)/12,s=1.04+.04*ease(15.9,18.1,rd);
 let dx=mix(160,1720,sat((rd-16.25)/2.2)),sx=800+(dx-800)*s;
 scene(rd,()=>view(540,960,2.1334*1.06,Math.min(1600-238,Math.max(238,sx+40)),450,neatShot))
}
function lakeV(time){
 let lt=time-17.55,fx=mix(470,1000,easeT(19.75,20.45));
 view(540,960,2.1334*1.04,fx,450,()=>cam(820,470,1.03,()=>lake(lt,2.05)))
}
function cloudMask(id,x,y,r,fn){
 if(r<1)return;
 let c=offscreen(fn,id),o=c.getContext('2d'),m=o.getTransform();
 o.globalCompositeOperation='destination-in';o.translate(x,y);o.fillStyle='#000';o.fill(cloudPath(r*.78,r,11,.22));o.setTransform(m);o.globalCompositeOperation='source-over';
 g.drawImage(c,0,0,W,H)
}
function shot4(){
 if(T<LAKE_AT+.55)neatV(T);
 if(T>LAKE_AT){
  let k=easeT(LAKE_AT,LAKE_AT+.55),r=mix(20,1500,k*k),x=mix(860,540,k),y=mix(900,960,k);
  if(k<1){at(x,y,()=>{g.save();g.lineWidth=14;g.strokeStyle='#fff6dc';cast(8);g.stroke(cloudPath(r*.78,r,11,.22));cast(0);g.restore()});cloudMask('cloud',x,y,r,()=>lakeV(T))}
  else lakeV(T)
 }
}

// ---------- 5. End card: the lake shrinks into a circle and the truck pulls up in it (facing right, as in the film)
// Rule 10: the truck is sized to the house's doors, as in the vertical Red Door (TS = .6 of its 1600x900 layer;
// Dad, who fits the front door at .55, is .5 in the boat, further back). It sits on a shore road nearer to us
// than the boat, so it passes in front of the boat's hull and Dad stays in sight above it.
const TS=.6,TY=1085,TX=800;
function bigTruck(v){
 E(TX+v,TY-2,TS*780,26,'#172a2b80',12);
 at(TX+v-800*TS,TY-692*TS,()=>{
  layer('truckR',0,0,1600,900,()=>{
   at(1600,0,chassis,0,-1,1);
   R(1087,397,370,160,ivory,20,1);
   badgeLogo(1275,470,297,139);
   badgeLogo(575,411,760,238)
  });
  for(let x of [348,1288])at(x,692,()=>wheel(-v/80));
 },0,TS)
}
function endCard(){
 let end=20.52,k=easeT(end,end+.8);
 R(0,0,W,H,grad(0,H,'#fff6dc','#ffefc8'));
 at(0,0,()=>ring(0,0,300,64,0,PI/2,honey,8),0,easeT(end+.3,end+.9));
 at(1080,1920,()=>ring(0,0,300,64,PI,1.5*PI,honey,8),0,easeT(end+.4,end+1));
 dots(1040,40,-1,1,8,8,32,brand+'99',8*easeT(end+.5,end+1));dots(40,1880,1,-1,8,8,32,brand+'99',8*easeT(end+.5,end+1));
 let r=mix(1180,380,k),cx=540,cy=mix(960,952,k),zk=mix(2.22,.751,k),fx=mix(1000,794,k),ly=mix(450,883,k);
 fill(circlePath(cx,cy,r),cream,14);
 masked('end',cx,cy,r,()=>view(cx,cy,zk,fx,ly,()=>{
  cam(mix(820,792,k),mix(470,200,k),mix(1.03,.65,k),()=>lake(T-17.55,2.05,200*k));
  // the shore and its road come in below the water, keeping Dad above the truck
  alpha(easeT(end+.05,end+.5),()=>{R(-600,906,2800,700,'#617276');R(-600,900,2800,40,'#e4d2aa',2,5);for(let j=-3;j<9;j++)R(322*j-46,1150,176,10,'#efdfaa',2)});
  let v=-1500*(1-easeT(end+.35,end+1.6))**1.4+2600*sat((T-OUT_AT)/1.4)**2,bob=3*sin((T-end)*14)*(1-easeT(end+1.3,end+2.1));
  at(0,bob,()=>bigTruck(v))
 }));
 ring(cx,cy,r+3,14,0,TAU,'#fff8e2',4);
 // Big and centred down the whole screen, like the tree service ending.
 const a=easeT(end+.55,end+.94);
 alpha(a,()=>at(540,138-45*(1-a),()=>{
  R(-211,-60,430,136,'#e8d6a6',24,5);
  R(-215,-66,430,132,ivory,24,8);
  badgeLogo(0,0,390,115)
 },0,1.2));
 // The call to action goes on two lines, split where the longer one is shortest.
 const ask=(D.lines[D.vertical.card.line].text.match(/[^.!?]+[.!?]*/g)||['']).pop().trim().toUpperCase();
 const words=ask.split(' '),cuts=words.slice(1).map((_,i)=>[words.slice(0,i+1).join(' '),words.slice(i+1).join(' ')]);
 const rows=ask.length<14||!cuts.length?[ask]:cuts.reduce((p,c)=>Math.max(c[0].length,c[1].length)<=Math.max(p[0].length,p[1].length)?c:p);
 const size=Math.min(136,1480/Math.max(...rows.map(o=>o.length)));
 rows.forEach((row,i)=>{const q=pop(end+.64+.12*i,end+1.14+.12*i);
  if(q>0)alpha(sat(q),()=>at(540,(rows.length>1?370:428)+126*i,()=>PW.paperLine(row,0,0,size,{cut:'wine',max:970,s:1.6}),0,.94+.06*q))});
 const b=easeT(end+.76,end+1.16);
 alpha(b,()=>at(0,22*(1-b),()=>{
  PW.paperLine(D.name,540,1454,92,{cut:'night',face:'Garden',max:970,s:1.6});
  PW.panelLine(D.phone,540,1618,170,970,'night',true)
 }));
 const c=pop(end+.96,end+1.44);
 if(c>0)alpha(sat(c),()=>at(540,1730,()=>{
  R(-395,-46,800,107,'#5e1215',53,4);
  R(-402,-53,804,106,'#a3252a',53,8);
  E(-350,0,38,38,honey,3);
  at(-350,0,()=>P('M-24 -4L26 -26L4 24L0 4Z',ink,2),0,.78);
  PW.panelLine(D.website,36,22,64,668,'plain',false)
 },0,1.17*(.95+.05*c)))
}
function frameV(){
 if(T<4.95)shot1();
 else if(T<10.1){shot2();if(T<5.55)shrinkOut(shot1,4.95,5.55,600,1000)}
 else if(T<17.45){shot3();if(T<10.7)shrinkOut(shot2,10.1,10.7,330,1100)}
 else if(T<20.52){if(T<18.05){shot3();irisIn(shot4,17.45,18.05,540,760)}else shot4()}
 else endCard()
}
// The film opens on black (to 0.35 s), fades up to empty paper by LEAD, and only then does the film's own clock
// start, so every shape and word animates in from an empty page. T is the film's clock (the shot times above);
// V is the real clock, T = V - LEAD. The time comes out of the end card's hold; the fade to black is on V.
function paperBg(){R(0,0,W,H,grad(0,H,'#fff6dc','#ffefc8'))}
function grainV(){g.save();g.resetTransform();g.globalCompositeOperation='overlay';g.globalAlpha=.3;g.fillStyle=window.grainFill||=g.createPattern(bake('grain',512,512,grain,1),'repeat');g.fillRect(0,0,screenC.width,screenC.height);g.restore();
 let v=g.createRadialGradient(540,900,380,540,960,1250);v.addColorStop(0,'#61370000');v.addColorStop(1,'#35172c40');R(0,0,W,H,v)}
function finishV(){grainV();alpha(ease(DUR-.66,DUR-.12,V),()=>R(0,0,W,H,'black'))}
window.duration=DUR;
let V=0;
window.renderAt=function(seconds){
 V=DUR*sat(seconds/DUR);T=V-LEAD;t=T;seed=45;
 g.setTransform(S,0,0,S,0,0);g.imageSmoothingQuality='high';
 R(0,0,W,H,'black');
 if(T<0){alpha(ease(.35,LEAD,V),()=>{paperBg();grainV()});return}
 R(0,0,W,H,ink);frameV();finishV()
};
let playingV=false,startV=0,rafV;
function toggleV(){
 if(playingV){cancelAnimationFrame(rafV);playingV=false;window.onplaystate&&onplaystate(false);return}
 if(V>=DUR-.02)V=0;
 playingV=true;startV=performance.now()-V*1000;window.onplaystate&&onplaystate(true);
 (function tick(){renderAt((performance.now()-startV)/1000);window.onframe&&onframe(V);if(V<DUR)rafV=requestAnimationFrame(tick);else{playingV=false;window.onplaystate&&onplaystate(false)}})()
}
window.toggleFilm=toggleV;window.seekFilm=s=>{let was=playingV;if(was)toggleV();renderAt(s);if(was)toggleV()};
window.filmTime=()=>V;window.filmPlaying=()=>playingV;
// the website's player hands over the files it holds (a company's own files are only there)
const held=async u=>{try{return parent!==window&&parent.filmPack?await parent.filmPack(u):null}catch{return null}},readJ=async u=>{const b=await held(u);return b?JSON.parse(await b.text()):(await fetch(u)).json()},srcOf=async u=>{const b=await held(u);return b?URL.createObjectURL(b):u};
window.filmReady=(async()=>{
 D=await readJ('client/'+(opt.get('lang')==='es'?'es':'client')+'.json');
 brand=D.brand||brand;LEAD=D.vertical.lead??LEAD;OUT_AT=D.vertical.truckOut??OUT_AT;DUR=D.vertical.duration??DUR;window.duration=DUR;
 porchPlate=new Image();porchPlate.src=await srcOf('house.webp');
 flora=new Image();flora.src=await srcOf('folds.webp');
 mark=new Image();mark.src=await srcOf('client/'+D.logo);
 await Promise.all([porchPlate.decode(),flora.decode(),mark.decode(),document.fonts.load('900 64px Garden'),document.fonts.load('900 64px Round'),document.fonts.load('700 64px Round')]);
 for(let time of [1,3,6,8,10.5,13,15,18,22,25]){renderAt(time);await new Promise(r=>setTimeout(r,20))}
 renderAt(opt.has('t')?Number(opt.get('t')):1.9);
 if(!window.noClick){screenC.onclick=toggleV;window.onkeydown=e=>{if(e.code==='Space'){e.preventDefault();toggleV()}}}
 if(opt.has('play'))toggleV()
})();
