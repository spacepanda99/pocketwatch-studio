// Everything stands in one place, left to right: the back of the red-door house, the yard with its fence and hedge,
// the end of the lawn (LAWN1), and the street where the truck is parked (STREET).
// The camera holds still in each view while the work crosses the picture. It moves once, back from the invitation.
const LAWN0=-60,LAWN1=1950,STREET=1830,TX=1200,POST=[1400,704,330],POLES=[1800,2385,2945,3480],MULCH=640,LANE=812;
const EAVE1=[300,200],EAVE2=[950,200];
const MK=.52,WK=1.4;                               // mower scale in the yard, and the crew's scale against the mower
// Keys are [time, value...]; the curve between them is smooth in position and in speed.
function track(keys){
 const n=keys[0].length-1,S=keys.map((_,i)=>Array.from({length:n},(_,c)=>{
  if(!i||i===keys.length-1)return 0;
  const h0=keys[i][0]-keys[i-1][0],h1=keys[i+1][0]-keys[i][0],d0=(keys[i][c+1]-keys[i-1][c+1])/h0,d1=(keys[i+1][c+1]-keys[i][c+1])/h1;
  if(d0*d1<=0)return 0;const a=2*h1+h0,b=h1+2*h0;return (a+b)/(a/d0+b/d1)}));
 return time=>{let i=0;while(i<keys.length-2&&time>keys[i+1][0])i++;
  const h=keys[i+1][0]-keys[i][0],u=sat((time-keys[i][0])/h),u2=u*u,u3=u2*u;
  return S[i].map((_,c)=>(2*u3-3*u2+1)*keys[i][c+1]+(u3-2*u2+u)*h*S[i][c]+(3*u2-2*u3)*keys[i+1][c+1]+(u3-u2)*h*S[i+1][c])}
}
const path=track([[0,291,715,1/3.2],[2.75,296,720,1/3.3],[3.45,540,600,.55],[4.3,800,462,1],[30,800,462,1]]); // time, x, y, 1/zoom
const VIEWS=[null,[716,566,1.75],[1395,424,2.13],[905,567,2.4],[880,468,1.02],[1122,562,1.32],[STREET+800,450,1]]; // held framings: x, y, zoom
const CUTS_AT=[5.6,10.5,12.38,14.83],BULB=[17.1,17.9],CLOTH=[19.35,20.45];
let view=0;
const look=(time,v=view)=>{if(!v){const [x,y,w]=path(time);return {x,y,z:1/w,roll:0}}const [x,y,z]=VIEWS[v];return {x,y,z,roll:0}};
let cam=look(0);
const mowerX=track([[4.9,-560],[5.6,-150],[6.8,185],[7.8,330],[9.9,600],[10.6,690]]);
const leaving=track([[14.8,1235],[15.5,1295],[16,1440],[16.5,1700],[17,1980]]);
const dadX=track([[14.4,515],[15.25,652],[15.5,664],[16.65,1340],[16.75,1352],[17.12,1352],[17.2,1346],[17.95,652]]);
// Paper stands at different distances: far<1 slides past slower than the camera, far>1 faster.
function plane(fn,far=1,from=800){g.save();g.translate(800,450);g.rotate(cam.roll);g.scale(cam.z,cam.z);g.translate(-(from+(cam.x-from)*far),-cam.y);fn();g.restore()}
const sees=(a,b,far=1,from=800)=>{const c=from+(cam.x-from)*far,w=835/cam.z;return c+w>a&&c-w<b};
const below=y=>cam.y+475/cam.z>y,above=y=>cam.y-475/cam.z<y; // is anything under / over this height in view
function region(key,x,y,w,h,s,fn){g.drawImage(bake(key,w,h,()=>{g.translate(-x,-y);fn()},s),x,y,w,h)}

// ------------------------------------------------------------ sky, trees and neighbours behind the fence
const CLOUDS=[[1260,85,.8],[1490,200,1],[760,40,.5],[1900,120,.7],[2320,190,.9],[2700,90,.6]];
function skyBack(){const w=1000/cam.z;R(cam.x-w,cam.y-700/cam.z,2*w,1400/cam.z,grad(0,560,'#62bbce','#b8e3da','#ffebbd'))}
function clouds(){const c=bake('cloud',380,150,()=>at(170,125,()=>P('M-151 0 Q-140 -40 -86 -39 C-72 -106 36 -117 61 -53 Q109 -64 126 -23 Q158 -24 181 0Z',ivory,6)),1.5);
 for(const [x,y,s] of CLOUDS){const X=x+6*sin(Math.min(t,PARKED)*.3+x);g.drawImage(c,X-170*s,y-125*s,380*s,150*s)}}
