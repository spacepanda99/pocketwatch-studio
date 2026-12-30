'use strict';
// THE PAPER SIGNS (2026-12-29): the company's name, its badges, the contact card and the logo, all cut from paper like the rest of the film.
// client.json "graphics" says what, where and when: { type, kind, from, to, text, small, x, y, scale }. build.mjs times each one to the word it belongs to.
//   badge kinds   years: sunflower with the number   promise: ribbon seal with a tick   service: leaf wreath with shears   offer: sunburst with a tag
const pop=(age,d=.42)=>{const u=sat(age/d);return u?1-(1-u)**3+sin(PI*u)*u*.33:0};
// A piece is cut once, then only moved, so the signs stay smooth on a phone. (ax,ay) is the point it turns around.
function cut(key,w,h,ax,ay,fn,s=1.5){g.drawImage(bake('sign '+key,w,h,()=>{g.translate(ax,ay);fn()},s),-ax,-ay,w,h)}
const petal=(len,wide,c)=>cut('petal'+[len,wide,c],wide*2+24,len+24,wide+12,len+12,()=>leaf(0,0,len,wide,0,c,3));
const frond=(len,wide,c)=>cut('frond'+[len,wide,c],wide*2+40,len+44,wide+20,len+20,()=>leaf(0,0,len,wide,0,c));
const bloom=(r,c)=>cut('bloom'+[r,c],r*2.9,r*2.9,r*1.45,r*1.45,()=>daisy(0,0,r,c));
// letters pop up one after another; `bow` bends the line like the ribbon under it
function letters(str,size,max,c,from,{step=.022,bow=0,face='Round',edge=0,y=0}={}){
 g.save();g.font='900 '+size+'px '+face;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
 const total=g.measureText(str).width,k=Math.min(1,max/total);g.translate(0,y);g.scale(k,k);
 for(let pass=edge?0:1;pass<2;pass++){let prefix='';[...str].forEach((ch,i)=>{
  const adv=g.measureText(ch).width;prefix+=ch;const x=g.measureText(prefix).width-adv/2-total/2,u=2*x/total,p=pop(t-from-i*step,.34);if(p<.01||ch===' ')return;
  at(x,-bow*(1-u*u)/k+(1-p)*size*.5,()=>{if(pass){g.fillStyle=c;g.fillText(ch,0,size*.045)}else{g.strokeStyle=edge;g.lineWidth=size*.2;g.strokeText(ch,0,size*.045)}},u*bow*.0042+(1-p)*(i%2?.5:-.5),p)
 })}g.restore()
}
const width=(str,size,face='Round')=>{g.save();g.font='900 '+size+'px '+face;const w=g.measureText(str).width;g.restore();return w};
// a folded ribbon that opens from its middle: c = [face, tail, fold]
function ribbon(w,h,c,age,bow=14){
 const k=pop(age,.38),tail=ease(.14,.42,age);if(k<=0)return;
 for(const side of [-1,1])if(tail>0)at(side*(w/2-26)*k,h*.2,()=>cut('tail'+[h,c],130,h+50,20,h/2+20,()=>{P(`M0 ${-h/2}H92L66 0L92 ${h/2}H0Z`,c[1],5)}),side*.05,side*tail,1);
 at(0,0,()=>cut('ribbon'+[Math.round(w),h,c,bow],w+40,h+bow+70,w/2+20,h/2+bow+20,()=>{
  for(const side of [-1,1])P(`M${side*w/2} ${h/2-3}L${side*(w/2-27)} ${h/2-4}V${h*.7}Z`,c[2]);
  P(`M${-w/2} ${-h/2}Q0 ${-h/2-bow*2} ${w/2} ${-h/2}V${h/2}Q0 ${h/2-bow*2} ${-w/2} ${h/2}Z`,c[0],7);
  g.setLineDash([11,8]);g.lineWidth=2.4;g.strokeStyle='#fff4cf90';for(const e of [-h/2+9,h/2-9]){g.beginPath();g.moveTo(-w/2+12,e);g.quadraticCurveTo(0,e-bow*2,w/2-12,e);g.stroke()}g.setLineDash([])
 }),0,k,Math.min(1,.35+k*.65))
}
const RED=['#c22d2b','#8f1d22','#5f1217'],TEAL=['#17665f','#0e4a47','#082f30'],GOLD=['#fbbd3f','#d98f1c','#93580d'],INK=['#143f45','#0c2d33','#061a1e'];
// paper petals thrown out when a sign opens, and again when it goes
function burst(age,r,n,colors,far=1){
 if(age<=0||age>.95)return;const old=seed;seed=977+n;
 for(let i=0;i<n;i++){const a=i/n*TAU+rnd()*.5,v=(210+rnd()*250)*far,q=1-(1-age/.95)**2,s=(1-(age/.95)**3)*(.7+rnd()*.7),c=one(colors),turn=rnd()*6;at(cos(a)*(r+v*q),sin(a)*(r*.8+v*q*.72)+190*age*age,()=>petal(38,13,c),a+turn+age*7,s)}seed=old
}
const scallop=(r,n,d,c,shade)=>{const p=new Path2D();for(let i=0;i<=n*8;i++){const a=i/(n*8)*TAU,q=r+d*Math.abs(sin(a*n/2));p[i?'lineTo':'moveTo'](cos(a)*q,sin(a)*q)}p.closePath();fill(p,c,shade)};
function rays(n,r0,r1,age,fn){for(let i=0;i<n;i++){const p=pop(age-i*.012,.4);if(p>0)at(0,0,()=>{g.translate(0,-r0);fn(i,r1)},i/n*TAU,p)}}
// the emblem behind each badge's ribbon: about 155 from middle to edge
const emblem={
 years(age,item){
  for(let i=0;i<5;i++)at(0,20,()=>frond(200,56,greens[1+i%4]),(i-2)*.72+PI,pop(age-.1-i*.04));
  at(0,0,()=>{rays(20,62,0,age,i=>petal(116,24,i%2?'#ef8f1d':'#f6a528'))},.16+t*.04);
  at(0,0,()=>{rays(20,58,0,age-.08,i=>petal(92,21,i%2?'#ffc940':'#ffdc6b'))},t*.04);
  at(0,0,()=>cut('sunface',260,260,130,130,()=>{scallop(104,26,6,'#6b341f',7);for(let i=0;i<150;i++){const a=i*2.39996,r=78+22*sqrt((i%50)/50);E(cos(a)*r,sin(a)*r,3.4,3.4,i%3?'#8f4b26':'#c97a2e')}E(0,0,84,84,INK[0],4)}),0,pop(age,.36));
  const [top,num,under]=item.parts;
  if(top)letters(top,34,130,'#ffc856',item.from+.16,{y:-41});if(under)letters(under,34,132,'#ffc856',item.from+.3,{y:44});
  letters(num,num.length>3?70:84,146,ivory,item.from+.2,{face:'Garden',step:.06,y:top&&under?2:top?15:-10})
 },
 promise(age,item){
  for(const s of [-1,1])at(s*44,70,()=>cut('streamer',110,240,55,14,()=>P('M-36 0H36V196L0 166L-36 196Z',grad(0,196,'#8f1d22','#c22d2b','#a32326'),6)),-s*(.24+.03*sin(t*2.6+s)),1,ease(.12,.45,age));
  at(0,0,()=>cut('seal',340,340,170,170,()=>{for(let i=0;i<40;i++)at(0,0,()=>P('M-12.5 -90L-14 -146L0 -156L14 -146L12.5 -90Z',i%2?'#d8352f':'#a92327',3),i/40*TAU);scallop(103,30,6,honey,6);E(0,0,96,96,ivory,4);g.setLineDash([9,7]);g.lineWidth=3;g.strokeStyle='#d98f1c';g.beginPath();g.arc(0,0,85,0,TAU);g.stroke();g.setLineDash([])}),(1-pop(age,.6))*-2.6+.03*sin(t*1.3),pop(age,.42));
  const q=ease(.3,.62,age);if(q>0)at(0,-14,()=>{g.lineCap=g.lineJoin='round';for(const [c,w,d] of [['#0b3d36',33,5],['#2b9a63',23,0]]){if(d)cast(d);g.strokeStyle=c;g.lineWidth=w;g.setLineDash([150*q,400]);g.beginPath();g.moveTo(-42,0);g.lineTo(-12,30);g.lineTo(46,-36);g.stroke();cast(0)}g.setLineDash([])})
 },
 service(age){
  at(0,0,()=>{cut('plate',250,250,125,125,()=>{E(0,0,106,106,TEAL[0],7);E(0,0,94,94,ivory,4)})},0,pop(age,.36));
  for(let i=0;i<22;i++){const a=i/22*TAU,p=pop(age-.04-i*.014,.4);if(p>0)for(const j of [0,1])at(cos(a)*(j?104:112),sin(a)*(j?104:112),()=>frond(j?76:98,j?24:31,(j?greens:cool)[1+(i+j)%4]),a+PI/2+(j?.95:.5)+.05*sin(t*2+i),p)}
  [[-2.5,33,2],[-.62,30,5],[-1.57,25,0]].forEach(([a,r,c],i)=>{const p=pop(age-.32-i*.07);if(p>0)at(cos(a)*118,sin(a)*118,()=>bloom(r,petals[c]),0,p)});
  // the shears really cut, twice, as the badge opens
  const p=pop(age-.12);if(p>0)at(-20,-14,()=>shears(0,0,.05+.3*Math.abs(cos(sat((age-.3)/.9)*TAU))*(1-ease(1.1,1.5,age))+.1*ease(1.1,1.5,age)),-.62,p*.52)
 },
 offer(age){
  at(0,0,()=>cut('sun',360,360,180,180,()=>{const star=(n,a,b,c,d)=>{const q=new Path2D();for(let i=0;i<n*2;i++){const r=i%2?a:b,z=i*PI/n;q[i?'lineTo':'moveTo'](cos(z)*r,sin(z)*r)}q.closePath();fill(q,c,d)};star(20,122,164,'#e4502c',7);star(20,104,144,'#f6a528',5);star(20,88,122,'#ffdc6b',4)}),t*.12-(1-pop(age,.55))*2,pop(age,.42));
  const p=pop(age-.14);if(p>0)at(0,-104,()=>{cut('tag',220,250,110,20,()=>{L(0,-8,0,28,'#8b5a2c',5,2);P('M0 14L72 62V176Q72 190 58 190H-58Q-72 190 -72 176V62Z',ivory,8);P('M0 31L60 71V170Q60 178 52 178H-52Q-60 178 -60 170V71Z','#1f8a5b');E(0,60,10,10,'#ffdc6b',2)});at(0,118,()=>bloom(38,petals[1]))},.09*sin(t*3)*(1+2*(1-sat(age))),p)
 }
};
const COLOURS={years:['#ffc940','#ef8f1d','#ffdc6b'],promise:['#d8352f','#f8b538','#fff8da'],service:['#94b643','#469875','#ffe691'],offer:['#ffdc6b','#e4502c','#f6a528']};
function badge(item,age,left){
 const kind=emblem[item.kind]?item.kind:'service',gone=1-ease(0,.3,left),s=(item.scale||1)*(1-gone*.94);
 at(item.x,item.y+90*gone*gone,()=>{
  burst(age-.05,95,16,COLOURS[kind]);burst(.62-left,70,12,COLOURS[kind],.8);
  if(!item.parts)item.parts=(m=>m?[m[1].trim(),m[2],m[3].trim()]:['','',''])(String(item.text).match(/^(.*?)(\d[\d,]*\+?)(.*)$/));
  if(s<.03)return;g.scale(s,s);
  const years=kind==='years'&&item.parts[1];(years?emblem.years:emblem[kind==='years'?'promise':kind])(age,item);
  // the words: a years badge has its number in the flower, the others have their words on the ribbon
  const main=years?item.small:item.text,under=years?'':item.small,size=years?46:64,w=Math.min(470,Math.max(210,width(main||'',size)+78)),a=age-.16;
  if(main)at(0,years?118:88,()=>{ribbon(w,years?70:92,years?RED:kind==='promise'?INK:kind==='offer'?TEAL:RED,a);letters(main,size,w-60,ivory,item.from+.3,{bow:14})});
  if(under)at(0,160,()=>{const v=Math.min(400,Math.max(170,width(under,42)+66));ribbon(v,62,GOLD,a-.14,8);letters(under,42,v-48,ink,item.from+.46,{bow:8})})
 },.035*sin(t*1.7)+gone*.7-(1-pop(age,.5))*.35)
}
// flowers and leaves that grow out from behind the end of a sign
function posy(x,y,age,dir=1,s=1){
 at(x,y,()=>{[[-1.5,128,2],[-.95,148,3],[-.35,136,4],[.25,120,2],[-1.95,96,3]].forEach(([a,len,c],i)=>{const p=pop(age-i*.04,.5);if(p>0)at(0,0,()=>frond(len,len*.31,(i%2?cool:greens)[c]),a+.035*sin(t*2+i),p)});
  [[-8,-14,46,4],[-62,16,34,1],[30,34,31,2],[-22,48,25,7]].forEach(([u,v,r,c],i)=>{const p=pop(age-.16-i*.07,.45);if(p>0)at(u,v,()=>bloom(r,petals[c]),(1-p)*2,p)})},0,dir*s,s)
}
function nameBanner(item,age,left){
 const gone=ease(0,.34,left),size=112,w=Math.min(620,Math.max(400,width(item.text,size,'Garden')+96));
 at(item.x-900*(1-gone)**2,item.y,()=>{
  const both=w/2+8;posy(-both+14,-6,age-.12,1);posy(both-14,-6,age-.2,-1);
  burst(age-.08,130,18,['#ffc940','#fff8da','#d8352f','#94b643'],1.15);
  if(item.small)at(0,86,()=>{const v=Math.min(520,width(item.small,50)+84);ribbon(v,72,GOLD,age-.2,6);letters(item.small,50,v-56,ink,item.smallAt||item.from+.42,{bow:6})});
  ribbon(w,138,INK,age,16);letters(item.text,size,w-78,cream,item.from+.12,{bow:16,face:'Garden',step:.035})
 },-.025+.008*sin(t*1.5))
}
function contactCard(item,age,left){
 const k=pop(age,.5),gone=1-ease(0,.3,left);
 at(item.x,item.y+330*(1-Math.min(1,k))+330*gone,()=>{
  posy(-318,-58,age-.2,1,.82);posy(322,54,age-.3,-1,.72);
  cut('contact',760,240,380,120,()=>{R(-338,-92,676,184,honey,30,9);R(-328,-82,656,164,ivory,23,4);g.setLineDash([12,9]);g.lineWidth=2.6;g.strokeStyle='#18706c66';g.beginPath();g.roundRect(-316,-70,632,140,15);g.stroke();g.setLineDash([])});
  const ring=age%2.2<.55&&age>.5?sin(age*46)*.2*(1-(age%2.2)/.55):0;
  at(-262,-24,()=>{cut('dial',110,110,55,55,()=>{E(0,0,42,42,TEAL[0],5);at(0,0,()=>{g.lineCap='round';g.lineWidth=13;g.strokeStyle=ivory;g.beginPath();g.arc(9,-9,25,PI*.53,PI*.97);g.stroke();for(const [x,y] of [[-15,-8],[8,16]])at(x,y,()=>R(-10,-8,20,16,ivory,5),PI/4)},0)})},ring,pop(age-.2));
  at(52,-28,()=>letters(D.phone,78,474,ink,item.from+.25,{step:.03}));at(0,40,()=>letters(D.website,49,570,wine,item.from+.5,{step:.018}))
 },-.012)
}
function logoCard(item,age,left){
 // wide logos get a wide card, square and tall ones a squarer card, so none is shrunk to a stamp
 const a=mark.width/mark.height,h=Math.max(150,Math.min(226,300/a)),w=Math.max(190,Math.min(310,h*a)),k=pop(age-.1,.5),gone=1-ease(0,.3,left);
 at(item.x,900-h/2-46+(h+120)*(1-Math.min(1,k)+gone),()=>{
  posy(-w/2-4,h/2-34,age-.32,1,.6);posy(w/2+6,-h/2+26,age-.4,-1,.55);
  cut('logocard',w+90,h+90,w/2+45,h/2+45,()=>{R(-w/2-24,-h/2-24,w+48,h+48,TEAL[0],28,8);R(-w/2-16,-h/2-16,w+32,h+32,ivory,21,4);badgeLogo(0,0,w,h)},2)
 },.02+.01*sin(t*1.4),Math.min(1.06,k||0))
}
// a vine along the truck's sign: one flower opens with every digit of the phone number
function garland(){
 g.drawImage(bake('sign vine',900,70,()=>{g.beginPath();g.moveTo(22,40);for(let x=22;x<=878;x+=8)g.lineTo(x,38+5*sin(x*.035));g.strokeStyle='#29643a';g.lineWidth=6;g.stroke();for(let i=0;i<34;i++)leaf(30+i*25,39,28,10,(i%2?.75:2.4)+rnd()*.4,greens[2+i%3])},1.6),575,526,900,70);
 D.digits.forEach((when,i)=>{const p=pop(t-when,.45);if(p>0)at(642+i*85,563,()=>bloom(24,petals[[1,4,2,5,0][i%5]]),(1-p)*2.5,p)})
}
function signs(){
 if(opt.get('graphics')==='0')return;
 for(const item of D.graphics){const age=t-item.from,left=item.to-t;if(age<=0||left<=0)continue;const draw={'name plate':nameBanner,'contact bar':contactCard,logo:logoCard,badge}[item.type];if(draw)draw(item,age,left)}
}
// a company with no usable logo gets its name in the film's own lettering, one word to a line
function nameMark(){const c=document.createElement('canvas'),q=c.getContext('2d'),W=D.name.split(/\s+/).slice(0,4);while(W.length>1&&/^(&|and|of|the)$/i.test(W.at(-1)))W.pop();c.width=600;c.height=W.length*120+20;q.textAlign='center';q.textBaseline='middle';W.forEach((w,i)=>{q.font='900 112px Garden';q.font='900 '+Math.min(112,112*560/q.measureText(w).width)+'px Garden';q.fillStyle=i%2?wine:ink;q.fillText(w,300,70+i*120)});return c}
