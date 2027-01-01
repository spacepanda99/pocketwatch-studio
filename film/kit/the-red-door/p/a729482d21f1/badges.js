'use strict';
// THE BADGE SHELF (2026-12-30): one paper object for every kind of work or claim a landscaper can list. Loaded after lettering.js, whose tools it uses
// (paperLine, two, pic, spring, KINDS, BADGE) together with film.js (g, at, P, R, E, L, leaf, daisy ...). It only adds badges, so the older ones stay as they are.
//   Every badge here is drawn around its own middle, about 400 wide and 360 high, with its words ON the object: `text`, and `small` as a second line.
//   A new kind of work gets a new drawing here and a line in kinds.js, which the factory reads too.
(()=>{
const both=item=>item.small?[item.text,item.small]:two(item.text);
const keyOf=(n,item)=>n+'|'+item.text+'|'+(item.small||'');
const DARK='#0b3135';
// one or two lines of cut letters around 0,0 inside w x h
const line=(str,y,k,max,cut,face='Garden')=>{const q=k*Math.min(1,max/setLine(str,face,k).wide);paperLine(str,0,y+q*.355,q,{cut,face,max,s:1.7});return q};   // y is the middle of the letters
function words(item,w,h,{cut=['wine','night'],most=88,narrow=1}={}){
 const l=both(item);if(l.length<2)return line(l[0],0,Math.min(most,h*.74),w,cut[1]);
 const k=Math.min(most*.82,h*.5),size=(str,m)=>k*Math.min(1,m/setLine(str,'Garden',k).wide),p=size(l[0],w),q=size(l[1],w*narrow),gap=Math.min(h*.09,k*.2),all=.74*p+gap+.74*q;
 line(l[0],-all/2+.37*p,k,w,cut[0]);line(l[1],all/2-.37*q-(/[gjpqy]/.test(l[1])?.05*q:0),k,w*narrow,cut[1])
}
function stitch(p,c='#c98724aa',w=2.5){g.save();g.setLineDash([11,8]);g.lineWidth=w;g.strokeStyle=c;g.stroke(p);g.restore()}
function plaque(w,h,r=15,face='#fff8e2',edge=honey){R(-w/2-10,-h/2-10,w+20,h+20,DARK,r+8,9);R(-w/2-4,-h/2-4,w+8,h+8,edge,r+3,2);R(-w/2,-h/2,w,h,face,r,1.5);const p=new Path2D();p.roundRect(-w/2+9,-h/2+9,w-18,h-18,Math.max(3,r-6));stitch(p)}
const blades=['#94c14b','#639547','#c4d95d','#3f8f4c'];
function turf(w,y,deep=34,tall=16){
 P(`M${-w/2} ${y}Q${-w/4} ${y-9} 0 ${y-2}Q${w/4} ${y-10} ${w/2} ${y}V${y+deep}Q${w/4} ${y+deep+9} 0 ${y+deep+3}Q${-w/4} ${y+deep+9} ${-w/2} ${y+deep}Z`,'#6e3e22',8);
 for(let i=0;i<w/6;i++)R(-w/2+8+rnd()*(w-26),y+13+rnd()*(deep-18),4+rnd()*9,3,one(['#a96034','#4a2d21','#cc8042']),1,1);
 P(`M${-w/2} ${y-4}Q${-w/4} ${y-13} 0 ${y-6}Q${w/4} ${y-14} ${w/2} ${y-4}V${y+9}Q${w/4} ${y+17} 0 ${y+11}Q${-w/4} ${y+17} ${-w/2} ${y+9}Z`,'#4f9a49',4);
 for(let i=0;i<w/6.4;i++){const x=-w/2+4+i*6.4;L(x,y,x+rnd()*9-5,y-tall*.6-rnd()*tall,one(blades),4.6,1)}
}
const grow=(a,out,d=.46,from=0)=>spring(sat((a-from)/d))*(1-out);
const settle=(a,hz=8,fade=2.4)=>sin(a*hz)*Math.exp(-a*fade);
const drop=(s,c='#8fdcea')=>pic('drop'+c,40,56,20,34,()=>{P('M0 -26C9 -10 14 -2 14 6A14 14 0 0 1 -14 6C-14 -2 -9 -10 0 -26Z',c,3);P('M-6 2Q-6 12 2 14Q-10 14 -10 4Z','#ffffffaa')},2);
const stone=(x,y,w,h,c,r=11)=>{R(x,y,w,h,c,r,6);R(x+5,y+4,w-10,h*.24,'#ffffff30',r*.6);for(let i=0;i<w*h/520;i++)R(x+7+rnd()*(w-18),y+7+rnd()*(h-14),2+rnd()*5,2,one(['#5b483633','#fff8e066']),1)};
const wheelArt=(r,rim=honey)=>{E(0,0,r,r,'#172832',7);for(let i=0;i<18;i++)at(0,0,()=>R(-3,-r-1,6,7,'#31494e',1),i*TAU/18);E(0,0,r*.66,r*.66,rim,3);for(let i=0;i<5;i++)at(0,0,()=>R(-r*.055,-r*.6,r*.11,r*.6,DARK,2,1),i*TAU/5);E(0,0,r*.2,r*.2,ivory,2)};
const hop=(n,a,from,fn)=>{for(let i=0;i<n;i++){const d=a-from-i*.03;if(d>0&&d<.9)fn(i,d)}};
const R1=i=>{let h=Math.imul(Math.round(i)+11,2654435761);h^=h>>>15;h=Math.imul(h,2246822519);h^=h>>>13;return (h>>>0)/4294967296};

const hash=R1,tallPal=['#2f6b3c','#3f7f43','#5a9444','#78a646','#94b848','#b3c75a'];
const swing=(a,i=0)=>.13*sin(a*5.2)*Math.exp(-a*1.25)+.018*sin(t*1.9+i);
const cord=(x,y0,y1)=>{L(x,y0,x,y1,'#4a2a1488',3.4,1);L(x-.8,y0,x-.8,y1,'#fff3cf',1.5)},fishline=cord;
function tuft(x,y,h,w,dx,c){let p=new Path2D();p.moveTo(x-w,y);p.quadraticCurveTo(x-w+dx*.3,y-h*.65,x+dx,y-h);p.quadraticCurveTo(x+w+dx*.24,y-h*.5,x+w,y);p.closePath();fill(p,c);p=new Path2D();p.moveTo(x,y);p.lineTo(x+dx,y-h);p.quadraticCurveTo(x+w+dx*.24,y-h*.5,x+w,y);fill(p,'#00383545')}
function tuftOf(i){for(let q=0;q<4;q++)leaf((q-1.5)*7,0,58+30*hash(i*5+q),24+8*hash(i+q),(q-1.5)*.34,(i+q)%3?greens[3+(i+q)%3]:cool[3+q%2],3)}
function weedBig(){ // a dandelion, twice the size of those in the bed
 for(let k=0;k<9;k++){const a=(k-4)*.34,len=112+50*hash(k*3);at(0,0,()=>{let p=`M-5 0`;for(let j=1;j<=6;j++)p+=`L${-(j%2?21:9)*(1-j/8)} ${-len*j/6.4}`;p+=`L0 ${-len}`;for(let j=6;j>=1;j--)p+=`L${(j%2?21:9)*(1-j/8)} ${-len*j/6.4}`;P(p+'L5 0Z',tallPal[1+k%4],4);L(0,-6,0,-len*.86,'#d6e68a88',2)},a)}
 for(const [x,h,b] of [[-26,176,0],[30,214,1]]){g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(x*.2,-h*.6,x,-h);g.strokeStyle='#6c8f3a';g.lineWidth=8;g.lineCap='round';cast(3);g.stroke();cast(0);if(b)daisy(x,-h,34,'#ffbc21',2);else{E(x,-h,28,28,'#fbf7ea',5);for(let q=0;q<18;q++)L(x,-h,x+26*cos(q*.35),-h+26*sin(q*.35),'#e2dac0',1.4);E(x,-h,7,7,'#cdbf98',1)}}
}

Object.assign(BADGE,{
 // ---- building in stone, water and light
 // patio: the pavers are laid from the middle outward, then the name stone is set in
 pavers:{draw(item,a,out){
  const k=grow(a,out,.4);
  at(0,0,()=>{
   pic('patiobed',540,490,270,245,()=>{for(let i=0;i<64;i++){const s=i%4,q=rnd();const x=s<2?-196+q*392:(s===2?-196:196),y=s===0?-166:s===1?166:-166+q*332;leaf(x,y,25+rnd()*17,11+rnd()*5,Math.atan2(x,-y)+rnd()*.8-.4,greens[2+Math.floor(rnd()*4)],3)}R(-196,-166,392,332,DARK,20,8);R(-189,-159,378,318,'#7d5a3d',15,2)});
   const lay=age=>{
   for(let r=0;r<5;r++)for(let c=0;c<6;c++){const x=-155+c*62,y=-124+r*62,p=age>9?1:spring(sat((age-.12-Math.hypot(c-2.5,r-2)*.075)/.34));if(p>0)
    at(x,y,()=>pic('paver'+(c+r)%2+(c*5+r*3)%6,70,70,35,35,()=>at(0,0,()=>{const pal=[['#d98a5b','#c4693f'],['#e3a873','#cd7f52'],['#b9643f','#dd9767'],['#e9bd8a','#c97648'],['#cf7c50','#e2a06c'],['#d8925f','#b86a45']][(c*5+r*3)%6];for(const j of [0,1]){R(-29.5,j?1:-29.5,59,28.5,pal[j],4,3.4);R(-26,(j?1:-29.5)+3,52,6,'#ffffff2c',3);for(let q=0;q<7;q++)R(-24+rnd()*46,(j?4:-26)+rnd()*20,3,2,'#6e3e2244')}},(c+r)%2?PI/2:0)),(1-p)*.5,1.5-.5*p,1.5-.5*p)}
   };
   if(a<.8)lay(a);else pic('paversall',400,340,200,170,()=>lay(10),1.6);
   const s=sat((a-.42)/.26),q=s<=0?0:1;
   if(q)at(0,-150*(1-s)**2+3*settle(Math.max(0,a-.68),20,7),()=>pic(keyOf('slab',item),400,210,200,105,()=>{
    const F='M-160 -62Q-148 -78 -96 -76L92 -80Q146 -80 160 -58L166 34Q160 72 104 74L-112 78Q-156 76 -166 40Z';P(F,DARK,11);at(0,0,()=>P(F,grad(-78,156,'#fff6de','#efdcb4','#dcc191'),3),0,.955,.92);
    for(let i=0;i<46;i++)R(-146+rnd()*286,-62+rnd()*122,2+rnd()*5,2,one(['#a9825455','#ffffffaa']),1);L(-150,30,-118,48,'#b5915f88',2);L(-118,48,-112,66,'#b5915f88',2);L(138,-62,128,-44,'#b5915f88',2);
    words(item,276,132)}),.03*(1-s)*4,1+.16*(1-s));
   const f=grow(a,out,.4,.75);if(f>0)at(-176,142,()=>pic('paverposy',240,220,110,120,()=>{leaf(0,0,74,31,-.9,greens[4]);leaf(0,0,66,28,.35,cool[3]);daisy(0,0,25,petals[2]);daisy(33,14,18,petals[7])}),0,f)
  },.05*(1-k),Math.max(0,k))
 }},
 // retaining wall: it is stacked course by course, and the garden grows over its top
 wall:{draw(item,a,out){
  const l=both(item),C=['#c9ae86','#b99a72','#d8c19b','#a98d6b','#cdb48f','#bfa27a'],course=(i,fn)=>{const s=sat((a-.05-i*.13)/.3);if(s>0)at(0,-210*(1-s)**2+4*settle(Math.max(0,a-.35-i*.13),22,8),()=>pic(keyOf('course'+i,item),460,150,230,75,fn))};
  at(0,30*out,()=>{
   const f=grow(a,0,.6,.62);if(f>0)at(0,-72,()=>pic('walltop',460,190,230,170,()=>{for(let i=0;i<13;i++)sprig(-174+i*29,8,62+rnd()*46,(i-6)*.10+rnd()*.3-.15,i%2?greens:cool,3);for(const [x,y,r,c] of [[-138,-52,25,2],[-70,-74,29,5],[2,-58,34,1],[74,-78,27,4],[140,-50,25,7],[-106,-18,19,1],[38,-22,20,2],[112,-20,18,0]])daisy(x,y,r,petals[c])}),0,.8+.2*f,f);
   at(0,-54,()=>course(3,()=>{for(let i=0;i<5;i++)stone(-208+i*84,-18,81,33,['#e6d2ab','#d9c094','#ecdab6','#dcc59d','#e6d2ab'][i],8)}));
   at(0,11,()=>course(2,()=>{stone(-200,-44,54,86,C[0]);stone(-143,-44,290,86,'#f0dfbc');stone(150,-44,50,86,C[3]);at(2,0,()=>line(l[0],0,l.length>1?68:78,262,'wine'))}));
   at(0,100,()=>course(1,()=>{stone(-200,-44,84,86,C[1]);if(l.length>1){stone(-113,-44,250,86,'#f0dfbc');at(12,0,()=>line(l[1],0,68,222,'night'))}else{stone(-113,-44,120,86,C[2]);stone(10,-44,127,86,C[4])}stone(140,-44,60,86,C[5])}));
   at(0,166,()=>course(0,()=>{for(const [x,w,i] of [[-208,66,3],[-139,104,4],[-32,82,0],[53,96,1],[152,56,2]])stone(x,-21,w,38,C[i],8)}));
   if(f>0)for(const [x,y,d] of [[-184,-44,1],[186,-44,-1]])at(x,y,()=>{for(let i=0;i<6;i++)leaf(d*3*sin(i*1.7),i*16,29,15,PI+(i%2?.8:-.8),i%2?greens[4]:cool[4],3)},.05*sin(t*1.6+x),f)
  },0,1-out)
 }},
 // pond: water runs down the stones, a koi keeps swimming round
 pond:{draw(item,a,out){
  const k=grow(a,out,.5);
  at(0,0,()=>{
   pic('pondback',480,430,240,225,()=>{
    for(let i=0;i<9;i++)sprig(-150+i*38,-62,64+rnd()*44,(i-4)*.13,i%2?greens:cool,3);
    for(const [x,y,w,h,c] of [[-118,-104,92,72,'#8f9c93'],[30,-106,96,74,'#9aa79c'],[-86,-160,78,70,'#a9b5a8'],[12,-164,80,74,'#8b988f'],[-40,-196,84,54,'#b6c0b0']])stone(x,y,w,h,c,24);
    P('M-36 -158Q0 -170 34 -158L46 -20H-48Z','#2f88a0',4);P('M-28 -154Q0 -162 26 -154L36 -20H-38Z',grad(-160,140,'#c8f0f0','#6fc8d8','#46a3ba'));
    E(0,58,212,128,DARK,10);for(let i=0;i<30;i++){const q=i/30*TAU+.06;at(198*cos(q),58+115*sin(q),()=>stone(-23,-15,45,30,['#c9ae86','#e0caa2','#a98d6b','#d3ba90','#9aa79c'][(i*3)%5],13),.2*cos(q)*sin(q)*2)}
    E(0,58,178,97,'#17596f',2);E(0,62,172,90,grad(-30,190,'#2f8aa6','#1d6d8a','#14506b'));E(-10,40,130,48,'#ffffff12')});
   for(let i=0;i<7;i++){const x=-27+i*9,q=(t*1.9+R1(i))%1;L(x*(1+.25*q),-150+104*q,x*(1.05+.25*q),-150+104*Math.min(1,q+.24),'#ffffffb0',4)}
   g.save();g.beginPath();g.ellipse(0,62,172,90,0,0,TAU);g.clip();
   for(let i=0;i<3;i++){const q=(t*.55+i/3)%1;g.beginPath();g.ellipse(0,-14,22+110*q,8+42*q,0,0,TAU);g.strokeStyle=`rgba(214,246,246,${.6*(1-q)})`;g.lineWidth=3.4;g.stroke()}
   for(const [j,o] of [[0,0],[1,PI*.95]]){const q=t*.75+o+.4;at(146*cos(q),66+70*sin(q),()=>pic('koi'+j,120,70,60,35,()=>{const c=j?'#fff3df':'#ff8a2a';P('M-22 0Q-52 -24 -46 -2Q-52 22 -22 0Z',j?'#ff9a3a':'#ffc07a',2);P('M34 0Q16 -18 -26 -4V4Q16 18 34 0Z',c,4);P('M20 -9Q8 -13 -4 -8Q6 2 20 -9Z',j?'#ff7a2a':'#fff3df');P('M8 10Q0 24 -10 20L-2 8ZM8 -10Q0 -24 -10 -20L-2 -8Z',j?'#ff9a3a':'#ffc07a',1);E(26,-4,2.6,2.6,DARK)}),Math.atan2(70*cos(q),-146*sin(q))+.1*sin(t*9),.92)}
   g.restore();
   pic(keyOf('pondwords',item),420,260,210,68,()=>{
    for(const [x,y,r,q] of [[-128,118,30,.4],[118,14,25,2.4],[134,108,22,1.2]])at(x,y,()=>{const p=new Path2D();p.moveTo(0,0);p.ellipse(0,0,r,r*.66,0,q,q+TAU-.6);p.closePath();fill(p,'#5fae57',4);L(0,0,-r*.6*cos(q),-r*.4*sin(q),'#c4d95d88',2)});daisy(-126,108,24,petals[5]);
    at(0,60,()=>words(item,248,122,{cut:['plain','plain'],most:86}))})
  },.04*(1-k),Math.max(0,k))
 }},
 // sprinkler: a fan of paper water opens from the brass head
 sprinkler:{draw(item,a,out){
  const n=17,u=ease(.12,.62,a)*(1-out),k=grow(a,out,.34);
  at(0,150*(1-k),()=>{
   for(let i=0;i<n;i++){const q=(i/(n-1)*2-1)*1.2*u;at(0,128,()=>pic('spray'+i%3,74,310,37,300,()=>{P('M-7 0L-29 -246Q0 -284 29 -246L7 0Z',['#2f88a0','#7fd2e2','#4aa9c0'][i%3],5);L(0,-20,0,-240,'#ffffff40',3)}),q+.012*sin(t*3+i),1,.35+.65*u)}
   if(u>.6)for(let i=0;i<14;i++){const p=(t*.8+R1(i))%1,q=(R1(i*3)*2-1)*1.15,r=230+64*p;at(r*sin(q),128-r*cos(q)+86*p*p,()=>drop(1,i%2?'#8fdcea':'#c8f0f0'),q*.6,.55*(1-p*p)*(1-out))}
   if(u>0)at(0,6,()=>pic(keyOf('spraywords',item),420,220,210,110,()=>words(item,310,150,{cut:['cream','cream'],most:88})),0,u);
   at(0,122,()=>pic('sprayhead',420,170,210,60,()=>{turf(380,40,30,20);R(-24,-2,48,50,'#a9690f',6,6);R(-18,-2,12,48,'#ffd56988',4);R(-34,-14,68,20,'#e9a02c',8,5);R(-28,-12,56,6,'#ffe08a',3);R(-13,-30,26,20,'#c98724',5,4);for(let i=0;i<14;i++)L(-44+i*6.6,44,-46+i*6.6+rnd()*9,20-rnd()*10,one(blades),4.6,1)}))
  },0,1,1)
 }},
 // lantern: night falls behind it, it flickers and stays lit
 lantern:{draw(item,a,out){
  const k=grow(a,out,.5),on=a<.26?0:a<.32?.7:a<.38?.15:ease(.38,.56,a),sw=.10*settle(a,4.6,1.2)+.012*sin(t*1.6);
  at(0,0,()=>{
   pic('night',420,420,210,210,()=>{E(0,0,190,190,DARK,10);E(0,0,182,182,honey,3);E(0,0,174,174,grad(-174,348,'#0d2746','#1c4a6a','#2f6f7c'),2);
    for(let i=0;i<34;i++){const q=rnd()*TAU,r=80+rnd()*84,s=1.4+rnd()*2.6;P(`M${r*cos(q)} ${r*sin(q)-s*2.2}l${s*.6} ${s*1.6}l${s*1.6} ${s*.6}l${-s*1.6} ${s*.6}l${-s*.6} ${s*1.6}l${-s*.6} ${-s*1.6}l${-s*1.6} ${-s*.6}l${s*1.6} ${-s*.6}Z`,'#fff3b8')}
    P('M-118 -92A34 34 0 1 0 -82 -48A28 28 0 1 1 -118 -92Z','#fff0b8',3);g.save();g.beginPath();g.arc(0,0,174,0,TAU);g.clip();for(let i=0;i<8;i++)bush(-170+i*48,168,46,38+rnd()*16,cool,26,28);g.restore()});
   if(on>0)for(const [r,c] of [[176,'#35688a'],[168,'#b98f45'],[159,'#ffd277']])alpha(on,()=>pic('ring'+r,390,390,195,195,()=>{const p=new Path2D();for(let i=0;i<=64;i++){const z=i/64*TAU,v=(r-8)+7*sin(z*16);p[i?'lineTo':'moveTo'](v*cos(z),6+v*.86*sin(z))}p.closePath();fill(p,c,2)}));
   at(0,-190,()=>{g.translate(0,190);
    pic(keyOf('lamp',item),380,400,190,206,()=>{
     g.lineWidth=11;g.strokeStyle=DARK;g.beginPath();g.arc(0,-160,24,0,TAU);cast(5);g.stroke();cast(0);g.lineWidth=4;g.strokeStyle=honey;g.stroke();
     P('M-30 -138H30L52 -112H-52Z',DARK,6);P('M-62 -114H62L142 -66H-142Z','#14474b',9);P('M-62 -114H62L74 -106H-74Z','#3a9a8d');R(-150,-70,300,18,honey,7,5);R(-150,-70,300,6,'#ffe08a',3);
     R(-134,-54,268,142,DARK,6,4);R(-122,-48,244,130,grad(-48,130,'#fff6c4','#ffe08a','#ffbf4a'),4,2);
     for(const x of [-134,122])R(x,-54,12,142,'#14474b',2,3);R(-150,84,300,20,honey,7,6);R(-150,84,300,6,'#ffe08a',3);P('M-120 104H120L92 128H-92Z','#14474b',7);R(-40,128,80,12,DARK,5,4);
     at(0,17,()=>words(item,224,116))});
    if(on<1)alpha(.55*(1-on),()=>R(-122,-48,244,130,'#0d2746',4))
   },sw);
   if(on>.9)for(let i=0;i<2;i++){const q=t*(1.5+i*.4)+i*3;at((i?1:-1)*(172+10*cos(q*2)),-40+76*sin(q),()=>{for(const j of [-1,1])at(0,0,()=>P('M0 0Q16 -18 24 -4Q18 10 0 2Z','#fff3cf',2),0,j*(.4+.6*Math.abs(sin(t*16+i))),1);E(0,0,2.6,7,'#7a5a34')},.4*sin(q))}
  },0,Math.max(0,k))
 }},
 // design: the drawing unrolls and the pencil finishes it
 plan:{draw(item,a,out){
  const u=ease(.10,.62,a)*(1-ease(.1,1,out)),k=grow(a,out,.3),half=196*Math.max(.04,u);
  at(0,0,()=>{
   g.save();g.beginPath();g.rect(-half,-190,half*2,380);g.clip();
   pic(keyOf('plan',item),440,370,220,185,()=>{R(-206,-150,412,300,DARK,4,8);R(-200,-144,400,288,grad(-144,288,'#2a7ba3','#1c5f86'),2,2);
    for(let i=1;i<20;i++)L(-200+i*20,-143,-200+i*20,143,i%5?'#ffffff14':'#ffffff2e',1);for(let i=1;i<15;i++)L(-199,-144+i*20,199,-144+i*20,i%5?'#ffffff14':'#ffffff2e',1);
    g.strokeStyle='#eaf8ff';g.lineWidth=3;g.lineJoin='round';const ring=(x,y,r)=>{g.beginPath();for(let q=0;q<=40;q++){const z=q/40*TAU,v=r+3.2*Math.abs(sin(z*5));g[q?'lineTo':'moveTo'](x+v*cos(z),y+v*sin(z))}g.stroke();for(let q=0;q<5;q++)L(x,y,x+r*.6*cos(q*TAU/5),y+r*.6*sin(q*TAU/5),'#eaf8ff',1.6)};
    for(const [x,y,r] of [[-158,-106,23],[-112,-114,14],[160,-104,25],[116,-116,13],[-164,98,22],[-122,112,15]])ring(x,y,r);
    g.stroke(new Path2D('M-60 -128H60V-94H18V-82H-18V-94H-60Z'));g.setLineDash([9,6]);g.stroke(new Path2D('M-92 128Q-60 92 -10 100T96 78'));g.stroke(new Path2D('M-80 142Q-50 110 -8 118T104 96'));g.setLineDash([]);
    at(0,4,()=>words(item,340,136,{cut:['plain','plain'],most:92}))});
   g.restore();
   if(a>.55&&u>0){const q=ease(.6,1.5,a),x=mix(108,166,q),y=mix(108,84,q)+5*sin(q*16);g.save();g.strokeStyle='#eaf8ff';g.lineWidth=3;g.beginPath();for(let i=0;i<=30;i++){const v=i/30*q;g[i?'lineTo':'moveTo'](mix(108,166,v),mix(108,84,v)+5*sin(v*16))}g.stroke();g.restore();
    at(x,y,()=>pic('pencil',60,210,30,200,()=>{P('M0 0L-12 -30H12Z','#f0d3a0',4);P('M0 0L-4.6 -11H4.6Z',ink);R(-12,-160,24,131,'#f8b538',0,5);R(-12,-160,8,131,'#ffd97a');R(4,-160,8,131,'#d98f1c');R(-13,-174,26,16,'#a9b5b0',2,2);R(-12,-194,24,22,'#e8776a',7,3)}),.62,.66)}
   for(const j of [-1,1])at(j*half,0,()=>pic('roll',60,350,30,175,()=>{R(-15,-160,30,320,DARK,14,8);R(-11,-156,22,312,'#dff1f6',10,2);R(-11,-156,8,312,'#ffffff',5);R(4,-156,7,312,'#7fb0c4',5);E(0,-156,10,5,'#8fbfd0',1);E(0,156,10,5,'#8fbfd0',1)}))
  },-.03+.05*settle(a),Math.max(0,k))
 }},
 // drainage: rain goes in at the grate, a clean stream comes out
 drain:{draw(item,a,out){
  const k=grow(a,out,.46);
  at(-460*(1-Math.min(1,k)),0,()=>{
   for(let i=0;i<11;i++){const q=(t*1.5+R1(i))%1,x=-128+R1(i*7)*116;at(x+10*(1-q),-186+118*q,()=>drop(1),.08,.5)}
   const flow=ease(.5,.85,a);
   pic(keyOf('pipe',item),470,390,235,190,()=>{
    turf(420,128,44,14);for(let i=0;i<34;i++)E(94+rnd()*104,128+rnd()*24,9+rnd()*8,6+rnd()*5,one(['#cdb48f','#a9b5a8','#e0caa2','#8f9c93']),3);
    R(-196,-62,330,138,DARK,20,10);R(-190,-56,320,126,grad(-56,126,'#e4865a','#c9603a','#9c4426'),16,2);R(-180,-48,300,12,'#ffffff3a',6);for(const x of [-178,86])R(x,-66,24,146,'#b9562f',8,5);
    R(112,-74,34,162,DARK,12,7);R(116,-68,26,150,'#d9764a',9,2);
    R(-138,-92,136,34,DARK,7,6);R(-132,-88,124,24,'#849990',4,2);for(let i=0;i<8;i++)R(-124+i*15,-86,7,20,DARK,3);
    at(-34,8,()=>{const w=208,h=96;R(-w/2-2,-h/2-2,w+4,h+4,'#8c3d21',14);R(-w/2,-h/2,w,h,'#fff8e2',12,3);words(item,186,92,{most:78})})});
   if(flow>0){at(140,8,()=>{pic('gushfront',190,230,10,60,()=>{P('M0 -46Q56 -44 74 42Q80 92 82 134H4Q14 84 6 52Q4 44 0 44Z','#2f88a0',7);P('M0 -36Q46 -34 62 44Q68 92 70 134H18Q26 84 16 50Q10 36 0 34Z',grad(-36,170,'#c8f0f0','#6fc8d8','#3f9db8'))});for(let i=0;i<5;i++){const q=(t*1.7+R1(i*3))%1,x=6+i*11,y=-24+142*q*q;L(x+34*Math.min(1,q*1.6)*(1-i*.08),y,x+36*Math.min(1,q*1.6)*(1-i*.08),y+22,'#ffffffb8',4)}
    for(let i=0;i<6;i++){const q=(t*1.4+R1(i*9))%1;at(44+(i-2.5)*13*(1+q),130-52*sin(PI*q),()=>drop(1,'#c8f0f0'),0,.36*(1-q*.5))}},0,flow,flow)}
  },.03*settle(a))
 }},
 // ---- looking after the lawn and garden
 // mower: it drives in and leaves the grass short behind it
 mower:{draw(item,a,out){
  const p=1-(1-sat(a/.85))**3,x=-560*(1-p)+620*out*out,k=1-out;
  at(0,150,()=>pic('lawnshort',460,110,230,50,()=>turf(420,0,36,13)));
  for(let i=0;i<34;i++){const X=-204+i*12.4;if(X>x+182)at(X,150,()=>pic('tall'+i%4,40,90,20,84,()=>{for(let q=0;q<4;q++)L((q-1.5)*4,0,(q-1.5)*8+rnd()*8-4,-48-rnd()*22,blades[(q+i)%4],5.4,2)}),.04*sin(t*3+i),1,1)}
  at(x,3*sin(t*26)*(.35+.65*(1-p)),()=>{
   if(p<.995||out>0)for(let i=0;i<9;i++){const q=(t*2.4+R1(i))%1;at(-150-90*q,96-70*sin(PI*q)*R1(i*3),()=>leaf(0,0,22,9,q*9+i,greens[3+i%3],2))}
   pic(keyOf('mower',item),470,360,235,190,()=>{
    L(-128,30,-206,-158,DARK,17,6);L(-128,30,-206,-158,'#e0a45c',8);L(-226,-150,-186,-168,DARK,22,5);
    R(-46,-112,132,70,DARK,16,8);R(-38,-104,116,54,'#849990',11,2);for(let i=0;i<6;i++)R(-28+i*17,-98,8,42,'#31494e',3);R(-10,-134,60,26,'#e9a02c',9,5);E(20,-138,13,7,DARK,2);L(76,-84,108,-112,DARK,6,3);R(100,-124,20,16,'#c9241f',5,3);
    P('M-178 40L-232 78V112H-168Z','#849990',7);P('M-178 48L-222 80V88L-178 62Z','#dbe6e0');const B='M-190 100V-22Q-190 -46 -164 -46H76Q112 -46 132 -24L190 34Q206 52 206 76V100Z';P(B,DARK,11);at(6,28,()=>{g.translate(-6,-28);P(B,grad(-46,146,'#f0563c','#c9241f','#96151a'),2)},0,.965,.93);P('M-172 -34H72Q100 -34 116 -20H-176Q-178 -34 -172 -34Z','#ffffff44');R(-184,82,380,14,honey,5,3);
    at(-22,24,()=>words(item,286,100,{cut:['plain','plain'],most:88}))});
   for(const [X,Y,r] of [[-126,104,50],[148,116,37]])at(X,Y,()=>pic('mowwheel'+r,130,130,65,65,()=>wheelArt(r)),x/r)
  },0,k,k)
 }},
 // spreader: the hopper throws feed and the grass answers
 spreader:{draw(item,a,out){
  const k=grow(a,out,.5),y=-420*(1-Math.min(1,k));
  at(0,0,()=>{
   const v=ease(.45,1.3,a);at(0,150,()=>{pic('feedturf',440,110,220,60,()=>turf(400,0,34,13));for(let i=0;i<30;i++)at(-190+i*13,6,()=>pic('lush'+i%4,40,80,20,74,()=>{for(let q=0;q<4;q++)L((q-1.5)*4,0,(q-1.5)*9+rnd()*6-3,-34-rnd()*20,['#2f9b4c','#4fb04a','#94c14b','#3f8f4c'][(q+i)%4],5.4,2)}),.05*sin(t*2.6+i),1,sat(v*2.2-Math.abs(i-14.5)/14.5)*.9)},0,Math.max(0,1-out));
   at(0,y,()=>{
    for(let i=0;i<26;i++){const q=(t*1.25+R1(i))%1,d=i%2?1:-1;if(a>.42)at(d*(26+190*q*(.5+.5*R1(i*5))),92-60*sin(PI*q*.8)+66*q*q,()=>pic('grain'+(i%3>0),24,24,12,12,()=>E(0,0,5.2,5.2,i%3?'#ffdc6b':'#fff8da',2),2),0,1-out)}
    pic(keyOf('hopper',item),470,370,235,190,()=>{
     for(const x of [-150,150])at(x,96,()=>{R(-19,-48,38,96,'#172832',15,7);for(let i=0;i<7;i++)R(-19,-42+i*13,38,5,'#31494e',2);R(-8,-13,16,26,honey,5,2)});R(-136,88,272,15,DARK,6,5);R(-136,90,272,5,'#849990',2);
     P('M-170 -120Q0 -206 170 -120Z','#c98724',5);for(let i=0;i<130;i++){const q=rnd()*2-1;E(q*158,-126-54*(1-q*q)*rnd()+4,7.5,7.5,one(['#ffdc6b','#f6bf3f','#fff8da','#94c14b']),3)}
     const H='M-196 -126H196L118 66Q116 76 104 76H-104Q-116 76 -118 66Z';P(H,DARK,11);at(0,-26,()=>{g.translate(0,26);P(H,grad(-126,200,'#2f9b8c','#1c6f68','#124c4b'),2)},0,.955,.93);R(-204,-138,408,24,honey,10,6);R(-198,-136,396,7,'#ffe08a',4);
     P('M-26 74H26L16 96H-16Z',DARK,4);E(0,104,48,11,'#849990',4);
     at(0,-26,()=>{const q=new Path2D('M-158 -66H158L118 52Q114 60 106 60H-106Q-114 60 -118 52Z');fill(q,'#fff8e2',4);at(0,0,()=>stitch(q),0,.945,.90);const l=both(item);if(l.length>1){paperLine(l[0],0,-8,62,{cut:'wine',face:'Garden',max:262,s:1.7});paperLine(l[1],0,45,56,{cut:'night',face:'Garden',max:208,s:1.7})}else line(l[0],-6,80,246,'night')})})
   },.03*settle(a)+.006*sin(t*21),1,1)
  },0,1)
 }},
 // aeration: a spiked drum rolls over and lifts out plugs of soil
 aerator:{draw(item,a,out){
  const p=1-(1-sat(a/.95))**3,x=520*(1-p)-600*out*out,spin=x/62;
  at(0,0,()=>{
   at(0,112,()=>pic('coreturf',460,130,230,40,()=>{turf(420,0,62,14);for(let i=0;i<9;i++){const X=-176+i*44;R(X-8,-2,16,42,'#38200f',7);R(X-8,-2,5,40,'#00000055',4)}}));
   for(let i=0;i<9;i++){const X=-176+i*44,d=a-.16-(8-i)*.075;if(d>0){const q=sat(d/.5);at(X+16*q,104-86*sin(PI*q)*(.6+.5*R1(i))-6,()=>pic('plug',40,56,20,28,()=>{R(-9,-20,18,42,'#7a4a2a',7,4);R(-9,-20,18,10,'#5fae57',5,2);for(let j=0;j<5;j++)R(-6+rnd()*9,-6+rnd()*22,4,2,'#c98a55',1)}),q*(1.5+R1(i)*.6),1-out)}}
   at(x,2*sin(spin*8)*(1-p),()=>{
    for(let i=0;i<13;i++){const q=spin+i*TAU/13,s=sin(q),c=cos(q);if(c>-.2)for(const X of [-150,-90,-30,30,90,150])if(Math.abs(s)>.62)at(X+(i%2?14:-14),-6+66*s,()=>P(`M-8 0L0 ${s>0?31:-31}L8 0Z`,'#a9b5b0',3))}
    pic(keyOf('drum',item),480,330,240,190,()=>{
     L(-196,-6,-196,-96,DARK,18,6);L(196,-6,196,-96,DARK,18,6);L(-198,-96,198,-96,DARK,18,6);L(-196,-99,196,-99,honey,6);L(0,-96,0,-170,DARK,16,5);R(-54,-184,108,22,'#c9241f',10,6);R(-48,-181,96,6,'#ff8a6a',3);
     R(-184,-70,368,132,DARK,24,11);R(-177,-63,354,118,grad(-63,118,'#2f9b8c','#1c6f68','#0e4447'),19,2);R(-168,-55,336,15,'#ffffff30',7);for(const X of [-172,162])R(X,-63,10,118,honey,3,2);for(const X of [-196,196]){E(X,-4,15,15,'#849990',4);E(X,-4,6,6,DARK)}
     at(0,0,()=>words(item,300,112,{cut:['sign','sign'],most:80}))})
   })
  },0,Math.max(0,1-out))
 }},
 // moles: he looks out, sees the sign, and puts up the white flag
 mole:{draw(item,a,out){
  const k=grow(a,out,.42),up=spring(sat((a-.34)/.5))*(1-ease(0,.6,out)),look=sin(t*1.7)>0?1:-1;
  at(0,190*(1-Math.min(1,k)),()=>{
   if(up>0&&k>.9||up>.3){g.save();g.beginPath();g.rect(-240,-330,480,372);g.clip();at(0,-22+190*(1-up),()=>{
    at(88,-34,()=>pic('flag',130,190,20,170,()=>{L(0,0,0,-128,'#8b4e27',10,4);L(-2,0,-2,-128,'#e0a45c',4);P('M4 -128Q36 -144 58 -126T104 -128V-66Q80 -54 58 -68T4 -64Z','#fffaf0',6);L(16,-114,92,-116,'#d8cdb0',2);}),.10+.17*sin(t*5.4),up>0?1:0);
    pic('mole',300,290,150,170,()=>{
     E(0,40,92,120,'#3d3038',9);E(0,40,86,114,grad(-80,240,'#75606a','#54434c','#3d3038'),2);E(0,82,54,70,'#8d7780',2);
     for(const j of [-1,1]){E(j*62,-66,15,15,'#54434c',4);E(j*62,-66,8,8,'#e8a49a',1)}
     at(0,0,()=>{E(0,-18,54,40,'#8d7780',4);P('M-30 -26Q0 -52 30 -26Q16 0 0 0Q-16 0 -30 -26Z','#f0a39a',4);E(-8,-31,7,4,'#ffd9d2');});
     for(const j of [-1,1]){L(j*30,-6,j*74,-14,'#2a2025',2.4);L(j*30,0,j*76,4,'#2a2025',2.4)}
     P('M-9 6H9V20Q0 25 -9 20Z','#fffaf0',2);L(0,7,0,20,'#c9bda0',1.4)});
    pic('goggles',140,70,70,91,()=>{for(const j of [-1,1]){E(j*30,-56,19,19,'#fffaf0',3);g.lineWidth=5;g.strokeStyle=DARK;g.beginPath();g.arc(j*30,-56,20,0,TAU);g.stroke()}L(-11,-57,11,-57,DARK,5)},2);
    for(const j of [-1,1]){if(sin(t*2.3)>.985)L(j*30-10,-56,j*30+10,-56,DARK,4);else{E(j*30+5*look,-55,7,8,DARK);E(j*30+5*look+2.5,-58,2.4,2.4,ivory)}}
   });g.restore()}
   pic(keyOf('hill',item),470,270,235,85,()=>{
    P('M-214 150Q-196 96 -150 62Q-120 6 -62 -8Q0 -34 62 -8Q122 4 152 60Q196 94 214 150Q100 172 0 166Q-100 172 -214 150Z','#5e3824',11);
    for(let i=0;i<120;i++){const q=rnd()*2-1,y=mix(148,150-150*(1-q*q),rnd());at(q*186,y,()=>R(-7,-5,8+rnd()*13,6+rnd()*7,one(['#7a4527','#8f5631','#4a2a1b','#a96034','#6e3e22']),4,3),rnd()*3)}
    for(let i=0;i<26;i++){const x=-206+i*16.5;L(x,162-6*(i%2),x+rnd()*12-6,132-rnd()*14,one(blades),5,2)}
    at(0,86,()=>{plaque(302,108,14);words(item,278,104)})});
   for(const j of [-1,1])at(j*92,8+150*(1-up)*.0,()=>{if(up>.5)pic('paw',90,70,45,35,()=>{for(let q=0;q<4;q++)R(-27+q*14,6,10,22,'#fff3df',5,2);E(0,-2,33,20,'#f0a39a',5);})},j*.14,j*.8*sat(up*1.4),.8*sat(up*1.4));
   hop(12,a,.36,(i,d)=>at((R1(i)-.5)*180+(R1(i*3)-.5)*260*d,-24-320*d+640*d*d,()=>R(-7,-6,14,12,i%2?'#7a4527':'#a96034',4,3),d*8))
  },0,1,1)
 }},
 // mulch: a full barrow is wheeled in
 mulch:{draw(item,a,out){
  const p=1-(1-sat(a/.8))**3,x=500*(1-p)+560*out*out,tilt=-.10*(1-p)+.05*settle(a,9);
  at(x,0,()=>{at(-128,138,()=>{g.translate(128,-138);
   L(96,34,212,-6,DARK,22,6);L(96,31,212,-9,'#e0a45c',10);R(186,-24,40,22,'#c9241f',10,5);
   L(60,60,96,166,DARK,17,6);L(20,60,-128,138,DARK,17,6);
   at(0,-62,()=>pic('chips',420,190,210,130,()=>{P('M-172 30Q-130 -46 -60 -66Q8 -112 74 -70Q140 -44 172 30Z','#4a2a1b',8);for(let i=0;i<230;i++){const q=rnd()*2-1,y=mix(26,30-122*(1-q*q)*(.78+.2*rnd()),sqrt(rnd()));at(q*164,y,()=>R(-10,-4,12+rnd()*17,5+rnd()*5,one(['#7a4527','#96502b','#5e3018','#a86538','#c07a45','#6e3e22']),2,3),rnd()*3)}
    for(const [X,Y,q] of [[-96,-46,-.5],[92,-52,.4]])at(X,Y,()=>{leaf(0,6,52,22,-.6,greens[4]);leaf(0,6,50,21,.5,greens[3]);daisy(0,-4,20,petals[q<0?2:7])})}));
   pic(keyOf('tub',item),470,260,235,70,()=>{
    const T='M-196 -36H196L148 92Q142 106 124 106H-108Q-128 106 -136 92Z';P(T,DARK,12);at(0,30,()=>{g.translate(0,-30);P(T,grad(-36,142,'#2f9b8c','#1c6f68','#114a4a'),2)},0,.957,.92);R(-206,-48,412,24,honey,11,6);R(-200,-46,400,7,'#ffe08a',4);
    at(2,42,()=>{const q=new Path2D('M-146 -52H146L118 40Q114 48 106 48H-106Q-114 48 -118 40Z');fill(q,'#fff8e2',3);at(0,0,()=>stitch(q),0,.945,.88);const l=both(item);if(l.length>1){paperLine(l[0],0,-6,53,{cut:'wine',face:'Garden',max:250,s:1.7});paperLine(l[1],0,38,48,{cut:'night',face:'Garden',max:206,s:1.7})}else line(l[0],-4,74,244,'night')})});
   at(-128,138,()=>pic('barrowwheel',120,120,60,60,()=>wheelArt(45,'#c9241f')),x/45)},tilt)
  },0,1-out*.3)
 }},
 // tree care: the crown fills out leaf by leaf round the sign
 tree:{draw(item,a,out){
  const k=grow(a,out,.55),c=grow(a,out,.6,.12);
  at(0,176,()=>pic('trunk',300,330,150,300,()=>{P('M-32 6Q-20 -60 -28 -150L-84 -214L-66 -226L-14 -176L-6 -250H14L18 -176L74 -230L90 -216L30 -148Q22 -60 40 6Q0 14 -32 6Z','#6b3f24',9);for(let i=0;i<9;i++)L(-18+i*5,-6-rnd()*20,-14+i*4,-90-rnd()*50,i%2?'#8f5a34':'#4a2a1b',3);for(let i=0;i<20;i++)L(-70+i*7.4,10,-72+i*7.4+rnd()*8,-8-rnd()*12,one(blades),5,2)}),0,.9+.1*k,Math.max(0,k));
  at(0,-34,()=>pic('crown',470,380,235,200,()=>{for(const [x,y,w,h] of [[-104,18,96,82],[104,18,96,82],[0,-74,122,92],[-62,-46,92,82],[66,-46,92,82],[0,40,130,72]])E(x,y,w,h,'#1d5f47',7);
   const b=[];for(let i=0;i<150;i++){const q=rnd()*TAU,r=sqrt(rnd());b.push([cos(q)*r,sin(q)*r])}for(const [u,v] of b.sort((p,q)=>q[1]-p[1])){const x=u*182,y=-10+v*140;leaf(x,y,46+rnd()*26,22+rnd()*9,u*1.1+rnd()*1.4-.7,rnd()<.75?greens[Math.min(5,Math.max(1,Math.floor(3.4-v*1.7+rnd()*1.3)))]:cool[2+Math.floor(rnd()*3)],3)}
   for(const [x,y] of [[-150,-34],[-88,-112],[96,-110],[158,-22],[-140,74],[146,72],[4,-136]]){E(x,y,14,14,'#d8352f',4);E(x-4,y-5,4,3,'#ffb9a6');leaf(x,y-12,18,9,.6,greens[5],2)}}),.018*sin(t*1.5),Math.max(0,c));
  const s=sat((a-.42)/.3);if(s>0&&out<1)at(0,-18-190*(1-s)**2,()=>pic(keyOf('treesign',item),380,190,190,95,()=>{plaque(300,118,14);for(const x of [-138,138])E(x,-46,5,5,'#b5701a',2);words(item,274,112)}),.05*settle(Math.max(0,a-.6),12,3),1-out);
  for(let i=0;i<4;i++){const q=(t*.32+R1(i*3))%1;if(a>.6)at(-150+i*96+22*sin(q*9+i),40+128*q,()=>leaf(0,0,24,12,q*7+i,greens[3+i%3],2),0,(1-out)*sat((1-q)*6))}
 }},
 // pests: one good swat
 swatter:{draw(item,a,out){
  const q=a<.42?mix(-1.05,-1.25,ease(0,.3,a)):mix(-1.25,0,ease(.42,.52,a))+.06*settle(Math.max(0,a-.52),26,7),k=grow(a,out,.3);
  const bug=()=>pic('mosquito',130,110,65,55,()=>{for(const j of [-1,1]){at(-4,-8,()=>P('M0 0Q-30 -52 -10 -58Q14 -50 0 0Z','#dff1f6cc',2),j*.42);for(let i=0;i<3;i++){g.beginPath();g.moveTo(-6+i*6,6);g.lineTo(-18+i*14+j*4,24);g.lineTo(-26+i*20+j*5,42);g.strokeStyle='#2a2025';g.lineWidth=3;g.stroke()}}at(12,6,()=>{E(0,0,32,9,'#54434c',3);for(let i=0;i<4;i++)R(-4+i*9,-8,4,16,'#c9bda0',1)},.25);E(-18,-2,15,13,'#3d3038',3);E(-36,2,10,10,'#54434c',3);E(-39,0,3.6,4.4,'#ff8a6a');L(-44,6,-62,18,'#2a2025',3.4)});
  at(0,0,()=>{
   for(let i=0;i<3;i++){const d=Math.max(0,a-.52),X=[-150,150,-30][i],Y=[-150,-128,-172][i];if(i===0&&d>0)continue;const fly=d*d*520;if(fly<420)at(X+12*sin(t*9+i*2)+(i%2?1:-1)*fly*.6,Y+9*sin(t*13+i)-fly*.4,bug,(i%2?-.2:.2)+d*3*(i%2?1:-1),i%2?-.62:.62,.62)}
   if(a>.5&&a<.85)for(let i=0;i<10;i++){const z=i*TAU/10,d=(a-.5)/.35;at(cos(z)*(190+60*d),-20+sin(z)*(130+60*d),()=>P('M-5 -22L5 -22L0 22Z','#ffdc6b',2),z+PI/2,1-d)}
   at(92,232,()=>{g.translate(-92,-232);
    pic(keyOf('swat',item),470,470,235,215,()=>{
     L(20,96,86,226,DARK,24,7);L(18,96,84,226,'#e0a45c',11);R(-26,88,84,24,DARK,9,5);
     R(-196,-150,392,250,DARK,46,12);R(-187,-141,374,232,grad(-141,232,'#f0563c','#c9241f'),38,2);
     for(let r=0;r<6;r++)for(let c=0;c<11;c++){const x=-160+c*32,y=-118+r*37;if(Math.abs(x)>168||(Math.abs(y+24)<72&&Math.abs(x)<158))continue;R(x-9,y-10,18,20,'#7d1218',6);R(x-9,y-10,18,5,'#4a080c',4)}
     at(0,-25,()=>{plaque(296,122,16);words(item,272,118)});at(-150,74,()=>{bug();for(const j of [-1,1])for(const q of [-1,1])L(-36+j*1-4*q,-1,-36+j*1+4*q,7*1,'#fffaf0',2)},PI-.2,.74)})
   },q,1,1)
  },0,Math.max(0,k))
 }},
 // ---- snow
 // the plough pushes in with the snow curling off both ends
 snow:{draw(item,a,out){
  const p=1-(1-sat(a/.7))**3,y=330*(1-p)+380*out*out;
  for(let i=0;i<20;i++){const q=(t*.26+R1(i))%1,x=-215+430*R1(i*3)+16*sin(t*1.4+i);at(x,-205+350*q,()=>pic('flake'+i%2,44,44,22,22,()=>{for(let j=0;j<6;j++)at(0,0,()=>{L(0,0,0,-15,'#ffffff',3.4,2);L(0,-9,-5,-14,'#ffffff',2.4);L(0,-9,5,-14,'#ffffff',2.4)},j*PI/3);if(i%2)E(0,0,4,4,'#c8f0f0')},2),t*.8+i,(.55+.5*R1(i*5))*sat(a*3)*(1-out)*sat(q*8)*sat((1-q)*6))}
  at(0,y,()=>{
   pic('truckback',420,200,210,170,()=>{R(-108,-120,216,150,DARK,24,9);R(-100,-112,200,60,'#69a4a5',14,2);P('M-82 -106H-30L-62 -60H-96Z','#ffffff44');R(-104,-56,208,80,'#e9a02c',10,3);for(const x of [-78,78]){E(x,-24,20,20,DARK,4);E(x,-24,15,15,'#fff3b8',2)}R(-30,-142,60,22,'#e4502c',9,5);R(-24,-139,48,7,'#ffb08a',4)});
   for(let i=0;i<7;i++)at(0,-132,()=>pic('ray',30,60,15,58,()=>P('M-4 0L-8 -26L0 -34L8 -26L4 0Z','#ffc62e',3)),(i-3)*.42,1,(.55+.45*(sin(t*7)>0?i%2:1-i%2))*(1-out)*sat(p*4-3));
   pic(keyOf('blade',item),480,330,240,120,()=>{
    const B='M-196 -46Q0 -84 196 -46Q214 28 200 108Q0 132 -200 108Q-214 28 -196 -46Z';P(B,DARK,13);at(0,30,()=>{g.translate(0,-30);P(B,grad(-64,184,'#ffd95e','#f8b538','#d98a1a'),2)},0,.96,.92);P('M-176 -40Q0 -72 176 -40Q180 -30 178 -20Q0 -52 -178 -20Z','#ffffff66');R(-196,92,392,16,'#5f7f80',5,4);for(const x of [-168,-84,0,84,168])E(x,100,4.5,4.5,'#dbe6e0',1);
    at(0,26,()=>words(item,330,122,{cut:['wine','night'],most:86}))});
   at(0,118,()=>pic('snowbank',500,200,250,95,()=>{for(const j of [-1,1])at(0,0,()=>{for(const [x,y,r] of [[196,-20,44],[214,14,36],[168,20,46],[126,34,38],[84,42,34],[40,46,32],[0,48,32],[204,-52,28]])E(x,y,r,r*.86,'#a9cfdc',7);for(const [x,y,r] of [[194,-25,38],[210,8,30],[166,14,40],[124,29,33],[83,38,29],[40,42,27],[0,44,27],[203,-55,22]])E(x,y,r,r*.84,grad(y-r,r*2,'#ffffff','#e6f4f8'),1)},0,j,1);for(let i=0;i<16;i++)E(-200+rnd()*400,16+rnd()*40,2.4,2.4,'#9fd0e0')}));
   for(let i=0;i<8;i++){const q=(t*1.6+R1(i))%1,j=i%2?1:-1;if(p<.98||q<2)at(j*(200+58*q),70-110*sin(PI*q)*(.4+.5*R1(i*4)),()=>pic('puff',44,44,22,22,()=>E(0,0,9,8,'#ffffff',4),2),0,(1-q*.6)*(1-out)*(p<.97?1:.65))}
  },0,1,1)
 }},
 // ---- promises
 // licensed and insured: the umbrella opens over the flower
 umbrella:{draw(item,a,out){
  const u=spring(sat((a-.12)/.5))*(1-out),k=grow(a,out,.34);
  at(0,220*(1-Math.min(1,k)),()=>{
   for(let i=0;i<16;i++){const q=(t*1.7+R1(i))%1,x=-205+410*R1(i*7),top=-190,hit=-176+118*(x/205)**2-6;const y=mix(top-30,Math.abs(x)<196?hit:170,q);if(a>.35&&out<.5)at(x,y,()=>drop(1),.06,.42*sat((1-q)*7)*sat(q*7))}
   pic('brolly pole',500,400,250,200,()=>{turf(440,150,24,18);R(-8,-150,16,312,'#8b4e27',6,6);R(-6,-150,6,312,'#e0a45c',3);for(const [x,c] of [[-202,5],[202,2]]){L(x,156,x,84,'#2c7443',7,3);leaf(x,140,40,18,-.95,greens[4]);leaf(x,140,40,18,.95,greens[3]);daisy(x,76,29,petals[c])}});
   at(0,-172,()=>pic('canopy',460,220,230,30,()=>{
    const X=[-200,-134,-67,0,67,134,200];P('M0 -10C-110 -6 -190 50 -208 136Q0 100 208 136C190 50 110 -6 0 -10Z',DARK,11);
    for(let i=0;i<6;i++){const x=X[i],z=X[i+1],b=q=>126-22*(1-(q/200)**2),m=(x+z)/2;P(`M0 -2Q${x*.80} ${10+Math.abs(x)*.10} ${x} ${b(x)}Q${m} ${b(m)-24} ${z} ${b(z)}Q${z*.80} ${10+Math.abs(z)*.10} 0 -2Z`,i%2?'#fff8e2':grad(0,130,'#e2402f','#b01f22'),4)}
    E(0,-10,11,9,honey,4)}),.03*settle(a)+.01*sin(t*1.8),Math.max(.12,u),.72+.28*u);
   const s=sat((a-.42)/.3);if(s>0)at(0,34,()=>pic(keyOf('brollysign',item),440,190,220,95,()=>{plaque(352,122,14);words(item,332,122)}),0,s<1?.6+.4*spring(s):1,s<1?spring(s):1)
  },0,Math.max(0,1-out))
 }},
 // family or locally owned: somebody is home in the birdhouse
 birdhouse:{draw(item,a,out){
  const k=grow(a,out,.5),peep=spring(sat((a-.55)/.4))*(1-out),bird=(c,b)=>{E(0,0,25,22,c,4);P('M-6 14Q8 26 22 8Q10 2 -6 14Z',b,1);P('M22 -6L42 0L22 6Z','#f79a1c',2);E(10,-6,4.6,5,DARK);E(11.6,-8,1.6,1.6,ivory);P('M-8 -20L-2 -32L4 -20Z',c,2)};
  at(0,-360*(1-Math.min(1,k)),()=>{
   pic(keyOf('birdhouse',item),450,430,225,215,()=>{
    R(-17,120,34,80,'#8b4e27',4,7);R(-13,120,9,80,'#e0a45c',2);
    P('M-164 -52L0 -168L164 -52V128Q164 138 154 138H-154Q-164 138 -164 128Z',DARK,11);P('M-155 -48L0 -158L155 -48V121Q155 129 147 129H-147Q-155 129 -155 121Z',grad(-158,290,'#8fd6c4','#57ab9b','#2f8a80'),2);
    for(let i=0;i<8;i++)L(-153,-36+i*22,153,-36+i*22,'#0e4f4b30',2);
    at(0,0,()=>{for(const j of [-1,1])at(0,0,()=>{P('M-6 -196L-14 -166L186 -26L204 -52Z',DARK,9);P('M-4 -188L-8 -170L184 -36L196 -52Z',grad(-190,160,'#e2402f','#a81f22'),2);for(let i=0;i<7;i++)L(14+i*26,-176+i*18.4,4+i*26,-156+i*18.6,'#6f141988',2.4)},0,j,1)});
    P('M-20 -186L0 -204L20 -186L0 -166Z',DARK,5);P('M-12 -186L0 -196L12 -186L0 -174Z',honey,1);E(0,-74,40,40,DARK,4);E(0,-74,34,34,'#0a2326');R(-7,-30,14,14,'#8b4e27',3,3);
    at(0,56,()=>{plaque(268,118,12);words(item,246,116)});
    for(const j of [-1,1])at(j*146,132,()=>{leaf(0,4,54,23,-j*.9,greens[4]);leaf(0,4,50,21,j*.3,cool[3]);daisy(0,0,19,petals[j<0?2:5])})});
   g.save();g.beginPath();g.arc(0,-74,34,0,TAU);g.clip();at(-4,-66+58*(1-peep),()=>pic('birdA',100,90,45,46,()=>bird('#f8b538','#fff3cf')),.08*sin(t*5));g.restore();
   at(118,-124-190*(1-peep),()=>pic('birdB',110,100,48,50,()=>{L(-6,18,-8,32,DARK,3);L(4,18,4,32,DARK,3);P('M-20 -2L-46 -14L-42 8Z','#c9441f',2);bird('#e4623a','#fff3cf')}),.10*sin(t*3.1),-1,1)
  },.05*settle(a,6,2))
 }},
 // day and night: both hands go right round
 clock:{draw(item,a,out){
  const k=grow(a,out,.5),l=both(item);
  at(0,0,()=>{
   for(const j of [-1,1])at(0,0,()=>pic(j<0?'sunside':'moonside',240,400,j<0?230:10,200,()=>{if(j<0){for(let i=0;i<11;i++)at(0,0,()=>P('M-19 -168L0 -206L19 -168Z',i%2?'#f79a1c':'#ffc62e',5),-PI*(i+.5)/11)}else{for(let i=0;i<9;i++){const q=PI*(i+.5)/9,s=i%2?11:7,x=192*sin(q),y=-192*cos(q);P(`M${x} ${y-s*2}l${s*.5} ${s*1.5}l${s*1.5} ${s*.5}l${-s*1.5} ${s*.5}l${-s*.5} ${s*1.5}l${-s*.5} ${-s*1.5}l${-s*1.5} ${-s*.5}l${s*1.5} ${-s*.5}Z`,i%2?'#fff3b8':'#c8e6ee',4)}}}),j<0?-(1-Math.min(1,k))*.8:(1-Math.min(1,k))*.8);
   pic('clockface',400,400,200,200,()=>{E(0,0,172,172,DARK,11);E(0,0,164,164,honey,3);E(0,0,150,150,DARK,3);g.save();g.beginPath();g.arc(0,0,145,0,TAU);g.clip();R(-145,-145,145,290,grad(-145,290,'#bfe8ea','#fff3cf','#ffd98a'));R(0,-145,145,290,grad(-145,290,'#0d2746','#1c4a6a','#2f6f7c'));g.restore();
    E(-78,-74,24,24,'#ffc62e',4);E(-78,-74,16,16,'#ffe08a',1);P('M66 -100A26 26 0 1 0 96 -62A22 22 0 1 1 66 -100Z','#fff0b8',3);for(const [x,y] of [[112,-26],[44,-66],[30,-112],[72,98],[110,64]])E(x,y,2.6,2.6,'#fff3b8');
    for(let i=0;i<12;i++)at(0,0,()=>R(-4,-140,8,i%3?14:24,i>0&&i<6?'#fff3cf':DARK,3,2),i*TAU/12)});
   const q=ease(.2,1.5,a)*TAU+t*.12;for(const [len,w,z,c] of [[70,13,q/12*2+5.2,'#c9241f'],[104,9,q*2,'#f8b538']])at(0,0,()=>{P(`M${-w/2} 16L${-w*.36} ${-len}L0 ${-len-15}L${w*.36} ${-len}L${w/2} 16Z`,DARK,6);P(`M${-w*.26} 10L${-w*.16} ${-len+2}L0 ${-len-6}L${w*.16} ${-len+2}L${w*.26} 10Z`,c)},z);
   const s=grow(a,0,.4,.34);if(s>0)at(0,32,()=>pic(keyOf('clockwords',item),470,210,235,95,()=>{ribbon(350,l.length>1?122:88,'#a3252a','#6f1419');at(0,0,()=>words(item,322,l.length>1?112:84,{cut:['plain','plain'],most:80}))}),0,s)
  },.05*settle(a,6,2),Math.max(0,k))
 }},
 // kind to the ground: two gloves bring up a seedling
 sprout:{draw(item,a,out){
  const k=grow(a,out,.5),v=spring(sat((a-.4)/.8))*(1-out);
  at(0,260*(1-Math.min(1,k)),()=>{
   at(0,-24,()=>{at(0,0,()=>pic('seedling',300,240,150,215,()=>{g.lineCap='round';g.beginPath();g.moveTo(0,8);g.quadraticCurveTo(-10,-60,2,-122);g.strokeStyle='#2c7443';g.lineWidth=13;cast(4);g.stroke();cast(0);g.strokeStyle='#8fc04e';g.lineWidth=5;g.stroke();
     leaf(0,-116,112,56,-1.02,greens[4]);leaf(2,-118,118,58,.98,greens[5]);leaf(1,-122,78,36,-.05,greens[3])}),.03*sin(t*1.9),v,v);
    if(v>.7)for(let i=0;i<5;i++){const q=(t*.5+i/5)%1;at(-120+i*60,-90-70*q,()=>E(0,0,4.5,4.5,'#fff3b8',1),0,sin(PI*q)*v)}});
   pic(keyOf('hands',item),470,330,235,90,()=>{
    P('M-116 -8Q-90 -44 -40 -40Q0 -58 40 -40Q92 -44 116 -8Q60 34 0 34Q-60 34 -116 -8Z','#5e3824',7);for(let i=0;i<60;i++){const q=rnd()*2-1;R(q*98-5,-10-26*(1-q*q)*rnd(),6+rnd()*9,4+rnd()*4,one(['#8f5631','#4a2a1b','#a96034']),2,2)}
    for(const j of [-1,1])at(0,0,()=>{at(150,120,()=>R(-42,-34,84,96,'#1c6f68',14,8),-.42);P('M196 112Q204 34 150 2Q122 -22 100 -4Q112 22 84 40Q40 54 4 52V142Q110 156 196 112Z','#d98a1a',9);P('M190 106Q196 38 146 8Q122 -12 108 -2Q116 28 88 46Q44 60 4 58V134Q106 146 190 106Z',honey,2);at(150,8,()=>R(-14,-46,29,66,'#ffcb58',14,5),.55)},0,j,1);
    at(0,106,()=>{plaque(300,106,16);words(item,276,104)})})
  },.03*settle(a,6,2))
 }},
 // ---- made for Saturdays Back and The Whole Family Is Coming, here so that every company can have them (the week's last page got a flower instead of a fish)
 calendar:{draw(item,a,out){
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
    for(let i=0;i<7;i++){const x=-144+i*41.5,last=i===6;R(x,214,37,58,last?'#ffe9b0':'#dcebc4',5,3);
     if(!last){g.save();g.beginPath();g.roundRect(x,214,37,58,5);g.clip();R(x,248,37,24,grad(248,24,'#7fb348','#4a8a3f'));for(let q=0;q<9;q++)L(x+2+q*4.2,251,x+2+q*4.2+rnd()*3-1.5,243-rnd()*4,one(['#8fc04e','#5f9c45','#3f8f4c']),3);g.restore();E(x+18.5,229,4.2,4.2,'#c9872488')}
     else daisy(x+18.5,243,16,petals[2])}
   }));
   if(sy>=0)at(0,y+58,old,0,1,Math.max(.03,sy));
   for(const x of [-92,92])at(x,y+58,()=>{E(0,14,9,9,'#0b3135');g.lineWidth=7;g.lineCap='round';g.strokeStyle='#b5701a';g.beginPath();g.ellipse(0,0,8,17,0,0,TAU);cast(3);g.stroke();cast(0);g.lineWidth=2.4;g.strokeStyle='#ffd569';g.beginPath();g.ellipse(-1.5,-1,8,17,0,2.4,4.4);g.stroke()})
  },swing(a,2)*.55,.92)
 }},
 bag:{draw(item,a,out){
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
 }},
 hedge:{draw(item,a,out){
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
 }},
 glove:{draw(item,a,out){
  const flip=(item.at||[0])[0]>800;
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
 }},
 // ---- the factory's two earlier badges, now with the new letters
 // a guarantee: the prize ribbon from the garden show
 rosette:{draw(item,a,out){
  const k=grow(a,out,.5),q=ease(0,.6,a);
  at(0,-16,()=>{
   for(const s of [-1,1])at(s*46,84,()=>pic('tail'+s,130,230,65,14,()=>{P('M-40 0H40V178L0 150L-40 178Z',DARK,8);P('M-33 0H33V164L0 141L-33 164Z',grad(0,170,'#8f1d22','#c9302b','#a32326'),2)}),-s*(.26+.03*sin(t*2.4+s)),1,ease(.15,.5,a)*(1-out));
   at(0,0,()=>pic('pleats',420,420,210,210,()=>{for(let i=0;i<36;i++)at(0,0,()=>P('M-16 -110L-18 -188L0 -201L18 -188L16 -100Z',i%2?'#e2402f':'#a92327',4),i/36*TAU);E(0,0,148,148,DARK,5);E(0,0,142,142,honey,3)}),(1-q)*-2.2+.02*sin(t*1.2));
   pic(keyOf('prize',item),320,320,160,160,()=>{E(0,0,133,133,'#fff8e2',3);const p=new Path2D();p.arc(0,0,124,0,TAU);stitch(p);
    g.lineCap=g.lineJoin='round';for(const [c,w,d] of [[DARK,21,4],['#2b9a63',12,0]]){if(d)cast(d);g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(-27,-78);g.lineTo(-8,-59);g.lineTo(30,-100);g.stroke();cast(0)}
    at(0,22,()=>words(item,238,118,{most:92}))})
  },.04*settle(a,7,2),Math.max(0,k)*.94)
 }},
 // a free estimate: the clipboard comes out and the tape measure runs across the yard
 clipboard:{draw(item,a,out){
  const k=grow(a,out,.5),u=ease(.45,1.05,a)*(1-out);
  at(0,360*(1-Math.min(1,k)),()=>{
   pic(keyOf('clip',item),400,430,200,215,()=>{R(-156,-164,312,322,DARK,20,11);R(-148,-156,296,306,grad(-156,306,'#c98a52','#a9693a'),14,2);
    at(5,6,()=>R(-132,-132,264,264,'#e8dcba',5,4),.03);R(-134,-134,268,266,'#fffaf0',5,4);
    for(const [y,w] of [[62,150],[86,116]]){R(-112,y-9,18,18,'#dff1e4',4,1);g.lineCap=g.lineJoin='round';g.strokeStyle='#2b9a63';g.lineWidth=5;g.beginPath();g.moveTo(-109,y-1);g.lineTo(-104,y+5);g.lineTo(-94,y-9);g.stroke();R(-82,y-3,w,6,'#c9bda0',3)}
    R(-66,-186,132,46,DARK,14,8);R(-60,-181,120,34,'#a9b5b0',10,3);R(-60,-181,120,9,'#eef4f0',5);E(0,-186,17,17,DARK,4);E(0,-186,8,8,'#a9693a');
    at(0,-32,()=>words(item,248,140,{most:92}))});
   if(u>0)at(0,130,()=>{g.save();g.beginPath();g.rect(-96,-40,mix(0,306,u)+4,80);g.clip();pic('tape2',330,70,95,35,()=>{R(-90,-19,298,38,DARK,3,6);R(-90,-14,298,28,'#ffd23f',2,1);for(let i=0;i<29;i++)R(-82+i*10,-14,2.6,i%5?10:19,DARK);R(200,-22,9,44,'#a9b5b0',2,2)},1.7);g.restore()});
   at(-112,126,()=>pic('tapecase',150,140,75,70,()=>{R(-56,-52,112,104,DARK,26,9);R(-49,-45,98,90,grad(-45,90,'#f0563c','#b01f22'),20,2);E(0,0,30,30,DARK,3);E(0,0,24,24,'#fff8e2',2);leaf(-2,14,30,14,-.5,greens[4],1);leaf(2,14,28,13,.55,greens[3],1)}),0,1,1)
  },.03*settle(a)-.02)
 }},
 // an offer: a price tag swinging on its string in front of the sun
 tag:{draw(item,a,out){
  const k=grow(a,out,.5);
  at(0,0,()=>{at(0,0,()=>pic('sunburst',430,430,215,215,()=>{const star=(n,p,q,c,d)=>{const s=new Path2D();for(let i=0;i<n*2;i++){const r=i%2?p:q,z=i*PI/n;s[i?'lineTo':'moveTo'](cos(z)*r,sin(z)*r)}s.closePath();fill(s,c,d)};star(20,150,198,DARK,9);star(20,146,190,'#e4502c',2);star(20,124,170,'#f6a528',5);star(20,104,146,'#ffdc6b',4)}),t*.10-(1-Math.min(1,k))*1.6);
   at(0,-150,()=>pic(keyOf('tag',item),380,350,190,20,()=>{L(0,-6,0,54,'#8b5a2c',6,3);const T='M0 18L150 86V268Q150 288 130 288H-130Q-150 288 -150 268V86Z';P(T,DARK,11);at(0,160,()=>{g.translate(0,-160);P(T,'#1f8a5b',2)},0,.95,.95);at(0,164,()=>{g.translate(0,-164);P(T,'#fff8e2',2);stitch(new Path2D(T))},0,.87,.85);E(0,62,15,15,DARK,3);E(0,62,9,9,'#ffdc6b',1);at(0,184,()=>words(item,234,132,{most:88}))}),.09*sin(t*2.6)*(.5+Math.exp(-a*1.6)*2))
  },0,Math.max(0,k))
 }}
});

// the older badges only read `text`: give them both lines in one
for(const n of ['bloom','edger','pot','marker','calendar','bag','hedge','glove']){const b=BADGE[n],d=b.draw,had=new Map();b.draw=(item,a,out)=>{if(!had.has(item))had.set(item,item.small?{...item,text:item.text+' '+item.small}:item);d(had.get(item),a,out)}}
// `scale` in client.json makes a badge smaller where the picture is full
for(const b of Object.values(BADGE)){delete b.size;const d=b.draw;b.draw=(item,a,out)=>at(0,0,()=>d(item,a,out),0,item.scale||1)}
KINDS.splice(0,KINDS.length,...badgeKinds.map(k=>[k.shape,k.words]));   // kinds.js: which words get which badge
})();
