// A transparent pass over the stationary illustration. Coordinates match the
// original artwork. Keep the canvas at viewport size even at maximum zoom.
export function lightHall(canvas) {
  const c = canvas.getContext('2d');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const tau = 2*Math.PI;
  let ox=0, oy=0, scale=1, ratio=1, active=[], pops=[], frame, last=-100, stopped=false;
  const sin = Math.sin, cos = Math.cos;
  function glow(x,y,r,color,a) {
    const g = c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color); g.addColorStop(1,color+'00');
    c.globalAlpha=a; c.fillStyle=g; c.fillRect(x-r,y-r,r*2,r*2);
  }
  function star(x,y,r,col,a) {
    c.globalAlpha=a; c.fillStyle=col;
    c.beginPath();
    for (let i=0;i<8;i++) {
      const s = i%2 ? r*.24 : r;
      c.lineTo(x+s*cos(i*tau/8), y+s*sin(i*tau/8)*1.2);
    }
    c.fill();
  }
  function light(t) {
    c.globalCompositeOperation='lighter';
    for (const [x,y,r,col] of [[513,40,62,'#39bbff'],[712,490,44,'#38bcff'],[271,518,91,'#a235ff'],
      [251,953,81,'#1ecbff'],[733,938,75,'#41ec40'],[767,1258,110,'#ff5408'],[655,1371,48,'#ff8000'],
      [284,412,74,'#ff9518'],[762,426,68,'#ffa019'],[261,1150,62,'#ff8c27'],[511,221,63,'#ffa32e']]) {
      const flicker = y > 1200 ? 12 : 3;
      glow(x,y,r,col,.23+.1*sin(t*flicker+x)+.05*sin(t*flicker*2.7+y));
    }
    // Wisps drift from the cauldron, orbit the star globe and rise above the forge.
    for (let i=0;i<24;i++) {
      const k = (i*.618+t*(.38+i%4*.055))%1, a = sin(k*Math.PI);
      star(735+sin(i*4+k*5)*31,963-117*k,3+i%3,'#abff80',a*.8);
      star(654+sin(i*31)*k*68,1372-k*(30+i%6*11)+k*k*18,3,'#ffb13a',a);
      star(95+(i*93)%830,(i*143)%85,2+i%4,'#c5faff',a*.7);
    }
    for (const [x,y,r] of [[513,40,55],[251,949,69],[712,489,26],[273,522,65]]) {
      for (let i=0;i<14;i++) {
        const a=t*1.8+x-i*.055;
        star(x+r*cos(a),y+r*(.3*sin(a)-.25*cos(a)),i ? 3 : 7,'#ccfaff',1-i/14);
      }
    }
    // A short meteor, with a fading tail.
    const k = (t%11)/1.6;
    if (k<1) {
      const x=720-k*200, y=k*93-18;
      const tail=c.createLinearGradient(x,y,x+62,y-28);
      tail.addColorStop(0,'#ffffff'); tail.addColorStop(1,'#b4ebff00');
      c.globalAlpha=sin(k*Math.PI); c.lineWidth=2; c.strokeStyle=tail;
      c.beginPath(); c.moveTo(x,y); c.lineTo(x+62,y-28); c.stroke();
      star(x,y,6,'#ffffff',sin(k*Math.PI));
    }
    c.globalCompositeOperation='source-over'; c.globalAlpha=1;
  }
  function paint(ms) {
    const t=motion.matches ? 0 : ms/1000;
    c.resetTransform(); c.clearRect(0,0,canvas.width,canvas.height);
    c.setTransform(ratio*scale,0,0,ratio*scale,ratio*ox,ratio*oy);
    if (!motion.matches) light(t);
    c.setTransform(ratio,0,0,ratio,0,0);
    for (const p of active) {
      const x=ox+p.x*scale, y=oy+(p.y-40)*scale-5+sin(t*3+p.x)*2;
      glow(x,y,18,'#29ffbb',.8); c.globalAlpha=1;
      c.beginPath(); c.moveTo(x,y-8); c.lineTo(x+6,y); c.lineTo(x,y+8); c.lineTo(x-6,y); c.closePath();
      c.lineWidth=4; c.strokeStyle='#062727'; c.stroke();
      c.lineWidth=1.5; c.strokeStyle='#d5fff6'; c.stroke();
      c.fillStyle='#09e89c'; c.fill();
      c.fillStyle='#bcffec'; c.beginPath(); c.moveTo(x,y-6); c.lineTo(x-4,y); c.lineTo(x,y+4); c.fill();
    }
    pops = pops.filter(p => ms-p.start < 2600);
    for (const p of pops) {
      const k=(ms-p.start)/2600;
      const x=ox+p.x*scale, y=oy+p.y*scale-21-(motion.matches ? 0 : 25*k);
      c.font='bold 14px sans-serif'; c.textAlign='center'; c.lineWidth=5;
      c.strokeStyle='#170c12'; c.fillStyle='#ffe798'; c.globalAlpha=1-k*k;
      c.strokeText(p.text,x,y); c.fillText(p.text,x,y);
    }
    c.globalAlpha=1;
  }
  function loop(ms) {
    if(stopped) return;
    if (ms-last>=40) { paint(ms); last=ms; }
    if (!motion.matches || pops.length) frame=requestAnimationFrame(loop);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    if (!stopped) { last=-100; frame=requestAnimationFrame(loop); }
  }
  motion.addEventListener('change',refresh);
  return {
    workers(list) { active=list; refresh(); },
    pop(p,text) { pops.push({...p,text,start:performance.now()}); refresh(); },
    resize(w,h) {
      ratio=Math.min(2,window.devicePixelRatio||1);
      canvas.width=Math.round(w*ratio); canvas.height=Math.round(h*ratio);
    },
    camera(x,y,z) { ox=x; oy=y; scale=z; refresh(); },
    stop() { stopped=true; cancelAnimationFrame(frame); motion.removeEventListener('change',refresh); }
  };
}
