// Keep the tiny bellhop and luggage in the visible half of the opening.
landscapeVertical({
 opening(u,view){
  T=t=u;
  const roll=ease(.74,4.03,u);
  view(795,1050,1.54,800,450,()=>{
   layer('oasis',0,0,1600,900,oasis);
   const x=1135-377*roll;
   at(x,798,()=>kid(0,0,1.23,-x/25,1-ease(3.3,4.03,u),0,0,0,true),0,-1,1)
  })
 },
 work(u,view){
  T=u;t=mix(13.48,16.54,sat((u-4.95)/5.15));
  view(540,960,2.14,mix(706,942,ease(5,10,u)),450,planting)
 },
 detail(u,view){
  T=u;
  if(u<13.85){
   t=mix(5.91,9.64,sat((u-10.1)/3.75));
   view(540,960,2.14,959,450,pruning)
  }else{
   t=mix(9.66,12.87,sat((u-13.85)/3.6));
   const x=mix(360,1430,sat((u-14)/3.8));
   view(540,960,2.14,mix(600,1200,ease(14.55,17.6,u)),450,()=>{
    tending();kid(x,866,.6,x/15,1,0,0,0,true)
   })
  }
 },
 reveal(u,view,x,y,r){
  // Move in for the cookie payment and pull out as he takes a bite.
  T=t=mix(16.48,21.99,sat((u-17.5)/3.04));
  const close=e(16.6,18.2)-e(19.36,20.35);
  view(x,y,r/(446-126*close),1015-105*close,450+88*close,gardenDay)
 },
 caption:()=>'Let’s extend our stay!',
 background(u){T=t=u;layer('front',0,0,1600,900,()=>home(1,450,true))}
});
