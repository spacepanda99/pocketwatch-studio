// Legacy plumber mix. Landscape verticals use tools/red-door-vertical-music.py.
//   node tools/harp-phone.cjs <out-dir> <plumber kit music.wav>
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ff = process.env.LOCALAPPDATA + '/Microsoft/WinGet/Links/ffmpeg.exe';
const SR = 48000, [outDir, kitMusic] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });

// stereo floats, -1..1
const load = f => {
  const b = execFileSync(ff, ['-v', 'error', '-i', f, '-ac', '2', '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 1e8 });
  return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
};
const save = (pcm, file) => execFileSync(ff, ['-v', 'error', '-y', '-f', 'f32le', '-ar', String(SR), '-ac', '2', '-i', '-',
  '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', file], { input: Buffer.from(pcm.buffer), maxBuffer: 1e8 });

// the key of the music (Krumhansl profiles), so the harp plays notes that belong to it
function keyOf(m) {
  const chroma = new Array(12).fill(0), N = 16384, step = 4;
  for (let s = 0; s + N * step <= m.length / 2; s += N * step)
    for (let midi = 43; midi <= 79; midi++) {
      const w = 2 * Math.PI * 440 * 2 ** ((midi - 69) / 12) / (SR / step), c = 2 * Math.cos(w);
      let a = 0, b = 0;
      for (let i = 0; i < N; i++) { const x = m[2 * (s + i * step)] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / N)); [a, b] = [x + c * a - b, a]; }
      chroma[midi % 12] += Math.sqrt(Math.max(0, a * a + b * b - c * a * b));
    }
  const profiles = { major: [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88], minor: [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17] };
  const mean = a => a.reduce((x, y) => x + y) / a.length, cm = mean(chroma);
  let best;
  for (const [mode, p] of Object.entries(profiles)) for (let t = 0; t < 12; t++) {
    const pm = mean(p);
    let xy = 0, yy = 0;
    for (let i = 0; i < 12; i++) { const a = chroma[(t + i) % 12] - cm, b = p[i] - pm; xy += a * b; yy += b * b; }
    const score = xy / Math.sqrt(yy);
    if (!best || score > best.score) best = { score, t, mode };
  }
  return best;
}

// ten notes climbing the pentatonic of that key and landing on the home note
function run({ t, mode }) {
  const steps = mode === 'major' ? [0, 2, 4, 7, 9, 12, 14, 16, 19, 24] : [0, 3, 5, 7, 10, 12, 15, 17, 19, 24];
  const home = 67 + ((t - 67 % 12 + 12) % 12);   // between G4 and F#5
  return steps.map(s => home + s);
}

// one plucked harp string
function pluck(midi) {
  const f = 440 * 2 ** ((midi - 69) / 12), len = Math.round(SR * 1.6), out = new Float32Array(len);
  const T = 0.55 * Math.sqrt(700 / f);
  for (let k = 1; k <= 8; k++) {
    const fk = k * f * Math.sqrt(1 + 0.00008 * k * k);
    if (fk > 14000) break;
    const amp = (k % 2 ? 1 : 0.7) / k ** 1.5, tau = T / (1 + 0.7 * (k - 1));
    for (let i = 0; i < len; i++) out[i] += amp * Math.sin(2 * Math.PI * fk * i / SR) * Math.exp(-i / SR / tau);
  }
  let seed = 7, low = 0;
  for (let i = 0; i < SR * 0.012; i++) {          // the finger leaving the string
    seed = (seed * 16807) % 2147483647; low += 0.35 * (seed / 1073741823.5 - 1 - low);
    out[i] += 0.5 * low * (1 - i / (SR * 0.012));
  }
  let peak = 0;
  for (let i = 0; i < len; i++) { out[i] *= Math.min(1, i / (SR * 0.003)) * Math.min(1, (len - i) / (SR * 0.1)); peak = Math.max(peak, Math.abs(out[i])); }
  for (let i = 0; i < len; i++) out[i] /= peak;
  return out;
}

function addHarp(mix, times, notes, level) {
  times.forEach((t, j) => {
    const p = pluck(notes[j]), at = Math.round(t * SR), pan = 0.35 + 0.3 * j / 9;   // drifts left to right with the digits
    const l = level * Math.cos(pan * Math.PI / 2) * Math.SQRT2, r = level * Math.sin(pan * Math.PI / 2) * Math.SQRT2;
    for (let i = 0; i < p.length && 2 * (at + i) + 1 < mix.length; i++) { mix[2 * (at + i)] += l * p[i]; mix[2 * (at + i) + 1] += r * p[i]; }
  });
}
const limit = (m, c) => { for (let i = 0; i < m.length; i++) m[i] = c * Math.tanh(m[i] / c); };

// plumber verticals: the kit's own instrumental, at the level the kit mixed it
{
  const times = [23.49, 23.79, 24.09, 24.414, 24.666, 24.852, 25.14, 25.53, 25.74, 25.95];
  const music = load(kitMusic).slice(0, 2 * SR * 30);
  let e = 0; for (const x of music) e += x * x;
  const g = 3500 / 32768 / Math.sqrt(e / music.length);
  const mix = music.map(x => x * g), key = keyOf(music);
  limit(mix, 30000 / 32768);   // no tones on the digits (the user, 2026-12-27)
  save(mix, path.join(outDir, 'plumber-mix.m4a'));
  console.log("plumber: music only", key.t, key.mode);
}
