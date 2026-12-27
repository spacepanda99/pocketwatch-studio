// ------------------------------------------------------------ the family at the table (front view, cut paper)
const FAM=[
 {x:-250,skin:'#f0c4a0',shirt:'#c06c84',hair:'bun',hc:'#d9d4ca',glasses:1,s:1},
 {x:-148,skin:'#8a5536',shirt:'#f2b134',hair:'puffs',hc:'#2a1a16',s:.74},
 {x:-40,skin:'#c98a5e',shirt:'#3c9a7f',hair:'long',hc:'#3a2320',s:1},
 {x:72,skin:'#e9b48a',shirt:'#d98b3a',hair:'fringe',hc:'#f1ede4',glasses:1,mustache:1,s:1.02},
 {x:180,skin:'#b9774f',shirt:'#5b7fc4',hair:'cap',hc:'#2f7d6b',s:.86},
 {x:282,skin:'#f3c9a4',shirt:'#9e2226',hair:'curly',hc:'#b0562f',s:.96}
];
function guest(o,time,i){
 let bob=Math.abs(sin(time*3.1+i*1.7))*5*(i%2?1:.6),tilt=.05*sin(time*2.2+i);
 at(o.x,-bob,()=>{
  let sk=o.skin;
  if(o.hair==='long')P('M-44 -206 Q-58 -120 -40 -84 L40 -84 Q58 -120 44 -206Z',o.hc,5);
  if(o.hair==='curly')for(let k=0;k<9;k++)E(-40+k*10,-170+18*sin(k*1.3),14,16,o.hc,3);
  P('M-46 -112 Q-50 -10 -48 0 L48 0 Q50 -10 46 -112 Q0 -130 -46 -112Z',o.shirt,7);
  P('M-46 -112 Q-50 -10 -48 0 L-18 0 Q-26 -60 -20 -122Z','#00203a1c');
  R(-11,-134,22,26,sk,8,3);
  at(0,-172,()=>{
   E(0,0,37,42,sk,6);E(-37,4,8,10,sk,2);E(37,4,8,10,sk,2);
   if(o.hair==='bun'){P('M-38 -4 Q-40 -44 0 -46 Q40 -44 38 -4 Q24 -30 0 -30 Q-24 -30 -38 -4Z',o.hc,4);E(0,-50,17,14,o.hc,4)}
   if(o.hair==='puffs'){P('M-36 -6 Q-36 -42 0 -44 Q36 -42 36 -6 Q20 -28 0 -28 Q-20 -28 -36 -6Z',o.hc,3);E(-40,-30,16,16,o.hc,4);E(40,-30,16,16,o.hc,4)}
   if(o.hair==='long')P('M-38 6 Q-42 -46 0 -46 Q42 -46 38 6 Q32 -24 6 -28 Q-26 -26 -38 6Z',o.hc,4);
   if(o.hair==='fringe'){P('M-38 0 Q-40 -18 -30 -24 Q-26 -8 -34 6Z',o.hc,2);P('M38 0 Q40 -18 30 -24 Q26 -8 34 6Z',o.hc,2)}
   if(o.hair==='cap'){P('M-38 -10 Q-38 -46 0 -48 Q38 -46 38 -10Z',o.hc,4);P('M-40 -12 L56 -12 Q60 -4 52 -2 L-40 -4Z','#25655a',3)}
   if(o.hair==='curly')for(let k=0;k<7;k++)E(-30+k*10,-34+6*sin(k),12,11,o.hc,2);
   E(-13,-2,4.5,5.5,'#282127');E(13,-2,4.5,5.5,'#282127');E(-12,-4,1.6,1.8,ivory);E(14,-4,1.6,1.8,ivory);
   E(-22,12,7,4,'#f0807055');E(22,12,7,4,'#f0807055');
   g.beginPath();g.arc(0,12,12,.3,PI-.3);g.strokeStyle='#5b2a1e';g.lineWidth=3.5;g.lineCap='round';g.stroke();
   if(o.mustache)P('M-16 8 Q0 2 16 8 Q8 14 0 10 Q-8 14 -16 8Z',o.hc,2);
   if(o.glasses){g.lineWidth=2.5;g.strokeStyle='#2b2a2a';for(let s of [-1,1]){g.beginPath();g.arc(s*13,-2,10,0,TAU);g.stroke()}L(-3,-2,3,-2,'#2b2a2a',2.5)}
  },tilt);
  let raise=i===4?ease(19.35,19.7,time)*(1-ease(20.2,20.5,time)):0;
  for(let s of [-1,1]){let hx=s*30,hy=-8-raise*(s>0?120:0);cuffD(s*40,-100,hx+s*6,hy+40*0,o.shirt,26,4);E(hx+s*6,hy,12,11,sk,3);
   if(s>0&&i===4&&raise>0){R(hx-6,hy-34,26,34,'#f8d78f',4,3);R(hx-4,hy-34,22,8,'#fff6dc',3,1)}}
 },0,o.s)
}
function familyTable(time,pop){
 at(820,742,()=>{
  E(0,92,360,24,'#1c120f40',8);
  FAM.forEach((o,i)=>{let k=ease(.12*i,.12*i+.42,pop*1.8);if(k>0)at(0,0,()=>guest(o,time,i),0,1,k*(1+.1*sin(PI*k)))});
  let k=ease(0,.5,pop*1.6);
  at(0,92,()=>{
   R(-320,-98,640,16,'#e9dcbc',4,6);
   g.save();let cloth=new Path2D();cloth.moveTo(-326,-86);cloth.lineTo(326,-86);cloth.lineTo(334,0);for(let x=334;x>=-334;x-=37)cloth.quadraticCurveTo(x-18,10,x-37,0);cloth.closePath();
   fill(cloth,'#f6efe2',7);g.clip(cloth);for(let x=-340;x<340;x+=44)R(x,-90,22,100,'#d94a3a66');for(let y=-86;y<6;y+=44)R(-340,y,680,22,'#d94a3a55');g.restore();
   // what is on the table
   for(let x of [-250,-148,-40,72,180,282])E(x,-100,30,9,'#fffdf4',2);
   at(-196,-108,()=>{P('M-34 0 A34 34 0 0 1 34 0Z','#3e9a52',3);P('M-28 0 A28 28 0 0 1 28 0Z','#ef5b5b',1);for(let k=0;k<5;k++)E(-16+k*8,-12+Math.abs(k-2)*4,2,3,'#2b2a2a')},0,1);
   at(10,-104,()=>{P('M-40 0 Q-40 -30 0 -34 Q40 -30 40 0Z','#e3a24a',4);E(0,-2,46,8,'#7a4527',2);P('M-42 -6 Q0 2 42 -6 L44 0 L-44 0Z','#5fa863',2)});
   at(128,-100,()=>{R(-18,-64,36,64,'#fff6dc99',8,4);R(-16,-40,32,38,'#ffd256cc',6,1);P('M18 -54 Q34 -48 30 -24 Q28 -18 18 -22','#fff6dc99',2)});
   at(232,-104,()=>{P('M-34 0 Q-30 -26 0 -28 Q30 -26 34 0Z','#3f8b55',3);for(let k=0;k<6;k++)E(-22+k*9,-14-Math.abs(k-2.5)*3,6,6,['#ef5b5b','#ffd256','#fff6dc'][k%3],1)})
  },0,1,k)
 })
}
