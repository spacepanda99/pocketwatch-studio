// np-kitchen.js: the kitchen (stage 1600 x 900), the napkin, the crayon drawing, the photos and the word magnets on the fridge.
const GLASS={x:760,y:190,w:640,h:360};// 16:9, so the window seen square-on is exactly the yard space at 0.4
const FR={x0:110,x1:480,top:100,split:330,bot:800},FLOOR=800;
const NAP={x:255,y:470,size:150};
const SHEET={x:404,y:482,w:118,h:90};
const PHOTOS=[{x:168,y:214,a:-.06},{x:256,y:206,a:.05},{x:344,y:218,a:-.03},{x:430,y:208,a:.07}];
const PHONE={x:700,y:596};
// ------------------------------------------------------------ the room
function room(){
 R(0,0,1600,800,grad(0,800,'#f6e7c3','#f1dcb0','#e9cf9f'));
 for(let x=-20;x<1620;x+=64)R(x,0,2,800,'#e6cf9f66');
 // floor boards
 R(0,FLOOR,1600,110,'#c58d57',0,6);for(let y=FLOOR+16;y<900;y+=26){R(0,y,1600,3,'#a87445')}for(let i=0;i<30;i++)R(hash(i*3.3)*1600,FLOOR+4+26*Math.floor(hash(i*5.1)*4),3,22,'#a87445');
 R(0,FLOOR-14,1600,16,'#e8d6ae',2,5);
 // window: trim, sill, valance
 R(GLASS.x-22,GLASS.y-22,GLASS.w+44,GLASS.h+44,trim,6,8);R(GLASS.x-6,GLASS.y-6,GLASS.w+12,GLASS.h+12,'#d9c79c',3,2);
 // counter and base cabinets under the window
 R(520,612,1100,190,'#2f7d6b',4,8);
 for(let x=540;x<1600;x+=176){R(x,632,158,150,'#36907c',8,4);R(x+12,644,134,126,'#2f7d6b',6,1);R(x+70,650,20,8,honey,3,2)}
 R(506,588,1110,26,'#f6ecd2',5,7);R(506,588,1110,6,'#fffaf0',3,1);
 // backsplash
 for(let x=520;x<1600;x+=40)for(let y=560;y<588;y+=14)R(x+((y/14)%2?20:0),y,38,12,'#d8ebe4',2,1);
 // clock
 at(600,300,()=>{E(0,0,46,46,'#2f7d6b',6);E(0,0,38,38,ivory,2);for(let k=0;k<12;k++)at(0,0,()=>R(-1.5,-34,3,7,ink),k*TAU/12)});
}
function clockHands(time){let spin=ease(TL0,TL1,time)*TAU*24;at(600,300,()=>{at(0,0,()=>R(-2.5,-24,5,26,ink,2,1.5),spin/12+1.1);at(0,0,()=>R(-2,-32,4,34,wine,2,1.5),spin+.2);E(0,0,5,5,honey,1)})}
function sill(){R(GLASS.x-40,GLASS.y+GLASS.h+16,GLASS.w+80,20,'#f7ebcc',4,6);R(GLASS.x-40,GLASS.y+GLASS.h+16,GLASS.w+80,5,'#fffaf0',2,1);
 // muntins of a single big picture window: just a centre stile
 // valance: one scalloped strip of honey card above the glass
 let v=new Path2D();v.moveTo(GLASS.x-34,GLASS.y-44);v.lineTo(GLASS.x+GLASS.w+34,GLASS.y-44);v.lineTo(GLASS.x+GLASS.w+34,GLASS.y-14);
 for(let x=GLASS.x+GLASS.w+34;x>GLASS.x-34;x-=53.5)v.quadraticCurveTo(x-26,GLASS.y+8,x-53.5,GLASS.y-14);v.closePath();fill(v,'#f2b134',7);
 R(GLASS.x-34,GLASS.y-44,GLASS.w+68,8,'#ffd36b',3,1)}
