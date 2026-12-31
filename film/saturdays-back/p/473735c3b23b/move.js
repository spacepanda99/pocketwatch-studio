// Everything stands in one place, left to right: the side lawn and its fence (x below 0), the red-door house (0 to 1600), the lake (from LAKE on).
// The camera holds still in each view while the work crosses the picture. It moves twice: out of the daydream, and in on the last fish.
const LAKE=1480,K=.74,LANE=479;                 // the crew is drawn at K; LANE + K*637 is the ground they mow on
const EX=-2100,EY=558,edgeY=b=>608+slope*(b-1040); // the front walk: world x = EX + K*b, y = EY + K*(...)

// ---- paths. Keys are [time, value...]; the curve between them is smooth in position and in speed.
function track(keys){
 const n=keys[0].length-1,S=keys.map((_,i)=>Array.from({length:n},(_,c)=>{
  if(!i||i===keys.length-1)return 0;
  const h0=keys[i][0]-keys[i-1][0],h1=keys[i+1][0]-keys[i][0],d0=(keys[i][c+1]-keys[i-1][c+1])/h0,d1=(keys[i+1][c+1]-keys[i][c+1])/h1;
  if(d0*d1<=0)return 0;const a=2*h1+h0,b=h1+2*h0;return (a+b)/(a/d0+b/d1)}));
 return time=>{let i=0;while(i<keys.length-2&&time>keys[i+1][0])i++;
  const h=keys[i+1][0]-keys[i][0],u=sat((time-keys[i][0])/h),u2=u*u,u3=u2*u;
  return S[i].map((_,c)=>(2*u3-3*u2+1)*keys[i][c+1]+(u3-2*u2+u)*h*S[i][c]+(3*u2-2*u3)*keys[i+1][c+1]+(u3-u2)*h*S[i+1][c])}
}
const mowerX=track([[5,-330],[5.6,-420],[7.4,-605],[9.15,-775],[10.5,-985],[11.95,-1215],[13,-1400]]);
const edgerX=track([[10.4,-1900],[11.95,-1585],[12.7,-1405],[13.35,-1235],[14.4,-900],[15.4,-560],[17,20]]);
const blowX=track([[13,-1760],[13.5,-1600],[14.2,-1370],[15.1,-1070],[16.2,-700],[17,-450]]);
const dadGo=track([[15.4,640],[16.1,690],[16.8,850],[17.4,905],[18,915]]);
const boatX=track([[17.1,600],[17.6,660],[18.1,740],[18.7,830],[19.4,940],[20.3,1010]]);
const VIEWS=[null,[-690,812,1.36],[-1012,900,1.95],[-1292,985,2.37],[-1095,926,1.21],[760,618,.92]]; // held framings: x, y, zoom
const CUTS_AT=[5.6,9.15,11.95,13.35],FENCE=[15.35,16.2],CLOUD=[17.15,18.05];
let cam={x:800,y:450,z:1,roll:0},view=0;
function look(time,v=view){
 if(v===0){ // out of the cloud: starts on the lake inside it, ends on Dad and the lawn
  const f=ease(D.opening.wordTimes[D.opening.rows[0]+D.opening.rows[1]]-.32,4.32,time),[bx,by]=dreamAt(Math.min(time,4.32));
  return {x:mix(bx,695,f),y:mix(by,565,f),z:Math.exp(mix(Math.log(5.8),Math.log(1.12),f)),roll:0}}
 if(v<6){const [x,y,z]=VIEWS[v];return {x,y,z,roll:0}}
 const park=1-ease(27.35,28.68,time),close=ease(27.61,29.28,time); // the approved ending, move for move
 return {x:LAKE+mix(831,1034,close)+96*park,y:467+127*park+15*close,z:1.13+.34*close+.09*park,roll:0}
}
// Paper stands at different distances: far<1 slides past slower than the camera, far>1 faster.
function plane(fn,far=1,from=800){g.save();g.translate(800,450);g.rotate(cam.roll);g.scale(cam.z,cam.z);g.translate(-(from+(cam.x-from)*far),-cam.y);fn();g.restore()}
const sees=(a,b,far=1,from=800)=>{const c=from+(cam.x-from)*far,w=835/cam.z;return c+w>a&&c-w<b};
const below=y=>cam.y+470/cam.z>y,above=y=>cam.y-470/cam.z<y; // is anything under / over this height in view
function region(key,x,y,w,h,s,fn){g.drawImage(bake(key,w,h,()=>{g.translate(-x,-y);fn()},s),x,y,w,h)}

// ---------------------------------------------------------------- sky, neighbours, ground
function cloudCard(){at(170,125,()=>P('M-151 0 Q-140 -40 -86 -39 C-72 -106 36 -117 61 -53 Q109 -64 126 -23 Q158 -24 181 0Z',ivory,6))}
const CLOUDS=[[-560,150,.9],[-250,70,.6],[60,205,1],[330,105,.65],[620,150,.5],[910,60,.75],[1190,215,.6],[1400,95,.95],[1660,170,.7],[1880,60,.85]];
function skyBack(){
 const w=1000/cam.z;R(cam.x-w,cam.y-700/cam.z,2*w,1400/cam.z,grad(0,570,'#61bbce','#bbe5dc','#ffecc3'));
}
function clouds(){const c=bake('cloud',380,150,cloudCard,1.5);
 for(const [x,y,s] of CLOUDS){const X=x+7*sin(t*.3+x);g.drawImage(c,X-170*s,y-125*s,380*s,150*s)}}
