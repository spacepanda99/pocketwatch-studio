// np-work.js: the crew, their wheelbarrow, and everything they build in the yard. All in yard space.
// ------------------------------------------------------------ crew puppets (film.js worker): standing, walking, kneeling
const crewS=y=>1.75*ppm(y)/1026;
function crewStand(b,x,y,flip,hands,o={}){ // hands: [[back],[front]] in worker space, or null for arms at the sides
 let s=crewS(y)*(o.k||1),bob=o.walk?-Math.abs(sin(o.walk))*22:0,rock=o.walk?.04*sin(o.walk):0;
 E(x,y+2,150*s,22*s,'#1c120f40',4);
 at(x,y,()=>{at(0,bob,()=>{
  if(o.walk){g.save();let k=sin(o.walk);g.translate(0,0)}
  g.translate(0,-856);
  if(o.behind)o.behind();
  if(hands){let h0=reach(50,97,...hands[0]),h1=reach(-44,123,...hands[1]);arm(50,97,...h0,b,false);at(0,0,()=>worker(b,!!o.blink),rock);if(o.carry)o.carry();arm(-44,123,...h1,b,true)}
  else{arm(50,97,70,420,b,false);at(0,0,()=>worker(b,!!o.blink),rock);if(o.carry)o.carry();arm(-44,123,-10,430,b,true)}
  if(o.walk)g.restore()
 })},0,flip?-s:s,s)
}
function crewKneel(b,x,y,flip,hands,o={}){
 let s=crewS(y),jean2=b?'#245965':jean;
 E(x,y+2,170*s,22*s,'#1c120f40',4);
 at(x,y,()=>{g.translate(0,-600);
  // folded legs: thigh forward to the knee on the ground, shin back to the toe
  for(let [hx,kx,c] of [[30,200,jean2],[-60,140,jean]]){cuff(kx,560,kx-210,590,c,92,6);R(kx-280,566,80,40,'#61372a',12,4);cuff(hx,330,kx,560,c,104,7)}
  let h0=reach(50,97,...hands[0]),h1=reach(-44,123,...hands[1]);arm(50,97,...h0,b,false);
  g.save();g.beginPath();g.rect(-400,-400,800,750);g.clip();worker(b,!!o.blink);g.restore();
  if(o.carry)o.carry();
  arm(-44,123,...h1,b,true)
 },0,flip?-s:s,s)
}
// convert a yard point to a crew member's hand space (so hands can reach real things in the yard)
function handSpace(px,py,x,y,flip,kneel){let s=crewS(y);return [(px-x)/s*(flip?-1:1),(py-y)/s+(kneel?600:856)]}
// ------------------------------------------------------------ the wheelbarrow (side view), with whatever it carries
function wheelbarrow(x,y,s,load,spin=0){
 at(x,y,()=>{
  E(0,6,170,14,'#1c120f40',3);
  L(-120,-60,-210,-118,'#8a5b34',14,3);L(-110,-40,-200,-96,'#8a5b34',12,2);// handles
  L(-80,-50,-90,0,'#203238',10,3);
  if(load)load();
  P('M-130 -110 L130 -110 L90 -36 L-96 -36Z','#2f7d6b',7);P('M-130 -110 L130 -110 L124 -98 L-126 -98Z','#25655a',2);
  P('M-124 -104 L-60 -104 L-70 -42 L-96 -42Z','#ffffff18');
  L(60,-40,100,0,'#203238',10,3);at(100,0,()=>{E(0,0,36,36,'#1c2f36',4);E(0,0,22,22,'#acbbaa',2);for(let k=0;k<4;k++)at(0,0,()=>R(-2,-20,4,20,'#627c78'),spin+k*PI/2)})
 },0,s)
}
function stoneLoad(n){for(let i=0;i<n;i++)at(-80+i*26%160,-118-10*Math.floor(i*26/160),()=>P(blob(30,11,i+40),i%2?'#e9dcbc':'#ddcfaa',2.5))}
// ------------------------------------------------------------ flagstone patio (natural stone)
const FLAGS=[];{let rows=[[0,.34,.7,1],[0,.28,.62,1],[0,.4,.76,1]];rows.forEach((cuts,r)=>{for(let c=0;c<cuts.length-1;c++)FLAGS.push({r,u0:cuts[c],u1:cuts[c+1],i:FLAGS.length})})}
function flagPts(f){let v0=f.r/3,v1=(f.r+1)/3,G=.012,ins=(u,v)=>[patX(u,v),mix(PAT.y0,PAT.y1,v)];
 let pts=[ins(f.u0+G,v0+G*2),ins(mix(f.u0,f.u1,.5),v0+G*2+.012*(hash(f.i*3)-.5)),ins(f.u1-G,v0+G*2),ins(f.u1-G-.01*hash(f.i),mix(v0,v1,.5)),ins(f.u1-G,v1-G*2),ins(mix(f.u0,f.u1,.45),v1-G*2),ins(f.u0+G,v1-G*2),ins(f.u0+G+.01*hash(f.i*5),mix(v0,v1,.5))];return pts}
