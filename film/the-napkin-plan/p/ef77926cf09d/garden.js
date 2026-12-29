// Project the exact section/attachment format from kit/tree-system. All shots share one skeleton per plant.
const cuts=[{id:2,at:.46,time:6.5},{id:3,at:.39,time:7.666666666666667},{id:4,at:.42,time:8.833333333333334}]
const interp=(p,q,u)=>p.map((v,i)=>mix(v,q[i],u))
function samplePath(ps,f){
 const u=sat(f)*(ps.length-1),i=Math.min(ps.length-2,Math.floor(u));
 return interp(ps[i],ps[i+1],u-i)
}
function buildShrub(m,main){
 let paths=[],wood=[],tips=[]
 for(let [id,[parent,f,level,tip,data]] of m.b.entries()){
  let base=parent<0?[0,0,0]:samplePath(paths[parent].ps,f),ps=[];
  for(let i=0;i<data.length;i+=4)ps.push([base[0]+data[i]*.1,base[1]-data[i+1]*.1,base[2]+data[i+2]*.1,data[i+3]*.1])
  let cut=main&&cuts.find(c=>c.id===id);
  let par=paths[parent],part=par?(par.cut&&f>par.cut.at?parent:par.part):-1;
  paths.push({ps,cut,part,join:f});
  if(cut){
   let i=Math.floor(cut.at*(ps.length-1)),q=samplePath(ps,cut.at)
   cut.q=q;wood.push({ps:ps.slice(0,i+1).concat([q]),part:-1,level},{ps:[q,...ps.slice(i+1)],part:id,level})
  }else wood.push({ps,part,level,id})
 }
 for(let [i,f,dx,dy,dz] of m.l){
  let {ps,cut,part}=paths[i],q=samplePath(ps,f);
  tips.push({q,i,f,dx,dy,dz,part:cut&&f>cut.at?i:part})
 }
 tips.sort((a,b)=>a.q[2]-b.q[2])
 let left=Math.min(...tips.map(o=>o.q[0])),right=Math.max(...tips.map(o=>o.q[0]))
 return {wood,tips,left,right,seed:m.seed,paths}
}
const shrubs=hedgeModels.map((d,i)=>buildShrub(d,i===hedgeModels.length-1)),hero=shrubs.at(-1)
function extension(branch,age){
 // Higher twigs open later. The leaf base always rides its parent.
 let born=.89*(branch.join-.53)
 return ease(born,born+.49,age)
}
function sprout(model,part,palette,size,age=1){
 let old=seed;seed=model.seed
 for(let b of model.wood){
  if(b.part!==part)continue;
  let ps=b.ps
  if(age<1&&b.level===2){
   let u=extension(model.paths[b.id],age)
   if(u<=.001)continue
   ps=ps.map(q=>interp(ps[0],q,u))
  }
  let width=b.level===0?1:1.16
  let poly=new Path2D(),a=[],c=[]
  for(let i=0;i<ps.length;i++){
   let [x,y,z,r]=ps[i],p=ps[Math.max(0,i-1)],q=ps[Math.min(i+1,ps.length-1)],ang=Math.atan2(q[1]-p[1],q[0]-p[0])+PI/2
   let w=Math.max(.85,r*width),dx=cos(ang)*w,dy=sin(ang)*w;
   a.push([x-dx,y-dy]);c.unshift([x+dx,y+dy])
  }
  for(let point of [...a,...c])poly.lineTo(...point)
  poly.closePath();fill(poly,b.level===2?'#845126':'#844322',b.level===2?1.4:3)
  if(b.level<2)for(let i=1;i<ps.length;i++){
   let [x,y,z,r]=ps[i-1],[u,v,,r1]=ps[i]
   L(x-r*.28,y,u-r1*.28,v,'#c48348',Math.max(.8,r*.62))
  }
 }
 for(let o of model.tips){
  let u=rnd(),v=rnd();if(o.part!==part)continue
  let [x,y,z]=o.q,angle=Math.atan2(o.dx,o.dy),unfurl=1
  if(age<1){
   let branch=model.paths[o.i],u=extension(branch,age)
   let start=.89*(branch.join-.53)+o.f*.19+v*.096
   unfurl=ease(start,start+.29,age)
   if(unfurl<.01)continue
   ;[x,y]=interp(branch.ps[0],o.q,u)
   angle+=(1-unfurl)*(.85-u)*1.34
  }
  let shade=Math.round((part===3?-.87:.52)+2.43*v-2.25*y/(model===hero?448:262)+z*.007)
  let len=size*unfurl*(.64+.54*u)*(.78+.24*Math.hypot(o.dx,o.dy)*.01)
  leaf(x,y,len,len*(.39+.15*v),angle,palette[Math.max(0,Math.min(5,shade))])
 }
 seed=old
}
function bush(i,x,bottom,w,h,palette=greens){
 let m=shrubs[i],l=40;
 at(x,bottom,()=>{g.translate(-(m.left+m.right)/2,0);sprout(m,-1,palette,l)},0,w/(m.right-m.left+42),h/290)
}
// The same three central stems at the curb, in the cutaway and in the final garden.
// Each spray is another tree-maker skeleton. Its root is fixed to a point
// on a leader just above the blades. It shares that leader's fall transform.
const sprays=[
 // stem, twig model, fraction along stem, angle, x and y scale, palette
 [2,21,.51,-.56,.49,.56,cool],
 [3,22,.46,.17,.53,.62,greens],
 [4,23,.49,1.68,.66,.58,cool],
 [4,24,.72,.25,.69,.84,greens],
 [3,25,.44,1.74,.48,.51,greens]
]
function sideGrowth(part,stage=1){
 for(let [stem,id,fraction,angle,sx,sy,palette] of sprays){
  if(stem!==part)continue
  let u=ease(.02*(id-21),1,stage)
  if(u<=0)continue
  let [x,y]=samplePath(hero.paths[stem].ps,fraction)
  at(x,y,()=>layer('spray'+id,-330,-340,660,415,()=>{
   g.translate(330,340);sprout(shrubs[id],-1,palette,67)
  },1.6),angle,u*sx,u*sy)
 }
}
function leader(part){
 if(part>0)sideGrowth(part)
 layer('leader'+part,-150,-520,425,550,()=>{g.translate(150,520);sprout(hero,part,part===2?cool:greens,part<0?28:48)},2.35)
}
function rootStock(){
 leader(-1)
 for(let {id,q:[x,y,z,r],time} of cuts)if(t>=time)E(x,y,r*1.18,r*.51,'#f0b869',.9)
}
function trimming(time){
 for(let c of [...cuts].reverse()){
  let d=time-c.time,[u,v]=c.q
  if(d>.84)continue
  if(d<=0){leader(c.id);continue}
  // Rotation starts precisely on the cut plane. No shape change or regeneration.
  let r=(c.id===3?-.93:1)*(1.64*d+1.65*d*d);
  at(u+(c.id===3?-1:1)*(94*d+96*d*d),v+775*d*d-47*d,()=>{g.translate(-u,-v);leader(c.id)},r)
 }
}
function edgeGarden(){
 for(let j of [-1,1]){
  let X=d=>800+j*d;
  for(let i=0;i<4;i++)bush(i+(j<0?2:6),X(349+i*153),750,235+20*i,[144,194,263,352][i],i%2?cool:greens)
 }
}
function gardenFlowers(){
 for(let j of [-1,1]){
 let X=n=>800+n*j;
 for(let i=0;i<34;i++)plant(X(223+i*18+rnd()*15),733+sin(i*.43)*13+rnd()*55,rnd()*12+11,one(petals))
 }
}
// Front garden. The house and the garden share a camera, with slightly more
// horizontal travel for the near bed. All growth is a function of time, so seeks
// in either direction reproduce the same state.
function viewHouse(scale,cx,cy){
 at(800,450,()=>{g.translate(-cx,-cy)
  layer('sky',0,0,1600,900,sky)
  layer('yard',0,0,1600,900,yard)
  layer('house',0,0,1600,900,porch,2.2)
 },0,scale)
}
function oldHedge(id,x,w,h,cooler,lean,clock,rate){
 const k=sat(clock/5.91),early=ease(-.68,3.82+rate,clock)
 const size=.64*early+.25*k+.11*ease(2.73+rate,4.02+rate,clock)
 const bend=lean*(.37+.63*size)+.014*sin(clock*2.4+id)
 // Each background crown gets its own growth rate and angle at the root.
 const baseW=[235,255,275,295][(id-2)%4],baseH=[144,194,263,352][(id-2)%4]
 let pw=mix(baseW,w,size),ph=mix(baseH,h,size)
 at(x,755,()=>layer('wild'+id,-400,-540,800,605,()=>{
  bush(id,400,540,520,467,cooler?cool:greens)
 },1.42),bend,pw/520,ph/467)
}
function timeLapse(){
 const clock=Math.floor(t*12+1e-6)/12
 const pull=ease(2.22,4.11),drift=ease(3.98,6.42)
 const scale=3.10-.53*ease(-.58,2.77)-1.54*pull+.054*drift
 const cx=782+35*ease(-.35,2.46)-29*pull+28*drift
 const cy=506-47*pull-9*drift
 viewHouse(scale,cx,cy)
 at(800,450,()=>{
  g.translate(-800-(cx-800)*1.16,-cy)
  for(let j of [-1,1]){
   for(let i=3;i>=0;i--){
    const id=i+(j<0?2:6)
    let rootX=800+j*(349+i*153)
    if(Math.abs(rootX-cx)>800/scale+505)continue
    oldHedge(id,rootX,[458,466,467,515][i],[437,541,494,570][i]+j*(i===0?-18:16),i%2,-j*[.24,.09,.035,.08][i],clock,.18*sin(id*5))
   }
  }
  // The three shoots grow from the same stubs that will later meet the blades.
  let slow=clock/5.91,fast=ease(-1.65,3.98,clock)
  at(576,757,()=>{
   rootStock()
   for(let c of [...cuts].reverse()){
    let [x,y]=c.q,lag=(c.id-2)*.14
    let p=.135+.25*slow+.615*ease(-.61+lag,3.62+lag,clock)
    let age=.22+.27*slow+.51*ease(-.6+lag,3.62+lag,clock)
    at(x,y,()=>{
     g.translate(-x,-y)
     sideGrowth(c.id,sat((clock-2.4-lag)/1.84))
     sprout(hero,c.id,c.id===2?cool:greens,48,age)
    },(.05*sin(clock*2.45+2*c.id))*(1-slow),.29+.71*p,p)
   }
  },0,1.54+.34*fast,.82+.17*fast)
  // A low spray advances from the right of the walk, closing the last
  // patch of red. Its base stays in the bed.
  let advance=.72*ease(1.94,3.97,clock)+.28*slow
  at(1037,765,()=>{
   layer('rightSpray',-426,-352,768,432,()=>bush(11,365,352,524,301,cool),1.7)
  },-.36*advance-.03*sin(3*clock),.32+.74*advance,.42+.67*advance)
  at(504,764,()=>{
   layer('apron',-185,-191,376,213,()=>bush(20,185,191,292,142,cool))
  },.16*fast,1+.96*fast+.56*advance,1+.78*fast+.61*advance)
 },0,scale)
 // Type hangs in the foreground. The last red letters leave just as the
 // foliage closes the remaining gap in the doorway.
 if(t<3.75)at(800,450,()=>{g.translate(-cx,-cy);opening()},0,scale)
}
function home(scale,cy,cx=800){
 viewHouse(scale,cx,cy)
 at(800,450,()=>{g.translate(-800-(cx-800)*1.16,-cy)
  layer('edge',0,0,1600,900,edgeGarden)
  at(576,757,rootStock,0,1.88,.99)
  layer('apron',319,573,376,213,()=>bush(20,185,191,292,142,cool))
  layer('gardenFlowers',0,0,1600,900,gardenFlowers)
  if(t>=16.58&&t<D.graphics.find(e=>e.type==='end card').from){courier();butterfly(482+41*sin(t*3),610+35*sin(5*t),.73)}
 },0,scale)
}

