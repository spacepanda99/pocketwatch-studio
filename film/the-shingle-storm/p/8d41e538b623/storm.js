'use strict';
// Seconds are relative to the master audio. All camera and puppet poses are
// absolute so that jumping to a word produces the same pose as playing it.
function marquee(){
 // Die-cut gable, gold trim and inset stitch.
 R(507,-324,79,147,copper,8,5);R(498,-330,97,27,robe,6,4);
 const outline='M-8 -205L304 -322L655 -215V294L609 333H-12Z';
 P(outline,navy,12);
 P('M-25 -204L304 -338L684 -214L676 -182L305 -300L-24 -166Z','#e35835',9);
 stroke('M-20 -198L304 -327L676 -203','#ff9b58',7);
 stroke('M-24 -166L305 -300L676 -182',cream,6);
 g.save();g.setLineDash([10,9]);stroke('M627 -174V278L600 304H-7','#fbdd9588',3);g.restore();
 for(const [x,y] of [[614,-163],[587,289],[33,293]]){
  E(x,y,8,8,'#bf6634',3);E(x-1,y-2,6,6,'#ffe4a1');L(x-4,y,x+2,y-4,navy,2)
 }
}
function question(){
 const q=spring(T/.42),copy=D.lines[0].text.toUpperCase().split(' ');
 function print(i,x,y,size,width,c=ivory,a=0,style='Round'){
  const p=sat((T-D.wordStarts[i]+.055)/.26);
  if(!p)return;
  const k=spring(p);
  at(x+(i%2?-22:22)*(1-p),y+38*(1-p),()=>{
   g.transform(1,0,-.1,1,0,0);
   text(copy[i],1,6,size,width,'#091e2e',style,3);
   text(copy[i],0,0,size,width,c,style,1)
  },a+(1-p)*(i%2?.17:-.14),.78+.22*k,k)
 }
 at(-17-734*(1-q),432,()=>{
  layer('marquee',-72,-384,820,784,()=>at(72,384,marquee),1.35);
  print(0,165,-175,72,148);print(1,384,-175,76,234);
  const tile=spring((T-D.wordStarts[2]+.1)/.32);
  if(tile)at(329,-66,()=>{
   P('M-274 -54L-217 -64H272L281 54L-253 68Z','#ba3922',6);
   P('M-274 -68H274V50L-256 57Z','#e75634',6);
   for(let x of [-222,222])for(let j of [-1,0,1])at(x,0,()=>L(0,0,36,0,cream,6,1),.46*j,x>0?1:-1,1)
  },-.047,tile);
  print(2,329,-69,133,390,'#fff0a9',-.047,'Garden');
  print(3,108,47,54,82);print(4,241,47,54,156);
  print(5,460,41,91,253,'#ffd066',-.042,'Garden');
  print(6,134,126,53,147);print(7,246,126,53,54);
  print(8,393,126,53,212);print(9,558,126,53,99);
  const shake=sin(41*T)*9*pulse(3.9,4.32);
  print(10,322,225+shake,122,554,'#ffcd52',-.045,'Garden');
  let u=go(4.09,4.49);
  if(u)at(94,289,()=>P('M0 0Q183 -19 455 -30Q324 -17 0 7Z',salmon,3),0,u,1)
 },-.023,1.22,1.12)
}
function cottage(missing){
 still('summer',orchard,1.1);
 still('house',()=>house(false),1.55);
 if(missing)layer('stormDamage',0,0,1600,420,()=>{
  // The torn tabs line up with the staggered courses of the house.
  at(421,116,()=>{
   g.transform(1,0,226/237,1,0,0);
   for(let [x,y,w] of [[87,52,116],[176,78,175],[145,104,116],[466,157,116],[553,183,58]]){
    R(x,y,w,27,'#142932',1,3);
    R(x+2,y+6,w-3,20,'#c88c50');
    L(x+6,y+16,x+w-6,y+16,'#a4653a',2);
    for(let i=11;i<w;i+=41)E(x+i,y+11,3,3,ink);
    P('M'+x+' '+y+'l24 1 -9 14 -15 9Z','#668b9b',3)
   }
  })
 },2);
 light()
}
function streetReveal(){
 let z=go(5.48,6.21),push=go(6.47,7.78);
 const zoom=1.22-.19*z+1.78*push;
 frame(797+12*push,Math.max(392-166*push,(454+46*(1-z))/zoom),zoom,()=>{
  cottage(true);
  for(let i=0;i<4;i++)cameo('fallen',270,151,looseShingle,389+282*i,759+44*sin(7*i),.62,.14*sin(i),.4);
  nearFlowers()
 },.054*(1-z))
}
function nearFlowers(){
 for(let j of [0,1])at(j*1600,890,()=>cameo('hedge',696,490,()=>border(-197,219,.73),-16,9,.87),0,j?-1:1,1)
}
function deck(){
 roofStage();
 layer('deck',0,0,1600,900,()=>{
  for(let row=0;row<6;row++)for(let col=-1;col<9;col++){
   let x=200*col+100*(row%2),y=395+row*91;
   if((row===1&&(col===2||col===3))||(row===2&&col===3)){
    R(x,y,200,92,'#512f23',1,3);R(x+2,y+9,198,81,'#e4a55f');
    for(let j=0;j<16;j++){let u=x+rnd()*134,v=y+14+rnd()*68;L(u,v,u+20+rnd()*38,v,'#ab5e33a3',2)}
    for(let j of [34,164]){E(x+j,y+24,7,7,ink,2);E(x+j,y+22,3,3,chalk)}
   }else at(x,y,()=>tileFace(199,94,(row*3+col+5)%7))
  }
 },1.18)
}
function inspection(){
 const drop=go(7.6,8.87),q=go(9.6,11.6);
 frame(715+98*drop-69*q,560-132*drop+91*q,2.21-1.11*drop+.42*q,()=>{
  deck();
  const reach=go(8.32,8.94),lift=pulse(9.64,10.84);
  roofer(401,219,.71,false,1,[220,392,237+115*reach,304+139*reach-30*lift]);
  // Folding rule unfolds one segment at a time in the gloved hand.
  at(566,501,()=>{
   for(let j=0;j<3;j++){
    const u=go(8.39+.29*j,9.04+.29*j);
    if(!u)continue;
    at(111*j,0,()=>{
     R(-6,-13,124,26,honey,5,4);
     for(let i=0;i<14;i++)L(8*i,-12,8*i,i%4?-5:1,navy,2);
     E(0,2,5,5,ivory,2)
    },.4*(1-u),u,1)
   }
  },.069);
  glove(560,498,.27,.76);
  if(q>0)at(757,576,()=>{
   g.beginPath();g.ellipse(0,0,208,132,-.15,-1.1,-1.1+TAU*q);g.strokeStyle='#ffed8b';g.lineWidth=9;g.stroke()
  });
  light()
 },-.085*(1-drop))
}
function consult(){
 const back=go(11.94,13.47),nod=pulse(14.4,15.12),p=go(13.29,14.63);
 frame(804,492-43*back,2.79-1.76*back,()=>{
  cottage(true);
  dad(331,974,1.12,800,.12+.44*p-.16*nod,0,p,1);
  const pointX=978-99*p,pointY=562-96*p;
  roofer(1319,259,1.12,true,-1,[210,310,(1319-pointX)/1.12,(pointY-259)/1.12],0,true);
  at(805,490,()=>{
   R(-328,-201,664,431,'#091b29',38,9);R(-332,-214,664,428,slate,38,8);
   R(-326,-207,652,414,navy,35,3);
   g.save();g.beginPath();g.roundRect(-291,-172,582,344,8);g.clip();
   at(-287,-172,()=>{g.scale(.36,.382);inspection()});g.restore();
   E(311,0,11,11,slate,2);E(-310,0,5,5,'#699a9c');
   g.save();g.beginPath();g.rect(-291,-172,582,344);g.clip();
   at(-508+1164*back,0,()=>R(-51,-326,108,674,'#fffcf331'),.39);g.restore()
  },-.06*back);
  glove(1090,606,2.87,1.21);
  cuff(1188,478-52*p,pointX,pointY,'#dda06b',66,5);
  glove(pointX,pointY,2.83+.22*p,1.19)
 })
}
function repair(){
 const pull=go(19.32,21.04);
 frame(707,548-85*pull,1.65-.6*pull,()=>{
  deck();
  const hit=Math.max(pulse(17.24,17.76),pulse(18.03,18.55),pulse(18.83,19.35));
  const next=go(17.63,18.09),last=go(18.43,18.91);
  const hx=836-90*next+165*last,hy=464-90*next+71*hit;
  const x=1090-84*next+146*last;
  roofer(x,215,.69,true,-1,[263,341,(x-hx)/.69,(hy-215)/.69]);
  for(const [i,x,y] of [[0,600,577],[1,500,486],[2,700,486]]){
   const start=15.91+.46*i,q=go(start,start+.48),away=go(start+.48,start+.65);
   if(!q)continue;
   at(x-580*(1-q),y-202*(1-q),()=>{
    layer('tab'+i,-12,-12,224,120,()=>at(12,12,()=>tileFace(199,94,2+i)),1.5);
    if(away<1)at(-541*away,-114*away,()=>{
     cuff(-756,-156,0,28,teal,105,6);glove(16,37,.2,1.16)
    })
   },-.49*(1-q),1,.52+.48*q)
  }
  hammer(hx,hy,-1.09-1.49*hit,.92);
  glove(hx,hy,2.75,.84);
  if(hit>.89)for(let j=0;j<3;j++)at(hx-127,hy+78,()=>L(14,0,53,0,honey,8,3),3.45+j*.64);
  light()
 },.069*(1-pull))
}
function arrival(){
 const wide=go(20.83,22.38),drive=go(21.32,23.53);
 frame(813-13*wide,223+227*wide,2.63-1.63*wide,()=>{
  cottage(false);
  R(0,671,1600,235,'#496474');R(0,650,1600,47,'#f3d8a6',3,5);
  for(let i=0;i<7;i++)R(289*i,828,151,9,cream);
  R(0,868,1600,60,'#dd9f60',4,5);
  const dx=1625-1482*drive;
  E(dx+672,796,608,35,'#1a2f41a8',7);
  at(dx,95+4*sin(T*14)*(1-drive),()=>{
   layer('van',0,0,1600,900,()=>{
    chassis();
    g.save();g.beginPath();g.rect(337,190,133,175);g.clip();
    at(392,287,()=>worker(true,false),0,-.45,.45);g.restore();
    text(D.name,1024,334,71,824,navy,'Garden',1.8);
    L(642,373,1404,373,'#d59742',4)
   },1.25);
   responsive(D.phone,1023,438,113,835,navy,true);
   responsive(D.website,1023,535,64,828,wine,false);
   for(let xx of [312,1252])at(xx,692,()=>wheel(dx/103))
  },0,.844);
  nearFlowers();
  const s=spring((T-23.14)/.62);
  if(s)at(808,162,()=>{
   R(-341,-51,682,113,'#982b21',25,7);
   R(-345,-60,690,113,'#cf432b',25,6);
   text('Book a roof inspection',0,-2,58,622,ivory,'Garden',2)
  },-.035,s)
 })
}
// A loose shingle flips across the lens. Each scene change happens only
// once the paper spans the whole view, with the cut hidden in the grain.
function flyBy(start,reverse=false){
 const u=(T-start)/.94;
 if(u<0||u>1)return;
 const v=ease(0,1,u),k=.71+18*Math.pow(sin(PI*u),5);
 const x=mix(reverse?1840:-240,reverse?-240:1840,v);
 seed=327;
 at(x,451+328*cos(PI*u),looseShingle,.29*sin(TAU*u)+.09,k,k*(.85+.15*sin(PI*u)))
}
function renderAt(s){
 t=T=Math.min(30,Math.max(0,s));seed=71;
 const z=screenC.width/1600;g.setTransform(z,0,0,z,0,0);
 R(0,0,1600,900,'#92d3da');
 if(T<5.43){stroll();question()}
 else if(T<7.68)streetReveal();
 else if(T<11.91)inspection();
 else if(T<15.84)consult();
 else if(T<20.97)repair();
 else arrival();
 flyBy(4.96);
 // Slide the courses on the roof over one another to wipe to the work site.
 for(let j=0;j<6;j++){
  const u=go(7.11+.046*j,7.44+.046*j)-go(7.69+.046*j,8.01+.046*j);
  if(u>0)at(0,j*153,()=>layer('wipe'+j,0,-9,1600,175,()=>{
   for(let i=0;i<5;i++)at(i*320,9,()=>tileFace(321,154,(j+i)%7))
  },1),0,1,u)
 }
 alpha(pulse(11.77,12.06),()=>R(0,0,1600,900,ivory));
 flyBy(15.37,true);
 alpha(pulse(20.76,21.18),()=>R(0,0,1600,900,'#fff3c8'));
 tone();
 alpha(1-go(0,.22)+go(29.34,29.92),()=>R(0,0,1600,900,'#0b1e2d'))
}
window.renderAt=renderAt;
window.warm=function*(){
 for(const cue of [.9,5.5,7.8,10,13.8,17.9,23.9])yield ()=>renderAt(cue)
}
