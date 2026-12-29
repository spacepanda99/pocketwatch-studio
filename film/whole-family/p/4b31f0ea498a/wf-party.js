// Six cut-paper puppets. The two halves of the table share a local ground
// line, so the entire vignette can also fold out of the invitation.
const picnic = (() => {
 const plum='#372037',creamPaper='#fff2cf',gold='#ffb82e',mint='#62cabb',
       wood='#ab5834',darkWood='#693835',red='#db3a39',green='#087c72';
 const guests=[
  {skin:'#ba7045',hair:'#351f2b',shirt:'#068777'}, // flower print
  {skin:'#edac78',hair:'#fff1d8',shirt:'#f9ad31'}, // bow tie
  {skin:'#ffd0a2',hair:'#e8dcd4',shirt:'#cc4771'}, // pearls
  {skin:'#ffbf8c',hair:'#ab411d',shirt:'#c9392e'}, // curls
  {skin:'#965032',hair:'#301d28',shirt:'#ffb926'}, // puffs
  {skin:'#c57b52',hair:'#402538',shirt:'#3279c1'}  // ball cap
 ];
 function line(path,c,w=2){
  g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke(new Path2D(path))
 }
 function ring(x,y,w,h,c,d){
  g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);g.lineWidth=d;g.strokeStyle=c;g.stroke()
 }
 function flower(x,y,r,c=creamPaper){
  for(let j=0;j<5;j++)at(x,y,()=>E(0,-r*.52,r*.31,r*.5,c),j*TAU/5);
  E(x,y,r*.31,r*.31,gold)
 }
 function bow(x,y,c,a){
  at(x,y,()=>{
   P('M0 0 Q-22 -19 -18 3 Q-18 17 0 4 Q20 17 18 -2 Q18 -17 0 0Z',c,3);
   E(0,2,5,6,c,2)
  },a)
 }
 function lens(x,y,w,h,c=plum){
  E(x,y,w,h,'#fffce324');ring(x,y,w,h,c,3.7);
  line('M'+(x-w*.65)+' '+y+' q1 -6 6 -7','#ffffffa8',2.6)
 }
 function eye(x,y,closed){
  at(x,y,()=>{
   if(closed)line('M-5 1 Q0 -6 6 0',plum,3.6);
   else {E(1,0,4.4,6.2,plum);E(2,-2,1.65,2,ivory)}
  })
 }
 function face(i,closed){
  let {skin,hair}=guests[i],profile=i>1;
  // All features are set off centre, towards the person across the table.
  E(0,0,45,48,skin,5);
  if(i===3){
   P('M-38 -9 Q-19 21 9 13 Q27 9 45 14 L42 37 Q33 58 7 54 Q-35 52 -38 -9Z',hair,3);
   for(let j=0;j<4;j++)L(-12+j*7,36+j,-8+j*7,42+j,'#7b2821',2)
  }
  if(i===0){
   P('M-44 13 C-63 -41 -19 -63 17 -51 Q48 -46 45 -18 Q30 -17 9 -37 Q9 -20 -30 -10Z',hair,4);
   line('M-40 -13 Q-37 -45 1 -49','#783b34',3);
   line('M-46 -1 Q-42 -48 -4 -52',gold,8);
   bow(-31,-43,'#ffbd30',-.55)
  }
  if(i===1){
   P('M-43 9 Q-57 -35 -21 -43 Q-14 -26 -30 -15 L-31 8Z',hair,3);
   P('M-26 -38 Q-10 -61 25 -51 Q42 -48 42 -61 Q54 -36 30 -33 Q3 -30 -26 -38Z',hair,3);
   line('M-5 -43 Q23 -36 35 -45','#ccaba0',2)
  }
  if(i===2){
   E(-29,-46,27,24,'#c6b3b8',4);
   line('M-45 -48 Q-33 -69 -11 -50','#fff0dc',3);
   line('M-46 -28 Q-34 -40 -19 -38',red,7);
   P('M-41 24 C-72 -32 -14 -81 34 -42 Q45 -33 44 -24 Q28 -22 19 -33 Q8 -13 -19 -9 L-28 23Z',hair,4);
   line('M-43 -8 Q-39 -43 3 -46','#fff8e7',3);
   line('M-34 -14 Q-2 -27 4 -39','#ae939f',2.5)
  }
  if(i===3){
   for(let j=0;j<10;j++)E(-40+8.6*j,-19-24*sin(.35*j),14,15+(j%3)*2,hair,2);
   for(let j=0;j<5;j++)E(-39+j*17,-29-13*sin(.8*j),14,13,'#c65422',2);
   at(2,-48,()=>{
    L(-38,2,40,2,plum,5);
    for(let x of [-9,21]){R(x-12,-6,25,18,'#133844',7,2);L(x-7,4,x-1,-2,mint,3)}
   },.13)
  }
  let ex=profile?-14:-34;
  E(ex,6,10,12,skin,2);E(ex-1,6,5,6,'#ba583a85');
  if(!i)ring(ex,21,8,11,gold,4);
  if(i===2){E(ex,16,6,6,ivory,2);E(ex-2,14,2,2,'white')}
  let x=profile?28:4;
  line('M'+(x-6)+' -14 q5 -5 12 -2',i===1||i===2?'#fff4d7':hair,4);
  eye(x,-3,closed);
  if(!profile){eye(34,-5,closed);line('M29 -17 q5 -4 10 0',i?creamPaper:hair,3.5)}
  E(profile?9:-10,13,10,5,'#e9534699');
  E(profile?44:22,6,profile?9:6,6,skin,2);
  if(i===1||i===2){
   let frames=i===1?'#2b3944':'#852143';
   L(ex+5,0,x-13,-5,frames,3);
   lens(x,-4,14,14,frames);
   if(i===1){lens(37,-5,11,13,frames);L(18,-5,26,-6,frames,3)}
  }
  at(profile?29:18,i===1?24:19,()=>{
   P('M-13 -3 Q1 1 13 -5 Q10 12 1 12 Q-9 11 -13 -3Z',plum);
   P('M-10 -2 Q1 1 11 -4 L9 0 Q0 5 -8 1Z',ivory);
   E(2,8,5,2.5,'#fc7463')
  },i===2?-.18:0);
  if(i===1)P('M21 12 Q11 7 -4 18 L-12 17 Q0 32 21 20 Q31 29 47 18 Q36 17 29 12Z',hair,3)
 }
 function shirt(i){
  let {shirt,skin}=guests[i];
  P('M-57 129 L-55 38 Q-54 7 -16 2 L17 2 Q49 4 53 32 L60 129Z',shirt,5);
  P('M-57 129 L-53 33 L-22 123Z','#40133031');
  R(-12,-24,26,44,skin,10,3);
  if(i===0){
   for(let [x,y,r] of [[-28,28,8],[-4,62,10],[29,41,9],[17,89,9],[-34,84,8],[-9,106,6]])flower(x,y,r);
   line('M-19 6 Q-1 54 24 8',gold,3);E(3,32,5,6,gold,1)
  }
  if(i===1){
   for(let x of [-31,33]){L(x,12,x+1,107,'#224653',12,2);R(x-6,42,13,8,'#e19a4c',2,1)}
   P('M-21 1 L1 15 L22 1 L21 29 L1 20 L-16 29Z',ivory,2);
   bow(3,19,red,.03);for(let y of [43,63,83])E(4,y,3,3,wood)
  }
  if(i===2){
   for(let j=0;j<8;j++)E(-15+j*6,9+21*sin(j*.41),4.2,4.2,ivory,1);
   flower(-28,27,11,'#ffc458')
  }
  if(i===3){
   for(let x=-35;x<49;x+=23)L(x,20,x,107,'#771f363d',10);
   for(let y=35;y<100;y+=24)L(-47,y,51,y,'#ffcb846e',7);
   P('M-12 4 L19 34 L25 5 L20 52Z',ivory,2);
   P('M-21 4 L-17 29 L16 39Z M25 3 L23 38 L40 16Z','#ff6640',3)
  }
 }
 function hand(x,y,skin,angle=0){
  at(x,y,()=>{
   R(-13,-9,25,21,skin,9,2);
   L(-6,-4,3,-12,skin,8,1);
   for(let y of [0,5])L(6,y,10,y,'#7a372657',1.3)
  },angle)
 }
 function reach(i,x,y,u,v,h,k){
  let {shirt,skin}=guests[i];
  L(x,y,u,v,shirt,31,4);
  L(mix(x,u,.57),mix(y,v,.57),mix(x,u,.84),mix(y,v,.84),i===3?'#ec6833':creamPaper,32,2);
  L(u,v,h,k,skin,21,3);
  hand(h,k,skin)
 }
 function lemonade(){
  P('M-16 -37 L16 -37 L12 1 Q0 6 -12 1Z','#fffcdfbc',3);
  P('M-13 -29 L13 -29 L10 -2 L-10 -2Z','#ffac16');
  E(0,-36,16,4,'#fffad7',1);E(0,-35,13,2,'#ffda62');
  R(-9,-28,8,8,'#fff8c8ac',2);R(1,-22,8,7,'#fff8c8ac',2);
  L(-11,-30,-9,-5,'#ffffffbd',2.5)
 }
 function burger(){
  R(-30,-12,60,14,'#ef973a',7,2);
  R(-32,-20,64,12,'#642821',6,2);
  P('M-33 -23 H33 L16 -11 L4 -18 L-9 -12Z',gold,1);
  R(-30,-27,60,8,red,3,2);
  for(let j=-3;j<=3;j++)E(9*j,-28+sin(j*4)*2,8,5,'#78aa32',1);
  P('M-32 -30 C-31 -58 30 -58 32 -30 Q0 -26 -32 -30Z','#f39532',3);
  for(let j=-2;j<=2;j++)L(j*10-2,-38-5*cos(j*2),j*10+1,-40-5*cos(j*2),creamPaper,2)
 }
 function melon(){
  P('M-38 -31 H38 C31 14 -31 14 -38 -31Z','#167151',3);
  P('M-34 -31 H34 C25 7 -25 7 -34 -31Z','#daeb91');
  P('M-31 -31 H31 C22 1 -22 1 -31 -31Z','#ff4546');
  for(let j=-2;j<=2;j++)E(9*j,-17-Math.abs(j)*3,1.8,3,plum)
 }
 function pitcher(){
  line('M-19 -56 C-54 -64 -43 -17 -22 -17','#ffeec8',7);
  P('M-22 -71 L34 -71 L21 -55 Q31 -4 22 0 Q0 7 -23 0 Q-28 -8 -20 -56Z','#fffcdfa6',4);
  P('M-20 -49 L18 -49 Q27 -4 19 -3 Q0 1 -20 -3Z','#fba31d');
  E(0,-49,19,4,'#ffdb40');
  for(let [x,y] of [[-7,-41],[8,-22]]){E(x,y,11,11,'#fff7cf',1);E(x,y,9,9,'#ffcc22');for(let a=0;a<6;a++)L(x,y,x+9*sin(a*1.05),y+9*cos(a*1.05),ivory,1)}
  L(-16,-57,-18,-12,'#fff8dae0',4);L(-22,-71,33,-71,ivory,4)
 }
 function plate(x,y,s=1){
  at(x,y,()=>{E(0,1,43,14,ivory,4);ring(0,0,36,10,green,2);E(0,0,30,7,'#ebceae')},0,s)
 }
 function feast(){
  for(let s of [-1,1]){
   plate(s*115,-47,.88);plate(s*231,0,.92);plate(s*103,55);
   at(s*193,-24,lemonade,0,.82);
   at(s*62,39,()=>{R(-10,-10,21,22,green,2,2);L(-6,-8,-6,9,ivory,2);L(5,-8,5,9,ivory,2)},.25*s)
  }
  at(-138,-41,melon,-.12,.71);at(112,-45,burger,0,.75);
  at(0,-36,()=>{
   for(let [x,y,c] of [[-28,-58,ivory],[5,-69,gold],[26,-49,ivory],[-6,-47,'#fb7144']]){
    L(0,-21,x,y,'#31863b',3);
    E(x,y,11,11,'#64333a38',2);flower(x,y,14,c)
   }
   P('M-12 -35 H12 Q11 -28 17 -20 L16 -2 Q1 3 -16 -2 L-17 -19 Q-11 -28 -12 -35Z',green,3);
   L(-13,-34,13,-34,mint,4);L(-15,-12,15,-12,mint,4)
  });
  at(-81,16,pitcher);
  plate(4,11,1.43);at(-16,11,burger,-.04,.94);at(27,17,burger,.09,.85);
  at(108,16,()=>{
   for(let j=0;j<11;j++)E(-27+j*5,-23+6*cos(4*j),10,10,['#649f31','#e63125','#abc934','#ffe79b'][j%4],1);
   P('M-40 -24 Q-32 4 0 1 Q32 4 40 -24Z',green,4);
   L(-38,-23,38,-23,mint,5);L(-28,-12,28,-12,ivory,3)
  });
  plate(0,62,1.05);at(-11,59,melon,-.25,.78);at(13,64,melon,.2,.73);
  at(-218,3,burger,.04,.68);
  at(206,30,lemonade,0,.84)
 }
 function table(){
  E(0,137,302,53,'#261b2670',6);
  for(let s of [-1,1])L(s*159,52,s*172,156,darkWood,30,4);
  const skirt=new Path2D('M-296 0 C-270 108 270 108 296 0 L305 79 C294 97 271 101 251 96 Q229 121 199 113 Q164 140 125 127 Q101 149 44 138 Q0 154 -44 138 Q-101 149 -125 127 Q-164 140 -199 113 Q-229 121 -251 96 Q-271 101 -294 94Z');
  fill(skirt,'#fff0d6',5);
  g.save();g.clip(skirt);
  for(let x=-300;x<300;x+=38)R(x,0,19,152,'#ce263973');
  for(let y=23;y<115;y+=38)line('M-304 '+y+' C-234 '+(y+104)+' 234 '+(y+104)+' 304 '+y,'#cf33396e',19);
  for(let x of [-252,-198,-126,-44,44,126,198,252])at(x,0,()=>P('M0 10 L-17 154 L1 154Z','#69234540'));
  R(-308,0,616,154,grad(0,145,'#68223572','#6b284c47','#481c3624'));g.restore();
  const top=new Path2D();top.ellipse(0,0,296,82,0,0,TAU);
  fill(top,'#fff1ce',4);g.save();g.clip(top);
  for(let x=-300;x<300;x+=38)R(x,-85,19,170,'#ef47456e');
  for(let y=-90;y<86;y+=17)R(-302,y,604,8.5,'#e9343d63');
  g.restore();ring(0,0,296,82,'#ffe2b0',3);feast()
 }
 function toast(i,time){
  const {skin,hair}=guests[i];
  let up=ease(18.96+i*.09,19.61,time)-.8*ease(19.81,20.52,time);
  let nod=sin((time-19.35)*6+i*.6);
  if(!i)P('M-44 -211 Q-56 -201 -63 -94 Q-23 -68 32 -99 L34 -209Z',hair,4);
  at(0,-154,()=>shirt(i));
  at(4+6*up,-198+4*nod,()=>face(i,Math.abs(time-19.83-i*.24)<.07),-.06+.11*nod);
  reach(i,-40,-121,-60,-68,-24,-61);
  let x=mix(63,96,up),y=mix(-73,-148,up);
  reach(i,38,-123,58,-80-up*15,x-6,y-3);
  at(x,y,()=>{lemonade();hand(-9,-9,skin,-.15)},.19*up)
 }
 function chair(){
  for(let s of [-1,1]){
   L(s*36,-43,s*43,52,darkWood,11,2);
   L(s*40,-86,s*36,0,wood,12,2)
  }
  R(-52,-7,104,16,wood,6,3);
  for(let y of [-91,-65,-39]){R(-50,y,100,21,'#cc7140',5,3);for(let x of [-40,40])E(x,y+9,2.8,2.8,'#fdd299',1)}
 }
 function endSeat(i,time){
  let {skin,shirt:color}=guests[i];
  let laugh=sin(time*7+i),bite=ease(19.48,19.91,time)-ease(20.03,20.55,time);
  at(-35,84,chair,.09,.91);
  for(let j of [0,1])at(j*22,0,()=>{
   L(-15,57,52,65,j?'#263d56':'#122939',29,3);
   L(52,65,60,133,j?'#263d56':'#122939',26,3);
   R(45,121,51,22,i===2?wine:plum,10,3);R(46,138,51,6,ivory,2,1)
  });
  at(0,-85,()=>shirt(i));
  at(5,-136+4*laugh,()=>face(i,i===2?laugh<-.1:bite>.9),i===2?-.16+.1*laugh:.1+.13*bite);
  if(i===2){
   reach(i,-23,-44,-16,8,88,-4);
   let y=-72-10*laugh;
   reach(i,27,-54,52,-24,81,y);
   at(84,y,()=>{lemonade();hand(-8,-8,skin)},-.13)
  }else{
   let x=91-27*bite,y=-51-43*bite;
   reach(i,-26,-50,1,-4,x-21,y-6);
   reach(i,33,-47,75,-19,x+16,y-9);
   at(x,y,()=>{burger();hand(-24,-10,skin);hand(23,-11,skin)},.13*bite,.94)
  }
 }
 function kid(i,time){
  let girl=i===4,{skin,hair,shirt:color}=guests[i];
  let wave=ease(girl?18.97:19.22,19.69,time)-ease(19.96,20.58,time)*.63;
  let x=99-(girl?9:24)*wave,y=56-(girl?31:24)*wave;
  L(-4,113,59,137,'#264351',27,2);
  R(47,131,40,22,girl?red:green,10,3);L(47,151,88,151,ivory,6);
  R(-51,17,101,119,color,30,5);
  if(girl){
   for(let j=0;j<3;j++)for(let k=0;k<4;k++)flower(-33+k*20,48+j*19,6)
  }else{
   line('M-33 35 Q-5 52 32 36',ivory,5);
   P('M4 45 L-19 70 H-3 L-10 93 L21 60 H6 L19 45Z',gold,2)
  }
  reach(i,39,48,68+9*wave,83-20*wave,x-9,y);
  at(x,y,()=>{
   if(girl)melon();else lemonade();
   hand(-7,-4,skin)
  },(girl?.06:-.29)*wave);
  at(9+4*wave,-8+4*sin(6*time+i),()=>{
   E(0,0,47,46,skin,4);
   E(44,9,8,6,skin,2);eye(36,1,wave>.98);
   E(30,14,7,4,'#ee674a85');
   P('M-26 42 Q-59 24 -50 -17 Q-41 -62 7 -50 Q42 -46 45 -19 L27 -14 Q29 3 17 13 L8 33Z',hair,4);
   if(girl){
    for(let s of [-1,1])at(s*40-7,-34,()=>{
     E(0,0,27,26,hair,3);
     for(let j=0;j<9;j++)E(21*sin(j*.7),20*cos(j*.7),10,10,hair);
     bow(-s*13,18,'#ff6642',.34*s)
    });
    line('M-45 -13 Q-14 -13 -7 -48','#66333b',3);
    line('M-41 0 Q-13 -5 -5 -36','#66333b',3)
   }else{
    P('M-55 -6 Q-56 -62 2 -59 Q44 -56 48 -21 L46 -10Z',green,4);
    P('M-54 -6 Q-94 -2 -84 6 Q-53 13 -16 -7Z','#156057',3);
    line('M-47 -14 Q-37 -50 -3 -57 M-3 -57 Q10 -51 16 -15',mint,2.4);
    R(19,-21,27,9,plum,4);R(24,-15,22,5,mint,2);E(-3,-59,7,5,gold,2)
   }
   E(13,13,9,12,skin,2);E(12,14,4,6,'#7a32264d');
   if(girl)E(13,23,4,4,gold,2)
  },-.06-.12*wave);
  at(-8,143,chair,-.06,1.04)
 }
 function group(time,pop){
  function rise(delay,x,base,dir,scale,fn){
   let k=ease(delay,delay+.42,pop);
   if(k>0)at(x,base,()=>at(0,-base,fn),0,dir*scale,scale*k*(1+.17*sin(PI*k)))
  }
  for(let s of [-1,1])rise(s<0?.04:.1,112*s,45,-s,1,()=>toast(s<0?0:1,time));
  rise(0,0,155,1,1,()=>layer('feast',-330,-130,660,335,()=>at(330,130,table),2));
  for(let s of [-1,1])rise(s<0?.18:.26,325*s,145,-s,1,()=>endSeat(s<0?2:3,time));
  for(let s of [-1,1])rise(s<0?.32:.42,173*s,190,-s,.97,()=>kid(s<0?4:5,time));
  let flash=sin(PI*ease(19.57,19.96,time));
  if(flash>0)at(0,-196,()=>{
   for(let j=-1;j<=1;j++)at(0,0,()=>L(0,-3,0,-20,'#fff4a2',4,2),j*.76)
  },0,flash)
 }
 return {group}
})();
function familyTable(time,pop){
 at(950,661,()=>{
  alpha(pop,()=>E(0,135,425,61,'#20142c55',6));
  picnic.group(time,pop)
 })
}
function invitationPicnic(){
 layer('partyFold',-111,-174,340,164,()=>at(170,89,()=>picnic.group(19.72,1),0,.355),1.85)
}
