// Fit whole beats to each fixed section. A swap uses the slot's beat
// count, never the source's BPM. Keep stretch ratios close to the recordings.
export const bpmFor = (section, beats) => 60 * beats / (section.b-section.a);
export function beatChoices(section) {
  const duration = section.b-section.a, out = [];
  for (let n=Math.ceil(duration*99/60); n<=duration*134/60; n++) out.push(n);
  return out;
}
export function defaultBeats(section,i) {
  const target = [104,115,125,106][i];
  const score = n => Math.abs(bpmFor(section,n)-target) + (n%2 ? 2 : 0);
  return beatChoices(section).sort((a,b) => score(a)-score(b))[0];
}

// Each entry is a source section index. The ending is back-timed so the
// final chord has two beats to ring out before the section ends.
export function takes(songs,i) {
  return songs.flatMap(song => {
    if (song.windows) return [{song,section:i,key:song.id+i,label:song.name+' · '+song.sections[i]}];
    const last = song.sections.length-1;
    return [[0,1],song.id==='A' ? [3,5] : [3,1],[2,4],[last]][i].map(section => ({
      song, section, key:song.id+section, label:song.name+' · '+song.sections[section]
    }));
  });
}
export function cutSpec(slot,i,beats,take) {
  const {song,section} = take;
  const beat = 60/song.bpm;
  if (song.windows) {
    // Keep the ending chord in place as the beat count changes.
    return {start:song.windows[i]+(i===3 ? (6-beats)*beat : 0),
      ratio:bpmFor(slot,beats)/song.bpm,duration:slot.b-slot.a,tail:0,
      warmth:[5400,970,0,3400][i]};
  }
  // Final accents measured at beat 168 and 151 respectively.
  const first = i===3 ? (song.id==='A' ? 168 : 151) + 2 - beats : song.bars[section]*4;
  return {start:song.offset + first*beat, ratio:bpmFor(slot,beats)/song.bpm,
    duration:slot.b-slot.a, tail:[.006,.045,.055,0][i],
    // Pull the bright accompaniment back under the anxious strings, then
    // open up the full recording for the work section.
    warmth:[5400,780,0,3400][i], gain:[song.id==='A' && section===0 ? 1.6 : .77,.62,1,.76][i]};
}

// Waveform-similarity overlap-add. Analyse once on the mix and apply exactly
// the same grain positions and windows to both channels and every stem.
// Advance through the recording at the target tempo while reading each grain
// at its original sample rate, preserving pitch.
export function grainPlan(buffer, spec) {
  const sr=buffer.sampleRate, length=Math.round((spec.duration+spec.tail)*sr);
  const hop=Math.round(.032*sr), overlap=Math.round(.012*sr), radius=Math.round(.011*sr);
  const source=buffer.getChannelData(0), start=Math.round(spec.start*sr);
  const grains=[];
  for (let at=0;at<length;at+=hop) {
    const center=start+Math.round(at*spec.ratio);
    let best=center;
    if (at && Math.abs(spec.ratio-1)>.0001) {
      const ref=grains[grains.length-1]+hop;
      let high=-Infinity;
      const search=(lo,hi,step,stride) => {
        for(let k=lo;k<=hi;k+=step) {
          let dot=0, energy=1e-9;
          for(let j=0;j<overlap;j+=stride) {
            const x=source[k+j];
            dot+=source[ref+j]*x;
            energy+=x*x;
          }
          const similarity=dot/Math.sqrt(energy);
          if(similarity>high) {high=similarity;best=k;}
        }
      };
      search(center-radius,center+radius,6,8);
      high=-Infinity;
      search(best-5,best+5,1,2);
    }
    grains.push(best);
  }
  return {length,hop,overlap,grains,warmth:spec.warmth,gain:spec.gain ?? 1};
}
export function renderCut(context,buffer,plan) {
  const {length,hop,overlap,grains}=plan;
  const out=context.createBuffer(buffer.numberOfChannels,length,buffer.sampleRate);
  const ramp=Float32Array.from({length:overlap},(_,j)=>.5-.5*Math.cos(Math.PI*j/overlap));
  for(let c=0;c<buffer.numberOfChannels;c++) {
    const src=buffer.getChannelData(c), dst=out.getChannelData(c);
    grains.forEach((offset,i) => {
      const at=i*hop, n=Math.min(length-at,hop+overlap);
      const blend=i ? Math.min(n,overlap) : 0;
      for(let j=0;j<blend;j++) dst[at+j]+=(src[offset+j]-dst[at+j])*ramp[j];
      dst.set(src.subarray(offset+blend,offset+n),at+blend);
    });
    // Linear processing on each part preserves the sum of the stems.
    if (plan.warmth) {
      const alpha=1-Math.exp(-2*Math.PI*plan.warmth/buffer.sampleRate);
      let y=0;
      for(let i=0;i<length;i++) {
        y+=alpha*(dst[i]-y);
        dst[i]=y*plan.gain;
      }
    }
  }
  return out;
}

