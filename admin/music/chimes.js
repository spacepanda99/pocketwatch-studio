// Seconds on the ad's timeline. The visual and audio paths consume the same
// events, including slightly longer rests between the three phone groups.
export function phoneScore(total,lastStart,phone) {
  const digits=phone.replace(/\D/g,'');
  // Beethoven, Ode to Joy. The opening ten notes land on the G major
  // resolution of Ross's score. Change the colour on repeated pitches.
  const tune=[83,83,84,86,86,84,83,81,79,79];
  const start=lastStart+.84;
  const span=total-start-.48;
  const step=span/(digits.length-1+.48);
  return Array.from(digits,(digit,i)=>{
    const at=start+step*(i+(i>=3?.24:0)+(i>=6?.24:0));
    return {digit,at,off:at+step*.94,pitch:tune[i%tune.length], mellow:tune[i%tune.length]===tune[(i-1)%tune.length]};
  });
}

import { recording } from './bell-recording.js?v=1';

// Repitch one clean strike from its measured 1088 Hz fundamental.
const bells = new WeakMap();
function bell(ctx) {
  if (!bells.has(ctx)) {
    const buffer = ctx.createBuffer(1,recording.length,24000);
    buffer.copyToChannel(recording,0);
    bells.set(ctx,buffer);
  }
  return bells.get(ctx);
}
export function scheduleBells(ctx,dest,score,from,end,when,nodes) {
  for (const {at,pitch,mellow} of score) {
    if (at<from-1e-6 || at>=end) continue;
    const src=ctx.createBufferSource(), g=ctx.createGain();
    src.buffer=bell(ctx);
    const rate=440*2**((pitch-69)/12)/1088;
    src.playbackRate.value=rate;
    const t=when+Math.max(0,at-from), len=Math.min(src.buffer.duration/rate,end-at);
    g.gain.setValueAtTime(1,t+Math.max(0,len-.08));
    g.gain.linearRampToValueAtTime(0,t+len);
    if (mellow) {
      const tone=ctx.createBiquadFilter();
      tone.type='highshelf';
      tone.frequency.value=2100;
      tone.gain.value=-5;
      src.connect(tone); tone.connect(g);
      nodes?.push(tone);
    } else src.connect(g);
    g.connect(dest); src.start(t); src.stop(t+len);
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