function neighbours(){ // roofs and trees behind the fence and the house, cut from further away
 seed=2024;
 for(let i=0;i<15;i++){const x=-2230+i*172;E(x,455+20*hash(i),120+50*hash(i*3),105+55*hash(i*7),grad(330,250,cool[3],cool[1]),7);E(x-50,430,70,58,cool[3+i%2],4);E(x+44,452,56,44,greens[2+i%2],3)}
 for(const [x,s] of [[-1480,.92],[-690,1],[-10,1]])at(x,225,()=>{R(-210,120,425,400,x===-690?'#d9c08a':'#dfa776',0,5);P('M-255 131L-12 -12L255 131Z',x===-690?'#8a5a48':'#478080',6);for(let i of [-1,1])R(113*i-38,161,76,133,'#f9dfaf',0,3);bush(0,290,228,115,cool,130,46)},0,s);
 for(let i=0;i<9;i++)bush(-2150+i*265,560,190,120,i%2?cool:greens,60,46);
}
const BANK='H1512 C1604 640 1556 742 1500 806 C1452 862 1476 962 1560 1300';
const LAWN=new Path2D(`M-2600 572 ${BANK} H-2600Z`);
function ground(){
 const l=-2600;
 if(!sees(LAKE-120,9e9)){const w=1000/cam.z;R(cam.x-w,572,2*w,730,grad(560,340,'#558247','#9cbb49','#c6cf68'));return} // no water in view: a plain sheet of card
 fill(new Path2D(`M${l} 575 H1528 C1622 640 1574 746 1518 810 C1470 866 1494 962 1580 1300 H${l}Z`),'#e9d29b',5);
 fill(LAWN,grad(560,340,'#558247','#9cbb49','#c6cf68'),3);
}
function bladesOfLawn(){for(let i=0;i<1300;i++){let x=5+rnd()*1590,y=600+rnd()*500;L(x,y,x+rnd()*9-5,y-4-rnd()*7,one(['#b3ca5b','#639547','#e3e98d']),2)}}
function frontWalk(){ // the beds and the stepping stones, down to the front walk
 P('M629 735H971L1262 1130H338Z','#6e6043');
 for(let i=0;i<8;i++)at(800,745+29*i+3*i*i,()=>P('M-175 0H175L198 39H-198Z',i%2?'#efcf9e':'#f9deb3',3),0,1+i*.172,1+i*.168);
 for(let s of [-1,1])at(800,0,()=>{
 P('M800 691L250 634 Q169 703 217 774 Q363 861 800 774Z','#754328',7);
 for(let i=0;i<260;i++){let x=242+rnd()*550;R(x,709+rnd()*71,5+rnd()*11,4,one(['#a96034','#633920','#cc8042']),2)}
 },0,s,1)
}
// ---- the shaggy lawn in front of the house. Drawn mirrored: Dad mows it from right to left.
function shaggy(key,test,n,y0,y1,hmin,hmax){
 return bake(key,1760,1060,()=>{let pts=[];
  for(let i=0;i<n;i++){let x=hash(i*3+key.length)*1750,y=y0+hash(i*7+key.length*13)*(y1-y0);if(x<mix(1450,1600,sat((y-780)/110))+140*hash(i*31)&&test(x,y))pts.push([x,y,i])}
  pts.sort((a,b)=>a[1]-b[1]);
  for(let [x,y,i] of pts){let k=(y-560)/440,h=(hmin+(hmax-hmin)*hash(i*11))*(.55+.7*k)*(1-.5*sat((x-mix(1400,1560,sat((y-780)/110)))/180));
   let lean=(hash(i*5)-.5)*h*.55;blade(x,y,h,3.2+5*k,lean,tallPal[Math.floor(hash(i*17)*6)],1+1.6*k);
   if(hash(i*23)<.12)tuft(x+3,y,h*.88,2+k*2,lean-8,tallPal[4])
  }
 })}
const inStrip=(x,y)=>y>STRIP[0]&&y<STRIP[1]&&x>940;
const shagMain=()=>shaggy('shagA',(x,y)=>lawnTest(x,y)&&!inStrip(x,y),11000,575,1000,44,82);
const shagStrip=()=>shaggy('shagB',(x,y)=>lawnTest(x,y)&&inStrip(x,y),4200,STRIP[0],STRIP[1],62,104);
const shagFront=()=>shaggy('shagC',lawnTest,2400,962,1030,56,96);

function houseSet(){
 if(sees(300,1300)&&below(600))region('frontwalk',150,600,1300,560,1.25,frontWalk);
 if(sees(100,1500)&&above(760))layer('house',0,0,1600,900,porch,2.2);
 if(sees(-200,1800)&&below(500))region('garden',-200,420,2000,480,1.25,garden);
}

