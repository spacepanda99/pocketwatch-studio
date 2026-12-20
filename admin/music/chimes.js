// Seconds on the ad's timeline. The visual and audio paths consume the same
// events, including slightly longer rests between the three phone groups.
export function phoneScore(total,lastStart,phone) {
  const digits=phone.replace(/\D/g,'');
  // Westminster Quarters, phrases 1 and 2 in G major, then D–G to close.
  const tune=[95,91,93,86,91,93,95,91,86,91];
  const start=lastStart+.84;
  // Leave room for the last highlight, the bell decay and a quiet hold.
  const span=Math.max(0,total-start-1.12);
  // Leave a brief, audible space after the area code and exchange.
  const groups=i=>Number(i>=3)+Number(i>=6);
  const gap=Math.min(.12,span/8);
  const rests=groups(digits.length-1)*gap;
  const step=Math.min(.28,(span-rests)/Math.max(1,digits.length-1));
  return Array.from(digits,(digit,i)=>{
    const at=start+step*i+groups(i)*gap;
    return {digit,at,off:at+step*.94,pitch:tune[i%tune.length]};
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
  for (const [i,{at,pitch}] of score.entries()) {
    if (at<from-1e-6 || at>=end) continue;
    const src=ctx.createBufferSource(), g=ctx.createGain();
    src.buffer=bell(ctx);
    const rate=440*2**((pitch-69)/12)/1088;
    src.playbackRate.value=rate;
    // Fade all overlapping strikes in a group before the next one starts.
    const boundary=score[i<3 ? 3 : 6];
    const release=i<6 && boundary ? boundary.at-.08 : end;
    const t=when+Math.max(0,at-from), len=Math.min(src.buffer.duration/rate,.55,end-at,release-at);
    g.gain.setValueAtTime(1,t+Math.max(0,len-.08));
    g.gain.linearRampToValueAtTime(0,t+len);
    src.connect(g);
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
