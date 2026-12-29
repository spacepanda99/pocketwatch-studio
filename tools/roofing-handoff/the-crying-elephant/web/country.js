'use strict';
// The cotton cloud swings across the lens as the camera passes the mobile.
function foreground(){
 const approach=go(20.39,21.55),depart=go(21.55,22.42);
 if(T<21.14)L(542-258*2.9*go(20.54,21.55),307-143*2.9*go(20.54,21.55),542+258*approach-488*pulse(20.39,21.55),441+50*approach,"#946842",4);
 const size=.5+12.7*approach**2-12.63*(2*depart-depart**2);
 const xx=542+258*approach-488*pulse(20.39,21.55)+1130*depart;
 const yy=441+50*approach-318*depart;
 cotton(xx,yy,size)
}
function country(){
 const pan=go(21.55,23.58),road=T-22;
 const sunX=mix(800,174,pan),sunY=mix(450,121,pan);
 R(0,0,1600,900,grad(0,625,'#2796b6','#79cfd5','#fed893'));
 glow(sunX,sunY,720,'#ffe790ae');

 for(let i=0;i<7;i++){
  const x=i*383-294+road*19;
  cotton(x,250+71*sin(i*4)+(1-pan)*500,.61+.36*sin(i*5))
 }
 solar(sunX,sunY,mix(370.5,104,pan));
 for(let j=0;j<3;j++){
  let scroll=road*[33,72,145][j],y0=550+j*71+(1-pan)*540;
  for(let i=-4;i<6;i++){
   let x=i*730+scroll+283*(j%2);
   if(x< -850||x>2450)continue;
   let h=223+56*sin(i*57+j*83);
   at(x,y0,()=>{
    P('M-795 8Q-365 '+(-h*1.87)+' 58 '+(-h)+'Q394 '+(-h-9)+' 799 10V411H-795Z',grad(-h,h+52,...[['#449591','#1b6873'],['#90bc50','#3e9349'],['#eacc52','#92b638']][j]),6);
    if(j===1)for(let l=0;l<4;l++){
     const xx=-80+52*l,yy=-h+12-xx*.08;
     at(xx,yy,()=>{
      R(-5,-77,10,95,'#724737',4,3);
      P('M0 -141L-36 -35H36Z',l%2?'#1b7762':'#245d56',5);
      P('M0 -141L-36 -35H0Z','#a0c75777')
     },0,.6+.32*sin(l*4+i))
    }
    if(j===2)for(let r=0;r<42;r++){
     let u=r*18-331,v=45+26*sin(r*73)+u*u*.00042-h;
     L(u,v,u+6,v-12,'#a58b3180',3);
     E(u+6,v-12,4,3,r%3?cream:salmon)
    }
   })
  }
 }
 let sy=(1-pan)*430;
 at(0,sy,()=>{
  R(0,685,1600,240,'#305074');R(0,668,1600,21,'#ffecba',0,5);
  R(0,686,1600,17,'#202d4899');
  for(let i=-1;i<=6;i++)R(i*320+((road+8)*340)%320,837,171,13,'#fbeebf',1,2);
  R(0,883,1600,34,'#e7b351',0,4)
 })
}