// ---------------------------------------------------------------- 1. Dad, the shaggy lawn and the dream
const dadSteps=time=>Math.min(time,5.3);
const dadAt=time=>1040+36*dadSteps(time);       // in the mirrored lawn
const dreamAt=time=>[1600-(dadAt(time)+190),330];
const POP=4.64,DOTS=[[44,516,8],[64,488,12],[92,456,16]];
function dadMowing(){
 const x=dadAt(t),tq=quant(dadSteps(t)),bump=sat((t-4.55)/.32),tilt=.19*sin(PI*bump),grow=ease(4.86,5.3);
 at(1600,0,()=>{
  if(!below(500))return;
  g.drawImage(shagMain(),0,0,1760,1060);
  const cut=x+.55*150+.55*160;
  g.save();g.beginPath();g.rect(cut,0,2000,1100);g.clip();g.drawImage(shagStrip(),0,0,1760,1060);g.restore();
  const k=t<4.86?.14:.14+.86*grow+.12*sin(PI*sat((t-5.05)/.4));
  g.save();g.beginPath();g.rect(940,0,cut-940,1100);g.clip();at(0,STRIP[1],()=>g.drawImage(shagStrip(),0,-STRIP[1],1760,1060),0,1,k);g.restore();
  const slump=ease(5,5.45),jolt=-10*sin(PI*bump);
  at(x,930+jolt*.4,()=>{pushMower(tilt,tq*5);
   dad(0,0,1,{walk:tq*TAU*.85,amp:.3,lean:.1-.06*sin(PI*bump)+.07*slump,mood:t>4.6?-1:0,hands:[[90,-342],[104,-340]]})},0,.55);
  g.drawImage(shagFront(),0,0,1760,1060)
 },0,-1,1);
 // the thought: three little circles lead up to a cloud with the lake inside
 const [bx,by]=dreamAt(t),dots=DOTS.map(([a,y,r])=>[1600-x-a,y,r]);
 if(t<POP+.06){trail(dots,t<POP?1:0);PALE=.52;bubble(bx,by,1+.1*ease(POP-.04,POP+.06),time=>lake(time,1.35),t);PALE=0}
 scraps(bx,by,t-POP-.04);
 if(t>POP&&t<POP+.5)for(let [px,py,r] of dots){let a=(t-POP)/.5;alpha(1-a,()=>{for(let i=0;i<5;i++)E(px+cos(i*1.3)*a*60,py+sin(i*1.3)*a*50+80*a*a,r*.35,r*.3,'#fff6dc',1)})}
 if(t>4.95&&t<5.6){let a=(t-4.95)/.65;alpha(sin(PI*a),()=>at(1600-x+4,930-.55*640+a*30,()=>P('M0 -14 Q9 0 0 8 Q-9 0 0 -14Z','#bfe8ff',2),0,1.4))}
}
// The dream bursts into scraps. Most fall; a breeze carries the rest down the lawn, and the camera goes with them.
function scraps(cx,cy,age){
 if(age<0||age>3.3)return;
 let cols=['#fff6dc','#f3ead2','#cfe6e4','#d9ecd0','#fbe2b4','#ffffff'];
 for(let i=0;i<92;i++){
  const rides=i>=58;if(!rides&&age>1.6)continue;
  let a=hash(i*3.1)*TAU,r=sqrt(hash(i*5.7)),x0=cos(a)*BUB.rx*r,y0=sin(a)*BUB.ry*r;
  let sp=260+380*hash(i*9.3),vx=cos(a)*sp*.9+(hash(i)-.5)*120,vy=sin(a)*sp*.7-260-160*hash(i*2.2),x,y,rot=a+age*(6+8*hash(i*4.4))*(i%2?1:-1),show;
  if(rides){ // the burst slows down, then the wind takes over
   const b=(1-Math.exp(-2.6*age))/2.6,w=ease(.25,2.5,age);
   x=cx+x0+vx*b-w*(760+260*hash(i*7.7));y=cy+y0+(vy*.8)*b+(70+150*hash(i*6.1))*age+26*sin(age*3.4+i);
   show=1-ease(2.2+.7*hash(i*1.7),2.6+.7*hash(i*1.7),age)
  }else{x=cx+x0+vx*age;y=cy+y0+vy*age+520*age*age;show=1-sat((age-.9)/.7)}
  alpha(show,()=>at(x,y,()=>{let w=9+12*hash(i*8.8),h=5+8*hash(i*6.6);
   if(i%3===0)P('M0 -'+h+' L'+w+' '+h+' L-'+w+' '+h*.6+'Z',cols[i%6],2);else R(-w/2,-h/2,w,h,cols[i%6],2,2)},rot,1,.4+.6*Math.abs(cos(age*9+i))))
 }
}

// ---------------------------------------------------------------- 2. the side lawn and the crew's mower
function fence(){ // in crew units, ground line at 431
 for(let i=0;i<13;i++)bush(60+i*208,300,150,120,i%2?greens:cool,40,46);
 for(let y of [156,293])R(0,y,2560,39,'#cca679',3,5);
 for(let i=0;i<34;i++)at(38+i*76,88+12*sin(i*.62),()=>{
  P('M-34 32L0 0L34 32V302H-34Z','#f9e7bf',5);
  P('M0 0L34 32V302H26V36Z','#e6c695');
  for(let y of [73,203])E(0,y,4,4,'#a5794c',1)
 });
 R(0,325,2560,106,grad(325,110,'#236747','#194e38'));
 for(let i=0;i<13;i++)bush(70+i*204,331,139,61+hash(i)*58,i%2?greens:cool,76,35);
 for(let i=0;i<64;i++)sprig(12+i*40,416,38+rnd()*34,rnd()-.5,cool,3);
 R(0,401,2560,30,grad(401,30,'#a16a39','#603b2a'));
 for(let j=0;j<16;j++){R(j*161,400,158,22,'#c88d50',4,2);R(j*161,400,158,5,'#f4c585',2)}
 R(0,422,2560,9,'#315834')
}
function sideTurf(){turf(3000,505);
 g.globalCompositeOperation='destination-out';let z=g.createLinearGradient(2560,0,2990,0);z.addColorStop(0,'#0000');z.addColorStop(1,'#000');g.fillStyle=z;g.fillRect(2500,0,500,505);
 z=g.createLinearGradient(0,0,0,16);z.addColorStop(0,'#000');z.addColorStop(1,'#0000');g.fillStyle=z;g.fillRect(2590,0,410,16);g.globalCompositeOperation='source-over'}
