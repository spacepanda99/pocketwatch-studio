'use strict';
// Paper lettering, signs and badges, shared by the landscaping films. One copy sits in each film's folder.
// It uses the film kit's own drawing helpers (g, at, fill, P, R, E, L, leaf, sprig, daisy, cast, bake, ease ...) and only words from client.json.
// client.json "graphics": { type:'badge', text, from, to, shape, x, y, size }. The guide is "Pocket Watch badge guide".
const PW=(()=>{
const hash=n=>{const x=sin(n*127.1+11.7)*43758.5453;return x-Math.floor(x)};
const tallPal=['#3f7a3c','#57933f','#79ab45','#9dbf4f','#c0cf62','#6b8f3a'];
function tuft(x,y,h,w,lean,c){P(`M${x-w} ${y}Q${x-w*.4+lean*.3} ${y-h*.6} ${x+lean} ${y-h}Q${x+w*.9+lean*.3} ${y-h*.5} ${x+w} ${y}Z`,c,1)}
function glow(x,y,r,c,k){const z=g.createRadialGradient(x,y,0,x,y,r);z.addColorStop(0,c);z.addColorStop(1,c+'00');g.save();g.globalAlpha*=k;g.fillStyle=z;g.fillRect(x-r,y-r,2*r,2*r);g.restore()}
const glowDot=glow;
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
 paperWords(item.text,0,tail?17:30,tail?96:104,{cut:'sign',face:'Garden',max:470,track:.012,s:1.7});
 if(tail)at(0,76,()=>{ribbon(Math.min(500,Math.max(330,setLine(tail,'Round',45,.02).wide+66)),62,'#f8b538','#c47f1b');paperLine(tail,0,12,41,{cut:'night',max:400,track:.02,s:1.7})})
}
function contactSide(){
 corner(300,-66,-1);boardStack(SIGN.w,SIGN.h,'#fff8e2','#c98724aa');
 paperLine(D.phone,0,15,88,{cut:'night',max:496,track:.004,s:1.7});
 at(0,76,()=>{ribbon(540,66,'#a3252a','#6f1419');paperLine(D.website,0,13,46,{cut:'plain',max:440,s:1.7})})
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
 const ratio=mark.width/mark.height,h=Math.min(112,400/ratio),w=Math.max(230,h*ratio),W=w+70,H=Math.max(120,h+62);
 const k=sat((t-item.from)/.5),down=ease(item.to-.36,item.to),x=1532-W/2;
 at(x,752+(1-k)**2*(1-2.1*k)*300+down*300,()=>g.drawImage(bake('logo',W+140,H+140,()=>at(W/2+70,H/2+70,()=>{
  at(W/2-8,-H/2+12,()=>{leaf(0,0,62,27,.7,greens[4]);leaf(0,0,54,24,-.25,cool[3]);daisy(2,2,20,petals[2])});
  boardStack(W,H,ivory,'#c9872466');badgeLogo(0,0,w-6,h-4)}),1.35),-(W+140)/2,-(H+140)/2,W+140,H+140),.05*sin(k*9)*(1-k))
}


function two(str){const w=str.split(' ');if(w.length<2)return [str];let i=1,m=1e9;for(let j=1;j<w.length;j++){const d=Math.max(w.slice(0,j).join(' ').length,w.slice(j).join(' ').length);if(d<m){m=d;i=j}}return [w.slice(0,i).join(' '),w.slice(i).join(' ')]}
const pic=(key,w,h,cx,cy,fn,s=1.35)=>g.drawImage(bake('badge'+key,w,h,()=>at(cx,cy,fn),s),-cx,-cy,w,h);
const spring=u=>u<=0?0:u>=1?1:1-(1-u)**3+.55*sin(PI*u)*u*(1-u)*1.6;
const swing=(a,i=0)=>.13*sin(a*5.2)*Math.exp(-a*1.25)+.018*sin(t*1.9+i);
const cord=(x,y0,y1)=>{L(x,y0-90,x,y1,'#4a2a1488',3.4,1);L(x-.8,y0-90,x-.8,y1,'#fff3cf',1.5)},fishline=cord;
const yearParts=text=>{const m=text.match(/^(\D*?)\s*(\d[\d,]*\+?)\s*(.*)$/)||[0,'',text,''];return [m[1].trim().toUpperCase(),m[2],m[3].trim()]};
const BADGE={
 // a sunflower opens ring by ring round the year
 bloom(item,a,out){
  const m=item.text.match(/^(\D*?)\s*(\d[\d,]*\+?)\s*(.*)$/)||[0,'',item.text,''],k=j=>spring(sat((a-j)/.42))*(1-out);
  const ring=(name,n,len,wide,c,off,j)=>at(0,0,()=>pic(name,420,420,210,210,()=>{for(let i=0;i<n;i++){const q=(i+off)*TAU/n;leaf(62*sin(q),-62*cos(q),len+(i%3)*5,wide,q,c[i%c.length],5)}}),(1-k(j))*-.9,k(j));
  at(0,0,()=>pic('leaves',420,420,210,210,()=>{for(const [q,l,c] of [[2.2,176,3],[2.75,158,1],[-2.25,176,2],[-2.8,150,4]])leaf(40*sin(q),-40*cos(q),l,l*.40,q,(c%2?greens:cool)[c])}),(1-k(.05))*.5,k(.05));
  ring('outer',15,104,31,['#ee8f1f','#f39c25'],0,.10);ring('inner',15,86,27,['#ffc53a','#ffd152'],.5,.22);
  at(0,0,()=>pic('heart',260,260,130,130,()=>{E(0,0,99,99,'#5b3216',7);for(let i=0;i<46;i++){const q=i*TAU/46;E(92*cos(q),92*sin(q),4.2,4.2,i%2?'#c9812b':'#8a4f20',1)}
   E(0,0,84,84,'#11474a',4);g.lineWidth=2.4;g.strokeStyle='#f8b538aa';g.beginPath();g.arc(0,0,77,0,TAU);g.stroke();
   const top=m[1].trim(),low=m[3].trim();
   if(top)paperLine(top.toUpperCase(),0,-29,32,{cut:'plain',track:.10,max:112,arc:.10,s:1.7});
   paperLine(m[2],0,top?29:low?16:24,m[2].length>3?60:76,{cut:'sign',face:'Garden',max:124,s:1.7});
   if(low)paperLine(low.toUpperCase(),0,top?57:48,top?21:31,{cut:'plain',track:.06,max:112,s:1.7})}),0,k(.30))
 },
 // a half-moon edger steps down into the turf
 edger(item,a,out){
  const drop=spring(sat(a/.46))*(1-out),y=-330*(1-drop),lines=two(item.text);
  const turf=ease(.0,.3,a)*(1-out);
  at(0,302+90*(1-turf),()=>pic('turfback',470,130,235,60,()=>{R(-196,-14,392,42,'#2f7a45',10,4);for(let i=0;i<46;i++)L(-190+i*8.4,-8,-190+i*8.4+rnd()*10-5,-26-rnd()*13,one(['#3f8f4c','#6da947','#2f7a45']),6,1)}));
  at(0,y,()=>pic('edger',420,360,210,20,()=>{
   R(-15,-40,30,128,'#8b4e27',4,7);R(-12,-40,11,128,'#e0a45c',3);R(-27,70,54,34,ink,7,5);
   P('M-172 96H172Q182 96 182 108V132Q178 262 96 306Q0 344 -96 306Q-178 262 -182 132V108Q-182 96 -172 96Z','#5f7f80',9);
   P('M-164 104H164Q172 104 172 112V132Q168 254 90 296Q0 331 -90 296Q-168 254 -172 132V112Q-172 104 -164 104Z',grad(100,220,'#f4fbf2','#cfe0d8','#a9c3bd'),2);
   P('M-172 118Q-60 108 -20 104H-164Q-172 104 -172 112Z','#ffffff88');for(const x of [-150,150])E(x,120,6,6,'#5f7f80',2);
   if(lines.length>1){paperLine(lines[0],0,176,62,{cut:'night',face:'Garden',max:240,s:1.7});paperLine(lines[1],0,233,60,{cut:'wine',face:'Garden',max:200,s:1.7})}
   else paperLine(lines[0],0,214,78,{cut:'night',face:'Garden',max:270,s:1.7})}));
  at(0,302+90*(1-turf),()=>pic('turf',470,130,235,60,()=>{
   P('M-206 -2Q-100 -12 0 -4Q110 -14 206 -2V34Q100 46 0 40Q-100 46 -206 34Z','#6e3e22',7);for(let i=0;i<60;i++)R(-196+rnd()*385,12+rnd()*20,5+rnd()*9,3,one(['#a96034','#4a2d21','#cc8042']),1,1);
   P('M-206 -6Q-100 -17 0 -9Q110 -19 206 -6V9Q100 18 0 12Q-100 18 -206 9Z','#4f9a49',4);for(let i=0;i<58;i++)L(-201+i*7,-3,-201+i*7+rnd()*9-5,-15-rnd()*13,one(['#94c14b','#639547','#c4d95d','#3f8f4c']),5,1)}))
 },
 // a clay pot with a plant for every season
 pot(item,a,out){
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
   if(lines.length>1){paperLine(lines[0],0,-75,42,{cut:'night',face:'Garden',max:172,arc:-.05,s:1.7});paperLine(lines[1],0,-41,36,{cut:'wine',face:'Garden',max:150,arc:-.05,s:1.7})}
   else paperLine(lines[0],0,-48,64,{cut:'night',face:'Garden',max:210,s:1.7})}),0,.7+.3*k,k)
 },
 // any other words: a plant marker with a sprig tied on
 marker(item,a,out){
  const k=spring(sat(a/.46))*(1-out),lines=two(item.text);
  at(0,-340*(1-k),()=>pic('marker'+item.text,470,420,235,20,()=>{
   for(const x of [-120,120])L(x,-30,x,92,'#e3c893',7,3);
   P('M-190 84H190V236L0 318L-190 236Z','#0b3135',10);P('M-182 91H182V231L0 309L-182 231Z',honey,4);P('M-174 98H174V226L0 300L-174 226Z','#11474a',3);
   at(-168,92,()=>{leaf(0,0,96,38,-.6,greens[4]);leaf(0,0,88,36,.5,cool[3]);leaf(0,0,72,30,-1.6,greens[3]);daisy(0,0,30,ivory)});
   if(lines.length>1){paperLine(lines[0],0,164,62,{cut:'sign',face:'Garden',max:290,s:1.7});paperLine(lines[1],0,228,62,{cut:'sign',face:'Garden',max:270,s:1.7})}
   else paperLine(lines[0],0,200,70,{cut:'sign',face:'Garden',max:300,s:1.7})}),.10*sin(a*7)*Math.exp(-a*2.4))
 },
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
    if(top)paperLine(top.toUpperCase(),0,-50,33,{cut:'plain',track:.10,max:134,arc:-.10,s:1.7});
    paperLine(m[2],0,33,m[2].length>3?72:82,{cut:'sign',face:'Garden',max:164,s:1.7});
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
    if(lines.length>1){paperLine(lines[0],0,74,60,{cut:'plain',face:'Garden',max:242,s:1.7});paperLine(lines[1],0,180,72,{cut:'night',face:'Garden',max:250,s:1.7})}
    else{paperLine(lines[0],0,186,80,{cut:'night',face:'Garden',max:282,s:1.7});for(let i=0;i<5;i++)daisy(-96+i*48,54,19,petals[i])}
    for(let i=0;i<7;i++){const x=-144+i*41.5,last=i===6;R(x,214,37,58,last?'#8fdcea':'#dcebc4',5,3);
     if(!last){g.save();g.beginPath();g.roundRect(x,214,37,58,5);g.clip();R(x,248,37,24,grad(248,24,'#7fb348','#4a8a3f'));for(let q=0;q<9;q++)L(x+2+q*4.2,251,x+2+q*4.2+rnd()*3-1.5,243-rnd()*4,one(['#8fc04e','#5f9c45','#3f8f4c']),3);g.restore();E(x+18.5,229,4.2,4.2,'#c9872488')}
     else{g.save();g.beginPath();g.roundRect(x,214,37,58,5);g.clip();R(x,252,37,20,'#2f88a0');g.restore();E(x+18.5,240,9,9,'#ffc53a',1)}}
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
    if(lines.length>1){paperLine(lines[0],0,144,lines[0].length>6?54:58,{cut:'wine',face:'Garden',max:148,s:1.7});paperLine(lines[1],0,200,52,{cut:'night',face:'Garden',max:148,s:1.7})}
    else paperLine(lines[0],0,176,66,{cut:'night',face:'Garden',max:164,s:1.7});
    at(-98,266,()=>{leaf(0,0,54,24,-.9,greens[4]);leaf(0,0,50,22,.35,cool[3]);daisy(0,0,20,petals[2])})})
  },.035+land-(1-k)*.16,1.13)
 },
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
    if(low){paperLine(m[2],0,72,74,{cut:'sign',face:'Garden',max:270,s:1.7});paperLine(low,0,107,33,{cut:'plain',max:280,s:1.7})}else paperLine(m[2],0,93,74,{cut:'sign',face:'Garden',max:206,s:1.7});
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
     if(lines.length>1){paperLine(lines[0],0,98,lines[0].length>9?48:57,{cut:'wine',face:'Garden',max:236,s:1.7});paperLine(lines[1],0,157,57,{cut:'night',face:'Garden',max:236,s:1.7})}
     else paperLine(lines[0],0,134,74,{cut:'night',face:'Garden',max:274,s:1.7})
    });
    if(a>.3&&go<1){const k=ease(.3,.45,a)*(1-ease(1.45,1.67,a)),open=.08+.17*Math.abs(sin(go*PI*6));alpha(1,()=>at(sx-8,-16-150*(1-k),()=>pic('blades'+Math.round(open*20),420,220,220,110,()=>shears(0,0,open)),0,-.62,.62))}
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
    if(lines.length>1){paperLine(lines[0],186*J,-10,lines[0].length>9?46:58,{cut:'wine',face:'Garden',max:192,s:1.7});paperLine(lines[1],186*J,56,54,{cut:'night',face:'Garden',max:192,s:1.7})}
    else paperLine(lines[0],186*J,24,76,{cut:'night',face:'Garden',max:244,s:1.7})})
  },0,.92)
 },
 // years: a kitchen clock whose hands spin round and settle
 clock(item,a,out){
  const [top,num,low]=yearParts(item.text),k=spring(sat(a/.5))*(1-out),turn=ease(0,1.25,a);
  at(0,0,()=>{
   pic('clock'+item.text,420,460,210,220,()=>{
    for(const j of [-1,1]){R(j*92-14,150,28,58,'#7a4527',8,6);E(j*78,-164,44,36,'#0b3135',7);E(j*78,-165,37,29,'#f0a92e',3);E(j*78-9,-172,13,9,'#ffd98a')}
    R(-8,-210,16,40,'#b5701a',6,5);E(0,-212,20,13,'#f0a92e',4);
    E(0,0,176,176,'#0b3135',12);E(0,0,168,168,'#c9302b',4);E(0,0,146,146,'#8d1118',2);E(0,0,140,140,'#fff8e2',3);
    for(let i=0;i<60;i++){const q=i*TAU/60,b=i%5===0;L(cos(q)*(b?120:126),sin(q)*(b?120:126),cos(q)*131,sin(q)*131,b?'#123e42':'#c98724',b?7:3)}
    if(top)paperLine(top,0,4,36,{cut:'night',track:.10,max:150,s:1.7});
    paperLine(num,0,top?70:low?44:52,num.length>3?76:92,{cut:'wine',face:'Garden',max:176,s:1.7});
    if(low)paperLine(low.toUpperCase(),0,top?108:88,26,{cut:'night',max:150,track:.04,s:1.7})});
   // the hands stop at ten past ten, above the words
   for(const [q,l,w,c] of [[-1.02+turn*TAU*1-TAU,58,13,'#123e42'],[1.02+turn*TAU*3-3*TAU,82,9,'#123e42']])at(0,-58,()=>P(`M${-w/2} 10L${-w*.36} ${-l*.62}L0 ${-l*.74}L${w*.36} ${-l*.62}L${w/2} 10Z`,c,4),q);
   E(0,-58,11,11,'#f0a92e',3)
  },(1-k)*-.7+.045*sin(a*19)*Math.exp(-a*2.6),Math.max(.01,k))
 },
 // design: a rolled plan opens, and the pencil draws the garden on it
 plan(item,a,out){
  const lines=two(item.text),k=ease(.05,.62,a)*(1-out),w=Math.max(26,430*k),rise=(1-spring(sat(a/.4)))*-330-360*out*out;
  at(0,rise,()=>{
   g.save();g.beginPath();g.rect(-w/2-4,-190,w+8,400);g.clip();
   pic('plan'+item.text,480,380,240,170,()=>{
    R(-220,-140,440,280,'#0b3135',4,11);R(-216,-136,432,272,'#1d6f7d',3,3);R(-216,-136,432,272,grad(-136,272,'#2a8794','#155c69'),3);
    g.lineWidth=1.4;g.strokeStyle='#bfe8ea3c';for(let x=-204;x<216;x+=24){g.beginPath();g.moveTo(x,-134);g.lineTo(x,134);g.stroke()}for(let y=-124;y<134;y+=24){g.beginPath();g.moveTo(-214,y);g.lineTo(214,y);g.stroke()}
    if(lines.length>1){paperLine(lines[0],0,-52,lines[0].length>9?60:70,{cut:'sign',face:'Garden',max:330,s:1.7});paperLine(lines[1],0,24,lines[1].length>9?60:70,{cut:'sign',face:'Garden',max:330,s:1.7})}
    else paperLine(lines[0],0,14,92,{cut:'sign',face:'Garden',max:372,s:1.7})});
   // the drawing: house, tree, path and bushes in one line
   const d=ease(.5,1.5,a),pts=[[-196,112],[-168,112],[-168,84],[-140,62],[-112,84],[-112,112],[-86,112],[-86,92],[-104,84],[-98,64],[-80,58],[-62,66],[-58,84],[-76,92],[-76,112],[-30,112],[-18,96],[0,104],[12,94],[28,104],[34,112],[80,112],[88,96],[96,112],[120,112],[128,92],[136,112],[196,112]];
   let len=0;const seg=pts.slice(1).map((p,i)=>{const l=Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1]);len+=l;return l});let left=len*d,tip=pts[0];
   g.beginPath();g.moveTo(...pts[0]);for(let i=0;i<seg.length&&left>0;i++){const u=Math.min(1,left/seg[i]),[x0,y0]=pts[i],[x1,y1]=pts[i+1];tip=[mix(x0,x1,u),mix(y0,y1,u)];g.lineTo(...tip);left-=seg[i]}
   g.lineWidth=5;g.lineJoin=g.lineCap='round';g.strokeStyle='#fff6df';if(d>0)g.stroke();
   g.restore();
   for(const j of [-1,1])at(j*w/2,0,()=>pic('roll',70,360,35,170,()=>{R(-17,-150,34,300,'#0b3135',15,8);R(-14,-147,28,294,grad(-147,294,'#e8f3ee','#9fc7c8'),13,2);R(-14,-147,10,294,'#ffffff88',8);for(const y of [-147,147])E(0,y,14,7,'#5f9ea6',1)}),0,j,1);
   const pen=ease(.35,.6,a)*(1-ease(1.75,2.05,a));if(pen>0)alpha(Math.min(1,pen*2),()=>at(tip[0],tip[1]-60*(1-pen),()=>pic('pencil',60,230,30,215,()=>{P('M0 0L-13 -34V-178H13V-34Z','#0b3135',7);P('M0 0L-11 -34H11Z','#f3d9a8');P('M0 0L-4 -12H4Z','#123e42');R(-11,-172,22,138,'#f8b538');R(-11,-172,8,138,'#ffd98a');R(-11,-190,22,20,'#c3cfc8',2,1);R(-11,-206,22,18,'#e8695a',5,2)}),1.2+.05*sin(t*26)*(d<1?1:0),.62))
  },-.03+.02*sin(t*1.5),1)
 },
 // stone work: pavers drop onto the stack, one line of words to a stone
 pavers(item,a,out){
  const lines=two(item.text),n=lines.length,H=92,stone=(key,w,h,word,c)=>pic('paver'+key+word,w+60,h+60,w/2+30,h/2+30,()=>{
   seed=300+key*7;R(-w/2,-h/2+10,w,h,'#5d4a38',12,10);R(-w/2,-h/2,w,h-4,grad(-h/2,h,...c),12,3);P(`M${-w/2+10} ${-h/2+4}H${w/2-10}L${w/2-22} ${-h/2+16}H${-w/2+22}Z`,'#ffffff55');
   for(let i=0;i<70;i++)E((rnd()-.5)*(w-24),(rnd()-.5)*(h-22),1+rnd()*3.6,1+rnd()*2,one(['#a98a63','#fff4d6','#8f7353','#cbb088']));
   if(word)paperLine(word,0,h*.20,word.length>9?56:68,{cut:key%2?'wine':'night',face:'Garden',max:w-44,s:1.7})});
  const C=[['#f4dfb4','#dcbf8c'],['#ead0a0','#cfae7c'],['#e3c9a6','#c2a07a']];
  const drop=(i,y,fn,tilt)=>{const u=sat((a-.12*i)/.34),land=sin(PI*sat((a-.12*i-.34)/.2))*5;if(u>0)at((i%2?10:-8),y-620*(1-u)*(1-u*.4)+land-560*out*out,fn,(1-u)*tilt)};
  drop(0,128,()=>stone(0,410,64,'',C[2]),-.2);
  if(n>1)drop(1,128-78,()=>stone(1,384,H,lines[1],C[1]),.24);
  drop(n>1?2:1,n>1?50-91:36,()=>stone(2,n>1?356:396,H,lines[0],C[0]),-.26);
  const s=spring(sat((a-.62)/.4))*(1-out);if(s>0)at(-184,n>1?-92:-14,()=>pic('moss',150,130,70,105,()=>{for(const [q,l,c] of [[-1.1,60,3],[-.45,72,4],[.2,62,2],[.9,56,5]])leaf(0,0,l,l*.44,q,greens[c]);daisy(-8,-6,24,petals[2]);daisy(26,0,18,ivory)}),(1-s)*.6,s)
 },
 // years: a suitcase for a film about going away, with the year on its label
 suitcase(item,a,out){
  const [top,num,low]=yearParts(item.text),k=spring(sat(a/.55)),x=-560*(1-k),hop=-520*out*out-26*Math.abs(sin(a*9))*Math.exp(-a*3.4);
  at(x,hop,()=>pic('case'+item.text,470,420,235,220,()=>{
   g.lineWidth=20;g.lineCap='round';g.strokeStyle='#5b2f1a';cast(7);g.beginPath();g.moveTo(-58,-142);g.quadraticCurveTo(-56,-196,-22,-196);g.lineTo(22,-196);g.quadraticCurveTo(56,-196,58,-142);g.stroke();cast(0);g.lineWidth=8;g.strokeStyle='#c98445';g.stroke();
   R(-206,-146,412,296,'#0b3135',30,12);R(-198,-138,396,280,grad(-138,280,'#1f8a80','#14615c'),26,3);R(-198,-6,396,12,'#0e4a47',0,2);R(-198,-138,396,18,'#3aa598',14);
   for(const j of [-1,1]){R(j*138-22,-146,44,296,'#a8592c',5,5);R(j*138-22,-146,10,296,'#d8864a',4);R(j*138-17,-22,34,42,'#f0a92e',6,4);R(j*138-9,-12,18,22,'#8a4f20',3)}
   for(const [u,v] of [[-1,-1],[1,-1],[-1,1],[1,1]])at(u*198,2+v*140,()=>P('M0 0H-58Q-50 44 0 58Z','#a8592c',4),0,u,-v);
   for(const x of [-150,150])E(x,156,17,17,ink,4);
   R(-112,-88,224,184,'#0b3135',14,7);R(-105,-81,210,170,'#fff8e2',10,2);g.save();g.setLineDash([10,7]);g.lineWidth=2.4;g.strokeStyle='#c98724';g.strokeRect(-95,-71,190,150);g.restore();
   if(top)paperLine(top,0,-18,33,{cut:'night',track:.10,max:140,s:1.7});
   paperLine(num,0,top?41:low?14:22,num.length>3?68:80,{cut:'wine',face:'Garden',max:146,s:1.7});if(low)paperLine(low.toUpperCase(),0,top?78:62,25,{cut:'night',max:160,s:1.7});
   at(-166,-106,()=>{E(0,0,26,26,'#ffd152',2);for(let i=0;i<8;i++)at(0,0,()=>R(-2,-24,4,8,'#e8695a'),i*TAU/8)});at(166,104,()=>{E(0,0,24,24,'#fff8e2',2);leaf(-3,14,30,15,.3,greens[3])})
  }),-.05*(1-k)*3+.03*sin(a*8)*Math.exp(-a*2),1)
 },
 // years: an opening-night sign whose bulbs come on one after another
 marquee(item,a,out){
  const [top,num,low]=yearParts(item.text),y=-470*(1-spring(sat(a/.55)))-500*out*out,B=[];
  for(let i=0;i<9;i++)B.push([-160+i*40,-114],[-160+i*40,114]);for(let i=0;i<5;i++)B.push([-196,-76+i*38],[196,-76+i*38]);
  B.sort((p,q)=>Math.atan2(p[1],p[0])-Math.atan2(q[1],q[0]));
  at(0,-60,()=>{g.translate(0,60);for(const x of [-130,130])cord(x,-60,y+70);
   at(0,y+190,()=>{pic('marquee'+item.text,500,400,250,210,()=>{
     P('M-120 -128Q-104 -196 0 -200Q104 -196 120 -128Z','#0b3135',9);P('M-108 -128Q-92 -184 0 -188Q92 -184 108 -128Z','#f0a92e',2);for(let i=-2;i<=2;i++)L(i*12,-130,i*40,-172+Math.abs(i)*9,'#c9302b',7,1);
     R(-224,-142,448,284,'#0b3135',34,12);R(-215,-133,430,266,grad(-133,266,'#d8362c','#a81f22'),28,3);R(-172,-90,344,180,'#6f1419',16,2);R(-167,-85,334,170,'#fff8e2',13,2);
     if(top)paperLine(top,0,-27,42,{cut:'night',track:.12,max:220,s:1.7});paperLine(num,0,top?54:low?18:32,num.length>3?96:108,{cut:'wine',face:'Garden',max:252,s:1.7});if(low)paperLine(low.toUpperCase(),0,top?80:70,28,{cut:'night',max:270,s:1.7});
     for(const [x,yy] of B)E(x,yy,10,10,'#5a0f14')});
    for(const [i,[x,yy]] of B.entries()){const on=sat((a-.45-i*.018)/.08);if(on>0){const w=.72+.28*(Math.sin(t*7-i*TAU/4)>0?1:0);glow(x,yy,30,'#ffd873',.75*on*w);E(x,yy,8.5,8.5,w>.9?'#fff6c9':'#ffd873',1)}}
   })},swing(a,1)*.6)
 },
 // years: a stepping stone, set down in the grass
 stepstone(item,a,out){
  const [top,num,low]=yearParts(item.text),u=sat(a/.4),y=-420*(1-u)*(1-u*.5)-0*out+470*out*out,land=sat((a-.4)/.3),sq=1-.07*sin(PI*land)*(1-land);
  at(0,y,()=>pic('step'+item.text,560,360,280,180,()=>{seed=77;
   const S='M-214 -30L-150 -112L-20 -128L128 -116L222 -44L212 56L118 116L-60 126L-190 82Z';
   at(0,16,()=>P(S,'#4e3a2a',12));P(S,grad(-128,254,'#fbe6bd','#e2c492','#cfae7c'),3);at(0,0,()=>{g.lineWidth=5;g.strokeStyle='#fff6d999';g.stroke(new Path2D(S))},0,.94,.92);
   for(let i=0;i<120;i++){const q=rnd()*TAU,r=sqrt(rnd());E(cos(q)*r*180,sin(q)*r*98,1+rnd()*4,1+rnd()*2,one(['#b9976a','#fff8e0','#a58359','#d9bd8c']))}
   if(top)paperLine(top,4,-40,46,{cut:'night',track:.12,max:210,s:1.7});paperLine(num,4,top?49:low?14:28,num.length>3?104:116,{cut:'wine',face:'Garden',max:262,s:1.7});if(low)paperLine(low.toUpperCase(),0,top?92:76,30,{cut:'night',max:250,s:1.7})}),(1-u)*-.35,1/sq,sq);
  const k=spring(sat((a-.42)/.45))*(1-out);if(k>0)for(const [x,yy,j] of [[-218,104,-1],[214,100,1]])at(x,yy,()=>pic('stepgrass',170,150,85,120,()=>{for(let i=0;i<11;i++)tuft(-52+i*10,18,40+30*hash(i),4,(hash(i*3)-.5)*30,tallPal[i%5]);for(const [q,l,c] of [[-.9,58,3],[.1,66,4],[.8,54,2]])leaf(0,14,l,l*.42,q,greens[c]);daisy(-10,2,25,petals[5]);daisy(24,8,18,ivory)}),0,j*k,k)
 },
 // years: a birdhouse on its post. Its owner looks out to see who is there
 birdhouse(item,a,out){
  const [top,num,low]=yearParts(item.text),y=560*(1-spring(sat(a/.55)))+600*out*out,peek=ease(.6,.85,a)*(1-ease(2.6,2.8,a)),blink=Math.abs(a-1.5)<.06;
  at(0,y,()=>{
   if(item.post!==0)pic('bhpost',70,420,35,20,()=>{R(-17,0,34,390,'#7a4527',4,8);R(-17,0,11,390,'#b5743f',3)});
   at(0,0,()=>{pic('bhback',420,440,210,300,()=>{P('M-150 -110L0 -240L150 -110V60H-150Z','#0b3135',12);P('M-142 -106L0 -230L142 -106V52H-142Z',grad(-230,280,'#2f9b90','#17605c'),3);for(let i=0;i<7;i++)L(-140,-96+i*22,140,-96+i*22,'#0e4a4755',3);E(0,-140,46,46,'#0b3135',3);E(0,-140,39,39,'#1c1512')});
    g.save();g.beginPath();g.arc(0,-140,39,0,TAU);g.rect(0,-220,130,120);g.clip();
    at(-52+70*peek,-132,()=>pic('bhbird',150,130,60,70,()=>{E(0,0,44,40,'#e8695a',5);E(-6,-6,40,32,'#3b6f8f',3);E(8,12,30,24,'#ffb04e',2);P('M38 -6L70 2L38 12Z','#f0a92e',3);E(18,-10,9,9,ivory,1);E(20,-10,5.4,5.4,'#1c1512')}),.08*sin(t*5)*peek);if(blink&&peek>.9)L(26,-142,46,-142,'#2b5873',11);
    g.restore();
    pic('bhfront'+item.text,480,440,240,300,()=>{
     for(const j of [-1,1])at(0,0,()=>{P('M-8 -262L186 -98L168 -76L-8 -226Z','#0b3135',9);P('M-4 -254L176 -99L166 -86L-4 -232Z','#c9302b',2);for(let i=0;i<5;i++)L(16+i*32,-230+i*27.5,8+i*32,-214+i*27.5,'#8d1118',4)},0,j,1);
     R(-8,-88,16,40,'#b5743f',4,4);E(0,-90,10,10,'#e0a45c',3);
     R(-128,-66,256,132,'#0b3135',12,7);R(-121,-59,242,118,'#fff8e2',9,2);
     if(top)paperLine(top,0,-23,31,{cut:'night',track:.12,max:170,s:1.7});paperLine(num,0,top?34:low?8:16,num.length>3?66:78,{cut:'wine',face:'Garden',max:180,s:1.7});if(low)paperLine(low.toUpperCase(),0,top?56:48,22,{cut:'night',max:200,s:1.7});
     R(-160,54,320,22,'#a66a35',5,6);R(-160,54,320,7,'#d79a58',3);for(const j of [-1,1])at(j*146,52,()=>{leaf(0,2,42,20,j*.8,greens[4]);leaf(0,2,36,17,-j*.3,cool[3]);daisy(0,-2,17,petals[j<0?2:5])})})
   },.02*sin(a*9)*Math.exp(-a*2))
  })
 },
 // years: a straw beehive with a bee on its rounds
 hive(item,a,out){
  const [top,num,low]=yearParts(item.text),k=spring(sat(a/.5)),y=-480*(1-k)-520*out*out;
  const bee=(x,yy,s,dir)=>at(x,yy,()=>{const f=.7+.3*sin(t*46);at(-4,-15,()=>{E(-9,-15,12,21*f,'#eef7f4dd',2);E(9,-15,12,21*f,'#ffffffdd',2)});E(0,0,27,19,'#f8b538',4);for(const q of [-9,3])R(q,-17,8,34,'#4a2a14',3);E(23,-2,13,13,'#4a2a14',2);E(27,-4,3,3,ivory)},.12*sin(t*6),s*dir,s);
  const q=a*2.5+.6,bx=235*cos(q),by=-20+(sin(q)<0?92:158)*sin(q);
  if(sin(q)<0)bee(bx,y+by,.95,-sin(q)>0?1:-1);
  at(0,0,()=>{for(const x of [0])cord(x,-250,y-168);
   at(0,y,()=>pic('hive'+item.text,480,440,240,230,()=>{seed=61;
    E(0,-176,17,17,'#8a5a24',6);E(0,-176,8,8,'#dfe7d6');
    const W=[78,122,154,176,188,190,180];W.forEach((w,i)=>{const yy=-138+i*45;R(-w-7,yy-23,2*w+14,56,'#5e3a15',27,i?5:9)});
    W.forEach((w,i)=>{const yy=-138+i*45;R(-w,yy-18,2*w,44,grad(yy-18,44,'#ffdc83','#e5a63a','#c98328'),22,2);for(let x=-w+16;x<w-8;x+=20)L(x+6,yy-14,x-2,yy+20,'#a8691f77',4)});
    E(0,150,40,34,'#5e3a15',2);E(0,154,32,28,'#2a180b');
    const Q='M-132 -78Q0 -96 132 -78Q146 2 132 88Q0 104 -132 88Q-146 2 -132 -78Z';P(Q,'#0b3135',9);at(0,4,()=>P('M-126 -76Q0 -92 126 -76Q138 -2 126 78Q0 94 -126 78Q-138 -2 -126 -76Z','#fff8e2',2),0,.965,.95);
    if(top)paperLine(top,0,-20,38,{cut:'night',track:.12,max:180,s:1.7});paperLine(num,0,top?50:low?16:26,num.length>3?82:92,{cut:'wine',face:'Garden',max:198,s:1.7});if(low)paperLine(low.toUpperCase(),0,top?80:62,25,{cut:'night',max:210,s:1.7});
    at(-150,96,()=>{leaf(0,0,60,27,-.7,greens[4]);leaf(0,0,54,24,.4,cool[3]);daisy(0,0,24,petals[5])});at(152,-86,()=>{leaf(0,0,48,22,.8,greens[3]);daisy(0,0,19,ivory)})}),0,1,1)
  },swing(a,1)*.7);
  if(sin(q)>=0)bee(bx,y+by,1.05,-1)
 },
};
function tuftOf(i){for(let q=0;q<4;q++)leaf((q-1.5)*7,0,58+30*hash(i*5+q),24+8*hash(i+q),(q-1.5)*.34,(i+q)%3?greens[3+(i+q)%3]:cool[3+q%2],3)}
function weedBig(){ // a dandelion, twice the size of those in the bed
 for(let k=0;k<9;k++){const a=(k-4)*.34,len=112+50*hash(k*3);at(0,0,()=>{let p=`M-5 0`;for(let j=1;j<=6;j++)p+=`L${-(j%2?21:9)*(1-j/8)} ${-len*j/6.4}`;p+=`L0 ${-len}`;for(let j=6;j>=1;j--)p+=`L${(j%2?21:9)*(1-j/8)} ${-len*j/6.4}`;P(p+'L5 0Z',tallPal[1+k%4],4);L(0,-6,0,-len*.86,'#d6e68a88',2)},a)}
 for(const [x,h,b] of [[-26,176,0],[30,214,1]]){g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(x*.2,-h*.6,x,-h);g.strokeStyle='#6c8f3a';g.lineWidth=8;g.lineCap='round';cast(3);g.stroke();cast(0);if(b)daisy(x,-h,34,'#ffbc21',2);else{E(x,-h,28,28,'#fbf7ea',5);for(let q=0;q<18;q++)L(x,-h,x+26*cos(q*.35),-h+26*sin(q*.35),'#e2dac0',1.4);E(x,-h,7,7,'#cdbf98',1)}}
}