function neighbours(){
 for(const [x,c,r] of [[2090,'#dfa776','#478080'],[2790,'#d9c08a','#8a5a48']])at(x,150,()=>{R(-170,110,340,300,c,0,5);P('M-215 122L0 0L215 122Z',r,6);for(let i of [-1,1])R(82*i-30,136,60,96,'#f9dfaf',0,3)});
 for(let i=0;i<13;i++){const x=1010+i*205;bush(17+i%4,x,330+18*hash(i),300,(i===5||i===8?170:230)+60*hash(i*3),i%2?cool:greens)}
}
// ------------------------------------------------------------ the lawn, before and after
const lawnSheet=()=>R(LAWN0,575,LAWN1-LAWN0,360,grad(575,330,'#5f8a47','#93b64c','#bcc965'));
function patches(){lawnSheet();
 for(let i=0;i<54;i++){let x=LAWN0+hash(i*3.1)*(LAWN1-LAWN0),y=600+hash(i*5.3)*320,w=50+90*hash(i*2.7),k=(y-580)/320;
  E(x,y,w*(.6+k),w*.22*(.6+k),one(['#b9b862','#a9a35b','#c4bf72','#557f3d']),1)}}
let SHAG;
function shagLists(){ // one set of blades, sorted once, dealt into the part behind the mower's lane and the part in front
 if(SHAG)return SHAG;let all=[];const w=LAWN1-LAWN0;
 for(let i=0;i<6600;i++)all.push([LAWN0+hash(i*1.7)*w,592+hash(i*4.1)*340,i,0]);
 for(let i=0;i<60;i++)all.push([LAWN0+hash(i*9.7)*w,610+hash(i*6.1)*300,i,1]);
 all.sort((a,b)=>a[1]-b[1]);return SHAG=[all.filter(p=>p[1]<LANE),all.filter(p=>p[1]>=LANE)]
}
function shag(which){
 for(let [x,y,i,flower] of shagLists()[which]){let k=(y-580)/320;
  if(flower){let r=7+9*k;L(x,y,x+3,y-18*k-14,'#6c8f3a',2+k,1);
   if(i%3)daisy(x+3,y-18*k-14,r,'#ffbc21',i);else{E(x+3,y-18*k-14,r*1.1,r*1.1,'#fbf7ea',2);E(x+3,y-18*k-14,r*.35,r*.35,'#cdbf98')}continue}
  let tuft=hash(Math.floor(x/70)*13+Math.floor(y/40)*7)>.62,h=(tuft?34+36*hash(i):8+10*hash(i))*(.55+.8*k);
  blade(x,y,h,2.4+3.6*k,(hash(i*5)-.5)*h*.6,tallPal[Math.floor(hash(i*17)*6)],.8+1.2*k)}
}
function neat(){lawnSheet();
 for(let i=-6;i<18;i++){let x=i*150;g.fillStyle=i%2?'#d6e68a5c':'#3f733440';g.beginPath();g.moveTo(x+300,575);g.lineTo(x+450,575);g.lineTo(x+150,935);g.lineTo(x,935);g.closePath();g.fill()}
 for(let i=0;i<3000;i++){let x=LAWN0+hash(i)*(LAWN1-LAWN0),y=592+hash(i+9)*340,h=(4+5*hash(i+3))*(.6+(y-580)/320);L(x,y,x+1,y-h,one(['#b9d06099','#5f914299','#8db04d99']),1.6)}
}
// The edge between cut and uncut grass is ragged and stays put; the mower eats it piece by piece.
function cutEdge(front){let p=new Path2D();p.moveTo(LAWN1+20,480);
 let rows=[];for(let y=560;y<LANE+6;y+=14){let lean=(LANE-y)*.22;rows.push([Math.ceil((front-lean+34*hash(y*3.7))/9)*9,y])}
 p.lineTo(rows[0][0],480);for(let [x,y] of rows){p.lineTo(x,y);p.lineTo(x+7,y+7)}p.lineTo(LAWN1+20,LANE+20);p.closePath();return p}
