'use strict';
// The flower shop. The paper folds are built once, then carried by the stems.
let T=0;
const pine='#073f42',deep='#092d35',saffron='#ffca47',mint='#abda88',pool='#45bca9',rose='#ef4b47',cran='#a91e3a',almond='#fff3d5';
const go=(a,b)=>ease(a,b,T),pulse=(a,b)=>sin(PI*go(a,b)),between=(a,b,x,z)=>mix(x,z,go(a,b));
function stroke(p,c,w=2){g.strokeStyle=c;g.lineWidth=w;g.lineJoin=g.lineCap='round';g.stroke(new Path2D(p))}
function glow(x,y,r,a,b='#f8ec9a00'){
 const z=g.createRadialGradient(x,y,0,x,y,r);z.addColorStop(0,a);z.addColorStop(1,b);
 R(x-r,y-r,2*r,2*r,z)
}
function gem(x,y,r){
 E(x+2,y+4,r,r,'#093d4244');E(x,y,r,r,grad(y-r,r*2,'#0f63577a','#c8f9ce6b','#fafff4d6'));
 E(x-.27*r,y-.34*r,r*.26,r*.2,'#fff');E(x+.23*r,y+.4*r,r*.14,r*.09,'#fffdbe')
}
function spark(x,y,r,c=ivory){
 if(r>.01)at(x,y,()=>P('M0 -1Q.06 -.1 .72 0Q.06 .1 0 1Q-.06 .1 -.72 0Q-.06 -.1 0 -1',c),0,r)
}
function cameo(key,w,h,fn,x,y,scale=1,a=0,sy=scale,detail=1.35){
 at(x,y,()=>layer(key,-w/2,-h/2,w,h,()=>at(w/2,h/2,fn),detail),a,scale,sy)
}
function light(){
 g.save();g.globalCompositeOperation='screen';
 for(let j=0;j<33;j++){
 let x=(j*591+36*sin(T*.85+j*84)+1700)%1680-40,y=(j*373-T*(15+j%8)+1800)%940-20;
 let z=.5+.5*sin(2.4*T+j*49);
 alpha(z*.71,()=>{E(x,y,2+j%3,2+j%3,'#ffe192');if(j%5===0)spark(x,y,9*z)})
 }
 g.restore()
}
function morning(){
 R(0,0,1600,900,grad(0,845,'#144d58','#18877c','#84bc73','#e2b763'));
 glow(996,185,800,'#fffbb6','#f3e58400');
 for(let j=0;j<6;j++)at(1060,-100,()=>P('M0 0L-156 1400H60Z','#fffdc41b'),.18+j*.205);
 for(let j=0;j<112;j++){let x=rnd()*1600,y=rnd()*800,r=6+rnd()**2*77;
 E(x,y,r,r,one(['#ffe0992a','#fcffb722','#fffbdc1c','#f5fcc720']))}
}
const swatch=[
 ['#8d183b','#d72b44','#ff614d','#ff9871','#ffd7ac'],
 ['#ab4a16','#ef7516','#ffb11d','#ffda53','#fff1a0'],
 ['#8c3350','#c63669','#ed6693','#ffa8af','#ffe4c6'],
 ['#d39948','#ffdb98','#ffecb1','#fff9dd','#fffff3'],
 ['#31386d','#535098','#7574c2','#a5b0ed','#e2e4ff'],
 ['#822649','#ce3852','#ef4540','#ff743f','#ffc36e']
];
function foldedPetal(c1,c2,kind){
 const p=kind?'M0 6C-8 -16 -54 -81 -19 -98Q-6 -104 0 -92Q10 -107 24 -95C52 -74 18 -11 0 6':'M0 5Q-48 -57 -11 -96L0 -105L11 -98Q44 -57 0 5';
 P(p,grad(-100,104,c2,c1),3.6);
 P(kind?'M0 3L0 -92Q10 -107 24 -95C52 -74 18 -11 0 3':'M0 3L0 -105L11 -98Q44 -57 0 3','#6a123132');
 stroke('M-1 -10L0 -89','#fff3ce69',1.7);
 for(let j of [-1,1])stroke('M0 -12Q'+j*13+' -49 '+j*14+' -65','#fff7c332',1)
}
function flowerArt(id){
 const colors=swatch[id],isOpen=id===3||id===4||id===5;
 let rows=isOpen?[id===5?7:11,8]:[15,13,11,9,7];
 rows.forEach((n,i)=>{
 let a=1-i*(isOpen?.25:.176);
 for(let j=0;j<n;j++)at(0,0,()=>{
 let u=Math.min(3,(isOpen?2:1)+Math.floor(i*.68));
 foldedPetal(colors[Math.max(0,u-1)],colors[u+1],isOpen||id===2)
 },j*TAU/n+1.2*i,a*(isOpen?1.25:1),a*(.93+.1*rnd()))
 });
 let q=isOpen?1:.67;
 at(0,0,()=>{E(0,1,29,28,'#8b4525',3);E(0,-3,26,26,honey,4);
 for(let i=0;i<43;i++){let r=24*sqrt(i/43);E(r*cos(i*2.4),r*sin(i*2.4)-4,3.3,3.6,one(['#fff59d','#d85d18',saffron]),1.2)}},0,q)
}
function bloom(x,y,r,id=0,a=0,s=1){cameo('corolla'+id,238,238,()=>flowerArt(id),x,y,r*.01,a,r*.01*s,1.86)}
function foliage(x,y,l,a,id=0){
 const pal=['#519842','#157866','#6fb45b','#185756','#7fba47','#2e9373'];
 at(x,y,()=>{
 P('M0 1C-46 -15 -37 -83 0 -103C4 -88 61 -47 0 1',pal[id],4);
 P('M0 1L0 -103C4 -88 61 -47 0 1','#023b474a');
 L(0,1,0,-93,'#dcf193a1',1.6);
 for(let i=0;i<5;i++)for(let j of [-1,1])L(0,-11-13*i,j*(19-i),-31-12.5*i,'#e7f88f57',1)
 },a,l*.01)
}
function fan(x,y,r,a=0){
 at(x,y,()=>{
 for(let j=-3;j<=3;j++)foliage(0,0,(110-11*Math.abs(j))*(.97+.1*rnd()),j*.45,[3,1,4,5,2,1,3][j+3])
 },a,r*.01)
}
function lupine(x,y,h,id){
 at(x,y,()=>{
 stroke('M0 0Q-17 -157 30 -337',pine,6);
 for(let j=0;j<19;j++){
 let z=j/19,s=1-.8*z,d=j%2?1:-1;
 at(25*z*z+d*17*s-8,-51-j*15,()=>{
 P('M0 9Q-33 0 -31 -28Q9 -46 22 -19Q24 -6 0 9',swatch[id][2+j%2],3);
 E(-5,-22,16,7,swatch[id][4],2);E(-6,-20,9,4,swatch[id][0]);
 },.34*d,s)
 }
 },-.13,h/340)
}
function stem(x,y,r,id,angle){
 at(x,y,()=>{
 stroke('M0 0Q-22 -133 0 -229','#185840',12);
 stroke('M-3 0Q-24 -133 -2 -229','#86ad45',4);
 foliage(-11,-62,148,-.99,1);foliage(-11,-94,130,.94,4);
 bloom(0,-226,98,id,angle)
 },angle,r*.01)
}
function border(x,y,s,flip=1){
 at(x,y,()=>{
 for(let i=0;i<9;i++)fan(i*63-56,21+16*sin(i),168+rnd()*147,-.8+rnd()*1.6);
 for(let i=0;i<7;i++)lupine(i*49,12,223+rnd()*251,i%2?2:4);
 for(let i=0;i<10;i++)stem(i*53-8,0,46+rnd()*40,[3,0,2,1,3,4,5][i%7],.27*sin(i*5));
 for(let i=0;i<6;i++)fan(i*87,38,111+rnd()*56);
 for(let i=0;i<8;i++)bloom(i*53,2-65*rnd(),23+rnd()*32,[4,3,1,5,2][i%5],rnd()*3);
 },0,s*flip,s)
}
// Long curving leaf, wide enough for a whole matinee audience.
function landingLeaf(){
 P('M-23 95C237 -10 642 -38 1181 7Q1458 29 1620 -64L1630 208Q1212 311 493 224L-18 152Z',grad(-60,357,'#d7e862','#68a735','#196542'),9);
 P('M-12 129Q411 99 995 123Q1405 141 1627 7V217Q1139 299 424 209Z','#064c4150');
 stroke('M-12 129Q411 99 995 123Q1405 141 1627 7','#d6e479',9);
 for(let j=0;j<24;j++){
 let x=j*71;let y=118-Math.max(0,x-1170)**2*.00048;
 stroke('M'+x+' '+y+'q90 -14 116 -87','#d4ec774f',4);
 stroke('M'+x+' '+y+'q74 22 121 98','#174a393b',3)
 }
 for(let a of [[92,112,24],[128,88,10],[601,71,20],[629,86,9],[1040,178,31],[1451,60,11]])gem(...a)
}
