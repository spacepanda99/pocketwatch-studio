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
function bumble(x,y,s){
 at(x,y+10*sin(T*6.2),()=>{
 shoes(T*11,true);
 for(let j of [-1,1])at(-21,-103,()=>{E(0,-36,24,43,'#fffcebcc',2);stroke('M0 0L0 -58','#ffffffcc',2)},-.52+j*(.58+.46*sin(39*T)));
 cameo('bee',210,142,()=>{
 for(let j=0;j<28;j++)E(-6+63*cos(j*TAU/28),47*sin(j*TAU/28),12,10,j%2?saffron:'#ffb433',1);
 E(-5,0,69,54,grad(-54,110,'#fff29b',saffron,'#e68826'),3);
 g.save();g.beginPath();g.ellipse(-5,0,69,54,0,0,TAU);g.clip();
 for(let j of [-54,-13])at(j,0,()=>P('M0 -61Q-24 -6 1 59L21 59Q-2 -8 25 -62Z','#503030',3));g.restore()
 },-7,-70);
 at(47,-73,()=>insectFace(false,sin(3*T)>.976,true),.06)
 },.055*sin(T*6),s)
}
const wingColors=[['#125276','#139999','#63e2ce','#ffe08c'],['#73245f','#d95370','#ff9b69','#ffe9ab'],['#43326c','#6358b3','#9dbffa','#fde2a6'],['#8a361c','#e3641c','#ffbf43','#fffac8']];
function wingArt(n){
 let c=wingColors[n];
 P('M-2 -2Q65 -55 113 12C173 90 75 120 56 83L55 116L32 72Q8 42 -2 -2',deep,6);
 P('M9 10Q85 -26 112 31Q125 80 72 81Q33 77 9 10',grad(13,76,c[0],c[1],c[2]),3);
 for(let j=0;j<4;j++)at(17,2,()=>{P('M0 0Q83 -25 86 -4Q86 10 0 0',j%2?c[2]:c[1],1)},.25*j+.19);
 E(83,56,22,21,c[3],3);E(83,56,15,14,c[0]);E(82,56,8,8,deep);E(78,51,4,4,'#fff');
 P('M0 16C0 -40 56 -132 145 -139Q178 -140 142 -34Q163 -11 124 5Q105 33 61 20L9 24Z',deep,6);
 P('M6 7C14 -44 74 -124 142 -128L124 -58Q116 21 6 16Z',grad(-133,155,c[2],c[0]),2);
 const cells=['M9 0Q61 -102 121 -112Q92 -80 9 0','M16 3Q90 -68 114 -75Q104 -33 16 3','M24 7Q84 -25 113 -27Q94 4 24 7','M20 -12Q39 -88 97 -105Q61 -70 20 -12'];
 cells.forEach((v,i)=>P(v,i%2?c[1]:c[2],1.6));
 for(let [x,y,r] of [[137,-110,6],[133,-87,5],[128,-67,4],[128,-42,6],[132,-20,4],[114,0,6],[91,11,4],[69,12,3],[109,76,3],[92,87,4]])E(x,y,r,r,c[3],1.5);
 stroke('M4 1Q39 -98 132 -130',c[3],2)
}
function monarch(x,y,s,n=0,a=0,f=1,phase=0){
 at(x,y,()=>{
 let w=.2+.8*(.5+.5*sin(T*13*f+phase));
 for(let j of [-1,1]){
 at(0,0,()=>cameo('wing'+n,182,280,()=>at(-80,15,()=>wingArt(n)),80,-15,1,0,1,1.65),j*.058,j*w,1)
 }
 cameo('butterfly-body',92,202,()=>{E(0,-3,10,63,deep,4);pins(0,-55,.66);E(0,-49,14,15,deep,3);L(0,-34,0,2,cool[3],5)},0,0)
 },a,s)
}
function latecomer(x,y,k){
 at(x,y,()=>{
 let f=T*5,u=sin(f);
 E(0,1,119,10,'#13413b57');
 at(0,0,()=>{
 P('M-132 -8Q-51 -28 34 -35Q59 -40 68 -96L106 -79Q119 -35 115 -22Q109 2 65 2L-109 2Z',grad(-90,90,'#fee38f','#fbaf42'),5);
 stroke('M-103 -5Q-19 -9 91 -9','#fff298',4);
 at(83,-79,()=>{
 for(let j of [-1,1])at(13*j,-13,()=>{
 L(0,0,0,-41,'#ffa838',10,2);E(0,-41,14,16,'#ffc658',3);pearly(2,-42,1,sin(f*2)>.982)
 },j*.18+.055*u);
 E(3,0,41,30,'#ffcc61',3);E(-15,0,8,5,'#fb7860');stroke('M4 5Q15 20 26 4',pitch,4)
 },u*.09)
 },0,1+.064*u,1)
 at(-17,-75,()=>{
 E(0,0,73,71,grad(-70,140,'#ffbf60','#df5626','#972937'),7);
 for(let i=0;i<13;i++)at(0,0,()=>P('M0 -3L-12 -69L0 -71Z','#ffdc7557'),i*TAU/13)
 g.beginPath();for(let j=0;j<160;j++){let b=j*.088,r=4+j*.38;g.lineTo(r*cos(b),r*sin(b))}
 g.lineWidth=9;g.strokeStyle='#842137';g.stroke();g.lineWidth=5;g.strokeStyle='#ffdf80';g.stroke()
 },u*.1);
 },0,k)
}
