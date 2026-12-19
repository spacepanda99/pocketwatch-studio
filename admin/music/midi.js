// Small Standard MIDI File reader for the Music studio (admin/music/studio.js). No dependencies.
// readMidi(arrayBuffer) -> { ppq, tempos: [{tick, sec, bpm}], timeSig: [{tick, sec, num, den}], key, tracks: [...], duration }
// Each track: { index, name, channel, program, notes: [{ start, end, pitch, vel }] } with times in seconds (tempo map applied).

export function readMidi(buf) {
  const d = new DataView(buf instanceof ArrayBuffer ? buf : buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
  let p = 0;
  const str = (n) => { let s = ''; for (let i = 0; i < n; i++) s += String.fromCharCode(d.getUint8(p + i)); p += n; return s; };
  const u32 = () => { const v = d.getUint32(p); p += 4; return v; };
  const u16 = () => { const v = d.getUint16(p); p += 2; return v; };
  if (str(4) !== 'MThd') throw new Error('Not a MIDI file');
  const hlen = u32(), format = u16(), ntr = u16(), div = u16();
  p += hlen - 6;
  if (div & 0x8000) throw new Error('SMPTE-timed MIDI files are not supported');
  const ppq = div;

  const raw = [];   // per track: events with absolute ticks
  for (let t = 0; t < ntr && p < d.byteLength; t++) {
    const id = str(4), len = u32(), end = p + len;
    if (id !== 'MTrk') { p = end; continue; }
    const ev = []; let tick = 0, run = 0;
    const vlq = () => { let v = 0, b; do { b = d.getUint8(p++); v = (v << 7) | (b & 0x7f); } while (b & 0x80); return v; };
    while (p < end) {
      tick += vlq();
      let st = d.getUint8(p);
      if (st & 0x80) p++; else st = run;
      if (st === 0xff) {
        const type = d.getUint8(p++), l = vlq(), at = p; p += l;
        ev.push({ tick, meta: type, at, len: l });
      } else if (st === 0xf0 || st === 0xf7) {
        p += vlq();
      } else {
        run = st;
        const hi = st & 0xf0, ch = st & 0x0f;
        const a = d.getUint8(p++), b = (hi === 0xc0 || hi === 0xd0) ? 0 : d.getUint8(p++);
        ev.push({ tick, hi, ch, a, b });
      }
    }
    p = end; raw.push(ev);
  }

  const text = (e) => { let s = ''; for (let i = 0; i < e.len; i++) s += String.fromCharCode(d.getUint8(e.at + i)); return s; };
  // tempo map (from every track, format 1 keeps it in track 0)
  const tempoEv = [];
  const sigEv = [];
  let key = null;
  for (const ev of raw) for (const e of ev) {
    if (e.meta === 0x51) tempoEv.push({ tick: e.tick, us: (d.getUint8(e.at) << 16) | (d.getUint8(e.at + 1) << 8) | d.getUint8(e.at + 2) });
    if (e.meta === 0x58) sigEv.push({ tick: e.tick, num: d.getUint8(e.at), den: 2 ** d.getUint8(e.at + 1) });
    if (e.meta === 0x59 && key === null) { const sf = d.getInt8(e.at), mi = d.getUint8(e.at + 1); key = keyName(sf, mi); }
  }
  tempoEv.sort((a, b) => a.tick - b.tick);
  if (!tempoEv.length || tempoEv[0].tick > 0) tempoEv.unshift({ tick: 0, us: 500000 });
  const tempos = []; let sec = 0;
  for (let i = 0; i < tempoEv.length; i++) {
    const e = tempoEv[i];
    if (i) sec += (e.tick - tempoEv[i - 1].tick) / ppq * tempoEv[i - 1].us / 1e6;
    if (tempos.length && tempos[tempos.length - 1].tick === e.tick) tempos.pop();
    tempos.push({ tick: e.tick, sec, bpm: 60e6 / e.us, us: e.us });
  }
  const t2s = (tick) => {
    let i = tempos.length - 1; while (i > 0 && tempos[i].tick > tick) i--;
    const s = tempos[i]; return s.sec + (tick - s.tick) / ppq * s.us / 1e6;
  };
  sigEv.sort((a, b) => a.tick - b.tick);
  const timeSig = (sigEv.length ? sigEv : [{ tick: 0, num: 4, den: 4 }]).map((s) => ({ ...s, sec: t2s(s.tick) }));

  const tracks = []; let duration = 0;
  raw.forEach((ev, index) => {
    let name = ''; const open = new Map(), notes = []; let program = null, chan = null;
    for (const e of ev) {
      if (e.meta === 0x03 && !name) name = text(e).trim();
      if (e.meta !== undefined) continue;
      if (e.hi === 0xc0 && program === null) program = e.a;
      const on = e.hi === 0x90 && e.b > 0, off = e.hi === 0x80 || (e.hi === 0x90 && e.b === 0);
      if (on || off) {
        const k = e.ch * 128 + e.a;
        if (on) { const list = open.get(k) || []; list.push(e); open.set(k, list); if (chan === null) chan = e.ch; }
        else { const list = open.get(k); const s = list && list.shift(); if (s) notes.push({ start: t2s(s.tick), end: t2s(e.tick), pitch: e.a, vel: s.b, ch: e.ch }); }
      }
    }
    for (const list of open.values()) for (const s of list) notes.push({ start: t2s(s.tick), end: t2s(s.tick) + 0.25, pitch: s.a, vel: s.b, ch: s.ch });
    if (!notes.length) return;
    notes.sort((a, b) => a.start - b.start || a.pitch - b.pitch);
    for (const n of notes) duration = Math.max(duration, n.end);
    tracks.push({ index, name: name || `Track ${index + 1}`, channel: chan, program, notes });
  });
  return { format, ppq, tempos: tempos.map(({ tick, sec, bpm }) => ({ tick, sec, bpm })), timeSig, key, tracks, duration };
}

const MAJ = ['Cb', 'Gb', 'Db', 'Ab', 'Eb', 'Bb', 'F', 'C', 'G', 'D', 'A', 'E', 'B', 'F#', 'C#'];
const MIN = ['Ab', 'Eb', 'Bb', 'F', 'C', 'G', 'D', 'A', 'E', 'B', 'F#', 'C#', 'G#', 'D#', 'A#'];
function keyName(sf, minor) { const i = sf + 7; return i < 0 || i > 14 ? null : (minor ? MIN[i] + ' minor' : MAJ[i] + ' major'); }

const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export const noteName = (p) => NAMES[p % 12] + (Math.floor(p / 12) - 1);

// Guess the key from the notes (Krumhansl-Schmuckler profiles), weighted by note length.
export function guessKey(notes) {
  const prof = { major: [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88], minor: [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17] };
  const h = new Array(12).fill(0);
  for (const n of notes) if (n.ch !== 9) h[n.pitch % 12] += Math.min(2, n.end - n.start);
  if (!h.some((x) => x)) return null;
  let best = null;
  for (const [mode, pr] of Object.entries(prof)) for (let r = 0; r < 12; r++) {
    const x = pr.map((_, i) => pr[(i - r + 12) % 12]);
    const mx = x.reduce((a, b) => a + b) / 12, mh = h.reduce((a, b) => a + b) / 12;
    let num = 0, dx = 0, dh = 0;
    for (let i = 0; i < 12; i++) { num += (x[i] - mx) * (h[i] - mh); dx += (x[i] - mx) ** 2; dh += (h[i] - mh) ** 2; }
    const c = num / Math.sqrt(dx * dh);
    if (!best || c > best.c) best = { c, name: NAMES[r] + ' ' + mode };
  }
  return best.name;
}
