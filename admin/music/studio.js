// MUSIC STUDIO (the user, 2026-12-19): a music-production page under Creative for the audio of the vertical ads.
// Recorded audio (loops, renders) shows as waveforms and MIDI parts as piano rolls, all on one timeline with the
// tempo grid and markers such as "HIT 0:07". Per layer: mute, solo, volume, pan, start, trim, repeat, fades,
// transpose. Layers are loaded from files on the device; sessions and their files are kept in this browser
// (IndexedDB). It shows, arranges, mixes and previews only: MIDI parts play through a rough built-in synth, and the
// real instruments are rendered by the cloud music system (pocketwatch-music/ in the project files).
// Self-contained: no keys, no server calls. mountStudio(el) draws into el (views.music in admin.js).
import { beatChoices, bpmFor, defaultBeats, takes, cutSpec, grainPlan, renderCut, matchSection } from './section-loops.js?v=5';
import { readMidi, guessKey, noteName } from './midi.js?v=1';
import { setupFullscreen } from './fullscreen.js?v=1';
import { addFrameButtons, makeAdVideo, endScore } from './video.js?v=25';
import { scheduleBells, audibleTime } from './chimes.js?v=6';
import { flourishes, storySections } from './flourishes.js?v=4';
import { VERTICAL_STYLES } from './captions.js?v=8';

const BASE = new URL('./', import.meta.url).href;
const SR = 48000;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 10);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dbToGain = (db) => (db <= -60 ? 0 : 10 ** (db / 20));
const fmt = (t, dec = 2) => { t = Math.max(0, t); const m = Math.floor(t / 60), s = t - m * 60; return `${m}:${s.toFixed(dec).padStart(dec ? dec + 3 : 2, '0')}`; };
const num = (v, d = 0) => { const x = parseFloat(v); return Number.isFinite(x) ? x : d; };

// ---------------------------------------------------------------- instrument families (color + preview sound)
const FAMILIES = {
  slide: { label:'Muted trombone slide', color:'#bb7925' },
  strings: { label: 'Strings', color: '#c0702f' }, brass: { label: 'Brass', color: '#c9a227' }, winds: { label: 'Woodwinds', color: '#3f9a6a' },
  pluck: { label: 'Pluck (harp, pizzicato)', color: '#b8577a' }, bell: { label: 'Bell (glock, ticks)', color: '#6a8fd0' },
  timpani: { label: 'Timpani', color: '#8c5a3c' }, drums: { label: 'Drum kit', color: '#7a4ec2' }, swell: { label: 'Cymbal swell', color: '#5e6b7a' },
  guitar: { label: 'Distorted guitar', color: '#d1453b' }, bass: { label: 'Bass', color: '#2f6f8f' }, organ: { label: 'Organ / keys', color: '#4b8f8c' },
  piano: { label: 'Piano', color: '#55606e' }, silent: { label: 'Silent (show only)', color: '#888' },
};
const AUDIO_COLOR = '#b51417';
function familyOf(name) {
  const n = name.toLowerCase();
  if (/swell/.test(n)) return 'swell';
  if (/timp/.test(n)) return 'timpani';
  if (/drum|perc|kit|snare|kick|hat|brush/.test(n)) return 'drums';
  if (/glock|bell|tick|celesta|chime/.test(n)) return 'bell';
  if (/pizz|harp|pluck/.test(n)) return 'pluck';
  if (/viol|cello|string|contrabass|^basses/.test(n)) return 'strings';
  if (/horn|trumpet|tromb|tuba|brass/.test(n)) return 'brass';
  if (/flute|oboe|clar|bassoon|wind|piccolo|sax/.test(n)) return 'winds';
  if (/trumpet|bone/.test(n)) return 'brass';
  if (/^ep$|lead/.test(n)) return 'organ';
  if (/guitar/.test(n)) return 'guitar';
  if (/bass/.test(n)) return 'bass';
  if (/organ|keys|synth|pad/.test(n)) return 'organ';
  return 'piano';
}
const PRETTY = { violins1: 'Violins 1', violins2: 'Violins 2', violas: 'Violas', cellos: 'Cellos', basses: 'Basses', basses_pizz: 'Basses (pizzicato)', ticks: 'Watch ticks', timpani_roll: 'Timpani roll', cym_swell: 'Cymbal swell', harp: 'Harp', timpani: 'Timpani', perc: 'Percussion', horns: 'Horns', trombones: 'Trombones', tuba: 'Tuba', glock: 'Glockenspiel', trumpet: 'Trumpet', flute: 'Flute', oboe: 'Oboe', rock_drums: 'Drums', dist_guitar_L: 'Guitar L (distorted)', dist_guitar_R: 'Guitar R (distorted)', rock_bass: 'Bass', organ: 'Organ',
  melody_horn: 'Melody MIDI: horn', melody_violins: 'Melody MIDI: violins', melody_flute: 'Melody MIDI: flute',
  melody_oboe: 'Melody MIDI: oboe', melody_sax: 'Melody MIDI: alto sax', melody_lead: 'Melody MIDI: synth lead', melody_trumpet: 'Melody MIDI: muted trumpet',
  ep: 'Electric piano', pad: 'Warm pad', fbass: 'Bass', kit: 'Drums', brush: 'Brush drums', slap: 'Slap bass', gtr: 'Funk guitar', brass: 'Brass section', abass: 'Upright bass', piano: 'Piano', saxes: 'Sax section', bone: 'Trombone' };
// AI own melody parts (instrument names starting melody_) get these colors so they stand out from the backing
const MELODY_COLORS = { melody_horn: '#0b7fd6', melody_violins: '#1f4fd1', melody_flute: '#0e9f9a', melody_oboe: '#0b7fd6', melody_sax: '#1f4fd1', melody_lead: '#1f4fd1', melody_trumpet: '#1f4fd1' };
const pretty = (n) => PRETTY[n] || n.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
const ROLES = ['', 'Full mix', 'Base loop', 'Melody', 'Harmony', 'Bass', 'Drums', 'Hit', 'Transition', 'Sound effect', 'Ending'];


// Sections share one recording. A future aligned stem can use the same
// source offsets and beat map with a different source ID and URL.
const songs = [
  { id:'A', name:'Clear Flow', endingAt:84.066, bpm:120, offset:0.066, key:'G major',
    sections:['Intro','Verse','Chorus','Turnaround','Verse 2','Bridge','Ending'],
    parts:['intro','verse','theme','bridge','verse','bridge','ending'],
    bars:[0,4,12,20,22,30,36] },
  { id:'B', name:'Plumbing Pal', endingAt:83.296, bpm:110.02, offset:0.035, key:'',
    sections:['Intro','Theme A','Theme B','Theme A reprise','Build','Ending'],
    parts:['intro','verse','theme','verse','bridge','ending'],
    bars:[0,4,12,20,28,36] }
];
// Ad 4 uses four excerpts per recording with extra audio at each end
// for tempo fitting and crossfades. All Ross takes share the section grid.
const rossSongs = ['C','D','E'].map((id,index)=>({
  id, name:'Ross V'+(index+1), bpm:index===0 ? 108 : 110, key:'',
  sections:['Dreamy','Uh-oh','Working','Happy ending'],
  windows:[.15,4.15,12.15,25.8]
}));
const songsFor = ad => ad===4 ? [...songs,...rossSongs] : songs;
function clip(song, section, start, skip = 0, duration = 0) {
  const beat = 60 / song.bpm, bar = song.bars?.[section], next = song.bars?.[section+1];
  const source = 'lyria-' + song.id;
  return { id:uid(), kind:'audio', name:song.sections[section], role:section<song.sections.length-1 ? 'Base loop' : 'Ending',
    sourceId:song.id, stem:'mix', section, color:LOOP_COLORS[section], file:{name:song.name,library:source},
    start, trimIn:song.windows?.[section] ?? song.offset + (bar*4 + skip)*beat,
    len:duration || (next ? (next-bar)*4*beat : 0), repeat:1, vol:-3, pan:0,
    mute:false, solo:false, fadeIn:0.01, fadeOut:0.03, overlay:[] };
}
let MAN = { ads: [] };
let OPTIONS = [];            // every option of every ad, plus a blank session for an ad with none
const AD_KEY = 'pwMusicAd';
function optionsFor(n) { return OPTIONS.filter(o=>o.ad===n && o.ending); }

// End on the natural release of the last chord, before encoder silence.
// A and B are already hosted in full. C–E use continuous 20 s excerpts,
// not the noncontiguous recordings prepared for the loop editor.
const endings={
  A:{end:85.4,vol:-9}, B:{end:84.3,vol:-8.2}, C:{end:88.3,vol:-8.7},
  D:{end:87.4,vol:-7.6}, E:{end:87.5,vol:-8}
};
function endingLayer(song) {
  const {id,name}=song, {end,vol}=endings[id];
  const url=song.windows ? 'ending-'+id+'.mp3' : 'lyria-'+id+'.mp3';
  return {id:uid(),kind:'audio',name,role:'Ending',color:LOOP_COLORS[0],
    file:{name,url},start:0,trimIn:song.windows ? 0 : +(end-20).toFixed(2),
    len:20,repeat:1,vol,pan:0,mute:false,solo:false,fadeIn:.8,fadeOut:.05,overlay:[]};
}

const songById=id=>[...songs,...rossSongs].find(song=>song.id===id);
// Warm Again uses the V2 melody throughout. Start and release positions
// are in the packed recording, including room for the outgoing fade.
// The E carries over, F# leads to G, and the last chord rings out.
const warmAgain='lyria-4-warm';
const phrases=[
  {beats:4, start:.080, release:2.318, tail:.058, warmth:5700},
  {beats:10,start:4.078,release:9.583, tail:.052, warmth:3350},
  {beats:20,start:13.502,release:24.40,tail:.036, warmth:5600},
  {beats:6, start:25.606,release:29.27,tail:0, warmth:5200}
];
function makeOptions() {
  OPTIONS = MAN.ads.flatMap(ad => songsFor(ad.n).map(song => ({
    id:'lyria-'+ad.n+'-'+song.id, ad:ad.n, song,
    name:song.name+' · Section loops'
  })));
  if (MAN.ads.some(ad=>ad.n===4)) OPTIONS.unshift(...rossSongs.map(song=>({
    id:'lyria-4-'+song.id+'-beat',ad:4,song,beat:true,name:song.name+' · Opening beat'
  })));
  if (MAN.ads.some(ad=>ad.n===4)) OPTIONS.unshift({
    id:warmAgain,ad:4,song:songById('D'),name:'Ross · Warm Again'
  });
  for (const {n} of MAN.ads) OPTIONS.push(...[...songs,...rossSongs].map(song=>({
    id:'lyria-'+n+'-end-'+song.id, ad:n, song, ending:true, name:song.name
  })));
}
const adOf = (n) => MAN.ads.find((a) => a.n === n);

const EXAMPLE_VERSION = 10;   // 7: the music page by ad (old test sessions are cleared)
const EXAMPLES_GONE = /^ex-/;
const MANIFEST_V = 13;
const LOOP_COLORS = ['#c0702f', '#2f6f8f', '#5e6b7a', '#c9a227', '#7a4ec2', '#3f9a6a', '#b8577a', '#9a6200'];

// ---------------------------------------------------------------- storage (this browser only)
const idb = (() => {
  let p;
  const open = () => (p ||= new Promise((res, rej) => {
    const r = indexedDB.open('pwMusicStudio', 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('sessions', { keyPath: 'id' }); r.result.createObjectStore('files'); };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  }));
  const tx = async (store, mode, fn) => { const db = await open(); return new Promise((res, rej) => { const t = db.transaction(store, mode); const q = fn(t.objectStore(store)); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); }); };
  return {
    all: () => tx('sessions', 'readonly', (s) => s.getAll()),
    put: (v) => tx('sessions', 'readwrite', (s) => s.put(v)),
    // Commit the fork and restore the source's pre-edit state atomically.
    fork: (source,copy) => tx('sessions','readwrite',store=>{
      store.put(source);
      return store.add(copy);
    }),
    // Only add new records. A collision in another tab rolls back the batch.
    addCopies: copies => tx('sessions','readwrite',store=>{
      for (const copy of copies) store.add(copy);
    }),
    del: (id) => tx('sessions', 'readwrite', (s) => s.delete(id)),
    getFile: (id) => tx('files', 'readonly', (s) => s.get(id)),
    putFile: (id, v) => tx('files', 'readwrite', (s) => s.put(v, id)),
    delFile: (id) => tx('files', 'readwrite', (s) => s.delete(id)),
  };
})();

// ---------------------------------------------------------------- tempo grid
// session.tempo: [{ sec, bpm }] (a tempo map, e.g. from a MIDI file) ; session.sig: [num, den]
function gridLines(s, until) {
  const out = [], segs = s.tempo && s.tempo.length ? s.tempo : [{ sec: 0, bpm: s.bpm || 120 }];
  const per = s.sig ? s.sig[0] : 4, unit = 4 / (s.sig ? s.sig[1] : 4);   // beats in quarter notes
  if (s.tempoFrom==='Section editor') {
    let bar=1;
    segs.forEach(({sec,bpm},i)=>{
      const end=Math.min(until+1e-6,segs[i+1]?.sec ?? Infinity);
      let k=0;
      for (;sec+k*60/bpm<end-1e-6;k++) {
        out.push({t:sec+k*60/bpm,beat:out.length,bar:bar+Math.floor(k/per),inBar:k%per,isBar:k%per===0});
      }
      bar+=Math.ceil(k/per);
    });
    return out;
  }
  let t = 0, beat = 0, seg = 0, guard = 0;
  while (t <= until + 1e-6 && guard++ < 20000) {
    out.push({ t, beat, bar: Math.floor(beat / per) + 1, inBar: beat % per, isBar: beat % per === 0 });
    // advance one beat (unit quarter notes) through the tempo map, crossing tempo changes
    let left = unit;
    while (left > 1e-9) {
      while (seg + 1 < segs.length && segs[seg + 1].sec <= t + 1e-9) seg++;
      const spq = 60 / segs[seg].bpm, next = seg + 1 < segs.length ? segs[seg + 1].sec : Infinity;
      const need = left * spq;
      if (t + need <= next + 1e-9) { t += need; left = 0; } else { left -= (next - t) / spq; t = next; }
    }
    beat++;
  }
  return out;
}
function snapTo(s, t, mode, grid) {
  if (mode === 'off') return Math.max(0, Math.round(t * 100) / 100);
  let lines = grid;
  if (mode === 'bar') lines = grid.filter((g) => g.isBar);
  if (mode === 'eighth') { lines = []; for (let i = 0; i < grid.length; i++) { lines.push(grid[i]); if (grid[i + 1]) lines.push({ t: (grid[i].t + grid[i + 1].t) / 2 }); } }
  let best = lines[0] ? lines[0].t : 0;
  for (const g of lines) if (Math.abs(g.t - t) < Math.abs(best - t)) best = g.t;
  return best;
}

// ---------------------------------------------------------------- preview synth (rough on purpose)
let noiseBuf = null;
function noise(ctx) {
  if (noiseBuf && noiseBuf.sampleRate === ctx.sampleRate) return noiseBuf;
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return noiseBuf;
}
const hz = (p) => 440 * 2 ** ((p - 69) / 12);
function env(g, when, a, peak, hold, rel) {
  g.gain.setValueAtTime(0.0001, when); g.gain.linearRampToValueAtTime(peak, when + a);
  g.gain.setValueAtTime(peak, when + Math.max(a, hold)); g.gain.exponentialRampToValueAtTime(0.0001, when + Math.max(a, hold) + rel);
  return when + Math.max(a, hold) + rel + 0.05;
}
function osc(ctx, type, f, when, stop, detune = 0) { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = detune; o.start(when); o.stop(stop); return o; }
function noiseSrc(ctx, when, stop) { const n = ctx.createBufferSource(); n.buffer = noise(ctx); n.loop = true; n.start(when, Math.random()); n.stop(stop); return n; }
function filt(ctx, type, f, q = 0.7) { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; }
function drum(ctx, out, p, v, when) {
  const g = ctx.createGain(); g.connect(out);
  if (p === 35 || p === 36) { const o = osc(ctx, 'sine', 150, when, when + 0.5); o.frequency.exponentialRampToValueAtTime(45, when + 0.12); o.connect(g); env(g, when, 0.002, v * 0.9, 0.02, 0.3); return; }
  if ([41, 43, 45, 47, 48, 50].includes(p)) { const f = { 41: 90, 43: 110, 45: 130, 47: 150, 48: 175, 50: 200 }[p]; const o = osc(ctx, 'sine', f * 1.6, when, when + 0.6); o.frequency.exponentialRampToValueAtTime(f, when + 0.1); o.connect(g); env(g, when, 0.002, v * 0.7, 0.02, 0.35); return; }
  if (p === 38 || p === 40 || p === 37) { const n = noiseSrc(ctx, when, when + 0.3), b = filt(ctx, 'bandpass', 1800, 0.8); n.connect(b).connect(g); const o = osc(ctx, 'triangle', 190, when, when + 0.2); const og = ctx.createGain(); og.gain.value = 0.5; o.connect(og).connect(g); env(g, when, 0.002, v * 0.6, 0.01, 0.18); return; }
  if (p === 42 || p === 44 || p === 46) { const n = noiseSrc(ctx, when, when + 0.5), b = filt(ctx, 'highpass', 7500); n.connect(b).connect(g); env(g, when, 0.001, v * 0.3, 0.005, p === 46 ? 0.35 : 0.06); return; }
  // crash, ride, splash and anything else: a cymbal
  const ride = p === 51 || p === 59, n = noiseSrc(ctx, when, when + 2.6), b = filt(ctx, 'highpass', ride ? 6000 : 4500); n.connect(b).connect(g);
  env(g, when, 0.003, v * (ride ? 0.18 : 0.4), 0.01, ride ? 0.6 : 2.2);
}
function voice(ctx, out, fam, p, v, when, dur, elapsed=0) {
  if (fam === 'silent') return;
  v = clamp(v, 0, 1);
  if (fam === 'drums') return drum(ctx, out, p, v, when);
  const g = ctx.createGain(); g.connect(out);
  const f = hz(p);
  if (fam === 'slide') {
    // One articulated brass note. Bend continuously and close the mute as
    // the pitch falls. The entire release fits inside the MIDI note.
    const tone = ctx.createOscillator(), end = when + dur - elapsed;
    const harmonics = new Float32Array([0, .55, 1, .68, .5, .36, .24, .19, .12, .07]);
    tone.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(harmonics.length),harmonics));
    const mute = filt(ctx,'lowpass',1800,1.3);
    tone.connect(mute).connect(g);
    // Start at the current point in the bend when seeking into the jiggle.
    function envelope(param,points,exponential=false) {
      for (let i=1;i<points.length;i++) {
        const [a,x]=points[i-1], [b,y]=points[i];
        if (b<=elapsed) continue;
        if (a<=elapsed) {
          const t=(elapsed-a)/(b-a);
          param.setValueAtTime(exponential ? x*(y/x)**t : x+(y-x)*t,when);
        }
        const at=when+b-elapsed;
        if (exponential) param.exponentialRampToValueAtTime(y,at);
        else param.linearRampToValueAtTime(y,at);
      }
    }
    // Keep the original 220 ms reaction. Let one softer note settle and
    // fall away over the handle shot without another attack.
    const bend=Math.min(dur,.22);
    envelope(tone.frequency,[[0,f*.96],[bend*.12,f],[bend*.81,f*.72],[bend,f*.70],
      ...(dur>bend ? [[dur,f*.625]] : [])],true);
    envelope(mute.frequency,[[0,1800],[bend,530],...(dur>bend ? [[dur,390]] : [])],true);
    envelope(g.gain,[[0,0],[bend*.07,v*.41],[bend*.68,v*.28],
      ...(dur>bend ? [[bend,v*.18],[bend+(dur-bend)*.85,v*.13]] : []),[dur,0]]);
    tone.start(when); tone.stop(end);
    return;
  }
  if (fam === 'swell') { const n = noiseSrc(ctx, when, when + dur + 1.5), b = filt(ctx, 'highpass', 4000); n.connect(b).connect(g); g.gain.setValueAtTime(0.0001, when); g.gain.exponentialRampToValueAtTime(v * 0.45, when + dur * 0.5); g.gain.exponentialRampToValueAtTime(0.0001, when + dur + 1.2); return; }
  if (fam === 'timpani') { const o = osc(ctx, 'sine', f, when, when + dur + 1.6); o.connect(g); const n = noiseSrc(ctx, when, when + 0.15), b = filt(ctx, 'lowpass', 400), ng = ctx.createGain(); ng.gain.value = 0.4; n.connect(b).connect(ng).connect(g); env(g, when, 0.005, v * 0.8, Math.min(dur, 0.1), 1.2); return; }
  if (fam === 'bell') { const o = osc(ctx, 'sine', f, when, when + 1.8), o2 = osc(ctx, 'sine', f * 2.76, when, when + 0.8), g2 = ctx.createGain(); g2.gain.value = 0.25; o.connect(g); o2.connect(g2).connect(g); env(g, when, 0.002, v * 0.35, 0.01, dur < 0.3 ? 0.25 : 1.4); return; }
  if (fam === 'pluck') { const o = osc(ctx, 'triangle', f, when, when + 1.5), b = filt(ctx, 'lowpass', 2500); o.connect(b).connect(g); env(g, when, 0.003, v * 0.45, 0.01, 0.9); return; }
  const stop = when + dur + 0.6;
  if (fam === 'strings') { const b = filt(ctx, 'lowpass', 1400 + v * 2000); for (const dt of [-7, 7]) osc(ctx, 'sawtooth', f, when, stop, dt).connect(b); b.connect(g); env(g, when, dur < 0.25 ? 0.015 : 0.09, v * 0.12, dur, dur < 0.25 ? 0.08 : 0.25); return; }
  if (fam === 'brass') { const b = filt(ctx, 'lowpass', 500); b.frequency.setValueAtTime(500, when); b.frequency.linearRampToValueAtTime(1200 + v * 2800, when + 0.06); osc(ctx, 'sawtooth', f, when, stop).connect(b); b.connect(g); env(g, when, 0.03, v * 0.18, dur, 0.15); return; }
  if (fam === 'winds') { const b = filt(ctx, 'lowpass', 3000); osc(ctx, 'triangle', f, when, stop).connect(b); const o2 = osc(ctx, 'sine', f * 2, when, stop), g2 = ctx.createGain(); g2.gain.value = 0.2; o2.connect(g2).connect(b); b.connect(g); env(g, when, 0.035, v * 0.3, dur, 0.1); return; }
  if (fam === 'guitar') { const sh = ctx.createWaveShaper(), c = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; c[i] = Math.tanh(x * 6); } sh.curve = c; const b = filt(ctx, 'lowpass', 3200); for (const dt of [-6, 6]) osc(ctx, 'sawtooth', f, when, stop, dt).connect(sh); sh.connect(b).connect(g); env(g, when, 0.005, v * 0.12, dur, 0.12); return; }
  if (fam === 'bass') { const b = filt(ctx, 'lowpass', 700); osc(ctx, 'sawtooth', f, when, stop).connect(b); b.connect(g); env(g, when, 0.01, v * 0.35, dur, 0.1); return; }
  if (fam === 'organ') { const b = filt(ctx, 'lowpass', 2600); osc(ctx, 'square', f, when, stop).connect(b); osc(ctx, 'sine', f * 2, when, stop).connect(b); b.connect(g); env(g, when, 0.02, v * 0.08, dur, 0.1); return; }
  const b = filt(ctx, 'lowpass', 3000); osc(ctx, 'triangle', f, when, when + dur + 1.2).connect(b); b.connect(g); env(g, when, 0.004, v * 0.4, Math.min(dur, 0.2), 0.8);   // piano-ish
}
function click(ctx, out, when, accent) { const g = ctx.createGain(); g.connect(out); osc(ctx, 'square', accent ? 1760 : 1100, when, when + 0.05).connect(g); env(g, when, 0.001, accent ? 0.25 : 0.15, 0.005, 0.03); }

