'use strict';
// Paper lettering, signs and badges for the landscaping films. The Red Door's kit with this film's own badges. It uses the drawing helpers of base.js and sb.js
// (g, at, fill, P, R, E, L, leaf, sprig, daisy, cast, bake, ease ...) and only words from client.json.
//
// Each letter is a stack of cut sheets: a dark backing, a light trim, and the face with its own inlay.
// Sizes are parts of the letter size. Backings of a whole line go down first, so no sheet covers a neighbour.
const CUTS={
 cream:{face:['#fffef4','#ffe9b8'],trim:['#eda32a',.10],back:['#0c3437',.235]},
 lake:{face:['#8fdcea','#1d7d9c'],waves:1,trim:['#fff6df',.13],back:['#0c3437',.225]},
 head:{face:['#b81c1c','#8d1118'],inlay:['#ff6440','#dd2a22',.034],trim:['#fff6df',.135],back:['#0c3437',.215]},
 sign:{face:['#e9b04a','#c98724'],inlay:['#fffdf0','#fff0cb',.022],back:['#06282b',.12]},
 plain:{face:['#fffef4','#fff0cb'],back:['#06282b',.09]},
 night:{face:['#17595a','#0b3034'],drop:1},
 wine:{face:['#b3262b','#7f171c'],drop:1}
};
function cutout(w,h,s,fn){const o=document.createElement('canvas'),old=g;o.width=Math.ceil(w*s);o.height=Math.ceil(h*s);g=o.getContext('2d');g.scale(s,s);fn();g=old;return o}
const fontOf=(face,size)=>'900 '+size+'px '+face;
// The font draws some letters from overlapping parts, so edges are found by shifting the letter, never by outlining it.
function rimLight(w,h,s,set,chr,k){ // light on the upper left cut edge, shade on the lower right one
 for(const [c,q] of [['#3a100c66',-1],['#fff6d5aa',1]])g.drawImage(cutout(w,h,s,()=>{set();g.fillStyle=c;g.fillText(chr,0,0);
  g.globalCompositeOperation='destination-out';g.fillStyle='#000';g.fillText(chr,q*k*.013,q*k*.018);g.globalCompositeOperation='source-over'}),0,0,w,h)
}
const widths=new Map();
function wideOf(chr,face,k){const id=face+chr;if(!widths.has(id)){g.save();g.font=fontOf(face,100);widths.set(id,g.measureText(chr).width/100+.56);g.restore()}return Math.ceil(widths.get(id)*k)}
function sheet(chr,face,k,cut,pass,s){
 const st=CUTS[cut],w=wideOf(chr,face,k),h=k*1.56;
 return bake(['cut',cut,face,k,chr,pass].join('|'),w,h,()=>{
  const set=()=>{g.translate(w/2,k*1.10);g.font=fontOf(face,k);g.textAlign='center';g.textBaseline='alphabetic';g.lineJoin='round'};
  const knob=cut==='head'&&chr==='.';
  if(pass!=='face'){
   set();const [c,wide]=st[pass];g.strokeStyle=c;g.fillStyle=c;g.lineWidth=k*wide*2;cast(pass==='back'?k*.045:k*.018);
   if(knob)E(0,-k*.10,k*(.115+wide*.8),k*(.115+wide*.8),c,0);else g.strokeText(chr,0,0);cast(0);return
  }
  if(knob){ // the full stop is a fishing float
   const x=w/2,y=k*1.0,r=k*.118;E(x,y,r,r,'#f7f0dc',3);
   g.save();g.beginPath();g.rect(x-r*1.2,y-r*1.2,r*2.4,r*1.2);g.clip();E(x,y,r,r,grad(y-r,r,'#ff6440','#d42a22'));g.restore();
   L(x-r*.98,y,x+r*.98,y,'#0c3437',k*.016);E(x-r*.38,y-r*.48,r*.2,r*.14,'#fff8da');return
  }
  const base=cutout(w,h,s,()=>{set();g.fillStyle=grad(-k*.72,k*.78,...st.face);g.fillText(chr,0,0);
   if(st.waves){g.globalCompositeOperation='source-atop';for(let y=-k*.86,n=0;y<k*.36;y+=k*.125,n++)for(let x=-w;x<w;x+=k*.30){const q=x+(n%2)*k*.15;g.beginPath();g.moveTo(q,y);g.quadraticCurveTo(q+k*.075,y-k*.045,q+k*.15,y);g.quadraticCurveTo(q+k*.225,y+k*.045,q+k*.30,y);g.strokeStyle='#e9fbff70';g.lineWidth=k*.016;g.stroke()}g.globalCompositeOperation='source-over'}});
  if(st.drop)cast(k*.03);else cast(k*.022);g.drawImage(base,0,0,w,h);cast(0);rimLight(w,h,s,set,chr,k);
  if(st.inlay){ // a second sheet, cut smaller all round, sits on the face like a door panel
   const [a,b,inset]=st.inlay,top=cutout(w,h,s,()=>{set();g.fillStyle=grad(-k*.72,k*.78,a,b);g.fillText(chr,0,0);
    g.globalCompositeOperation='destination-in';for(let q=0;q<12;q++)g.fillText(chr,k*inset*cos(q*TAU/12),k*inset*sin(q*TAU/12));g.globalCompositeOperation='source-over'});
   cast(k*.016);g.drawImage(top,0,0,w,h);cast(0)
  }
 },s)
}
// Letter positions of a line, with the font's own kerning. k is the size, track is extra space.
function setLine(str,face,k,track=0){
 g.save();g.font=fontOf(face,k);const out=[];let before='';
 for(const chr of str){const adv=g.measureText(chr).width;before+=chr;out.push({chr,x:g.measureText(before).width-adv/2+track*k*out.length})}
 const wide=g.measureText(str).width+track*k*(out.length-1);g.restore();
 for(const o of out)o.x-=wide/2;out.wide=wide;return out
}
// Draw a line in layered paper. max shrinks it to fit, arc bends it, pose moves single letters.
function paperLine(str,x,y,k,{cut='cream',face='Round',max=1e9,track=0,arc=0,pose=null,s=1.2}={}){
 const kept=pose?null:new Set(tiles.keys());
 const line=setLine(str,face,k,track),fit=Math.min(1,max/line.wide),st=CUTS[cut];
 at(x,y,()=>{for(const pass of ['back','trim','face']){
  if(pass!=='face'&&!st[pass])continue;
  line.forEach(({chr,x:px},i)=>{if(chr===' ')return;
   const p=pose?pose(i,line.length,px):null;if(p&&p.sy<.01)return;
   const bend=2*px/line.wide;
   at(px+(p?.dx||0),arc*k*bend*bend+(p?.dy||0),()=>{const w=wideOf(chr,face,k);g.drawImage(sheet(chr,face,k,cut,pass,s),-w/2,-k*1.10,w,k*1.56)},
    arc*bend*2*k/line.wide*2+(p?.a||0),p?.sx??1,p?.sy??1)})
 }},0,fit);
 if(kept)for(const key of [...tiles.keys()])if(!kept.has(key))tiles.delete(key); // part of a finished sign now, the loose letters can go
 return line.wide*fit
}
// One line, or two when one would be too small to read.
function paperWords(str,x,y,k,o){
 const wide=setLine(str,o.face||'Round',k,o.track).wide,words=str.split(' ');
 if(wide*.60<=o.max||words.length<2)return paperLine(str,x,y,k,o);
 let best=1;for(let i=1,m=1e9;i<words.length;i++){const d=Math.max(words.slice(0,i).join(' ').length,words.slice(i).join(' ').length);if(d<m){m=d;best=i}}
 paperLine(words.slice(0,best).join(' '),x,y-k*.42,k*.64,o);paperLine(words.slice(best).join(' '),x,y+k*.17,k*.64,o)
}