function glassShine(){g.save();g.globalAlpha=.16;P('M'+(GLASS.x+40)+' '+GLASS.y+' l120 0 l-180 '+GLASS.h+' l-120 0Z','#ffffff');P('M'+(GLASS.x+220)+' '+GLASS.y+' l40 0 l-180 '+GLASS.h+' l-40 0Z','#ffffff');g.restore()}
function phoneFlat(){at(PHONE.x,PHONE.y,()=>{E(0,6,44,6,'#1c120f30',2);R(-40,-4,80,10,'#253438',4,3);R(-34,-4,68,4,'#3c5a60',2,1)})}
function phoneInHand(){R(-14,-40,28,58,'#253438',6,3);R(-10,-34,20,44,'#3c5a60',3,1)}
// ------------------------------------------------------------ the fridge
function fridge(){
 cast(14);R(FR.x0,FR.top,FR.x1-FR.x0,FR.bot-FR.top,'#a9d3c4',22);cast(0);
 R(FR.x0,FR.top,FR.x1-FR.x0,FR.split-FR.top,'#bfe0d3',22,6);R(FR.x0,FR.split+10,FR.x1-FR.x0,FR.bot-FR.split-10,'#bfe0d3',22,6);
 R(FR.x0+6,FR.top+6,FR.x1-FR.x0-12,14,'#dff1ea',8,1);R(FR.x0+6,FR.split+16,FR.x1-FR.x0-12,14,'#dff1ea',8,1);
 R(FR.x0+18,FR.top+20,8,FR.split-FR.top-40,'#ffffff55',4);R(FR.x0+18,FR.split+30,8,FR.bot-FR.split-60,'#ffffff55',4);
 for(let [y,h] of [[FR.top+60,120],[FR.split+40,160]]){R(FR.x1-30,y,14,h,'#e7ece8',7,5);R(FR.x1-28,y+4,6,h-8,'#ffffff')}
 R(FR.x0+30,FR.bot-6,FR.x1-FR.x0-60,16,'#577f74',4,3)
}
// The spare magnets at the foot of the fridge door: shapes, no words.
const SPARES=[[150,742,'star','#e8775a',.2],[196,770,'heart','#d9563a',-.3],[244,736,'circle','#f2b134',0],[298,766,'flower','#7ec1ae',.4],[350,744,'star','#5b7fc4',-.1],[404,770,'circle','#9e2226',0],[446,738,'heart','#f08a64',.3],[220,712,'flower','#f2b134',-.2],[380,710,'circle','#3c9a7f',0]];
function shapeMagnet(kind,c){cast(3);
 if(kind==='circle')E(0,0,13,13,c);
 else if(kind==='heart')P('M0 12 C-22 -2 -14 -18 0 -8 C14 -18 22 -2 0 12Z',c);
 else if(kind==='star'){let s='';for(let k=0;k<10;k++){let r=k%2?7:15,a=k*PI/5-PI/2;s+=(k?'L':'M')+cos(a)*r+' '+sin(a)*r}P(s+'Z',c)}
 else for(let k=0;k<5;k++)at(0,0,()=>E(0,-9,6,9,c),k*TAU/5);
 cast(0);if(kind==='flower')E(0,0,5,5,honey)}