function fenceEnd(){ // the end of the fence, where it meets the garden
 R(18,62,46,372,'#f9e7bf',5,6);R(10,48,62,22,'#ffe9b4',5,4);
 bush(150,372,150,92,cool,170,40);bush(20,398,96,62,greens,110,34);for(let i=0;i<6;i++)plant(20+i*44,432,15+8*rnd(),one(petals))
}
function sideYard(){
 at(-2170,LANE,()=>layer('sideturf',0,423,3000,505,sideTurf),0,K);
 if(above(810))at(-1960,LANE,()=>layer('fence',0,20,2560,430,fence),0,K);
 if(sees(-190,220))at(-112,LANE,()=>layer('corner',-90,20,420,440,()=>{g.translate(90,-20);fenceEnd()}),0,K);
}
// Staggered bands of folded paper grass, thinning out towards the ends.
function rough(w,h,rows,edge,left,right){
 const shades=['#19533a','#286e39','#3e8739','#579a3a','#78af40','#a4c84e','#bed666'],pitch=edge?8:11;
 for(let row=0;row<rows;row++){
  const y=h-(rows-1-row)*(edge?10:24);
  for(let i=0;i<w/pitch;i++){
   const x=i*pitch+rnd()*pitch,drift=sin(.029*x+row)*6,thin=Math.min(sat((x-10)/left),sat((w-10-x)/right));
   const height=(edge?59:82)*(1+.16*sin(.04*x)+.1*cos(.098*x))*(.65+.55*rnd())*(.3+.7*thin);
   const base=y-rnd()*(edge?5:11),tone=Math.floor(rnd()*2)+((row+1)%3),skip=rnd()>thin*3;
   for(let j=-1;j<=1;j++){const dx=(j+rnd()-.5)*(edge?14:20)+drift,len=height*(.59+.53*rnd()),ww=(edge?2.6:3.4)+rnd()*2.5;if(!skip)tuft(x,base,len,ww,dx,shades[tone+j+1])}
   if(i%2===0&&!skip)tuft(x+4,base,height*.88,1.7,drift+5,shades[5])
  }
 }
}
// The crew mows towards the left, so this strip is mirrored: m runs from the corner of the house out along the lawn.
const TALL=[560,1310];                          // where the last tall patch starts, and how long it is
function crewMower(){
 if(t<5||t>13)return;
 if(!sees(mowerX(t)[0]-900,mowerX(t)[0]+480))return;
 const ax=-mowerX(t)[0]/K,ground=637,dist=ax,stop=TALL[0]+TALL[1];
 at(0,LANE,()=>{
  E(ax-70,ground-2,301,29,'#29482662',6);
  // The leading edge of the tall grass disappears beneath the housing.
  if(ax<stop){g.save();g.beginPath();g.moveTo(ax+92,300);g.lineTo(ax+92,580);g.quadraticCurveTo(ax+127,630,ax+178,658);g.lineTo(stop+50,658);g.lineTo(stop+50,300);g.clip();
   layer('high',TALL[0],362,TALL[1],291,()=>rough(TALL[1],291,6,false,1,150));g.restore()}
  landscaper(true,ax-514,ground,dist,[[ax-315,345],[ax-373,346]],()=>{
   at(ax,ground,()=>{layer('deck',-422,-349,674,377,()=>at(422,349,deck),1.7);tire(-139,-66,66,dist);tire(159,-48,48,dist)})
  });
  alpha(1-ease(stop-60,stop+90,ax),()=>clippings(ax-219,604,dist,20,85));
  if(ax<stop){g.save();g.beginPath();g.moveTo(ax+201,400);g.quadraticCurveTo(ax+155,587,ax+185,684);g.lineTo(stop+50,684);g.lineTo(stop+50,400);g.clip();
   layer('fringe',TALL[0],485,TALL[1],190,()=>rough(TALL[1],190,2,false,1,150));g.restore()}
 },0,-K,K)
}
// Tall grass right in front of the lens while the camera leaves Dad's lawn.
function nearGrass(){
 if(t<3||t>8)return;const x=800+(620-cam.x)*cam.z*1.55,c=bake('near',1500,330,()=>{seed=808;for(let row=0;row<3;row++)for(let i=0;i<120;i++){const x=20+i*12.2+rnd()*10,e=sin(PI*sat(x/1500))**.6,h=(120+110*rnd())*(.35+.65*e);blade(x,330,h,7+5*rnd(),(rnd()-.5)*90,tallPal[Math.floor(rnd()*(3+row))],3)}},1.25);
 const drop=150*(1-ease(3.6,5.4));if(x-900<1600&&x+900>0)g.drawImage(c,x-850,650+drop,1700,374)
}

