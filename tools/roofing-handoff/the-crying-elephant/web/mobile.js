'use strict';
const sunXY=[690,-272];
function happySun(){
 for(let i=0;i<14;i++)at(0,0,()=>{
  P('M-16 -57L-5 -94Q0 -104 6 -92L18 -56Z',i%2?'#f1932e':'#ffb332',3);
  P('M0 -95L0 -59L-14 -58Z','#ffe296a3')
 },TAU*(i+.3)/14);
 E(0,1,70,70,'#d9742d',6);
 E(0,-3,67,67,grad(-65,129,'#fff08a','#ffcb3d','#ffa42d'),3);
 g.save();g.setLineDash([4,5]);g.lineWidth=2;g.strokeStyle='#fff7c0';g.beginPath();g.arc(0,-3,59,0,TAU);g.stroke();g.restore();
 for(let d of [-1,1]){
  E(d*35,12,11,8,'#fa8757');
  at(23*d,-7,()=>stroke('M-8 0Q0 -18 8 0','#72342c',5));
 }
 stroke('M-14 10Q0 29 14 10','#72342c',5)
}
function solar(x,y,r){
 glow(x,y,r*1.74,'#ffbd5370');
 cameo('smilingSun',235,235,happySun,x,y,r/100,0,r/100,4)
}
function puff(){
 const path='M-147 12Q-147 -38 -93 -38C-82 -101 -3 -110 24 -57Q76 -73 87 -26Q145 -35 147 17Q148 48 110 48H-107Q-147 48 -147 12Z';
 P(path,'#adc9d5',5);
 at(0,-6,()=>P(path,grad(-85,137,'#fffbed','#fff4de','#e6ebea'),2));
 P('M-142 20Q-92 -13 -53 11Q-16 -24 26 8Q75 -7 121 36H-99Q-135 38 -142 20Z','#c9dedc66');
 at(0,-6,()=>stitch(path,'#a2bac1',2,5),0,.93,.9)
}
function cotton(x,y,k){
 cameo('softCloud',330,220,puff,x,y,k,0,k,2.5)
}
function strings(){
 // Each string terminates at the center of a hanging shape.
 const a=sin(T*1.68)*.022*(1-go(19.1,20.5));
 const cord=(x,y,u,v)=>{L(x,y,u,v,'#58364f',5,2);L(x-1,y,u-1,v,'#ffdb88',2.4)};
 E(421,-541,38,14,'#49354f',5);E(421,-546,34,10,golden,3);
 cord(421,-541,421,-486);cord(421,-486,146,-415);cord(421,-486,704,-415);
 rod(126,-415,724,-415,11,'#ae552d');rod(126,-419,724,-419,4,'#ffda83');
 for(let [x,y,k,id] of [[152,-304,.69,0],[260,-329,32,1],[342,-349,20,1],[548,-330,24,1],[603,-365,15,1],[...sunXY,95,2],[432,-281,.50,3]]){
  let sx=x+(y+415)*sin(a*1.9+x*.005)*a*2;
  E(x,-417,7,7,pearl,2);if(id!==3||T<20.39)cord(x,-415,sx,y);
  if(!id)crescent(sx,y,k);
  if(id===1)star(sx,y,k,golden,a*4+.24,4);
  if(id===2)solar(sx,y,k);
  if(id===3&&T<20.39)cotton(sx,y,k)
 }
}