// ---------------------------------------------------------------- audio analysis
function peaksOf(buf) {
  const step = Math.max(1, Math.round(buf.sampleRate / 1000)), n = Math.ceil(buf.length / step);
  const min = new Float32Array(n), max = new Float32Array(n);
  let peak = 0, sum = 0;
  for (let c = 0; c < buf.numberOfChannels; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < n; i++) {
      let lo = 1, hi = -1;
      for (let j = i * step, e = Math.min(d.length, j + step); j < e; j++) { const x = d[j]; if (x < lo) lo = x; if (x > hi) hi = x; sum += x * x; }
      if (c === 0 || lo < min[i]) min[i] = lo; if (c === 0 || hi > max[i]) max[i] = hi;
      peak = Math.max(peak, Math.abs(lo), Math.abs(hi));
    }
  }
  const rms = Math.sqrt(sum / (buf.length * buf.numberOfChannels));
  return { min, max, rate: buf.sampleRate / step, peakDb: 20 * Math.log10(peak || 1e-9), rmsDb: 20 * Math.log10(rms || 1e-9) };
}
function wav(buf) {
  const ch = buf.numberOfChannels, n = buf.length, out = new DataView(new ArrayBuffer(44 + n * ch * 2));
  const w = (o, s) => { for (let i = 0; i < s.length; i++) out.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); out.setUint32(4, 36 + n * ch * 2, true); w(8, 'WAVEfmt '); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, ch, true);
  out.setUint32(24, buf.sampleRate, true); out.setUint32(28, buf.sampleRate * ch * 2, true); out.setUint16(32, ch * 2, true); out.setUint16(34, 16, true); w(36, 'data'); out.setUint32(40, n * ch * 2, true);
  const data = [...Array(ch)].map((_, c) => buf.getChannelData(c));
  for (let i = 0, o = 44; i < n; i++) for (let c = 0; c < ch; c++, o += 2) out.setInt16(o, clamp(data[c][i], -1, 1) * 0x7fff, true);
  return new Blob([out], { type: 'audio/wav' });
}
// a second tap confirms (no browser dialog, so it also works on phones and in embedded frames)
function twoTap(btn, ask, fn) {
  btn.onclick = () => {
    if (btn.dataset.armed) { clearTimeout(+btn.dataset.armed); fn(); return; }
    const was = btn.textContent; btn.textContent = ask; btn.classList.add('ms-armed');
    btn.dataset.armed = setTimeout(() => { btn.textContent = was; btn.classList.remove('ms-armed'); delete btn.dataset.armed; }, 3500);
  };
}
function download(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }

