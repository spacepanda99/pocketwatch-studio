// the badge kit from The Red Door, kept in its own room so its names don't meet this film's
const Signs=(()=>{
'use strict';
// Paper lettering, signs and badges for the landscaping films. It uses the drawing helpers of film.js
// (g, at, fill, P, R, E, L, leaf, sprig, daisy, cast, bake, ease ...) and only words from client.json.
//
// Each letter is a stack of cut sheets: a dark backing, a light trim, and the face with its own inlay.
// Sizes are parts of the letter size. Backings of a whole line go down first, so no sheet covers a neighbour.
const CUTS={
 cream:{face:['#fffef4','#ffe9b8'],trim:['#eda32a',.10],back:['#0c3437',.235]},
 siding:{face:['#6fd0ba','#2f9688'],siding:1,trim:['#fff6df',.14],back:['#0c3437',.235]},
 door:{face:['#b81c1c','#8d1118'],inlay:['#ff6440','#dd2a22',.034],trim:['#fff6df',.135],back:['#0c3437',.195]},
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
  const knob=cut==='door'&&chr==='.';
  if(pass!=='face'){
   set();const [c,wide]=st[pass];g.strokeStyle=c;g.fillStyle=c;g.lineWidth=k*wide*2;cast(pass==='back'?k*.045:k*.018);
   if(knob)E(0,-k*.10,k*(.115+wide*.8),k*(.115+wide*.8),c,0);else g.strokeText(chr,0,0);cast(0);return
  }
  if(knob){ // the full stop is the brass door knob
   for(const [r,c,d] of [[.135,'#b5701a',5],[.112,'#f0a92e',3],[.078,'#ffd569',2]])E(0+w/2,k*1.10-k*.10,k*r,k*r,c,d);
   E(w/2-k*.03,k*1.10-k*.135,k*.022,k*.016,'#fff8da');return
  }
  const base=cutout(w,h,s,()=>{set();g.fillStyle=grad(-k*.72,k*.78,...st.face);g.fillText(chr,0,0);
   if(st.siding){g.globalCompositeOperation='source-atop';for(let y=-k*.95;y<k*.3;y+=k*.105){L(-w,y,w,y,'#0e4f4b88',k*.014);L(-w,y+k*.016,w,y+k*.016,'#d7fff088',k*.012)}g.globalCompositeOperation='source-over'}});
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

// ---- opening line: each word stands up out of the page as it is said ----
const small=/^(we|to|be|the|with|a|an|of|in|and|our|my|used)$/i;
function openingWords(words,starts){ // big words get their own size, little ones stack beside them
 const list=words.map((w,i)=>({w,i,big:!small.test(w)})),big=list.findIndex(o=>o.big);
 const spots=[];
 if(big>0){
  const lead=list.slice(0,big).map(o=>o.w).join(' ');
  let n=0;for(const o of list.slice(0,big)){spots.push({...o,row:0,from:n});n+=o.w.length+1}
  const after=list.slice(big+1);
  spots.push({...list[big],row:1});after.forEach((o,j)=>spots.push({...o,row:2,j,of:after.length}));
  return {lead,spots}
 }
 return {lead:words.join(' '),spots:list.reduce((a,o)=>{a.push({...o,row:0,from:a.n||0});a.n=(a.n||0)+o.w.length+1;return a},[])}
}
function standUp(start,n,i,time=t){
 const u=sat((time-start-i*.022)/.36),out=ease(3.0+n*.0055,3.36+n*.0055,time);
 const rise=u<=0?0:1-(1-u)**3+.42*sin(PI*u)*(1-u)*u*2.4;
 return {sy:rise*(1-out),sx:(.82+.18*sat(u*2))*(1-out*.75),a:(1-u)*(n%2?.20:-.20)+out*(n%2?1.5:-1.2),dy:-out*out*(150+37*(n%4)),dx:out*out*(n%3-1)*70}
}
let openLayout;
function openingTitle(){
 const [lead,hero]=D.ribbon.map(line=>line.split(/\s+/)),spanish=D.lang==='es';
 const when=spanish?[.16,.46,.87,1.07,1.42,1.57]:D.openWords?D.openWords.slice(0,8):[.36,.66,.91,1.02,1.16,1.29,1.61,1.77],late=spanish?[1.72,2.22]:D.openWords?D.openWords.slice(8):[1.89,2.14];
 openLayout=openLayout||openingWords(lead,when);
 const {lead:first,spots}=openLayout,row0=spots.filter(o=>o.row===0),one=!spots.some(o=>o.row===1);
 const y0=one?470:292;
 paperLine(first,800,y0,one?104:112,{cut:'cream',max:one?1240:1090,arc:.16,pose:i=>{
  const o=row0.reduce((a,b)=>b.from<=i?b:a);return standUp(when[o.i]??1.7,i,i-o.from)}});
 const main=spots.find(o=>o.row===1),side=spots.filter(o=>o.row===2);
 if(main){
  const k=196,word=setLine(main.w,'Garden',k,.012).wide,w2=side.length?Math.max(...side.map(o=>setLine(o.w,'Round',86,0).wide)):0;
  const total=word+(w2?w2+54:0),q=Math.min(1,1150/total);
  at(800,494,()=>{
   paperLine(main.w,-total/2+word/2,0,k,{cut:'siding',face:'Garden',track:.012,pose:i=>standUp(when[main.i],i+20,i)});
   side.forEach((o,j)=>paperLine(o.w,total/2-w2/2,side.length===1?-34:-74+j*78,86,{cut:'cream',pose:i=>standUp(when[o.i],i+27+j*4,i)}))
  },-.012,q)
 }
 const text=hero.join(' ');let mark=hero[0].length;
 paperLine(text,800,762,250,{cut:'door',face:'Garden',track:.022,max:1120,arc:-.07,pose:i=>i<=mark?standUp(late[0],i+31,i*1.6):standUp(late[1]??late[0],i+31,(i-mark-1)*1.6)});
 const wide=Math.min(1120,setLine(text,'Garden',250,.022).wide);
 for(const side of [-1,1]){
  const a=ease(side<0?1.95:2.25,side<0?2.4:2.7)*(1-ease(3.10,3.45));
  if(a>0)at(800+side*(wide/2+92),700,()=>{g.drawImage(bake('posy',330,330,()=>at(165,185,()=>{
   for(const [r,l,c] of [[.45,140,4],[1.3,118,2],[2.15,96,3],[-.35,120,3],[-1.2,96,4]])leaf(0,0,l,l*.42,r,(c%2?cool:greens)[c]);
   daisy(34,30,30,petals[2]);daisy(-30,34,26,petals[5]);daisy(0,0,54,ivory)}),1.25),-165,-185,330,330)},side*(a-1)*1.1,side*a,a)
 }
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
function corner(x,y,flip=1,k=1){at(x,y,()=>{for(const [a,l,c] of [[-1.5,88,2],[-.75,98,4],[0,84,3],[.7,66,5],[-2.2,62,4]])leaf(0,0,l,l*.42,a,(c%2?cool:greens)[c]);daisy(12,8,27,petals[7]);daisy(-20,3,24,petals[2]);daisy(-3,-14,30,ivory)},0,flip*k,k)}
const SIGN={w:606,h:158};
function nameSide(item){
 corner(-300,-66);boardStack(SIGN.w,SIGN.h,'#11474a','#f8b53899');
 const tail=item.small||'';
 paperWords(item.text,0,tail?17:30,tail?106:112,{cut:'sign',face:'Garden',max:530,track:.012,s:1.7});
 if(tail)at(0,76,()=>{ribbon(Math.min(500,Math.max(330,setLine(tail,'Round',45,.02).wide+66)),62,'#f8b538','#c47f1b');paperLine(tail,0,13,45,{cut:'night',max:434,track:.02,s:1.7})})
}
function contactSide(){
 corner(300,-66,-1);boardStack(SIGN.w,SIGN.h,'#fff8e2','#c98724aa');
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

// ---- badges: a garden object for each kind of claim ----
const KINDS=[['bloom',/since|year|est\b|\d{4}|\d+\+?/i],['edger',/edg|mow|lawn|turf|sod/i],['pot',/season|flower|color|plant|bed|mulch|garden/i]];
const kindOf=item=>item.shape||(KINDS.find(([,r])=>r.test(item.text))||['marker'])[0];
function two(str){const w=str.split(' ');if(w.length<2)return [str];let i=1,m=1e9;for(let j=1;j<w.length;j++){const d=Math.max(w.slice(0,j).join(' ').length,w.slice(j).join(' ').length);if(d<m){m=d;i=j}}return [w.slice(0,i).join(' '),w.slice(i).join(' ')]}
const pic=(key,w,h,cx,cy,fn,s=1.35)=>g.drawImage(bake('badge'+key,w,h,()=>at(cx,cy,fn),s),-cx,-cy,w,h);
const spring=u=>u<=0?0:u>=1?1:1-(1-u)**3+.55*sin(PI*u)*u*(1-u)*1.6;
const BADGE={
 // a sunflower opens ring by ring round the year
 bloom:{spot:[1418,186],draw(item,a,out){
  const m=item.text.match(/^(\D*?)\s*(\d[\d,]*\+?)\s*(.*)$/)||[0,'',item.text,''],k=j=>spring(sat((a-j)/.42))*(1-out);
  const ring=(name,n,len,wide,c,off,j)=>at(0,0,()=>pic(name,420,420,210,210,()=>{for(let i=0;i<n;i++){const q=(i+off)*TAU/n;leaf(62*sin(q),-62*cos(q),len+(i%3)*5,wide,q,c[i%c.length],5)}}),(1-k(j))*-.9,k(j));
  at(0,0,()=>pic('leaves',420,420,210,210,()=>{for(const [q,l,c] of [[2.2,176,3],[2.75,158,1],[-2.25,176,2],[-2.8,150,4]])leaf(40*sin(q),-40*cos(q),l,l*.40,q,(c%2?greens:cool)[c])}),(1-k(.05))*.5,k(.05));
  ring('outer',15,104,31,['#ee8f1f','#f39c25'],0,.10);ring('inner',15,86,27,['#ffc53a','#ffd152'],.5,.22);
  at(0,0,()=>pic('heart',260,260,130,130,()=>{E(0,0,99,99,'#5b3216',7);for(let i=0;i<46;i++){const q=i*TAU/46;E(92*cos(q),92*sin(q),4.2,4.2,i%2?'#c9812b':'#8a4f20',1)}
   E(0,0,84,84,'#11474a',4);g.lineWidth=2.4;g.strokeStyle='#f8b538aa';g.beginPath();g.arc(0,0,77,0,TAU);g.stroke();
   const top=m[1].trim(),low=m[3].trim();
   if(top)paperLine(top.toUpperCase(),0,-29,32,{cut:'plain',track:.10,max:112,arc:.10,s:1.7});
   paperLine(m[2],0,top?31:low?16:24,m[2].length>3?70:86,{cut:'sign',face:'Garden',max:144,s:1.7});
   if(low)paperLine(low.toUpperCase(),0,top?57:48,top?21:31,{cut:'plain',track:.06,max:112,s:1.7})}),0,k(.30))
 }},
 // a half-moon edger steps down into the turf
 edger:{spot:[330,0],draw(item,a,out){
  const drop=spring(sat(a/.46))*(1-out),y=-330*(1-drop),lines=two(item.text);
  const turf=ease(.0,.3,a)*(1-out);
  at(0,302+90*(1-turf),()=>pic('turfback',470,130,235,60,()=>{R(-196,-14,392,42,'#2f7a45',10,4);for(let i=0;i<46;i++)L(-190+i*8.4,-8,-190+i*8.4+rnd()*10-5,-26-rnd()*13,one(['#3f8f4c','#6da947','#2f7a45']),6,1)}));
  at(0,y,()=>pic('edger',420,360,210,20,()=>{
   R(-15,-40,30,128,'#8b4e27',4,7);R(-12,-40,11,128,'#e0a45c',3);R(-27,70,54,34,ink,7,5);
   P('M-172 96H172Q182 96 182 108V132Q178 262 96 306Q0 344 -96 306Q-178 262 -182 132V108Q-182 96 -172 96Z','#5f7f80',9);
   P('M-164 104H164Q172 104 172 112V132Q168 254 90 296Q0 331 -90 296Q-168 254 -172 132V112Q-172 104 -164 104Z',grad(100,220,'#f4fbf2','#cfe0d8','#a9c3bd'),2);
   P('M-172 118Q-60 108 -20 104H-164Q-172 104 -172 112Z','#ffffff88');for(const x of [-150,150])E(x,120,6,6,'#5f7f80',2);
   if(lines.length>1){paperLine(lines[0],0,176,70,{cut:'night',face:'Garden',max:270,s:1.7});paperLine(lines[1],0,240,70,{cut:'wine',face:'Garden',max:232,s:1.7})}
   else paperLine(lines[0],0,214,78,{cut:'night',face:'Garden',max:270,s:1.7})}));
  at(0,302+90*(1-turf),()=>pic('turf',470,130,235,60,()=>{
   P('M-206 -2Q-100 -12 0 -4Q110 -14 206 -2V34Q100 46 0 40Q-100 46 -206 34Z','#6e3e22',7);for(let i=0;i<60;i++)R(-196+rnd()*385,12+rnd()*20,5+rnd()*9,3,one(['#a96034','#4a2d21','#cc8042']),1,1);
   P('M-206 -6Q-100 -17 0 -9Q110 -19 206 -6V9Q100 18 0 12Q-100 18 -206 9Z','#4f9a49',4);for(let i=0;i<58;i++)L(-201+i*7,-3,-201+i*7+rnd()*9-5,-15-rnd()*13,one(['#94c14b','#639547','#c4d95d','#3f8f4c']),5,1)}))
 }},
 // a clay pot with a plant for every season
 pot:{spot:[1392,612],draw(item,a,out){
  const k=spring(sat(a/.40))*(1-out),lines=two(item.text);
  const stem=(name,x,tilt,j,fn)=>{const q=spring(sat((a-j)/.46))*(1-out);if(q>0)at(x,-176,()=>pic(name,220,250,110,236,fn),tilt*(.4+.6*q)+.025*sin(t*2.3+x),.4+.6*q,q)};
  stem('spring',-92,-.42,.22,()=>{L(0,20,0,-104,'#2c7443',8,3);leaf(0,-20,70,28,-1.0,greens[4]);leaf(0,-34,62,25,.95,greens[3]);daisy(0,-122,50,petals[5])});
  stem('winter',92,.42,.58,()=>{sprig(0,16,146,0,cool,4);for(const [x,y] of [[-22,-62],[20,-84],[-6,-112],[26,-44],[2,-142]]){E(x,y,10,10,ivory,3);E(x-3,y-3,3,3,'#ffffff')}});
  stem('autumn',34,.13,.46,()=>{L(0,20,0,-70,'#7b4726',8,3);for(const [q,l,c] of [[-1.75,72,'#d9672b'],[1.75,72,'#c9501f'],[-.92,92,'#ee8f2b'],[.92,92,'#dd6c22'],[0,104,'#f6a93a']])leaf(0,-62,l,l*.42,q,c,5)});
  stem('summer',-32,-.10,.34,()=>{L(0,20,0,-126,'#2c7443',9,3);leaf(0,-30,66,27,1.05,greens[3]);for(let i=0;i<13;i++){const q=i*TAU/13;leaf(18*sin(q),-150-18*cos(q),43,15,q,i%2?'#ffc53a':'#f8a428',3)}E(0,-150,25,25,'#6b3a18',4);E(0,-150,14,14,'#8f5423',2)});
  at(0,0,()=>pic('pot',400,270,200,240,()=>{
   P('M-140 -152H140L112 0H-112Z',grad(-150,150,'#d9703d','#b44f28'),10);P('M-140 -152H-86L-74 0H-112Z','#ffffff1f');
   R(-160,-196,320,54,'#e98a52',9,7);R(-152,-189,304,9,'#ffc08c88',4);
   P('M-134 -128Q0 -112 134 -128L118 -24Q0 -8 -118 -24Z','#fff6df',4);
   g.save();g.setLineDash([11,7]);g.lineWidth=2.4;g.strokeStyle='#c98724aa';g.stroke(new Path2D('M-124 -118Q0 -102 124 -118L110 -33Q0 -18 -110 -33Z'));g.restore();
   if(lines.length>1){paperLine(lines[0],0,-72,52,{cut:'night',face:'Garden',max:214,arc:-.05,s:1.7});paperLine(lines[1],0,-33,42,{cut:'wine',face:'Garden',max:180,arc:-.05,s:1.7})}
   else paperLine(lines[0],0,-48,64,{cut:'night',face:'Garden',max:210,s:1.7})}),0,.7+.3*k,k)
 }},
 // any other words: a plant marker with a sprig tied on
 marker:{spot:[1376,0],draw(item,a,out){
  const k=spring(sat(a/.46))*(1-out),lines=two(item.text);
  at(0,-340*(1-k),()=>pic('marker'+item.text,470,420,235,20,()=>{
   for(const x of [-120,120])L(x,-30,x,92,'#e3c893',7,3);
   P('M-190 84H190V236L0 318L-190 236Z','#0b3135',10);P('M-182 91H182V231L0 309L-182 231Z',honey,4);P('M-174 98H174V226L0 300L-174 226Z','#11474a',3);
   at(-168,92,()=>{leaf(0,0,96,38,-.6,greens[4]);leaf(0,0,88,36,.5,cool[3]);leaf(0,0,72,30,-1.6,greens[3]);daisy(0,0,30,ivory)});
   if(lines.length>1){paperLine(lines[0],0,164,62,{cut:'sign',face:'Garden',max:290,s:1.7});paperLine(lines[1],0,228,62,{cut:'sign',face:'Garden',max:270,s:1.7})}
   else paperLine(lines[0],0,200,70,{cut:'sign',face:'Garden',max:300,s:1.7})}),.10*sin(a*7)*Math.exp(-a*2.4))
 }}
};
function plates(){
 if(opt.get('graphics')==='0')return;
 const list=D.graphics.filter(e=>e.type==='name plate'||e.type==='contact bar').sort((a,b)=>a.from-b.from);
 if(list.length)yardSign(list);
 for(const item of D.graphics){
  if(t<=item.from||t>=item.to)continue;
  if(item.type==='logo')logoTag(item);
  if(item.type==='badge'){const b=BADGE[kindOf(item)];at(...(item.at||b.spot),()=>b.draw(item,t-item.from,ease(item.to-.30,item.to)))}
 }
}

// ---- truck panel ----
function panelArt(){
 P('M592 288H1460V344Q1026 382 592 344Z','#0b3135',5);P('M592 288H1460V337Q1026 375 592 337Z','#176f67',2);
 g.save();g.lineWidth=3;g.strokeStyle='#f8b538';g.beginPath();g.moveTo(600,331);g.quadraticCurveTo(1026,368,1452,331);g.stroke();g.restore();
 paperLine(D.name,1026,342,65,{cut:'plain',face:'Garden',max:800,arc:-.10,track:.012,s:1.7});
 at(1026,522,()=>ribbon(660,66,'#a3252a','#6f1419'));
 at(628,588,()=>corner(0,0,1,.62));at(1424,588,()=>corner(0,0,-1,.62));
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

return{BADGE,kindOf}
})();
function signs(){for(const item of D.graphics){if(item.type!=='badge'||T<=item.from||T>=item.to)continue;const b=Signs.BADGE[Signs.kindOf(item)];at(...(item.at||b.spot),()=>b.draw(item,T-item.from,ease(item.to-.30,item.to,T)))}}