function spares(){for(let [x,y,k,c,a] of SPARES)at(x,y,()=>shapeMagnet(k,c),a)}
// ------------------------------------------------------------ word magnets (the opening line)
let TILES=[];
function layoutTiles(){
 const words=D.lines[0].text.split(' '),rows=D.opening.rows,key=D.opening.key;
 g.font='900 13px Round';
 let rowY=[352,376,0,566,590],i=0;TILES=[];
 rows.forEach((n,r)=>{
  let ws=words.slice(i,i+n),wid=ws.map(w=>g.measureText(w).width+14),tot=wid.reduce((a,b)=>a+b,0)+6*(n-1),x=295-tot/2;
  ws.forEach((w,k)=>{let idx=i+k,y=r<2?rowY[r]:rowY[r+1];
   let home=idx===key?[NAP.x+NAP.size/2-24,NAP.y-NAP.size/2+8]:[x+wid[k]/2,y+3*sin(idx*2.1)];
   TILES.push({w,idx,wd:wid[k],home,a:idx===key?.12:.05*sin(idx*3.7),c:['#fff8e8','#fde7a8','#d9ecf2','#fbd9cc'][idx%4],
    from:[150+290*hash(idx*5.7),700+50*hash(idx*2.9)],at:D.opening.wordTimes[idx]+.06});
   x+=wid[k]+6});
  i+=n});
 // later jobs: tiles that hold the photos, the drawing; the key tile is slid aside when Mom takes the napkin
 let n=TILES.length,pick=[n-3,n-2,n-1,Math.min(2,n-4)];
 pick.forEach((idx,k)=>{let p=PHOTOS[k];TILES[idx].photo={k,to:[p.x+(k%2?10:-10),p.y-40],at:photoTime(k)+.18}});
 TILES[D.opening.dream].sheet={to:[SHEET.x-8,SHEET.y-SHEET.h/2+6],at:PIN+.06};
}
function tilePos(o,time){
 let s=o.at-.44,k=sat((time-s)/.44),e=1-(1-k)**3;
 let [x0,y0]=o.from,[x1,y1]=o.home,cx=x0+(x1-x0)*.15,cy=y1+70;
 let x=(1-e)**2*x0+2*(1-e)*e*cx+e*e*x1,y=(1-e)**2*y0+2*(1-e)*e*cy+e*e*y1,a=mix(.6*sin(o.idx),o.a,e);
 let land=time>o.at?sin(PI*sat((time-o.at)/.16))*.08:0;
 for(let job of [o.photo,o.sheet])if(job){let u=ease(job.at,job.at+.3,time);x=mix(x,job.to[0],u);y=mix(y,job.to[1],u)}
 if(o.idx===D.opening.key){let u=ease(TAKE+.02,TAKE+.2,time);x+=18*u;y-=26*u}
 return [x,y,a,1+land]
}
function tile(o,time){let [x,y,a,s]=tilePos(o,time);
 at(x,y,()=>{R(-o.wd/2,-10,o.wd,20,o.c,3,3.5);R(-o.wd/2,-10,o.wd,4,'#ffffff80',2,1);text(o.w,0,1,13,o.wd-8,ink)},a,s)}
function magnets(time){for(let o of TILES)tile(o,time)}
// ------------------------------------------------------------ the napkin and the plan sketched on it
function napEdge(h){ // embossed, softly scalloped paper napkin, -h..h
 let s='',n=14;for(let side=0;side<4;side++)for(let j=0;j<n;j++){let u=j/n,a=-h+2*h*u,w=2.2*sin(PI*((j*2)%2+u*n*2));
  let [x,y]=[[a,-h+w*.3],[h-w*.3,a],[-a,h-w*.3],[-h+w*.3,-a]][side];s+=(s?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)}
 return s+'Z'}