// ---- opening line: the first words hang on fishing line, the punchline pops up letter by letter ----
const STILL={sy:1};
function openingWords(){
 const line=D.lines[0],cfg=D.opening,words=line.text.split(/\s+/),rows=[];let n=0;
 for(const c of cfg.rows){rows.push(words.slice(n,n+c).map((w,i)=>({w,i:n+i})));n+=c}
 const away=i=>ease(cfg.out+.035*i,cfg.out+.42+.035*i);
 rows.slice(0,2).forEach((row,r)=>{
  const parts=row.map((o,j)=>{const big=r===1&&j===row.length-1,k=big?124:r?80:86,face=big?'Garden':'Round';return {...o,big,k,face,wide:setLine(o.w,face,k,big?.012:0).wide}});
  const gap=34,total=parts.reduce((a,p)=>a+p.wide,0)+gap*(parts.length-1),fit=Math.min(1,1100/total),y0=r?218:90;let x=-total/2;
  for(const p of parts){
   const cx=846+fit*(x+p.wide/2);x+=p.wide+gap;
   const age=t-cfg.wordTimes[p.i],exit=away(p.i);if(age<=0||exit>=1)continue;
   const u=sat(age/.30),drop=1-(1-u)**3+sin(PI*u)*u*.16,turn=.10*sin(9*age+p.i*.9)*Math.exp(-age*2.1),a=cx+turn*34,b=y0-(1-drop)*270-620*exit*exit,top=b-fit*p.k*.80;
   // two lines from above, tied to small brass rings
   for(const q of p.wide>240?[-.34,.34]:[0]){const X=a+q*p.wide*fit,Y=top+q*p.wide*fit*turn*.6;if(Y>0){L(cx+q*p.wide*fit*.97,0,X,Y,'#4a2a1488',2.4,1);L(cx+q*p.wide*fit*.97-.7,0,X-.7,Y,'#fff3cf',1.1);E(X,Y+3,6.5,6.5,'#b5701a',1);E(X-.6,Y+2.2,4,4,'#ffd569')}}
   at(a,b,()=>paperLine(p.w,0,0,p.k,{cut:p.big?'lake':'cream',face:p.face,track:p.big?.012:0,pose:()=>STILL}),turn*.8,fit)
  }
 });
 const hero=rows.slice(2).flat();if(!hero.length)return;
 const str=hero.map(o=>o.w).join('  '),own=[];hero.forEach((o,j)=>{for(let q=0;q<o.w.length+2;q++)own.push([o.i,q])});
 paperLine(str,880,402,160,{cut:'head',face:'Garden',track:.016,max:1080,arc:-.05,pose:i=>{
  const [w,q]=own[i],age=t-cfg.wordTimes[w]-q*.026,u=sat(age/.34),exit=away(w);if(age<=0||exit>=1)return {sy:0};
  const pop=1-(1-u)**3+.5*sin(PI*u)*(1-u)*u*2.2;return {sy:pop,sx:.72+.28*pop,a:(1-u)*(i%2?.24:-.24)+exit*(i%2?.5:-.4),dy:-680*exit*exit}
 }})
}