// ---------------------------------------------------------------- 3. the front walk: edging, then the clean-up
const TILE=3088;                                // eight paving stones, repeated
function walkTile(){
 g.translate(0,40);
 R(0,-19,TILE,31,grad(-19,31,'#4c3023','#845234','#462e20'));
 for(let i=0;i<2300;i++)R(rnd()*TILE,-13+rnd()*15,2+rnd()*7,1+rnd()*3,one(['#976342','#b18254','#362917']),1);
 R(0,-24,TILE,12,'#345f2d',1,2);
 for(let i=0;i<1880;i++)tuft(4+i*1.638,-13-3*rnd(),9+9*rnd(),3,(rnd()-.5)*7,one(tallPal));
 R(0,0,TILE,420,'#9f805f');
 for(let j=-1;j<=8;j++)at(j*386,0,()=>{
  P('M8 0H377Q386 0 385 11L338 405H-50L0 11Q1 0 8 0Z',grad(0,398,j%2?'#dac49e':'#e4d0ad','#f2deba','#fff1cf'),3);
  P('M2 11Q3 1 10 1H376Q384 1 383 11L379 15H3Z','#fff0c9');
  L(5,15,379,15,'#c2a27b',2);L(384,11,336,404,'#b29069',4);L(6,14,-43,403,'#fff1d3',3)
 });
 for(let i=0;i<2900;i++)E(rnd()*TILE,18+rnd()*370,rnd()*2.6,1+1.4*rnd(),one(['#b579453d','#ffffefa6','#9e6a4633']))
}
const SHAG=[560,800],TRIM=SHAG[0]+SHAG[1]-110;   // the last stretch of overgrown edge
function onWalk(fn){at(EX,EY,fn,0,K)}
const slant=fn=>{g.save();g.transform(1,slope,0,1,0,edgeY(0));fn();g.restore()};
function walk(){
 onWalk(()=>slant(()=>{for(const j of [0,1])if(sees(EX+K*TILE*j,EX+K*TILE*(j+1)))g.drawImage(bake('walk',TILE,450,walkTile),TILE*j,-40,TILE+.6,450)}))
}
function edgerAndBlower(){
 const hx=(edgerX(t)[0]-EX)/K,nx=(blowX(t)[0]-EX)/K;
 onWalk(()=>{
  // Only grass ahead of the moving cutter is long enough to overhang.
  if(hx<TRIM+110&&t<15)slant(()=>{const b=t<10.4?-999:hx;g.save();g.beginPath();g.moveTo(b+11,-132);g.lineTo(2600,-132);g.lineTo(2600,15);g.lineTo(b-3,15);g.closePath();g.clip();
   layer('untrimmed',SHAG[0],-140,SHAG[1],144,()=>rough(SHAG[1],144,4,true,140,140));g.restore()});
  if(t>10.4&&t<16.4){
   const blade=Math.min(hx,TRIM);
   cuttings(blade,t<13?-900:nx,false);
   if(sees(EX+K*(hx-700),EX+K*(hx+90)))edger(hx);
   cuttings(blade,t<13?-900:nx,true)
  }
  if(t>13&&t<17.2&&sees(EX+K*(nx-620),EX+K*(nx+480)))blower(nx)
 })
}
// Each clipping starts at the blade, arcs back and lands on the walk. The blower picks up the very same pieces.
function cuttings(bladeX,air,airborne){
 for(let i=0;i<380;i++){
  const root=4.2*i+hash(i)*5,travel=61+hash(2*i)*134,age=(bladeX-root)/travel;
  if(age<0||(age<1)!==airborne)continue;
  const p=sat(age),x=mix(root,root-travel*(.53+hash(i*7)*.51),p),y=edgeY(x)-7+(.15+hash(i*11))*119*p*p-4*p*(1-p)*(28+hash(i*3)*89),gust=sat((air+100-x)/435);
  if(gust>=1)continue;
  alpha(1-gust*gust,()=>at(x+gust*(590+110*hash(i*9)),y-4*gust*(1-gust)*(43+96*hash(i*7))+131*gust*gust,()=>P('M0 0 Q5 -3 '+(8+12*hash(i*13))+' 0 L2 4Z',tallPal[1+i%4],.7),hash(i)*TAU+6*p+gust*11))
 }
}
function edger(hx){
 const x=hx-524,hy=edgeY(hx),feet=edgeY(x)+61,height=hy-49-feet;
 landscaper(false,x,feet,hx,[[x+192,feet-312],[x+63,feet-320]],()=>{
  at(x,feet,()=>{
   L(-55,-380,524,height,'#28454a',21,4);L(-52,-385,519,height-6,'#cce0d2',8);
   at(-23,-368,()=>{R(-85,-36,120,77,ink,16,5);R(-72,-39,91,64,'#e6672e',14,4);for(let k=0;k<4;k++)R(-57+14*k,-25,7,36,'#883820',3,1)},.46);
   L(25,-342,95,-306,ink,31,4);L(140,-280,161,-320,ink,13,3);L(161,-320,221,-299,ink,21,3);L(221,-299,210,-246,ink,13,3);
   L(406,height-61,524,height,'#145c5a',30,4);L(415,height-64,504,height-18,'#40a38a',6);
   for(let k=0;k<4;k++)L(450+k*9,height-48+k*4.5,444+k*9,height-38+k*4.5,ink,3)
  });
  edgeDisc(hx,hy,hx)
 })
}
// The third of the crew: the same pattern in a blue shirt.
const BLUE={'#e17737':'#4d7cb4','#df6930':'#416fa6','#ffa654':'#78a4d6','#dda06b':'#b87a4c','#efaa72':'#c98a5a','#c97545':'#9c5f38','#753d29':'#2d2220','#944c2e':'#46332c','#08645f':'#0b5a63'};
function blower(nx){
 const x=nx-446,dy=edgeY(x)-585,ny=709+13*sin(8*(t-13.49));
 for(let k=0;k<4;k++){const ph=(t*2.4+k/4)%1,y=ny+dy;
  alpha(.6*(1-ph)*(1-ease(15.4,15.9)),()=>{g.beginPath();g.moveTo(nx+20+ph*80,y-10+k*8);g.quadraticCurveTo(nx+120+ph*160,y-40+k*14,nx+220+ph*240,y-6+k*10);g.strokeStyle='#fffbe8';g.lineWidth=4;g.lineCap='round';g.stroke()})}
 SWAP=BLUE;
 landscaper(true,x,649+dy,nx,[[x+201,363+dy],[x+116,371+dy]],()=>{
  at(x,dy,()=>{
   L(184,422,380,ny-46,ink,46,5);L(181,411,370,ny-51,'#4c6863',12);L(366,ny-61,446,ny,'#f07f2e',47,5);L(371,ny-69,448,ny-10,'#ffb43b',9);
   at(442,ny,()=>R(-12,-33,30,64,ink,8,3),.58);
   R(90,354,141,79,ink,22,4);R(110,376,96,61,'#92bc53',12);R(66,391,173,94,'#dc6227',24,7);
   E(147,436,66,66,'#fb9a35',4);E(147,436,49,49,ink,5);
   for(let j=-3;j<=3;j++)L(147-sqrt(1800-144*j*j),436+12*j,147+sqrt(1800-144*j*j),436+12*j,'#59746e',5)
  })
 });
 SWAP=null
}
// The last clippings leave the walk on the blower's breeze and sweep up past the house. The camera rides along.
function gust(){
 if(t<14.3||t>18.4)return;
 for(let i=0;i<64;i++){
  const start=14.35+1.15*hash(i*3.3),dur=1.75+.8*hash(i*5.1),p=(t-start)/dur;if(p<=0||p>=1)continue;
  const x0=blowX(start)[0]+60,q=p*p*(1.6-.6*p),x=x0+(2250+700*hash(i*2.9))*q,y=1090+20*hash(i)-(470+330*hash(i*7.1))*ease(0,1,p)-70*sin(p*(5+3*hash(i))+i)*p-260*p*p*p;
  at(x,y,()=>P('M0 0 Q11 -9 '+(20+17*hash(i*13))+' 1 L5 9Z',i%5===0?'#ffe9b0':tallPal[1+i%5],1.2),i+p*13*(i%2?1:-1),sat(p*9))
 }
}

