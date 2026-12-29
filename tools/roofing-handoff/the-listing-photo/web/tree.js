// Project the Pocket Watch tree-system skeleton into three planes of folded foliage.
// The sample point along the parent keeps each fork rooted while the tree grows.
function oakBuild(data){
 const branches=[], leaves=[];
 function sample(b,u){
  const t=u*(b.length-1),i=Math.min(b.length-2,Math.floor(t));
  return b[i].map((x,j)=>mix(x,b[i+1][j],t-i))
 }
 for(let [p,u,lv,tip,q] of data.b){
  let [x,y,z]=p<0?[0,0,0]:sample(branches[p],u),b=[];
  for(let i=0;i<q.length;i+=4)b.push([x+q[i]/10,y-q[i+1]/10,z+q[i+2]/10,q[i+3]/10]);
  branches.push(b)
 }
 seed=data.seed;
 data.l.forEach(([b,u,dx,dy,dz],i)=>{
  if(i%6)return;
  let [x,y,z]=sample(branches[b],u);
  leaves.push({x,y,z,angle:Math.atan2(dx,dy),len:32+rnd()*36,idx:sat(.41-y/2200-x/1180+rnd()*.46-.33)})
 });
 leaves.sort((a,b)=>a.z-b.z);
 const autumn=['#9c3923','#c23e1e','#e65422','#f67a21','#ffad28','#ffd24b','#ffe385'];
 const summer=['#0e4844','#15594a','#21704d','#489244','#70ad43','#9ac142','#c4dc53'];
 bake('branches',1460,1000,()=>{
  g.translate(730,970);
  for(const b of branches)for(let i=1;i<b.length;i++){
   let [x,y,,r]=b[i-1],[X,Y]=b[i];
   L(x,y,X,Y,'#542f26',r*1.85);L(x-r*.24,y,X-r*.24,Y,'#935134',r*1.16);L(x-r*.52,y,X-r*.52,Y,'#ce8451',r*.19)
  }
 },1.25);
 for(let season of [0,1])bake('leaf'+season,1460,1000,()=>{
  g.translate(730,970);
  for(let {x,y,z,angle,len,idx} of leaves){
   let c=(season?autumn:summer)[Math.min(6,Math.floor(idx*7))];
   leaf(x,y,len,len*.42,angle,c,1.7)
  }
 },1.15)
}
function oak(scale,fall,winter){
 at(1580,691,()=>{
  g.scale(.76,1);
  g.drawImage(tiles.get('branches'),-730,-970,1460,1000);
  alpha(1-winter,()=>{
   if(fall<1)g.drawImage(tiles.get('leaf0'),-730,-970,1460,1000);
   alpha(fall,()=>g.drawImage(tiles.get('leaf1'),-730,-970,1460,1000))
  })
 },0,scale)
}
