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
 assert(repair.length===1&&new Set(delays).size===1&&new Set(lands).size===1,'Repair scope or timing');
 assert(Math.max(...delays)<Math.min(...lands),'Repair order');
 assert(D.lines[0].text==='We called the stain the elephant. Then one night, it cried.','Opening copy');
 assert(D.lines[0].to<5&&D.wordStarts.length===11,'Hook duration');
 const trace=[];
 const originalWorker=window.fixRoof;
 window.fixRoof=()=>{trace.push(T);originalWorker()};
 renderAt(5);
 assert(trace.length===1,'Roofer count at 5s');
 assert(nightLevel()===0,'Night at work site');
 for(const i of [6.35,7.5,9.72,11.58,13.24]){
  const before=trace.length;
  renderAt(i);assert(trace.length===before+1,'Single worker at '+i)
 }
 window.fixRoof=originalWorker;
 renderAt(17.8);assert(nightLevel()===1,'Night after weather return');
 const origSun=window.solar,origHouse=window.houseView,suns=[],home=[];
 window.solar=(...v)=>{suns.push([T,...v]);origSun(...v)};
 window.houseView=()=>{home.push(T);origHouse()};
 for(const i of [2.14,16.96,20.55,21.549,21.55,24,28.4])renderAt(i);
 window.solar=origSun;window.houseView=origHouse;
 assert(suns.length===7,'Consistent sun');
 assert(home.length===4&&Math.max(...home)<cues.from-.4,'Truck clear of bedroom');
 assert(suns[3].slice(1).join()==='690,-272,95'&&suns[4].slice(1).join()==='800,450,370.5','Sun position at push');
 // Confirm that the whole frame is hidden by the cloud at the scene change.
 const wipe=document.createElement('canvas');wipe.width=960;wipe.height=540;
 g=wipe.getContext('2d');g.scale(.6,.6);T=t=21.55;foreground();
 const rgba=g.getImageData(0,0,960,540).data;
 for(let i=3;i<rgba.length;i+=4)assert(rgba[i]===255,'Incomplete wipe at '+i);
 g=original;renderAt(0);
 return {letteredFrames:n,repairCount:repair.length,singleWorkerChecks:trace.length,cloudFullyOpaque:true};
}
