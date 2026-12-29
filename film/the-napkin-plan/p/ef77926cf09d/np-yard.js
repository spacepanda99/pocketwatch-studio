// The Napkin Plan. Built on The Red Door v6 paper kit (film.js, shrubs.js, garden.js unchanged) and The Whole Family Is Coming's helpers (wf-set.js, wf-dad.js).
// np-yard.js: the backyard as seen from the kitchen window. "Yard space" is 1600 x 900 and is exactly what the window glass shows.
// Depth: the picket fence stands at y 452, the lawn runs to the house at y 900. ppm(y) is pixels per metre at that depth.
const FENCE_BASE=452,FENCE_TOP=372,CURB=400;
const ppm=y=>75+(y-FENCE_BASE)*.28;
// ------------------------------------------------------------ seasons: 0 summer, 1 fall, 2 winter, 3 spring (time lapse only)
const SEASON_PAL={
 0:[greens,cool],
 1:[['#7a3b1d','#a5512a','#cf7a32','#e39b3c','#f0bf4c','#f6d873'],['#6e2f22','#9c3f2a','#c25a33','#dc7f3a','#eca54a','#f4c867']],
 2:[['#55606a','#6d7a82','#8a979c','#a9b5b6','#c9d2d0','#e9eeea'],['#4b5560','#66727a','#84918f','#a3afac','#c4ccca','#e6ebe8']],
 3:[['#2f7d4a','#4c9a50','#79b858','#a3cf6a','#c9e08a','#f3c6d4'],['#2a6f5a','#459062','#6fb06c','#9ccb7e','#c4de98','#f6d2de']]
};
function season(time){ // continuous season clock while the years flip by
 if(time<TL0)return 0;if(time>TL1)return 4;
 return 4*ease(TL0,TL1,time)
}
// ------------------------------------------------------------ far: sky, the houses across the street, their trees
function ySky(s){
 let top=['#62bbce','#7fb3c4','#a8b8c6','#78c2cf'][s],mid=['#b8e3da','#e3d3b4','#d9dde0','#cdebdc'][s];
 R(0,0,1600,420,grad(0,380,top,mid,'#ffebbd'));
 for(let [x,y,sc] of [[180,70,.8],[980,40,.55],[1420,110,.9]])at(x,y,()=>P('M-151 0 Q-140 -40 -86 -39 C-72 -106 36 -117 61 -53 Q109 -64 126 -23 Q158 -24 181 0Z',ivory,6),0,sc);
}
const ACROSS=[{x:-40,w:250,h:118,wall:'#e9c98f',roof:'#a8553a'},{x:330,w:230,h:112,wall:'#b7d3c9',roof:'#3f6b6e'},{x:760,w:270,h:124,wall:'#f0d9b5',roof:'#7a4a3a'},{x:1150,w:240,h:116,wall:'#c9b8d8',roof:'#4d5a7a'},{x:1500,w:240,h:120,wall:'#e8b69a',roof:'#5d6f4a'}];
function yFar(s){for(let part of yFarParts(s))part()}
// in parts, so the opening can paint them one at a time
function yFarParts(s){
 let [pa,pb]=SEASON_PAL[s],parts=[()=>ySky(s)];
 for(let i=0;i<8;i++)parts.push(()=>bush(17+i%4,i*215+40,334,230,150+40*hash(i*3),i%2?pb:pa));
 for(let h of ACROSS)parts.push(()=>{let b=330;
  R(h.x,b-h.h,h.w,h.h,h.wall,2,5);
  P('M'+(h.x-16)+' '+(b-h.h+4)+' L'+(h.x+h.w/2)+' '+(b-h.h-62)+' L'+(h.x+h.w+16)+' '+(b-h.h+4)+'Z',h.roof,6);
  if(s===2)P('M'+(h.x-10)+' '+(b-h.h-2)+' L'+(h.x+h.w/2)+' '+(b-h.h-62)+' L'+(h.x+h.w+10)+' '+(b-h.h-2)+' L'+(h.x+h.w/2)+' '+(b-h.h-46)+'Z','#f6f8f4',2);
  for(let k of [.2,.62])R(h.x+h.w*k,b-h.h+26,h.w*.2,h.h*.36,'#30595f',3,2),R(h.x+h.w*k,b-h.h+26,h.w*.2,h.h*.08,trim,2,1);
  R(h.x+h.w*.44,b-h.h*.52,h.w*.13,h.h*.52,'#b0523a',2,3)});
 for(let i=0;i<6;i++)parts.push(()=>bush(9+i%3,i*300+150,340,150,90,i%2?pb:pa));
 parts.push(()=>{
 // street, curbs, sidewalk, the verge in front of the fence
 R(0,330,1600,8,s===2?'#eef1ec':'#d8cba6',1,3);
 R(0,338,1600,60,'#617276');for(let j=0;j<7;j++)R(250*j-60,366,120,6,'#efdfaa',2);
 R(0,396,1600,10,s===2?'#f4f6f2':'#e4d2aa',2,5);R(0,406,1600,18,s===2?'#e7ece8':'#d9cfb5',1,2);
 R(0,424,1600,30,s===2?'#eef2ee':['#7fa947','#b39a4f','#eef2ee','#8cc05a'][s]);
 });
 return parts
}
function yFarLayer(s,hi){layer('yFar'+s+(hi?'h':''),0,0,1600,460,()=>yFar(s),hi?3.4:1.25)}
// ------------------------------------------------------------ the picket fence with its gate (gate opens 0..1)
const GATE=[1196,1286];
function picket(x,top,base,c){P('M'+x+' '+(top+10)+' L'+(x+11)+' '+top+' L'+(x+22)+' '+(top+10)+' V'+base+' H'+x+'Z',c,3);L(x+6,top+16,x+6,base-4,'#ffffff70',1.5)}
function yFence(gateOpen=0,snow=0){
 still('fence',-40,350,1680,120,yFenceStill);
 // the gate swings toward us on its left post
 at(GATE[0]+4,0,()=>{let w=GATE[1]-GATE[0]-12;
  R(0,FENCE_TOP+16,w,9,'#e7dcc4',2,3);R(0,FENCE_BASE-24,w,9,'#e7dcc4',2,3);L(4,FENCE_BASE-20,w-4,FENCE_TOP+22,'#e7dcc4',7,2);
  for(let x=2;x<w-10;x+=24)picket(x,FENCE_TOP+6,FENCE_BASE-2,'#fbf4e2')
 },0,Math.max(.12,1-1.1*gateOpen)*(gateOpen>.9?-1:1)*1,1);
 if(snow>0)alpha(snow,()=>{R(-20,FENCE_TOP+12,1640,6,'#ffffff',2);R(-20,FENCE_BASE-28,1640,6,'#ffffff',2)})
}
function yFenceStill(){
 let rail=(x0,x1)=>{R(x0,FENCE_TOP+16,x1-x0,9,'#e7dcc4',2,3);R(x0,FENCE_BASE-24,x1-x0,9,'#e7dcc4',2,3)};
 rail(-20,GATE[0]);rail(GATE[1],1620);
 for(let x=-20,i=0;x<1620;x+=30,i++){if(x>GATE[0]-22&&x<GATE[1])continue;picket(x,FENCE_TOP+3*hash(i*7.3),FENCE_BASE,i%3?'#fbf4e2':'#f3ead3')}
 for(let px of [GATE[0]-6,GATE[1]])R(px-5,FENCE_TOP-12,16,FENCE_BASE-FENCE_TOP+14,'#efe5cd',3,4);
}
// ------------------------------------------------------------ lawns
function lawnBare(s){
 let base=[['#8a9a4c','#a7ad5c','#c2b770'],['#8b8a4a','#a8975a','#c1a86c'],['#dfe5e2','#eef2ef','#f8faf8'],['#7da24c','#9fba5a','#c2c96e']][s];
 R(0,FENCE_BASE,1600,460,grad(FENCE_BASE,450,...base));
 if(s===2){for(let i=0;i<60;i++)E(hash(i*2.1)*1600,470+hash(i*4.7)*430,40+60*hash(i),10+8*hash(i*3),'#ffffff',1);return}
 for(let i=0;i<40;i++){let x=hash(i*3.1)*1700-50,y=470+hash(i*5.3)*430,w=40+110*hash(i*2.7),k=(y-452)/448;
  E(x,y,w*(.5+k),w*.18*(.5+k),one(['#c9b679','#b3a061','#d6c58a','#8f8a4a']),1)}
 let pts=[];for(let i=0;i<3400;i++)pts.push([hash(i*1.7)*1640-20,456+hash(i*4.1)*450,i]);pts.sort((a,b)=>a[1]-b[1]);
 for(let [x,y,i] of pts){let k=(y-452)/448,h=(6+12*hash(i))*(.5+1.1*k);
  blade(x,y,h,1.8+3*k,(hash(i*5)-.5)*h*.6,tallPal[Math.floor(hash(i*17)*4)+(s===1?0:1)],.6+1.2*k)}
}
function lawnNeat(){
 R(0,FENCE_BASE,1600,460,grad(FENCE_BASE,450,'#5f8a47','#93b64c','#bcc965'));
 for(let i=-6;i<16;i++){let x=i*150;g.fillStyle=i%2?'#d6e68a4c':'#3f733433';g.beginPath();g.moveTo(x*.55+520,FENCE_BASE);g.lineTo(x*.55+602,FENCE_BASE);g.lineTo(x*1.4+150,905);g.lineTo(x*1.4,905);g.closePath();g.fill()}
 for(let i=0;i<2600;i++){let x=hash(i)*1600,y=456+hash(i+9)*450,h=(3+5*hash(i+3))*(.5+(y-452)/300);L(x,y,x+1,y-h,one(['#b9d06099','#5f914299','#8db04d99']),1.4)}
}
// weeds in the bare yard grow taller year by year
const YWEEDS=[];for(let i=0;i<26;i++){let y=480+hash(i*9.1)*400;YWEEDS.push([hash(i*4.3)*1560+20,y,i])}YWEEDS.sort((a,b)=>a[1]-b[1]);
function yWeeds(grow){for(let [x,y,i] of YWEEDS){let k=(y-452)/448;weedClump(x,y,(.25+.55*k)*(.55+.55*grow)*(.8+.4*hash(i*2)),i)}}
// ------------------------------------------------------------ the plan: path, patio, bed, swing
// Path: a curve from the back step (bottom) to the gate. pathPt(u) gives the centre line.
const PATHC=[[880,940],[640,780],[900,600],[1240,462]];
function pathPt(u){let [a,b,c,d]=PATHC,v=1-u;return [0,1].map(i=>v*v*v*a[i]+3*v*v*u*b[i]+3*v*u*u*c[i]+u*u*u*d[i])}
const STONES=[];for(let i=0;i<10;i++){let u=.07+i*.093,[x,y]=pathPt(u),m=ppm(y)/ppm(700);STONES.push({x:x+10*(hash(i*3)-.5),y,w:62*m,h:23*m,a:.12*(hash(i*7)-.5),c:i%2?'#e9dcbc':'#ddcfaa',i})}
function stone(o,k=1){if(k<=0)return;at(o.x,o.y,()=>{E(0,4,o.w*1.04,o.h*1.1,'#3e4a2a55',2);P(blob(o.w,o.h,o.i),o.c,5);P(blob(o.w*.7,o.h*.55,o.i+3),'#ffffff22')},o.a,k,k)}
function blob(w,h,i){let s='';for(let j=0;j<10;j++){let a=j*TAU/10,r=1+.12*(hash(i*13+j)-.5);s+=(j?'L':'M')+(cos(a)*w*r).toFixed(1)+' '+(sin(a)*h*r).toFixed(1)}return s+'Z'}
// Patio: pavers on the left of the path, in perspective. PAVERS are laid row by row.
const PAT={y0:612,y1:792,xl0:236,xr0:600,xl1:168,xr1:668};
function patX(u,v){let xl=mix(PAT.xl0,PAT.xl1,v),xr=mix(PAT.xr0,PAT.xr1,v);return mix(xl,xr,u)}
const PAVERS=[];for(let r=0;r<4;r++)for(let c=0;c<5;c++)PAVERS.push({r,c,i:r*5+c});
function paverPath(p){let u0=p.c/5,u1=(p.c+1)/5,v0=p.r/4,v1=(p.r+1)/4,y0=mix(PAT.y0,PAT.y1,v0),y1=mix(PAT.y0,PAT.y1,v1),g2=2.5;
 return 'M'+(patX(u0,v0)+g2)+' '+(y0+g2)+' L'+(patX(u1,v0)-g2)+' '+(y0+g2)+' L'+(patX(u1,v1)-g2)+' '+(y1-g2)+' L'+(patX(u0,v1)+g2)+' '+(y1-g2)+'Z'}