const cutLine=()=>mowerX(t)[0]+MK*1098;
function lawnBack(){
 const w=LAWN1-LAWN0,done=t>10.6,front=cutLine();
 if(done)return region('neat',LAWN0,575,w,360,1.6,neat);
 region('patches',LAWN0,575,w,360,1.25,patches);
 if(front>LAWN0-40){g.save();let p=new Path2D(),e=cutEdge(front);p.rect(LAWN0-200,480,LAWN1+400,LANE-480);p.addPath(e);g.clip(p,'evenodd');g.beginPath();g.rect(LAWN0-200,480,LAWN1-LAWN0+200,LANE-480);g.clip();region('neat',LAWN0,575,w,360,1.6,neat);g.restore();
  g.save();g.clip(e)}
 else g.save();
 region('shagBack',LAWN0,515,w,300,1.7,()=>shag(0));g.restore()
}
function lawnFront(){if(t<10.6&&below(745))region('shagFront',LAWN0,735,LAWN1-LAWN0,200,1.7,()=>shag(1))}
// ------------------------------------------------------------ the house, its beds, and the bed under the hedge
function mulch(){
 P('M1052 598 H'+(LAWN1-40)+' L'+(LAWN1-30)+' '+(MULCH-6)+' Q1500 '+(MULCH+6)+' 1046 '+(MULCH-6)+'Z','#5e3824',5);
 for(let i=0;i<620;i++){let x=1058+hash(i*2.3)*850,y=604+hash(i*3.9)*28;R(x,y,5+8*hash(i),4,one(['#7a4527','#4a2a1b','#8f5631']),2,1)}
 R(1044,MULCH-10,LAWN1-1076,11,'#d9c8a0',5,3);
 seed=77;for(let x=1716;x<LAWN1-50;x+=27)plant(x+rnd()*8,626+rnd()*8,11+rnd()*6,one(petals))
}
const bedOnly=(i,fn)=>()=>{const all=beds.splice(0,beds.length);beds.push(all[i]);fn();beds.length=0;beds.push(...all)};
const PULL=[3,2,1,0];           // the four weeds by the window, nearest the hedge first
const weedX=k=>822+58*k+18*hash(k+792),weedAt=k=>[weedX(k),604+8*hash(k*3),.62+.25*hash(k*5)];
function weedSprite(k,s=1){layer('weed'+k,-75,-125,150,140,()=>{g.translate(75,125);weedClump(0,0,.62+.25*hash(k*5),k+20)},3.2)}
function houseSet(){
 if(sees(-110,1150)){
  region('house',-110,-50,1260,650,1.6,houseBack);
  const dusk=ease(16.35,17.7);if(dusk>0)alpha(dusk,()=>region('houseDusk',-110,-50,1260,650,1.6,()=>{DUSK=1;houseBack();DUSK=0}));
  if(cam.z>1.3)region('wallNear',610,380,500,222,3,houseBack);
 }
}
function bedsNow(){
 if(sees(-100,420)){region('bed0',-90,400,500,260,1.6,bedOnly(0,bedPlants));if(t<11)region('bedW0',-90,470,500,160,1.6,bedOnly(0,bedWeeds))}
 if(sees(760,1080)){region('bed1',760,390,330,260,3,bedOnly(1,bedPlants));
  let gone=t<WT0?0:Math.min(4,Math.floor((t-WT0)/WDUR)+(((t-WT0)%WDUR)/WDUR>.25?1:0));
  for(let k=0;k<4;k++){const [x,y]=weedAt(k);if(PULL.indexOf(k)<gone)E(x,y+1,12,3.6,'#2e1a12',1);else at(x,y,()=>weedSprite(k))}}
}
// ------------------------------------------------------------ the string lights: up, down, and up again
const DOWN=[676,652];
function ringAt(time){
 if(time<4.46)return [1400,338];
 if(time<15.38){const f=ease(4.46,5.2,time),p=sat((time-4.46)/.5),land=sat((time-5.02)/.3);
  return [mix(1400,DOWN[0],f),Math.min(652,mix(338,652,p*p))-14*Math.abs(sin(PI*land))*(1-land)]}
 const x=dadX(time)[0],take=ease(15.38,15.62,time),hook=ease(16.72,17.05,time);
 const hx=x+40,hy=dadY(x)-168;
 return [mix(mix(DOWN[0],hx,take),1400,hook),mix(mix(DOWN[1],hy,take),338,hook)]
}
const dadY=x=>mix(600,704,sat((x-515)/835)**.8);
function strands(){
 const r=ringAt(t),lit=sat((t-17.22)/.6),taut=ease(17.05,17.6),sway=t>4.46&&t<6||t>15.4&&t<17.6?1:.2;let glows=[];
 for(let [a,len,n,off] of [[EAVE1,1162,17,0],[EAVE2,539,7,9]]){
  const d=Math.hypot(r[0]-a[0],r[1]-a[1]),sag=sqrt(Math.max(400,(len-d)*d*.375))*(1-.5*taut);
  glows.push(...hang(a,r,sag,n,i=>ease(.06*(i+off),.06*(i+off)+.18,lit*1.6),sway,1,r[0]<1390?654:9e9))}
 // the last string never came down: it runs from the post up to the tall pole by the street, and on over the truck
 glows.push(...hang([1400,338],[POLES[0],34],38,8,i=>ease(.96+.05*i,1.14+.05*i,lit*1.6),.2,1,9e9));
 at(r[0],r[1],()=>{g.beginPath();g.arc(0,0,9,0,TAU);g.strokeStyle='#6f6a62';g.lineWidth=4;cast(2);g.stroke();cast(0)});
 return glows
}
// The cord of wf-set.js, but where it would sink below the ground it lies on it.
function hang(a,b,sag,n,lit,sway,scale,floor){
 if(floor>5000)return strand(a,b,sag,n,lit,sway,scale);
 CORD_FLOOR=floor;const out=strand(a,b,sag,n,lit,sway,scale);CORD_FLOOR=9e9;return out
}
function garland(){let gl=[],lit=sat((t-17.22)/.6);
 for(let [a,b,s,n] of [[[POLES[0],34],[POLES[1],42],70,9],[[POLES[1],42],[POLES[2],32],78,9],[[POLES[2],32],[POLES[3],46],66,9]])gl.push(...strand(a,b,s,n,()=>lit,.3,.9));return gl}
