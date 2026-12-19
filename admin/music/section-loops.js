// Fit whole beats to each fixed section. A swap uses the slot's beat
// count, never the source's BPM. Keep stretch ratios close to the recordings.
export const bpmFor = (section, beats) => 60 * beats / (section.b-section.a);
export function beatChoices(section) {
  const duration = section.b-section.a, out = [];
  for (let n=Math.ceil(duration*99/60); n<=duration*134/60; n++) out.push(n);
  return out;
}
export function defaultBeats(section,i) {
  const target = [110,123,110][i];
  const score = n => Math.abs(bpmFor(section,n)-target) + (n%2 ? 2 : 0);
  return beatChoices(section).sort((a,b) => score(a)-score(b))[0];
}

// Each entry is a source section index. The ending is back-timed so the
// final chord has two beats to ring out before the section ends.
export function takes(songs,i) {
  return songs.flatMap(song => {
    const last = song.sections.length-1;
    return [[0,1],[2,4],[last]][i].map(section => ({
      song, section, key:song.id+section, label:song.name+' · '+song.sections[section]
    }));
  });
}
export function cutSpec(slot,i,beats,take) {
  const {song,section} = take;
  const beat = 60/song.bpm;
  // Final accents measured at beat 168 and 151 respectively.
  const first = i===2 ? (song.id==='A' ? 168 : 151) + 2 - beats : song.bars[section]*4;
  return {start:song.offset + first*beat, ratio:bpmFor(slot,beats)/song.bpm,
    duration:slot.b-slot.a, tail:i===2 ? 0 : .055};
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
  return {length,hop,overlap,grains};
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
  }
  return out;
}
