// Sound lettering in portrait coordinates. Each letter follows the same
// curved air stream, so paused frames and real-time playback agree.
const ink = {
  H: 'M-23 -34 L-23 34 M22 -34 L22 34 M-22 2 L21 -3',
  I: 'M0 -33 L0 33',
  S: 'M22 -26 C10 -43 -30 -32 -22 -12 C-18 0 23 -5 23 15 C23 33 -8 43 -24 26'
};
const letters = [...'HISSSSSSSS'].map((c,i)=>({
  path:new Path2D(ink[c]), x:[48,106,160,225,282,333,378,418,453,484][i],
  scale:1.12*Math.pow(.89,i)
}));
const smooth=x=>{ x=Math.min(1,Math.max(0,x)); return x*x*(3-2*x); };

export function drawHiss(g,t,w,h) {
  if (t<0 || t>2.55) return;
  g.save();
  g.scale(w/720,h/1280);
  g.lineCap=g.lineJoin='round';
  letters.forEach(({path,x,scale},i)=>{
    const age=t-i*.066;
    const arrive=smooth(age/.22);
    const fade=1-smooth((age-1.32)/.52);
    if (!arrive || !fade) return;
    const u=x-110*(1-arrive)+20*age;
    const phase=u/87-.8;
    const ripple=u/78-5*t;
    const y=1110+42*Math.sin(phase)+12*Math.sin(ripple)-.13*u;
    g.save();
    g.globalAlpha=arrive*fade;
    g.translate(u,y);
    g.rotate(Math.atan(.483*Math.cos(phase)+.154*Math.cos(ripple)-.13));
    g.transform(scale,0,-.18*scale,scale,0,0);
    for (const [width,color] of [[34,'#221928'],[20,'#ffda63'],[9,'#fff8cf']]) {
      g.lineWidth=width;
      g.strokeStyle=color;
      g.stroke(path);
    }
    g.restore();
  });
  g.restore();
}

let recording;
export function loadHiss() {
  return recording ??= fetch(new URL('../horizontal/audio/sleep/tank-static.wav',import.meta.url))
    .then(r=>r.arrayBuffer())
    .then(data=>new OfflineAudioContext(2,1,44100).decodeAudioData(data))
    .catch(err=>{ console.warn('Tank hiss unavailable',err); recording=null; return null; });
}

export async function scheduleHiss(at,ctx,out,from,end,when,nodes) {
  if (at==null || end<=at || from>=at+2.55) return;
  const gain=ctx.createGain();
  gain.gain.value=.68;
  gain.connect(out);
  nodes?.push(gain);
  const buffer=await loadHiss();
  if (!buffer) return;
  const start=Math.max(at,from+ctx.currentTime-when,from);
  const duration=Math.min(end,at+buffer.duration)-start;
  if (duration<=0) return;
  const source=ctx.createBufferSource();
  source.buffer=buffer;
  source.connect(gain);
  nodes?.push(source);
  source.start(when+start-from,start-at,duration);
}
