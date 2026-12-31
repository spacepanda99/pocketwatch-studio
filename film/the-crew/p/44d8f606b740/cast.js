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
'use strict';
// Feet are at y=0. The knees, wing hinges and face keep independent clocks.
const shell='#ee3430',pitch='#1c2435',berry='#a91e33';
function pins(x,y,len=1){
 for(let j of [-1,1])at(x+j*9,y,()=>{
 stroke('M0 0Q-2 -31 13 -42',pitch,4.8);E(13,-42,6,6,pitch,1);E(12,-44,2,2,cream)
 },j*.18,len*j,len)
}
function pearly(x,y,z,blink){
 if(blink){at(x,y,()=>stroke('M-8 1 Q0 -9 8 1',almond,3),0,z);return}
 at(x,y,()=>{E(0,0,8.5,11,ivory,1);E(2,-.3,6.7,9,pitch);E(4,-4,2.7,2.7,'white')},0,z)
}
function shoes(phase,fly){
 for(let i=0;i<3;i++){
 let h=(i-1)*41,f=phase+i*2.63,k=fly?9:Math.max(0,11*sin(f)),x=h+cos(f)*12+(fly?-13:0);
 stroke('M'+h+' -36L'+(x-7)+' -19L'+x+' '+(-6-k),pitch,6);E(x+4,-5-k,10,5,pitch,1.3)
 }
}
function bugBack(style){
 const c=[['#ff8364','#f2352a','#950a22'],['#ffd662','#f5731b','#b72828'],['#ff95a1','#db3252','#821933']][style];
 E(-9,-52,72,37,pitch,4);
 P('M-88 -44C-87 -136 11 -149 41 -61Q-5 -22 -88 -44Z',grad(-126,94,...c),5);
 P('M-87 -47Q-22 -42 21 -99Q32 -84 41 -61Q-13 -24 -87 -44','#810a2640');
 stroke('M-80 -78Q-56 -122 -12 -111','#ffad8a',3.3);
 for(let [x,y,r] of [[-60,-66,10],[-34,-97,11],[-10,-62,14],[14,-86,6]])E(x,y,r,r*.92,pitch,1.6);
 E(-54,-100,6,3,'#fff3d7a1')
}
function insectFace(flower,blink,bee=false){
 pins(6,-34,.82);
 E(1,0,43,40,grad(-34,74,bee?'#724131':'#254354',pitch),4);
 for(let j of [-1,1]){pearly(11+j*17,-6,j<0?1:.82,blink);E(7+j*26,9,j<0?8:6,4,'#ed7d71')}
 stroke('M3 10Q11 23 23 10',cream,3.3);
 if(flower)bloom(-30,-28,21,3,-.16)
}
function lady(x,y,k,j=0,fly=0,a=0){
 let f=T*15+j*3,lead=!j;
 at(x,y,()=>{
 if(!fly)E(-5,1,82,7,'#17213248');
 shoes(f,fly);
 at(0,2.8*sin(2*f),()=>{
 if(fly)for(let q of [-1,1])at(10,-63,()=>E(-36,-36,25,65,'#fff5d7bb',2),-.71+q*.57*cos(T*46));
 cameo('beetle'+j,220,160,()=>at(0,77,()=>bugBack(j)),-1,-77,1,fly*.22,1,2.1);
 at(52,-67,()=>{let blink=sin(4.8*T+j*7)>.984;cameo("face"+lead+blink,142,172,()=>at(0,14,()=>insectFace(lead,blink)),0,-14,1,0,1,2.5)},-.09+.076*sin(T*4+j))
 })
 },a,k)
}
function bumble(x,y,s,rest=0,wipe=0){
 at(x,y+9*sin(T*6.2)*(1-rest),()=>{
 shoes(T*11,!rest);
 for(let j of [-1,1])at(-21,-103,()=>{E(0,-36,24,43,'#fffcebcc',2);stroke('M0 0L0 -58','#ffffffcc',2)},-.52-.58*rest+j*(.58+.46*sin(39*T)*(1-rest)));
 cameo('bee',210,142,()=>{
 for(let j=0;j<28;j++)E(-6+63*cos(j*TAU/28),47*sin(j*TAU/28),12,10,j%2?saffron:'#ffb433',1);
 E(-5,0,69,54,grad(-54,110,'#fff29b',saffron,'#e68826'),3);
 g.save();g.beginPath();g.ellipse(-5,0,69,54,0,0,TAU);g.clip();
 for(let j of [-54,-13])at(j,0,()=>P('M0 -61Q-24 -6 1 59L21 59Q-2 -8 25 -62Z','#503030',3));g.restore()
 },-7,-70);
 at(47,-73,()=>insectFace(false,wipe>.61||sin(3*T)>.976,true),.06)
 for(let j of [-47,-10]){E(j,-29,16,14,'#e38918',3);E(j-5,-33,9,8,honey);E(j-6,-36,4,3,cream)}
 let u=31+wipe*(29+24*cos(12*T)),v=-29-wipe*74;
 rod(8,-45,u,v,10,pitch,2);E(u,v,10,9,pitch,3);
 spark(97,-119,22*wipe);
 },.055*sin(T*6),s,Math.abs(s))
}