// Which object suits which words. The plain plant marker only shows when a badge is still missing.
const KINDS=[['bloom',/since|year|est\b|\d{4}|\d+\+?/i],['plan',/design|plan/i],['pavers',/patio|paver|stone|hardscape|wall/i],['edger',/edg|turf|sod/i],['calendar',/week|month|mow|lawn care/i],['bag',/clean|haul|leaf|leaves|visit/i],['hedge',/prun|trim|hedge|shrub|tree/i],['glove',/weed/i],['pot',/season|flower|color|plant|bed|mulch|garden/i]];
const kindOf=item=>item.shape||(KINDS.find(([,r])=>r.test(item.text))||['marker'])[0];
function badges(){for(const item of D.graphics)if(item.type==='badge'&&t>item.from&&t<item.to)at(item.x,item.y,()=>BADGE[kindOf(item)](item,t-item.from,ease(item.to-.32,item.to),item.flip),0,item.size||1)}
function plates(){
 if(opt.get('graphics')==='0')return;
 const list=D.graphics.filter(e=>e.type==='name plate'||e.type==='contact bar').sort((a,b)=>a.from-b.from);
 if(list.length)yardSign(list);
 for(const item of D.graphics)if(item.type==='logo'&&t>item.from&&t<item.to)logoTag(item);
 badges()
}
function panelArt(){
 P('M592 284H1460V355Q1026 393 592 355Z','#0b3135',5);P('M592 284H1460V348Q1026 386 592 348Z','#176f67',2);
 g.save();g.lineWidth=3;g.strokeStyle='#f8b538';g.beginPath();g.moveTo(600,343);g.quadraticCurveTo(1026,381,1452,343);g.stroke();g.restore();
 paperLine(D.name,1026,337,56,{cut:'plain',face:'Garden',max:735,arc:-.10,track:.012,s:1.7});
 at(1026,522,()=>ribbon(660,66,'#a3252a','#6f1419'));
 at(628,588,()=>corner(0,0,1,.62));at(1424,588,()=>corner(0,0,-1,.62));
 for(const chr of new Set(D.phone))sheet(chr,'Round',112,'wine','face',1.25); // ready before the first digit is spoken
 for(const chr of new Set(D.website))for(const pass of ['back','face'])sheet(chr,'Round',49,'lit',pass,1.25)
}
function panelLine(str,x,y,k,max,cut,phone){
 const line=setLine(str,'Round',k,phone?.004:0),fit=Math.min(1,max/line.wide);let n=0;
 const jobs=line.map(({chr,x:px},i)=>{
  const start=phone?(/\d/.test(chr)?D.digits[n++]:-2):mix(...D.urlTimes,i/line.length);
  return {chr,px,p:sin(PI*sat((t-start)/(phone?.35:.42)))}}).sort((a,b)=>a.p-b.p);
 at(x,y,()=>{for(const pass of ['back','face']){if(pass==='back'&&!CUTS[cut].back)continue;
  for(const {chr,px,p} of jobs)at(px,-k*.07*p,()=>{const lit=p>.41?(phone?'wine':'lit'):cut;if(pass==='back'&&!CUTS[lit].back)return;const w=wideOf(chr,'Round',k);g.drawImage(sheet(chr,'Round',k,lit,pass,1.25),-w/2,-k*1.10,w,k*1.56)},0,1+p*.09)}},0,fit)
}
CUTS.lit={face:['#ffe08a','#f8b538'],back:['#5a0f14',.09]};
CUTS.sun={face:['#ffe79c','#f8b538'],back:['#06282b',.10]};
// The words on the truck. x is the middle of its panel.
function truckWords(x=1026){at(x-1026,0,()=>{layerOf('panel',560,250,940,370,panelArt);panelLine(D.phone,1026,467,112,772,'night',true);panelLine(D.website,1026,534,49,530,'plain',false)})}
function layerOf(key,x,y,w,h,fn){g.drawImage(bake('badge'+key,w,h,()=>{g.translate(-x,-y);fn()},1.35),x,y,w,h)}
return {plates,badges,truckWords,panelLine,paperLine,paperWords,BADGE,CUTS,spring,sheet}
})();
