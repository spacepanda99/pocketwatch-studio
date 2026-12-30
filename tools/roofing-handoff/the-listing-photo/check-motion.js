// Called from the headless preview test. Inspect actual canvas text calls before
// the full-scene fade, even while the side panel is partly outside the viewport.
() => {
 const assert=(ok,reason)=>{if(!ok)throw new Error(reason)};
 const rates=24;
 const original=g,originalTime=T;
 const scratch=document.createElement('canvas');
 scratch.width=160;scratch.height=90;
 g=scratch.getContext('2d');g.scale(.1,.1);
 const draw=g.fillText.bind(g);
 let letters='',n=0;
 g.fillText=(str,...args)=>{
   assert(g.globalAlpha===1,'Truck lettering faded at '+T);
   letters+=str;
   draw(str,...args)
 };
 const cues=D.graphics.find(c=>c.type==='end card');
 for(let frame=0;frame<30*rates;frame++){
   T=t=frame/rates;
   const {x,y,k,distance}=truckPose(cues.from);
   letters='';
   truck(cues.from);
   if(T<=cues.from||x-760*k>=1600){
     assert(!letters,'Early truck at '+T);
     continue
   }
   if(T>=26.16)assert(distance===0,'Truck moves after parking');
   if(T>=25.95){
     assert(x-170*k>=0&&x+665*k<1600,'Contact details cut off at '+T)
   }
   assert(letters===D.name+D.phone+D.website,'Missing truck text at '+T);
   n++
 }
 g=original;T=t=originalTime;
 assert(tabs.length===121,'Expected all full and half shingles');
 const slots=new Set(tabs.map(p=>p.x+','+p.y));
 assert(slots.size===tabs.length,'Overlapping tile addresses');
 const phases=[0,1].map(phase=>{
   const times=tabs.map(p=>p.times[phase]);
   const changes=Array(720).fill(0);
   times.forEach(s=>changes[Math.floor(s*rates)]++);
   assert(new Set(times).size===tabs.length,'Shared shingle cue');
   const peak=Math.max(...changes);
   assert(peak<9,'Too many tile changes in one frame');
   return {count:times.length,peak,from:Math.min(...times),to:Math.max(...times)}
 });
 const routes=[liftJob,newJob].map(job=>[0,1].map(i=>{
   const points=Array.from({length:96},(_,j)=>station(i,mix(job.start,job.end,j/95)));
   const [dx,dy]=[0,1].map(k=>Math.max(...points.map(p=>p[k]))-Math.min(...points.map(p=>p[k])));
   assert(dx>300&&dy>160,'Incomplete roof coverage');
   return [Math.round(dx),Math.round(dy)]
 }));
 const cue=s=>{T=t=s};
 cue(.5);assert(cropFraction()===0,'Initial crop');
 cue(3.4);assert(cropFraction()===1,'Roof still in frame');
 assert(D.lines[0].text==='Cropping the roof out of our listing photo just didn’t feel right.','Opening copy');
 assert(D.lines[0].to<5&&D.wordStarts.length===12,'Hook duration');
 // Compare every visible word's lower ink edge against the moving guide.
 const inkContext=g;
 g=scratch.getContext('2d');g.setTransform(1,0,0,1,0,0);
 let clearance=Infinity;
 g.fillText=(str,x,y)=>{
   if(g.globalAlpha<.02)return;
   const mx=g.getTransform(),box=g.measureText(str);
   const bottom=mx.b*x+mx.d*(y+box.actualBoundingBoxDescent)+mx.f+
                Math.abs(mx.b)*box.width*.5;
   clearance=Math.min(clearance,198+246*cropFraction()-bottom)
 };
 for(let i=0;i<=111;i++){cue(i/24);hook()}
 g=inkContext;
 assert(clearance>5,'Text crossing crop guide, clearance '+clearance);
 const seen=new Map();
 for(let i=0;i<720;i++){
   cue(i/24);
   const fn=detailShot();
   if(fn)seen.set(fn.name,(seen.get(fn.name)||0)+1)
 }
 assert(seen.get('liftDetail')===60 && seen.get('rollDetail')===57 &&
   seen.get('fastenDetail')===72,'Unexpected close-up duration');
 let margin=Infinity;
 for(let i=108;i<=545;i++){
   cue(i/24);
   if(detailShot())continue;
   const {x,y,k}=lens();
   for(let j=T>=9.75&&T<12.25?1:0;j<2;j++){
    const [u,v]=station(j,T),xx=800+(u-x)*k,yy=450+(v-y-108)*k;
    margin=Math.min(margin,xx-k*68,1600-xx-k*68,yy-43*k,900-yy-132*k)
   }
 }
 assert(margin>=35,'Roofer outside the safe area');
 let flips=0,front=true,step=0,prev;
 for(let i=576;i<=684;i++){
   cue(i/24);
   const here=cos(flipAngle())>=0;
   if(front!==here){
     assert(T>=26.7&&T<26.85,'Unexpected sign flip');
     front=here; flips++;
   }
   const pose=curb();
   if(prev)step=Math.max(step,Math.abs(pose.post-prev.post));
   prev=pose;
 }
 assert(flips===1&&!front,'Sign should flip exactly once');
 assert(step===0,'Moving post');
 assert(closeStart===24 && cues.from===closeStart,'Closing duration');
 const locked=JSON.stringify(lens());
 for(let i=576;i<720;i++){
  cue(i/24);assert(JSON.stringify(lens())===locked,'Camera moved at '+T)
 }
 cue(exposure);
 const {post,ground,sign}=curb(),{x,y,k}=truckPose(cues.from);
 assert(post-57*sign>50&&post+417*sign<x-737*k,'Sign cropped or covered');
 assert(x+735*k<1550&&y<850,'Truck outside photograph');
 assert(T===exposure&&exposure===28,'Late photograph');
 renderAt(0);
 return {clearance,details:Object.fromEntries(seen),letteredFrames:n,phases,routes,minimumCrewMargin:Math.round(margin),flips,peakPan:step}
}
