// ------------------------------------------------------------ shot 2: the crew mows (Saturdays Back's mower, new backdrop: the fence and the shaggy hedge)
function fenceStrip(){
 R(0,0,2600,140,grad(0,140,'#8fd0d6','#d6ecd9'));
 for(let i=0;i<14;i++)bush(17+i%4,i*200-40,150,320,190,i%2?cool:greens);
 R(0,60,2600,16,'#9c6b3d',2,4);
 for(let x=0,i=0;x<2600;x+=58,i++){let h=40+6*hash(i);P('M'+x+' '+(h+18)+' L'+(x+26)+' '+h+' L'+(x+52)+' '+(h+18)+' V520 H'+x+'Z',i%3===1?'#c6965e':i%3?'#cf9f66':'#c39058',4);L(x+14,h+50,x+14,510,'#b5844f',2)}
 R(0,300,2600,18,'#9c6b3d',2,4);
 for(let i=0;i<9;i++){let m=[0,1,2,3,4,10,11,12,13][i];bush(m,160+i*292,600,380,470+40*hash(i*3),m%2?cool:greens)}
 for(let i=0;i<30;i++)weedClump(60+i*88+30*hash(i),598+12*hash(i*2),.5+.2*hash(i*7),i+40)
}
function mowTall(){return bake('mowTall',2600,400,()=>{let pts=[];for(let i=0;i<5200;i++)pts.push([hash(i*3.3)*2600,140+hash(i*1.7)*260,i]);pts.sort((a,b)=>a[1]-b[1]);
 for(let [x,y,i] of pts){let k=(y-140)/260,h=(70+70*hash(i*11))*(.7+.5*k);blade(x,y,h,4+5*k,(hash(i*5)-.5)*h*.6,tallPal[Math.floor(hash(i*17)*6)],1.5+1.5*k);if(hash(i*23)<.012){let hx=x+(hash(i*5)-.5)*h*.5,hy=y-h*1.1;L(x,y,hx,hy,'#6c8f3a',3,1);if(i%2)daisy(hx,hy,13+6*k,'#ffbc21',i);else{E(hx,hy,15,15,'#fbf7ea',2);E(hx,hy,5,5,'#cdbf98')}}}})}
function mowShort(){return bake('mowShort',2600,400,()=>{
 R(0,0,2600,400,grad(0,400,'#8fb44c','#a9c75a'));R(0,140,2600,260,'#c6dc7a55');
 for(let i=0;i<3600;i++){flushEvery(60);let x=hash(i*3.3)*2600,y=8+hash(i*1.7)*392,h=(4+5*hash(i*4))*(.6+y/400);L(x,y,x+1.2,y-h,one(['#6c9a45aa','#b9d064aa','#88b14daa']),2.2+y/300)}})}
function bigMower(spin){
 // commercial walk-behind: two bars, a deck, a big rear wheel
 L(812,772,700,566,'#2b3b40',16,5);L(842,770,736,560,'#2b3b40',14,4);R(676,548,88,24,ink,10,4);L(700,600,740,596,'#8c9b98',6,2);
 R(868,664,150,100,'#2c3c42',18,7);R(880,646,126,28,'#45575c',12,3);R(892,684,70,12,'#6d8083',4,1);E(1000,700,10,10,honey,2);
 P('M780 760 Q790 730 860 728 L1080 730 Q1124 736 1126 790 L1126 846 L780 846Z','#1f6a5a',10);
 P('M786 758 Q796 740 860 740 L1078 742 Q1110 748 1114 770Z','#3c9a7f',1);R(788,812,336,14,honey,4,3);
 R(1088,780,40,30,'#173f3a',6,3);
 for(let [wx,wy,r] of [[830,850,52],[1092,866,30]])at(wx,wy,()=>{E(0,0,r,r,'#1c2f36',6);E(0,0,r*.62,r*.62,'#acbbaa',2);E(0,0,r*.26,r*.26,honey,1);L(cos(spin)*-r*.5,sin(spin)*-r*.5,cos(spin)*r*.5,sin(spin)*r*.5,ink,4)})
}
// Use ground travel in the puppet's coordinates. Each planted foot moves
// back exactly as fast as the lawn, then swings forward past the other foot.
function walkingPose(distance,step,lift){
 const phase=distance/step, rise=sin(PI*phase)**2;
 const feet=[0,1].map(side=>{
  const p=((phase+side)%2+2)%2;
  if(p<=1)return {x:step*(.5-p),up:0,angle:0};
  const u=p-1,arc=sin(PI*u);
  return {x:step*(ease(0,1,u)-.5),up:lift*arc,angle:.29*sin(TAU*u)*arc}
 });
 return {feet,bob:-lift*.22*rise}
}
function workBoot(x,y,a,front){
 at(x,y,()=>{
  const hide=front?'#a95730':'#793d27';
  P('M-46 -73H40L50 -50Q105 -48 111 -18V-10H-48Z',hide,6);
  R(-48,-80,89,19,front?'#cd7841':'#99512c',6,3);
  for(let i=0;i<3;i++)L(14+i*7,-56+i*9,47+i*7,-61+i*9,'#e1ad68',4);
  R(-51,-16,165,16,ink,6,3);
  R(-46,-4,45,7,ink,3)
 },a)
}
function crewLegs(pose){
 const {feet,floor}=pose;
 const length=(pose.restFloor-330-48+14)/2;
 feet.forEach(({x,up,angle},i)=>{
  const hip=i?-28:28,foot=x+hip*.55,y=floor-up;
  const cloth=i?'#215763':'#133c47';
  E(foot+24,floor+3,92-up*.55,10,'#172a2b38');
  limb(hip,329,foot,y-49,length,-1,cloth,cloth,105,86,6);
  workBoot(foot,y,angle,i)
 })
}
function crewStride(distance,step,baseY,ground,scale){
 const pose=walkingPose(distance/scale,step,66);
 pose.y=baseY+pose.bob*scale;
 pose.restFloor=(ground-baseY)/scale;
 pose.floor=pose.restFloor-pose.bob;
 return pose
}
function mowing(){
 let u=t-5.6,off=u*170,tq=quant(t);
 let z=1+.045*ease(5.6,9.2);
 at(800,450,()=>{g.translate(-800,-450);
  layer('mowBack',-off,-60,2600,620,fenceStrip);
  g.drawImage(mowShort(),-off*1.15,500,2600,400);
  g.save();g.beginPath();g.rect(1100,0,600,900);g.clip();g.drawImage(mowTall(),-off*1.15,560,2600,400);g.restore();
  // clippings thrown out the back
  for(let i=0;i<26;i++){let a=(tq*1.8+hash(i))%1,x=790-a*260-hash(i*3)*40,y=812-sin(PI*a)*120*hash(i*5)-a*20;alpha(1-a,()=>leaf(x,y,18,8,a*9+i,greens[2+i%4],1))}
  const stride=crewStride(off*1.15,176,232,856,.84),oy=stride.y;
  at(560,oy,()=>{
   let h1=[(700-560)/.84,(560-oy)/.84],h2=[(742-560)/.84,(556-oy)/.84];
   arm(50,97,h1[0],h1[1],true,false);
   worker(true,Math.abs(t-7.6)<.06,stride);
   arm(-44,123,h2[0],h2[1],true,true)
  },0,.84);
  bigMower(off*1.15/52);
  g.save();g.beginPath();g.rect(1124,0,600,900);g.clip();g.drawImage(mowTall(),-off*1.15,760,2600,400);g.restore();
 },0,z)
}
