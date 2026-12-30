'use strict';
// Paper lettering, signs and badges for the landscaping films. The Red Door's kit with this film's own words, corners and badges. It uses the drawing helpers of film.js and wf-set.js
// (g, at, fill, P, R, E, L, leaf, daisy, blade, strand, cast, bake, ease ...) and only words from client.json.
//
// Each letter is a stack of cut sheets: a dark backing, a light trim, and the face with its own inlay.
// Sizes are parts of the letter size. Backings of a whole line go down first, so no sheet covers a neighbour.
const CUTS={
 cream:{face:['#fffef4','#ffe9b8'],trim:['#eda32a',.10],back:['#0c3437',.235]},
 cloth:{face:['#fffdf2','#ffeed6'],checks:1,trim:['#a3252a',.045],back:['#fff6df',.15],edge:['#0c3437',.235]}, // the picnic tablecloth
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
   set();const [c,wide]=st[pass];g.strokeStyle=c;g.fillStyle=c;g.lineWidth=k*wide*2;cast(pass===(st.edge?'edge':'back')?k*.045:k*.018);
   if(knob)E(0,-k*.10,k*(.115+wide*.8),k*(.115+wide*.8),c,0);else g.strokeText(chr,0,0);cast(0);return
  }
  if(knob){ // the full stop is the paper sun from the cover of the invitation
   const x=w/2,y=k*1.0,r=k*.088;for(let q=0;q<12;q++)at(x,y,()=>P(`M${-r*.24} ${-r}L0 ${-r*1.52}L${r*.24} ${-r}Z`,'#f79a1c'),q*TAU/12);
   E(x,y,r,r,'#ffc62e',k*.012);E(x-r*.34,y-r*.14,r*.11,r*.15,ink);E(x+r*.34,y-r*.14,r*.11,r*.15,ink);
   g.beginPath();g.arc(x,y+r*.08,r*.46,.3,PI-.3);g.strokeStyle=ink;g.lineWidth=r*.12;g.lineCap='round';g.stroke();return
  }
  const base=cutout(w,h,s,()=>{set();g.fillStyle=grad(-k*.72,k*.78,...st.face);g.fillText(chr,0,0);
   if(st.checks){g.globalCompositeOperation='source-atop';const c=k*.115;g.fillStyle='#e2352d99';for(let n=-9;n<9;n++){g.fillRect(n*c*2,-k*1.1,c,k*1.6);g.fillRect(-w,n*c*2,2*w,c)}g.globalCompositeOperation='source-over'}});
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
 at(x,y,()=>{for(const pass of ['edge','back','trim','face']){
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

// ---- opening line: the first words hang on clothes pegs, the day folds up out of the invitation ----
function openingRows(){const line=D.lines[0],words=line.text.split(/\s+/),rows=[];let n=0;for(const c of D.opening.rows){rows.push(words.slice(n,n+c).map((w,i)=>({w,i:n+i})));n+=c}return rows}
function peg(x,y,a){at(x,y,()=>{for(const j of [-1,1])at(0,0,()=>P('M1 -17L8 -14L6 6L9 19L2 19L1 4Z',j<0?'#d79a58':'#b9793f',1.6),0,j,1);R(-7,-5,14,4,'#8c9b98',1,1)},a)}
function hangingWords(){
 const cfg=D.opening;
 openingRows().slice(0,2).forEach((row,r)=>{
  const parts=row.map((o,j)=>{const big=r===0&&j===row.length-1&&row.length>1,k=big?126:82,face=big?'Garden':'Round';return {...o,big,k,face,wide:setLine(o.w,face,k,big?.012:0).wide}});
  const gap=34,total=parts.reduce((a,p)=>a+p.wide,0)+gap*(parts.length-1),fit=Math.min(1,1180/total),y0=r?242:136;let x=-total/2;
  for(const p of parts){
   const cx=800+fit*(x+p.wide/2);x+=p.wide+gap;
   const age=t-cfg.wordTimes[p.i],exit=ease(cfg.out+.035*p.i,cfg.out+.42+.035*p.i);if(age<=0||exit>=1)continue;
   const u=sat(age/.30),drop=1-(1-u)**3+sin(PI*u)*u*.16,turn=.10*sin(9*age+p.i*.9)*Math.exp(-age*2.1),a=cx+turn*34,b=y0-(1-drop)*270-620*exit*exit,top=b-fit*p.k*.80;
   for(const q of p.wide>150?[-.32,.32]:[0]){const X=a+q*p.wide*fit,Y=top+q*p.wide*fit*turn*.6;if(Y>-10){L(cx+q*p.wide*fit*.97,-20,X,Y-8,'#4a2a1488',2.4,1);L(cx+q*p.wide*fit*.97-.7,-20,X-.7,Y-8,'#fff3cf',1.1)}}
   at(a,b,()=>{const w=p.wide+140,h=p.k*2;g.drawImage(bake('word'+p.i,w,h,()=>paperLine(p.w,w/2,p.k*1.3,p.k,{cut:p.big?'cloth':'cream',face:p.face,track:p.big?.012:0}),1.35),-w/2,-p.k*1.3,w,h)},turn*.8,fit);
   for(const q of p.wide>150?[-.32,.32]:[0])peg(a+q*p.wide*fit,top+q*p.wide*fit*turn*.6+2,turn)
  }
 })
}
// drawn in the invitation's own space: it stands up from the card and folds away into it again
function popWord(){
 const cfg=D.opening,hero=openingRows().slice(2).flat();if(!hero.length||t>cfg.out+.9)return;
 const str=hero.map(o=>o.w).join('  '),own=[];hero.forEach((o,j)=>{for(let q=0;q<o.w.length+2;q++)own.push([o.i,q])});
 at(CARD.x,CARD.y,()=>paperLine(str,0,-198,150,{cut:'head',face:'Garden',track:.014,max:640,arc:-.04,s:1.8,pose:i=>{
  const [w,q]=own[i],age=t-cfg.wordTimes[w]-q*.026,u=sat(age/.34),exit=ease(cfg.out+.06+q*.018,cfg.out+.38+q*.018);if(age<=0||exit>=1)return {sy:0};
  const pop=1-(1-u)**3+.5*sin(PI*u)*(1-u)*u*2.2;return {sy:pop*(1-exit),sx:.72+.28*pop,a:(1-u)*(i%2?.2:-.2),dy:140*(1-u)*(1-u)+150*exit}
 }}),0,CARD.s)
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
function bowCorner(x,y,flip=1,k=1){at(x,y,()=>{ // a tablecloth bow with a daisy
 for(const [a,l,w,c] of [[-1.1,92,36,greens[4]],[-.35,84,32,cool[3]],[.5,88,34,greens[3]],[1.45,78,32,cool[4]],[-1.9,70,30,greens[2]]])leaf(0,6,l,w,a,c,4);
 const cloth=(p,d)=>{const q=new Path2D(p);fill(q,'#fff6e6',d);g.save();g.clip(q);g.fillStyle='#e2352d99';for(let n=-6;n<7;n++){g.fillRect(n*18,-90,9,190);g.fillRect(-110,n*18,220,9)}g.restore()};
 at(0,8,()=>{cloth('M-8 0L-46 74L-24 66L-10 82L8 6Z',5);cloth('M8 0L40 76L20 68L4 80L-6 6Z',5)});
 for(const j of [-1,1])at(0,0,()=>cloth('M0 0C-26 -52 -84 -44 -80 -2C-78 36 -28 34 0 6Z',6),0,j,1);
 daisy(0,2,27,petals[2])},0,flip*k,k)}
// little unlit bulbs draped along the top of the board
const bulbs=(w,y)=>{for(let i=0;i<4;i++){const a=-w/2+i*w/4,b=a+w/4;strand([a,y],[b,y],8,5,()=>0,0,.62);E(b,y,5,5,honey,1.5)}E(-w/2,y,5,5,honey,1.5)};
const SIGN={w:606,h:158};
function nameSide(item){
 boardStack(SIGN.w,SIGN.h,'#11474a','#f8b53899');bulbs(SIGN.w-60,-SIGN.h/2-9);bowCorner(-304,-80,1,.6);
 const tail=item.small||'';
 paperWords(item.text,0,tail?17:30,tail?106:112,{cut:'sign',face:'Garden',max:530,track:.012,s:1.7});
 if(tail)at(0,76,()=>{ribbon(Math.min(500,Math.max(330,setLine(tail,'Round',45,.02).wide+66)),62,'#f8b538','#c47f1b');paperLine(tail,0,13,45,{cut:'night',max:434,track:.02,s:1.7})})
}
function contactSide(){
 boardStack(SIGN.w,SIGN.h,'#fff8e2','#c98724aa');bulbs(SIGN.w-60,-SIGN.h/2-9);bowCorner(304,-80,-1,.6);
 paperLine(D.phone,0,17,97,{cut:'night',max:532,track:.004,s:1.7});
 at(0,76,()=>{ribbon(540,66,'#a3252a','#6f1419');paperLine(D.website,0,14,51,{cut:'plain',max:486,s:1.7})})
}
function yardSign(list){
 const from=list[0].from,to=list[list.length-1].to;if(t<=from||t>=to)return;
 const up=sat((t-from)/.5),down=ease(to-.36,to),rise=(1-up)**2*(1-2.1*up)*300+down*330;
 at(385,738+rise,()=>{
  for(const x of [-190,190]){R(x-15,30,30,330,'#a66a35',4,7);R(x-13,30,9,330,'#d79a58',2)}
  list.forEach((item,i)=>{
   const prev=list[i-1],next=list[i+1];
   // a short gap between the two sides is spent turning, half on each, so the stakes never stand there empty
   const half=(p,q)=>q.from-p.to<.7?(p.to+q.from)/2:null,h0=prev&&half(prev,item),h1=next&&half(item,next);
   if(prev&&t<(h0??item.from)||next&&t>=(h1??next.from))return;
   // turning over: the board narrows to its edge, then opens on the other side
   const a=prev?ease(h0??item.from,(h0??item.from)+.30):1,b=next?ease((h1??item.to)-.30,h1??item.to):0;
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

// ---- badges: things from this family's yard, one for each kind of claim ----
const KINDS=[['cake',/since|year|est\b|\d{4}|\d+\+?/i],['hedge',/prun|trim|hedge|shrub|bush|shear|tree/i],['glove',/weed|hand|bed|plant|garden|flower/i]];
const kindOf=item=>item.shape||(KINDS.find(([,r])=>r.test(item.text))||['invite'])[0];
function two(str){const w=str.split(' ');if(w.length<2)return [str];let i=1,m=1e9;for(let j=1;j<w.length;j++){const d=Math.max(w.slice(0,j).join(' ').length,w.slice(j).join(' ').length);if(d<m){m=d;i=j}}return [w.slice(0,i).join(' '),w.slice(i).join(' ')]}
const pic=(key,w,h,cx,cy,fn,s=1.35)=>g.drawImage(bake('badge'+key,w,h,()=>at(cx,cy,fn),s),-cx,-cy,w,h);
const spring=u=>u<=0?0:u>=1?1:1-(1-u)**3+.55*sin(PI*u)*u*(1-u)*1.6;
const swing=(a,i=0)=>.13*sin(a*5.2)*Math.exp(-a*1.25)+.018*sin(t*1.9+i);
const cord=(x,y0,y1)=>{y0-=90;L(x,y0,x,y1,'#4a2a1488',3.4,1);L(x-.8,y0,x-.8,y1,'#fff3cf',1.5)};
const BADGE={
 // the years: a party cake on a hanging shelf, its candles lit one after another
 cake(item,a,out){
  const m=item.text.match(/^(\D*?)\s*(\d[\d,]*\+?)\s*(.*)$/)||[0,'',item.text,''],top=m[1].trim(),low=m[3].trim(),y=-520*(1-spring(sat(a/.62)))-540*out*out;
  at(0,-40,()=>{g.translate(0,40);
   for(const x of [-150,150])cord(x,-60,y+372);
   for(let i=0;i<5;i++){const x=-60+i*30,k=ease(.55+i*.13,.72+i*.13,a),f=1+.14*sin(t*17+i*2.1);
    if(k>0)at(x,y+58,()=>{glowDot(0,-12,44,'#ffcf6a',.5*k);P('M0 -30C10 -16 11 -6 0 0C-11 -6 -10 -16 0 -30Z','#ff9d1f',1);P('M0 -20C5 -12 6 -5 0 -1C-6 -5 -5 -12 0 -20Z','#fff2a6')},.08*sin(t*11+i),k,k*f)}
   at(0,y+200,()=>pic('cake'+item.text,440,360,220,160,()=>{
    for(let i=0;i<5;i++){const x=-60+i*30;R(x-5.5,-138,11,52,['#e2352d','#fff6df','#2b8b83','#fff6df','#e2352d'][i],3,3);for(let q=0;q<3;q++)L(x-5,-128+q*15,x+5,-134+q*15,i%2?'#e2352d':'#fff6df',3);L(x,-138,x,-144,ink,2)}
    const tier=(w,h,y,c1,c2)=>{R(-w/2,y,w,h,grad(y,h,c1,c2),14,8);
     let d=`M${-w/2-3} ${y+8}Q${-w/2-3} ${y-9} ${-w/2+14} ${y-9}H${w/2-14}Q${w/2+3} ${y-9} ${w/2+3} ${y+8}`;const n=Math.round(w/26),s=(w+6)/n;for(let i=0;i<n;i++){const x=w/2+3-i*s,q=[13,20,10,17][i%4];d+=`V${y+8+q*.45}Q${x} ${y+12+q} ${x-s/2} ${y+12+q}Q${x-s} ${y+12+q} ${x-s} ${y+8+q*.45}`}P(d+'Z','#fffaf0',5)};
    tier(208,86,-90,'#ff7d5c','#d8362c');tier(312,122,0,'#2f9b90','#14615c');
    for(let i=0;i<13;i++)E(-144+i*24,0,7,7,i%2?'#ffbc21':'#fffaf0',2);for(let i=0;i<9;i++)E(-96+i*24,-1-90+88,6.5,6.5,i%2?'#e2352d':'#ffbc21',2);
    for(let i=0;i<14;i++)E(-150+i*23,119,9,8,'#fffaf0',2.5);
    if(top)paperLine(top.toUpperCase(),0,-22,41,{cut:'plain',track:.09,max:180,s:1.7});
    if(low){paperLine(m[2],0,72,74,{cut:'sign',face:'Garden',max:270,s:1.7});paperLine(low,0,107,33,{cut:'plain',max:280,s:1.7})}else paperLine(m[2],0,95,100,{cut:'sign',face:'Garden',max:276,s:1.7});
    R(-196,128,392,26,'#a66a35',5,9);R(-196,128,392,8,'#d79a58',4);for(const x of [-150,150]){E(x,141,7,7,'#6f4728',1);E(x,140,3.4,3.4,'#fff3cf')}
    for(const j of [-1,1])at(j*188,128,()=>{leaf(0,2,44,20,j*.9,greens[4]);leaf(0,2,38,18,-j*.2,cool[3]);daisy(0,0,17,petals[j<0?2:5])})}))
  },swing(a),1.05)
 },
 // pruning: a hanging hedge. The shears run along it once and leave the top dead level
 hedge(item,a,out){
  const y=-460*(1-spring(sat(a/.55)))-500*out*out,lines=two(item.text),W=400,go=sat((a-.42)/1.25),sx=mix(-W/2-20,W/2+60,go);
  at(0,-40,()=>{g.translate(0,40);
   for(const x of [-150,150])cord(x,-60,y+120);
   at(0,y+116,()=>{
    for(let i=0;i<17;i++){const x=-W/2+12+i*(W-24)/16,h=34+44*hash(i*3.1),d=(sx-x)/((W+80)/1.25);
     if(d<0)at(x,8,()=>pic('tuft'+i%6,90,130,45,112,()=>tuftOf(i%6)),.25*(hash(i)-.5)+.03*sin(t*3+i),.8,h/70);
     else if(d<.8)at(x+40*(hash(i*7)-.5)*d*4,8-60*d+620*d*d,()=>pic('tuft'+i%6,90,130,45,112,()=>tuftOf(i%6)),(i%2?1:-1)*5*d,.8,h/70)}
    pic('hedge'+item.text,480,290,240,40,()=>{
     for(const x of [-110,0,110])P(`M${x-9} 190L${x-6} 244H${x+7}L${x+10} 190Z`,'#7a4527',4);
     R(-W/2-20,-3,W+40,238,'#0b3135',30,11);R(-W/2-13,-3,W+26,231,'#fff6df',25,2);R(-W/2,0,W,214,'#0e4038',16,4);seed=616;
     for(let r=0;r<7;r++)for(let i=0;i<17;i++){const x=-W/2+8+i*(W-16)/16+rnd()*10-5,yy=30+r*30+rnd()*8;leaf(x,yy,36+rnd()*12,17+rnd()*5,(rnd()-.5)*2.2,r<2?greens[3+Math.floor(rnd()*3)]:rnd()>.5?greens[1+Math.floor(rnd()*3)]:cool[1+Math.floor(rnd()*3)],3)}
     R(-W/2-4,-5,W+8,8,'#c7dc7a',4,1);
     const q=new Path2D('M-164 40Q-164 28 -152 28H152Q164 28 164 40V178Q164 190 152 190H-152Q-164 190 -164 178Z');fill(q,'#0b3135',9);at(0,109,()=>{g.translate(0,-109);fill(q,honey,2)},0,.965,.93);at(0,109,()=>{g.translate(0,-109);fill(q,'#fff8e2',2)},0,.93,.865);
     if(lines.length>1){paperLine(lines[0],0,100,lines[0].length>9?54:66,{cut:'wine',face:'Garden',max:268,s:1.7});paperLine(lines[1],0,166,66,{cut:'night',face:'Garden',max:274,s:1.7})}
     else paperLine(lines[0],0,134,74,{cut:'night',face:'Garden',max:274,s:1.7})
    });
    if(a>.3&&go<1){const k=ease(.3,.45,a)*(1-ease(1.45,1.67,a)),open=.10+.30*Math.abs(sin(go*PI*6));alpha(1,()=>at(sx-8,2-150*(1-k),()=>pic('blades'+Math.round(open*20),420,220,220,110,()=>shears(0,0,open)),0,-.62,.62))}
   })
  },swing(a,2)*.6,1)
 },
 // weeding by hand: a glove reaches in, takes hold and brings the weed up, roots and all
 glove(item,a,out,flip){
  const k=spring(sat(a/.5)),x=-620*(1-k)-640*out*out,pull=ease(.62,.95,a)-.0,back=.05*sin((a-.9)*9)*Math.exp(-Math.max(0,a-.9)*2.4)*(a>.9?1:0),lines=two(item.text);
  at(x,40*(1-pull)+(a>1?3*sin(t*2.2):0),()=>{
   const J=flip?-1:1;
   at(392*J,96,()=>pic('weed',200,420,100,290,()=>{
    for(let r=0;r<9;r++){g.beginPath();g.moveTo(-9+r*2.3,10);g.bezierCurveTo(-26+r*6,40,-20+r*3,60,-40+r*10,86+26*hash(r));g.strokeStyle=r%2?'#e4d3a6':'#c9b17c';g.lineWidth=5-r%3;g.lineCap='round';cast(3);g.stroke();cast(0)}
    for(let r=0;r<14;r++)E(-26+52*hash(r*3),8+34*hash(r*7),6+5*hash(r),5+3*hash(r*2),one(['#5e3824','#7a4527','#4a2a1b']),2);
    at(0,8,()=>weedBig())}),(-.16+.10*pull+back)*J);
   for(let i=0;i<9;i++){const d=a-.70-i*.02;if(d<=0||d>.8)continue;at((392+(hash(i*5)-.5)*70)*J+(hash(i)-.5)*160*d,120+30*hash(i*3)+520*d*d-60*d,()=>R(-5,-4,11,8,i%2?'#5e3824':'#8f5631',3,2),d*7)}
   pic('sleeve'+item.text+(flip?'f':''),660,300,flip?530:130,130,()=>{
    at(0,0,()=>{R(-130,-86,190,172,grad(-86,172,'#2b9484','#166357'),10,10);for(let i=0;i<5;i++)R(-120+i*34,-84,5,168,'#0d4a4166');
     R(330,-62,132,124,'#e59a1c',40,9);R(338,-58,118,112,honey,38,3);
     const C='M40 -108Q170 -120 330 -86Q344 0 330 86Q170 120 40 108Q26 0 40 -108Z';P(C,'#0b3135',11);at(186,0,()=>{g.translate(-186,0);P(C,honey,2)},0,.965,.945);at(186,0,()=>{g.translate(-186,0);P(C,'#fff8e2',2)},0,.93,.885);
     g.save();g.setLineDash([11,8]);g.lineWidth=2.6;g.strokeStyle='#c98724aa';at(186,0,()=>{g.translate(-186,0);g.stroke(new Path2D(C))},0,.885,.82);g.restore();
     for(let j=0;j<4;j++)R(372,-54+j*27,84-j*5,27,j%2?'#ffc147':'#ffcb58',13,4);at(372,-38,()=>R(-22,-15,80,32,'#ffd36a',15,5),.55)},0,J,1);
    if(lines.length>1){paperLine(lines[0],186*J,-10,lines[0].length>9?52:70,{cut:'wine',face:'Garden',max:234,s:1.7});paperLine(lines[1],186*J,60,68,{cut:'night',face:'Garden',max:244,s:1.7})}
    else paperLine(lines[0],186*J,24,76,{cut:'night',face:'Garden',max:244,s:1.7})})
  },0,.92)
 },
 // any other words: an invitation like the family's, opening on its cord
 invite(item,a,out){
  const y=-420*(1-spring(sat(a/.55)))-470*out*out,lines=two(item.text),k=cos(PI*ease(.3,.75,a));
  at(0,-40,()=>{g.translate(0,40);for(const x of [-120,120])cord(x,-60,y+62);
   const cover=()=>pic('cover',230,250,10,10,()=>{R(0,0,200,216,'#18706c',5,7);R(9,9,182,198,'#fff1cc',4,2);for(let i=0;i<5;i++){const x=18+i*33;P(`M${x} 22H${x+32}L${x+16} 54Z`,['#f8b538','#9e2226','#18706c','#ff922e'][i%4],2)}E(100,130,44,44,honey,4);E(86,124,4.5,5.5,ink);E(114,124,4.5,5.5,ink);g.beginPath();g.arc(100,134,17,.3,PI-.3);g.strokeStyle=ink;g.lineWidth=4;g.stroke()});
   at(0,y+58,()=>{pic('invite'+item.text,470,270,235,20,()=>{R(-208,-8,416,232,'#0b3135',9,10);R(-200,0,400,216,'#fff8e2',5,3);
     for(let i=0;i<12;i++){const x=-196+i*32.6;P(`M${x} 8H${x+32}L${x+16} 40Z`,['#f8b538','#9e2226','#18706c','#ff922e'][i%4],2)}L(-198,8,198,8,'#7a4a2c',3);
     if(lines.length>1){paperLine(lines[0],0,110,66,{cut:'wine',face:'Garden',max:350,s:1.7});paperLine(lines[1],0,180,66,{cut:'night',face:'Garden',max:350,s:1.7})}else paperLine(lines[0],0,150,80,{cut:'night',face:'Garden',max:350,s:1.7});daisy(-176,194,18,petals[2]);daisy(176,194,18,petals[5])});
    if(k>-.98||a<.8)at(0,0,()=>cover(),0,Math.abs(k)<.03?.03:k,1);})
  },swing(a,1)*.6,.92)
 }
};
function tuftOf(i){for(let q=0;q<4;q++)leaf((q-1.5)*7,0,58+30*hash(i*5+q),24+8*hash(i+q),(q-1.5)*.34,(i+q)%3?greens[3+(i+q)%3]:cool[3+q%2],3)}
function weedBig(){ // a dandelion, twice the size of those in the bed
 for(let k=0;k<9;k++){const a=(k-4)*.34,len=112+50*hash(k*3);at(0,0,()=>{let p=`M-5 0`;for(let j=1;j<=6;j++)p+=`L${-(j%2?21:9)*(1-j/8)} ${-len*j/6.4}`;p+=`L0 ${-len}`;for(let j=6;j>=1;j--)p+=`L${(j%2?21:9)*(1-j/8)} ${-len*j/6.4}`;P(p+'L5 0Z',tallPal[1+k%4],4);L(0,-6,0,-len*.86,'#d6e68a88',2)},a)}
 for(const [x,h,b] of [[-26,176,0],[30,214,1]]){g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(x*.2,-h*.6,x,-h);g.strokeStyle='#6c8f3a';g.lineWidth=8;g.lineCap='round';cast(3);g.stroke();cast(0);if(b)daisy(x,-h,34,'#ffbc21',2);else{E(x,-h,28,28,'#fbf7ea',5);for(let q=0;q<18;q++)L(x,-h,x+26*cos(q*.35),-h+26*sin(q*.35),'#e2dac0',1.4);E(x,-h,7,7,'#cdbf98',1)}}
}
// The work moves right until the gardener comes in at 9 s, and left after that, so each badge hangs in the open half.
const badgeSpot=(item,kind)=>item.at||(item.from<9?[kind==='glove'?1610:1352,kind==='glove'?170:0]:[kind==='glove'?-8:kind==='cake'?240:262,kind==='glove'?186:kind==='hedge'?26:0]);
function plates(){
 if(opt.get('graphics')==='0')return;
 const list=D.graphics.filter(e=>e.type==='name plate'||e.type==='contact bar').sort((a,b)=>a.from-b.from);
 if(list.length)yardSign(list);
 for(const item of D.graphics){
  if(t<=item.from||t>=item.to)continue;
  if(item.type==='logo')logoTag(item);
  if(item.type==='badge'){const kind=kindOf(item);at(...badgeSpot(item,kind),()=>BADGE[kind](item,t-item.from,ease(item.to-.34,item.to),item.from<9),0,1.1)}
 }
}

// ---- truck panel ----
function panelArt(){
 P('M592 288H1460V344Q1026 382 592 344Z','#0b3135',5);P('M592 288H1460V337Q1026 375 592 337Z','#176f67',2);
 g.save();g.lineWidth=3;g.strokeStyle='#f8b538';g.beginPath();g.moveTo(600,331);g.quadraticCurveTo(1026,368,1452,331);g.stroke();g.restore();
 paperLine(D.name,1026,342,65,{cut:'plain',face:'Garden',max:800,arc:-.10,track:.012,s:1.7});
 at(1026,522,()=>ribbon(660,66,'#a3252a','#6f1419'));
 at(626,592,()=>bowCorner(0,0,1,.5));at(1426,592,()=>bowCorner(0,0,-1,.5));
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