// ---------------------------------------------------------------- 4. the yard is done, and Dad has his rod
function parkedMower(){E(20,920,120,9,'#2a402055');at(170,922,()=>{pushMower(0,0)},0,-.55,.55)}
function dadReady(){
 
 const x=dadGo(t)[0],go=1-ease(17,17.5),q=quant(x/118,1e4);
 at(x,930,()=>{E(20,0,90,9,'#2a402055');
  dad(0,0,1,{walk:q*TAU*.42*go,amp:.5*go,lift:1.6,lean:-.03+.05*go,mood:1,hands:[[36,-508],[70,-330]],
   behind:()=>{L(36,-508,-330,-830,'#6b4a2e',7,3);E(14,-488,14,14,'#9aa7a5',2);g.beginPath();g.moveTo(-330,-830);g.quadraticCurveTo(-360,-700,-340,-640);g.strokeStyle='#fffbe8';g.lineWidth=2;g.stroke();E(-340,-636,8,8,'#ea4320',2)},
   front:()=>{L(70,-330,70,-300,ink,4);R(26,-302,96,62,'#2f7d6b',8,5);R(26,-302,96,16,'#3c9a7f',6,2);E(74,-276,6,6,honey,1)}})
 },0,.55)
}
// A clump of reeds at the water's edge, close to the lens. Dad goes in behind it, the boat comes out.
function reedClump(){
 g.translate(600,880);
 E(0,30,430,150,cool[0],8);
 const cat=(x,h,a)=>at(x,0,()=>{L(0,0,0,-h,'#4b7a3a',9,3);R(-17,-h-20,34,104,'#7b4a2c',17,5);R(-12,-h-12,9,80,'#a06a40',5);L(0,-h-18,0,-h-52,'#c9a35a',5)},a);
 for(let row=0;row<4;row++){
  const n=[34,34,30,24][row],top=[620,560,430,280][row],pal=[[0,1,1,2],[1,2,2,3],[1,2,3,3],[2,3,4,4]][row];
  for(let i=0;i<n;i++){const u=(i+.5)/n*2-1,x=u*(455-row*8)+rnd()*16-8,env=(1-Math.abs(u)**3.2*.62),h=top*env*(.84+.3*rnd()),w=17+9*rnd(),a=u*.16+(rnd()-.5)*.2,b=(rnd()-.5)*70;
   at(x,20,()=>{P(`M${-w} 0Q${-w*1.2} ${-h*.55} ${b} ${-h}Q${w*1.1} ${-h*.5} ${w} 0Z`,cool[pal[i%4]],6);P(`M0 0Q${w*.1} ${-h*.5} ${b} ${-h}Q${w*1.1} ${-h*.5} ${w} 0Z`,'#00283322')},a)}
  if(row===1)for(const [x,h,a] of [[-300,470,-.1],[-190,590,-.03],[-60,640,.05],[95,600,.02],[215,650,.09],[330,470,.12]])cat(x,h,a);
  if(row===2)for(const [x,h,a] of [[-240,400,-.12],[20,470,-.05],[270,410,.1]])cat(x,h,a)
 }
}
const CLUMP=1588;
function nearReeds(){
 if(t<16||t>19)return;const s=cam.z*1.08,x=800+(CLUMP-cam.x)*cam.z*1.95;if(x<-600*s||x>1600+600*s)return;
 g.drawImage(bake('clump',1200,940,reedClump,1.15),x-600*s,1010-900*s,1200*s,940*s)
}