function patioBase(k=1){if(k<=0)return;alpha(k,()=>P('M'+(PAT.xl0-8)+' '+(PAT.y0-6)+' L'+(PAT.xr0+8)+' '+(PAT.y0-6)+' L'+(PAT.xr1+10)+' '+(PAT.y1+8)+' L'+(PAT.xl1-10)+' '+(PAT.y1+8)+'Z','#c9b48a',4))}
function paver(p,k=1,lift=0){if(k<=0)return;let cx=patX((p.c+.5)/5,(p.r+.5)/4),cy=mix(PAT.y0,PAT.y1,(p.r+.5)/4);
 at(cx,cy-lift,()=>{g.translate(-cx,-cy);P(paverPath(p),(p.r+p.c)%2?'#efe2c2':'#e2d2ac',3.5)},0,k,k)}
// Bed: along the fence on the left, curved front edge with edging stones.
const BED='M-30 452 L700 452 Q690 476 640 492 Q470 548 250 556 Q90 560 -30 548Z';
const BEDSHRUBS=[[5,70,548,190,150],[6,300,540,170,135],[7,520,505,140,110]];
const BEDFLOWERS=[];{let old=seed;seed=777;for(let x=10;x<660;x+=26){let u=x/660,y=mix(556,488,u*u)+rnd()*6;BEDFLOWERS.push([x+rnd()*10,y-4,9+rnd()*5,one(petals),BEDFLOWERS.length])}seed=old}
function bedSoil(k=1){if(k>0)alpha(k,()=>still('soilBed',-60,430,790,150,bedSoil1))}
function bedSoil1(){alpha(1,()=>{P(BED,'#5e3824',6);for(let i=0;i<500;i++){let x=-20+hash(i*2.3)*700,y=456+hash(i*3.9)*95;if(y<mix(560,480,(x/700)**2))R(x,y,4+6*hash(i),3,one(['#7a4527','#4a2a1b','#8f5631']),2,1)}})}
function bedEdge(n=99){for(let i=0;i<Math.min(n,24);i++){let x=-10+i*29,u=x/700,y=mix(558,480,u*u)+2;R(x-13,y-6,26,10,i%2?'#d9c8a0':'#e8d9b4',4,3)}}
function bedShrub(j,k=1){if(k<=0)return;let [m,x,b,w,h]=BEDSHRUBS[j];at(x,b,()=>layer('bedShrub'+j,-w*.8,-h*1.25,w*1.6,h*1.3,()=>{g.translate(w*.8,h*1.25);bush(m,0,0,w,h,m%2?cool:greens)},1.6),0,k,k)}
function bedFlower(f,k=1){if(k<=0)return;let [x,y,r,c,i]=f;at(x,y,()=>{seed=500+i;plant(0,0,r,c)},0,k,k)}
// Swing: an A-frame seen end on; the beam runs away from us, so the seat swings left and right.
const SW={x:1180,base:690,top:384,spread:118};
function swingFrame(k=1,back=true){if(k<=0)return;
 at(SW.x,SW.base,()=>{
  let H=SW.base-SW.top,leg=(dx,c,w)=>{g.beginPath();g.moveTo(dx,0);g.lineTo(0,-H);g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';cast(4);g.stroke();cast(0)};
  if(back)at(26,-34,()=>{leg(-SW.spread*.9,'#a9733f',13);leg(SW.spread*.9,'#a9733f',13);L(-SW.spread*.42,-H*.45,SW.spread*.42,-H*.45,'#a9733f',9,2)},0,.92,.92);
  L(0,-H,26*.92,-H-34*.92,'#8a5b34',18,4);// the beam, foreshortened
  leg(-SW.spread,'#c18a52',16);leg(SW.spread,'#c18a52',16);L(-SW.spread*.42,-H*.45,SW.spread*.42,-H*.45,'#b47a45',11,3);
  E(0,-H,10,10,'#6f4728',2)
 },0,1,k)}
function swingSeat(angle,rider){ // rider: fn drawn on the seat, in seat space
 let px=SW.x+12,py=SW.top-14,len=232;
 at(px,py,()=>{L(-18,0,-18,len,'#5b5650',3,2);L(18,0,18,len,'#5b5650',3,2);
  if(rider)rider(len);
  R(-34,len-6,68,13,'#d9563a',4,4);R(-34,len-6,68,4,'#f08a64',2,1)},angle)}
// The crew's truck, parked at the curb behind the fence (same truck as the end card).
const TRK={x:540,s:.3};const TRKY=CURB-810*TRK.s;
function truckBody(time,end){
 let v=-21*(1-ease(end,end+.62,time))+1730*sat((time-28.37)/1.64)**2;
 at(v,0,()=>{
  let bounce=time>end?2*sin((time-end)*4)+4*sin((time-end)*14)*(1-ease(end,end+.68,time)):0;
  at(0,bounce,()=>{
   layer('truck',0,0,1600,900,()=>at(1600,0,chassis,0,-1,1));
   badgeLogo(1275,470,297,139);text(D.name,575,328,60,801,ink,'Garden',1.4);L(205,363,945,363,'#db9d45',3);
   responsive(D.phone,575,422,106,812,ink,true);responsive(D.website,575,500,63,770,wine,false);
   if(time>end+.4)driverWave(time-end-.4)
  });
  for(let x of [1288,348])at(x,692,()=>wheel(v/120))
 })
}
function driverWave(u){ // the bearded crew member in the cab, waving out of the window
 g.save();g.beginPath();g.rect(1095,205,300,160);g.clip();
 at(1250,330,()=>{at(0,0,()=>worker(true,Math.abs(u-2.2)<.07),0,-.26,.26)});g.restore();
 let wave=sin(u*7)*.5*ease(0,.3,u)*(1-ease(5.4,6,u));
 at(1196,262,()=>{cuff(0,0,-70*cos(wave+1.2),-70*sin(wave+1.2),'#dda06b',22,3);at(-70*cos(wave+1.2),-70*sin(wave+1.2),()=>glove(0,0,wave-2,.32))})
}
function truckArrive(time){ // 10.75 .. 11.55 it pulls in from the left and stops
 if(time<TRUCK_IN)return null;let k=ease(TRUCK_IN,TRUCK_IN+.85,time);return mix(-1900,0,k)}