function wobble(pts,j,amp=4){return pts.map(([x,y],i)=>[x+amp*(hash(j*31+i*7.7)-.5),y+amp*(hash(j*17+i*3.1)-.5)])}
function pencil(pts,w,c,j,smooth=true){let q=wobble(pts,j,w*.5);g.beginPath();q.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke()}
function curvePts(f,n,u0=0,u1=1){let a=[];for(let i=0;i<=n;i++)a.push(f(mix(u0,u1,i/n)));return a}
function ellPts(x,y,w,h,n=14,a=0){let o=[];for(let i=0;i<=n;i++){let t2=i/n*TAU;o.push([x+cos(t2)*w*cos(a)-sin(t2)*h*sin(a),y+cos(t2)*w*sin(a)+sin(t2)*h*cos(a)])}return o}
// Mom's plan, drawn in yard space: the same fence, path, patio and bed as the real yard. No swing.
function planSketch(c='#4f5560',W=10){
 g.save();g.globalAlpha*=.9;
 pencil([[0,338],[1600,336]],W*.7,c,1);pencil([[0,398],[1600,400]],W*.7,c,2);
 for(let h of ACROSS){let b=330;pencil([[h.x,b],[h.x,b-h.h],[h.x+h.w/2,b-h.h-60],[h.x+h.w,b-h.h],[h.x+h.w,b]],W*.6,c,h.x)}
 pencil([[-10,FENCE_TOP+20],[GATE[0],FENCE_TOP+20]],W,c,3);pencil([[GATE[1],FENCE_TOP+20],[1610,FENCE_TOP+20]],W,c,4);
 pencil([[-10,FENCE_BASE-18],[GATE[0],FENCE_BASE-18]],W,c,5);pencil([[GATE[1],FENCE_BASE-18],[1610,FENCE_BASE-18]],W,c,6);
 for(let x=0,i=0;x<1600;x+=60,i++){if(x>GATE[0]-20&&x<GATE[1]+20)continue;pencil([[x,FENCE_BASE],[x,FENCE_TOP+4],[x+10,FENCE_TOP-6],[x+20,FENCE_TOP+4],[x+20,FENCE_BASE]],W*.8,c,10+i)}
 // the path: two edges and the stepping stones
 for(let s of [-1,1])pencil(curvePts(u=>{let [x,y]=pathPt(u),m=ppm(y)/ppm(700);return [x+s*70*m,y]},24,.02,.97),W,c,40+s);
 for(let o of STONES)pencil(ellPts(o.x,o.y,o.w*.92,o.h*.9,12,o.a),W*.8,c,60+o.i);
 // the patio: its flagstones
 for(let f of FLAGS){let p=flagPts(f);pencil([...p,p[0]],W*.8,c,80+f.i)}
 // the bed: front edge, loopy bushes, little flowers
 pencil(curvePts(u=>[mix(-20,700,u),mix(556,470,u*u)],20),W,c,90);
 for(let [m,x,b,w,h] of BEDSHRUBS){let pts=[];for(let k=0;k<=26;k++){let a=PI+k/26*PI,r=1+.16*sin(k*2.3);pts.push([x+cos(a)*w*.48*r,b-h*.15+sin(a)*h*.62*r])}pencil(pts,W,c,100+x)}
 for(let f of BEDFLOWERS)if(f[4]%2===0)pencil(ellPts(f[0],f[1]-16,9,9,8),W*.6,c,120+f[4]);
 // a sun and a little heart
 pencil(ellPts(130,120,46,46,16),W,c,200);for(let k=0;k<8;k++){let a=k*TAU/8;pencil([[130+cos(a)*64,120+sin(a)*64],[130+cos(a)*90,120+sin(a)*90]],W*.8,c,210+k)}
 pencil([[430,880],[404,856],[412,836],[430,846],[448,836],[456,856],[430,880]],W*.8,c,230);
 for(let i=0;i<30;i++){let x=hash(i*4.4)*1600,y=600+hash(i*8.8)*290;if(y>PAT.y0-10&&y<PAT.y1+10&&x>PAT.xl1-20&&x<PAT.xr1+20)continue;pencil([[x,y],[x+4,y-16]],W*.5,c,300+i)}
 g.restore()
}
const NAPK=132/1600;// sketch scale on the napkin (napkin units per yard pixel)
function napkin(age=0,curl=0,curl2=0,lit=1){
 let paper=['#fbf8ef','#f8efd8','#f2e2b6','#ebd59c','#e4cb8c'],c=paper[Math.min(4,Math.floor(age*4))],c2=paper[Math.min(4,Math.floor(age*4)+1)];
 let h=NAP.size/2,col0=mixHex(c,c2,age*4-Math.floor(age*4));
 let edge=new Path2D(napEdge(h));
 g.save();
 // the corners that curl are cut out of the flat sheet and drawn as flaps
 let cut=new Path2D();cut.rect(-h-10,-h-10,2*h+20,2*h+20);
 let k1=24*curl,k2=26*curl2;
 if(k1>0){cut.moveTo(h+12,-h+k1*1.5);cut.lineTo(h-k1*1.5,-h-12);cut.lineTo(h+12,-h-12);cut.closePath()}
 if(k2>0){cut.moveTo(-h-12,h-k2*1.5);cut.lineTo(-h+k2*1.5,h+12);cut.lineTo(-h-12,h+12);cut.closePath()}
 g.clip(cut,'evenodd');fill(edge,col0,4);
 g.save();g.clip(edge);
 for(let s of [-1,1])L(0,-h,0,h,'#00000010',1.2),L(-h,0,h,0,'#00000010',1.2);
 for(let i=0;i<9;i++)E(-h+18*i,-h+3,4,2,'#ffffff40');
 at(0,0,()=>{g.translate(-800,-450);planSketch()},0,NAPK);
 g.restore();g.restore();
 // curled flaps: the underside shows, a little darker
 if(k1>0)P('M'+(h-k1*1.5)+' '+(-h)+' L'+h+' '+(-h+k1*1.5)+' L'+(h-k1*1.1)+' '+(-h+k1*1.1)+'Z',mixHex(col0,'#c9b78a',.35),2.5);
 if(k2>0)P('M'+(-h+k2*1.5)+' '+h+' L'+(-h)+' '+(h-k2*1.5)+' L'+(-h+k2*1.1)+' '+(h-k2*1.1)+'Z',mixHex(col0,'#c9b78a',.35),2.5);
}
function mixHex(a,b,k){let A=hex(a),B=hex(b),h=v=>Math.round(v).toString(16).padStart(2,'0');return '#'+h(mix(A[0],B[0],k))+h(mix(A[1],B[1],k))+h(mix(A[2],B[2],k))}
// ------------------------------------------------------------ the daughter's crayon drawing: the same yard, plus a swing and herself on it
function crayon(pts,w,c,j){w*=1.5;for(let r=0;r<3;r++){let q=wobble(pts,j*7+r,w*.9);g.beginPath();q.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=c;g.globalAlpha=.55;g.lineWidth=w*(1-r*.22);g.lineCap='round';g.lineJoin='round';g.stroke()}g.globalAlpha=1}
function scribble(x0,y0,x1,y1,c,j,w=26,step=30){let pts=[];for(let y=y0,i=0;y<y1;y+=step,i++)pts.push([i%2?x1:x0,y],[i%2?x0:x1,y+step/2]);crayon(pts,w,c,j)}
function kidDrawing(){
 g.save();g.beginPath();g.rect(0,0,1600,900);g.clip();
 scribble(10,10,1590,330,'#7fc3e6',1,34,44);
 scribble(10,470,1590,890,'#7cc35a',2,34,40);
 crayon(curvePts(u=>[mix(-10,1610,u),FENCE_BASE-10+6*sin(u*30)],40),18,'#a0663a',3);
 for(let x=20,i=0;x<1600;x+=70,i++)if(x<GATE[0]-30||x>GATE[1]+20)crayon([[x,FENCE_BASE],[x,FENCE_TOP],[x+14,FENCE_TOP-18],[x+28,FENCE_TOP],[x+28,FENCE_BASE]],12,'#a0663a',10+i);
 // the same path, fat and brown
 crayon(curvePts(pathPt,24,.02,.98),70,'#b5793f',20);
 // the patio, grey
 scribble(PAT.xl0+20,PAT.y0+10,PAT.xr0-10,PAT.y1-10,'#a9a9b4',21,30,28);
 // flowers by the fence
 for(let i=0;i<9;i++){let x=40+i*72,y=mix(540,486,(i/9)**2);crayon([[x,y+40],[x,y]],10,'#3f8b45',30+i);for(let k=0;k<5;k++){let a=k*TAU/5;crayon([[x,y],[x+cos(a)*22,y+sin(a)*22]],16,['#e8443a','#f2a42e','#d655a8'][i%3],40+i*5+k)}}
 // the swing: an A, a seat, and her with two puffs of hair
 crayon([[SW.x-SW.spread*1.1,SW.base],[SW.x,SW.top-20],[SW.x+SW.spread*1.1,SW.base]],20,'#8a4f2a',60);
 crayon([[SW.x-50,SW.base-120],[SW.x+50,SW.base-120]],14,'#8a4f2a',61);
 let sx=SW.x+90,sy=SW.top+200;crayon([[SW.x,SW.top-10],[sx,sy]],8,'#55565e',62);crayon([[SW.x+20,SW.top-10],[sx+40,sy]],8,'#55565e',63);
 crayon([[sx-24,sy],[sx+64,sy]],18,'#e04a3a',64);
 crayon(ellPts(sx+20,sy-84,28,30,12),10,'#6b3f26',65);crayon(ellPts(sx-8,sy-118,14,14,8),12,'#2a1a16',66);crayon(ellPts(sx+50,sy-118,14,14,8),12,'#2a1a16',67);
 crayon([[sx+20,sy-54],[sx+20,sy-8]],12,'#f2b134',68);crayon([[sx+20,sy-40],[sx+60,sy-60]],8,'#6b3f26',69);crayon([[sx+20,sy-8],[sx+70,sy+20]],10,'#6b3f26',70);
 // a big sun with a smile, and a heart
 for(let k=0;k<10;k++){let a=k*TAU/10;crayon([[1460+cos(a)*70,110+sin(a)*70],[1460+cos(a)*110,110+sin(a)*110]],14,'#f2b134',80+k)}
 crayon(ellPts(1460,110,58,58,14),26,'#f2b134',90);
 crayon([[700,820],[660,780],[672,750],[700,766],[728,750],[740,780],[700,820]],16,'#e8443a',95);
 g.restore()
}
function sheet(){ // the drawing on its paper, in kitchen units, centred
 let w=SHEET.w,h=SHEET.h;R(-w/2,-h/2,w,h,'#fffdf6',2,3.5);
 g.save();g.beginPath();g.rect(-w/2+4,-h/2+4,w-8,h-8);g.clip();
 at(-w/2+4,-h/2+4+(h-8-(w-8)*9/16)/2,()=>layer('kidDrawing',0,0,1600,900,kidDrawing,.5),0,(w-8)/1600);
 g.restore()}