// ------------------------------------------------------------ the crew
function bigMower(spin){
 // commercial walk-behind: two bars, a deck, a big rear wheel
 L(812,772,700,566,'#2b3b40',16,5);L(842,770,736,560,'#2b3b40',14,4);R(676,548,88,24,ink,10,4);L(700,600,740,596,'#8c9b98',6,2);
 R(868,664,150,100,'#2c3c42',18,7);R(880,646,126,28,'#45575c',12,3);R(892,684,70,12,'#6d8083',4,1);E(1000,700,10,10,honey,2);
 P('M780 760 Q790 730 860 728 L1080 730 Q1124 736 1126 790 L1126 846 L780 846Z','#1f6a5a',10);
 P('M786 758 Q796 740 860 740 L1078 742 Q1110 748 1114 770Z','#3c9a7f',1);R(788,812,336,14,honey,4,3);
 R(1088,780,40,30,'#173f3a',6,3);
 for(let [wx,wy,r] of [[830,850,52],[1092,866,30]])at(wx,wy,()=>{E(0,0,r,r,'#1c2f36',6);E(0,0,r*.62,r*.62,'#acbbaa',2);E(0,0,r*.26,r*.26,honey,1);L(cos(spin)*-r*.5,sin(spin)*-r*.5,cos(spin)*r*.5,sin(spin)*r*.5,ink,4)})
}
// Knees, boots and shoulders are solved for every step; the hands stay locked to the tool.
const crewTop=(man,blink)=>layer('crew'+man+blink,-270,-200,470,590,()=>at(270,200,()=>worker(man,blink,true)),1.5);
function landscaper(man,x,ground,dist,grips,tool){
 const phase=dist/355,step=phase%1,hip=ground-262+5*cos(phase*TAU*2);
 const lean=man?.14:.08;
 E(x,ground-1,154,16,'#21382949',5);
 for(let i=0;i<2;i++){
  const p=(step+.5*i)%1, swing=sat(2*p-1),lift=sin(PI*swing);
  const root=x+(i?-27:23),ax=root+355*(.25-p+ease(0,1,swing)),ay=ground-30-51*lift;
  const dx=ax-root,dy=ay-hip,len=Math.hypot(dx,dy);
  const bend=sqrt(Math.max(0,127**2-len**2/4));
  const kneeX=root+dx/2+bend*dy/len,kneeY=hip+dy/2-bend*dx/len;
  const denim=i?'#265666':'#133f4b';
  cuff(root,hip,kneeX,kneeY,denim,62,5);
  cuff(kneeX,kneeY,ax,ay,denim,55,5);
  at(ax,ay,()=>{
   P('M-31 -17H22L33 0Q73 1 71 25H-32Z',i?'#874528':'#502d21',4);
   R(-34,21,108,10,'#332825',4,2);R(-34,-23,66,13,'#47778a',3,3);
   for(let j=0;j<3;j++)L(13+6*j,-6+j*6,26+6*j,-10+j*6,'#fcc56f',3)
  },.25*sin(swing*TAU))
 }
 // The shoulders follow the lean. The hands stay locked to the tool.
 const topX=x+sin(lean)*208,topY=hip-cos(lean)*208;
 const reach=(i)=>{
  const [tx,ty]=grips[i];
  const sx=topX+(i?-43:25),sy=topY+(i?76:63);
  at(sx,sy,()=>arm(0,0,(tx-sx)/.65,(ty-sy)/.65,man,!!i),0,.65)
 };
 reach(0);
 at(topX,topY,()=>crewTop(man,Math.abs(t-(man?7.6:11.2))<.06),lean,.63);
 tool();
 for(const [gx,gy] of grips)glove(gx,gy,.27,.63);
 reach(1)
}
function clippings(){
 const tq=quant(t);if(t>10.6)return;
 for(let i=0;i<26;i++){let a=(tq*1.8+hash(i))%1,x=790-a*260-hash(i*3)*40,y=812-sin(PI*a)*120*hash(i*5)-a*20;alpha(1-a,()=>leaf(x,y,18,8,a*9+i,greens[2+i%4],1))}
}
function mowing(){
 if(t<4.9||view===2||t>10.6&&t<14.8||t>17)return;const X=t<10.6?mowerX(t)[0]:leaving(t)[0]; // later he follows her off the finished lawnif(!sees(X-60,X+620))return;
 at(X,800-902*MK,()=>{
  E(900,900,290,24,'#29482655',5);clippings();
  at(0,0,()=>landscaper(true,371,902/WK,X/MK/WK,[[700/WK,566/WK],[742/WK,556/WK]],()=>at(0,0,()=>bigMower(X/MK/52),0,1/WK)),0,WK);
 },0,MK)
}
// The gardener. She trims standing, kneels at the bed to pull the weeds by hand, then carries the bucket off.
const GK=MK*WK,H=.35/GK,WT0=12.92,WDUR=.45,DOWNAT=[12.45,12.87],UP=[14.72,15.1],TURN=[15.08,15.3];
const spotFor=i=>weedX(PULL[i])+165;
const weedStep=()=>{const i=Math.max(0,Math.min(3,Math.floor((t-WT0)/WDUR)));return [i,(t-WT0-i*WDUR)/WDUR]};
function gardenerX(time){
 const stand=trimX(Math.min(time,DOWNAT[0]))+241;if(time<=DOWNAT[0])return stand;
 let x=mix(stand,spotFor(0),ease(...DOWNAT,time));
 for(let i=0;i<3;i++)x+=(spotFor(i+1)-spotFor(i))*ease(WT0+(i+.70)*WDUR,WT0+(i+1.04)*WDUR,time);
 const s=Math.max(0,time-15.16);return x+(s<.4?600*s*s/.8*.8:96+480*(s-.4))
}
function shoeAt(x,y,a,c){at(x,y,()=>{P('M-31 -17H22L33 0Q73 1 71 25H-32Z',c,4);R(-34,21,108,10,'#332825',4,2);R(-34,-23,66,13,'#47778a',3,3);for(let j=0;j<3;j++)L(13+6*j,-6+j*6,26+6*j,-10+j*6,'#fcc56f',3)},a)}
// q runs from standing (0) to kneeling on one knee (1); forward is +x, the ground is y=0
function gardenerPose(q,dist,rear,front,mid,over){
 const foot=p=>{p=((p%2)+2)%2;return p<1?[60-120*p,0]:[-60+120*ease(0,1,p-1),22*sin(PI*(p-1))]};
 const a=foot(dist/120),b=foot(dist/120+1),bob=3*cos(dist/60*PI)*(1-q);
 const hip=[mix(0,-34,q),mix(-262,-132,q)+bob],lean=mix(.08,.44,q);
 E(mix(5,-10,q),-1,mix(120,150,q),15,'#21382949',5);
 const top=[hip[0]+sin(lean)*208,hip[1]-cos(lean)*208];
 const reach=(i,[x,y])=>{const sx=top[0]+(i?-43:25)*cos(lean)-(i?76:63)*sin(lean),sy=top[1]+(i?76:63)*cos(lean)+(i?-43:25)*sin(lean);at(sx,sy,()=>arm(0,0,(x-sx)/.65,(y-sy)/.65,false,!!i),0,.65)};
 reach(0,rear);
 for(const [knee,ankle,turn,c1,c2] of [
  [[mix(30+b[0]*.5,76,q),mix(-146-b[1]*.6,-140,q)],[mix(26+b[0],70,q),-30-b[1]*(1-q)],0,'#265666','#874528'],
  [[mix(2+a[0]*.5,14,q),mix(-146-a[1]*.6,-24,q)],[mix(-14+a[0],-112,q),mix(-30-a[1],-34,q)],1.15*q,'#133f4b','#502d21']]){
  cuff(hip[0],hip[1],...knee,c1,62,5);cuff(...knee,...ankle,c1,55,5);shoeAt(...ankle,turn,c2)}
 at(...top,()=>crewTop(false,Math.abs(t-11.2)<.06||Math.abs(t-13.9)<.06),lean,.63);
 mid();glove(rear[0],rear[1],.27,.63);if(over)over();reach(1,front)
}
const SHELF=[78,-104]; // her hand on the bucket's handle when the bucket stands on the ground
const pail=(x,y,n,a=0,sh=0)=>at(x,y+88,()=>{if(sh)at(20,-150,()=>shears(0,0,.09),PI/2-.12,.63/H*sh);layer('pail'+n,-115,-215,230,275,()=>at(115,215,()=>bucket(n)),1.25)},a,H);
function weedInHand(k,x,y,a){at(x,y+22/GK*.7,()=>{for(let r=0;r<6;r++){g.beginPath();g.moveTo(-5+r*2,0);g.quadraticCurveTo(-10+r*4,14,-4+r*3+sin(t*9+r)*2,28+5*hash(r));g.strokeStyle='#d8c39a';g.lineWidth=1.3;g.stroke()}E(0,0,12,5,'#4a2a1b',1);weedSprite(k)},a,-1/GK,1/GK)}
function gardener(){
 if(t<8||t>17)return;const x=gardenerX(t);if(!sees(x-330,x+170))return;
 const q=ease(...DOWNAT)*(1-ease(...UP)),gy=mix(692,688,ease(...DOWNAT))+34*ease(15.0,15.8);
 const lx=wx=>(x-wx)/GK,ly=wy=>(wy-gy)/GK;
 // the bucket waits by the bed until she kneels down next to it
 const wait=t<DOWNAT[1],bx=lx(spotFor(0)-SHELF[0]*GK);
 if(t<15.19){
  const dt=((t-TRIM0)%SNIP+SNIP)%SNIP,a=.08+.36*sat(1-ease(.0,.08,SNIP-dt)+ease(.02,.12,dt))*(1-ease(DOWNAT[0],DOWNAT[0]+.1)),py=ly(HB+CUT*HH/290+2);
  const grip=s=>[240-95*cos(a),py+s*95*sin(a)],down=ease(...DOWNAT),[i,p]=weedStep(),[wx,wy]=weedAt(PULL[i]),W=[lx(wx),ly(wy-22)],hover=[W[0]-22,W[1]-120],over=[SHELF[0]+6,SHELF[1]-66];
  const rise=ease(...UP),hang=[mix(SHELF[0],70,rise),mix(SHELF[1],-205,rise)];
  let rear=hang,front,carried=null,n=0;
  if(t<WT0){front=[mix(grip(1)[0],hover[0],down),mix(grip(1)[1],hover[1],down)];rear=[mix(grip(-1)[0],SHELF[0],down),mix(grip(-1)[1],SHELF[1],down)]}
  else{n=i+(p>.80?1:0);
   if(p<.24)front=[mix(hover[0],W[0],ease(0,.24,p)),mix(hover[1],W[1],ease(0,.24,p))];
   else if(p<.46){front=[W[0],mix(W[1],W[1]-130,ease(.24,.46,p))];carried=[...front,.1*sin(t*7)]}
   else if(p<.68){const k=ease(.46,.68,p);front=[mix(W[0],over[0],k),mix(W[1]-130,over[1],k)-34*sin(PI*k)];carried=[...front,.3*k]}
   else{const k=ease(.70,1,p),nx=i<3?weedAt(PULL[i+1]):null,h=nx?[lx(nx[0])-22,ly(nx[1]-22)-120]:[mix(60,34,rise),mix(-190,-205,rise)];front=[mix(over[0],h[0],k),mix(over[1],h[1],k)-20*sin(PI*k)];
    if(p<.84){const f=(p-.68)/.16;carried=[over[0],over[1]+f*f*62,.3+f*.5]}}}
  const hop=t>WT0&&i<3?-16*sin(PI*sat((p-.70)/.34)):0;if(t>=WT0)rear=[rear[0],rear[1]+hop];
  const flip=t<TURN[0]?-1:-Math.max(.14,cos(PI/2*ease(TURN[0],15.19)));
  at(x,gy,()=>{
   if(wait&&t>9.5)pail(bx,SHELF[1],0);
   gardenerPose(q,-x/GK,rear,front,()=>{
    if(down<1){const s=[240,py],to=[SHELF[0]+8,SHELF[1]-40],k=down;at(mix(s[0],to[0],k),mix(s[1],to[1],k)+30*sin(PI*k),()=>shears(0,0,a),(PI/2-.12)*k,.63)}
    if(carried&&p>=.68)weedInHand(PULL[i],...carried);
    if(!wait)pail(rear[0],rear[1],n,.03*sin(t*8)*rise,1)
   },()=>{if(carried&&p<.68)weedInHand(PULL[i],...carried)})
  },0,flip*GK,GK)
 }else{
  const flip=Math.max(.14,sin(PI/2*ease(15.19,TURN[1]))),hand=[70,-205+5*sin(x/GK/355*TAU*2)];
  at(x,gy,()=>landscaper(false,0,0,(x-900)/GK,[hand,[34,-205]],()=>pail(...hand,4,.05*sin(t*8),1)),0,flip*GK,GK)
 }
}
function bucket(n){
 g.beginPath();g.ellipse(0,-120,92,70,0,PI,TAU);g.strokeStyle='#203238';g.lineWidth=7;cast(3);g.stroke();cast(0);
 P('M-86 -110 L86 -110 L68 40 L-68 40Z','#2f7d6b',8);P('M-86 -110 L-40 -110 L-30 40 L-68 40Z','#ffffff18');R(-92,-120,184,18,'#25655a',6,4);R(-80,-60,160,10,'#25655a',3,2);
 for(let k=0;k<n;k++)at(-40+k*26,-104,()=>weedClump(0,0,.55,PULL[k]+20),(k-1.5)*.25)
}
// ------------------------------------------------------------ Dad
const DADS=.48;
function dadNow(){
 if(t<14.4)return;const [x]=dadX(t),y=dadY(x);if(!sees(x-90,x+110))return;
 const walk=x/DADS/320*PI*1.15,r=ringAt(t);
 if(t<17.12){const go=ease(14.4,14.6)*(1-ease(15.1,15.3))+ease(15.5,15.75)*(1-ease(16.55,16.75)),bend=ease(15.05,15.38)*(1-ease(15.42,15.66)),hold=ease(15.3,15.38);
  const free=[70,-340],on=[(r[0]-x)/DADS,(r[1]-y)/DADS+8];
  at(x,y,()=>dad(0,0,1,{walk,amp:.5*go,lift:1.3,mood:1,lean:.62*bend-.04*ease(16.75,17),hands:[[34,-360],t<15.05?free:unlean([mix(free[0],on[0],ease(15.05,15.38)),mix(free[1],on[1],ease(15.05,15.38))],.62*bend-.04*ease(16.75,17))]}),0,DADS)}
 else if(t<17.95){const turn=-cos(PI*ease(17.12,17.24));at(x,mix(704,650,ease(17.2,17.95)),()=>dad(0,0,1,{walk,amp:.5*ease(17.18,17.3),lift:1.3,mood:1,hands:[[30,-360],[70,-340]]}),0,turn<0?DADS*Math.max(.12,-turn):-DADS*Math.max(.12,turn),DADS)}
 else{const k=ease(17.95,18.1),flip=sin(PI*sat(((t-18.25)%1.3)/.4))*sat((t-18.2)*9);
  at(652,650,()=>dad(0,0,1,{walk:0,amp:0,mood:1,hands:[[mix(30,60,k),mix(-360,-330,k)],[mix(70,150,k),mix(-340,-372,k)-60*flip]],front:()=>alpha(k,()=>{L(150,-372-60*flip,232,-400-80*flip,'#8c9b98',6,2);R(220,-414-86*flip,46,10,'#c9d6cf',3,2)})}),0,DADS*(k<.5?-1:1)*Math.max(.15,Math.abs(cos(PI*k))),DADS)}
}
// hands are given in the body's own leaning frame; this puts a hand on a point that does not lean
const unlean=([x,y],a)=>{const c=cos(-a),s=sin(-a),v=y+318;return [x*c-v*s,x*s+v*c-318]};
function familyNow(){
 const pop=sat((t-17.16)/.95);if(view!==5||!pop||!sees(TX-440,TX+440))return;
 at(TX,661,()=>{alpha(pop,()=>E(0,135,425,61,'#20142c55',6));picnic.group(t+1.2,pop)})
}
// ------------------------------------------------------------ the street
function streetBack(){
 R(LAWN1-40,575,3700-LAWN1,120,grad(575,120,'#5f8a47','#93b64c'));
 for(let i=0;i<10;i++)bush([0,1,2,3,4,10,11,12,13,14][i],2060+i*168,684,232,150+16*hash(i*3),i%2?cool:greens);
 seed=505;for(let x=1980;x<3600;x+=31)plant(x+rnd()*12,696+rnd()*6,11+rnd()*7,one(petals));
}
function street(){
 P('M'+(LAWN1-24)+' 690 H3700 V960 H'+(LAWN1-150)+'Z','#e4d2aa',4);
 P('M'+(LAWN1+10)+' 738 H3700 V960 H'+(LAWN1-84)+'Z','#617276',2);
 for(let j=0;j<5;j++)R(2106+322*j,859,176,8,'#efdfaa',2);
}
function truckHere(){
 if(t<17||!sees(STREET+60,9e9))return;const end=D.graphics.find(e=>e.type==='end card').from;
 at(STREET,0,()=>{
  let v=-21*(1-ease(end,end+.62))+1730*sat((t-28.37)/1.64)**2;
  E(800+v,801,730,37,'#172a2b91',12);
  at(v,0,()=>{
   let bounce=2*sin((t-end)*4)+4*sin((t-end)*14)*(1-ease(end,end+.68));
   at(0,bounce,()=>{
    layer('truckR',0,0,1600,900,()=>{at(1600,0,chassis,0,-1,1);at(-452,0,panelArt)},1.35);
    badgeLogo(1275,470,297,139);
    panelLine(D.phone,574,467,112,772,'night',true);panelLine(D.website,574,534,49,530,'plain',false)
   });
   for(let x of [1288,348])at(x,692,()=>wheel(v/120))
  })
 })
}
// leaves close to the lens at the end of the lawn: the camera slips past them on its way to the street
function nearLeaves(){
 if(true)return;const x=800+(1820-cam.x)*cam.z*1.55,c=bake('nearLeaves',760,460,()=>{bush(2,230,455,430,330,cool);bush(12,520,458,430,280,greens)},1.25);
 if(x>-500&&x<2100)g.drawImage(c,x-380,520,760,460)
}
function nearGrass(){
 if(view!==1)return;const c=bake('nearGrass',1500,240,()=>{seed=808;for(let row=0;row<3;row++)for(let i=0;i<120;i++){const x=20+i*12.2+rnd()*10,e=sin(PI*sat(x/1500))**.6,h=(80+80*rnd())*(.35+.65*e);blade(x,240,h,6+4*rnd(),(rnd()-.5)*70,tallPal[Math.floor(rnd()*(3+row))],3)}},1.25);
 for(const X of [260,1240]){const x=800+(X-cam.x)*cam.z*1.5;if(x>-760&&x<2360)g.drawImage(c,x-750,770,1500,240)}
}
// ------------------------------------------------------------ the whole place, back to front
const PARKED=21.45; // from here the camera stands still in front of the truck, so what is behind it is kept as one picture
function world(){
 if(view<6){scene();return}
 const w=g.canvas.width,key='parked'+w;
 if(!tiles.has(key)){const now=t,was=g,o=document.createElement('canvas');o.width=w;o.height=w*9/16;g=o.getContext('2d');g.scale(w/1600,w/1600);t=PARKED;cam=look(t);BACK=true;scene();BACK=false;g=was;t=now;cam=look(t);tiles.set(key,o)}
 g.drawImage(tiles.get(key),0,0,1600,900);plane(street2)
}
let BACK=false;
function street2(){truckHere();shine(garland(),.9)}
function scene(){
 const dusk=ease(16.35,17.8),lit=sat((t-17.22)/.6);let gl=[];
 if(above(620)){plane(skyBack);plane(clouds,.45,1200);if(sees(1000,3700,.88,1350))plane(()=>region('neighbours',860,60,2740,370,1.25,neighbours),.88,1350)}
 plane(()=>{
  if(sees(1040,LAWN1)&&above(610))region('fenceA',1036,292,LAWN1-1036,314,2.2,()=>fence(1040,LAWN1+46,300,600));
  if(sees(LAWN1,3700))region('fenceB',LAWN1,292,1700,314,1.25,()=>fence(LAWN1+40-((LAWN1+40-1040)%46),3700,300,600));
  houseSet();
  if(below(570)&&sees(LAWN0,LAWN1)){lawnBack();region('patio',300,570,630,104,1.6,patio)}
  if(sees(1040,LAWN1))region('mulch',1040,570,LAWN1-1040,84,2,mulch);
  if(sees(LAWN1-60,3700)&&below(500))region('streetBack',LAWN1-60,500,1720,230,1.25,streetBack);
  if(sees(LAWN1-200,3700)&&below(680))region('street',LAWN1-160,680,1870,240,1.25,street);
  bedsNow();
  if(sees(970,1700))hedgeRow(t);
  lightPost(...POST);if(sees(1780,3500))for(let x of POLES)lightPost(x,x<LAWN1?648:700,20);
  gl=strands();
  if(sees(600,880))grill(735,650,ease(17.9,18.5));
  dadNow();gardener();familyNow();mowing();lawnFront();
  if(sees(80,530)&&below(660)){sideTable();if(t<3.6){invitation(t);popWord()}else region('card',180,670,240,160,2.4,()=>invitation(9))}
  if(dusk>0){const w=1000/cam.z,k=mix(.82,.72,sat((cam.x-1200)/1200));duskWash(dusk*k,cam.x-w,Math.min(0,cam.y-600/cam.z),2*w,Math.max(960,1300/cam.z));
   if(cam.x<2000)for(let [x,y,w] of [[187,368,234],[877,368,234],[515,345,106]])glowDot(x,y,w*.9,'#ffb85a',.35*dusk);
   if(cam.x<2400)glowDot(TX,606,516,'#ffb85a',.22*lit)}
  shine(gl.filter(q=>sees(q[0]-80,q[0]+80)),1);
  if(lit>0&&cam.x<2200)for(let i=0;i<14;i++){let a=t*.6+i*1.7,x=680+760*hash(i*3.3)+40*sin(a),y=520+200*hash(i*7.1)+30*cos(a*1.3);if(x>TX-385&&x<TX+370)continue;glowDot(x,y,16,'#fff2a0',lit*.5*(.5+.5*sin(t*4+i*2)))}
  if(BACK)return;truckHere();if(t>17&&sees(1780,3700))shine(garland(),.9)
 });
 if(!BACK){nearGrass();nearLeaves()}
}
function sideTable(){R(96,812,420,22,'#b47a45',6,6);R(100,812,412,6,'#d39a5e',3,1);for(let x of [150,462])R(x-9,832,18,80,'#8a5b34',3,5)}

