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
   if(T<=cues.from-.4)continue;
   letters='';
   truck(cues.from);
   assert(letters===D.name+D.phone+D.website,'Missing truck text at '+T);
   n++
 }
 g=original;T=t=originalTime;
 assert(tabs.length===121,'Expected all full and half shingles');
 const slots=new Set(tabs.map(p=>p.x+','+p.y));
 assert(slots.size===tabs.length,'Overlapping tile addresses');
 const phases=[0,1,2].map(phase=>{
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
 return {letteredFrames:n,phases,routes}
}
