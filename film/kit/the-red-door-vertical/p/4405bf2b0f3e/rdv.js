'use strict';
// The Red Door, vertical (9:16). A text-and-shapes layout: paper panels, circles and cards in the
// client's color carry the client's own pitch, and The Red Door's paper scenes sit inside them.
// base.js is The Red Door's live film.js, unchanged. This file only frames its scenes.
// GENERIC down to the line "FILM-SPECIFIC" (copy as is for another film); the shots after it are The Red Door's.
// Guide: Drive > For Claude Duet > How to make a Pocket Watch film > Vertical films (9x16).
const W=1080,H=1920;
const coarse=matchMedia('(pointer:coarse)').matches&&!navigator.webdriver&&!opt.has('hq');
screenC.height=coarse?1440:1920;screenC.width=screenC.height*9/16;
const S=screenC.height/H,HI=coarse?1.35:2.2;
let T=0,RT=0,OFF=.9,off=null,brand='#4d7b2b',brandDark='#345a1c';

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

// ======================= FILM-SPECIFIC: The Red Door's shots =======================
// ---------- 1. The headline: a tall paper panel and a round window on the house
// Meta's ad margins (top 14%, bottom 35%, sides 6%): every word, logo, card and badge sits inside
// x 90-900, y 285-1245. Pictures and plain shapes still fill the whole frame.
const PANEL=510,TX0=112;
function headline(){
 let v=D.vertical.headline,all=D.lines[0].text.toUpperCase().split(' '),hl=all.splice(all.length-v.highlight),after=(v.after||'').toUpperCase();
 let size=96,lines,hls;
 for(;size>44;size-=2){lines=layout(all.join(' '),size,900,370);hls=layout(hl.join(' '),size,900,346);g.font='900 '+size+'px Round';
  if((lines.length+hls.length*1.12+1.2)*size*1.04<=930&&lines.every(ws=>g.measureText(ws.join(' ')).width<=370)&&hls.every(ws=>g.measureText(ws.join(' ')).width<=346)&&g.measureText(after).width<=370)break}
 let times=v.wordTimes||spread(all.concat(hl),D.lines[0].from,D.lines[0].to-.3),lh=size*1.04,rows=lines.length+hls.length*1.12+(after?1.2:0),y0=765-rows*lh/2+size*.8;
 block(lines,TX0,y0,size,900,lh,ivory,'left',times);
 // the last words sit on red paper strips, the color of the door, one strip a line
 let n=times.length-hl.length,y=y0+lines.length*lh+lh*.18;
 g.font='900 '+size+'px Round';let sp=g.measureText(' ').width;
 hls.forEach((ws,li)=>{
  let k=pop(times[n]-.05,times[n]+.3);g.font='900 '+size+'px Round';let w=g.measureText(ws.join(' ')).width;
  if(k>0)at(TX0+w/2+8,y-size*.36,()=>{R(-w/2-20,-size*.66+8,w+40,size*1.32,'#5e1215',8,5);R(-w/2-24,-size*.68,w+48,size*1.34,wine,8,8)},li%2?.035:-.045,k);
  let x=TX0;ws.forEach(s=>{word(s,x+6,y,size,900,ivory,'left',times[n++]);g.font='900 '+size+'px Round';x+=g.measureText(s).width+sp});
  y+=lh*1.12
 });
 // "until..." comes after a beat, and then the bushes move in
 if(after){let a=v.afterTime||2.85;word(after,TX0,y+lh*.12,size,900,honey,'left',a,-.17,.3)}
}
function shot1(){
 R(0,0,W,H,grad(0,H,'#fff6dc','#ffefc8'));
 // logo tab on the paper, as the Short keeps its logo at the top
 let lk=easeT(.15,.6);
 alpha(lk,()=>at(712,365-40*(1-lk),()=>{R(-174,-64,360,140,'#e8d6a6',22,4);R(-180,-70,360,140,ivory,24,7);badgeLogo(0,0,316,116)}));
 // the round window: the red door, then the bushes close in over it after "until..."
 let c=pop(.05,.75),r=478*c,cx=680,cy=1050;
 if(r>1){
  fill(circlePath(cx,cy,r),cream,13);
  let prog=1.055*easeT(2.95,4.53),k=1.72,fx=818;
  masked('door',cx,cy,r,()=>scene(3.75+T,()=>view(cx,cy,k*c,fx,452,()=>home(1,450,false,prog))));
  ring(cx,cy,r+3,10,0,TAU,'#fff8e2',4)
 }
 dots(1030,1250,-1,1,7,9,34,brand+'88',8*easeT(.8,1.3));
 // the panel slides in from the left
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

// ---------- 2. Pruning, with three bubbles of the client's pitch
function bubble(x,y,r,b,tuckA){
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
 let p=sat((T-5.22)/(10.1-5.22)),rd=Math.floor(mix(5.91,9.66,p)*12)/12;
 scene(rd,()=>view(540,960,2.1334,585,450,pruning));
 let b=D.vertical.bubbles;
 bubble(298,912,190,b[0],-.3);bubble(b[1].x,b[1].y,170,b[1],.2);bubble(696,1050,180,b[2],-.5);
}

// ---------- 3. Edging and planting, with the pitch in a big circle, then the card
// Keep the phrases together and use the full width of the curved paper at
// each baseline. The words still come from the client's copy.
function circleText(){
 const k=pop(10.15,10.68)*(1-easeT(14.1,14.4));
 if(k<=0)return;
 const copy=D.lines[D.vertical.circleText.line].text,words=copy.trim().split(/\s+/);
 const rows=D.vertical.circleText.rows;
 let cursor=0;
 const lines=rows.reduce((a,b)=>a+b,0)===words.length
  ? rows.map(n=>{const start=cursor;cursor+=n;return words.slice(start,cursor).join(' ')})
  : fit(copy,900,530,455,82,36,1.05).lines.map(ws=>ws.join(' '));
 const r=386,gaps=Math.max(1,lines.length-1),step=Math.min(88,425/gaps);
 at(448,964,()=>{
  paperCircle(0,0,r);
  tuck(224,-302,.48,1.2);
  const y0=-(lines.length-1)*step/2;
  lines.forEach((line,i)=>{
   const y=y0+i*step,start=10.39+i*1.79/gaps;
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
 if(time<12.6)scene(Math.floor(mix(9.66,12.88,sat((time-10.1)/2.5))*12)/12,()=>view(540,960,2.1334,1035,450,tending));
 else scene(Math.floor(mix(12.88,16.58,sat((time-12.6)/4.9))*12)/12,()=>view(540,960,2.25,800,452,planting))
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
  let times=spread(words,c.from+.4,c.from+1.7),n=0,y=top+60;
  fs.forEach((f,i)=>{let last=i===fs.length-1;y+=f.size*.86;block(f.lines,834,y,f.size,last?900:800,f.lh,last?'#ffd36a':ivory,'right',times.slice(n));n+=parts[i].split(' ').length;y+=f.lines.length*f.lh-f.size*.86+34})
 },0,k,k)
}
function shot3(){
 work3(T);
 if(T>=12.2&&T<13)irisIn(()=>work3(12.6),12.35,12.85,250,1200);
 R(W*(1-easeT(10.2,10.65))+W*easeT(14.05,14.35),1868,W,52,honey,0,7);
 circleText();card()
}

// ---------- 4. The payoff: the red door again, and someone finds it
// The vertical has no delivery person: the truck is the payoff's animation, and it stays parked into the end card.
courier=()=>{};
const TS=.6,TX=600,TY=925,TIN=18.25,TOUT=27.4;
function street(a){alpha(a,()=>{R(-400,700,2400,600,'#617276');R(-400,700,2400,40,'#e4d2aa',2,5);for(let j=-2;j<8;j++)R(322*j-46,862,176,9,'#efdfaa',2)})}
function truckNow(){let v=960*(1-easeT(TIN,TIN+1.1))**1.4-2200*sat((T-TOUT)/1.5)**2,bob=3*sin((T-TIN)*14)*(1-easeT(TIN+.9,TIN+1.7));at(0,bob,()=>smallTruck(v))}
function shot4(){scene(T,()=>view(540,960,mix(2.6,2.15,easeT(17.45,20.5)),800,mix(476,645,easeT(17.95,18.9)),()=>{home(1,450,true);street(easeT(TIN-.3,TIN+.1));truckNow()}))}

// ---------- 5. End card: the payoff shrinks into a circle and the truck pulls up in it
function smallTruck(v){
 E(TX+v+736*TS,TY,786*TS,26*TS/.3,'#172a2b80',10);
 at(TX+v-53*TS,TY-822*TS,()=>{
  layer('truck',0,0,1600,900,()=>{chassis();badgeLogo(1025,411,760,238)});
  for(let x of [312,1252])at(x,692,()=>wheel(v/50));
 },0,TS)
}
function endCard(){
 let end=20.52,k=easeT(end,end+.8);
 R(0,0,W,H,grad(0,H,'#fff6dc','#ffefc8'));
 at(0,0,()=>ring(0,0,300,64,0,PI/2,honey,8),0,easeT(end+.3,end+.9));
 at(1080,1920,()=>ring(0,0,300,64,PI,1.5*PI,honey,8),0,easeT(end+.4,end+1));
 dots(1040,40,-1,1,8,8,32,brand+'99',8*easeT(end+.5,end+1));dots(40,1880,1,-1,8,8,32,brand+'99',8*easeT(end+.5,end+1));
 let r=mix(1180,380,k),cx=540,cy=mix(960,952,k),zk=mix(2.15,.812,k),ly=mix(645,650,k),lx=mix(800,1040,k);
 fill(circlePath(cx,cy,r),cream,14);
 masked('end',cx,cy,r,()=>scene(T,()=>view(cx,cy,zk,lx,ly,()=>{
  home(1,450,true);butterfly(482+41*sin(T*3),610+35*sin(5*T),.73);
  street(1);truckNow()
 })));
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
 if(T<5.22)shot1();
 else if(T<10.1){shot2();if(T<5.76)shrinkOut(shot1,5.22,5.76,600,1000)}
 else if(T<17.45){shot3();if(T<10.7)shrinkOut(shot2,10.1,10.7,330,1100)}
 else if(T<20.52){if(T<18.05){shot3();irisIn(shot4,17.45,18.05,540,760)}else shot4()}
 else endCard()
}
function finishV(){
 g.save();g.resetTransform();g.globalCompositeOperation='overlay';g.globalAlpha=.3;g.fillStyle=g.createPattern(bake('grain',512,512,grain,1),'repeat');g.fillRect(0,0,screenC.width,screenC.height);g.restore();
 let v=g.createRadialGradient(540,900,380,540,960,1250);v.addColorStop(0,'#61370000');v.addColorStop(1,'#35172c40');R(0,0,W,H,v);
 alpha(1-ease(.35,.9,RT)+ease(29.34,29.88,RT),()=>R(0,0,W,H,'black'))
}
window.duration=30;
window.renderAt=function(seconds){
 RT=30*sat(seconds/30);T=Math.max(0,RT-OFF);t=T;seed=45;
 g.setTransform(S,0,0,S,0,0);g.imageSmoothingQuality='high';
 R(0,0,W,H,ink);frameV();finishV()
};
let playingV=false,startV=0,rafV;
function toggleV(){
 if(playingV){cancelAnimationFrame(rafV);playingV=false;window.onplaystate&&onplaystate(false);return}
 if(RT>=29.98)RT=0;
 playingV=true;startV=performance.now()-RT*1000;window.onplaystate&&onplaystate(true);
 (function tick(){renderAt((performance.now()-startV)/1000);window.onframe&&onframe(RT);if(RT<30)rafV=requestAnimationFrame(tick);else{playingV=false;window.onplaystate&&onplaystate(false)}})()
}
window.toggleFilm=toggleV;window.seekFilm=s=>{let was=playingV;if(was)toggleV();renderAt(s);if(was)toggleV()};
window.filmTime=()=>RT;window.filmPlaying=()=>playingV;
// the website's player hands over the files it holds (a company's own files are only there)
const held=async u=>{try{return parent!==window&&parent.filmPack?await parent.filmPack(u):null}catch{return null}},readJ=async u=>{const b=await held(u);return b?JSON.parse(await b.text()):(await fetch(u)).json()},srcOf=async u=>{const b=await held(u);return b?URL.createObjectURL(b):u};
window.filmReady=(async()=>{
 D=await readJ('client/client.json');
 brand=D.brand||brand;
 porchPlate=new Image();porchPlate.src=await srcOf('house.webp');
 flora=new Image();flora.src=await srcOf('folds.webp');
 mark=new Image();mark.src=await srcOf('client/'+D.logo);
 await Promise.all([porchPlate.decode(),flora.decode(),mark.decode(),document.fonts.load('900 64px Garden'),document.fonts.load('900 64px Round'),document.fonts.load('700 64px Round')]);
 for(let time of [1,3,6,8,10.5,13,15,18,22,25])renderAt(time);
 renderAt(opt.has('t')?Number(opt.get('t')):1.9);
 if(!window.noClick){screenC.onclick=toggleV;window.onkeydown=e=>{if(e.code==='Space'){e.preventDefault();toggleV()}}}
 if(opt.has('play'))toggleV()
})();