// ---- yard sign: one board on two stakes. The name turns over to the contact side. ----
function board(w,h,c){const n=24;return new Path2D(`M${-w/2+n} ${-h/2}H${w/2-n}q0 ${n} ${n} ${n}V${h/2-n}q${-n} 0 ${-n} ${n}H${-w/2+n}q0 ${-n} ${-n} ${-n}V${-h/2+n}q${n} 0 ${n} ${-n}Z`)}
function boardStack(w,h,face,line){
 fill(board(w+26,h+26),'#0b3135',11);fill(board(w+12,h+12),honey,4);fill(board(w,h),face,3);
 g.save();g.setLineDash([15,9]);g.lineWidth=3;g.strokeStyle=line;g.stroke(board(w-24,h-24));g.restore()
}
// A folded paper ribbon with cut tails, centred on 0,0.
function ribbon(w,h,c,dark,d=6){
 for(const j of [-1,1])at(0,0,()=>{P(`M${w/2-26} ${-h/2+13}H${w/2+46}L${w/2+22} ${13}L${w/2+46} ${h/2+13}H${w/2-26}Z`,dark,d);P(`M${w/2} ${h/2}L${w/2-26} ${h/2+13}V${h/2}Z`,'#00000066')},0,j,1);
 P(`M${-w/2} ${-h/2}Q0 ${-h/2-9} ${w/2} ${-h/2}V${h/2}Q0 ${h/2-9} ${-w/2} ${h/2}Z`,c,d);
 g.save();g.lineWidth=2.4;g.strokeStyle='#fff3c566';for(const e of [-1,1]){g.beginPath();g.moveTo(-w/2+8,e*(h/2-7));g.quadraticCurveTo(0,e*(h/2-7)-9,w/2-8,e*(h/2-7));g.stroke()}g.restore()
}
function reedCorner(x,y,flip=1,k=1){at(x,y,()=>{
 for(const [a,l,c] of [[-.52,112,1],[-.18,134,2],[.12,118,3],[.42,92,2],[-.86,84,3],[.8,66,4]])at(0,16,()=>{const h=l;P(`M-8 0Q-11 ${-h*.55} 3 ${-h}Q12 ${-h*.5} 8 0Z`,cool[c],4);P(`M0 0Q2 ${-h*.5} 3 ${-h}Q12 ${-h*.5} 8 0Z`,'#00283322')},a);
 for(const [a,l] of [[-.33,120],[.04,142],[.30,104]])at(0,16,()=>{L(0,0,0,-l,'#4b7a3a',5,2);R(-9,-l-6,18,50,'#7b4a2c',9,4);R(-6,-l-1,5,38,'#a86f45',3);L(0,-l-5,0,-l-22,'#c9a35a',3)},a);
 leaf(0,10,58,25,-1.55,greens[4]);leaf(0,10,60,26,1.35,greens[3]);daisy(2,8,29,ivory)},0,flip*k,k)}