// BS.1770 K weighting at the studio's fixed 48 kHz rate. Measure only the
// section itself, keeping any crossfade tail out of the loudness estimate.
function measure(buffer,duration) {
  const step=4800; // 100 ms hops with 400 ms overlapping blocks
  const hops=new Float64Array(Math.floor((duration*48000+1e-6)/step));
  let peak=0;
  for (let channel=0;channel<buffer.numberOfChannels;channel++) {
    const data=buffer.getChannelData(channel);
    let x1=0,x2=0,y1=0,y2=0,z1=0,z2=0;
    for (let i=0;i<data.length;i++) {
      const x=data[i];
      peak=Math.max(peak,Math.abs(x));
      if (i>=hops.length*step) continue;
      const y=1.53512485958697*x-2.69169618940638*x1+1.19839281085285*x2
        +1.69065929318241*y1-.73248077421585*y2;
      const z=y-2*y1+y2+1.99004745483398*z1-.99007225036621*z2;
      x2=x1; x1=x; y2=y1; y1=y; z2=z1; z1=z;
      hops[Math.floor(i/step)]+=z*z;
    }
  }
  const blocks=[];
  for(let i=3;i<hops.length;i++) {
    const energy=(hops[i]+hops[i-1]+hops[i-2]+hops[i-3])/(4*step);
    if (-.691+10*Math.log10(energy)>-70) blocks.push(energy);
  }
  if (!blocks.length) return {gain:1,hops};
  const mean=values=>values.reduce((a,b)=>a+b,0)/values.length;
  const gate=mean(blocks)/10;
  const lufs=-.691+10*Math.log10(mean(blocks.filter(x=>x>gate)));
  // Target -22 LUFS after the default -3 dB track fader. Reserve peak
  // headroom for the reaction cue and cap boosts on very quiet material.
  return {gain:Math.min(10**((-19-lufs)/20),.94/peak,4),hops};
}

// Ride broad swells using a centered loudness window. Smooth the changes
// between 100 ms measurements so individual drum hits keep their attacks.
export function matchSection(buffer,duration,plan) {
  const step=4800;
  if (!plan.ride) {
    const {gain,hops}=measure(buffer,duration);
    const db=Array.from(hops,(_,i)=>{
      const window=hops.slice(Math.max(0,i-2),i+3);
      const power=window.reduce((a,b)=>a+b,0)/(window.length*step);
      const level=-.691+10*Math.log10(power*gain*gain);
      if (level < -37) return 0;
      return Math.max(-3,Math.min(4,(-19-level)*.68));
    });
    // Hold the last correction during the final chord's natural decay.
    if (buffer.length===Math.round(duration*48000) && db.length>=7) db.fill(db[db.length-7],db.length-6);
    plan.ride=db.map((v,i)=>10**(((db[i-1]??v)+2*v+(db[i+1]??v))/80));
  }
  const ride=plan.ride;
  for(let c=0;c<buffer.numberOfChannels;c++) {
    const data=buffer.getChannelData(c);
    for(let i=0;i<data.length;i++) {
      const x=Math.max(0,i/step-.5),j=Math.floor(x);
      const a=ride[j]??ride.at(-1),b=ride[j+1]??a;
      data[i]*=a+(b-a)*(x-j);
    }
  }
  plan.level ??= measure(buffer,duration).gain;
  for(let c=0;c<buffer.numberOfChannels;c++) {
    const data=buffer.getChannelData(c);
    for(let i=0;i<data.length;i++) data[i]*=plan.level;
  }
}