// ------------------------------------------------------------ photos of the daughter, a year apart, taller in each
function photo(k){let w=74,h=94;R(-w/2,-h/2,w,h,'#fffdf6',2,3.5);R(-w/2+5,-h/2+5,w-10,h-24,['#bfe4e6','#f6d9a8','#cfe7c8','#e7d0ea'][k],1);
 g.save();g.beginPath();g.rect(-w/2+5,-h/2+5,w-10,h-24);g.clip();
 R(-w/2+5,h/2-40,w-10,30,'#9bc06a');
 let s=[.08,.1,.12,.135][k];girl(0,h/2-22,s,{walk:0,amp:0,hands:[[-20,-180-30*k],[40,-260+20*k]],mood:1,open:k%2});
 g.restore()}
function photoTime(k){return TL0+.3+.66*k}
function photos(time){
 PHOTOS.forEach((p,k)=>{let t0=photoTime(k),u=ease(t0-.4,t0,time);if(u<=0)return;
  // Mom's hand carries each photo in from the left edge of the picture and presses it on
  let x=mix(-120,p.x,u),y=mix(p.y+160,p.y,u);
  at(x,y,()=>still('photo'+k,-50,-60,100,120,()=>photo(k)),mix(-.5,p.a,u));
  let back=ease(t0+.08,t0+.42,time);if(back<1){let hx=mix(x,-160,back),hy=mix(y+30,y+150,back);reachArm(-240,hy+120,hx-30,hy+30,62)}})
}