const SIGN={w:606,h:158};
function nameSide(item){
 reedCorner(-292,-62);boardStack(SIGN.w,SIGN.h,'#11474a','#f8b53899');
 const tail=item.small||'';
 paperWords(item.text,0,tail?17:30,tail?106:112,{cut:'sign',face:'Garden',max:530,track:.012,s:1.7});
 if(tail)at(0,76,()=>{ribbon(Math.min(500,Math.max(330,setLine(tail,'Round',45,.02).wide+66)),62,'#f8b538','#c47f1b');paperLine(tail,0,13,45,{cut:'night',max:434,track:.02,s:1.7})})
}
function contactSide(){
 reedCorner(292,-62,-1);boardStack(SIGN.w,SIGN.h,'#fff8e2','#c98724aa');
 paperLine(D.phone,0,17,97,{cut:'night',max:548,track:.004,s:1.7});
 at(0,76,()=>{ribbon(540,66,'#a3252a','#6f1419');paperLine(D.website,0,14,51,{cut:'plain',max:486,s:1.7})})
}
function yardSign(list){
 const from=list[0].from,to=list[list.length-1].to;if(t<=from||t>=to)return;
 const up=sat((t-from)/.5),down=ease(to-.36,to),rise=(1-up)**2*(1-2.1*up)*300+down*330;
 at(385,738+rise,()=>{
  for(const x of [-190,190]){R(x-15,30,30,330,'#a66a35',4,7);R(x-13,30,9,330,'#d79a58',2)}
  list.forEach((item,i)=>{
   const prev=list[i-1],next=list[i+1],joined=q=>q&&true;
   if(prev&&t<item.from)return;if(next&&t>=next.from)return;
   // turning over: the board narrows to its edge, then opens on the other side
   const a=prev?ease(item.from,item.from+.34):1,b=next?ease(item.to-.30,item.to):0;
   const turn=Math.max(.028,a*(1-b));
   at(0,0,()=>g.drawImage(bake('sign'+i+item.type,820,360,()=>at(410,170,()=>item.type==='name plate'?nameSide(item):contactSide()),1.35),-410,-170,820,360),0,turn,1)
  })
 },(1-up)*-.05+.012*sin(t*2.1)*(1-down)+.05*sin(up*9)*(1-up))
}
function logoTag(item){
 const ratio=mark.width/mark.height,h=Math.min(126,430/ratio),w=Math.max(230,h*ratio),W=w+48,H=Math.max(120,h+44);
 const k=sat((t-item.from)/.5),down=ease(item.to-.36,item.to),x=1532-W/2;
 at(x,752+(1-k)**2*(1-2.1*k)*300+down*300,()=>g.drawImage(bake('logo',W+140,H+140,()=>at(W/2+70,H/2+70,()=>{
  at(W/2-8,-H/2+12,()=>{leaf(0,0,62,27,.7,greens[4]);leaf(0,0,54,24,-.25,cool[3]);daisy(2,2,20,petals[2])});
  boardStack(W,H,ivory,'#c9872466');badgeLogo(0,0,w-6,h-4)}),1.35),-(W+140)/2,-(H+140)/2,W+140,H+140),.05*sin(k*9)*(1-k))
}