// ------------------------------------------------------------ changes of view
function show(v){view=v;cam=look(t,v);world()}
// The first bulb comes on. Its warm circle grows until the whole party stands in it.
function bulbWipe(){
 show(4);const p=sat((t-BULB[0])/(BULB[1]-BULB[0])),X0=800+(1400-cam.x)*cam.z,Y0=450+(352-cam.y)*cam.z;
 const warm=sat(p/.22),e=sat((p-.16)/.84),r=26+1500*e**2.1,X=mix(X0,800,ease(.2,1,e)),Y=mix(Y0,450,ease(.2,1,e));
 glowDot(X0,Y0,60+230*warm,'#ffcf6a',.85*warm);
 if(e>0){
  for(const [k,c,d] of [[1.20,'#f8a428',9],[1.11,'#ffd152',8],[1.035,'#fff4cf',7]]){const p=new Path2D(),n=26;for(let i=0;i<=n*2;i++){const a=i*PI/n+t*.5*(k>1.15?-1:1),q=r*k*(i%2?1:1.055);p[i?'lineTo':'moveTo'](X+q*cos(a),Y+q*sin(a))}p.closePath();fill(p,c,d)}
  g.save();g.beginPath();g.arc(X,Y,r,0,TAU);g.clip();show(5);g.restore()
 }else at(X0,Y0,()=>{E(0,0,17,20,'#fff4cf',3);E(-4,-5,5,6,'#fffdf0')},0,.6+.5*warm)
}
// The picnic cloth is thrown up over the table. The truck is there when it has passed.
function clothCard(){
 const W=1720,H=1240,c=['#fff8e6','#e8695a','#c9302b'];
 const edge=y=>{let p=`M0 ${y}`;for(let i=0;i<20;i++)p+=`Q${i*86+43} ${y+(y<100?-62:62)} ${i*86+86} ${y}`;return p};
 P(edge(70)+`V${H-70}`+edge(H-70).replace('M0 '+(H-70),'').split('Q').slice(1).reverse().map(q=>{const [cx,cy]=q.trim().split(' ');return `Q${cx} ${cy} ${cx-43} ${H-70}`}).join('')+'Z','#fff6df',16);
 g.save();g.beginPath();g.rect(0,84,W,H-168);g.clip();
 for(let y=0;y<13;y++)for(let x=0;x<20;x++){const k=(x%2)+(y%2);if(k)R(x*86,84+y*86,86.5,86.5,c[k],0,0)}
 for(let i=0;i<9;i++){const x=90+i*200;P(`M${x} 84Q${x+70} 500 ${x-20} ${H-84}H${x+46}Q${x+120} 500 ${x+60} 84Z`,i%2?'#ffffff26':'#7a121a1c')}
 g.restore();
 for(const y of [84,H-84])R(0,y-7,W,14,'#c9302b',0,3)
}
function clothWipe(){
 const p=sat((t-CLOTH[0])/(CLOTH[1]-CLOTH[0])),e=p*(.7+.3*p),top=mix(960,-1330,e),mid=top+620;
 if(top>-20||mid>0){show(5)}
 if(mid<900){g.save();g.beginPath();g.rect(-10,mid,1620,910-mid+10);g.clip();show(6);g.restore()}
 at(800,top,()=>g.drawImage(bake('cloth',1720,1240,clothCard,1.1),-860,0,1720,1240),.05*sin(p*PI*1.5)-.02,1.06,1)
}
