// ------------------------------------------------------------ the hedge along the fence: tree-maker plants with real cuts
// The same five skeletons appear wide, behind the mower and in the close-up. Shearing splits each branch where it
// crosses one flat line; only the part above the line falls, with all its twigs and leaves.
const HEDGE=[{m:0,x:1100},{m:1,x:1218},{m:2,x:1336},{m:3,x:1454},{m:4,x:1572}],HB=616,HW=236,HH=330,CUT=-150;
function cutShrub(d,cutY){
 let paths=[],wood=[],tips=[],cutList=[];
 for(let [id,[parent,f,level,tip,data]] of d.b.entries()){
  let base=parent<0?[0,0,0]:samplePath(paths[parent].ps,f),ps=[];
  for(let i=0;i<data.length;i+=4)ps.push([base[0]+data[i]*.1,base[1]-data[i+1]*.1,base[2]+data[i+2]*.1,data[i+3]*.1]);
  let par=paths[parent],part=par?(par.cut&&f>par.cut.at?parent:par.part):-1,cut=null;
  if(part===-1)for(let i=1;i<ps.length;i++)if(ps[i][1]<cutY&&ps[i-1][1]>=cutY){let u=(cutY-ps[i-1][1])/(ps[i][1]-ps[i-1][1]);cut={at:(i-1+u)/(ps.length-1),id};break}
  paths.push({ps,cut,part,join:f});
  if(cut){let i=Math.floor(cut.at*(ps.length-1)),q=samplePath(ps,cut.at);cut.q=q;cutList.push(cut);
   wood.push({ps:ps.slice(0,i+1).concat([q]),part:-1,level,id},{ps:[q,...ps.slice(i+1)],part:id,level,id})}
  else wood.push({ps,part,level,id})
 }
 for(let [i,f,dx,dy,dz] of d.l){let {ps,cut,part}=paths[i],q=samplePath(ps,f);tips.push({q,i,f,dx,dy,dz,part:cut&&f>cut.at?i:part})}
 tips.sort((a,b)=>a.q[2]-b.q[2]);
 let left=Math.min(...tips.map(o=>o.q[0])),right=Math.max(...tips.map(o=>o.q[0]));
 return {wood,tips,left,right,seed:d.seed,paths,cuts:cutList}
}
const hedge=HEDGE.map(h=>{let m=cutShrub(hedgeModels[h.m],CUT),sx=HW/(m.right-m.left+42),sy=HH/290;
 for(let c of m.cuts){c.hx=h.x+(c.q[0]-(m.left+m.right)/2)*sx;c.hy=HB+c.q[1]*sy}return {...h,model:m,sx,sy,pal:h.m%2?cool:greens}});
