// Slip from the garden into the neighbor’s view through the knothole.
landscapeVertical({
 opening(u,view){
  T=t=mix(.15,5.4,sat(u/4.95));
  view(802,1050,1.1,800,450,T<3.94?through:knothole)
 },
 work(u,view){
  // Follow the faces popping up to the right, then come back to the binoculars.
  if(u<8.4){
   T=t=mix(7.88,10.63,sat((u-4.95)/3.45));
   const q=go(8.36,10.2);
   view(540,960,2.14,mix(577,992,q),450,()=>audience(0))
  }else{
   T=t=mix(15.5,17.4,sat((u-8.4)/1.95));
   view(540,960,2.14,848,450,()=>audience(1))
  }
 },
 detail(u,view){
  if(u<13.85){
   T=t=mix(5.93,9.63,sat((u-10.1)/3.75));
   view(540,960,2.14,423+212*go(5.93,9.63)+360*go(7.64,8.84),450,pruning)
  }else{
   T=t=mix(12.36,15.49,sat((u-13.85)/3.64));
   view(540,960,2.14,800+400*go(12.97,15.36),450,aerial)
  }
 },
 reveal(u,view,x,y,r){
  // The binoculars drop. Follow the neighbor out of the gate to flag down the crew.
  if(u<18.86){
   T=t=mix(18.16,19.42,sat((u-17.62)/1.24));
   view(x,y,r/449,800,450,()=>audience(2))
  }else{
   T=t=mix(19.45,22.9,sat((u-18.86)/2.24));
   view(x,y,r/449,675+145*go(19.44,20.55)-54*go(21.21,23.12),450,chase)
  }
 },
 caption:()=>'Wait for me!',
 background(u){T=u;t=25;layer('front',0,0,1600,900,()=>home(1,450,true));t=u}
});
