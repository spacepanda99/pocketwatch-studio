'use strict';
// Each letter is a separate card. Its color bands, seams and paper lip move together.
function applique(ch,key,x,y,w,h,water,u,j){
 const face='900 180px Round';
 const m=200;
 function glyph(){
  g.textAlign='center';g.textBaseline='alphabetic';g.font=face;g.lineJoin='round';
 }
 const chars=bake('edges'+ch,200,200,()=>{
  glyph();
  g.lineWidth=17;g.strokeStyle='#111837';cast(5);g.strokeText(ch,100,163,160);cast(0);
  g.strokeStyle='#b89075';g.strokeText(ch,100,160,160);
  g.strokeStyle='#ffefd0';g.strokeText(ch,100,154,160);
  g.fillStyle='#ffedc1';g.fillText(ch,100,154,160)
 },1.32);
 const fabric=bake('fabric'+key,200,200,()=>{
  glyph();
  let colors=water?['#dffefa','#81e8ef','#2abadd','#1186bb','#16569b']:['#ffdb75','#ffae4d','#f87a42','#dd4648','#a73350'];
  R(0,0,m,m,colors[0]);
  for(let i=1;i<5;i++){
   let y=30+i*26+7*sin(j*1.72+i*.7);
   const curve='M0 '+y+'q48 -15 99 -1t105 0';
   P(curve+'V210H0Z',colors[i],3);
   stroke(curve,'#fff7bb94',1.8)
  }
  if(!water){
   g.save();g.setLineDash([4,5]);g.lineWidth=8;g.strokeStyle='#ffe3a7';g.strokeText(ch,100,154,160);g.restore()
  }
  g.globalCompositeOperation='destination-in';g.fillStyle='#fff';g.fillText(ch,100,154,160)
 },1.38);
 const p=1-Math.pow(1-u,3);
 at(x,y+(1-p)*42,()=>{
  g.drawImage(chars,-100,-94,200,200);
  if(water){
   const level=76-go(D.lines[0].from+3.27,D.lines[0].from+3.73)*157;
   g.save();g.beginPath();g.moveTo(-110,110);g.lineTo(-110,level);g.quadraticCurveTo(-60,level-30,2,level);g.quadraticCurveTo(50,level+22,110,level);g.lineTo(110,110);g.clip();
   g.drawImage(fabric,-100,-94,200,200);g.restore()
  }else g.drawImage(fabric,-100,-94,200,200)
 },(1-p)*.35*(j%2?-1:1)+.042*sin(7*j+1),w/177,h/128*p)
}
function letters(){
 const line=D.lines[0],words=line.text.split(' '),clock=T-line.from+D.wordStarts[0];
 const time=i=>clock-D.wordStarts[i];
 function word(i,x,y,size,max,c=pearl,rot=0){
  const u=sat((time(i)+.08)/.20);
  if(!u)return;
  const v=(1-u)**3;
  at(x,y+30*v,()=>{
   const val=words[i];text(val,0,6,size,max,'#120f2a','Garden',4);text(val,0,0,size,max,c,'Garden',2)
  },rot+.14*v,1,1-v)
 }
 function big(i,x,y,width,height,wet){
  const chars=Array.from(words[i].toUpperCase());
  const widths=chars.map(ch=>ch==='.'?.29:ch==='I'?.48:ch==='L'?.82:1);
  const step=width/widths.reduce((s,a)=>s+a,0);
  let ox=x-width/2;
  chars.forEach((ch,j)=>{
   const w=widths[j]*step,offset=ox+w/2-x;
   const u=sat((time(i)+.09-j*.028)/.205);
   if(u)applique(ch,i+'-'+j,ox+w/2,y+24*(offset*2/width)**2,step*(ch==='I'?.88:1.09),height,wet,u,j);
   ox+=w
  })
 }
 function margin(i){
  const v=go(line.from+D.wordStarts[i]-.15,line.from+D.wordStarts[i]+.1);
  if(v)for(let d of [-1,1])at(382,522,()=>{
   P('M50 0Q115 -5 172 1Q115 6 50 4Z','#ffcf81',2);
   star(197,2,12,'#ffca63',.23)
  },0,d*v,v)
 }
 const swap=go(line.from+2.04,line.from+2.35);
 if(swap<1)alpha(1-swap,()=>at(0,-70*swap,()=>{
  word(0,227,337,87,148,pearl,-.08);word(1,444,327,88,273,pearl,.018);
  word(2,218,427,73,131);word(3,452,421,119,330,'#ffc958',-.045);
  margin(4);word(4,383,520,59,101);big(5,352,622,604,125,false)
 }));
 if(time(6)>-.08){
  word(6,269,324,86,225);word(7,502,322,86,184);
  word(8,383,425,125,437,'#ffca69',-.038);margin(9);word(9,383,522,67,88);
  big(10,365,638,536,150,true)
 }
}
