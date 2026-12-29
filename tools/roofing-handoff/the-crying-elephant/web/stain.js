'use strict';
// Water soaked into paper. Warp a handful of overlapping blooms with several
// scales of grain, then tint each pixel by absorption and the drying front.
function waterMark(){
 const w=760,h=554;
 const field=Float32Array.from({length:65536},()=>rnd()-.5);
 function noise(x,y){
  const i=Math.floor(x),j=Math.floor(y),ix=i&255,iy=j&255;
  const u=ease(0,1,x-i),v=ease(0,1,y-j),k=iy*256,l=(iy+1&255)*256,b=ix+1&255;
  return mix(mix(field[k+ix],field[k+b],u),mix(field[l+ix],field[l+b],u),v)
 }
 function fray(x,y){
  return noise(x/57,y/57)+.51*noise(x/23,y/23)+.26*noise(x/10,y/10)+.13*noise(x/4,y/4)
 }
 let img=g.createImageData(w,h),a=img.data;
 const blooms=[[58,-25,181,124],[-108,-45,95,89],[-166,15,43,76],[-192,80,47,31],[-232,55,22,45],[-47,60,48,81],[143,44,47,79],[186,-3,59,76]];
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const x0=i-w/2,y0=j-h/2;
  const f=fray(i,j),x=x0+38*f,y=y0+34*fray(j+812,i+42);
  let d=1e6;
  for(const [cx,cy,rx,ry] of blooms){
   const e=(Math.sqrt(((x-cx)/rx)**2+((y-cy)/ry)**2)-1)*Math.min(rx,ry);
   d=Math.min(d,e)-Math.max(0,1-Math.abs(d-e)/37)**2*9;
  }
  d+=f*10;
  const halo=1-ease(-24,54,d),inside=1-ease(-41,19,d);
  const dark=Math.exp(-((d+2)**2)/101)+.44*Math.exp(-((d-19)**2)/58);
  const mottled=noise(i/120,j/97)+.53*f+.24*fray(j,i)+.1*(rnd()-.5);
  const dye=sat(.14*halo+inside*(.43+.45*mottled)+dark*(.13+.12*f));
  let p=(w*j+i)*4;
  a[p]=117+42*f-39*mottled;a[p+1]=61+28*f-40*mottled;a[p+2]=29+16*f-21*mottled;a[p+3]=255*dye;
 }
 g.putImageData(img,0,0)
}
