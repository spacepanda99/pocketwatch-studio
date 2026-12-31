'use strict';
// Articulated cut-paper family. Feet anchor to the path, and the handhold
// is computed in stage coordinates, including each walker's change of scale.
const umber='#472430',hair='#613123',sienna='#ac5433',dadSkin='#df8954',peach='#f8af72',jaw='#ed985f',
      formal='#162f47',lapel='#25495a',suit='#244454',sun='#ffbf27',red='#b52332',cotton='#fffae9';
function bar(x,y,u,v,w,c,d=4){
 let len=Math.hypot(u-x,v-y);
 at(x,y,()=>R(-w/2,-w/2,len+w,w,c,w/2,d),Math.atan2(v-y,u-x))
}
function fleck(x,y,r,c=ivory){
 at(x,y,()=>{for(let j=0;j<5;j++)at(0,0,()=>E(0,-.61*r,.31*r,.58*r,c),j*TAU/5);E(0,0,.28*r,.28*r,honey)})
}
function posy(x,y,r=1){
 at(x,y,()=>{
 for(let i of [-1,1])foliage(0,4,41,i*1.34,i<0?1:2);
 bloom(0,0,28,1,.3);E(0,0,6,6,'#ac4c28',1)
 },-.21,r)
}
function eye(x,y,flip,blink,size=1){
 at(x,y,()=>{
 if(blink)stroke('M-12 -2Q-2 10 12 -2',umber,4);
 else{
 E(0,0,8.3,12,umber);E(2,-4,3,3,ivory);
 if(flip)stroke('M-12 -11Q-7 -5 0 -8',umber,3)
 }
 },0,size)
}
function dadHead(older,blink){
 cameo('father'+older+blink,270,312,()=>fatherPortrait(older,blink),0,0,1,0,1,1.7)
}
function fatherPortrait(older,blink){
 let h=older?'#6d5650':umber;
 E(-11,-20,92,98,h,7);
 R(-66,-87,144,177,dadSkin,54,5);
 P('M-46 6Q-29 51 12 37L75 30Q94 83 40 100Q-49 102 -51 20Z',h,5);
 P('M-87 -23Q-139 -121 -38 -123Q46 -113 91 -140Q125 -45 5 -61L-26 -51L-39 7L-69 4Z',h,5);
 P('M-86 -86Q-62 -118 0 -108Q57 -105 83 -122Q31 -77 -86 -86','#ffffff21');
 if(older){
 P('M-93 -65Q-55 -60 -19 -79L-44 11H-65Z','#cec0a9',4);
 P('M-36 32Q-13 77 67 76Q37 108 0 88Z','#bcae9f');
 stroke('M-79 -82Q-52 -98 -10 -89','#e7dbc7',6)
 }
 E(-55,2,19,24,dadSkin,3);E(-57,4,9,11,sienna);
 E(77,2,18,12,dadSkin,3);E(8,16,17,9,'#dc724c');
 stroke('M27 -43Q43 -52 56 -44',h,8);
 eye(44,-16,false,blink);
 if(older){
  R(11,-41,68,53,'#a6fff92b',18);stroke('M-46 -26L11 -30Q14 -41 25 -41H62Q78 -41 78 -24V-8Q78 11 59 11H30Q11 11 11 -8V-30',formal,5);L(22,-20,32,-32,ivory,3)
 }
 P('M20 33Q34 17 52 24Q70 19 81 30Q59 40 20 33Z',older?'#93766a':'#6e3726',2);
 P('M31 45Q54 50 72 37Q60 66 31 45Z',cotton)
}
function daughterHead(mode,blink){
 cameo('daughter'+mode+blink,420,346,()=>daughterPortrait(mode,blink),0,0,1,0,1,1.66)
}
function daughterPortrait(mode,blink){
 let child=mode<2,bride=mode===4;
 let h=child?96:89;
 E(-10,-14,h+14,108,umber,6);
 if(child){
 E(-101,-53,54,52,hair,5);R(-87,-61,34,43,red,12,4);
 P('M-84 -58Q-148 -104 -169 -27Q-173 5 -194 18Q-141 57 -109 7Z',hair,5);
 }
 R(-66,-88,153,175,peach,65,6);E(83,9,14,11,peach,2);
 P('M-93 8Q-141 -128 -4 -134Q91 -138 103 -31Q65 -37 34 -74Q3 -30 -43 -13L-42 40Q-65 33 -93 8Z',hair,6);
 P('M-89 -49Q-57 -131 38 -110Q-31 -104 -89 -49','#ae5535');
 stroke('M-71 -42Q-40 -77 2 -90','#9c472c',5);
 E(-49,11,20,23,peach,4);E(-52,15,10,12,'#dc7544');E(-46,34,7,7,ivory,2);
 E(10,27,20,10,'#f1835c');
 for(let j=0;j<3;j++)E(1+9*j,25-j%2*5,2,2,'#ae442f');
 stroke('M24 -30Q36 -38 49 -34',hair,5);
 eye(38,-8,true,blink,child?1.15:1);
 P('M32 40Q53 51 73 33Q63 63 32 40Z','#8c2f34');
 P('M40 43Q55 48 66 39Q55 50 40 43Z',ivory);
 if(bride){
  E(-67,-108,59,48,hair,7);stroke('M-113 -111Q-87 -148 -40 -131','#954533',5);
  for(let j=0;j<8;j++)E(-90+j*22,-68-55*sin(.38*j),7,7,ivory,2);
  bloom(-87,-60,26,3);bloom(-35,-99,20,3)
 }
 posy(-63,-77,child?1.19:1.02)
}
function cap(tassel){
 R(-76,-29,150,49,formal,9,5);
 P('M-151 -39L-4 -93L157 -41L-4 -4Z',lapel,6);
 P('M-151 -39L-4 -93L-4 -4Z','#ffffff13');
 stroke('M0 -46L113 -25',honey,4);
 at(113,-24,()=>{L(0,0,0,79,sun,4,2);P('M0 63L-11 98H11Z',honey,3);E(0,65,7,7,sun,2)},tassel);
 E(0,-48,11,6,sun,2)
}
function corsage(){
 for(let j=0;j<8;j++)at(0,0,()=>foliage(0,0,104,0,j%2?5:1),j*.785);
 for(let j=0;j<7;j++)bloom(cos(j*TAU/7)*51,sin(j*TAU/7)*48,35,[2,3,0,3,2,3,1][j],.3*j);
 bloom(-11,0,49,3);posy(24,-3,1.52)
}
function leg(x,y,phase,bodyH,span,legW,pants,shoe,walk,heel=0){
 let dx=span*sin(phase)*walk,up=Math.max(0,cos(phase))*span*.57*walk;
 let kneeX=x+dx*.5+up*.9,ky=(bodyH+y)/2-up*.58;
 bar(x,bodyH,kneeX,ky,legW,pants,4);bar(kneeX,ky,x+dx,y-up,legW*.83,pants,4);
 at(x+dx,y-up,()=>{
 R(-legW*.54,-6,legW*1.85,22,shoe,10,4);
 R(-legW*.59,11,legW*2,7,'#42262a',3,2);
 if(heel){R(-legW*.55,-19,legW*1.07,9,shoe,5,2);E(legW*.49,-15,5,5,honey)}
 },.14*walk*cos(phase))
}
function dad(x,y,s,phase,walk,old,hand,look=0){
 let bob=-Math.abs(cos(phase))*10*walk,shirt=old?suit:'#238580';
 at(x,y,()=>{
 E(0,2,131,14,'#39241d52');
 for(let j of [-1,1])leg(j*31,-17,phase+(j===1?PI:0),-251+bob,81,61,j===1?formal:'#162f3d','#713621',walk);
 at(0,bob,()=>{
  bar(-48,-413,-91-37*sin(phase)*walk,-250,49,old?suit:shirt);E(-91-37*sin(phase)*walk,-224,22,24,dadSkin,4);
  R(-34,-536,67,117,dadSkin,22,4);
  P('M-96 -246L-93 -406Q-84 -457 -26 -457L5 -432L34 -458Q93 -454 92 -374L114 -229Z',shirt,8);
  if(old){
   P('M-39 -454L32 -454L51 -317Z',cotton,3);
   P('M-34 -459L-65 -426L-37 -414L-53 -390L48 -308Z',lapel,4);
   P('M27 -456L65 -426L52 -414L71 -396L47 -307Z',lapel,4);
   P('M-14 -447L13 -435L36 -452L38 -420L13 -427L-9 -415Z',formal,3);
   posy(-39,-401,.57);E(35,-282,6,6,honey,3)
  }else{
   R(-91,-252,204,26,'#855033',2,3);R(32,-252,33,25,honey,3,2);
   P('M-34 -463L6 -434L-23 -398L-61 -449ZM29 -461L4 -435L46 -401L58 -449Z','#5bac8f',3);
   R(-54,-385,59,57,'#196762',5,3);R(-57,-385,65,12,mint,2,2);
   for(let i=0;i<4;i++)E(26,-387+39*i,4,4,cream);
  }
  at(3,-531,()=>dadHead(old,Math.sin(T*3.62)>.987),.05+.19*look)
 });
 let hx=(hand[0]-x)/s,hy=(hand[1]-y)/s;
 let elbowX=24+(hx-24)*.41,elbowY=(-397+hy)*.5+32;
 bar(51,-408+bob,elbowX,elbowY,62,shirt,7);
 bar(elbowX,elbowY,hx,hy,old?49:41,old?suit:dadSkin,5);
 if(!old)at(elbowX,elbowY,()=>R(-36,-22,73,36,'#85cdb1',6,4),-.56);
 else at(hx-10,hy-9,()=>R(-30,-15,57,18,cotton,3,4),-.53);
 E(hx,hy,24,25,dadSkin,4);bar(hx+10,hy,hx+22,hy+32,14,dadSkin,2)
 },0,s)
}
function gown(){
 P('M-69 -291Q-141 -182 -295 -70Q-408 -12 -532 -34Q-477 25 -257 4L177 -27Q113 -97 62 -289Z',grad(-281,313,'#fff5cc','#fffef1','#fce3bd'),9);
 for(let j=0;j<6;j++){
 let dx=-456+103*j;
 P('M-32 -279Q'+(dx*.5)+' -81 '+dx+' -16L'+(dx+46)+' -22Q'+(dx*.4)+' -119 -32 -279','#bf83732b')
 }
 for(let j=0;j<18;j++)fleck(-410+j*31,-21-13*sin(j*.21),10,ivory)
}
function bridalVeil(x,y,s,phase){
 let bob=-Math.abs(cos(phase))*7.5;
 at(x,y,()=>{
 at(68,-595+bob,()=>{
  P('M0 0Q-77 101 -135 254Q-221 442 -475 524Q-384 574 -201 504Q-100 424 3 271Z','#fffef1ad',4);
  stroke('M0 0Q-77 101 -135 254Q-221 442 -475 524','#fffeed',5);
  for(let i=0;i<14;i++)fleck(-31-142*i/13,76+18*i,5)
 },.042*sin(T*3));
 },0,s)
}
function girl(x,y,s,mode,phase,walk,link=null,wave=0,turn=0){
 // 0 first steps, 1 summer, 2 school, 3 graduation, 4 wedding
 let bridal=mode===4,gradDay=mode===3,little=mode===0,capLift=go(13.09,13.53);
 let yHead=little?-419:-505,bob=-Math.abs(cos(phase))*10*walk;
 let bod=gradDay?formal:bridal?cotton:mode===2?'#b3412f':sun;
 let hem=gradDay?-88:little?-127:-151;
 at(x,y,()=>{
 E(-15,2,bridal?231:119,12,'#3f233b51');
 for(let j of [-1,1])leg(j*26,-17,phase+(j>0?PI:0),-211+bob,76,41,gradDay?formal:peach,bridal?ivory:red,walk,1);
 at(0,bob,()=>{
  if(mode===2||gradDay)P('M-81 '+(yHead-54)+'Q-149 -434 -128 -348Q-74 -317 -23 -379L45 -473Z',hair,6);
  R(-24,yHead+51,51,89,peach,13,2);
  let top=yHead+94;
  P('M-61 '+top+'Q-32 '+(top-13)+' 4 '+(top+10)+'L49 '+top+'Q79 '+(top+13)+' 63 -264L-61 -256Z',bod,6);
  if(bridal)gown();
  else at(0,-265,()=>{
   let h=hem+265;
   P('M-56 -12Q-84 34 -139 '+h+'Q-12 '+(h+25)+' 131 '+h+'Q75 42 58 -12Z',gradDay?lapel:mode===2?'#187575':'#ffc840',7);
   for(let j=-2;j<=2;j++)P('M'+(j*16)+' -1L'+(j*43-21)+' '+(h+5)+'L'+(j*43+7)+' '+(h+6)+'Z','#742d3422');
   if(mode<2)for(let j=-3;j<=3;j++)fleck(j*32,h-19+7*cos(j*.5),10)
  },.071*sin(phase)*walk);
  if(gradDay){
   P('M-60 -410L1 -331L52 -408L70 -397L11 -301L21 -102L-17 -102L-13 -301L-78 -403Z',sun,3)
  }else{
   R(-68,-278,142,22,bridal?'#ffe5b7':mode===2?saffron:'#e46d31',4,4);
   if(bridal)for(let j=0;j<9;j++)E(-36+j*9,top+9+11*sin(j*.39),5,6,cream,2);
   else{P('M-41 '+top+'Q-36 '+(top+54)+' 0 '+(top+11)+'Q36 '+(top+57)+' 43 '+top+'Q0 '+(top+20)+' -41 '+top,ivory,3)}
  }
  let direction=turn?-1:1;
  at(0,yHead,()=>{daughterHead(mode,sin(T*4.18+1.3)>.985);
   if(gradDay&&T<13.16)at(0,-94,()=>cap(.25*sin(T*8)))
  },(turn?.126:-.065)+.042*sin(phase)*walk,direction*(little?1.06:.88),little?1.06:.88)
 })
 let shoulder=yHead+138+bob;
 if(link){
  let hx=(link[0]-x)/s,hy=(link[1]-y)/s;
  let ex=-25+hx*.54,ey=(shoulder+hy)*.5+31;
  bar(-54,shoulder,ex,ey,35,peach,5);bar(ex,ey,hx,hy,30,peach,5);E(hx,hy,21,22,peach,4);
  if(!bridal)E(-47,shoulder-6,33,27,bod,4);
  else for(let j=0;j<4;j++)E(hx+13+j*2,hy-12+8*j,5,5,cream,2)
 }else{
  let x2=-94-54*sin(phase)*walk;
  bar(-54,shoulder,x2,shoulder+149,39,bod,4);E(x2,shoulder+148,20,21,peach,3)
 }
 let handX=89+48*walk*sin(phase),handY=shoulder+164;
 if(bridal){handX=74;handY=-287}
 if(mode===1){handX=161;handY=-372+43*sin(T*4);
 at(handX,handY,()=>{
  L(-48,56,203,-224,leather,12,3);
  P('M177 -331Q-10 -270 52 -165Q78 -134 226 -132Z','#fffee489',3);
  for(let i=0;i<6;i++)stroke('M46 -184L'+(174+i*10)+' '+(-311+33*i),'#fffef0ae',2)
  g.beginPath();g.ellipse(202,-226,59,104,-.25,0,TAU);g.lineWidth=10;g.strokeStyle=red;g.stroke()
 },.14*sin(T*4))}
 if(mode===2){handX=67;handY=-279;at(66,-304,()=>{R(-47,-62,115,131,'#753146',5,5);R(-68,-53,114,137,teal,4,4);R(-62,-47,7,124,sun,2)},.25)}
 if(gradDay){handX=105+84*capLift;handY=-491-138*capLift;
  if(T>=13.16){let dt=T-13.16;at(18+285*dt,-606-660*dt+262*dt*dt,()=>cap(.25+.85*sin(T*5)),dt*3.44)}}
 if(wave){handX=137+wave*43*sin(T*11);handY=shoulder+166-303*wave}
 let elbowX=(handX+73)*.55+21,elbowY=(shoulder+handY)*.5+(wave||gradDay?92:37);
 bar(42,shoulder,elbowX,elbowY,gradDay?64:40,bod,5);
 bar(elbowX,elbowY,handX,handY,gradDay?49:31,gradDay?lapel:peach,5);
 E(handX,handY,20,23,peach,4);
 if(wave>.6)for(let j=-1;j<=1;j++)bar(handX+j*11,handY,handX+j*15,handY-33,10,peach,1);
 if(bridal)at(handX+14,handY,()=>{
  L(0,54,0,-110,'#609265',30,4);R(-18,-9,36,29,ivory,4,3);
  cameo('bouquet',268,268,corsage,14,-113,.99,.12,1,1.6)
 },.31)
 },0,s)
}