// ---- badges: things from this Saturday, one for each kind of claim ----
const KINDS=[['float',/since|year|est\b|\d{4}|\d+\+?/i],['bag',/clean|haul|debris|remov|blow|leaf|leaves|visit/i],['calendar',/week|month|daily|mow|lawn|turf|sched|season/i]];
const kindOf=item=>item.shape||(KINDS.find(([,r])=>r.test(item.text))||['fish'])[0];
function two(str){const w=str.split(' ');if(w.length<2)return [str];let i=1,m=1e9;for(let j=1;j<w.length;j++){const d=Math.max(w.slice(0,j).join(' ').length,w.slice(j).join(' ').length);if(d<m){m=d;i=j}}return [w.slice(0,i).join(' '),w.slice(i).join(' ')]}
const pic=(key,w,h,cx,cy,fn,s=1.35)=>g.drawImage(bake('badge'+key,w,h,()=>at(cx,cy,fn),s),-cx,-cy,w,h);
const spring=u=>u<=0?0:u>=1?1:1-(1-u)**3+.55*sin(PI*u)*u*(1-u)*1.6;
const swing=(a,i=0)=>.13*sin(a*5.2)*Math.exp(-a*1.25)+.018*sin(t*1.9+i);
const fishline=(x,y0,y1)=>{y0-=90;L(x,y0,x,y1,'#4a2a1488',3,1);L(x-.8,y0,x-.8,y1,'#fff3cf',1.4)};
const BADGE={
 // a fishing float comes down on its line, with a fish already on the hook
 float(item,a,out){
  const m=item.text.match(/^(\D*?)\s*(\d[\d,]*\+?)\s*(.*)$/)||[0,'',item.text,''],top=m[1].trim(),low=m[3].trim(),y=-470*(1-spring(sat(a/.62)))-500*out*out,sw=swing(a);
  at(0,-30,()=>{g.translate(0,30);
   fishline(0,-40,y+66);
   at(0,y+306,()=>pic('fish',230,190,115,20,()=>{L(0,-10,0,16,'#fff3cf',2.4);g.beginPath();g.moveTo(0,14);g.lineTo(0,34);g.arc(-9,34,9,0,PI*.95);g.strokeStyle='#5f7f80';g.lineWidth=4;g.lineCap='round';g.stroke();
    at(-6,94,()=>{fishShape('#ff9a3a','#e0602a');for(let i=0;i<3;i++)for(let j=-1;j<2;j++){g.beginPath();g.arc(-26+i*17,j*9,6,-1.2,1.2);g.strokeStyle='#c9501f88';g.lineWidth=2;g.stroke()}},-PI/2+.12,1.02)}),-sw*1.5+.10*sin(a*7.5)*Math.exp(-a*.8));
   at(0,y+190,()=>pic('float',300,320,150,160,()=>{
    R(-13,-150,26,44,'#e9a02c',7,5);R(-8,-148,7,40,'#ffd569',3);E(0,-148,15,9,'#b5701a',3);R(-10,104,20,30,'#e9a02c',6,4);
    E(0,0,125,125,'#0b3135',10);E(0,0,118,118,'#fbf4e2',3);
    g.save();g.beginPath();g.arc(0,0,118,0,TAU);g.clip();
    R(-130,-130,260,102,grad(-118,96,'#ff6a45','#c9241f'));P('M-118 -20A118 118 0 0 0 118 -20V118H-118Z',grad(20,98,'#fffaf0','#e4d6b4'));
    P('M-92 -74Q-60 -112 -8 -112Q-62 -92 -84 -44Z','#ffffff55');
    R(-130,-36,260,88,honey,0,6);R(-130,-28,260,72,'#11474a',0,2);
    g.lineWidth=5;g.strokeStyle='#3a100c55';g.beginPath();g.arc(0,0,117,-.4,2.0);g.stroke();g.restore();
    if(top)paperLine(top.toUpperCase(),0,-51,37,{cut:'plain',track:.10,max:148,arc:-.10,s:1.7});
    paperLine(m[2],0,37,m[2].length>3?84:92,{cut:'sign',face:'Garden',max:196,s:1.7});
    if(low){const [p,q]=low.length>12?two(low):[low];if(q){paperLine(p.toUpperCase(),0,71,23,{cut:'night',track:.03,max:150,s:1.7});paperLine(q.toUpperCase(),0,95,21,{cut:'night',track:.02,max:112,s:1.7})}else paperLine(p.toUpperCase(),0,84,28,{cut:'night',track:.04,max:134,s:1.7})}}))
  },sw)
 },
 // a week on the wall: the old page folds over, six mown days and one for fishing
 calendar(item,a,out){
  const y=-400*(1-spring(sat(a/.55)))-460*out*out,lines=two(item.text),fold=ease(.22,.66,a),sy=cos(PI*fold);
  const page=(name,fn)=>pic(name,370,330,185,14,()=>{R(-160,4,320,284,'#fffaf0',7,5);fn()});
  at(0,-40,()=>{g.translate(0,40);
   for(const x of [-92,92])fishline(x,-40,y+52);
   const old=()=>page('calold',()=>{R(-160,4,320,66,grad(4,66,'#2b8b83','#17605c'),7);P('M-160 50H160V70H-160Z','#17605c');for(let r=0;r<3;r++)for(let i=0;i<7;i++)R(-143+i*41.5,92+r*62,36,50,r*7+i>17?'#f3e7c8':'#e4efd0',5,1.5)});
   if(sy<0)at(0,y+58,old,0,1,Math.min(-.03,sy*.8));
   at(0,y+58,()=>pic('calendar'+item.text,390,350,195,14,()=>{
    R(-170,-4,340,304,'#0b3135',11,9);R(-160,4,320,284,'#fffaf0',7,3);
    P('M-160 11Q-160 4 -153 4H153Q160 4 160 11V98H-160Z',grad(4,94,'#e2402f','#a81f22'),3);P('M-160 98H160V104H-160Z','#6f1419');
    if(lines.length>1){paperLine(lines[0],0,76,69,{cut:'plain',face:'Garden',max:272,s:1.7});paperLine(lines[1],0,183,80,{cut:'night',face:'Garden',max:282,s:1.7})}
    else{paperLine(lines[0],0,186,80,{cut:'night',face:'Garden',max:282,s:1.7});for(let i=0;i<5;i++)daisy(-96+i*48,54,19,petals[i])}
    for(let i=0;i<7;i++){const x=-144+i*41.5,last=i===6;R(x,214,37,58,last?'#8fdcea':'#dcebc4',5,3);
     if(!last){g.save();g.beginPath();g.roundRect(x,214,37,58,5);g.clip();R(x,248,37,24,grad(248,24,'#7fb348','#4a8a3f'));for(let q=0;q<9;q++)L(x+2+q*4.2,251,x+2+q*4.2+rnd()*3-1.5,243-rnd()*4,one(['#8fc04e','#5f9c45','#3f8f4c']),3);g.restore();E(x+18.5,229,4.2,4.2,'#c9872488')}
     else{g.save();g.beginPath();g.roundRect(x,214,37,58,5);g.clip();R(x,252,37,20,'#2f88a0');g.restore();at(x+20,238,()=>fishShape('#ff8a2a','#e05a26'),-.5,.26)}}
   }));
   if(sy>=0)at(0,y+58,old,0,1,Math.max(.03,sy));
   for(const x of [-92,92])at(x,y+58,()=>{E(0,14,9,9,'#0b3135');g.lineWidth=7;g.lineCap='round';g.strokeStyle='#b5701a';g.beginPath();g.ellipse(0,0,8,17,0,0,TAU);cast(3);g.stroke();cast(0);g.lineWidth=2.4;g.strokeStyle='#ffd569';g.beginPath();g.ellipse(-1.5,-1,8,17,0,2.4,4.4);g.stroke()})
  },swing(a,2)*.55,.92)
 },
 // a paper yard bag, filling up with what the blower sends over
 bag(item,a,out){
  const k=spring(sat(a/.55)),x=470*(1-k)+520*out*out,lines=two(item.text),land=.05*sin(a*9)*Math.exp(-a*2.2);
  at(x,0,()=>{
   pic('bagback',330,150,165,60,()=>{P('M-126 0L-118 -22L118 -22L126 0V60H-126Z','#8f6236',7);P('M-118 -14H118V40H-118Z','#6b4524')});
   const heap=mix(.55,1,ease(.4,1.35,a));at(0,26-44*heap,()=>pic('heap',340,220,170,140,()=>{for(let i=0;i<46;i++){const q=(i/45*2-1),x=q*106,y=-46*(1-q*q)+rnd()*46;leaf(x,y,44+rnd()*34,20+rnd()*12,q*1.0+(rnd()-.5)*1.5,i%6===0?'#efb23f':i%7===0?'#d9772f':greens[1+i%5])}for(let i=0;i<14;i++)tuft(-92+i*14,20,60+rnd()*36,4,(rnd()-.5)*46,tallPal[1+i%5])}));
   for(let i=0;i<15;i++){const p=sat((a-.10-i*.075)/.62);if(p<=0||p>=1)continue;const X=mix(-330-120*hash(i),-60+hash(i*3)*120,p)-x*(1-p),Y=mix(300+50*hash(i*5),0,p)-190*sin(PI*p)*(.8+.4*hash(i*7));
    at(X,Y,()=>pic('fly'+i%5,60,80,30,64,()=>leaf(0,0,50,20,0,i%5===0?'#efb23f':greens[1+i%5],3)),i+p*9*(i%2?1:-1),sat(p*6)*(.8+.3*hash(i*2)))}
   pic('bag'+item.text,360,400,180,60,()=>{
    let top='M-130 8';for(let i=0;i<20;i++)top+=`L${-130+i*13+6.5} -4L${-130+i*13+13} 8`;
    P(top+'L122 300Q121 308 112 308H-112Q-121 308 -122 300Z',grad(0,300,'#d9a566','#c48b4b'),11);
    P('M-130 8L-122 300Q-121 308 -112 308H-88L-98 12Z','#ffffff22');P('M130 8L122 300Q121 308 112 308H84L98 12Z','#5b331733');
    for(let i=0;i<150;i++)R(-118+rnd()*234,14+rnd()*285,3+rnd()*8,1.3,one(['#8f623655','#f3d6a466']),1);
    R(-126,24,252,13,'#a97440',0,2);R(-126,24,252,4,'#efc88c88');
    const L1='M-112 62Q0 50 112 62L107 248Q0 260 -107 248Z';P(L1,'#0b3135',7);at(0,156,()=>{g.translate(0,-156);P(L1,honey,1)},0,.97,.96);at(0,156,()=>{g.translate(0,-156);P(L1,'#fff8e2',1)},0,.935,.915);
    g.save();g.setLineDash([10,7]);g.lineWidth=2.4;g.strokeStyle='#c98724aa';at(0,156,()=>{g.translate(0,-156);g.stroke(new Path2D(L1))},0,.89,.85);g.restore();
    if(lines.length>1){paperLine(lines[0],0,144,lines[0].length>6?58:62,{cut:'wine',face:'Garden',max:166,s:1.7});paperLine(lines[1],0,202,56,{cut:'night',face:'Garden',max:166,s:1.7})}
    else paperLine(lines[0],0,176,66,{cut:'night',face:'Garden',max:164,s:1.7});
    at(-98,266,()=>{leaf(0,0,54,24,-.9,greens[4]);leaf(0,0,50,22,.35,cool[3]);daisy(0,0,20,petals[2])})})
  },.035+land-(1-k)*.16,1.13)
 },
 // any other words: they get the catch of the day
 fish(item,a,out){
  const y=-420*(1-spring(sat(a/.6)))-470*out*out,lines=two(item.text);
  at(0,-40,()=>{g.translate(0,40);for(const x of [-86,92])fishline(x,-40,y+118);
   at(0,y+190,()=>pic('catch'+item.text,540,330,290,165,()=>{
    P('M-150 0L-262 -86Q-232 0 -262 86Z','#0b3135',10);P('M-152 0L-250 -72Q-222 0 -250 72Z',grad(-72,144,'#f08a33','#c9501f'),3);for(const q of [-40,-14,14,40])L(-168,q*.35,-232,q,'#ffd9a077',3);
    P('M-40 -96Q20 -160 96 -92Z','#0b3135',8);P('M-28 -96Q22 -146 84 -92Z','#e0602a',2);
    const B='M-186 0Q-90 -122 70 -104Q188 -88 226 0Q188 88 70 104Q-90 122 -186 0Z';P(B,'#0b3135',11);
    at(6,0,()=>P(B,honey,3),0,.965,.94);at(6,0,()=>P(B,grad(-96,196,'#ffb04e','#f0812b','#d9602a'),1),0,.93,.89);
    P('M128 -78Q92 0 128 78L142 70Q110 0 142 -70Z','#c9501f');E(176,-24,19,19,ivory,3);E(180,-24,10,11,'#0b3135');E(183,-28,3.6,3.6,ivory);
    P('M-128 -44Q-20 -76 102 -58Q88 0 102 58Q-20 76 -128 44Q-146 0 -128 -44Z','#11474a',4);
    if(lines.length>1){paperLine(lines[0],-16,-3,55,{cut:'sign',face:'Garden',max:206,s:1.7});paperLine(lines[1],-16,48,52,{cut:'sign',face:'Garden',max:200,s:1.7})}
    else paperLine(lines[0],-16,21,64,{cut:'sign',face:'Garden',max:208,s:1.7})
   }))},swing(a,1)*.7)
 }
};
// The crew walks to the left until the blades turn round at 12 s, so the badge hangs ahead of them.
const badgeSpot=(item,kind)=>item.at||(item.from<12?[kind==='float'?236:kind==='bag'?206:kind==='fish'?300:236,kind==='bag'?96:kind==='calendar'?40:0]:[kind==='fish'?1312:kind==='bag'?1330:1366,kind==='bag'?92:0]);
function plates(){
 if(opt.get('graphics')==='0')return;
 const list=D.graphics.filter(e=>e.type==='name plate'||e.type==='contact bar').sort((a,b)=>a.from-b.from);
 if(list.length)yardSign(list);
 for(const item of D.graphics){
  if(t<=item.from||t>=item.to)continue;
  if(item.type==='logo')logoTag(item);
  if(item.type==='badge'){const kind=kindOf(item);at(...badgeSpot(item,kind),()=>BADGE[kind](item,t-item.from,ease(item.to-.34,item.to)),0,1.14)}
 }
}