function pruning(){
 layer('prune',0,0,1600,900,()=>{
 g.translate(-115,-503);g.scale(1.74,1.74);layer('sky',0,0,1600,900,sky);layer('yard',0,0,1600,900,yard);layer('house',0,0,1600,900,porch,2.2)
 g.setTransform(1.25,0,0,1.25,0,0)
 // Carry the mature side hedges across the cut, behind the gardener.
 at(944,736,()=>{
  g.scale(1.26,1.35);g.translate(-576,-757)
  oldHedge(3,298,466,525,true,.09,5.91,0)
  oldHedge(2,451,458,455,false,.24,5.91,0)
  oldHedge(6,1149,458,419,false,-.24,5.91,0)
 })
 bush(10,56,911,455,413,cool);bush(12,798,855,581,271,greens)
 at(1476,808,()=>layer('rightSpray',-426,-352,768,432,()=>bush(11,365,352,524,301,cool),1.7),-.44,1.37,1.42)
 })
 let rx=944,ry=736,sx=2.25,sy=1.31
 at(rx,ry,()=>{rootStock();trimming(t)},0,sx,sy)
 at(814,839,()=>layer('apron',-185,-191,376,213,()=>bush(20,185,191,292,142,cool)),.16,2.94,2.26)
 let [a0,a1,a2]=cuts,f=ease(a0.time+.18,a1.time-.33),h=ease(a1.time+.18,a2.time-.33)
 let target=[0,1].map(i=>mix(mix(a0.q[i],a1.q[i],f),a2.q[i],h))
 let dt=cuts.reduce((a,c)=>Math.abs(a)<Math.abs(t-c.time)?a:t-c.time,99)
 let open=1-ease(-.26,0,dt)+ease(.095,.42,dt)
 let a=open*.43,x=rx+target[0]*sx-119-83*(1-ease(5.95,6.32))-112*ease(9.13,9.65),y=ry+target[1]*sy+38*ease(9.12,9.6)
 let ox=x-442,oy=254+9*sin(t*4)
 at(ox,oy,()=>{
 let grip=x-ox-151*cos(a),v=y-oy;
 arm(50,97,grip,v-151*sin(a),false,false)
 at(0,0,()=>worker(false,Math.abs(t-7.79)<.059),.09+.024*sin(t*5))
 shears(x-ox,v,a);glove(grip,v-151*sin(a),a);arm(-44,123,grip,v+151*sin(a),false,true)
 })
}
