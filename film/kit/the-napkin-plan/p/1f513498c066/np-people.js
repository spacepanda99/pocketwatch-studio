// np-people.js: Mom and her daughter, cut-paper puppets in the same build as Dad (wf-dad.js): every limb is a card strip glued at a paper joint,
// one hair piece behind the head and one fringe piece over it, sleeves glued over arms. Feet at (0,0); they face right unless mirrored.
const momSkin='#c98a5e',momSkin2='#b37449',momHair='#3a2320',momTop='#3c9a7f',momJeans='#33506e';
function flat(x,y,a,c){at(x,y,()=>{P('M-22 -18 Q-24 0 -16 4 H50 Q64 2 60 -8 Q50 -20 18 -20Z',col(c),4);R(-18,0,80,7,col('#7a3b2a'),3,2)},a)}
function momLegs(walk,amp=.42,lift=1){
 for(let j of [-1,1]){let ph=walk+(j<0?PI:0),sw=Math.sin(ph)*amp,up=Math.max(0,Math.cos(ph))*22*lift;
  let fx=sin(sw)*290,fy=-up;
  limb(j*6,-318,fx,fy-24,150,-1,momJeans,'#2a4560',50,40,j<0?5:6);flat(fx,fy-22,-.12*sw,'#e8775a')}
}
function momHead(mood=1,look=0){
 // hair: one piece hangs behind the head and down to the shoulders
 P('M-62 -660 Q-80 -560 -58 -500 Q-10 -486 22 -500 Q40 -560 30 -660Z',col(momHair),6);
 R(-6,-578,40,48,col(momSkin2),14,3);
 at(0,0,()=>{
  E(14,-626,62,68,col(momSkin),7);E(74,-612,15,13,col(momSkin),3);
  E(-14,-622,12,17,col(momSkin2),3);E(-14,-604,5,5,col(honey),2);
  let lid=mood===2?.7:0;
  if(mood===2){g.beginPath();g.arc(44,-636,8,PI*1.1,PI*1.9);g.strokeStyle=col('#282127');g.lineWidth=4;g.stroke()}
  else{E(44,-638,6.5,8.5,col('#282127'));E(46,-641,2.2,2.6,ivory)}
  L(32,-660,58,-664,col('#3a2320'),5);
  if(mood>0){g.beginPath();g.moveTo(40,-574);g.quadraticCurveTo(56,-558,72,-574);g.strokeStyle=col('#8a3a2a');g.lineWidth=4;g.lineCap='round';g.stroke()}
  else L(44,-570,68,-572,col('#8a3a2a'),4);
  E(52,-602,12,7,'#f0807055');
  // fringe: one cut piece glued over the top of the head, tucked behind the ear
  P('M-50 -650 Q-40 -704 18 -700 Q74 -694 80 -644 Q60 -672 22 -668 Q-6 -660 -20 -628 Q-34 -628 -50 -650Z',col(momHair),5);
  P('M-36 -676 Q0 -700 40 -690 Q6 -686 -24 -664Z','#ffffff18')
 },look)
}
function momTorso(){
 P('M-56 -548 Q-82 -440 -70 -318 L80 -318 Q100 -430 64 -548 Q4 -566 -56 -548Z',col(momTop),9);
 P('M-56 -548 Q-82 -440 -70 -318 L-26 -318 Q-50 -440 -30 -552Z','#00203a1c');
 P('M-10 -556 Q22 -530 48 -556Z',col('#2f7d6b'),2);
 R(-70,-336,150,20,col('#2f7d6b'),6,3)
}
// pose: {walk, amp, lift, lean, hands:[[x,y],[x,y]] (back, front), mood, look, behind, front, carry}
function mom(x,y,s,pose){
 at(x,y,()=>{
  let walk=pose.walk||0,bob=-Math.abs(cos(walk))*7*(pose.amp??.42)/.42;
  momLegs(walk,pose.amp??.42,pose.lift??1);
  at(0,bob,()=>{at(0,-318,()=>{g.translate(0,318);
   let sh=[24,-520],hb=pose.hands[0],hf=pose.hands[1];
   limb(sh[0]-26,sh[1]+6,hb[0],hb[1],118,1,momTop,momSkin,46,32,5);E(hb[0],hb[1],17,16,col(momSkin),3);
   if(pose.behind)pose.behind();
   momTorso();momHead(pose.mood??1,pose.look||0);
   if(pose.carry)pose.carry();
   if(pose.heart>0){ // hand laid on her heart: elbow low and back, open hand with its fingers on the chest
    let k=pose.heart,ex=mix(-41,-18,k),ey=mix(-423,-398,k),hx=mix(30,38,k),hy=mix(-330,-458,k);
    cuffD(sh[0]+8,sh[1]+4,ex,ey,momTop,48,7);cuffD(ex,ey,hx,hy,momSkin,34,7);
    at(hx,hy,()=>{for(let i=0;i<4;i++)R(0,-19+i*9.5,40-Math.abs(i-1.3)*5,9,col(momSkin),4.5,2);E(2,0,18,19,col(momSkin),3);R(-2,-30,11,24,col(momSkin),5,2)},-.42*k)}
   else{limb(sh[0]+8,sh[1]+4,hf[0],hf[1],118,1,momTop,momSkin,48,34,7);E(hf[0],hf[1],18,17,col(momSkin),4)}
   if(pose.front)pose.front()
  },pose.lean||0)})
 },0,s,Math.abs(s))
}
// ------------------------------------------------------------ the daughter (about seven): puffs of hair, yellow top, coral pinafore
const kidSkin='#a96d45',kidSkin2='#935c39',kidHair='#2a1a16';
function kidLegs(walk,amp=.5,lift=1,sitting=0){
 for(let j of [-1,1]){let ph=walk+(j<0?PI:0),sw=Math.sin(ph)*amp,up=Math.max(0,Math.cos(ph))*18*lift;
  let fx=sin(sw)*190,fy=-up;
  if(sitting){fx=150+sitting*20*j;fy=-120+sitting*(-40-12*j)}
  limb(j*5,-196,fx,fy-18,100,sitting?1:-1,kidSkin,kidSkin,30,26,j<0?4:5);
  R(fx-14,fy-44,28,22,col(ivory),6,2);
  at(fx,fy-20,()=>{P('M-18 -14 Q-20 2 -12 6 H40 Q50 4 46 -6 Q38 -16 12 -16Z',col('#d6402e'),3);R(-14,2,58,6,col('#7a2a1e'),3,1)},sitting?-.5:-.1*sw)}
}
function kidHead(mood=1,look=0,open=0){
 at(0,-418,()=>{
  E(-58,-46,36,34,col(kidHair),5);E(48,-62,34,32,col(kidHair),5); // two puffs, each its own round
  E(0,0,62,64,col(kidSkin),7);E(60,10,13,12,col(kidSkin),3);E(-24,4,11,15,col(kidSkin2),3);
  P('M-56 -18 Q-58 -64 4 -66 Q60 -64 58 -24 Q40 -46 6 -46 Q-30 -46 -56 -18Z',col(kidHair),4);
  R(-50,-40,22,10,col('#f2b134'),4,2);
  E(32,-6,6,8,col('#282127'));E(34,-9,2,2.4,ivory);
  if(open){P('M24 24 Q38 40 54 24 Q40 30 24 24Z',col('#8a2a20'),1)}
  else{g.beginPath();g.moveTo(26,22);g.quadraticCurveTo(40,36,54,22);g.strokeStyle=col('#7a2a1e');g.lineWidth=4;g.lineCap='round';g.stroke()}
  E(42,14,10,6,'#f0807066')
 },look)
}
function girl(x,y,s,pose){
 at(x,y,()=>{
  let walk=pose.walk||0,bob=pose.sitting?0:-Math.abs(cos(walk))*6*(pose.amp??.5)/.5+(pose.hop||0);
  if(!pose.sitting)kidLegs(walk,pose.amp??.5,pose.lift??1);
  at(0,bob,()=>{
   if(pose.sitting)kidLegs(0,0,0,1);
   let sh=[10,-326],hb=pose.hands[0],hf=pose.hands[1];
   limb(sh[0]-14,sh[1]+4,hb[0],hb[1],76,1,'#f2b134',kidSkin,30,22,4);E(hb[0],hb[1],12,11,col(kidSkin),3);
   if(pose.behind)pose.behind();
   P('M-42 -340 Q-56 -270 -62 -190 L66 -190 Q58 -270 44 -340 Q0 -352 -42 -340Z',col('#f2b134'),7);
   P('M-40 -292 L44 -292 L70 -176 Q4 -160 -66 -176Z',col('#e8775a'),6);
   for(let k of [-1,1])L(k*30,-340,k*26,-292,col('#e8775a'),9,2);
   E(-8,-250,7,7,col(ivory),1);
   R(-12,-364,26,28,col(kidSkin2),10,3);
   kidHead(pose.mood??1,pose.look||0,pose.open);
   if(pose.carry)pose.carry();
   limb(sh[0]+6,sh[1]+4,hf[0],hf[1],76,1,'#f2b134',kidSkin,32,24,6);E(hf[0],hf[1],13,12,col(kidSkin),3);
   if(pose.front)pose.front()
  })
 },0,s,Math.abs(s))
}
// A hand coming in from the edge of the picture (Mom's, in the time lapse and the first-person shots). Points along +x.
function reachArm(x0,y0,x1,y1,w=70,sleeve=momTop,skin=momSkin){
 cuff(x0,y0,x1,y1,sleeve,w,8);
 let a=Math.atan2(y1-y0,x1-x0);at(x1,y1,()=>{R(-10,-w*.42,w*.62,w*.84,col(skin),w*.3,4);for(let k=0;k<4;k++)R(w*.4,-w*.38+k*w*.2,w*.5-k*w*.05,w*.2,col(skin),w*.1,2)},a)
}