// ---- truck panel ----
function panelArt(){
 P('M592 288H1460V344Q1026 382 592 344Z','#0b3135',5);P('M592 288H1460V337Q1026 375 592 337Z','#176f67',2);
 g.save();g.lineWidth=3;g.strokeStyle='#f8b538';g.beginPath();g.moveTo(600,331);g.quadraticCurveTo(1026,368,1452,331);g.stroke();g.restore();
 paperLine(D.name,1026,342,65,{cut:'plain',face:'Garden',max:800,arc:-.10,track:.012,s:1.7});
 at(1026,522,()=>ribbon(660,66,'#a3252a','#6f1419'));
 at(626,592,()=>reedCorner(0,0,1,.56));at(1426,592,()=>reedCorner(0,0,-1,.56));
 for(const chr of new Set(D.phone))sheet(chr,'Round',118,'wine','face',1.25); // ready before the first digit is spoken
 for(const chr of new Set(D.website))for(const pass of ['back','face'])sheet(chr,'Round',56,'lit',pass,1.25)
}
function panelLine(str,x,y,k,max,cut,phone){
 const line=setLine(str,'Round',k,phone?.004:0),fit=Math.min(1,max/line.wide);let n=0;
 const jobs=line.map(({chr,x:px},i)=>{
  const start=phone?(/\d/.test(chr)?D.digits[n++]:-2):mix(...D.urlTimes,i/line.length);
  return {chr,px,p:sin(PI*sat((t-start)/(phone?.35:.42)))}}).sort((a,b)=>a.p-b.p);
 at(x,y,()=>{for(const pass of ['back','face']){if(pass==='back'&&!CUTS[cut].back)continue;
  for(const {chr,px,p} of jobs)at(px,-k*.10*p,()=>{const lit=p>.41?(phone?'wine':'lit'):cut;if(pass==='back'&&!CUTS[lit].back)return;const w=wideOf(chr,'Round',k);g.drawImage(sheet(chr,'Round',k,lit,pass,1.25),-w/2,-k*1.10,w,k*1.56)},0,1+p*.13)}},0,fit)
}
CUTS.lit={face:['#ffe08a','#f8b538'],back:['#5a0f14',.09]};