// ---------------------------------------------------------------- 5. the lake
function cabin(x,y){at(x,y,()=>{R(-64,8,128,68,'#a8683c',3,4);for(let i=0;i<4;i++)L(-62,22+i*15,62,22+i*15,'#7f4a28',2);P('M-82 12 L0 -46 L82 12Z','#4d3a33',4);R(-14,34,28,42,teal,2,2);for(let s of [-1,1])R(s*42-11,28,22,20,'#f8d78f',2,2);R(40,-34,13,28,'#8b8478',1,2);R(-92,76,184,9,'#8dbb50',3,1)})}
function lakeBack(time,live){ // far shore and water. The dream uses the same drawing, only paler.
 if(!live){
  R(0,0,1600,900,grad(0,580,col('#5fb9cf'),col('#bfe7de'),col('#ffeccb')));
  for(let [x,y,s] of [[180,110,.9],[1180,80,.7],[1460,210,1],[600,150,.55]])at(x+8*sin(time*.3+x),y,()=>P('M-151 0 Q-140 -40 -86 -39 C-72 -106 36 -117 61 -53 Q109 -64 126 -23 Q158 -24 181 0Z',col(ivory),6),0,s)
 }
 const shore=()=>{
  P((live?'M-1100 580 Q-420 420 0 462':'M0 462')+' Q220 372 470 424 Q760 352 1040 414 Q1320 360 1600 424 V580 H0Z',col('#79ad95'),6);
  P((live?'M-900 580 Q-300 470 0 512':'M0 512')+' Q300 444 620 494 Q980 434 1300 490 Q1460 466 1600 494 V580 H0Z',col('#4f8f78'),6);
  for(let i=live?-5:0;i<16;i++){let x=40+i*104+30*hash(i),p=i%2?cool:greens;if(x>200&&x<420)continue;roundTree(x,540-10*hash(i*3),.8+.5*hash(i*5),p)}
  if(live)cabin(312,474);else miniHouse(312,474);
  R(live?-100:0,560,live?1700:1600,22,col('#e9d29b'),0,3)};
 if(live)layer('shore',-900,330,2500,256,()=>{g.translate(900,-330);shore()},1.4);else shore();
 R(live?-140:0,578,live?1740:1600,live?500:322,grad(578,322,col('#5ab7c6'),col('#2f88a0'),col('#226b84')));
 for(let j=0;j<8;j++){let y=606+j*40+j*j*2.4,w=90+j*22;
  for(let i=0;i<7;i++){let x=((i*263+j*97+time*(14+j*4))%1900)-150;R(x,y,w*(.7+.6*hash(i+j*7)),7+j*.9,col('#9fdbe0'),5,0)}}
 lilyPad(240,780,1.1);lilyPad(380,830,.8);lilyPad(1420,820,1)
}
function fishJump(time,jumpAt,from,to){ // the same arc in the dream and in life
 let a=(time-jumpAt)/.92;
 splash(from,690,time-jumpAt,1);splash(to,700,time-jumpAt-.92,1.1);
 if(a>0&&a<1)at(mix(from,to,a),690-205*sin(PI*a),()=>fishShape('#ff8a2a','#e05a26'),-1.1+2.2*a,1.05,1.05)
}
function boat(time,live,bx,aboard=true){
 let by=720+7*sin(time*2.1),rock=.035*sin(time*1.6);
 at(bx,by,()=>{
  if(live&&aboard){
  const bite=ease(28.16,28.46)*(1-ease(28.46,28.66));
  const lift=ease(28.46,29.11);
  const swing=sin((t-29.11)*9)*Math.exp(-3*Math.max(0,t-29.11))*ease(28.93,29.12);
  const hx=-4-12*lift,hy=-111-60*lift+7*bite;
  const lean=.02-.074*lift;
  // Rotate the grip points into Dad's local space so the rod tracks his hands.
  const grip=(dx,dy)=>{
   const x=2*(hx+60+dx),y=2*(hy-104+dy);
   return [x*cos(lean)+y*sin(lean),-x*sin(lean)+y*cos(lean)]
  };
  dadSeated(-60,104,.5,{hands:[grip(-9,10),grip(10,-10)],mood:1,lean});
  let tipX=346-156*lift+16*bite,tipY=-372-139*lift+58*bite;
  let hookX=430-215*lift+26*swing,hookY=58+4*sin(time*2)+15*bite-276*lift;
  if(t<18.75){ // coming in of the reeds he swings the rod over his head and casts
   const c=ease(17.78,18.42),a=mix(-2.62,-.641,c),len=mix(235,437,ease(17.8,18.2)),fly=ease(18.12,18.62);
   tipX=hx+len*cos(a);tipY=hy+len*sin(a);
   hookX=mix(tipX-16*sin(PI*c),hookX,fly);hookY=mix(tipY+46,hookY,fly)-70*sin(PI*fly)
  }
  const rod=new Path2D();
  rod.moveTo(hx-24+11*lift,hy+29);rod.lineTo(hx,hy);
  rod.quadraticCurveTo(mix(hx,tipX,.58)+22*lift,mix(hy,tipY,.5)-78*lift-46*bite,tipX,tipY);
  g.lineWidth=6;g.lineCap='round';g.strokeStyle=col('#6b4a2e');cast(3);g.stroke(rod);cast(0);
  E(hx-4,hy+18,12,12,col('#9aa7a5'),2);
  g.beginPath();g.moveTo(tipX,tipY);g.quadraticCurveTo(mix(tipX,hookX,.74),mix(tipY,hookY,.45),hookX,hookY);g.strokeStyle=col('#fffbe8');g.lineWidth=3;g.stroke();
  const floatY=hookY-52*lift;
  E(hookX, floatY,12,12,col('#ea4320'),3);R(hookX-12,floatY,24,8,col(ivory),3,1);
   splash(410,59,t-28.51,.74);splash(430,62,t-18.6,.5);
   if(lift>0){
    g.save();g.beginPath();g.rect(0,-600,550,659);g.clip();
    at(hookX,hookY,()=>{g.translate(-60,0);fishShape('#ff8a2a','#d94a24')},-PI/2+.17*sin(24*t)+.16*swing,1.04);
    g.restore()
   }
  }else if(!live){
  dadSeated(-60,104,.5,{hands:[[96,-418],[128,-440]],mood:1,lean:.02,carry:()=>{}});
  let hx=-60+.5*112,hy=104-.5*430;
  L(hx-24,hy+34,330,-360,col('#6b4a2e'),6,3);L(330,-360,346,-372,col('#6b4a2e'),3);
  E(hx-4,hy+18,12,12,col('#9aa7a5'),2);
  g.beginPath();g.moveTo(346,-372);g.quadraticCurveTo(410,-200,430,62+4*sin(time*2));g.strokeStyle=col('#fffbe8');g.lineWidth=2;g.stroke();
  E(430,58+4*sin(time*2),12,12,col('#ea4320'),3);R(418,58+4*sin(time*2),24,8,col(ivory),3,1);
  }
  P('M-250 -40 L250 -40 Q236 40 150 60 L-160 60 Q-236 40 -250 -40Z',col('#c2643a'),9);
  P('M-252 -42 L252 -42 L246 -24 L-246 -24Z',col('#e8a05e'),3);
  for(let k=0;k<2;k++)L(-210+k*12,-6+k*30,210-k*16,-6+k*30,col('#8b4527'),3);
  R(-30,-40,60,10,col('#7a3d22'),3,2);
 },rock);
 R(bx-300,by+40,600,30,col('#2f88a0'),12,0);R(bx-260,by+42,520,7,col('#9fdbe0'),4,0)
}
function lake(time,jumpAt){lakeBack(time,false);fishJump(time,jumpAt,400,600);boat(time,false,1010);reeds(-40,900,1.1,false);reeds(1660,920,1.0,true)}
function realLake(){
 const bx=boatX(t)[0],speed=(boatX(t+.05)[0]-bx)/.05,time=t-17.2;
 fishJump(time,1.62,1190,1385);
 for(let k=0;k<5;k++){const ph=(t*1.3+k/5)%1,w=sat(speed/300)*(1-ph);if(w>.02)alpha(.75*w,()=>{for(const s of [-1,1]){g.beginPath();g.moveTo(bx-210-ph*260,770+s*6);g.lineTo(bx-330-ph*300,770+s*(14+44*ph));g.strokeStyle='#dff7fb';g.lineWidth=6;g.lineCap='round';g.stroke()}})}
 boat(time,true,bx,true);
 reeds(-40,900,1.1,false);reeds(1660,920,1.0,true)
}
function road(){
 const park=ease(18.94,20.14)*(1-ease(27.35,28.68));if(park<=0)return;
 const curb=900-210*park,slide=t<21?((cam.x-LAKE-927)*cam.z*1.35)%322:0;
 R(0,curb,1600,215,'#617276');R(0,curb,1600,45,'#e4d2aa',2,5);
 for(let j=-1;j<8;j++)R(322*j-46-slide,curb+169,176,8,'#efdfaa',2)
}
// ---------------------------------------------------------------- end card: the same truck, facing right, by the lake
function truckR(end){
 const arrive=sat((t-18.97)/(end-18.97)),depart=sat((t-26.94)/1.51);
 const v=-1610*(1-arrive)**2*(1+.77*arrive)+1610*depart**2*(1.68-.68*depart);
 if(Math.abs(v)>1600)return;
 const dy=210*(1-ease(18.94,20.14)*(1-ease(27.35,28.68)));
 E(800+v,801+dy,730,37,'#172a2b91',12);
 at(v,dy,()=>{
  const bounce=4*sin(arrive*18)*(1-arrive)-2*sin(depart*12)*depart;
  at(0,bounce,()=>{
   layer('truckR',0,0,1600,900,()=>{at(1600,0,chassis,0,-1,1);R(1087,397,370,160,ivory,20,1);at(-452,0,panelArt)},1.35);
   badgeLogo(1275,470,297,139);
   panelLine(D.phone,574,467,112,772,'night',true);
   panelLine(D.website,574,534,49,530,'plain',false);
  });
  for(let x of [348,1288])at(x,692,()=>layer("rolling", -132,-132,264,264,()=>at(132,132,()=>wheel(0)),1.6),v/122);
 });
 if(t>=end){
  let b=ease(end,24),a=ease(25.66,27.24);
  butterfly(1600-(1628-534*b-394*a),110-60*sin(b*PI)+19*sin(t*3)*(1-b)+18*b-224*a,.82)
 }
}

