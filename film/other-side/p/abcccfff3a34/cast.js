'use strict';
// The cast is built around a common pair of eye and shoulder pivots.
const navy='#142f42',dark='#452233',copper='#ad4726',salmon='#e86b41',skyBlue='#298b94';
const skins=['#ffc18a','#ae5c42','#f5a66c','#da8b58','#ffbe80','#864937','#ffca91'];
const shirts=['#f2a92f','#d84150','#267e94','#559562','#7f629e','#df7c27','#cc4635'];
function rod(x,y,u,v,w,c,d=4){
 at(x,y,()=>R(-w/2,-w/2,Math.hypot(x-u,y-v)+w,w,c,w/2,d),Math.atan2(v-y,u-x))
}
function eye(x,y,z=1,dx=0,dy=0,blink=0,wide=0){
 at(x,y,()=>{
  let h=(1-blink)*(31+wide*8)+1;
  if(h<4){stroke('M-24 0Q0 15 24 0',dark,5);return}
  E(0,0,27,h,ivory,3);
  g.save();g.beginPath();g.ellipse(0,0,27,h,0,0,TAU);g.clip();
  E(dx,dy,16,20,navy);E(dx,dy,11,15,'#14202a');E(dx+6,dy-8,5,6,'#fff');E(dx-4,dy+7,2,2,cream);g.restore()
 },0,z)
}
function capArt(){
 P('M-120 -68Q-142 -153 -37 -165Q91 -180 120 -87L86 -56Z',teal,8);
 P('M-57 -69Q-81 -141 -36 -163Q-12 -134 -9 -83Z','#298e82',3);
 P('M-36 -162Q92 -173 117 -88L86 -93Q67 -137 -36 -162Z','#47b59c');
 E(-31,-167,18,9,navy,4);R(-115,-96,226,30,navy,12,4);
 P('M-111 -74Q-10 -117 120 -91Q178 -73 146 -58L34 -59L-55 -54Z','#228979',7);
 stroke('M-61 -64Q55 -84 139 -66','#91dbaf',3)
}
function faceBase(id){
 let skin=skins[id];
 if(id===1||id===5){
  for(let i=0;i<14;i++)E(112*cos(i*.45),-37+110*sin(i*.45),50,54,id===1?'#382337':'#1c3145',6);
  E(7,-140,87,77,dark,7)
 }
 if(id===2||id===6){E(0,-39,123,99,ivory,6);E(0,53,106,108,'#fff4df',6)}
 for(let j of [-1,1]){
  E(j*111,19,28,33,skin,4);E(j*115,22,13,17,'#7a201f56');
  if(id===1||id===5)E(j*116,51,13,13,honey,3)
 }
 R(-108,-106,216,220,skin,81,7);
 if(id===0){
  for(let j of [-1,1]){E(j*102,-39,23,52,copper,5);R(j*98-11,-51,24,54,copper,8)}
  capArt()
 }
 if(id===1||id===5){
  for(let i=0;i<6;i++)E(-85+i*33,-98+19*cos(i),38,37,id===1?'#432131':navy,5);
  if(id===1){bloom(83,-124,43,1);bloom(41,-117,25,3)}
  else{R(-123,-130,249,32,'#e99f21',12,6);E(-93,-132,25,24,rose,4)}
 }
 if(id===2||id===6){
  for(let j=0;j<6;j++)E(-100+j*39,-96-21*sin(.65*j),36,34,'#fff3d6',3);
  for(let j of [-1,1])E(j*88,-55,20,46,'#fff3d6',4)
 }
 if(id===3||id===4){
  P('M-105 -1Q-171 -135 -31 -146Q56 -122 113 -166Q145 -35 -69 -72L-91 0Z',id===3?dark:copper,6);
  stroke('M-64 -104Q14 -67 84 -122','#ffd16e57',7)
 }
 for(let j of [-1,1]){E(74*j,42,24,13,'#cd303059');for(let k=0;k<3;k++)E(j*(61+k*11),40+k%2*6,2.7,2.7,'#a64032')}
}
function face(id,x,y,z,turn=0,a=0,wide=0){
 at(x,y,()=>{
  cameo('portrait'+id,400,466,()=>faceBase(id),0,0,1,0,1,1.44);
  const blink=pulse(3.33+id*.18,3.5+id*.18)+pulse(8.44+id*.49,8.62+id*.49)+pulse(15.74+.42*id,15.94+.42*id)+pulse(23.8+.52*id,24+.52*id)+pulse(27.7+.34*id,27.91+.34*id);
  at(turn*34,0,()=>{
   for(let j of [-1,1]){
    let xx=j*(45-9*turn);
    eye(xx,-4,.98-j*turn*.14,turn*9+5*sin(T*3.2+id),turn?-5:4,blink,wide);
    at(xx,-44-13*wide,()=>stroke('M-19 1Q-3 -12 18 1',id===0?copper:id===2?ivory:dark,8),j*(.14-wide*.3))
   }
   if(id===1||id===4){
    for(let j of [-1,1])at((44-turn*7)*j,-5,()=>{
     stroke('M-35 -30L46 -37Q39 40 -4 35Q-38 31 -35 -30Z',id===1?'#be2034':navy,8);
     L(-17,-18,-5,-20,'#ffffffcd',4)
    },0,j,1);
    L(-8,-14,8,-14,dark,6)
   }
   if(wide>.3)E(0,73,11+9*wide,10+12*wide,dark,3);
   else{P('M-32 63Q1 79 38 59Q24 109 -15 93Z',dark,2);P('M-29 65Q0 78 35 62L26 75Q4 85 -22 76Z',ivory);E(4,88,13,5,'#e75652')}
   if(id===0||id===2||id===3)for(let j of [-1,1])at(0,44+sin(T*8)*2-wide*8,()=>{
    P('M-4 9Q10 -20 47 0Q63 13 76 -2Q68 33 38 31Q3 29 -4 9Z',id===0?copper:id===2?ivory:dark,6);
    stroke('M14 8Q37 3 48 17','#ffffff30',3)
   },j*wide*.09,j,1);
   E(4*turn,26,20,16,id===1||id===5?'#a85337':'#ec8751',5);E(5*turn-6,21,6,3,'#fff1bb80')
  })
 },a,z)
}
function binoculars(x,y,z,a=0,front=true){
 at(x,y,()=>{
  R(-85,-16,170,31,navy,9,4);R(-17,-24,34,41,teal,7,3);
  for(let j of [-1,1])at(j*54,0,()=>{
   if(front){
    E(0,0,53,54,navy,8);E(0,0,45,46,teal,4);E(0,0,39,39,grad(-39,78,'#051d34','#07939e'),3);
    E(0,0,29,29,'#082d43');E(-13,-15,12,9,'#f4ffe9d9');E(9,14,5,5,pool);
    stroke('M-21 22Q-7 35 14 26','#45c7c7',3)
   }else{
    R(-26,-58,52,124,navy,11,4);R(-29,-46,58,37,'#16767a',7,3);R(-36,11,72,62,'#1d4c53',9,4);R(-36,56,72,17,navy,4,2);R(-34,26,68,8,honey,3)
   }
  },j*.06)
 },a,z)
}
function paw(x,y,c,j=1){
 at(x,y,()=>{for(let k=-1;k<=1;k++)R(k*18-10,-13,21,37-6*Math.abs(k),c,11,4)},j*.05)
}
function puppy(x,y,z){
 at(x,y,()=>{
  R(-79,27,160,156,ivory,47,6);R(-84,71,169,27,'#cf3040',8,5);E(0,108,16,16,honey,4);
  at(0,0,()=>{
   for(let j of [-1,1])at(j*67,-63,()=>R(-22,-4,74,153,'#702d22',38,8),j*(-.38+.16*sin(T*9)),j,1);
   R(-91,-103,182,186,'#ffdda1',66,7);E(-46,-23,43,61,copper,2);
   P('M-11 -100L12 -100L23 15L-23 16Z',ivory);
   for(let j of [-1,1])eye(j*42,-17,.74,6*sin(T*6),6,pulse(16.19,16.36));
   E(0,51,36,30,dark);R(-16,50,32,42+7*sin(20*T),'#f26973',18,3);
   E(-27,32,36,26,ivory,5);E(24,32,36,26,ivory,5);R(-23,8,46,28,navy,13,5);E(-9,15,8,4,cream)
  },.18*sin(T*3.8))
 },0,z)
}
function shirt(id){
 R(-39,-157,78,78,skins[id],15,2);
 R(-106,-125,212,225,shirts[id],57,6);
 if(id===0){
  for(let j=0;j<5;j++)L(-96,-55+j*32,96,-55+j*32,'#ffe29b',6);
  for(let j of [-1,1]){
   R(63*j-12,-114,24,201,navy,3,4);
   R(63*j-15,12,30,24,cream,4,3);
   at(0,0,()=>P('M0 -91L46 -129L79 -109L42 -58Z','#fff3cc',4),0,j,1)
  }
  for(let j of [-1,1])L(0,20,j*47,-120,navy,6,2);
 }else{
  for(let j of [-1,1])at(0,0,()=>P('M0 -93L45 -130L76 -101L33 -58Z',cream,5),0,j,1);
  for(let j=0;j<4;j++)E(0,-59+36*j,7,7,cream,2)
 }
}
function sprinter(x,y,z,id,stride,speed,signal=0,point=0){
 const s=skins[id], c=shirts[id],bounce=Math.abs(cos(stride))*42*speed;
 at(x,y,()=>{
 E(0,4,144-1.2*bounce,19,'#19333e52');
 for(let j of [-1,1]){
  let phase=stride+(j<0?PI:0),k=sin(phase)*speed,lift=Math.max(0,cos(phase))*speed;
  let hipX=j*39,hipY=-199-bounce,footX=hipX+149*k,footY=-25-84*lift;
  let mid=hipX+86*k+81*lift,midY=-105-bounce-57*lift;
  let pants=j===1?'#244457':navy;
  rod(hipX,hipY,mid,midY,77,pants);rod(mid,midY,footX,footY,63,pants);
  at(footX,footY,()=>{
   R(-34,-22,112,41,id===1?teal:'#ac352a',17,6);R(-34,8,115,17,cream,6,3);L(10,-15,6,0,cream,5);L(24,-14,20,0,cream,5)
  },-.42*k)
 }
 at(0,-288-bounce,()=>{
  let run=sin(stride)*speed;
  let backX=-119+88*run,backY=-88+117*speed;
  let fx=mix(backX+93, -301,point),fy=mix(backY-86,-280,point);
  rod(-63,-64,backX,backY,61,c);
  rod(backX,backY,fx,fy,42,s);E(fx,fy,30,30,s,4);
  if(point>.2)rod(fx,fy,fx-75*point,fy-22*point,20,s);
  cameo('chest'+id,276,338,()=>shirt(id),0,0);
  face(id,10,-213,.97,1,-.13-.08*speed);
  if(!id)binoculars(20+23*speed*sin(stride),24-bounce*.72,.74,run*.33,false);
  let ex=132-96*run,ey=35+30*run;
  let hx=mix(131-145*run,-16+212+56*sin(14*T),signal),hy=mix(54-148*speed,-217+12*sin(15*T),signal);
  ex=mix(ex,162,signal);ey=mix(ey,-59,signal);
  rod(72,-72,ex,ey,65,c);rod(ex,ey,hx,hy,44,s);
  E(hx,hy,28,32,s,4);
  if(signal>.4)for(let i=-1;i<=1;i++)rod(hx+16*i,hy,hx+24*i+18*sin(T*14),hy-46,14,s,1)
 },.22*speed+.02*cos(T*4));
 },0,z)
}
