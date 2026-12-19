// Seconds on the ad's timeline. The visual and audio paths consume the same
// events, including slightly longer rests between the three phone groups.
export function phoneScore(total,lastStart,phone) {
  const digits=phone.replace(/\D/g,'');
  const tune=[79,83,86,81,84,88,86,83,81,79];
  const start=lastStart+.84;
  const span=total-start-.48;
  const step=span/(digits.length-1+.48);
  return Array.from(digits,(digit,i)=>{
    const at=start+step*(i+(i>=3?.24:0)+(i>=6?.24:0));
    return {digit,at,off:at+step*.94,pitch:tune[i%tune.length]};
  });
}

// Render a struck bell once per note. Short upper partials soften into a
// longer pitched resonance. The tail is clipped smoothly at a loop boundary.
const banks=new WeakMap();
function bell(ctx,pitch) {
  if (!banks.has(ctx)) banks.set(ctx,new Map());
  const bank=banks.get(ctx);
  if (bank.has(pitch)) return bank.get(pitch);
  const rate=ctx.sampleRate, buf=ctx.createBuffer(1,Math.round(rate*.46),rate);
  const data=buf.getChannelData(0), omega=2*Math.PI*440*2**((pitch-69)/12);
  for (let j=0;j<data.length;j++) {
    const t=j/rate, x=omega*t;
    data[j]=.086*Math.min(1,t/.003,(.46-t)/.03)*(
      Math.sin(x)*Math.exp(-9*t)+.34*Math.sin(2.01*x)*Math.exp(-15*t)
      +.19*Math.sin(3.93*x)*Math.exp(-24*t)+.09*Math.sin(5.42*x)*Math.exp(-40*t));
  }
  bank.set(pitch,buf);
  return buf;
}
export function scheduleBells(ctx,dest,score,from,end,when,nodes) {
  for (const {at,pitch} of score) {
    if (at<from-1e-6 || at>=end) continue;
    const src=ctx.createBufferSource(), g=ctx.createGain();
    src.buffer=bell(ctx,pitch);
    const t=when+Math.max(0,at-from), len=Math.min(src.buffer.duration,end-at);
    g.gain.setValueAtTime(1,t+Math.max(0,len-.012));
    g.gain.linearRampToValueAtTime(0,t+len);
    src.connect(g); g.connect(dest); src.start(t,0,len);
    nodes?.push(src,g);
  }
}

// Follow the samples reaching the speakers instead of the render-ahead clock.
export function audibleTime(ctx) {
  const stamp=ctx.getOutputTimestamp?.();
  if (stamp?.performanceTime>0 && stamp.contextTime>0)
    return Math.min(ctx.currentTime,stamp.contextTime+Math.max(0,performance.now()-stamp.performanceTime)/1000);
  return Math.max(0,ctx.currentTime-(ctx.outputLatency || 0));
}
