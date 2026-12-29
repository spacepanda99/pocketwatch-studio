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
 const delays=repair.map(p=>p.lift),lands=repair.map(p=>p.land);
 assert(repair.length===6&&new Set(delays).size===6&&new Set(lands).size===6,'Repair scope or timing');
 assert(Math.max(...delays)<Math.min(...lands),'Repair order');
 assert(D.lines[0].text==='We called the stain the elephant. Then one night, it cried.','Opening copy');
 assert(D.lines[0].to<5&&D.wordStarts.length===11,'Hook duration');
 const trace=[];
 const originalWorker=window.roofer;
 window.roofer=(...args)=>{trace.push(args[3]);originalWorker(...args)};
 renderAt(5);
 window.roofer=originalWorker;
 assert(trace.length===2,'Roofer count at 5s');
 assert(nightLevel()===0,'Night at work site');
 renderAt(17.8);assert(nightLevel()===1,'Day after weather return');
 renderAt(0);
 return {letteredFrames:n,repairCount:repair.length,workersAt5:trace.length};
}