const TRIM0=9.42,TRIMX0=975,TRIMV=232,SNIP=.2;
const trimX=time=>TRIMX0+TRIMV*Math.max(0,time-TRIM0);
for(let h of hedge){for(let c of h.model.cuts)c.time=TRIM0+Math.ceil((c.hx-TRIMX0)/TRIMV/SNIP)*SNIP;h.first=Math.min(...h.model.cuts.map(c=>c.time));h.last=Math.max(...h.model.cuts.map(c=>c.time))}
function inShrub(h,fn){at(h.x,HB,()=>{g.translate(-(h.model.left+h.model.right)/2,0);fn()},0,h.sx,h.sy)}
function shrubLayer(h,key,s,fn){layer(key+h.m+'_'+s,h.x-190,HB-420,380,450,()=>{g.translate(-(h.x-190),-(HB-420));inShrub(h,fn)},s)}
const stumps=(h,time)=>{for(let c of h.model.cuts)if(time>=c.time){let [x,y,,r]=c.q;E(x,y,Math.max(1.6,r*1.25),Math.max(.8,r*.55),'#f0b869',.9)}};
function hedgeShrub(h,time,s=1.25){
 let m=h.model;
 if(time<h.first)return shrubLayer(h,'hf',s,()=>{sprout(m,-1,h.pal,40);for(let c of m.cuts)sprout(m,c.id,h.pal,40)});
 if(time>h.last+1.1)return shrubLayer(h,'hc',s,()=>{sprout(m,-1,h.pal,40);stumps(h,99)});
 shrubLayer(h,'hr',s,()=>sprout(m,-1,h.pal,40));
 inShrub(h,()=>{stumps(h,time);
  for(let c of m.cuts){let d=time-c.time;if(d>1.1)continue;let [x,y]=c.q;
   if(d<0){sprout(m,c.id,h.pal,40);continue}
   let side=hash(c.id*3.7+h.m)>.5?1:-1;
   at(x+side*70*d/h.sx,y+(760*d*d-40*d)/h.sy,()=>{g.translate(-x,-y);sprout(m,c.id,h.pal,40)},side*(1.2*d+1.6*d*d))}
 })
}
function hedgeRow(time,s){for(let h of hedge)hedgeShrub(h,time,s)}
// ------------------------------------------------------------ the pop-up invitation
// One card, 480 x 300 when open, standing on the side table. The cover swings open on its spine; the party folds
// up from the gutter: grass, a little hedge, the table with the family, the grill and a string of lights.
const CARD={x:300,y:814,s:.42};
function miniFolk(x,y,c,hair,s=1){at(x,y,()=>{R(-15,-30,30,32,c,10,2);E(0,-44,13,14,'#f0b48a',2);P(hair,'#5a3424',1)},0,s)}
function cardPanel(){R(0,-300,240,300,'#fff6df',4,3);R(8,-292,224,200,grad(-292,200,'#bfe4e6','#fff0cf'),3)}
function cardPopups(pop,lit){
 let up=(a,b,y,fn)=>{let k=ease(a,b,pop*1.6);if(k>0)at(0,y,fn,0,1,k*(1+.08*sin(PI*k)))};
 up(0,.45,-40,()=>{for(let i=0;i<13;i++)leaf(-215+i*36,0,46,24,(i%2?.2:-.2),greens[2+i%3],1.6);for(let i=0;i<9;i++)leaf(-200+i*50,4,38,20,(i%2?-.4:.3),cool[2+i%3],1.4)});
 up(.1,.55,-20,()=>{R(-236,-14,472,16,'#93b54c',2,2);for(let i=0;i<39;i++)L(-232+i*12,0,-230+i*12,-10,'#6f9a43',2)});
 up(.3,.8,-24,()=>grillMini());
 up(.4,.9,-24,()=>{for(let [x,c,h] of [[-6,'#c06c84',0],[40,'#3c9a7f',1],[86,'#d98b3a',0],[132,'#5b7fc4',1]])miniFolk(x,-42,c,h?'M-13 -50 Q0 -64 13 -50 Q8 -58 -13 -50Z':'M-14 -46 Q-12 -62 0 -60 Q12 -62 14 -46 Q0 -54 -14 -46Z',1);
  R(-30,-46,196,12,'#e9dcbc',3,2);R(-26,-34,188,34,'#f6efe2',4,2);for(let i=0;i<8;i++)R(-24+i*24,-34,10,34,'#d94a3a77');R(-26,-22,188,8,'#d94a3a55')});
 let lk=ease(.55,1,pop);
 if(lk>0)at(0,0,()=>{let gl=strand([-222,-262],[222,-262],78,10,i=>ease(.08*i,.08*i+.25,lit*1.25),0,.62);shine(gl,.5)},0,1,lk)
}
function grillMini(){at(-150,-40,()=>{L(-14,-18,-20,0,'#203238',3);L(14,-18,20,0,'#203238',3);P('M-26 -40 Q-26 -18 0 -16 Q26 -18 26 -40Z','#1f5359',2);P('M-24 -42 Q-22 -62 0 -62 Q22 -62 24 -42Z','#24626a',2)})}
function cardCover(front){
 if(front){R(0,-300,240,300,'#18706c',6,4);R(12,-288,216,276,'#fff1cc',4,2);
  for(let i=0;i<7;i++){let x=24+i*30;P('M'+x+' -268 L'+(x+30)+' -268 L'+(x+15)+' -232Z',[honey,wine,teal,'#ff922e'][i%4],2)}
  L(22,-270,218,-266,'#7a4a2c',2);
  at(120,-130,()=>{E(0,0,58,58,honey,5);for(let i=0;i<12;i++)at(0,0,()=>P('M-8 -66 L0 -90 L8 -66Z','#ffbc21',2),i*TAU/12);E(0,0,40,40,'#ffd256',2);E(-14,-6,5,6,ink);E(14,-6,5,6,ink);g.beginPath();g.arc(0,6,16,.25,PI-.25);g.strokeStyle=ink;g.lineWidth=4;g.stroke()});
  for(let i=0;i<5;i++)daisy(40+i*40,-34,14,petals[i*2%9],i)}
 else{R(0,-300,240,300,'#fff6df',4,3);R(8,-292,224,200,grad(-292,200,'#bfe4e6','#fff0cf'),3)}
}
function invitation(time){
 let open=ease(.1,.75,time),pop=sat((time-.55)/.9),lit=ease(1.15,1.75,time),k=cos(PI*open);
 at(CARD.x,CARD.y,()=>{
  E(0,6,250*(.55+.45*open),18,'#2b1a1040',6);
  cardPanel();
  if(k<0){at(0,0,()=>cardCover(false),0,k,1);g.save();g.beginPath();g.rect(240*k-2,-340,244-240*k,344);g.clip();cardPopups(pop,lit);g.restore()}
  else at(0,0,()=>cardCover(true),0,k,1);
  R(-3,-300,6,300,'#e2cfa6',2,1)
 },0,CARD.s)
}
// "Saturday." folds up out of the card's gutter, like the rest of the party.
function raisedWord(word,size,face,c,depth){
 g.save();g.font='900 '+size+'px '+face;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
 g.lineWidth=size*.19;g.strokeStyle='#97603f';cast(depth);g.strokeText(word,.7,1.65);cast(0);
 g.strokeStyle='#fff4cd';g.strokeText(word,0,0);g.fillStyle='#fdf8dc';g.fillText(word,0,0);g.fillStyle=c;g.fillText(word,0,0);g.restore()
}
function popWord(){
 const line=D.lines[0],cfg=D.opening,words=line.text.split(/\s+/),n=words.length,time=Math.round(t*24)/24;
 let last=cfg.rows[0]+cfg.rows[1],age=time-cfg.wordTimes[last],exit=ease(cfg.out+.1,cfg.out+.45,time);
 if(age<=0||exit>=1)return;
 let u=sat(age/.34),k=1-(1-u)**3+sin(PI*u)*u*.22;
 at(CARD.x,CARD.y,()=>{
  at(0,-14,()=>{R(-150,-8,300,12,'#d2b98a',3,2);at(0,-6,()=>{g.font='900 112px Garden';let w=g.measureText(words.slice(last).join(' ')).width,fit=Math.min(1,440/w);at(0,-112,()=>raisedWord(words.slice(last).join(' '),112,'Garden','#a52021',6),0,fit)},0,1,k*(1-exit))})
 },0,CARD.s)
}
function hangingWords(){
 const line=D.lines[0],cfg=D.opening,words=line.text.split(/\s+/),time=Math.round(t*24)/24;
 let index=0;
 for(let row=0;row<2;row++){
  let sz=76,chunk=words.slice(index,index+cfg.rows[row]);g.font='900 '+sz+'px Round';
  let widths=chunk.map(w=>g.measureText(w).width),gap=22,total=widths.reduce((a,b)=>a+b,0)+gap*(chunk.length-1),fit=Math.min(1,1100/total),cursor=-total/2;
  for(let i=0;i<chunk.length;i++,index++){
   let str=chunk[i],w=widths[i],x=800+fit*(cursor+w/2),y=[112,214][row];cursor+=w+gap;
   let age=time-cfg.wordTimes[index],exit=ease(cfg.out+.035*index,cfg.out+.42+.035*index,time);
   if(age<=0||exit>=1)continue;
   let u=sat(age/.24),p=1-(1-u)**3+sin(PI*u)*u*.2,turn=.16*sin(10*age+index*.9)*Math.exp(-age*2.6),a=x+turn*30,b=y-(1-p)*150-620*exit*exit,top=b-sz*.55;
   if(top>0){L(x,0,a,top,'#54271279',2,1);L(x-.6,0,a-.6,top,'#ffdc94',1)}
   at(a,b,()=>raisedWord(str,sz,'Round','#103f40',4),turn,fit,fit)
  }
 }
}
