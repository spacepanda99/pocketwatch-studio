// Open the invitation in the window, then follow the loose light strand.
landscapeVertical({
 spanish:false,
 opening(u,view){
  t=u;
  const pan=ease(2.5,4.36,u);
  view(805,1050,mix(2.44,1.49,pan),mix(300,1370,pan),mix(697,490,pan),
   ()=>backyard(t,false,{cardTime:t}))
 },
 work(u,view){
  const p=sat((u-4.95)/5.15);
  t=mix(5.6,9.2,p);
  view(540,960,2,mix(653,694,ease(.1,1,p)),420,mowing)
 },
 detail(u,view){
  if(u<13.85){
   t=mix(9.2,12.56,sat((u-10.1)/3.75));
   const blade=800+(trimX(t)-Math.max(970,Math.min(trimX(t)-127,1450)))*TZ;
   view(540,960,2.14,blade-220,450,shotTrim)
  }else{
   t=mix(12.6,15.89,sat((u-13.85)/3.6));
   view(540,960,2.14,900,450,shotWeed)
  }
 },
 reveal(u,view,x,y,r){
  // Follow Dad to the lights, then hold all six guests around the table.
  t=mix(17.12,20.48,sat((u-17.45)/3.07));
  const pull=ease(17.51,18.47,t);
  view(x,y,r/mix(220,485,pull),mix(1340,953,pull),mix(478,555,pull),
   ()=>{
    R(0,900,1600,180,grad(900,180,'#b1a356','#73803b'));
    backyard(t,true,{dusk:ease(18,18.7),pop:sat((t-18.2)/.9),lit:sat((t-18.75)/.6),smoke:ease(18.6,19.2),dad:()=>dadNeat(t)});
    for(let i=0;i<16;i++)leaf(542+57*i,1060,108+51*sin(i*4),46,-1.62+.56*sin(i),i%2?'#527339':'#385539',5)
   })
 },
 caption:()=>D.lang==='es'?'¡Listos para el sábado!':'Ready for Saturday!',
 background(u){
  t=u;
  layer('frontDusk',0,0,1600,900,()=>{home(1,450);duskWash(.72)});
  at(0,446,garland)
 }
});