// ---------------------------------------------------------------- the whole place, back to front
function world(){
 const neat=view>3;
 if(above(620)){plane(skyBack);plane(clouds,.45)}
 if(sees(LAKE-900,9e9))plane(()=>at(LAKE,0,()=>lakeBack(t-17.2,true)));
 if(sees(-2400,420,.86,-10)&&above(640))plane(()=>region('neighbours',-2400,190,2800,520,1,neighbours),.86,-10);
 plane(()=>{
  if(view===6)at(LAKE,0,realLake);
  if(sees(-9e9,LAKE+200)&&below(560)){
   ground();
   g.save();g.clip(LAWN);
   for(let j=-2;j<1;j++)if(sees(j*1600,j*1600+1600))g.drawImage(bake('blades',1600,520,()=>{g.translate(0,-590);bladesOfLawn()}),j*1600,590,1600.5,520);
   if(neat&&sees(0,1600))g.drawImage(stripes(),0,0,1600,1070);
   g.restore();
  }
  if(sees(-200,1800))houseSet();
  if(sees(-2200,120))sideYard();
  if(view===0)dadMowing();
  if(neat&&sees(0,260))parkedMower();
  walk();
  if(view===1||view===2)crewMower();
  if(view===3||view===4)edgerAndBlower();
  if(view===5){butterfly(560+60*sin(t*2.6),640+30*sin(t*4.1),.73);dadReady()}
 });
 if(view===0)nearGrass()
}
// ---- changes of view ----
function show(v){view=v;cam=look(t,v);world()}
// The white fence slides past close to the lens. The next view follows behind it.
function picketCard(){
 for(const y of [250,640])R(-10,y,1660,86,'#cca679',4,9);
 for(let i=0;i<7;i++)at(118+i*234,-26+34*hash(i*3+1),()=>{
  P('M-106 118L0 0L106 118V1040H-106Z','#0b313533',12);P('M-104 118L0 2L104 118V1040H-104Z','#f9e7bf',7);P('M0 2L104 118V1040H78V128Z','#e6c695',0);P('M-84 124L0 32L10 43L-66 130V1040H-84Z','#fffaf066',0);
  for(const y of [276,302,666,692]){E(-34+68*(y%4<2),y+18,8,8,'#a5794c',2)}
  for(let j=0;j<5;j++)L(-60+j*28+rnd()*10,180+rnd()*200,-62+j*28+rnd()*12,560+rnd()*340,'#c9a36c44',3)});
}
function fenceWipe(){
 const k=sat((t-FENCE[0])/(FENCE[1]-FENCE[0])),x=mix(1640,-1700,k*(.86+.14*k));
 show(4);g.save();g.beginPath();g.rect(x+819,-10,3000,920);g.clip();show(5);g.restore();
 g.drawImage(bake('pickets',1660,960,()=>{g.translate(0,20);picketCard()},1.2),x,-30,1660,960)
}
// The daydream comes back, and this time it opens on the real lake.
function cloudWipe(){
 show(5);const p=sat((t-CLOUD[0])/(CLOUD[1]-CLOUD[0])),hx=800+(dadGo(t)[0]+6-cam.x)*cam.z,hy=450+(930-375-cam.y)*cam.z;
 for(const [i,[dx,dy,r]] of [[-30,-34,13],[-62,-78,20],[-108,-132,29]].entries()){const q=sat((p-.0-i*.07)/.12);if(q>0)E(hx+dx,hy+dy,r*q*(1+.15*sin(PI*q)),r*.86*q,'#fff6dc',5)}
 const e=sat((p-.2)/.8),k=.25*sat(e/.12)+.75*sat(e/.3)*(1-sat(e*4-1))*0+9.2*e**2.5,X=mix(hx-250,800,ease(.25,1,e)),Y=mix(hy-250,450,ease(.25,1,e));
 if(e<=0)return;const s=Math.min(1,e/.18)*(1+.10*sin(PI*sat(e/.18)))+k;
 g.save();at(X,Y,()=>fill(cloudPath(BUB.rx,BUB.ry),'#fff6dc',10/Math.max(1,s*.5)),.02*sin(t*3),s);
 g.translate(X,Y);g.scale(s,s);g.clip(cloudPath(BUB.rx*.9,BUB.ry*.86,11,.22));const w=Math.min(1,s*.25)/s;g.scale(w,w);g.translate(-800,-450);show(6);g.restore()
}
