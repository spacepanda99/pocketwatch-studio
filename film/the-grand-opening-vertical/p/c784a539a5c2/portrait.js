// From a ladybug landing beside the last flower to a ribbon cutting.
landscapeVertical({
 opening(u,view){
  T=t=mix(.16,3.82,sat(u/3.16));
  if(u<3.16){
   view(805,1050,1.18,800-178*go(1.8,3.18),450,opening)
  }else{
   T=t=mix(3.85,4.59,sat((u-3.16)/1.84));
   view(780,1050,1.08,926,450,lineUp)
  }
 },
 work(u,view){
  T=t=mix(4.59,7.39,sat((u-4.95)/5.15));
  view(540,960,2.14,926-417*go(5.64,7.38),450,lineUp)
 },
 detail(u,view){
  T=t=mix(7.4,13.79,sat((u-10.1)/7.35));
  view(540,960,2.14,mix(543,1084,go(7.84,13.2)),450,()=>crew(T>=10.5))
 },
 reveal(u,view,x,y,r){
  T=t=mix(16.26,22.09,sat((u-17.55)/3.13));
  view(x,y,r/449,800,450,gates)
 },
 caption:()=>'The grand opening!',
 background(u){T=t=u;layer('front',0,0,1600,900,()=>home(1,450,true))}
});
