'use strict';
// All coordinates here refer to the same pitched roof, in the house's local space.
const W=757,H=237,rh=H/9,tw=W/13,pitch=226/H;

const liftJob={start:5.02,end:12.08,up:false};
const newJob={start:14.56,end:22.04,up:true};
const bands=5;
function schedule(job,i){
 const a=job.start+i*.075,b=job.end-i*.035;
 return {a,b,lap:(b-a)/bands};
}
// A pair of interleaved switchbacks. Each pass serves one or two courses.
// Store the local time of each piece rather than advancing a simulation.
function eventTime(job,i,row,depth,noise){
 const {a,lap}=schedule(job,i);
 const r=job.up?8-row:row,pass=Math.floor(r/2);
 let u=depth/(W/2);
 if((pass+i)%2)u=1-u;
 const sample=.045+.88*u+(r%2)*.066+noise*.06;
 return a+lap*(pass+sample)
}
const tabs=[];
for(let row=8;row>=0;row--){
 for(let j=-(row%2);j<13;j++){
  const start=(j+(row%2)*.5)*tw;
  const x=Math.max(0,start),w=Math.min(W,start+tw)-x,c=x+w/2;
  const i=(!(row%2)&&j===6)?(row/2)%2:Number(c>W/2),depth=i?W-c:c;
  const id=tabs.length,rand=n=>((id*71+n*31+id*id*13)%101)/101;
  const times=[liftJob,newJob].map(job=>eventTime(job,i,row,depth,rand(1)-.5));
  tabs.push({x,y:row*rh,w,h:rh,i,id,face:(id*19+row*9)%35,spin:rand(5)-.5,times})
 }
}
function deck(){
 layer('deck',0,0,W,H,()=>{
  R(0,0,W,H,'#6c4228');
  for(let i=0;i<7;i++){
   R(0,i*36,W,35,i%2?'#dc9656':'#efb86c',0,1);
   for(let j=0;j<38;j++){
    let x=rnd()*W,y=i*36+rnd()*33;
    stroke('M'+x+' '+y+'q20 -3 43 0t45 0','#88462756',.9)
   }
   for(let x=55+(i%2)*115;x<W;x+=232){
    L(x,i*36,x,i*36+35,'#814825',1.5);E(x-6,i*36+13,2,2,navy)
   }
  }
 },2)
}
function felt(){
 // Individually overlapped panels, one short pass per worker.
 if(T<12.26)return;
 for(let j=0;j<10;j++)for(let r=2;r>=0;r--){
  let idx=(j<5?4-j:9-j)*3+2-r;
  let u=go(12.26+idx*.136+.028*(j%2),12.56+idx*.136+.028*(j%2));
  if(!u)continue;
  const w=W/10,h=H/3;
  at(w*j,r*h+16*(1-u),()=>{
   layer('felt'+(j+r)%2,0,0,w+1,h+1,()=>{
    R(0,0,w+1,h+1,(j+r)%2?'#27515d':'#244a57');
    L(1,h-1,w,h-1,'#6a9092',1);
    for(let v of [7,h-8])for(let x of [8,w-8])E(x,v,1.65,1.65,'#aac6bd')
   },2)
  },0,1,u)
 }
}
function tabImage(piece,old){
 const {w,h,face}=piece;
 const key='tab-'+face+'-'+old+'-'+(w<40);
 return bake(key,w+4,h+6,()=>{
  seed=14732+face*721;
  at(2,2,()=>tileFace(w-.55,h+1,face,old))
 },3)
}
function fixedTab(piece,old){
 const {w,h,x,y}=piece;
 g.drawImage(tabImage(piece,old),x-2,y-2,w+4,h+6)
}
function flyingTab(p,q,removing){
 // q is distance from the final seat. Rotate free pieces out of the roof plane,
 // then bring the leading edge down onto the deck as they land.
 const {x,y,w,h,i,spin}=p,dir=i?1:-1;
 const u=x+w/2,v=y+h/2,flip=sin(q*PI);
 const X=421+u+pitch*v+dir*(q*(100+spin*96)+36*flip);
 const Y=116+v+q*q*(removing?343:224)-(removing?78:101)*flip;
 const size=1-ease(.62,1,q);
 const angle=q*(1.2*dir+spin*3.2)+spin*.67*flip;
 at(X,Y,()=>{
  g.transform(1,0,pitch*(1-q),1,0,0);
  g.drawImage(tabImage(p,removing),-w/2-2,-h/2-2,w+4,h+6)
 },angle,size*(1-.18*q),size*(1-.1*q-.34*flip))
}
function roofing(){
 const loose=[];
 at(421,116,()=>{
  g.transform(1,0,pitch,1,0,0);
  g.save();g.beginPath();g.rect(0,0,W,H);g.clip();
  deck();
  felt();
  for(let p of tabs){
   const [lift,land]=p.times;
   const removing=T>=lift && T<lift+.235;
   if(T<lift||T>=land)fixedTab(p,T<lift);
   else if(removing||T>land-.225){
    const q=removing?(T-lift)/.235:(land-T)/.225;
    alpha(.42*(1-q),()=>R(p.x+2,p.y+2,p.w-1,p.h,'#281925'));
    loose.push([p,q,removing])
   }
  }
  g.restore()
 });
 at(421,116,()=>{
  for(let j=0;j<14;j++){
   const x=j*W/14,stage=j<7?j:13-j;
   const t=stage*.043+.017*(j%2);
   const q=1-go(4.88+t,5.06+t)+go(21.64+t,21.94+t);
   if(q>0)at(x,-11-14*(1-q),()=>{
    R(0,0,W/14+1,18,T<7?'#694c41':'#163e59',2,2);
    L(1,1,W/14,1,cream,1.1)
   },0,1,q)
  }
  R(223,236,764,19,cream,2,4);R(224,241,763,6,'#ba8b54',1,1)
 });
 return loose
}
function workPos(job,i,seconds){
 const {a,lap}=schedule(job,i);
 const progress=cap((seconds-a)/lap,0,bands);
 const sweep=.5-.5*cos(PI*(progress+i));
 const level=mix(.113,.865,progress/bands);
 return [mix(86,319,sweep),H*(job.up?1-level:level)]
}
function station(i,seconds){
 const job=seconds<13.25?liftJob:newJob;
 let [d,v]=workPos(job,i,seconds);
 if(seconds>liftJob.end && seconds<newJob.start){
  const u=ease(liftJob.end,newJob.start,seconds);
  const prev=workPos(liftJob,i,liftJob.end),next=workPos(newJob,i,newJob.start);
  d=mix(prev[0],next[0],u)+sin(PI*u)*(i?115:-115);
  v=mix(prev[1],next[1],u)-101*sin(PI*u)
 }
 const tail=ease(newJob.end,22.72,seconds);
 d=mix(d,130,tail);v=mix(v,205,tail);
 return [421+pitch*v+(i?W-d:d),116+v]
}
function crew(){
 for(let i=0;i<2;i++){
  const dir=i?-1:1,k=.209;
  const [x,targetY]=station(i,T);
  const beat=(T*(i?2.79:2.96)+i*.37)%1;
  const hit=ease(.08,.45,beat)*(1-ease(.52,.99,beat));
  const stride=sin(T*TAU*2.24+i*2);
  const y=targetY-103+hit*5+3*Math.abs(stride);
  const tear=1-go(11.94,12.34);
  const hx=238+35*sin(T*17+i)+23*hit,hy=230+142*hit;
  const ax=182+37*sin(T*25+i),ay=388+25*cos(T*23+i);
  // Each harness follows the person from a fixed anchor near the ridge.
  const anchor=i?1122:593,sx=x-dir*90*k,sy=y+157*k;
  const cable='M'+anchor+' 121 Q'+((sx+anchor)*.5)+' '+(sy+31)+' '+sx+' '+sy;
  stroke(cable,'#774421',3);stroke(cable,saffron,1.65);
  E(anchor,121,4,4,navy,1);E(anchor,121,1.9,1.9,cream);
  E(x,y+112,68,9,'#11243045');
  roofer(x,y,k,!!i,dir,[ax,ay,hx,hy],0,false,stride);
  at(x+dir*k*hx,y+k*hy,()=>{
   hammer(0,0,1.02+hit*1.16+.23*tear,.23);
   glove(0,0,0,.23)
  },0,dir,1)
 }
}