// ================================================================ the page
let cssLoaded = false;
export async function mountStudio(root, opts = {}) {
  if (!cssLoaded) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = BASE + 'studio.css?v=22'; document.head.append(l); cssLoaded = true; }
  if (!document.querySelector('link[data-caption-fonts]')) {
    const fonts = document.createElement('link');
    fonts.rel = 'stylesheet';
    fonts.dataset.captionFonts = '';
    fonts.href = 'https://fonts.googleapis.com/css2?family=Archivo+Black&family=Fredoka:wght@500;700&family=Montserrat:wght@700;900&display=swap';
    document.head.append(fonts);
  }
  const say = opts.toast || ((m) => console.log(m));
  const decodeCtx = new OfflineAudioContext(2, 1, SR);
  const buffers = new Map();   // file key -> { buf, peaks }
  let S = null;                // the open session
  let sel = null;              // { type: 'layer'|'marker', id }
  let pps = 60, laneScale = 1, pos = 0, playing = false, loop = false, metro = false, snap = 'beat', grid = [];
  let ctx = null, master = null, analyser = null, bus = new Map(), live = [], timer = null, raf = 0, ctxStart = 0, startPos = 0, cursor = 0;
  let saveT = 0;

  root.innerHTML = `<div class="ms">
    <div class="ms-head">
      <div class="ms-sess"><label class="ms-inl">Ad<select data-ad aria-label="Ad"></select></label>
        <div class="ms-track-pickers">
          <label class="ms-inl">Track<select data-sess aria-label="Track"></select></label>
          <label class="ms-inl ms-secpick">Section<select data-section aria-label="Section"><option value="">All</option></select></label>
        </div>
        <button class="btn ghost" data-new>New session</button>
      </div></div>
    <div data-player>
    <div class="ms-vidwrap" data-vidwrap>
      <div class="ms-video-frame">
        <canvas data-vid width="720" height="1280" aria-label="Ad preview"></canvas>
        <div class="ms-captions"></div>
        <div class="lwait" data-loading>
          <div class="lorb"><div class="lring"></div><div class="licons"></div></div>
          <span class="lclock" role="status">Loading video…</span>
          <button class="btn ghost" data-retry hidden>Retry</button>
        </div>
      </div>
    </div>
    <div class="ms-playline">
      <button class="btn red ms-play" data-play disabled>Play</button>
      <input type="range" data-progress aria-label="Playback position" min="0" max="1" step="0.01" value="0" disabled>
      <span class="ms-time"><span data-time>0:00.00</span> / <span data-total>0:00.00</span></span>
      <button type="button" data-fullscreen hidden></button>
    </div>
    </div>
      <div class="ms-roll"><canvas data-roll aria-label="MIDI piano roll. Click to seek."></canvas><i data-roll-head></i></div>
    <div class="ms-wave-stack"><div data-overview></div><i data-wave-head></i></div>
    <div class="ms-graphics card" data-graphics hidden>
      <label class="ms-inl">Graphic style<select data-graphic-style></select></label>
      <select aria-label="Jump to caption" data-caption-jump>
        <option value="">Jump to text…</option>
      </select>
      <label class="check"><input type="checkbox" data-group-contacts checked> Group contact info</label>
      <button class="btn ghost" data-caption-reset disabled>Reset position</button>
      <label class="check"><input type="checkbox" data-bells checked> Phone bells · Westminster Chimes</label>
      <button type="button" class="btn ghost" data-preview-end>Play end tag</button>
      <span class="small soft" data-contact-help>Pause and drag any contact line to move the group. Uncheck Group contact info to adjust one line.</span>
    </div>
    <p class="small soft" data-online role="status" hidden></p>
    <details class="card ms-caption-editor" data-caption-editor hidden>
      <summary>Captions</summary>
      <p class="small soft">Changes save by themselves and go to every client’s vertical ad. Switch a line off to hide it and keep its text.</p>
      <div data-caption-fields></div>
    </details>
    <section class="card ms-story" data-story hidden>
      <div class="ms-subhead"><h2>Section editor</h2>
        <label class="check"><input type="checkbox" data-fx-on checked> MIDI flourishes</label>
      </div>
      <div data-scenes></div>
    </section>
    <dialog data-replace-box aria-label="Replace with"><div class="ms-subhead"><h2>Replace with</h2><form method="dialog"><button class="btn ghost">Cancel</button></form></div>
      <p data-current></p><div data-choices></div><p class="small soft">Keeps the clip timing and fades. Each recording keeps its original tempo.</p>
    </dialog>
    <p class="ms-warn" data-warn hidden><span>Only the rough MIDI preview sounds are on, so the real recorded audio is silent.</span> <button class="btn red" data-restore>Hear the real audio</button></p>
    <details class="card ms-help"><summary>Playback &amp; export</summary>
    <div class="ms-bar">
      <div class="ms-transport">
        <button class="btn ghost" data-home aria-label="Back to start">⏮</button>
        <button class="ms-melsw" data-melsw hidden aria-pressed="true"></button>
        <span class="ms-bbt small soft" data-bbt></span>
        <span class="ms-meter" title="Output level"><i data-meter></i></span>
      </div>
      <div class="ms-opts">
        <label class="chip"><input type="checkbox" data-showvid> Show video</label>
        <label class="chip"><input type="checkbox" data-loop> Loop</label>
        <label class="chip"><input type="checkbox" data-metro> Click</label>
        <label class="ms-inl">Snap<select data-snap><option value="bar">Bar</option><option value="beat" selected>Beat</option><option value="eighth">1/8</option><option value="off">Off</option></select></label>
        <span class="ms-zoom"><button class="btn ghost" data-zout aria-label="Zoom out">−</button><button class="btn ghost" data-fit>Fit</button><button class="btn ghost" data-zin aria-label="Zoom in">+</button></span>
        <button class="btn ghost" data-tall aria-label="Lane height">↕</button>
      </div>
      <div class="ms-add">
        <label class="btn ghost ms-file">Add audio<input type="file" accept="audio/*,.wav,.mp3,.m4a,.aif,.aiff,.ogg,.flac" multiple data-add-audio hidden></label>
        <button class="btn ghost" data-add-marker>Add marker</button>
        <button class="btn ghost" data-export>Export mix (WAV)</button>
      </div>
    </div>
    </details>
    <details class="card ms-help ms-midi"><summary>MIDI tools</summary>
      <div class="ms-subhead"><label class="chip"><input type="checkbox" data-show-roll checked> Show piano roll</label></div>
      <p class="small soft" data-midi-caption></p>
      <div class="ms-add">        <label class="chip"><input type="checkbox" data-over> Show MIDI notes on audio waveforms</label>
      <label class="ms-inl"><input type="checkbox" data-pencil>Draw MIDI</label>
      <label class="ms-inl">Length<select data-duration><option value=".5">⅛</option><option value="1" selected>¼</option><option value="2">½</option><option value="4">Whole</option></select></label>
        <label class="btn ghost ms-file">Add MIDI<input type="file" accept=".mid,.midi,audio/midi" multiple data-add-midi hidden></label></div>
    </details>
    <details class="card ms-help" data-tracks><summary>Layers &amp; tracks</summary>
    <div class="ms-subhead"><button hidden class="btn ghost" data-undo-swap>Undo replacement</button></div>
    <p class="small soft" data-loop-only>Hold a clip or right-click it to replace it with a matching section from another arrangement.</p>
    <p class="ms-credit" data-credit hidden></p>

    <div class="ms-bar" data-loop-only>
      <label class="btn ghost">Use local originals<input type="file" hidden multiple accept=".wav,.flac,.mp3" data-sources></label>
      <span class="small" data-source-status></span>
    </div>
    <div class="ms-bar" data-library>
      <label class="ms-inl">Original loops<select data-library-section></select></label>
      <label class="ms-inl">Part<select data-stem><option value="mix">Full mix</option><option value="orchestra">Orchestra</option><option value="bass">Bass</option><option value="drums">Percussion</option></select></label>
      <label class="btn ghost" data-pack-label>Load stem pack<input type="file" accept=".pwstems" hidden data-pack></label>
      <button class="btn ghost" data-split-all title="Replace every full Lyria clip in this session with three editable tracks">Split all clips</button>
      <button class="btn ghost" data-listen>Audition</button>
      <button class="btn ghost" data-insert>Add at playhead</button>
      <label class="ms-inl">Fade (ms)<input type="number" min="0" max="2000" step="10" style="width:80px" data-fade value="90"></label>
      <button class="btn ghost" data-join>Crossfade into selected</button>
    </div>
    <div class="ms-tl card" data-tl><div class="ms-scroll" data-scroll><div class="ms-grid" data-grid></div><div class="ms-ph" data-ph></div></div></div>
    <p class="small soft ms-hint" data-hint></p>
    </details>
    <details class="card ms-help" data-settings><summary>Track settings &amp; session</summary>
      <label class="ms-inl" data-archive-label hidden>Earlier arrangements<select data-archive></select></label>
    <div class="ms-panels"><div class="card ms-panel" data-panel></div><div class="card ms-panel" data-spanel></div></div>
    </details>
    <details class="card ms-help"><summary>What you can control</summary><ul>
      <li><b>M and S on each track:</b> M mutes that track, S plays only the tracks with S on.</li>
      <li><b>Load arrangement</b> opens a saved variation and its video. Saves stay in this browser on this device. The first Ross V3 variation from video 4 gives videos 1–3 independent starting copies.</li>
      <li><b>Ad and Track:</b> pick an ad, then choose its soundtrack. Each option has the ad's length and its cuts as markers.</li>
      <li><b>Music loop</b> fits each take to the selected section. Tempo choices fit whole beats. Loop repeats the section with its MIDI, and Exit loop returns to the full arrangement. The library below keeps the original recordings at their native tempos.</li>
      <li><b>Section editor</b> uses four timed music sections. Tap a marker to seek. Use the playhead to time a cue or type its start in seconds from the beginning. Hear cue plays it alone. Play here starts just before it in the mix.</li>
      <li><b>Volume and pan:</b> tap a track's name, then use Volume and Pan in the panel below.</li>
      <li><b>Section:</b> pick one part of the song to zoom in and loop it. All goes back to the whole song.</li>
      <li><b>Video:</b> shows the ad above the timeline, moving with playback. Untick it to hide the video.</li>
      <li><b>Show MIDI notes on audio waveforms:</b> shows or hides the notes drawn over the waves. MIDI lanes only play a rough preview sound.</li>
      <li><b>Start, trim, repeat, fades, transpose:</b> in the panel when a track is picked. Add audio, Add MIDI and Add marker bring in more.</li>
      <li><b>Export mix (WAV):</b> saves what you hear as one file.</li>
    </ul></details>
    <div class="card ms-add">
      <select data-arrangements aria-label="Saved arrangements by video" style="max-width:100%;min-width:0" disabled></select>
      <button type="button" class="btn ghost" data-load-arrangement disabled>Load arrangement</button>
      <button type="button" class="btn red" data-save-arrangement disabled>Save arrangement</button>
      <span class="small soft" role="status" data-saved></span>
    </div>
  </div>`;
  const scroll = $('[data-scroll]', root), gridEl = $('[data-grid]', root), ph = $('[data-ph]', root);
  const narrow = () => root.clientWidth < 640;
  setupFullscreen($('[data-player]',root));
  const headW = () => (narrow() ? 136 : 168);
  const laneH = (l) => Math.round((l.kind === 'audio' ? (drawing() ? 196 : over && overParts(l).length ? (narrow() ? 124 : 132) : (narrow() ? 56 : 70)) : (narrow() ? 42 : 44)) * laneScale);
  // MIDI on top: an audio layer's overlay lists the MIDI parts drawn over its waveform (the toggle shows or hides them all)
  let over = (() => { try { return localStorage.getItem('pwMusicOver') !== '0'; } catch { return true; } })();
  const overParts = (l) => (l.overlay || []).map(byId).filter((x) => x && x.kind === 'midi');
  const RULER = 46;
  // admin.js draws a view into a detached element and shows it afterwards: wait until it's on screen to measure
  let shown = false;
  const whenShown = () => new Promise(resolve => {
    const observer = new ResizeObserver(() => {
      if (!root.clientWidth) return;
      observer.disconnect();
      shown = true;
      resolve();
    });
    observer.observe(root);
  });
  // leaving the page (another tab of the admin) stops the sound
  const gone = () => { if (!root.isConnected && (shown || root.hidden)) { stop(); vid?.destroy(); vid = null; removeEventListener('resize', onResize); removeEventListener('hashchange', onHash); return true; } return false; };
  const onHash = () => setTimeout(gone, 0);
  addEventListener('hashchange', onHash);

  // ------------------------------------------------ sessions
  let curAd = 4;
  const arrangements=$('[data-arrangements]',root), loadButton=$('[data-load-arrangement]',root);
  const sessionKey = n => 'pwMusicSession:'+n;
  const preferred = new Map();
  function remember(session) {
    preferred.set(session.ad,session.id);
    try {
      localStorage.setItem('pwMusicSession',session.id);
      localStorage.setItem(sessionKey(session.ad),session.id);
    } catch {}
  }
  function defaultTrack(n) {
    return preferred.get(n) || 'lyria-'+n+'-end-E';
  }
  const personal = saved => saved.filter(s=>!s.example).sort((a,b)=>(b.at||0)-(a.at||0));
  const forAd = (saved,n) => personal(saved).filter(s=>s.ad===n || s.ad==null);
  function trackOptions(n,saved) {
    return [...optionsFor(n), ...forAd(saved,n).map(s=>({id:s.id,name:s.name+' (yours)'}))];
  }
  let refresh=0, opening=false;
  async function fillSessions() {
    const request=++refresh, saved=await idb.all().catch(()=>[]);
    if (request!==refresh) return;
    const ab = $('[data-ad]', root);
    ab.innerHTML = MAN.ads.map((a) => `<option value="${a.n}">${esc(a.name)}</option>`).join(''); ab.value = String(curAd);
    const list=trackOptions(curAd,saved), box=$('[data-sess]',root);
    box.replaceChildren(...list.map(item=>new Option(item.name,item.id)));
    if (S && !list.some(item=>item.id===S.id)) box.add(new Option(S.name,S.id));
    if (S) box.value=S.id;
    // Keep the old loop editor and previously edited presets available.
    const archive=$('[data-archive]',root);
    const earlier=OPTIONS.filter(o=>o.ad===curAd && !o.ending);
    $('[data-archive-label]',root).hidden=!earlier.length;
    archive.replaceChildren(new Option('Open an earlier track…',''),...earlier.map(o=>new Option(o.name,o.id)));
    archive.onchange=()=>{ if (archive.value) openSession(archive.value); };
    const mine=personal(saved);
    const chosen=arrangements.value;
    arrangements.replaceChildren(new Option(mine.length?'Choose a saved arrangement…':'No arrangements saved in this browser',''));
    for (const item of mine) {
      const label=(item.ad ? 'Video '+item.ad+' · ' : '')+item.name+
        (mine.some(other=>other.id!==item.id && other.name===item.name && other.ad===item.ad)
          ? (item.ending ? ' · Full track' : ' · Earlier') : '');
      arrangements.add(new Option(label,item.id));
    }
    arrangements.value=mine.some(s=>s.id===chosen) ? chosen : mine.some(s=>s.id===S?.id) ? S.id : '';
    arrangements.disabled=!mine.length;
    loadButton.disabled=opening || !arrangements.value;
  }
  arrangements.onchange=()=>{ loadButton.disabled=opening || !arrangements.value; };
  loadButton.onclick=async()=>{
    if (!arrangements.value) return;
    await openSession(arrangements.value);
    $('.ms-head',root).scrollIntoView({block:'start'});
  };

  // The original lives in IndexedDB on the device that saved it. Seed
  // independent arrangements once, with each destination's own markers.
  function isRossOne(s) {
    return !s.example && s.ad===4 && /^rossv3variation(1|one)$/.test(
      String(s.name).toLowerCase().replace(/[^a-z0-9]/g,''));
  }
  async function shareRoss(source,saved) {
    if (!source) return;
    const key='pwRossSetup:'+source.id;
    try { if (localStorage.getItem(key)) return; } catch {}
    const copies=[];
    for (const ad of MAN.ads.filter(a=>a.n<4)) {
      const id='s-ross-'+ad.n+'-'+source.id;
      if (saved.some(s=>s.id===id)) continue;
      const copy=cloneSession(source);
      Object.assign(copy,{id,ad:ad.n,originalId:'lyria-'+ad.n+'-end-E',originalName:'Ross V3',
        name:forAd(saved,ad.n).some(s=>s.name===source.name) ? source.name+' (from video 4)' : source.name,
        look:cloneSession(source.look || loadLook(4)), copiedFrom:source.id,
        markers:ad.markers.map(([t,name,hit])=>({id:uid(),t,name,hit:!!hit}))});
      copies.push(copy);
    }
    if (copies.length) {
      try { await idb.addCopies(copies); }
      catch { say('Unable to copy Ross V3 to the other videos. The original is safe.',true); return; }
      saved.push(...copies);
      for (const copy of [source,...copies]) {
        preferred.set(copy.ad,copy.id);
        try { localStorage.setItem(sessionKey(copy.ad),copy.id); } catch {}
      }
    }
    try { localStorage.setItem(key,'1'); } catch {}
  }

  const saveArrangement=$('[data-save-arrangement]',root), savedLabel=$('[data-saved]',root);
  let opened=null;
  const cloneSession = session => JSON.parse(JSON.stringify(session));
  saveArrangement.onclick=async()=>{
    if (!opened || fitting || saveArrangement.disabled) return;
    const source=S, baseline=opened;
    saveArrangement.disabled=true;
    try {
      const saved=await idb.all(), list=trackOptions(source.ad,saved);
      if (S!==source) return;
      const originalId=source.originalId || source.id;
      const originalName=source.originalName || OPTIONS.find(o=>o.id===originalId && (o.beat || o.id===warmAgain))?.name || OPTIONS.find(o=>o.id===originalId)?.song.name || source.name;
      let index=1,name;
      do { name=originalName+' · Variation '+index++; }
      while (list.some(item=>item.name===name+' (yours)' || item.name===name));
      const copy={...cloneSession(source),look:cloneSession(currentLook),id:'s-'+uid(),name,originalName,originalId,example:false,at:Date.now()};
      clearTimeout(saveT); saveT=0;
      await idb.fork(baseline,copy);
      if (S!==source) return;
      // Keep playback, selection and the existing live mixer bindings.
      Object.assign(S,{id:copy.id,name,originalId,originalName,example:false,at:copy.at});
      if (looks.get(S.ad)===currentLook) looks.set(S.ad,cloneSession(currentLook));
      S.look=currentLook;
      opened=copy;
      remember(S);
      if (isRossOne(copy)) await shareRoss(copy,saved);
      arrangements.value='';
      spanel(); await fillSessions();
      savedLabel.textContent='Saved '+name+' in this browser. Use Load arrangement to reopen it.';
      say('Saved '+name);
      queueOnline();
    } catch(err) {
      savedLabel.textContent='Could not save this variation. '+err.message;
      say(savedLabel.textContent,true);
    } finally { if (S===source) saveArrangement.disabled=false; }
  };

  const slotLayers = i => S.layers.filter(l=>l.slot===i);
  const takeKey = l => l ? l.sourceId+l.section : '';
  // Keep each downbeat on its section marker. Continue the outgoing
  // recording under the incoming one, using the same overlap on both sides.
  const overlaps = [.18,.32,.42];
  function smoothJoin(l) {
    if ((S.ad!==4 && !S.copiedFrom) || l.slot==null || !l.cut || l.cut.pulse) return l;
    const joins=S.warm ? phrases.map(p=>p.tail) : overlaps;
    const tail = joins[l.slot] ?? 0;
    l.cut = {...l.cut,tail};
    l.len = +(l.cut.duration+tail).toFixed(6);
    if (l.slot>0) l.fadeIn=joins[l.slot-1];
    if (tail) l.fadeOut=tail;
    l.equalPower=true;
    return l;
  }
  function sectionMix(slot,i,beats,take,old) {
    const {song,section,label} = take, cut = cutSpec(slot,i,beats,take);
    if (S.warm && song.id==='D') {
      const p=phrases[i];
      // Fit complete phrases at the arranged tempos. A manual tempo
      // change uses the regular beat-based cutter until reset.
      if (beats===p.beats) Object.assign(cut,{start:p.start,
        ratio:(p.release-p.start)/(cut.duration+p.tail),warmth:p.warmth,legato:true});
    }
    const fresh = clip(song,section,slot.a);
    return smoothJoin({...fresh,...old, slot:i, cut, start:slot.a, trimIn:0, repeat:1,
      len:+(cut.duration+cut.tail).toFixed(6), fadeIn:[.005,.006,.045,.055][i], fadeOut:cut.tail || .075,
      name:label, sourceId:song.id, file:fresh.file, section, color:fresh.color});
  }
  function replacePart(l,mix) {
    if (!l.group) return mix;
    const part = l.cut?.pulse ? beatPart(mix) : asStem(mix,l.stem);
    return {...part,original:mix,group:l.group,id:l.id,vol:l.vol,pan:l.pan,
      mute:l.mute,solo:l.solo,overlay:l.overlay};
  }
  function sectionGrid(list) {
    S.tempo = list.map((x,i)=>({sec:x.a,bpm:bpmFor(x,S.sectionBeats[i])}));
    S.tempoFrom = 'Section editor';
    S.bpm = S.tempo[0].bpm;
  }
  async function setupSlots(list,saved) {
    if (!list || S.sectionBeats?.length===list.length) return;
    const previousSlots = S.sectionBeats;
    if (/^s-before-(cuts|four)-/.test(S.id)) {
      // Leave old cuts and MIDI in place as independent timeline layers.
      // No automatic fitting or cue moves when auditioning a backup.
      for (const l of S.layers) {
        delete l.scene;
        delete l.slot;
        if (l.original) delete l.original.slot;
      }
      S.sectionBeats=list.map(defaultBeats);
      S.cueTimes=list.map(x=>x.at);
      return;
    }
    // Preserve the original browser arrangement, including custom trims.
    if (saved && S.example) {
      const backup = (previousSlots ? 's-before-four-' : 's-before-cuts-')+S.id;
      const stored = await idb.all();
      if (!stored.some(s=>s.id===backup)) {
        await idb.put({...saved,id:backup,example:false,name:saved.name+' · Previous cuts'});
      }
    }
    S.sectionBeats = S.warm ? phrases.map(p=>p.beats) : list.map(defaultBeats);
    if (S.cueTimes?.length===3) {
      // The former opening cue belongs to the reaction, not the dream.
      const times=S.cueTimes;
      S.cueTimes=list.map(x=>x.at);
      for (const l of S.layers.filter(l=>l.scene!=null)) l.scene++;
      if (S.example) setFlourish(0,list[0].cue);
      for (let i=1;i<list.length;i++) {
        const layer=cueLayer(i);
        if (!layer) continue;
        if (S.example && layer.cue===['','startle','tap','sparkle'][i]) {
          layer.start=list[i].at;
          setFlourish(i,list[i].cue);
        } else placeCue(i,times[i-1]);
      }
    }
    if (!S.example && !previousSlots) return;
    if (S.example || S.length===19.99) S.length=20;
    const roots = new Map();
    for (const l of S.layers) {
      const mix = l.original || l;
      if (mix.stem==='mix' && songsFor(S.copiedFrom ? 4 : S.ad).some(song=>song.id===mix.sourceId)) roots.set(mix.id,mix);
    }
    const clips = [...roots.values()].sort((a,b)=>a.start-b.start);
    const upgrading = !!saved;
    list.forEach((slot,i)=>{
      const oldIndex = upgrading ? [0,-1,1,2][i] : i;
      const old = previousSlots ? clips.find(l=>l.slot===oldIndex) : clips[oldIndex];
      const options = takes(songsFor(S.copiedFrom ? 4 : S.ad),i);
      if (!old) {
        if (S.example && i===1) {
          const preferred = clips[0]?.sourceId || OPTIONS.find(o=>o.id===S.id)?.song.id;
          const take = options.find(o=>o.song.id===preferred) || options[0];
          const insert = S.layers.findIndex(l=>l.kind==='audio' && l.start>slot.a);
          S.layers.splice(insert<0 ? S.layers.length : insert,0,sectionMix(slot,i,S.sectionBeats[i],take));
        }
        return;
      }
      const take = options.find(o=>o.key===takeKey(old)) || options.find(o=>o.song.id===old.sourceId);
      const mix = sectionMix(slot,i,S.sectionBeats[i],take,old);
      S.layers = S.layers.map(l=>(l.original || l).id===old.id ? replacePart(l,mix) : l);
    });
    if (S.example || S.layers.some(l=>l.slot!=null)) sectionGrid(list);
  }
  function pruneCuts() {
    const keep = new Set(S.layers.flatMap(l=>[fileKey(l),l.original && fileKey(l.original)]));
    for (const k of buffers.keys()) if (k.includes('@') && !keep.has(k)) buffers.delete(k);
  }
  let fitting = false;
  async function changeSlot(i,key,beats,allowUndo=true) {
    if (fitting) { renderStory(sections()); return; }
    const session = S, list = sections(), parts = slotLayers(i);
    const previous = parts[0]?.original || parts[0], oldBeats = S.sectionBeats[i];
    const take = takes(songsFor(S.copiedFrom ? 4 : S.ad),i).find(o=>o.key===key);
    const mix = take && sectionMix(list[i],i,beats,take,previous);
    const collapse=!!(parts[0]?.group && take && !hasStems(take.song.id));
    const next = !mix ? [] : parts.length && !collapse ? parts.map(l=>replacePart(l,mix)) :
      !parts.length && S.layers.some(l=>l.cut?.pulse) && hasStems(mix.sourceId) ? beatGroup(mix) : [mix];
    fitting = true; saveArrangement.disabled=true;
    scenes.setAttribute('aria-busy','true');
    try {
      await Promise.all(next.map(ensureBuffer));
      if (S!==session || parts.some(l=>!S.layers.includes(l))) return;
      S.layers = S.layers.flatMap(l=>{
        const index=parts.indexOf(l);
        return index<0 ? [l] : next[index] ? [next[index]] : [];
      });
      if (!parts.length) S.layers.push(...next);
      if (sel && parts.some(l=>l.id===sel.id) && (!next.length || collapse)) sel=null;
      S.sectionBeats[i] = beats;
      sectionGrid(list);
      const undo = $('[data-undo-swap]',root);
      undo.hidden = !allowUndo || !previous || !mix;
      undo.onclick = async () => {
        if (S!==session || !next.every(l=>S.layers.includes(l))) return;
        try {
          await Promise.all(parts.map(ensureBuffer));
          if (S!==session || !next.every(l=>S.layers.includes(l))) return;
          S.layers=S.layers.flatMap(l=>l===next[0] ? parts : next.includes(l) ? [] : [l]);
          S.sectionBeats[i]=oldBeats;
          sectionGrid(sections()); sel=null; undo.hidden=true;
          pruneCuts(); changed({layout:true}); panel(); spanel();
        } catch(err) { say(err.message,true); }
      };
      pruneCuts(); changed({layout:true}); panel(); spanel();
    } catch(err) {
      if (session===S) { renderStory(list); say('Could not fit this loop. '+err.message,true); }
    } finally {
      fitting = false; if (session===S) saveArrangement.disabled=false;
      scenes.removeAttribute('aria-busy');
    }
  }

  function buildExample(ex) {
    const ad = adOf(ex.ad), song = ex.song;
    const layers = ex.ending ? [endingLayer(song)] : (storySections(ad) || []).map((slot,i)=>{
      const take = takes([song],i)[0];
      return clip(song,take.section,slot.a);
    });
    return { id:ex.id, name:ex.name, ad:ad.n, ending:!!ex.ending, example:true, exVer:EXAMPLE_VERSION,
      length:20, bpm:song.bpm, sig:[4,4], key:song.key, master:0, layers,
      credit:'AI · Lyria · '+song.name, tempo:null, tempoFrom:'',
      markers:ad.markers.map(([t,name,hit]) => ({id:uid(),t,name,hit:!!hit})) };
  }
  function midiLayers(m, fileName) {
    // the cloud engine writes short notes of an instrument to "<name>_short": fold those into the instrument's layer
    const by = new Map();
    for (const t of m.tracks) {
      const base = t.name.replace(/_short$/, '');
      if (!by.has(base)) by.set(base, { name: base, notes: [], tracks: [] });
      const g = by.get(base); g.tracks.push(t.name);
      for (const n of t.notes) g.notes.push([+n.start.toFixed(4), +(n.end - n.start).toFixed(4), n.pitch, n.vel]);
    }
    return [...by.values()].map((g) => {
      g.notes.sort((a, b) => a[0] - b[0]);
      const fam = familyOf(g.name);
      return { id: uid(), kind: 'midi', name: pretty(g.name), role: MELODY_COLORS[g.name] ? 'Melody' : '', color: MELODY_COLORS[g.name] || FAMILIES[fam].color, sound: fam, file: { name: fileName, track: g.tracks.join(' + ') }, start: 0, vol: 0, pan: 0, mute: false, solo: false, transpose: 0, velPct: 100, notes: g.notes };
    });
  }
  const openSession = id => locked(()=>loadSession(id));
  async function locked(work) {
    if (opening) return;
    opening=true;
    const controls=$$('[data-ad],[data-sess],[data-archive],[data-new],[data-load-arrangement]',root);
    for (const el of controls) el.disabled=true;
    try { await work(); }
    finally {
      opening=false;
      for (const el of controls) el.disabled=false;
      loadButton.disabled=!arrangements.value;
    }
  }
  async function loadSession(id) {
    stop();
    saveArrangement.disabled=true;
    arrangements.value='';
    savedLabel.textContent='Save a numbered variation in this browser.';
    storyBox.hidden = true;
    playButton.disabled = progress.disabled = true;
    expanded.clear();
    $('[data-undo-swap]',root).hidden=true;
    if (saveT) { clearTimeout(saveT); saveT = 0; S.at = Date.now(); await idb.put(S); }
    if (onlineT) sendOnline();
    let saved = (await idb.all().catch(() => [])).find((s) => s.id === id);
    const ex = OPTIONS.find((e) => e.id === id);
    if (saved && saved.example && saved.exVer !== EXAMPLE_VERSION) { await idb.del(saved.id).catch(() => {}); saved = null; }   // older example: rebuild
    S = saved || (ex ? buildExample(ex) : null);
    if (!S) S = buildExample(optionsFor(curAd)[0] || OPTIONS[0]);
    for (const l of S.layers) if (l.drawn && l.name==='My melody') {
      l.name='MIDI effects · '+FAMILIES[l.sound].label;
      l.role='Sound effect';
    }
    const story = S.ending ? null : storySections(adOf(S.ad));
    if (!saved && id===warmAgain) S.warm=true;
    await setupSlots(story,saved);
    if (!saved && S.warm) {
      S.credit='Warm Again · Ross V2 · Melody & harmony throughout, bass and percussion during work';
      S.layers=S.layers.flatMap(l=>{
        if (l.slot==null) return [l];
        const group=uid();
        return Object.keys(stemNames).map(stem=>({
          ...asStem(l,stem),group,original:l,
          mute:stem!=='orchestra' && l.slot!==2,
          vol:l.vol-(stem==='drums' ? 3 : stem==='bass' ? 1 : 0)
        }));
      });
    }
    if (!saved && ex?.beat) {
      S.credit='AI · '+ex.song.name+' melody & bass · Plumbing Pal opening percussion';
      S.layers=S.layers.flatMap(l=>l.slot==null ? [l] : beatGroup(l));
    }
    if (story && (S.ad===4 || S.copiedFrom) && !S.smoothJoins) {
      for (const l of S.layers) {
        smoothJoin(l);
        if (l.original) smoothJoin(l.original);
      }
      if (S.example) {
        // Retire the reaction cue once. Preserve imported and hand-drawn
        // notes, plus any later choices the editor makes in the dropdown.
        if (S.singleReaction) setFlourish(1,'');
        else story.forEach((_,i) => setFlourish(i,''));
        S.cueTimes ??= story.map(x=>x.at);
      }
      S.smoothJoins=true;
    }
    if (story && !S.cueTimes) {
      S.cueTimes = story.map(x => +x.at.toFixed(2));
      if (S.example && S.ad!==4) story.forEach((x,i) => setFlourish(i,x.cue));
    }
    if (S.ad) curAd = S.ad;
    try { localStorage.setItem(AD_KEY, String(curAd)); } catch {}
    sel = null; pos = 0; region = null; $('[data-loop]',root).checked = loop = false;
    remember(S);
    if (!S.example) savedLabel.textContent='Loaded '+S.name+' · Video '+curAd;

    setVideo();
    clearCuts(); await loadBuffers(); await whenShown();
    for (const el of $$('[data-loop-only], [data-library], [data-hint]',root)) el.hidden=!!S.ending;
    opened=cloneSession(S);
    saveArrangement.disabled=false;
    playButton.disabled = progress.disabled = false;
    const cr = $('[data-credit]', root); cr.textContent = (S.credit || '').replace('AI music ·','AI ·'); cr.hidden = !S.credit;
    fit(); layout(); panel(); spanel(); hint(); melSwitch(); await fillSessions();
    showOnline();
  }

  async function loadBuffers() {
    const files = new Map(S.layers.filter(l => l.kind === 'audio').map(l => [fileKey(l),l]));
    if (!S.ending) for (const song of songs) {
      const l = clip(song,0,0);
      files.set(fileKey(l),l);
    }
    await Promise.all([...files.values()].map(l => ensureBuffer(l).catch(e => say('Could not load '+l.file.name+': '+e.message,true))));
    updateSources();
  }
  // Original recordings stay intact. The cache contains only rendered audio,
  // while the session saves the source and the cut recipe.
  const rawKey = l => l.file.peaks ? l.file.peaks+'#'+l.file.key : l.file.library || l.file.url || l.file.blob;
  const fileKey = l => l.cut ? rawKey(l)+'@'+JSON.stringify(l.cut) : rawKey(l);
  const jsonCache = new Map();
  const pendingBuffers = new Map();
  async function ensureBuffer(l) {
    const k = fileKey(l);
    if (buffers.has(k)) return buffers.get(k);
    if (pendingBuffers.has(k)) return pendingBuffers.get(k);
    const request = l.cut ? buildCut(l) : decodeSource(l);
    pendingBuffers.set(k,request);
    try { return await request; } finally { pendingBuffers.delete(k); }
  }
  async function buildCut(l) {
    if (l.cut.pulse) return renderPulse(l);
    const base = {...l,cut:null};
    const levelMatch = S.ad===4 || !!S.copiedFrom;
    const input = await ensureBuffer(base);
    // Reuse the mix's alignment so the three separated parts still sum to it.
    const plan = l.stem==='mix' ? grainPlan(input.buf,l.cut) :
      (await ensureBuffer({...clip(songById(l.sourceId),0,0),cut:l.cut})).plan;
    const buf = renderCut(decodeCtx,input.buf,plan);
    if (levelMatch) {
      // Measure after time fitting and tone shaping. Share the full mix's
      // gain with all stems and leave the user's volume faders independent.
      matchSection(buf,l.cut.duration,plan);
    }
    const result = {buf,peaks:peaksOf(buf),plan};
    buffers.set(fileKey(l),result);
    return result;
  }
  function clearCuts() {
    for (const key of buffers.keys()) if (key.includes('@')) buffers.delete(key);
  }
  async function decodeSource(l) {
    const k = fileKey(l);
    if (l.stem && Object.hasOwn(stemNames,l.stem)) return stemBuffer(l);
    if (l.file.peaks) {   // a waveform picture with no sound of its own
      if (!jsonCache.has(l.file.peaks)) jsonCache.set(l.file.peaks, fetch(BASE + l.file.peaks).then((r) => r.json()));
      const c = (await jsonCache.get(l.file.peaks))[l.file.key];
      const v = { buf: { ghost: true, duration: c.srcEnd - c.srcStart, sampleRate: c.sampleRate, numberOfChannels: c.channels, source: c.sourceDuration, srcStart: c.srcStart },
        peaks: { min: Float32Array.from(c.min, (x) => x / 127), max: Float32Array.from(c.max, (x) => x / 127), rate: c.rate, peakDb: c.peakDb, rmsDb: c.rmsDb } };
      buffers.set(k, v); return v;
    }
    let bytes;
    if (l.file.library) {
      const stored = await idb.getFile(l.file.library);
      if (stored) bytes = stored.bytes;
      else {
        const response = await fetch(BASE + l.file.library + '.mp3');
        if (!response.ok) throw new Error('Recording unavailable. Try loading the original file.');
        bytes = await response.arrayBuffer();
      }
    } else if (l.file.url) bytes = await (await fetch(BASE + l.file.url)).arrayBuffer();
    else { const f = await idb.getFile(l.file.blob); if (!f) throw new Error('the file is no longer stored in this browser'); bytes = f.bytes.slice(0); }
    const buf = await decodeCtx.decodeAudioData(bytes);
    const v = { buf, peaks: peaksOf(buf) };
    buffers.set(k, v); return v;
  }
  function save() {
    queueOnline();
    clearTimeout(saveT);
    saveT = setTimeout(async () => { saveT = 0; S.at = Date.now(); await idb.put(JSON.parse(JSON.stringify(S))).catch((e) => say('Couldn\'t save in this browser: ' + e.message, true)); fillSessions(); }, 500);
  }
  // a change to the session: save it, redraw, and restart playback so the change is heard
  function changed(opts = {}) {
    if (opts.layout) for (const l of S.layers) constrainCue(l);
    save();
    if (opts.layout) layout();
    else { fillSections(); drawAll(); }
    if (playing && opts.replay !== false) play(pos);
  }

  // ------------------------------------------------ geometry
  const enabled = l => l.scene == null || !S.fxOff;
  const audible = l => enabled(l) && (S.layers.some(x => enabled(x) && x.solo) ? l.solo : !l.mute);
  function clipLen(l) { const b = buffers.get(fileKey(l)); if (!b) return 0; const whole = b.buf.duration - (l.trimIn || 0); return Math.max(0.01, l.len ? Math.min(l.len, whole) : whole); }
  function layerSpan(l) {
    l=timed(l);
    if (l.windowed) return [l.start,l.until];
    if (l.kind === 'audio') return [l.start, l.start + clipLen(l) * (l.repeat || 1)];
    if (!l.notes.length) return [l.start, l.start];
    let a = Infinity, b = 0; for (const n of l.notes) { a = Math.min(a, n[0]); b = Math.max(b, n[0] + n[1]); }
    return [l.start + a, l.start + b];
  }
  const contentEnd = () => Math.max(S.length || 0, ...S.layers.map((l) => layerSpan(l)[1]), 1);
  const totalLen = () => contentEnd() + 0.5;
  const viewW = () => Math.max(100, (scroll.clientWidth || root.clientWidth) - headW());
  function fit() { pps = clamp(viewW() / totalLen(), 4, 800); }

  // ------------------------------------------------ layout (DOM rows; lane canvases only as wide as the view)
  const tracks = $('[data-tracks]',root), settings = $('[data-settings]',root);
  tracks.ontoggle = () => { if (tracks.open && shown && S) layout(); };

  // A flourish is a normal MIDI layer, so the roll, mixer, save and export
  // all use the same notes. Keep the slot time even when Off is selected.
  const storyBox = $('[data-story]',root), scenes = $('[data-scenes]',root);
  const fxOn = $('[data-fx-on]',root);
  const cueLayer = i => S.layers.find(l => l.scene === i);
  function setFlourish(i, key) {
    const old = cueLayer(i), preset = flourishes[key];
    if (!preset) {
      if (!old) return;
      if (sel?.id === old.id) sel = null;
      S.layers.splice(S.layers.indexOf(old),1);
      for (const l of S.layers) if (l.overlay) l.overlay = l.overlay.filter(id => id !== old.id);
      return;
    }
    const layer = old || { id:uid(), kind:'midi', scene:i, file:{name:'MIDI flourish'},
      role:'Sound effect', start:S.cueTimes[i], pan:0, mute:false, solo:false, transpose:0, velPct:100 };
    Object.assign(layer, { cue:key, name:(i+1)+' · '+preset.name, sound:preset.sound,
      color:FAMILIES[preset.sound].color, vol:preset.vol, notes:preset.notes.map(n => n.slice()) });
    if (!old) S.layers.push(layer);
    constrainCue(layer);
  }
  function constrainCue(l) {
    if (l.scene == null) return;
    const {a,b} = storySections(adOf(S.ad))[l.scene];
    const duration = Math.max(...l.notes.map(n => n[0]+n[1]));
    l.start = S.cueTimes[l.scene] = +clamp(l.start,a,b-duration).toFixed(2);
  }
  const cueOptions = '<option value="">Off</option>' + Object.entries(flourishes)
    .map(([key,p]) => '<option value="'+key+'">'+esc(p.name)+'</option>').join('');
  function renderStory(list) {
    storyBox.hidden = !!S.ending || !list[0]?.cue;
    if (storyBox.hidden) return;
    fxOn.checked = !S.fxOff;
    if (scenes.children.length !== list.length) {
      scenes.innerHTML = list.map((_,i) => `
        <div class="ms-scene" data-scene="${i}">
          <div class="ms-scene-info">
            <div><strong></strong> <span class="soft"></span></div>
            <div class="ms-points"></div>
            <div class="ms-cut">
              <label>Music loop<select data-take></select></label>
              <label>Tempo (BPM)<select data-beats></select></label>
              <button class="btn ghost" data-loop-slot>Loop</button>
            </div>
          </div>
          <div class="ms-cue">
            <label>MIDI flourish<select data-cue>${cueOptions}</select></label>
            <label>Start (s)<input type="number" data-at step="0.01" inputmode="decimal"></label>
            <div class="ms-cue-actions">
              <button class="btn ghost" data-place>Use playhead</button>
              <button class="btn ghost" data-hear>Hear cue</button>
              <button class="btn ghost" data-context>Play here</button>
            </div>
          </div>
        </div>`).join('');
    }
    list.forEach(({name,a,b},i) => {
      const row = scenes.children[i], layer = cueLayer(i);
      row.dataset.start = a;
      row.dataset.end = b;
      row.setAttribute('role','group');
      row.setAttribute('aria-label',name);
      $('strong',row).textContent = (i+1)+'. '+name;
      $('.soft',row).textContent = fmt(a)+' – '+fmt(b);
      $('.ms-points',row).innerHTML = S.markers.filter(m => m.t>=a && m.t<b)
        .map(m => `<button data-point="${m.t}">${fmt(m.t)} ${esc(m.name)}</button>`).join('');
      const choices = $('[data-take]',row), tempo = $('[data-beats]',row);
      choices.innerHTML = '<option value="">No loop</option>' + takes(songsFor(S.copiedFrom ? 4 : S.ad),i)
        .map(o=>'<option value="'+o.key+'">'+esc(o.label)+'</option>').join('');
      choices.value = takeKey(slotLayers(i)[0]);
      tempo.innerHTML = beatChoices(list[i]).map(n=>'<option value="'+n+'">'+bpmFor(list[i],n).toFixed(2)+'</option>').join('');
      tempo.value = S.sectionBeats[i];
      const button = $('[data-loop-slot]',row), active = loop && region?.a===a;
      button.setAttribute('aria-pressed',String(active));
      button.textContent = active ? 'Exit loop' : 'Loop';
      $('[data-cue]',row).value = layer?.cue || '';
      const input = $('[data-at]',row);
      input.min = a;
      input.max = (b - (layer ? layerSpan(layer)[1]-layer.start : .01)).toFixed(2);
      input.value = S.cueTimes[i].toFixed(2);
      $('[data-hear]',row).disabled = !layer;
    });
  }
  fxOn.onchange = () => {
    S.fxOff = !fxOn.checked;
    stopPreview();
    changed();
  };
  function placeCue(i,time) {
    const {a,b} = sections()[i], layer = cueLayer(i);
    S.cueTimes[i] = +clamp(time,a,b-.01).toFixed(2);
    if (layer) { layer.start = S.cueTimes[i]; constrainCue(layer); }
    if (Math.abs(time-S.cueTimes[i])>.005) say('Moved to the nearest time that fits in this section.');
  }
  scenes.onchange = e => {
    const i = +e.target.closest('[data-scene]').dataset.scene;
    stopPreview();
    if (e.target.matches('[data-take],[data-beats]')) {
      const row=scenes.children[i];
      return changeSlot(i,$('[data-take]',row).value,+$('[data-beats]',row).value);
    }
    if (e.target.matches('[data-cue]')) setFlourish(i,e.target.value);
    else placeCue(i,num(e.target.value,S.cueTimes[i]));
    changed({layout:true}); panel();
  };
  scenes.onclick = e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const i = +btn.closest('[data-scene]').dataset.scene, layer = cueLayer(i);
    if (btn.matches('[data-loop-slot]')) {
      const exit = loop && region?.a===sections()[i].a;
      stop(); pickSection(exit ? '' : String(i));
      if (!exit) play(region.a);
      return;
    }
    if (btn.matches('[data-place]')) {
      placeCue(i,pos); changed({layout:true}); panel(); return;
    }
    stop(); movePh();
    if (btn.matches('[data-hear]')) {
      ensureCtx(); ctx.resume();
      const out = ctx.createGain();
      out.gain.value = dbToGain(layer.vol);
      out.connect(ctx.destination);
      preview = {stop:() => out.disconnect()};
      const start = ctx.currentTime + .04;
      for (const n of layer.notes) playNote(ctx,out,layer,n,start+n[0]);
      return;
    }
    const section = sections()[i];
    const frame = $('[data-vidwrap]',root);
    if (!frame.hidden && frame.getBoundingClientRect().top < 0) frame.scrollIntoView({block:'start'});
    if (region && region.a !== section.a) pickSection('');
    if (btn.hasAttribute('data-point')) seek(+btn.dataset.point);
    else play(Math.max(section.a,S.cueTimes[i]-.7));
  };

  let region = null;   // { a, b, name } while one section is picked
  function sections() {
    const story = storySections(adOf(S.ad));
    if (story) return story;
    const ms = [...S.markers].sort((p, q) => p.t - q.t), end = contentEnd(), out = [];
    const starts = ms.filter((m, i) => (ms[i + 1] ? ms[i + 1].t : end) - m.t >= 0.75);
    if (!starts.length || starts[0].t > 0.5) starts.unshift({ t: 0, name: 'Start' });
    starts.forEach((m, i) => out.push({ a: m.t, b: starts[i + 1] ? starts[i + 1].t : end, name: m.name }));
    return out;
  }
  function fillSections() {
    const box = $('[data-section]', root), list = sections();
    renderStory(list);
    box.innerHTML = '<option value="">All</option>' + list.map((x, i) => `<option value="${i}">${i + 1}. ${esc(x.name)} (${fmt(x.a)} to ${fmt(x.b)})</option>`).join('');
    const i = region ? list.findIndex((x) => Math.abs(x.a - region.a) < 1e-3 && Math.abs(x.b - region.b) < 1e-3) : -1;
    if (region && i < 0) region = null;      // the section went away (a marker moved or was removed)
    box.value = i < 0 ? '' : String(i);
  }
  function pickSection(i) {
    const list = sections(), x = list[+i];
    region = i === '' || !x ? null : { a: x.a, b: x.b, name: x.name, index:+i };
    $('[data-loop]',root).checked = loop = !!region;
    if (region) {
      const span = region.b - region.a;
      pps = clamp(viewW() / (span + 0.6), viewW() / totalLen(), 800);
      layout(); scroll.scrollLeft = Math.max(0, (region.a - 0.3) * pps);
      seek(region.a);
    } else { fit(); layout(); scroll.scrollLeft = 0; if (playing) play(pos); }
    drawAll();
  }
  const overview = $('[data-overview]',root);
  const expanded = new Set();
  let rows = [];
  // Keep the fitted audio and picture markers intact. A moved boundary
  // changes the playback window, never the tempo or the underlying takes.
  const windows = new Map();
  // Extend at the track fader level unless the user chose a quieter repeat.
  const repeatDb = i => S.backgroundDb?.[i] ?? 0;
  function fitWindows(ends=S.loopEnds || {}) {
    windows.clear();
    if (!Object.keys(ends).length) return;
    const list=storySections(adOf(S.ad));
    if (!list) return;
    let cursor=0, prev=null;
    list.forEach(({a,b},i)=>{
      if (!slotLayers(i).length) { cursor=Math.max(cursor,b); prev=null; return; }
      const stop=ends[i] ?? b;
      // An extension repeats underneath subsequent clips. Only shortening
      // a clip can bring the next entrance forward.
      const extended=stop>b;
      const size=stop-cursor;
      const normalJoin=prev && prev.slot===i-1 && cursor===a;
      const overlap=normalJoin ? slotLayers(i-1)[0].cut?.tail : 0;
      const join=prev ? Math.min(overlap || .045,size/3,(prev.stop-prev.start)/3) : 0;
      if (prev && !prev.bed) { prev.tail=join; prev.fadeOut=join; }
      prev={slot:i,fromIntro:prev?.slot===0,start:cursor,stop,tail:0,fadeIn:join || Math.min(.005,size/3),fadeOut:Math.min(.075,size/3)};
      if (extended) {
        prev.bed={at:b, duration:Math.min(slotLayers(i)[0].cut?.tail || .08,stop-b),
          gain:dbToGain(repeatDb(i))};
      }
      windows.set(i,prev);
      cursor=Math.min(stop,b);
    });
  }
  function timed(l) {
    if (!windows.size || l.slot==null || !l.cut || l.windowed) return l;
    const w=windows.get(l.slot);
    if (!w) return {...l,windowed:true,until:l.start,repeat:0};
    // Percussion has no crossfade tail. Never start another drum hit
    // just to fill the melody's release when a different row is resized.
    const pulse=!!l.cut.pulse;
    const until=pulse ? w.stop : w.stop+w.tail;
    // Use the recorded release for a complete take, loop on the beat for extensions.
    const cycle=!w.bed && until-w.start<=clipLen(l)+1e-6 ? clipLen(l) : Math.min(l.cut.duration,clipLen(l));
    return {...l,...w,windowed:true,until,cycle,equalPower:!pulse,
      fadeIn:pulse ? l.fadeIn : w.fadeIn, fadeOut:pulse ? l.fadeOut : w.fadeOut,
      repeat:cycle ? Math.ceil((until-w.start-1e-6)/cycle) : 0};
  }

  function addEdge(row,l) {
    const list=sections(), i=l.slot, home=list[i].b, max=list.at(-1).b;
    const edge=document.createElement('button');
    edge.type='button'; edge.className='ms-end'; edge.dataset.edge=i;
    edge.setAttribute('role','slider');
    edge.setAttribute('aria-label','End of '+list[i].name);
    edge.setAttribute('aria-valuemax',max);
    edge.title='Drag to resize loop · Home restores section end · End fills session';
    const hint=document.createElement('span');
    edge.append(hint); row.append(edge);
    const value=()=>S.loopEnds?.[i] ?? home;
    const min=()=>+(timed(l).start+.05).toFixed(2);
    const set=(v)=>{
      S.loopEnds ??= {};
      if (v===home) delete S.loopEnds[i]; else S.loopEnds[i]=v;
      changed({layout:true});
    };
    edge.onkeydown=e=>{
      const delta=e.shiftKey ? .01 : .1;
      const v=({ArrowLeft:value()-delta,ArrowRight:value()+delta,Home:home,End:max})[e.key];
      if (v==null) return;
      e.preventDefault();
      set(+clamp(v,min(),max).toFixed(2));
      overview.querySelector('[data-edge="'+i+'"]')?.focus({preventScroll:true});
    };
    edge.onpointerdown=e=>{
      if (e.button!==0 || !e.isPrimary || fitting) return;
      e.preventDefault();
      const rect=row.getBoundingClientRect(), scale=rect.width/contentEnd(), low=min();
      const start=value(), session=S;
      let next=start;
      edge.setPointerCapture(e.pointerId);
      edge.classList.add('moving');
      const move=ev=>{
        const raw=clamp(start+(ev.clientX-e.clientX)/scale,low,max);
        const snap=list.find(x=>x.b>=low && Math.abs(raw-x.b)*scale<=9);
        next=snap?.b ?? +raw.toFixed(2);
        hint.textContent=(snap ? '✓ ' : '')+next.toFixed(2)+'s';
        hint.style.left=clamp(next*scale,42,rect.width-42)-next*scale+'px';
        fitWindows({...S.loopEnds,[i]:next});
        drawOverview();
      };
      edge.onpointermove=move;
      edge.onlostpointercapture=()=>{
        edge.onpointermove=edge.onpointerup=edge.onlostpointercapture=null;
        edge.classList.remove('moving');
        fitWindows(); drawOverview();
      };
      edge.onpointerup=ev=>{
        if (session!==S || next===start) return;
        edge.onlostpointercapture=null;
        set(next);
      };
      hint.textContent=start.toFixed(2)+'s';
    };
    return edge;
  }
  function buildOverview() {
    fitWindows();
    const groups = new Map();
    for (const l of S.layers.filter(l=>l.kind==='audio')) {
      const id = l.original?.id || l.id;
      if (!groups.has(id)) groups.set(id,[]);
      groups.get(id).push(l);
    }
    overview.replaceChildren();
    rows = [];
    for (const [id,tracks] of groups) {
      const first = tracks[0], original = first.original || first;
      const open = expanded.has(id);
      const bar = document.createElement('button');
      bar.className='ms-wave';
      bar.type='button';
      bar.setAttribute('aria-expanded',String(open));
      bar.title=original.name;
      bar.setAttribute('aria-label','Track options for '+original.name);
      const canvas=document.createElement('canvas');
      bar.append(canvas);
      const row=document.createElement('div');
      row.className='ms-wave-row';
      row.append(bar); overview.append(row);
      const edge=first.slot!=null && first.cut ? addEdge(row,first) : null;
      rows.push({canvas,tracks,bar,edge,row});
      if (canSplit(first) || first.slot!=null) wireReplace(bar,first);
      bar.onclick=()=>{
        if (replaceBox.open) return;
        if (open) expanded.delete(id); else expanded.add(id);
        buildOverview(); drawOverview();
        rows.find(r=>r.tracks[0]===first)?.bar.focus({preventScroll:true});
      };
      if (!open) continue;
      const drawer=document.createElement('div');
      drawer.className='ms-stem-options';
      const label=document.createElement('strong');
      label.textContent=original.name;
      drawer.append(label);
      overview.append(drawer);
      const button=(name,handler)=>{
        const b=document.createElement('button');
        b.type='button'; b.className='btn ghost'; b.textContent=name; b.onclick=handler;
        drawer.append(b); return b;
      };
      if (canSplit(first) || first.slot!=null) button('Replace with…',()=>replaceMenu(first));
      if (windows.get(first.slot)?.bed) {
        const i=first.slot, control=document.createElement('label');
        control.className='small';
        control.textContent='Repeat level ';
        const level=document.createElement('select');
        level.dataset.background=i;
        for (const db of [-18,-14,-10,-6,-3,0]) level.add(new Option(db===0 ? 'Same as first play' : db+' dB',db));
        level.value=String(repeatDb(i));
        level.onchange=()=>{
          S.backgroundDb ??= {};
          S.backgroundDb[i]=Number(level.value);
          fitWindows(); changed();
        };
        control.append(level); drawer.append(control);
      }
      if (first.slot!=null && !first.group && !canSplit(first)) {
        const note=document.createElement('span');
        note.className='small soft'; note.textContent='Full mix only';
        drawer.append(note);
      }
      if ((canSplit(first) || first.group) && !hasStems(first.sourceId)) {
        button('Load stem pack',()=>$('[data-pack]',root).click());
        continue;
      }
      const options=canSplit(first) ? Object.keys(stemNames) : tracks.map(l=>l.stem);
      for (const stem of options) {
        const track=canSplit(first) ? first : tracks.find(l=>l.stem===stem);
        if (track.ghost) continue;
        const title=track.cut?.pulse ? 'Opening beat' : stemNames[stem] || 'Track';
        const toggle=button(title,async()=>{
          const enabled=audible(track);
          let target=track;
          if (canSplit(track)) {
            const parts=await splitClips([track],toggle);
            if (!parts) return;
            target=parts.find(l=>l.stem===stem);
          }
          // In solo mode, switching a part on adds it to the solo set.
          const soloMode=S.layers.some(l=>l.solo);
          target.mute=enabled;
          target.solo=soloMode && !enabled;
          for (const l of S.layers) refreshHead(l);
          updateBus(); changed({replay:false});
        });
        toggle.dataset.switch=stem || 'audio';
        toggle.setAttribute('role','switch');
        toggle.setAttribute('aria-label',title+' for '+original.name);
        toggle.style.setProperty('--part',stemColors[stem] || track.color);
      }
    }
  }
  function drawOverview() {
    const end=contentEnd();
    for (const {canvas,tracks,bar,edge,row} of rows) {
      const w=canvas.clientWidth,h=canvas.clientHeight,d=window.devicePixelRatio || 1;
      if (!w || !h) continue;
      canvas.width=Math.round(w*d); canvas.height=Math.round(h*d);
      const g=canvas.getContext('2d');
      g.scale(d,d);
      const scale=w/end;
      for (const beat of grid) {
        g.fillStyle=beat.isBar?'#ffffff20':'#ffffff09';
        g.fillRect(beat.t*scale,0,1,h);
      }
      const switches=row.nextElementSibling?.classList.contains('ms-stem-options') ? $$('[data-switch]',row.nextElementSibling) : [];
      for (const track of tracks) {
        const l=timed(track);
        for(const b of switches) if(canSplit(l) || b.dataset.switch===(l.stem || 'audio')) {
          b.setAttribute('aria-checked',String(audible(l)));
        }
        const pk=buffers.get(fileKey(l))?.peaks,len=clipLen(l);
        if (!pk || !len) continue;
        const [a,b]=layerSpan(l);
        g.fillStyle=l.color;
        g.globalAlpha=audible(l) ? .24 : .07;
        g.fillRect(a*scale,1,(b-a)*scale,h-2);
        g.globalAlpha=audible(l) ? .95 : .18;
        const gain=dbToGain(l.vol)*h*.75;
        for (let x=Math.ceil(a*scale);x<b*scale;x++) {
          const t=x/scale, offset=(l.trimIn||0)+(t-a)%(l.cycle || len);
          const from=Math.floor(offset*pk.rate), to=Math.min(pk.max.length,Math.ceil((offset+1/scale)*pk.rate));
          let peak=0;
          for(let i=from;i<to;i++) peak=Math.max(peak,pk.max[i],-pk.min[i]);
          const amp=Math.min(h/2-2,Math.max(.7,peak*gain*fadeAt(l,t)*(l.bed ? backgroundGain(l,t) : 1)));
          g.fillRect(x,h/2-amp,1,amp*2);
        }
        g.globalAlpha=1;
      }
      if (edge) {
        const l=timed(tracks[0]), list=sections(), stop=l.stop ?? list[l.slot].b;
        edge.hidden=l.until===l.start;
        edge.style.left=100*stop/end+'%';
        edge.classList.toggle('near-end',(end-stop)*scale<14);
        edge.classList.toggle('near-start',stop*scale<14);
        edge.setAttribute('aria-valuemin',l.start+.05);
        edge.setAttribute('aria-valuenow',stop);
        edge.setAttribute('aria-valuetext',stop+' seconds');
        if (l.bed && l.cycle>0) {
          g.fillStyle='#ffd48a';
          for (let r=1;r<l.repeat;r++) {
            const x=Math.round((l.start+r*l.cycle)*scale);
            g.fillRect(x-1,0,3,6);
            g.fillRect(x-1,h-6,3,6);
          }
        }
        for (const {b} of list) {
          g.fillStyle=stop===b ? '#ffd48a' : '#ffffff75';
          g.fillRect(Math.min(w-1,Math.round(b*scale)),0,1,h);
        }
      }
    }
    overview.parentElement.hidden=!rows.length;
    $('[data-wave-head]',root).style.left=100*pos/end+'%';
  }

  function layout() {
    buildOverview();
    grid = gridLines(S, totalLen());
    const W = Math.round(totalLen() * pps), hw = headW();
    gridEl.style.width = hw + W + 'px';
    gridEl.innerHTML = `<div class="ms-row ms-rrow" style="height:${RULER}px"><div class="ms-corner" style="width:${hw}px">${esc(S.sig.join('/'))} · ${esc(tempoText())}</div>
      <div class="ms-lane" style="width:${W}px"><canvas data-ruler height="${RULER}" style="left:${hw}px"></canvas></div></div>` +
      S.layers.map((l) => `<div class="ms-row${sel && sel.id === l.id ? ' sel' : ''}${l.kind === 'audio' ? ' tall' : ''}" data-row="${l.id}" style="height:${laneH(l)}px">
        <div class="ms-hd" style="width:${hw}px;--c:${esc(l.color)}">
          <button class="ms-name" data-pick="${l.id}" title="${esc(l.name)}"><i></i>${esc(l.name)}</button>
          ${l.ghost ? '<span class="ms-ms small soft">In the mix</span>' : `<span class="ms-ms"><span class="ms-kind${l.kind === 'midi' ? ' midi' : ''}">${l.kind === 'midi' ? 'MIDI' : 'Audio'}</span><button class="ms-m${l.mute ? ' on' : ''}" data-mute="${l.id}" aria-label="Mute ${esc(l.name)}" aria-pressed="${l.mute}">M</button><button class="ms-s${l.solo ? ' on' : ''}" data-solo="${l.id}" aria-label="Solo ${esc(l.name)}" aria-pressed="${l.solo}">S</button>
          <input type="range" class="ms-hvol" min="-40" max="6" step="0.5" value="${l.vol}" data-hvol="${l.id}" aria-label="Volume ${esc(l.name)}"></span>`}
        </div>
        <div class="ms-lane" style="width:${W}px"><canvas data-lane="${l.id}" height="${laneH(l)}" style="left:${hw}px"></canvas></div></div>`).join('') +
      (S.layers.length ? '' : `<div class="ms-row ms-empty"><div class="ms-hd" style="width:${hw}px"></div><p class="small soft">No layers yet. Add audio or MIDI above.</p></div>`);
    ph.style.height = gridEl.offsetHeight + 'px';
    wireRows(); fillSections(); drawAll(); movePh();
  }
  function tempoText() {
    if (S.tempoFrom==='Section editor') return S.tempo.map(x=>Math.round(x.bpm)).join(' → ')+' BPM';
    if (S.tempo && S.tempo.length > 1) { const a = S.tempo[0].bpm, b = S.tempo[S.tempo.length - 1].bpm; return `${+a.toFixed(1)}→${+b.toFixed(1)} BPM`; }
    return `${+(S.tempo && S.tempo[0] ? S.tempo[0].bpm : S.bpm).toFixed(2)} BPM`;
  }
  function viewport() { const W = Math.round(totalLen() * pps), vw = Math.min(viewW(), W); return { x0: clamp(scroll.scrollLeft, 0, Math.max(0, W - vw)), vw }; }
  function sizeCanvas(c, vw, h) {
    const dpr = Math.min(2, devicePixelRatio || 1);
    if (c.width !== Math.round(vw * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(vw * dpr); c.height = Math.round(h * dpr); }
    c.style.width = vw + 'px'; c.style.height = h + 'px';
    const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, vw, h); return g;
  }
  const css = (n) => getComputedStyle(root).getPropertyValue(n).trim() || '#888';
  function drawAll() { drawOverview(); drawRoll(); drawRuler(); for (const l of S.layers) drawLane(l); checkWarn(); }
  function checkWarn() {
    const realOn = S.layers.some((l) => l.kind === 'audio' && !l.ghost && audible(l)), midiOn = S.layers.some((l) => l.kind === 'midi' && l.sound !== 'silent' && audible(l));
    $('[data-warn]', root).hidden = !(midiOn && !realOn && S.layers.some((l) => l.kind === 'audio' && !l.ghost));
  }
  // solos off, MIDI muted, recorded audio on (for a session that has its tracks split, the full mix stays muted)
  function restoreAudio() {
    const split = S.layers.some((l) => l.kind === 'audio' && !l.ghost && l.role !== 'Full mix');
    for (const l of S.layers) { l.solo = false; if (l.kind === 'midi') l.mute = true; else if (!l.ghost) l.mute = split && l.role === 'Full mix'; }
    if (!S.layers.some((l) => l.kind === 'audio' && !l.ghost && !l.mute)) for (const l of S.layers) if (l.kind === 'audio' && !l.ghost) l.mute = false;
    for (const l of S.layers) refreshHead(l);
    updateBus(); changed({ replay: true }); panel();
  }
  function drawRuler() {
    if (!tracks.open) return;
    const c = $('[data-ruler]', gridEl); if (!c) return;
    const { x0, vw } = viewport(), g = sizeCanvas(c, vw, RULER), t0 = x0 / pps, t1 = (x0 + vw) / pps, X = (t) => t * pps - x0;
    const ink = css('--ink'), soft = css('--soft'), line = css('--line');
    g.font = '11px system-ui, sans-serif'; g.textBaseline = 'top';
    // bars and beats
    for (const b of grid) {
      if (b.t < t0 - 1 || b.t > t1 + 1) continue;
      const x = Math.round(X(b.t)) + 0.5;
      g.strokeStyle = b.isBar ? soft : line; g.beginPath(); g.moveTo(x, b.isBar ? 2 : 10); g.lineTo(x, 16); g.stroke();
      const barW = (grid.find((q) => q.bar === b.bar + 1 && q.isBar)?.t ?? b.t + 2) - b.t;
      if (b.isBar && (barW * pps > 22 || b.bar % 4 === 1)) { g.fillStyle = ink; g.fillText(String(b.bar), x + 3, 2); }
    }
    // seconds
    const step = pps > 160 ? 0.25 : pps > 70 ? 0.5 : pps > 28 ? 1 : pps > 10 ? 2 : 5;
    g.fillStyle = soft;
    for (let t = Math.floor(t0 / step) * step; t <= t1; t += step) {
      const x = Math.round(X(t)) + 0.5, whole = Math.abs(t - Math.round(t)) < 1e-6;
      g.strokeStyle = line; g.beginPath(); g.moveTo(x, 18); g.lineTo(x, whole ? 26 : 22); g.stroke();
      if (whole || step < 1) g.fillText(step < 1 && !whole ? t.toFixed(2).replace(/^0/, '') : fmt(t, 0), x + 2, 17);
    }
    // ad length
    if (S.length) { const x = X(S.length); g.fillStyle = 'rgba(0,0,0,.06)'; g.fillRect(x, 0, vw - x, RULER); }
    if (region) { g.fillStyle = 'rgba(181,20,23,.12)'; g.fillRect(X(region.a), 0, (region.b - region.a) * pps, 16); }
    // markers: every flag is drawn; a name is left off where it would cover another (the selected one and hit points first)
    const taken = [], order = [...S.markers].sort((p, q) => (sel && q.id === sel.id) - (sel && p.id === sel.id) || q.hit - p.hit || p.t - q.t);
    for (const m of order) {
      const x = X(m.t); if (x < -160 || x > vw + 5) continue;
      const on = sel && sel.id === m.id, col = m.hit ? css('--red') : css('--soft');
      g.fillStyle = col; g.beginPath(); g.moveTo(x, 30); g.lineTo(x + 7, 34); g.lineTo(x, 38); g.fill(); g.fillRect(x - 0.5, 28, 1.5, RULER - 28);
      g.font = (on || m.hit ? '600 ' : '') + '11px system-ui, sans-serif';
      let text = m.name + ' ' + fmt(m.t, m.t % 1 ? 2 : 0), wd = g.measureText(text).width;
      const free = (a, b) => !taken.some(([p, q]) => a < q + 6 && b > p - 6) && !S.markers.some((o) => o !== m && X(o.t) > a && X(o.t) < b);
      if (!free(x, x + 9 + wd)) { text = m.name; wd = g.measureText(text).width; }
      if (!free(x, x + 9 + wd)) continue;
      taken.push([x, x + 9 + wd]); g.fillStyle = on ? ink : col; g.fillText(text, x + 9, 30);
    }
    // playhead
    const px = X(pos); g.fillStyle = css('--ink'); g.beginPath(); g.moveTo(px - 5, RULER - 8); g.lineTo(px + 5, RULER - 8); g.lineTo(px, RULER - 1); g.fill();
  }
  function drawLane(l) {
    if (!tracks.open) return;
    const c = $(`[data-lane="${l.id}"]`, gridEl); if (!c) return;
    const h = laneH(l), { x0, vw } = viewport(), g = sizeCanvas(c, vw, h), X = (t) => t * pps - x0, line = css('--line');
    // grid
    for (const b of grid) { const x = X(b.t); if (x < 0 || x > vw) continue; g.fillStyle = b.isBar ? line : 'rgba(127,127,127,.12)'; g.fillRect(Math.round(x), 0, 1, h); }
    if (S.length) { const x = X(S.length); g.fillStyle = 'rgba(0,0,0,.06)'; g.fillRect(x, 0, vw - x, h); }
    const shade = () => { if (!region) return; g.fillStyle = 'rgba(120,120,128,.28)'; const a = X(region.a), b = X(region.b); if (a > 0) g.fillRect(0, 0, a, h); if (b < vw) g.fillRect(b, 0, vw - b, h); };
    const dim = !audible(l), on = sel && sel.id === l.id;
    g.globalAlpha = dim ? (l.kind === 'midi' ? 0.6 : 0.3) : 1;
    if (l.kind === 'audio') drawAudio(g, l, X, vw, h, on); else drawMidi(g, l, X, vw, h, on);
    g.globalAlpha = 1;
    for (const m of S.markers) { const x = X(m.t); if (x < 0 || x > vw) continue; g.fillStyle = m.hit ? 'rgba(181,20,23,.55)' : 'rgba(110,110,120,.4)'; g.fillRect(Math.round(x), 0, 1, h); }
    shade();
  }
  function clipBox(g, x, w, h, color, on) {
    g.fillStyle = color + '26'; g.strokeStyle = on ? css('--ink') : color; g.lineWidth = on ? 2 : 1;
    g.beginPath(); g.roundRect ? g.roundRect(x + 0.5, 2.5, Math.max(1, w - 1), h - 5, 5) : g.rect(x + 0.5, 2.5, w - 1, h - 5); g.fill(); g.stroke(); g.lineWidth = 1;
  }
  function drawAudio(g, l, X, vw, h, on) {
    l=timed(l);
    if (l.windowed && !l.repeat) return;
    const b = buffers.get(fileKey(l)); if (!b) { g.fillStyle = css('--soft'); g.font = '12px system-ui'; g.fillText(l.file.library ? 'Load '+l.file.name+' to start' : 'Loading…', 8, h / 2); return; }
    const parts = over || drawing() ? overParts(l) : [], base = g.globalAlpha;
    if (parts.length) g.globalAlpha = base * 0.4;   // the wave steps back so the notes on top read
    // a loop's picture is drawn at full height (its sound is in the mix, so its own level only shows in the panel)
    const len = l.cycle || clipLen(l), reps = l.repeat || 1, pk = b.peaks, mid = h / 2, amp = (h - 10) / 2 * (b.buf.ghost ? Math.min(8, 0.9 / dbToGain(b.peaks.peakDb + (l.vol || 0))) : 1);
    for (let r = 0; r < reps; r++) {
      const cs = l.start + r * len, x = X(cs), w = Math.min(len,(l.until ?? Infinity)-cs) * pps;
      if (x > vw || x + w < 0) continue;
      clipBox(g, x, w, h, l.color, on);
      g.fillStyle = l.color; g.globalAlpha *= r ? 0.75 : 1;
      const a = Math.max(0, Math.floor(x)), e = Math.min(vw, Math.ceil(x + w));
      for (let px = a; px < e; px++) {
        const ta = (px - x) / pps + (l.trimIn || 0), tb = ta + 1 / pps;
        let i = Math.floor(ta * pk.rate), j = Math.max(i + 1, Math.floor(tb * pk.rate)), lo = 0, hi = 0;
        for (; i < j && i < pk.min.length; i++) { if (pk.min[i] < lo) lo = pk.min[i]; if (pk.max[i] > hi) hi = pk.max[i]; }
        const gain = dbToGain(l.vol) * fadeAt(l, cs + (px - x) / pps) * (l.bed ? backgroundGain(l,cs+(px-x)/pps) : 1);
        g.fillRect(px, mid - hi * amp * gain, 1, Math.max(1, (hi - lo) * amp * gain));
      }
      g.globalAlpha = parts.length ? base * 0.4 : base;
      if (r && x > 0) { g.fillStyle = css('--ink'); g.fillRect(Math.round(x), 4, 1, h - 8); }
    }
    // fades
    const [s0, s1] = layerSpan(l); g.strokeStyle = css('--ink'); g.globalAlpha *= 0.6;
    if (l.fadeIn > 0) { g.beginPath(); g.moveTo(X(s0), h - 4); g.lineTo(X(s0 + l.fadeIn), 4); g.stroke(); }
    if (l.fadeOut > 0) { g.beginPath(); g.moveTo(X(s1 - l.fadeOut), 4); g.lineTo(X(s1), h - 4); g.stroke(); }
    g.globalAlpha = base;
    if (drawing()) drawKeys(g,parts,X,h,s0,s1); else if (parts.length) drawOverlay(g, parts, X, vw, h, s0, s1);
    label(g, l, X(s0), h, b.buf.ghost ? 'LOOP' : 'AUDIO', parts.length);
  }
  // MIDI notes of the given parts drawn over an audio lane, each part in its own color, outlined so they read on the wave
  // only the notes that sound while this audio plays (s0..s1), cut to it
  function drawOverlay(g, parts, X, vw, h, s0, s1) {
    const inside = (p, n) => p.start + n[0] < s1 - 0.005 && p.start + n[0] + n[1] > s0 + 0.005;
    let lo = 127, hi = 0;
    for (const p of parts) for (const n of p.notes) { if (!inside(p, n)) continue; const q = n[2] + (p.sound === 'drums' ? 0 : p.transpose || 0); lo = Math.min(lo, q); hi = Math.max(hi, q); }
    if (lo > hi) return;
    lo -= 1; hi += 1; const rows = Math.max(hi - lo, 10), top = 22, nh = clamp((h - top - 6) / rows, 4, 9);
    g.lineWidth = 1;
    for (const p of parts) {
      const tr = p.sound === 'drums' ? 0 : p.transpose || 0;
      for (const n of p.notes) {
        if (!inside(p, n)) continue;
        const a = Math.max(s0, p.start + n[0]), e = Math.min(s1, p.start + n[0] + n[1]);
        const nx = X(a), nw = Math.max(3, (e - a) * pps - 1); if (nx > vw || nx + nw < 0) continue;
        const y = top + (hi - (n[2] + tr)) / rows * (h - top - 6 - nh);
        g.globalAlpha = 1; g.fillStyle = '#fff'; g.fillRect(nx - 1, y - 1, nw + 2, nh + 2);
        g.fillStyle = p.color; g.fillRect(nx, y, nw, nh); g.strokeStyle = 'rgba(25,25,28,.7)'; g.strokeRect(nx + 0.5, y + 0.5, nw - 1, nh - 1);
      }
    }
  }
  function drawMidi(g, l, X, vw, h, on) {
    const [s0, s1] = layerSpan(l); if (s1 <= s0) return;
    const x = X(s0), w = (s1 - s0) * pps;
    if (x > vw || x + w < 0) return;
    clipBox(g, x, w, h, l.color, on);
    let lo = 127, hi = 0; for (const n of l.notes) { lo = Math.min(lo, n[2]); hi = Math.max(hi, n[2]); }
    lo -= 1; hi += 1; const rows = Math.max(hi - lo, 6), nh = Math.max(3, Math.min(6, (h - 8) / rows));
    g.fillStyle = l.color;
    for (const n of l.notes) {
      const nx = X(l.start + n[0]), nw = Math.max(2, n[1] * pps - 1); if (nx > vw || nx + nw < 0) continue;
      const y = 4 + (hi - n[2]) / rows * (h - 8 - nh);
      g.globalAlpha = (audible(l) ? 1 : 0.6) * (0.6 + 0.4 * n[3] / 127); g.fillRect(nx, y, nw, nh);
    }
    g.globalAlpha = audible(l) ? 1 : 0.6;
    if (h >= 30 && w > 56) label(g, l, x, h, 'MIDI');
  }
  // the lane's tag says what kind of layer it is (recorded audio, a loop's picture, or MIDI), then its name
  function label(g, l, x, h, tag, nOver) {
    if (h < 26) return;
    const x0 = Math.max(4, x + 6), a = g.globalAlpha; g.globalAlpha = 1;
    g.font = '700 9px system-ui, sans-serif'; const tw = g.measureText(tag).width + 8;
    g.fillStyle = tag === 'MIDI' ? '#2f7de0' : tag === 'AUDIO' ? '#19191c' : '#6b6b76';
    g.beginPath(); g.roundRect ? g.roundRect(x0, 5, tw, 13, 3) : g.rect(x0, 5, tw, 13); g.fill();
    g.fillStyle = '#fff'; g.fillText(tag, x0 + 4, 14.5);
    if (!narrow()) { g.font = '600 11px system-ui, sans-serif'; g.fillStyle = css('--ink'); g.globalAlpha = 0.8; g.fillText(l.name + (nOver ? `  + MIDI on top (${nOver} part${nOver === 1 ? '' : 's'})` : ''), x0 + tw + 6, 15); }
    g.globalAlpha = a;
  }
  // Matched sine and cosine gains keep the summed power constant. Share
  // the envelope between the waveform, seeking, playback and WAV export.
  function fadeGain(l,fraction,rising) {
    let v=clamp(fraction,0,1);
    if (!l.equalPower) return v;
    // Hand off the first downbeat early, before the intro's next accent.
    // Both sides use the same eased progress, so their powers still sum to 1.
    if (l.cut?.legato) return Math.sin(v*Math.PI/2);
    if (rising && (l.windowed ? l.fromIntro : l.slot===1)) v=1-(1-v)**3;
    if (!rising && l.slot===0) v=v**3;
    return Math.sin(v*Math.PI/2);
  }
  // Follow the outgoing crossfade, retaining the selected background level.
  function backgroundGain(l,t) {
    const {at,duration,gain}=l.bed;
    return gain+(1-gain)*fadeGain(l,1-(t-at)/duration,false);
  }
  function fadeAt(l, t) {
    const [s0, s1] = layerSpan(l); let v = 1;
    if (l.fadeIn > 0) v = fadeGain(l,(t-s0)/l.fadeIn,true);
    if (l.fadeOut > 0) v = Math.min(v,fadeGain(l,(s1-t)/l.fadeOut,false));
    return v;
  }
  function movePh() {
    for (const row of scenes.children) {
      const current = pos >= +row.dataset.start && pos < +row.dataset.end;
      if (row.hasAttribute('aria-current') !== current) {
        if (current) row.setAttribute('aria-current','time');
        else row.removeAttribute('aria-current');
      }
    }
    $('[data-roll-head]',root).style.left=100*pos/contentEnd()+'%';
    $('[data-wave-head]',root).style.left=100*pos/contentEnd()+'%';
    updateFrames(pos,vid?.length);
    if (vid) vid.show(pos, playing);
    resetCaption.disabled = !vid?.captions.movable;
    ph.style.transform = `translateX(${headW() + pos * pps}px)`;
    if (!scrubbing) {
      const duration = contentEnd();
      progress.max = duration;
      progress.value = pos;
      $('[data-time]', root).textContent = fmt(pos);
      $('[data-total]', root).textContent = fmt(duration);
    }
    const b = [...grid].reverse().find((q) => q.t <= pos + 1e-6);
    $('[data-bbt]', root).textContent = b ? `bar ${b.bar}.${b.inBar + 1}` : '';
    drawRuler();
  }

  // ------------------------------------------------ interaction on the timeline
  let rafScroll = 0;
  scroll.addEventListener('scroll', () => { cancelAnimationFrame(rafScroll); rafScroll = requestAnimationFrame(drawAll); }, { passive: true });
  addEventListener('resize', onResize);
  function onResize() { if (gone() || root.hidden || !shown || !S) return; layout(); }
  root.addEventListener('productionpause', stop);
  root.addEventListener('productionvisibility', () => {
    if (root.hidden) stop();
    else onResize();
  });
  function timeAtX(clientX, canvas) { const r = canvas.getBoundingClientRect(); return (viewport().x0 + clientX - r.left) / pps; }
  function wireRows() {
    for (const el of $$('[data-lane],[data-pick]',gridEl)) wireReplace(el,byId(el.dataset.lane || el.dataset.pick));
    const rc = $('[data-ruler]', gridEl);
    rc.addEventListener('pointerdown', (e) => {
      const t = timeAtX(e.clientX, rc), mk = S.markers.find((m) => Math.abs(m.t * pps - t * pps) < 8 && e.offsetY > 26);
      if (mk) { settings.open = true; sel = { type: 'marker', id: mk.id }; panel(); drawRuler(); return; }
      seek(clamp(t, 0, totalLen()));
    });
    for (const b of $$('[data-pick]', gridEl)) b.onclick = () => pick(b.dataset.pick);
    for (const b of $$('[data-mute]', gridEl)) b.onclick = () => { const l = byId(b.dataset.mute); l.mute = !l.mute; refreshHead(l); changed({ replay: false }); bus.size && updateBus(); };
    for (const b of $$('[data-solo]', gridEl)) b.onclick = () => { const l = byId(b.dataset.solo); l.solo = !l.solo; for (const x of S.layers) refreshHead(x); changed({ replay: false }); bus.size && updateBus(); };
    for (const r of $$('[data-hvol]', gridEl)) r.oninput = () => { const l = byId(r.dataset.hvol); l.vol = num(r.value); drawLane(l); updateBus(); save(); syncPanel(l); };
    for (const c of $$('[data-lane]', gridEl)) {
      c.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        const l = byId(c.dataset.lane); pick(l.id, true);
        if (drawing() && l.kind === 'audio') { pencil(l,c,e); return; }
        if (e.pointerType !== 'mouse') return;            // on a phone a sideways swipe scrolls; move layers with Start in the panel
        const t0 = timeAtX(e.clientX, c), [a, b] = layerSpan(l); if (t0 < a || t0 > b) return;
        const s0 = l.start; let moved = false; c.setPointerCapture(e.pointerId);
        const mv = (ev) => { if (replaceBox.open) return; const dt = timeAtX(ev.clientX, c) - t0; if (!moved && Math.abs(dt * pps) < 4) return; moved = true; l.start = Math.max(0, snapTo(S, s0 + dt, snap, grid) - (snap === 'off' ? 0 : 0)); drawLane(l); syncPanel(l); };
        const up = () => { c.removeEventListener('pointermove', mv); c.removeEventListener('pointerup', up); c.removeEventListener('pointercancel', up); if (moved) { changed({ layout: true }); } };
        c.addEventListener('pointermove', mv); c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
      });
    }
  }
  const byId = (id) => S.layers.find((l) => l.id === id);
  // the ad's video, in step with the music (play, pause, seek and section loops move both)
  let vid = null, showVid = (() => { try { return localStorage.getItem('pwMusicVideo') !== '0'; } catch { return true; } })();
  const stylePicker = $('[data-graphic-style]',root);
  const jump = $('[data-caption-jump]',root);
  const resetCaption = $('[data-caption-reset]',root);
  for (const [id,label] of VERTICAL_STYLES) {
    const option = new Option(label.split(':')[0],id);
    option.title = label;
    stylePicker.add(option);
  }
  // Start with Production's shared look, but never write editor drafts
  // to that industry-wide setting. Older saves inherit their ad's draft.
  const looks = new Map();
  const bells=$('[data-bells]',root);
  let score=[];
  bells.onchange=()=>{
    currentLook.bells=bells.checked;
    saveLook();
    if (playing) play(pos);
  };
  $('[data-preview-end]',root).onclick=()=>{
    if (!vid || !score.length) return;
    stop(); pickSection(''); play(Math.max(0,score[0].at-.94));
  };
  function phoneAudio(c,out,from,end,when,nodes) {
    if (currentLook.bells!==false) scheduleBells(c,out,score,from,end,when,nodes);
  }
  let defaultStyle = 'classic', currentLook;
  const validStyle = id => VERTICAL_STYLES.some(([key]) => key === id);
  function loadLook(ad) {
    if (looks.has(ad)) return looks.get(ad);
    const look = { style:defaultStyle, positions:{} };
    try {
      const stored = JSON.parse(localStorage.getItem('pwCaptionLook:'+ad));
      if (validStyle(stored?.style)) { look.style = stored.style; look.custom = true; }
      look.captions=stored?.captions ?? {};
      look.bells=stored?.bells!==false;
      for (const key of ['top','mid','end','biz','web','tel']) {
        const point = stored?.positions?.[key];
        // Earlier layouts stored one position for the entire closing block.
        if (key==='end' && !stored?.split && point?.y>.45) continue;
        if (Number.isFinite(point?.x) && Number.isFinite(point?.y)) look.positions[key] = point;
      }
    } catch {}
    looks.set(ad,look);
    return look;
  }
  function saveLook() {
    if (!S.example) {
      S.look=currentLook;
      save();
      return;
    }
    try {
      const {style,custom,positions} = currentLook;
      localStorage.setItem('pwCaptionLook:'+S.ad, JSON.stringify({style:custom ? style : undefined, positions, captions:currentLook.captions, split:true, bells:currentLook.bells!==false, at:Date.now()}));
      queueOnline();
    } catch { say('Caption changes will last until this page closes. Browser storage is unavailable.',true); }
  }
  function applySharedLook(look) {
    if (!validStyle(look?.graphics)) return;
    defaultStyle = look.graphics;
    for (const draft of looks.values()) if (!draft.custom) draft.style = defaultStyle;
    if (currentLook && !currentLook.custom) {
      currentLook.style = defaultStyle;
      stylePicker.value = defaultStyle;
      vid?.captions.restyle();
    }
  }
  opts.verticalLook?.then(applySharedLook);
  root.addEventListener('productionstyle', e => applySharedLook({graphics:e.detail}));
  stylePicker.onchange = () => {
    currentLook.style = stylePicker.value;
    currentLook.custom = true;
    vid?.captions.restyle();
    saveLook();
  };
  const groupContacts=$('[data-group-contacts]',root);
  const captionEditor=$('[data-caption-editor]',root);
  function buildCaptionEditor(spec) {
    const edits=currentLook.captions ??= {};
    const fields=$('[data-caption-fields]',captionEditor);
    fields.replaceChildren();
    for (const {id,label,original} of vid.captionChoices) {
      const row=document.createElement('div');
      row.innerHTML=`<label class="check"><input type="checkbox"> ${label}</label>
        <input type="text" aria-label="${label} text" placeholder="Add text">
        <button type="button" class="btn ghost" aria-label="Reset ${label} caption">Reset</button>
        <div class="ms-range"><input type="range" min="0" step="0.05" aria-label="${label} enters at"><input type="range" min="0" step="0.05" aria-label="${label} exits at"><output class="small soft"></output></div>`;
      const [toggle,input,rIn,rOut]=row.querySelectorAll('input');
      const shown=row.querySelector('output');
      const reset=row.querySelector('button');
      const cue=vid.captionCues?.find(c=>c.id===id);
      const len=vid.length, o0=cue?.orig?.from ?? cue?.from ?? 0, oTo=cue?.orig?.to ?? cue?.to, o1=Number.isFinite(oTo) ? oTo : len;
      rIn.max=rOut.max=len;
      function times() {
        const a=edits[id]?.from ?? o0, b=edits[id]?.to ?? o1;
        rIn.value=a; rOut.value=Math.min(b,len);
        shown.textContent='in '+a.toFixed(2)+'s · out '+(b>=len-.01?'end':b.toFixed(2)+'s');
      }
      function read() {
        input.value=edits[id]?.text ?? original;
        toggle.checked=edits[id]?.enabled ?? !!original;
        reset.disabled=!edits[id];
        times();
      }
      function apply() {
        // Keep the digit animation and the scheduled chimes on the same clock.
        if (id==='tel') score.splice(0,score.length,...endScore(spec,currentLook));
        vid.captions.restyle();
        resetCaption.disabled=!vid.captions.movable;
        updateContacts();
        saveLook();
        if (id==='tel' && playing) play(pos);
      }
      input.oninput=toggle.onchange=()=>{
        if (!original && !edits[id] && input.value) toggle.checked=true;
        edits[id]={...edits[id],text:input.value,enabled:toggle.checked};
        reset.disabled=false;
        apply();
      };
      const slide=which=>()=>{
        let a=+rIn.value, b=+rOut.value;
        if (which==='in') a=Math.min(a,b-.1); else b=Math.max(b,a+.1);
        edits[id]={text:input.value,enabled:toggle.checked,...edits[id],from:a,to:b>=len-.01?1e9:b};
        reset.disabled=false;
        times(); apply();
        stop(); seek(which==='in'?a+.3:Math.min(b,len-.1));   // show the moment the animation runs
      };
      rIn.oninput=slide('in'); rOut.oninput=slide('out');
      reset.onclick=()=>{ delete edits[id]; read(); apply(); };
      read();
      fields.append(row);
    }
  }
  function updateContacts() {
    if (!vid) return;
    const grouped=groupContacts.checked;
    vid.captions.groupContacts(grouped);
    const enabled=vid.captionChoices.filter(c=>{
      const edit=currentLook.captions?.[c.id];
      return edit?.enabled!==false && (edit?.text ?? c.original).trim();
    });
    const contact=enabled.find(c=>c.id==='tel') || enabled.find(c=>c.contact);
    const choices=enabled.filter(c=>!grouped || !c.contact || c===contact);
    jump.replaceChildren(new Option('Jump to text…',''),
      ...choices.map(c=>new Option(grouped && c.contact ? 'Contact info' : c.label,c.id)));
  }
  groupContacts.onchange=updateContacts;
  resetCaption.onclick = () => vid?.captions.reset();
  jump.onchange = () => {
    if (!jump.value || !vid) return;
    stop();
    const t = Math.min(vid.captions.jumpTime(jump.value),vid.length-.1);
    if (region && (t < region.a || t >= region.b)) pickSection('');
    seek(t);
    jump.value = '';
  };

  const loader = $('[data-loading]',root);
  $('[data-vidwrap]',root).hidden = !showVid;
  if (opts.loaderIcons) import('../logos/parts.js?v=9').then(({iconSvg}) => {
    const colors = {main:'#1b2f6b',accent:'#d62828',accent2:'#7cc6f2',ink:'#0d1736',light:'#fff'};
    $('.licons',loader).innerHTML = opts.loaderIcons.map((key,i) =>
      '<span style="--i:'+i+'">'+iconSvg(key,colors,64)+'</span>').join('');
  }).catch(() => {}); // The animated ring also works without the icon library.
  function videoState(state) {
    loader.hidden = state === 'ready';
    queueMicrotask(() => { resetCaption.disabled = !vid?.captions.movable; });
    if (loader.hidden) return;
    const failed = state === 'error';
    loader.classList.toggle('failed',failed);
    $('.lorb',loader).hidden = failed;
    $('.lclock',loader).textContent = failed ? 'Video unavailable' : 'Loading video…';
    $('[data-retry]',loader).hidden = !failed;
  }
  $('[data-retry]',loader).onclick = setVideo;
  function setVideo() {
    if (vid) { vid.destroy(); vid = null; }
    const ad = adOf(S && S.ad), wrap = $('[data-vidwrap]', root), box = $('[data-showvid]', root);
    box.parentElement.hidden = !(ad && ad.video); box.checked = showVid;
    if (S.example) currentLook=loadLook(S.ad);
    else {
      currentLook=S.look ??= cloneSession(loadLook(S.ad));
      if (!currentLook.custom) currentLook.style=defaultStyle;
    }
    for (const control of [groupContacts.parentElement,bells.parentElement,$('[data-preview-end]',root),$('[data-contact-help]',root)]) {
      control.hidden=ad?.video?.endCard===false;
    }
    bells.checked=currentLook.bells!==false;
    score=ad?.video ? endScore(ad.video,currentLook) : [];
    stylePicker.value = currentLook.style;
    $('[data-graphics]',root).hidden = wrap.hidden = !(ad && ad.video && showVid);
    updateFrames(0,0);
    captionEditor.hidden = wrap.hidden;
    $('[data-fullscreen]',root).hidden = wrap.hidden;
    if (wrap.hidden) return;
    videoState("loading");
    vid = makeAdVideo($('[data-vid]', wrap), ad.video, BASE, videoState, currentLook, saveLook);
    updateFrames(pos,vid.length);
    score=vid.score;
    buildCaptionEditor(ad.video);
    updateContacts();
    vid.show(pos, playing);
  }
  $('[data-showvid]', root).onchange = (e) => { showVid = e.target.checked; try { localStorage.setItem('pwMusicVideo', showVid ? '1' : '0'); } catch {} setVideo(); };
  // the melody's own audio track (a session with AI melody split out) gets a big on/off switch beside Play
  const melTrack = () => S.layers.find((l) => l.kind === 'audio' && !l.ghost && l.role === 'Melody');
  function melSwitch() {
    const b = $('[data-melsw]', root), l = melTrack();
    b.hidden = !l; if (!l) return;
    const on = audible(l);
    b.textContent = `${l.name}: ${on ? 'ON' : 'OFF'}`; b.classList.toggle('off', !on); b.setAttribute('aria-pressed', String(on));
  }
  function refreshHead(l) {
    melSwitch();
    const m = $(`[data-mute="${l.id}"]`, gridEl), s = $(`[data-solo="${l.id}"]`, gridEl); if (!m) return;
    m.classList.toggle('on', l.mute); m.setAttribute('aria-pressed', l.mute); s.classList.toggle('on', l.solo); s.setAttribute('aria-pressed', l.solo);
    drawLane(l); if (sel && sel.id === l.id) syncPanel(l);
  }
  function pick(id, keepPanelScroll) {
    sel = { type: 'layer', id };
    for (const r of $$('[data-row]', gridEl)) r.classList.toggle('sel', r.dataset.row === id);
    drawAll(); panel();
    if (!keepPanelScroll) settings.open = true;
    if (!keepPanelScroll && narrow()) $('[data-panel]', root).scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  function seek(t) { pos = t; if (playing) play(pos); else movePh(); }

  // ------------------------------------------------ transport
  function ensureCtx() {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: SR, latencyHint: 'interactive' });
    master = ctx.createGain(); analyser = ctx.createAnalyser(); analyser.fftSize = 1024;
    master.connect(analyser).connect(ctx.destination);
  }
  function makeBus(c, dest) {
    const m = new Map();
    for (const l of S.layers) {
      const g = c.createGain(), p = c.createStereoPanner ? c.createStereoPanner() : null;
      g.gain.value = audible(l) ? dbToGain(l.vol) : 0;
      if (p) { p.pan.value = clamp((l.pan || 0) / 100, -1, 1); g.connect(p).connect(dest); } else g.connect(dest);
      m.set(l.id, { g, p });
    }
    return m;
  }
  function updateBus() {
    drawOverview();
    if (!ctx) return;
    master.gain.setTargetAtTime(dbToGain(S.master || 0), ctx.currentTime, 0.02);
    for (const l of S.layers) { const b = bus.get(l.id); if (!b) continue; b.g.gain.setTargetAtTime(audible(l) ? dbToGain(l.vol) : 0, ctx.currentTime, 0.02); if (b.p) b.p.pan.setTargetAtTime(clamp((l.pan || 0) / 100, -1, 1), ctx.currentTime, 0.02); }
  }
  // schedule the recorded audio of every layer from timeline position `from`, at context time t0
  function scheduleAudio(c, busMap, from, t0, keep, end = Infinity, focus = null) {
    if (windows.size) focus=null;
    for (const track of S.layers) {
      const l=timed(track);
      if (l.kind !== 'audio' || (l.windowed && !l.repeat)) continue; const b = buffers.get(fileKey(l)); if (!b || b.buf.ghost) continue;
      const len = l.cycle || clipLen(l), reps = l.repeat || 1, [s0, s1] = layerSpan(l); if (s1 <= from || s0 >= end) continue;
      if (focus && l.slot != null && l.slot!==focus.index) continue;
      const fg = c.createGain(), output=busMap.get(l.id).g;
      if (l.bed && l.bed.gain!==1) {
        const bed=c.createGain(), start=Math.max(from,l.bed.at);
        const finish=Math.min(l.bed.at+l.bed.duration,end);
        fg.connect(bed); bed.connect(output);
        bed.gain.setValueAtTime(backgroundGain(l,from),t0);
        if (start<finish) {
          bed.gain.setValueAtTime(backgroundGain(l,start),t0+start-from);
          for (let j=1;j<=32;j++) {
            const time=start+(finish-start)*j/32;
            bed.gain.linearRampToValueAtTime(backgroundGain(l,time),t0+time-from);
          }
        }
        keep?.push(bed);
      } else fg.connect(output);
      keep?.push(fg);
      // Only use the overlap on full playback. Isolated sections get a
      // short ramp at both edges without bleeding in the adjacent loop.
      const fades = focus && l.slot!=null ? {...l,fadeIn:.004,fadeOut:.006,equalPower:false} : l;
      const stopAt = Math.min(end,s1);
      // fades on the whole run of repeats
      const at = (t) => t0 + Math.max(0, t - from);
      const t = Math.max(from,s0);
      const fadeOut = Math.max(fades.fadeOut || 0,stopAt<s1 ? .006 : 0);
      const fs = stopAt-fadeOut;
      const level = Math.min(fadeAt(fades,t),fadeOut ? fadeGain(fades,(stopAt-t)/fadeOut,false) : 1);
      fg.gain.setValueAtTime(level, at(t));
      // Schedule just the remaining part of a fade on a mid-join seek.
      const ramp = (a,b,rising) => {
        const start=Math.max(a,t);
        if (start>=b) return;
        const steps=fades.equalPower ? 32 : 1;
        for (let j=1;j<=steps;j++) {
          const time=start+(b-start)*j/steps;
          const x=(time-a)/(b-a);
          fg.gain.linearRampToValueAtTime(fadeGain(fades,rising ? x : 1-x,rising),at(time));
        }
      };
      if (fades.fadeIn>0) ramp(s0,s0+fades.fadeIn,true);
      if (fadeOut>0) {
        if (fs>t) fg.gain.setValueAtTime(1,at(fs));
        ramp(fs,stopAt,false);
      }
      for (let r = 0; r < reps; r++) {
        // Use the fitted tail for a short crossfade at each repetition.
        const seam=l.windowed ? Math.min(.012,Math.max(0,clipLen(l)-len)) : 0;
        const cs = l.start + r * len, ce = Math.min(cs+len+seam,stopAt);
        if (ce <= from || ce <= cs) continue;
        const off = Math.max(0, from - cs), src = c.createBufferSource(); src.buffer = b.buf;
        if (l.windowed && reps>1) {
          const env=c.createGain(), lead=r ? seam || .003 : 0;
          const out=cs+len+seam, release=seam || .003;
          src.connect(env); env.connect(fg);
          env.gain.setValueAtTime(Math.min(1,lead ? off/lead : 1,(out-cs-off)/release),at(cs));
          if (off<lead) env.gain.linearRampToValueAtTime(1,at(cs+lead));
          if (cs+off<out-release) env.gain.setValueAtTime(1,at(out-release));
          env.gain.linearRampToValueAtTime(0,at(out));
        } else src.connect(fg);
        src.start(at(cs), (l.trimIn || 0) + off, ce-cs-off); keep && keep.push(src);
      }
    }
  }
  function playNote(c, out, l, n, when, elapsed=0) {
    const pitch = n[2] + (l.sound === 'drums' ? 0 : l.transpose || 0);
    voice(c, out, l.sound, clamp(pitch,0,127), n[3]/127 * (l.velPct ?? 100)/100, when, n[1], elapsed);
  }
  function scheduleNotes(c, busMap, a, b, from, t0, keepGoing) {
    for (const l of S.layers) {
      if (l.kind !== 'midi' || l.sound === 'silent' || !audible(l)) continue;
      const out = busMap.get(l.id).g;
      for (const n of l.notes) {
        const t = l.start + n[0];
        if (a===from && l.cue==='handle' && t<from && t+n[1]>from) {
          playNote(c,out,l,n,t0,from-t);
        }
        if (t < a || t >= b) continue;
        playNote(c, out, l, n, t0 + (t - from));
      }
    }
    if (metro && keepGoing) for (const g of grid) if (g.t >= a && g.t < b) click(c, master, t0 + (g.t - from), g.isBar);
  }
  async function play(from = pos) {
    stopPreview();
    if (missingAudio()) return say('Load the missing recording first.',true);
    ensureCtx(); if (ctx.state !== 'running') await ctx.resume();
    stopNodes();
    if (from >= contentEnd() - 0.01 || (loop && !region && from>=S.length)) from = 0;
    if (region && (from < region.a - 1e-3 || from >= region.b - 0.01)) from = region.a;
    playing = true; startPos = pos = from; ctxStart = ctx.currentTime + 0.06;
    bus = makeBus(ctx, master); updateBus();
    const begin = region?.a ?? 0;
    const end = region?.b ?? (loop ? S.length || contentEnd() : contentEnd());
    const span = end-begin;
    // Queue the next pass on the audio clock, before the current one ends.
    // The video follows the clock independently of the display frame rate.
    let passStart = ctxStart, passFrom = from;
    const pass = () => {
      cursor = passFrom;
      const nodes = [];
      scheduleAudio(ctx,bus,passFrom,passStart,nodes,end,region);
      phoneAudio(ctx,master,passFrom,end,passStart,nodes);
      live.push({until:passStart+end-passFrom,nodes});
    };
    pass();
    const tick = () => {
      const clock = ctx.currentTime;
      live = live.filter(p => p.until>clock);
      const horizon = clock+.25;
      while (true) {
        const until = Math.min(end,passFrom+horizon-passStart);
        if (until>cursor) scheduleNotes(ctx,bus,cursor,until,passFrom,passStart,true);
        cursor = until;
        if (!loop || until<end) break;
        passStart += end-passFrom;
        if (clock>passStart+span) passStart += Math.floor((clock-passStart)/span)*span;
        passFrom = begin;
        pass();
      }
    };
    tick(); timer = setInterval(tick,50);
    playButton.textContent = 'Pause';
    const frame = () => {
      if (!playing || gone()) return;
      pos = Math.max(startPos,startPos+audibleTime(ctx)-ctxStart);
      if (pos>=end) {
        if (!loop) { stop(); pos=end; movePh(); return; }
        pos = begin + (pos-end)%span;
      }
      movePh(); meter(); follow();
      raf = requestAnimationFrame(frame);
    };
    cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
  }
  function stopNodes() {
    clearInterval(timer); timer = null;
    for (const b of bus.values()) { try { b.g.disconnect(); } catch {} }   // cuts every scheduled voice at once
    for (const pass of live) for (const n of pass.nodes) { try { n.stop && n.stop(); n.disconnect(); } catch {} }
    live = []; bus = new Map();
  }
  function stop() { stopPreview(); playing = false; cancelAnimationFrame(raf); stopNodes(); if (vid) vid.pause(); playButton.textContent = 'Play'; const m = $('[data-meter]', root); if (m) m.style.width = '0'; }
  const meterBuf = new Float32Array(1024);
  function meter() {
    analyser.getFloatTimeDomainData(meterBuf); let pk = 0; for (const x of meterBuf) pk = Math.max(pk, Math.abs(x));
    const db = 20 * Math.log10(pk || 1e-9), m = $('[data-meter]', root);
    m.style.width = clamp((db + 48) / 48 * 100, 0, 100) + '%'; m.classList.toggle('clip', db > -0.5);
  }
  function follow() {
    if (!tracks.open) return;
    const x = pos * pps, x0 = scroll.scrollLeft, vw = viewW();
    if (x > x0 + vw - 30 || x < x0) scroll.scrollLeft = Math.max(0, x - 40);
  }

  // ------------------------------------------------ toolbar
  const playButton = $('[data-play]',root), progress = $('[data-progress]',root);
  const updateFrames=addFrameButtons(playButton,t=>{
    if (!vid || playButton.disabled) return;
    stop();
    scrubbing=false;
    if (region && (t<region.a || t>=region.b)) pickSection('');
    seek(t);
    follow();
  });
  updateFrames(0,0);
  let scrubbing = false;
  progress.oninput = () => {
    scrubbing = true;
    $('[data-time]',root).textContent = fmt(+progress.value);
  };
  progress.onchange = () => {
    scrubbing = false;
    const t = +progress.value;
    if (region && (t < region.a || t >= region.b)) pickSection('');
    seek(t);
  };
  progress.onpointercancel = () => { scrubbing = false; movePh(); };
  playButton.onclick = () => (playing ? (stop(), movePh()) : play(pos));
  $('[data-home]', root).onclick = () => { scroll.scrollLeft = 0; seek(region?.a ?? 0); };
  $('[data-loop]', root).onchange = (e) => { loop = e.target.checked; fillSections(); if (playing) play(pos); };
  $('[data-metro]', root).onchange = (e) => { metro = e.target.checked; };
  $('[data-over]', root).checked = over;
  $('[data-over]', root).onchange = (e) => { over = e.target.checked; if (!over && drawing()) { $('[data-pencil]',root).checked=false; $('[data-pencil]',root).onchange(); } try { localStorage.setItem('pwMusicOver', over ? '1' : '0'); } catch {} layout(); };
  $('[data-snap]', root).onchange = (e) => { snap = e.target.value; };
  $('[data-section]', root).onchange = (e) => pickSection(e.target.value);
  const zoom = (f) => { const c = pos * pps - scroll.scrollLeft; pps = clamp(pps * f, viewW() / totalLen(), 800); layout(); scroll.scrollLeft = Math.max(0, pos * pps - c); drawAll(); };
  $('[data-zin]', root).onclick = () => zoom(1.6);
  $('[data-zout]', root).onclick = () => zoom(1 / 1.6);
  $('[data-fit]', root).onclick = () => { if (region) pickSection(''); else { fit(); layout(); } };
  $('[data-tall]', root).onclick = () => { laneScale = laneScale === 1 ? 1.6 : laneScale === 1.6 ? 0.75 : 1; layout(); };
  $('[data-sess]', root).onchange = (e) => openSession(e.target.value);
  $('[data-ad]', root).onchange = (e) => { curAd = +e.target.value; try { localStorage.setItem(AD_KEY, String(curAd)); } catch {} openSession(defaultTrack(curAd)); };
  $('[data-new]', root).onclick = async () => {
    const ad = adOf(curAd);
    const s = { id: 's-' + uid(), ad: curAd, newSession:true, name: 'New session ' + new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), length: ad ? 20 : 15, bpm: 120, sig: [4, 4], key: '', master: 0,
      markers: ad ? ad.markers.map(([t, name, hit]) => ({ id: uid(), t, name, hit: !!hit })) : [], layers: [], tempo: null, tempoFrom: '' };
    await idb.put(s); await openSession(s.id); say('New session started');
  };
  $('[data-add-audio]', root).onchange = async (e) => { const files = [...e.target.files]; e.target.value = ''; for (const f of files) await addAudio(f); };
  $('[data-add-midi]', root).onchange = async (e) => { const files = [...e.target.files]; e.target.value = ''; for (const f of files) await addMidi(f); };
  $('[data-add-marker]', root).onclick = () => { const m = { id: uid(), t: +pos.toFixed(3), name: 'Marker ' + (S.markers.length + 1), hit: false }; settings.open = true; S.markers.push(m); S.markers.sort((a, b) => a.t - b.t); sel = { type: 'marker', id: m.id }; changed({ replay: false }); panel(); spanel(); };
  $('[data-export]', root).onclick = (e) => exportMix(e.target);
  $('[data-restore]', root).onclick = restoreAudio;
  $('[data-melsw]', root).onclick = () => {
    const l = melTrack(); if (!l) return;
    if (audible(l)) { l.mute = true; l.solo = false; }
    else { l.mute = false; if (S.layers.some((x) => x.solo)) l.solo = true; }
    for (const x of S.layers) refreshHead(x);
    updateBus(); save(); melSwitch(); checkWarn();
  };
  root.addEventListener('keydown', (e) => { if (e.code === 'Space' && !/INPUT|SELECT|TEXTAREA|BUTTON/.test(e.target.tagName)) { e.preventDefault(); $('[data-play]', root).click(); } });

  async function addAudio(f) {
    if (f.size > 80e6) { say(`${f.name} is over 80 MB, too big to keep in the browser`, true); return; }
    const id = 'f-' + uid(), bytes = await f.arrayBuffer();
    const l = { id: uid(), kind: 'audio', name: f.name.replace(/\.[^.]+$/, ''), role: S.layers.some((x) => x.kind === 'audio') ? '' : 'Base loop', color: ['#b51417', '#1d7a46', '#2f6f8f', '#9a6200', '#7a4ec2'][S.layers.filter((x) => x.kind === 'audio').length % 5], file: { name: f.name, blob: id, size: f.size }, start: snapTo(S, pos, snap, grid), vol: 0, pan: 0, mute: false, solo: false, trimIn: 0, len: 0, repeat: 1, fadeIn: 0, fadeOut: 0 };
    try { await idb.putFile(id, { name: f.name, type: f.type, bytes }); await ensureBuffer(l); }
    catch (err) { say(`Couldn't read ${f.name}: ${err.message || 'not an audio file this browser can open'}`, true); idb.delFile(id).catch(() => {}); return; }
    S.layers.push(l); sel = { type: 'layer', id: l.id }; changed({ layout: true }); panel(); say(`Added ${f.name}`);
  }
  async function addMidi(f) {
    let m; try { m = readMidi(await f.arrayBuffer()); } catch (err) { say(`Couldn't read ${f.name}: ${err.message}`, true); return; }
    if (!m.tracks.length) { say(`${f.name} has no notes`, true); return; }
    const at = snapTo(S, pos, snap, grid), ls = midiLayers(m, f.name);
    for (const l of ls) l.start = at;
    const tempoHint = m.tempos.length > 1 || Math.abs(m.tempos[0].bpm - (S.bpm || 120)) > 0.01;
    S.layers.push(...ls);
    for (const track of S.layers.filter(l=>l.kind==='audio')) (track.overlay ||= []).push(...ls.map(l=>l.id));
    sel = { type: 'layer', id: ls[0].id };
    S._lastMidi = { name: f.name, tempos: m.tempos.map((t) => ({ sec: +(t.sec + at).toFixed(7), bpm: +t.bpm.toFixed(6) })), sig: m.timeSig[0] ? [m.timeSig[0].num, m.timeSig[0].den] : null };
    changed({ layout: true }); panel(); spanel();
    say(`Added ${ls.length} MIDI part${ls.length === 1 ? '' : 's'} from ${f.name}${tempoHint ? '. Its tempo map can be used for the grid in Session.' : ''}`);
  }
  // Everything is scheduled before this returns, so the open track may change while it renders.
  function renderMix(len, withBells) {
    const c = new OfflineAudioContext(2, Math.ceil(len * SR), SR), m = c.createGain(); m.gain.value = dbToGain(S.master || 0); m.connect(c.destination);
    const b = makeBus(c, m); scheduleAudio(c, b, 0, 0); scheduleNotes(c, b, 0, len, 0, 0, false);
    if (withBells) phoneAudio(c,m,0,len,0);
    // the offline render must follow mute and solo too
    for (const l of S.layers) if (!audible(l)) b.get(l.id).g.gain.value = 0;
    return c.startRendering();
  }

  // ------------------------------------------------ the finished ads online
  // Clients' vertical ads are made from what is set here (the user, 2026-12-23): words, timing, places, style, bells and the
  // mixed music go to the shared look file (pwAdmin saveVerticalAd), a moment after each change. The newest edit wins, so a
  // browser where nothing was changed can only fill an empty place.
  const onlineBox=$('[data-online]',root);
  let onlineT=0, onlineAds={}, sending=Promise.resolve(), waiting=0;
  function lookAt(ad) {
    try {
      const l=JSON.parse(localStorage.getItem('pwCaptionLook:'+ad));
      // Looks saved before this had no time: the one with more changes counts as newer.
      return l ? l.at || 1+Object.keys(l.captions ?? {}).length+Object.keys(l.positions ?? {}).length+(l.style ? 1 : 0) : 0;
    } catch { return 0; }
  }
  const editedAt = s => s.example ? Math.max(s.at || 0,lookAt(s.ad)) : s.at || 1;
  const trackName = s => s.id+' · '+s.name;
  function showOnline(message) {
    if (!opts.saveOnline || !onlineBox) return;
    const ad=S?.ad, there=onlineAds[ad];
    onlineBox.hidden=!adOf(ad)?.video;
    onlineBox.textContent=message || (waiting || onlineT ? 'Saving to the clients’ ads…'
      : !there ? 'Not in the clients’ ads yet.'
      : there.track===trackName(S) ? 'Saved online. Clients’ vertical ads use this.'
      : 'Clients’ vertical ads use another track: '+there.track.replace(/^.*? · /,'')+'. ');
    if (!message && !waiting && !onlineT && there?.track!==trackName(S)) {
      const use=document.createElement('button');
      use.type='button'; use.className='link'; use.textContent='Use this one';
      use.onclick=()=>sendOnline(Date.now());
      onlineBox.append(' ',use);
    }
  }
  function queueOnline() {
    if (!opts.saveOnline || !adOf(S.ad)?.video) return;
    clearTimeout(onlineT);
    onlineT=setTimeout(()=>sendOnline(),3000);
    showOnline();
  }
  function sendOnline(at) {
    clearTimeout(onlineT); onlineT=0;
    if (!opts.saveOnline || !adOf(S.ad)?.video) return Promise.resolve(false);
    if (!S.layers.length || missingAudio()) { showOnline('Not saved to the clients’ ads: a recording in this track is missing.'); return Promise.resolve(false); }
    const ad=S.ad, look=currentLook, track=trackName(S), length=vid?.length ?? S.length;
    const data=cloneSession({ad, at:at ?? editedAt(S), track, length,
      look:{style:look.custom ? look.style : undefined, positions:look.positions, captions:look.captions ?? {}, bells:look.bells!==false, bellVol:dbToGain(S.master || 0)}});
    const mix=renderMix(Math.min(contentEnd(),length),false);
    waiting++;
    const job=sending.then(async()=>{
      const bytes=new Uint8Array(await wav(await mix).arrayBuffer());
      data.musicKey=[...new Uint8Array(await crypto.subtle.digest('SHA-1',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');
      let reply=await opts.saveOnline(data);
      if (reply.needMusic) {
        let text='';
        for (let i=0;i<bytes.length;i+=0x8000) text+=String.fromCharCode(...bytes.subarray(i,i+0x8000));
        reply=await opts.saveOnline({...data,wav:btoa(text)});
      }
      if (reply.saved) onlineAds[ad]={at:data.at,track};
      waiting--;
      showOnline(reply.saved ? '' : 'Not used: a newer edit is already in the clients’ ads.');
      return !!reply.saved;
    }).catch(e=>{ waiting--; showOnline('Not saved to the clients’ ads: '+(e.message || e)+' It tries again the next time you change something or open this page.'); return false; });
    sending=job;
    return job;
  }
  // Changes made before this existed, or while offline: sent once, when the editor opens.
  async function catchUp(saved) {
    if (!opts.saveOnline) return;
    const look=await opts.verticalLook;
    if (!look?.at) return;   // the online file could not be read: next time
    onlineAds={...look.ads};
    const todo=MAN.ads.filter(a=>{
      if (!a.video) return false;
      const id=defaultTrack(a.n), s=saved.find(x=>x.id===id) || {id,ad:a.n,example:true};
      return !onlineAds[a.n] || editedAt(s)>onlineAds[a.n].at;
    }).map(a=>a.n);
    if (!todo.length) return;
    let done=0, ok=true;
    await locked(async()=>{
      for (const n of todo) {
        await loadSession(defaultTrack(n));
        const job=sendOnline();
        showOnline('Saving your vertical ads online, '+(++done)+' of '+todo.length+'…');
        ok=await job && ok;
      }
    });
    if (ok) say('Your vertical ads are saved online');
  }

  async function exportMix(btn) {
    if (missingAudio()) return say('Load the missing recording first.',true);
    if (!S.layers.length) return say('Add a layer first', true);
    btn.disabled = true; const old = btn.textContent; btn.textContent = 'Rendering…';
    try {
      const out = await renderMix((S.example || S.originalId?.startsWith('lyria-')) ? contentEnd() : contentEnd() + 0.3, true);
      download(wav(out), (S.name || 'mix').replace(/[^\w\- ()]+/g, '') + '.wav'); say('Mix exported (WAV, 48 kHz, 16-bit)');
    } catch (e) { say('Export failed: ' + e.message, true); }
    finally { btn.disabled = false; btn.textContent = old; }
  }

  // ------------------------------------------------ attributes panel (layer or marker)
  function field(label, html, cls = '') { return `<label class="${cls}">${label}${html}</label>`; }
  const numIn = (k, v, step = 0.01, min = '', max = '') => `<input type="number" inputmode="decimal" data-f="${k}" value="${v}" step="${step}"${min !== '' ? ` min="${min}"` : ''}${max !== '' ? ` max="${max}"` : ''}>`;
  function panel() {
    const box = $('[data-panel]', root);
    if (sel && sel.type === 'marker') return markerPanel(box, S.markers.find((m) => m.id === sel.id));
    const l = sel && byId(sel.id);
    if (!l) { box.innerHTML = '<h2>Layer</h2><p class="small soft">Tap a layer\'s name or its lane to see and change its attributes.</p>'; return; }
    const [s0, s1] = layerSpan(l), b = l.kind === 'audio' ? buffers.get(fileKey(l)) : null;
    let info = '', ctl = '';
    if (l.kind === 'audio') {
      info = l.ghost && b ? `<dl class="ms-dl"><dt>Loop</dt><dd>${esc(l.file.name)}, ${b.buf.srcStart.toFixed(2)} to ${(b.buf.srcStart + b.buf.duration).toFixed(2)} s of its ${b.buf.source} s</dd>
        <dt>Levels</dt><dd>peak ${b.peaks.peakDb.toFixed(1)} dBFS · average ${b.peaks.rmsDb.toFixed(1)} dBFS · placed at ${l.vol > 0 ? '+' : ''}${l.vol} dB</dd>
        <dt>Plays</dt><dd>${fmt(s0)} to ${fmt(s1)}</dd></dl>
        <p class="small soft" style="margin:0">This shows the recorded loop's waveform only. Its sound is part of the mix at the top, so it has no sound or volume of its own here.</p>`
      : `<dl class="ms-dl"><dt>File</dt><dd>${esc(l.file.name)}${l.file.url ? ' (example)' : ''}</dd>
        ${b ? `<dt>Length</dt><dd>${b.buf.duration.toFixed(2)} s · ${b.buf.sampleRate / 1000} kHz · ${b.buf.numberOfChannels === 1 ? 'mono' : 'stereo'}</dd>
        <dt>Levels</dt><dd>peak ${b.peaks.peakDb.toFixed(1)} dBFS · average ${b.peaks.rmsDb.toFixed(1)} dBFS</dd>` : ''}
        <dt>Plays</dt><dd>${fmt(s0)} to ${fmt(s1)}</dd></dl>`;
      const mids = S.layers.filter((x) => x.kind === 'midi'), on = new Set(l.overlay || []);
      const pick = mids.length ? `<div class="ms-over"><b>MIDI on top of this audio</b>
        <div class="ms-chips">${mids.map((x) => `<label class="chip"><input type="checkbox" data-ov="${x.id}"${on.has(x.id) ? ' checked' : ''}><i class="ms-dot" style="background:${esc(x.color)};margin:0"></i>${esc(x.name)}</label>`).join('')}</div>
        <span class="ms-btns"><button class="link" data-ovall>All</button><button class="link" data-ovnone>None</button></span></div>` : '';
      ctl = l.ghost ? pick : pick + `<div class="ms-f3">${field('Trim start (s)', numIn('trimIn', l.trimIn || 0, 0.01, 0))}${field('Length (s, 0 = whole)', numIn('len', l.len || 0, 0.01, 0))}${field('Repeat ×', numIn('repeat', l.repeat || 1, 1, 1, 64))}</div>
        <div class="ms-f3">${field('Fade in (s)', numIn('fadeIn', l.fadeIn || 0, 0.05, 0))}${field('Fade out (s)', numIn('fadeOut', l.fadeOut || 0, 0.05, 0))}<span class="ms-btns"><button class="btn ghost" data-loopfit title="Set the length to whole bars at the session tempo">Fit length to bars</button></span></div>`;
    } else {
      const ps = l.notes.length ? l.notes.map((n) => n[2]) : [60], vel = l.notes.reduce((a, n) => a + n[3], 0) / (l.notes.length || 1);
      info = `<dl class="ms-dl"><dt>Source</dt><dd>${esc(l.file.name)}${l.file.track ? ` · track ${esc(l.file.track)}` : ''}</dd>
        <dt>Notes</dt><dd>${l.notes.length} · ${noteName(Math.min(...ps) + (l.transpose || 0))} to ${noteName(Math.max(...ps) + (l.transpose || 0))} · average velocity ${Math.round(vel)}</dd>
        <dt>Key (guess)</dt><dd>${esc(guessKey(l.notes.map((n) => ({ pitch: n[2] + (l.transpose || 0), start: n[0], end: n[0] + n[1] }))) || '–')}</dd>
        <dt>Plays</dt><dd>${fmt(s0)} to ${fmt(s1)}</dd></dl>`;
      ctl = `<div class="ms-f3">${field('Preview sound', `<select data-f="sound">${Object.entries(FAMILIES).map(([k, f]) => `<option value="${k}"${k === l.sound ? ' selected' : ''}>${esc(f.label)}</option>`).join('')}</select>`)}
        ${field('Transpose (semitones)', numIn('transpose', l.transpose || 0, 1, -24, 24))}${field('Velocity %', numIn('velPct', l.velPct ?? 100, 5, 10, 200))}</div>`;
    }
    box.innerHTML = `<h2><i class="ms-dot" style="background:${esc(l.color)}"></i>${l.kind === 'audio' ? 'Audio layer' : 'MIDI part'}</h2>
      <div class="ms-f2">${field('Name', `<input data-f="name" value="${esc(l.name)}">`)}${field('Role', `<select data-f="role">${ROLES.map((r) => `<option${r === l.role ? ' selected' : ''}>${esc(r)}</option>`).join('')}</select>`)}</div>
      ${info}
      <div class="ms-start">${field('Start (s)', numIn('start', +l.start.toFixed(3), 0.01, 0))}
        <span class="ms-btns"><button class="btn ghost" data-nudge="-1" aria-label="Earlier">◀</button><button class="btn ghost" data-nudge="1" aria-label="Later">▶</button><button class="btn ghost" data-toph>Start at playhead</button></span></div>
      ${l.ghost ? '' : `<div class="ms-f3">${field(`Volume <b data-volv>${(+l.vol).toFixed(1)} dB</b>`, `<input type="range" min="-40" max="6" step="0.5" data-f="vol" value="${l.vol}">`)}
        ${field(`Pan <b data-panv>${panTxt(l.pan)}</b>`, `<input type="range" min="-100" max="100" step="5" data-f="pan" value="${l.pan || 0}">`)}
        ${field('Color', `<input type="color" data-f="color" value="${esc(l.color)}">`)}</div>
      <div class="row"><label class="check"><input type="checkbox" data-f="mute"${l.mute ? ' checked' : ''}> Mute</label><label class="check"><input type="checkbox" data-f="solo"${l.solo ? ' checked' : ''}> Solo</label></div>`}
      ${canSplit(l) ? '<button class="btn ghost" data-replace>Replace with…</button> <button class="btn ghost" data-split>Split this clip into stems</button>' : ''}
      ${l.group ? '<button class="btn ghost" data-restore-mix>Restore original clip</button>' : ''}
      ${ctl}
      <div class="row ms-btns" style="margin-top:12px"><button class="btn ghost" data-dup>Duplicate</button><button class="btn ghost" data-up>Move up</button><button class="btn ghost" data-down>Move down</button><button class="btn ghost ms-del" data-del>Remove layer</button></div>`;
    wirePanel(box, l);
  }
  const panTxt = (p) => (!p ? 'center' : p < 0 ? `${-p} L` : `${p} R`);
  function syncPanel(l) {
    const box = $('[data-panel]', root); if (!sel || sel.id !== l.id) return;
    const set = (k, v) => { const i = $(`[data-f="${k}"]`, box); if (i && document.activeElement !== i) { if (i.type === 'checkbox') i.checked = v; else i.value = v; } };
    set('start', +l.start.toFixed(3)); set('vol', l.vol); set('mute', l.mute); set('solo', l.solo);
    const vv = $('[data-volv]', box); if (vv) vv.textContent = (+l.vol).toFixed(1) + ' dB';
    const hv = $(`[data-hvol="${l.id}"]`, gridEl); if (hv && document.activeElement !== hv) hv.value = l.vol;
  }
  function wirePanel(box, l) {
    const split = $('[data-split]',box), restore = $('[data-restore-mix]',box);
    if (split) $('[data-replace]',box).onclick=()=>replaceMenu(l);
    if (split) split.onclick = () => splitClips([l],split);
    if (restore) twoTap(restore,'Tap again to discard edits to these stems',() => restoreMix(l));
    for (const i of $$('[data-f]', box)) {
      const k = i.dataset.f, ev = i.type === 'range' || i.type === 'color' ? 'input' : 'change';
      i.addEventListener(ev, () => {
        let v = i.type === 'checkbox' ? i.checked : i.type === 'number' || i.type === 'range' ? num(i.value) : i.value;
        if (k === 'start') v = Math.max(0, v);
        if (k === 'repeat') v = clamp(Math.round(v), 1, 64);
        if (k === 'transpose') v = clamp(Math.round(v), -24, 24);
        l[k] = v;
        if (k === 'vol') { $('[data-volv]', box).textContent = v.toFixed(1) + ' dB'; syncPanel(l); updateBus(); drawLane(l); save(); return; }
        if (k === 'pan') { $('[data-panv]', box).textContent = panTxt(v); updateBus(); save(); return; }
        if (k === 'color') { drawOverview(); $(`[data-row="${l.id}"] .ms-hd`, gridEl)?.style.setProperty('--c', v); $('.ms-dot', box).style.background = v; drawLane(l); save(); return; }
        if (k === 'mute' || k === 'solo') { for (const x of S.layers) refreshHead(x); updateBus(); save(); return; }
        if (k === 'name') { const b = $(`[data-pick="${l.id}"]`, gridEl); if (b) { b.lastChild.textContent = v; b.title = v; } drawLane(l); save(); return; }
        if (k === 'role') { save(); return; }
        changed({ layout: ['trimIn', 'len', 'repeat', 'start'].includes(k) });
        if (!['sound', 'velPct'].includes(k)) panel();
      });
    }
    const unit = () => { const i = Math.max(0, grid.findIndex((g) => g.t > l.start) - 1); const a = grid[i], b = grid[i + 1]; const beat = b && a ? b.t - a.t : 0.5; return snap === 'off' ? 0.01 : snap === 'bar' ? beat * S.sig[0] : snap === 'eighth' ? beat / 2 : beat; };
    for (const b of $$('[data-nudge]', box)) b.onclick = () => { l.start = Math.max(0, +(l.start + unit() * +b.dataset.nudge).toFixed(4)); if (snap !== 'off') l.start = snapTo(S, l.start, snap, grid); changed({ layout: true }); panel(); };
    $('[data-toph]', box).onclick = () => { l.start = +pos.toFixed(4); changed({ layout: true }); panel(); };
    $('[data-dup]', box).onclick = () => { const c = JSON.parse(JSON.stringify(l)); delete c.group; delete c.original; delete c.slot; delete c.scene; delete c.cue; c.id = uid(); c.name = l.name + ' copy'; c.solo = false; const [, e] = layerSpan(l); c.start = +e.toFixed(4); S.layers.splice(S.layers.indexOf(l) + 1, 0, c); sel = { type: 'layer', id: c.id }; changed({ layout: true }); panel(); };
    const mv = (d) => { const i = S.layers.indexOf(l), j = i + d; if (j < 0 || j >= S.layers.length) return; [S.layers[i], S.layers[j]] = [S.layers[j], S.layers[i]]; changed({ layout: true, replay: false }); };
    $('[data-up]', box).onclick = () => mv(-1); $('[data-down]', box).onclick = () => mv(1);
    twoTap($('[data-del]', box), 'Tap again to remove', async () => {
      S.layers.splice(S.layers.indexOf(l), 1); sel = null;
      if (l.file.blob && !S.layers.some((x) => x.file.blob === l.file.blob)) { const others = (await idb.all()).filter((s) => s.id !== S.id).some((s) => s.layers.some((x) => x.file.blob === l.file.blob)); if (!others) idb.delFile(l.file.blob).catch(() => {}); }
      changed({ layout: true }); panel();
    });
    const setOv = (ids) => { l.overlay = ids; if (!over) { over = true; $('[data-over]', root).checked = true; } changed({ layout: true, replay: false }); panel(); };
    for (const c of $$('[data-ov]', box)) c.onchange = () => { const ids = new Set(l.overlay || []); if (c.checked) ids.add(c.dataset.ov); else ids.delete(c.dataset.ov); setOv([...ids]); };
    const oa = $('[data-ovall]', box); if (oa) oa.onclick = () => setOv(S.layers.filter((x) => x.kind === 'midi').map((x) => x.id));
    const on0 = $('[data-ovnone]', box); if (on0) on0.onclick = () => setOv([]);
    const lf = $('[data-loopfit]', box);
    if (lf) lf.onclick = () => {
      const b = buffers.get(fileKey(l)); if (!b) return;
      const spb = 60 / (S.tempo?.findLast(q=>q.sec<=l.start)?.bpm || S.bpm) * (4 / S.sig[1]) * S.sig[0];
      const whole = b.buf.duration - (l.trimIn || 0), bars = Math.max(1, Math.round(whole / spb));
      l.len = +(Math.min(whole, bars * spb)).toFixed(4); changed({ layout: true }); panel();
      say(`Length set to ${bars} bar${bars === 1 ? '' : 's'} (${l.len.toFixed(2)} s). The loop isn't time-stretched here, so its own tempo has to match.`);
    };
  }
  function markerPanel(box, m) {
    if (!m) { sel = null; return panel(); }
    box.innerHTML = `<h2><i class="ms-dot" style="background:${m.hit ? 'var(--red)' : 'var(--soft)'}"></i>Marker</h2>
      <div class="ms-f2">${field('Name', `<input data-m="name" value="${esc(m.name)}">`)}${field('Time (s)', numIn('t', m.t, 0.001, 0).replace('data-f', 'data-m'))}</div>
      <div class="row"><label class="check"><input type="checkbox" data-m="hit"${m.hit ? ' checked' : ''}> Hit point (shown in red, something has to land exactly here)</label></div>
      <div class="row ms-btns" style="margin-top:12px"><button class="btn ghost" data-mgo>Go to marker</button><button class="btn ghost" data-mph>Move to playhead</button><button class="btn ghost ms-del" data-mdel>Remove marker</button></div>`;
    for (const i of $$('[data-m]', box)) i.addEventListener('change', () => { const k = i.dataset.m; m[k] = i.type === 'checkbox' ? i.checked : k === 't' ? Math.max(0, num(i.value)) : i.value; S.markers.sort((a, b) => a.t - b.t); changed({ replay: false }); spanel(); if (k === 'hit') markerPanel(box, m); });
    $('[data-mgo]', box).onclick = () => seek(m.t);
    $('[data-mph]', box).onclick = () => { m.t = +pos.toFixed(3); S.markers.sort((a, b) => a.t - b.t); changed({ replay: false }); markerPanel(box, m); spanel(); };
    $('[data-mdel]', box).onclick = () => { S.markers.splice(S.markers.indexOf(m), 1); sel = null; changed({ replay: false }); panel(); spanel(); };
  }

  // ------------------------------------------------ session panel
  function spanel() {
    const box = $('[data-spanel]', root), map = S.tempo && S.tempo.length;
    const lm = S._lastMidi && S._lastMidi.name !== S.tempoFrom ? S._lastMidi : null;
    box.innerHTML = `<h2>Session</h2>
      <div class="ms-f2">${field('Name', `<input data-s="name" value="${esc(S.name)}">`)}${field('Ad length (s)', `<input type="number" inputmode="decimal" step="0.5" min="1" data-s="length" value="${S.length}">`)}</div>
      <div class="ms-f3">${field('Tempo (BPM)', `<input type="number" inputmode="decimal" step="0.01" min="20" max="300" data-s="bpm" value="${S.bpm}"${map ? ' disabled' : ''}>`)}
        ${field('Time signature', `<select data-s="sig">${['4/4', '3/4', '6/8', '2/4', '5/4', '12/8'].map((x) => `<option${x === S.sig.join('/') ? ' selected' : ''}>${x}</option>`).join('')}</select>`)}
        ${field('Key', `<input data-s="key" value="${esc(S.key || '')}" placeholder="e.g. D major">`)}</div>
      ${map ? `<p class="small">Grid follows the tempo map of ${esc(S.tempoFrom || 'a MIDI file')}: ${esc(tempoSummary(S.tempo))}. <button class="link" data-fixed>Use a fixed tempo instead</button></p>` : ''}
      ${lm ? `<p class="small"><button class="link" data-usemap>Use the tempo map of ${esc(lm.name)} for the grid</button></p>` : ''}
      ${field(`Master volume <b data-mv>${(+S.master || 0).toFixed(1)} dB</b>`, `<input type="range" min="-24" max="6" step="0.5" data-s="master" value="${S.master || 0}">`)}
      <h2 style="margin-top:14px">Markers</h2>
      ${S.markers.length ? `<ul class="ms-mk">${S.markers.map((m) => `<li><button class="link" data-mk="${m.id}">${esc(m.name)}</button> <span class="soft">${fmt(m.t, 3)}</span>${m.hit ? ' <span class="tag ms-hit">hit</span>' : ''}</li>`).join('')}</ul>` : '<p class="small soft">None yet. Move the playhead and press Add marker.</p>'}
      <p class="small soft" style="margin-top:12px">Saved in this browser${opts.saveOnline ? ', and the finished ad online' : ' only'}. ${S.example ? '<button class="link" data-reset>Reset this example</button> · ' : ''}<button class="link" data-plan>Download arrangement (.json)</button>${S.example ? '' : ' · <button class="link" data-delsess>Delete session</button>'}</p>`;
    for (const i of $$('[data-s]', box)) i.addEventListener(i.type === 'range' ? 'input' : 'change', () => {
      const k = i.dataset.s;
      if (k === 'master') { S.master = num(i.value); $('[data-mv]', box).textContent = S.master.toFixed(1) + ' dB'; updateBus(); save(); return; }
      if (k === 'sig') S.sig = i.value.split('/').map(Number); else if (k === 'length' || k === 'bpm') S[k] = Math.max(k === 'bpm' ? 20 : 1, num(i.value, S[k])); else S[k] = i.value;
      if (k === 'name') { save(); return; }
      changed({ layout: true, replay: false }); spanel();
    });
    const fx = $('[data-fixed]', box); if (fx) fx.onclick = () => { S.bpm = Math.round(S.tempo[S.tempo.length - 1].bpm * 100) / 100; S.tempo = null; S.tempoFrom = ''; changed({ layout: true, replay: false }); spanel(); };
    const um = $('[data-usemap]', box); if (um) um.onclick = () => { S.tempo = lm.tempos; if (S.tempo[0].sec > 0) S.tempo.unshift({ sec: 0, bpm: S.tempo[0].bpm }); S.tempoFrom = lm.name; if (lm.sig) S.sig = lm.sig; S.bpm = Math.round(S.tempo[S.tempo.length - 1].bpm * 100) / 100; changed({ layout: true, replay: false }); spanel(); };
    for (const b of $$('[data-mk]', box)) b.onclick = () => { const m = S.markers.find((x) => x.id === b.dataset.mk); sel = { type: 'marker', id: m.id }; seek(m.t); panel(); };
    const rs = $('[data-reset]', box); if (rs) twoTap(rs, 'Tap again to reset (your changes to it go)', async () => { await idb.del(S.id).catch(() => {}); await openSession(S.id); sendOnline(Date.now()); });
    const ds = $('[data-delsess]', box); if (ds) twoTap(ds, 'Tap again to delete it and its files', async () => {
      const all = await idb.all(), mine = S.layers.map((l) => l.file.blob).filter(Boolean);
      for (const f of mine) if (!all.some((s) => s.id !== S.id && s.layers.some((x) => x.file.blob === f))) await idb.delFile(f).catch(() => {});
      clearTimeout(saveT); saveT = 0; await idb.del(S.id); try { localStorage.removeItem('pwMusicSession'); } catch {} await openSession((optionsFor(curAd)[0] || OPTIONS[0]).id);
    });
    $('[data-plan]', box).onclick = () => {
      const plan = { app: 'Pocket Watch music studio', version: 1, savedAt: new Date().toISOString(), ...JSON.parse(JSON.stringify(S)), graphics: {style:currentLook.style, positions:currentLook.positions, captions:currentLook.captions, bells:currentLook.bells!==false, phoneCues:score} };
      delete plan._lastMidi;
      download(new Blob([JSON.stringify(plan, null, 1)], { type: 'application/json' }), (S.name || 'session').replace(/[^\w\- ()]+/g, '') + '.json');
    };
  }
  function tempoSummary(t) {
    if (S.tempoFrom==='Section editor') return t.map(x=>x.bpm.toFixed(2)+' BPM at '+fmt(x.sec)).join(', ');
    if (t.length === 1) return `${+t[0].bpm.toFixed(2)} BPM`;
    const parts = [`${+t[0].bpm.toFixed(1)} BPM`]; if (t.length > 2) parts.push(`slowing from ${fmt(t[1].sec)}`); parts.push(`${+t[t.length - 1].bpm.toFixed(1)} BPM from ${fmt(t[t.length - 1].sec)}`);
    return parts.join(', ');
  }
  const library = $('[data-library-section]',root), listen = $('[data-listen]',root);
  const drawing = () => $('[data-pencil]',root).checked;
  let preview = null;
  function stopPreview() {
    if (preview) preview.stop();
    preview = null;
    listen.textContent = 'Audition';
  }
  function updateSources() {
    const missing = songs.filter(song => !buffers.has('lyria-'+song.id));
    $('[data-source-status]',root).textContent = missing.length
      ? 'Select the original '+missing.map(s => 'lyria4_plumber_'+s.id).join(' and ')+' files once. Audio stays in this browser.'
      : 'Clear Flow and Plumbing Pal originals are ready.';
  }
  $('[data-sources]',root).onchange = async e => {
    const files = [...e.target.files];
    e.target.value = '';
    stop();
    for (const f of files) {
      const song = songs.find(s => f.name.toLowerCase().startsWith('lyria4_plumber_'+s.id.toLowerCase()+'_'));
      if (!song || f.size > 80000000) { say('Choose the original Lyria A or B file.',true); continue; }
      try {
        const bytes = await f.arrayBuffer(), buf = await decodeCtx.decodeAudioData(bytes.slice(0));
        if (Math.abs(buf.duration-(song.id === 'A' ? 87.82 : 86.31)) > .5) throw Error('Recording length does not match '+song.name);
        const key = 'lyria-'+song.id;
        await idb.putFile(key,{name:f.name,bytes});
        buffers.set(key,{buf,peaks:peaksOf(buf)});
        buffers.delete(key+'-orchestra');
        clearCuts(); await loadBuffers();
        updateSources(); fit(); layout(); panel();
      } catch(err) { say('Could not import '+f.name+' — '+err.message,true); }
    }
  };
  function missingAudio() {
    return S.layers.some(l => l.kind === 'audio' && audible(l) && !buffers.has(fileKey(l)));
  }
  function hint() {
    const song = OPTIONS.find(o => o.id === S.id)?.song || songs[0];
    library.innerHTML = songs.map(s => '<optgroup label="'+s.name+' · '+Math.round(s.bpm)+' BPM">'+
      s.sections.map((name,i) => '<option value="'+s.id+i+'">'+name+' · '+
        (s.bars[i+1] ? (s.bars[i+1]-s.bars[i])+' bars' : 'one shot')+'</option>').join('')+'</optgroup>').join('');
    library.value = (song.windows ? songs[0] : song).id+'0';
    $('[data-hint]',root).textContent = drawing()
      ? 'Tap the waveform grid to write a note. Tap it again to erase. Snap sets timing. Length sets note duration.'
      : 'Ross stems load automatically. Expand a track to switch melody, bass or percussion on and off. Use a stem pack for the full Clear Flow and Plumbing Pal tracks.';
  }
  // Two separated sources plus a residual. Subtract after decoding so that
  // even locally overridden full mixes recombine at unity without doubling.
  const stemNames = { orchestra:'Melody & harmony', bass:'Bass', drums:'Percussion' };
  const stemColors = { orchestra:'#3366a7', bass:'#23765c', drums:'#b65521' };
  const loading = new Map();
  const packLabel = $('[data-pack-label]',root);
  const packKey = 'lyria-stems-v1';
  const hostedStems=id=>rossSongs.some(song=>song.id===id);
  const hasStems=id=>hostedStems(id) || !!pack?.['lyria-'+id+'-drums'];
  const packReady = () => { packLabel.firstChild.textContent = 'Stems ready · Replace pack'; };
  let pack = null;
  const storedPack = idb.getFile(packKey).then(data => {
    if (data && !pack) { pack = data; packReady(); }
  }).catch(() => {});
  $('[data-pack]',root).onchange = async e => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      if (file.size > 20e6) throw Error('Stem pack is too large.');
      packLabel.firstChild.textContent = 'Checking stems…';
      const raw = JSON.parse(await file.text()), data = {};
      const sources=raw['lyria-C-drums'] ? songsFor(4) : songs;
      for (const song of sources) for (const part of ['bass','drums']) {
        const key = 'lyria-'+song.id+'-'+part;
        const bytes = Uint8Array.from(atob(raw[key]),c => c.charCodeAt(0)).buffer;
        const audio = await decodeCtx.decodeAudioData(bytes.slice(0));
        const duration = song.windows ? 30 : song.id === 'A' ? 87.82 : 86.31;
        if (audio.numberOfChannels !== 2 || Math.abs(audio.duration-duration) > .05) throw Error('Track length or channels do not match.');
        data[key] = bytes;
      }
      await storedPack;
      if (pack) for (const k in pack) data[k] ??= pack[k];
      await idb.putFile(packKey,data);
      pack = data;
      packReady();
      stop();
      for (const song of songsFor(4)) for (const part of Object.keys(stemNames)) buffers.delete('lyria-'+song.id+'-'+part);
      if (curAd===4 && raw['lyria-C-drums']) {
        const id=rossSongs.some(x=>x.id===S.layers[0]?.sourceId) ? S.layers[0].sourceId : 'C';
        await openSession('lyria-4-'+id+'-beat');
        say('Opening beat ready. Expand a track to mix its parts.');
        return;
      }
      clearCuts(); await loadBuffers(); layout(); panel();
      say('Stem pack saved in this browser. Select Split all clips or pick a part to audition.');
    } catch (err) {
      packLabel.firstChild.textContent = 'Load stem pack';
      if (pack) packReady();
      say('Could not load the Pocket Watch stem pack. '+err.message,true);
    }
  };
  // One bar of isolated percussion, reset on each picture cue. The fitted
  // ratio follows the melody's actual beat count, including tempo edits.
  function beatPart(mix) {
    const part=asStem(mix,'drums');
    const beats=Math.round(mix.cut.duration*mix.cut.ratio*songById(mix.sourceId).bpm/60);
    return {...part,name:'Opening beat · '+mix.name,fadeIn:.006,fadeOut:.012,
      equalPower:false,len:mix.cut.duration,cut:{duration:mix.cut.duration,pulse:beats}};
  }
  function beatGroup(mix) {
    const group=uid();
    return [asStem(mix,'orchestra'),asStem(mix,'bass'),beatPart(mix)]
      .map(part=>({...part,group,original:mix}));
  }
  async function renderPulse(l) {
    const song=songById('B'), {duration,pulse}=l.cut;
    // A short, separately keyed excerpt cannot stand in for the full B stem.
    const opening=pack?.['lyria-B-drums'] ? asStem(clip(song,0,0),'drums') :
      {file:{url:'plumbing-opening.flac',name:'Opening percussion'}};
    const src=(await ensureBuffer(opening)).buf;
    const bar=duration*4/pulse;
    // Skip the 50 ms pickup before the first kick attack.
    const spec={start:song.offset+.05,ratio:240/(bar*song.bpm),duration:bar,tail:0};
    const loop=renderCut(decodeCtx,src,grainPlan(src,spec));
    const buf=decodeCtx.createBuffer(2,Math.round(duration*SR),SR);
    for (let c=0;c<2;c++) {
      const wave=loop.getChannelData(c), out=buf.getChannelData(c);
      for (let j=0;j<out.length;j++) {
        const k=j%wave.length;
        out[j]=wave[k]*Math.min(1,k/120,(wave.length-1-k)/180);
      }
    }
    matchSection(buf,duration,{});
    for (let c=0;c<2;c++) {
      const out=buf.getChannelData(c);
      for (let j=0;j<out.length;j++) out[j]*=.31;
    }
    const result={buf,peaks:peaksOf(buf)};
    buffers.set(fileKey(l),result);
    return result;
  }
  function asStem(l,stem) {
    if (stem === 'mix') return l;
    return {...l, id:uid(), stem, name:stemNames[stem]+' · '+l.name,
      color:stemColors[stem], role:stem === 'bass' ? 'Bass' : stem === 'drums' ? 'Drums' : 'Harmony',
      overlay:[...(l.overlay || [])], file:{name:l.file.name+' · '+stemNames[stem],library:'lyria-'+l.sourceId+'-'+stem}};
  }
  async function stemBuffer(l) {
    const key = fileKey(l);
    if (loading.has(key)) return loading.get(key);
    const request = buildStem(l);
    loading.set(key,request);
    try { return await request; } finally { loading.delete(key); }
  }
  async function buildStem(l) {
    const key = fileKey(l);
    let buf;
    if (l.stem === 'orchestra') {
      const mix = clip(songById(l.sourceId),0,0);
      const [full,bass,drums] = await Promise.all([mix,asStem(mix,'bass'),asStem(mix,'drums')].map(ensureBuffer));
      buf = decodeCtx.createBuffer(2,full.buf.length,SR);
      for (let c=0;c<2;c++) {
        const target = buf.getChannelData(c);
        const original = full.buf.getChannelData(Math.min(c,full.buf.numberOfChannels-1));
        const low = bass.buf.getChannelData(c), hits = drums.buf.getChannelData(c);
        for (let i=0;i<target.length;i++) target[i] = original[i] - (low[i] ?? 0) - (hits[i] ?? 0);
      }
    } else {
      await storedPack;
      if (pack?.[key]) buf=await decodeCtx.decodeAudioData(pack[key].slice(0));
      else if (hostedStems(l.sourceId)) {
        const response=await fetch(BASE+key+'.mp3');
        if (!response.ok) throw Error('Ross stems unavailable. Reload to retry.');
        buf=await decodeCtx.decodeAudioData(await response.arrayBuffer());
      } else throw Error('Use Load stem pack to choose Pocket-Watch.pwstems once in this browser.');
      // The Ross separators read the source MP3's encoder delay as audio.
      // Remove it before subtraction so muting a part actually cancels it.
      if (hostedStems(l.sourceId) && buf.length===30*SR+1152) {
        for (let c=0;c<buf.numberOfChannels;c++) {
          const samples=buf.getChannelData(c);
          samples.copyWithin(0,1105);
          samples.fill(0,-1105);
        }
      }
    }
    const result = {buf,peaks:peaksOf(buf)};
    buffers.set(key,result);
    return result;
  }
  const canSplit = l => l?.stem === 'mix' && !!songById(l.sourceId);
  async function splitClips(clips,button) {
    if (!clips.length) return say('No full Lyria clips to split in this session.');
    const session = S, label = button.textContent;
    button.disabled = true;
    button.textContent = 'Loading stems…';
    try {
      await Promise.all(clips.flatMap(l => Object.keys(stemNames).map(part => ensureBuffer(asStem(l,part)))));
      if (session !== S || clips.some(l => !S.layers.includes(l))) return;
      const targets = new Set(clips);
      let first;
      S.layers = S.layers.flatMap(l => {
        if (!targets.has(l)) return [l];
        const group = uid();
        const parts = Object.keys(stemNames).map(stem => ({...asStem(l,stem),group,original:l}));
        first ||= parts[0];
        return parts;
      });
      sel = {type:'layer',id:first.id};
      changed({layout:true}); panel(); spanel();
      return S.layers.filter(l=>l.original && targets.has(l.original));
    } catch (e) { say(e.message,true); }
    finally { button.disabled = false; button.textContent = label; }
  }
  function restoreMix(l) {
    const i = S.layers.findIndex(x => x.group === l.group);
    S.layers = S.layers.filter(x => x.group !== l.group);
    for (const track of S.layers.filter(x => x.drawn)) {
      if (!l.original.overlay.includes(track.id)) l.original.overlay.push(track.id);
    }
    S.layers.splice(i,0,l.original);
    sel = {type:'layer',id:l.original.id};
    changed({layout:true}); panel(); spanel();
  }
  $('[data-split-all]',root).onclick = e => splitClips(S.layers.filter(canSplit),e.currentTarget);
  $('[data-stem]',root).onchange = stopPreview;
  function chosen() {
    const l = clip(songs.find(s => s.id === library.value[0]), +library.value.slice(1), snapTo(S,pos,snap,grid));
    return asStem(l,$('[data-stem]',root).value);
  }
  library.onchange = stopPreview;
  listen.onclick = async () => {
    if (preview) return stopPreview();
    stop(); ensureCtx();
    const l = chosen();
    try {
      await ctx.resume();
      const {buf} = await ensureBuffer(l);
      if (playing || gone()) return;
      stopPreview();
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      src.onended = () => { if (preview === src) stopPreview(); };
      src.start(0,l.trimIn,clipLen(l));
      preview = src;
      listen.textContent = 'Stop audition';
    } catch (e) { say(e.message,true); }
  };
  $('[data-insert]',root).onclick = async () => {
    const l = chosen(), session = S;
    stopPreview();
    try { await ensureBuffer(l); } catch(e) { return say(e.message,true); }
    if (S !== session) return;
    if (!S.layers.length) S.bpm = songs.find(s => s.id === l.sourceId).bpm;
    l.overlay = S.layers.filter(x => x.kind==='midi').map(x => x.id);
    S.layers.push(l);
    sel = {type:'layer',id:l.id};
    changed({layout:true}); panel(); spanel();
  };
  $('[data-join]',root).onclick = () => {
    const b = sel && byId(sel.id);
    if (b?.kind !== 'audio' || b.ghost) return say('Select the incoming audio clip first.',true);
    const a = S.layers.filter(l => l.kind === 'audio' && !l.ghost && l.start < b.start && (!b.stem || !l.stem || l.stem === b.stem))
      .sort((x,y) => y.start-x.start)[0];
    if (!a) return say('Place a matching part before this clip first.',true);
    if (![a,b].every(l => buffers.has(fileKey(l)))) return say('Load both clips first.',true);
    const end = layerSpan(a)[1], span = layerSpan(b)[1]-b.start;
    const fade = clamp(num($('[data-fade]',root).value)/1000,0,
      Math.max(0,Math.min(2,end-a.start-a.fadeIn,span-b.fadeOut)));
    // Extend the outgoing handle where possible to keep the downbeat fixed.
    const available = buffers.get(fileKey(a)).buf.duration-a.trimIn;
    const wanted = b.start-a.start+fade;
    if (a.repeat === 1 && wanted > a.fadeIn + fade && wanted <= available && Math.abs(end-b.start) <= 2) a.len = wanted;
    else b.start = end-fade;
    a.fadeOut = b.fadeIn = fade;
    changed({layout:true}); panel();
  };
  $('[data-pencil]',root).onchange = () => {
    if (drawing()) { tracks.open = true; over = true; $('[data-over]',root).checked = true; }
    const value = library.value;
    hint(); library.value = value; layout();
  };
  function drawKeys(g,parts,X,h,a,b) {
    const step = (h-22)/13;
    g.save();
    g.beginPath(); g.rect(X(a),22,X(b)-X(a),h-22); g.clip();
    g.font = '10px system-ui';
    for (let i=0;i<13;i++) {
      const y = 22+i*step;
      g.fillStyle = [1,3,6,8,10].includes(i) ? '#121b3288' : '#121b3244';
      g.fillRect(X(a),y,X(b)-X(a),step-1);
      g.fillStyle = '#fff'; g.fillText(noteName(72-i),Math.max(2,X(a)+3),y+step*.85);
    }
    for (const l of parts) for (const [t,d,p] of l.notes) {
      g.fillStyle = l.color; g.fillRect(X(t+l.start),22+(72-p)*step,Math.max(2,d*pps-1),step-1);
    }
    g.restore();
  }
  function pencil(audio,c,e) {
    const [a,b] = layerSpan(audio), x = timeAtX(e.clientX,c);
    if (x<a || x>=b || e.offsetY<22) return;
    const pitch = 72-clamp(Math.floor((e.offsetY-22)*13/(laneH(audio)-22)),0,12);
    let l = S.layers.find(x => x.drawn);
    if (!l) {
      l = {id:uid(),kind:'midi',drawn:true,name:'MIDI effects · Bell',role:'Sound effect',color:'#2765dd',
        sound:'bell',file:{name:'Drawn MIDI'},start:0,vol:-6,pan:0,mute:false,solo:false,
        transpose:0,velPct:100,notes:[]};
      S.layers.push(l);
      for (const track of S.layers.filter(x => x.kind === 'audio')) (track.overlay ||= []).push(l.id);
    }
    audio.overlay ||= [];
    if (!audio.overlay.includes(l.id)) audio.overlay.push(l.id);
    const t = Math.max(0,clamp(snapTo(S,x,snap,grid),a,b-.01)-l.start);
    const index = l.notes.findIndex(n => n[2] === pitch &&
      ((x-l.start >= n[0] && x-l.start < n[0]+n[1]) || Math.abs(n[0]-t)<.001));
    if (index>=0) l.notes.splice(index,1);
    else {
      const bpm = S.tempo?.findLast(q=>q.sec<=x)?.bpm || S.bpm;
      const d = +$('[data-duration]',root).value*60/bpm;
      l.notes.push([t,d,pitch,96]); l.notes.sort((a,b) => a[0]-b[0]);
      if (!playing) { ensureCtx(); ctx.resume(); voice(ctx,ctx.destination,l.sound,pitch,.35,ctx.currentTime,Math.min(d,.45)); }
    }
    changed({layout:true}); panel();
  }
  const roll = $('[data-roll]',root);
  function midiParts() {
    return S.layers.filter(l=>l.kind==='midi');
  }
  const showRoll=$('[data-show-roll]',root);
  showRoll.onchange=()=>{
    roll.parentElement.hidden=!showRoll.checked;
    try { localStorage.setItem('pwShowRoll',String(+showRoll.checked)); } catch {}
    drawRoll();
  };
  try { showRoll.checked=localStorage.getItem('pwShowRoll')!=='0'; } catch {}
  roll.parentElement.hidden=!showRoll.checked;
  function drawRoll() {
    if (!S) return;
    const parts=midiParts();
    const notes=parts.flatMap(l=>l.notes.map(([t,len,p])=>[l.start+t,len,p+(l.transpose||0),l]));
    $('[data-midi-caption]',root).textContent=notes.length
      ? parts.length+' MIDI track'+(parts.length===1?'':'s')+' · '+notes.length+(notes.length===1?' note':' notes')+(showRoll.checked?' · Click the piano roll to seek':'')
      : 'No MIDI effects yet. Turn on Draw MIDI and tap a waveform, or add a MIDI file.';
    if (!showRoll.checked || !roll.clientWidth) return;
    const w=roll.clientWidth,h=48,d=window.devicePixelRatio || 1;
    roll.width=Math.round(w*d); roll.height=h*d;
    const g=roll.getContext('2d'), scale=w/contentEnd();
    g.scale(d,d);
    let lo=60,hi=72;
    for (const n of notes) { lo=Math.min(lo,n[2]); hi=Math.max(hi,n[2]); }
    const dy=h/(hi-lo+3);
    for(let p=lo-1;p<=hi+1;p++) {
      const y=(hi+1-p)*dy;
      g.fillStyle=[1,3,6,8,10].includes(p%12)?'#192339':'#222f48';
      g.fillRect(0,y,w,dy+.5);

    }
    for (const b of grid) {
      g.fillStyle=b.isBar?'#ffffff42':'#ffffff12'; g.fillRect(b.t*scale,0,1,h);
    }
    for (const [t,dur,p,l] of notes) {
      g.fillStyle=audible(l)?'#77e1c4':'#97a1b2'; g.fillRect(t*scale,(hi+1-p)*dy,Math.max(2,dur*scale),Math.max(2,dy-1));
    }
    $('[data-roll-head]',root).style.left=100*pos/contentEnd()+'%';
  }
  roll.onclick=e=>seek(e.offsetX/roll.clientWidth*contentEnd());

  // Match musical functions across songs, independent of section numbering.
  const replaceBox=$('[data-replace-box]',root);
  function replacements(l) {
    const song=songs.find(s=>s.id===l.sourceId);
    if (!song) return [];
    return songs.flatMap(s=>s.sections.map((name,i)=>({s,i,name})))
      .filter(({s,i})=>s.parts[i]===song.parts[l.section] && !(song===s && i===l.section));
  }
  function replaceMenu(l) {
    if (replaceBox.open) return;
    const info = $('.small',replaceBox);
    if (l.slot!=null) {
      const i=l.slot, slot=sections()[i], beats=S.sectionBeats[i];
      const list=$('[data-choices]',root);
      list.replaceChildren();
      $('[data-current]',root).textContent=slot.name+' · '+(l.original||l).name;
      info.textContent='All choices fit '+fmt(slot.a)+' – '+fmt(slot.b)+' at '+bpmFor(slot,beats).toFixed(2)+' BPM.';
      for (const o of takes(songsFor(S.copiedFrom ? 4 : S.ad),i).filter(o=>o.key!==takeKey(l))) {
        const b=document.createElement('button');
        b.className='btn ghost'; b.textContent=o.label;
        b.onclick=()=>{ replaceBox.close(); changeSlot(i,o.key,beats); };
        list.append(b);
      }
      replaceBox.showModal();
      return;
    }
    info.textContent='Keeps the clip timing and fades. Each recording keeps its original tempo.';
    if (!canSplit(l) || !buffers.has(fileKey(l))) return;
    const list=$('[data-choices]',root);
    list.replaceChildren();
    $('[data-current]',root).textContent=l.name.startsWith(l.file.name+' · ')?l.name:l.file.name+' · '+l.name;
    for(const {s,i,name} of replacements(l)) {
      const b=document.createElement('button');
      b.className='btn ghost';
      b.textContent=s.name+' · '+name+' · '+Math.round(s.bpm)+' BPM';
      b.onclick=async()=>{
        const fresh=clip(s,i,l.start);
        try {
          const {buf}=await ensureBuffer(fresh);
          if(!S.layers.includes(l) || !replaceBox.open) return;
          const length=clipLen(l);
          if(s.parts[i]==='ending') {
            // Preserve the resolution and leave a short tail.
            fresh.trimIn=Math.max(0,s.endingAt-length);
          }
          const old={...l};
          Object.assign(l,{name:s.name+' · '+name,sourceId:s.id,section:i,file:fresh.file,
            trimIn:fresh.trimIn,len:Math.min(length,buf.duration-fresh.trimIn),color:fresh.color});
          replaceBox.close(); sel={type:'layer',id:l.id};
          changed({layout:true}); panel();
          const undo=$('[data-undo-swap]',root);
          undo.hidden=false;
          undo.onclick=()=>{
            undo.hidden=true;
            if (!S.layers.includes(l)) return;
            for (const k of ['name','sourceId','section','file','trimIn','len','color']) l[k]=old[k];
            changed({layout:true}); panel();
          };
        } catch(err) { say(err.message,true); }
      };
      list.append(b);
    }
    if(!list.children.length) list.textContent='No other matching sections yet.';
    replaceBox.showModal();
  }
  function wireReplace(el,l) {
    if(!canSplit(l) && l?.slot==null) return;
    let hold;
    const cancel=()=>clearTimeout(hold);
    el.addEventListener('contextmenu',e=>{ e.preventDefault(); cancel(); replaceMenu(l); });
    el.addEventListener('pointerdown',e=>{
      if(e.button!==0 || (drawing() && el.matches('canvas'))) return;
      cancel();
      const move=v=>{if(Math.hypot(v.clientX-e.clientX,v.clientY-e.clientY)>4) cancel();};
      const end=()=>{
        cancel();
        window.removeEventListener('pointermove',move);
        window.removeEventListener('pointerup',end);
        window.removeEventListener('pointercancel',end);
      };
      window.addEventListener('pointermove',move);
      window.addEventListener('pointerup',end);
      window.addEventListener('pointercancel',end);
      hold=setTimeout(()=>{end(); if(el.isConnected) replaceMenu(l);},500);
    });
  }

  try { MAN = await (await fetch(BASE + 'ads/manifest.json?v=' + MANIFEST_V, { cache: 'no-cache' })).json(); } catch (e) { say("Couldn't load the ads' music list: " + e.message, true); }
  if (!MAN.ads.length) { say('No ads loaded. Reload to retry.',true); return; }
  await storedPack;
  makeOptions();
  for (const old of await idb.all().catch(() => [])) if (old.example && EXAMPLES_GONE.test(old.id)) await idb.del(old.id).catch(() => {});   // the 15-second tests are gone
  curAd = (() => { try { return +localStorage.getItem(AD_KEY) || 4; } catch { return 4; } })();
  if (!adOf(curAd)) curAd = (MAN.ads[MAN.ads.length - 1] || { n: 4 }).n;
  const last = (() => { try { return localStorage.getItem('pwMusicSession'); } catch { return null; } })();
  const saved=await idb.all().catch(()=>[]);
  for (const {n} of MAN.ads) {
    let id;
    try { id=localStorage.getItem(sessionKey(n)); } catch {}
    const available=value=>optionsFor(n).some(o=>o.id===value) ||
      saved.some(s=>s.id===value && s.ad===n && !s.example);
    if (available(id) || OPTIONS.some(o=>o.id===id && o.ad===n)) preferred.set(n,id);
    else if (n===curAd && available(last)) preferred.set(n,last);
  }
  const ross=personal(saved).filter(isRossOne);
  await shareRoss(ross.find(s=>s.ending) || ross[0],saved);
  const mineFirst=curAd;
  await catchUp(await idb.all().catch(()=>saved));
  await openSession(defaultTrack(mineFirst));
}