function flagCenter(f){let p=flagPts(f);return [p.reduce((a,q)=>a+q[0],0)/p.length,p.reduce((a,q)=>a+q[1],0)/p.length]}
function flagstone(f,k=1,dx=0,dy=0){if(k<=0)return;let p=flagPts(f),[cx,cy]=flagCenter(f);
 at(cx+dx,cy+dy,()=>{g.translate(-cx,-cy);let s='';p.forEach(([x,y],j)=>s+=(j?'L':'M')+x.toFixed(1)+' '+y.toFixed(1));P(s+'Z',['#e3d3ae','#d6c39b','#ecdfc0','#cdb98f'][f.i%4],4);
  P('M'+p[0][0]+' '+p[0][1]+' L'+p[1][0]+' '+p[1][1]+' L'+p[2][0]+' '+p[2][1]+' L'+mix(p[2][0],p[6][0],.3)+' '+mix(p[2][1],p[6][1],.3)+'Z','#ffffff22')},0,k,k)}
// ------------------------------------------------------------ build timeline (all in film seconds)
const W={walk0:12.0,walk1:12.85,path0:12.85,path1:14.2,pat0:14.2,pat1:15.55,bed0:15.55,bed1:16.55,sw0:16.55,sw1:17.38};
const stoneAt=i=>W.path0+.16+(9-i)*.1;// laid from the gate end towards the house
const flagAt=i=>W.pat0+.32+i*.105;
const shrubAt=j=>W.bed0+.34+j*.2;
const flowerAt=i=>W.bed0+.82+i*.012;
const edgeAt=i=>W.bed0+.18+i*.012;
const soilK=time=>ease(W.bed0+.02,W.bed0+.3,time);
const RAISE=[W.sw0+.12,W.sw0+.52],HANG=[W.sw0+.56,W.sw0+.82];
// lawn tidied around each job as it starts
const TIDY=[[1000,640,0,540,W.path0],[420,700,0,330,W.pat0],[330,500,0,420,W.bed0],[1180,640,0,360,W.sw0],[800,640,0,1500,W.sw0+.5]];
function tidyPath(time){let p=new Path2D(),any=false;for(let [x,y,,r,t0] of TIDY){let k=ease(t0-.05,t0+.35,time);if(k>0){p.moveTo(x+r*k,y);p.ellipse(x,y,r*k,r*k*.62,0,0,TAU);any=true}}return any?p:null}
function tidyAt(x,y,time){let best=0;for(let [cx,cy,,r,t0] of TIDY){let k=ease(t0-.05,t0+.35,time),d=Math.hypot(x-cx,(y-cy)/.62);if(d<r*k)best=Math.max(best,sat((r*k-d)/40))}return best}
const wbS=y=>1.4*ppm(y)/340;
// keep a hand target within arm's reach of its shoulder (worker space)
function reach(sx,sy,tx,ty,max=360){let dx=tx-sx,dy=ty-sy,d=Math.hypot(dx,dy);if(d<=max)return [tx,ty];return [sx+dx/d*max,sy+dy/d*max]}
