// Pocket Watch admin: the live office (Factory > Live tab). Redesigned 2026-12-10 from the user's reference:
// a warm isometric pixel-art office in six departments, with the studio sign on the back wall, a live data board
// on the left wall, wooden desks with beige CRTs, and a worker with their own look and habits at every desk.
// Each job is a person at a desk: awake and typing while that job runs, asleep at the desk otherwise.
// Tap a person to see their screen (a CRT pop-up) with everything that job shows.
// Live data comes from the admin-only pwAdmin `factoryLive` action, polled while this tab is open and in front,
// and stopped after 15 minutes without a touch (Firestore reads cost money).
// Pinch or wheel to zoom, drag to pan, double-tap to zoom in.
// This repo is public: the scene only. No tool names, rules or business data live in this file.

import { createLiveOfficeScene, WORKERS_DATA } from './artpack/index.js';
import { gridToScreen, WORLD_SCALE } from './artpack/isoMath.js';
// Isometric: i runs down-right, j runs down-left, z is up (world pixels). One floor tile is 32x16 world pixels;
// the world canvas is small and drawn scaled up with no smoothing, so every pixel stays a crisp block.
const NI = 18, NJ = 15, WALLH = 160, OX = 24 + NJ * 16, OY = WALLH + 20, W = 1160, H = 760;
const P = (i, j, z = 0) => [OX + (i - j) * 16, OY + (i + j) * 8 - z];

// ---------------------------------------------------------------- a 3x5 pixel font
const GLYPHS = {
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100',
  G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111',
  M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100', Q: '010101101110011', R: '110101110101101',
  S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101',
  Y: '101101010010010', Z: '111001010100111', 0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110',
  4: '101101111001001', 5: '111100110001110', 6: '011100110101010', 7: '111001010010010', 8: '010101010101010', 9: '010101011001110',
  '.': '000000000000010', ',': '000000000010100', ':': '000010000010000', ';': '000010000010100', '!': '010010010000010',
  '?': '110001010000010', '/': '001001010100100', '-': '000000111000000', '+': '000010111010000', '=': '000111000111000',
  '%': '101001010100101', $: '011110010011110', "'": '010010000000000', '"': '101101000000000', '(': '001010010010001',
  ')': '100010010010100', '[': '011010010010011', ']': '110010010010110', '#': '101111101111101', '&': '010101010101011',
  '@': '010101111100011', '*': '000101010101000', _: '000000000000111', '<': '001010100010001', '>': '100010001010100',
  '|': '010010010010010', '~': '000011110000000', '^': '010101000000000'
};
const FONT = {};
for (const [k, bits] of Object.entries(GLYPHS)) FONT[k] = [...bits].flatMap((b, i) => (b === '1' ? [[i % 3, (i / 3) | 0]] : []));
const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’‘`´]/g, "'").replace(/[“”]/g, '"')
  .replace(/[–—]/g, '-').replace(/…/g, '...').replace(/×/g, 'X').replace(/\s+/g, ' ').toUpperCase();

let c;   // the context being drawn on
const R = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
function text(s, x, y, col, k = 1) {
  s = norm(s); c.fillStyle = col;
  for (let i = 0; i < s.length; i++) {
    const g = s[i] === ' ' ? null : FONT[s[i]] || FONT['?'];
    if (g) for (const [gx, gy] of g) c.fillRect(x + i * 4 * k + gx * k, y + gy * k, k, k);
  }
}
const tw = (s, k = 1) => norm(s).length * 4 * k - k;
const center = (s, x, w, y, col, k = 1) => text(s, x + Math.floor((w - tw(s, k)) / 2), y, col, k);
function wrap(s, cols) {
  const out = []; let line = '';
  for (let word of norm(s).split(' ')) {
    while (word.length > cols) { if (line) { out.push(line); line = ''; } out.push(word.slice(0, cols)); word = word.slice(cols); }
    if (!word) continue;
    if (!line) line = word; else if (line.length + 1 + word.length <= cols) line += ' ' + word; else { out.push(line); line = word; }
  }
  if (line) out.push(line);
  return out.length ? out : [''];
}
const shadeCache = {};
function shade(hex, f = 0.75) {
  const k = hex + f; if (shadeCache[k]) return shadeCache[k];
  const n = parseInt(hex.slice(1), 16), ch = (v) => Math.max(0, Math.min(255, Math.round(v * f)));
  return (shadeCache[k] = '#' + [n >> 16, (n >> 8) & 255, n & 255].map((v) => ch(v).toString(16).padStart(2, '0')).join(''));
}

// screen colours
const G = '#5dff9e', g = '#3fb07c', D = '#4f6e60', A = '#ffb347', RED = '#ff5a6e', WH = '#e8f4ee';

// ---------------------------------------------------------------- the office
// Departments: each has its own carpet and a sign on a post. i runs down-right, j runs down-left.
const ZONES = [
  { name: 'INTAKE', i: [0.6, 6.0], j: [0.9, 6.1], rug: '#3a6878', edge: '#25444f', sign: [5.7, 5.95] },
  { name: 'RECORDS + STOCK', i: [6.6, 12.0], j: [0.9, 6.1], rug: '#6e5a3a', edge: '#4a3b26', sign: [11.7, 5.95] },
  { name: 'MANAGEMENT', i: [12.6, 17.6], j: [0.9, 6.6], rug: '#6a2a36', edge: '#481c25', sign: [17.3, 6.4] },
  { name: 'WRITERS ROOM', i: [0.6, 6.0], j: [7.0, 12.2], rug: '#6a3a5c', edge: '#4a2840', sign: [5.7, 12.0] },
  { name: 'STUDIO + SHIPPING', i: [6.6, 12.0], j: [7.0, 12.2], rug: '#3a4a7a', edge: '#283456', sign: [11.7, 12.0] },
  { name: 'BREAK ROOM', i: [12.6, 17.6], j: [7.4, 14.4], rug: null, sign: [17.3, 14.3] }
];

// what each worker looks like, and their habits: hs is the hair style, item sits on their desk,
// quirk is what they do while working, sleep is how they nap
const LOOK = {
  opus: { shirt: '#d97757', skin: '#f1c39b', hair: '#3b2418', hs: 'side', glasses: 1, item: 'trophy', quirk: 'think', spark: 1 },
  manager: { shirt: '#e9b48a', skin: '#f6d2b0', hair: '#7a4a2a', hs: 'bun', glasses: 1, item: 'clip', quirk: 'think' },
  website: { shirt: '#3b7dd8', skin: '#c68a5a', hair: '#2b1a10', hs: 'curly', item: 'mug', quirk: 'type' },
  logo: { shirt: '#d84a3b', skin: '#f1c39b', hair: '#e0c060', hs: 'bob', item: 'glass', quirk: 'type' },
  name: { shirt: '#8a4bd8', skin: '#8d5a3a', hair: '#111111', hs: 'spiky', item: 'books', quirk: 'talk' },
  summary: { shirt: '#2e9e6a', skin: '#f1c39b', hair: '#6b3d1f', hs: 'long', glasses: 1, item: 'papers', quirk: 'type' },
  contact: { shirt: '#d8a03b', skin: '#c68a5a', hair: '#222222', hs: 'short', headset: 1, item: 'notes', quirk: 'phone' },
  laptop: { shirt: '#5a6b7d', skin: '#f1c39b', hair: '#b84a2a', hs: 'short', cap: '#2e5e3e', beard: 1, item: 'laptop', quirk: 'type' },
  pool: { shirt: '#7a4a7a', skin: '#f6d2b0', hair: '#c8c8c8', hs: 'bun', glasses: 1, item: 'plant', quirk: 'sip' },
  archive: { shirt: '#6a6a40', skin: '#f1c39b', hair: '#6b3d1f', hs: 'short', beard: 1, item: 'boxes', quirk: 'type', sleep: 'lean' },
  stock: { shirt: '#b8603a', skin: '#f6d2b0', hair: '#e0c060', hs: 'pony', cap: '#3b5a8a', item: 'clip', quirk: 'type' },
  ready: { shirt: '#7d5a3b', skin: '#8d5a3a', hair: '#444444', hs: 'short', cap: '#c0392b', stache: 1, item: 'stamp', quirk: 'type' },
  pipeline: { shirt: '#3bb0d8', skin: '#f1c39b', hair: '#e0e0e0', hs: 'bald', stache: 1, item: 'mug', quirk: 'sip', sleep: 'lean' },
  disk: { shirt: '#4a7a8a', skin: '#c68a5a', hair: '#2b1a10', hs: 'pony', glasses: 1, item: 'fan', quirk: 'type' },
  copy: { shirt: '#d85a8a', skin: '#f6d2b0', hair: '#3b2418', hs: 'bob', bow: '#ffd23b', item: 'cups', quirk: 'write' },
  fact: { shirt: '#4a4a8a', skin: '#c68a5a', hair: '#8a8a8a', hs: 'short', glasses: 1, beard: 1, item: 'books', quirk: 'think' },
  voice: { shirt: '#2a2a2a', skin: '#8d5a3a', hair: '#2a1810', hs: 'curly', phones: 1, item: 'mic', quirk: 'talk' },
  sound: { shirt: '#2a6b5a', skin: '#f1c39b', hair: '#c06030', hs: 'spiky', phones: 1, item: 'duck', quirk: 'bob', sleep: 'lean' },
  graphics: { shirt: '#e0c03b', skin: '#f1c39b', hair: '#e06a9a', hs: 'bob', beret: '#c0392b', item: 'palette', quirk: 'type' },
  editor: { shirt: '#333333', skin: '#c68a5a', hair: '#111111', hs: 'long', glasses: 1, item: 'reel', quirk: 'type' },
  account: { shirt: '#e8e8e8', skin: '#f1c39b', hair: '#555555', hs: 'side', glasses: 1, tie: '#2a4a8a', item: 'calc', quirk: 'type' },
  ship: { shirt: '#7d5a3b', skin: '#8d5a3a', hair: '#222222', hs: 'short', cap: '#d8a03b', item: 'parcel', quirk: 'type', sleep: 'lean' },
  foreman: { shirt: '#d8803b', skin: '#c68a5a', hair: '#333333', hs: 'short', hat: '#ffd400', stache: 1, vest: 1, item: 'clip', quirk: 'think' }
};
const TITLES = {
  opus: 'THE LEAD - OPUS', manager: 'MANAGER - CLAUDE HAIKU', pool: 'LIBRARIAN', archive: 'ARCHIVIST', disk: 'DISK WATCHER',
  website: 'SCOUT', logo: 'LOGO INSPECTOR', name: 'NAME COACH', summary: 'RESEARCHER', contact: 'CONTACT FINDER', laptop: 'FIELD TEAM',
  stock: 'STOCK KEEPER', ready: 'STOCK CLERK', pipeline: 'DISPATCHER', copy: 'COPYWRITER', fact: 'FACT-CHECKER', voice: 'NARRATOR',
  sound: 'SOUND ENGINEER', graphics: 'GRAPHICS ARTIST', editor: 'EDITOR', account: 'ACCOUNTANT', foreman: 'FOREMAN', ship: 'SHIPPER'
};
// the little white tag over someone who is working
const TAG = {
  opus: 'Overseeing the run', manager: 'Checking the work', foreman: 'Running the queue', account: 'Updating the ledger', ship: 'Publishing the ad',
  website: 'Reading websites', logo: 'Checking logos', name: 'Checking names', summary: 'Summarising sites', contact: 'Finding contacts',
  laptop: 'Merging field batches', pool: 'Rebuilding the pool', archive: 'Archiving logos', stock: 'Counting stock', ready: 'Stocking plumbers',
  pipeline: 'Dispatching', disk: 'Watching disk space', copy: 'Writing the script', fact: 'Fact-checking', voice: 'Recording the voice',
  sound: 'Syncing the audio', graphics: 'Building graphics', editor: 'Editing the timeline'
};
// who sits where: pods of desks back to back (the back row faces you, the front row has their backs to you)
const PODS = [
  [0.9, 1.5, ['website', 'logo', 'name', 'summary', 'contact', 'laptop']],
  [6.75, 1.5, ['pool', 'stock', 'disk', 'archive', 'ready', 'pipeline']],
  [13.2, 1.5, ['manager', 'foreman']],
  [1.4, 7.6, ['copy', 'fact', 'voice', 'sound']],
  [7.4, 7.6, ['graphics', 'editor', 'account', 'ship']]
];
const DW = 1.6;   // one desk's width, in tiles
const ST = [];
for (const [pi, pj, ids] of PODS) {
  const half = ids.length <= 2 ? ids.length : ids.length / 2;
  ids.forEach((id, k) => {
    const i0 = pi + (k < half ? k : k - half) * DW;
    ST.push(k < half
      ? { id, face: 'front', pi: i0 + 0.14, pj: pj + 0.5, desk: [i0 + 0.04, pj + 0.78, DW - 0.08, 0.62], mon: [i0 + 0.8, pj + 0.82, 0.52, 0.3], lamp: [i0 + DW - 0.11, pj + 0.86], item: [i0 + 0.18, pj + 1.26], kb: [i0 + 0.1, pj + 0.8] }
      : { id, face: 'back', pi: i0 + 0.4, pj: pj + 2.4, desk: [i0 + 0.04, pj + 1.42, DW - 0.08, 0.62], mon: [i0 + 0.32, pj + 1.46, 0.6, 0.36], lamp: [i0 + DW - 0.13, pj + 1.52], item: [i0 + DW - 0.3, pj + 1.95], kb: [i0 + 0.25, pj + 1.86] });
  });
}
ST.push({ id: 'opus', face: 'front', pi: 14.2, pj: 4.3, desk: [13.6, 4.58, 2.6, 0.72], mon: [14.85, 4.62, 0.52, 0.3], lamp: [15.55, 4.66], item: [13.78, 5.06], kb: [13.95, 4.6] });
for (const s of ST) {
  s.title = TITLES[s.id]; s.look = LOOK[s.id];
  [s.x, s.y] = P(s.pi, s.pj).map(Math.round);
  s.key = s.face === 'front' ? s.desk[0] + s.desk[2] / 2 + s.desk[1] + s.desk[3] : s.pi + s.pj;   // draw order, back to front
}
ST.sort((a, b) => a.key - b.key);
const BY = Object.fromEntries(ST.map((s) => [s.id, s]));
// the new art pack seats people itself: take each person's spot from it
const WD = Object.fromEntries(WORKERS_DATA.map((w) => [w.id, w]));
for (const s of ST) { const w = WD[s.id]; if (w) { const p = gridToScreen(w.deskI + w.deskW / 2, w.deskJ + w.deskD / 2, 0); s.x = p.x / WORLD_SCALE; s.y = p.y / WORLD_SCALE + 16; } }


const DESC = {
  opus: 'Claude Opus. Designs the factory and makes the judgment calls. Not part of each run: this screen is the overview.',
  manager: 'Claude Haiku. Reads every script before the voice is paid for, and looks at every finished ad.',
  website: 'Reads each new business\'s website.',
  logo: 'Checks each logo will look right on a white van.',
  name: 'Makes sure the narrator can say the business name.',
  summary: 'Summarises each website: the true facts an ad can use.',
  contact: 'Finds an email or contact form for each business.',
  laptop: 'Other computers that read websites in batches; their results are merged here.',
  stock: 'Fully checked plumbers, ready for an ad.',
  ready: 'The last check before a plumber goes into stock.',
  pipeline: 'Moves ready plumbers from stock onto the Factory floor.',
  copy: 'Writes the script from the business\'s website and real ads.',
  fact: 'Keeps the script true and times it to the narration window.',
  voice: 'Records the narration, one sentence at a time.',
  sound: 'Times the phone number and website to the voice, and checks it is one narrator.',
  graphics: 'Plans and builds the banners, badges and end card.',
  editor: 'Puts the timeline together.',
  account: 'Keeps the spending ledger against the budget.',
  ship: 'Publishes the ad and its client page.',
  foreman: 'Runs the job queue, one job at a time.',
  pool: 'Rebuilds the prospect pool that the Factory floor draws from.',
  archive: 'Moves old logos off the PC into cloud storage.',
  disk: 'Free space on the factory PC. Reading websites stops when it runs low.'
};
const LEAD_NAMES = { website: 'reading websites', logo: 'checking logos', name: 'checking names', summary: 'summarising websites', ready: 'stocking plumbers', contact: 'finding contacts', laptop: 'merging field batches', archive: 'archiving logos', pipeline: 'dispatching' };

// ---------------------------------------------------------------- reading the job log
// Which workspace a log line belongs to. First match wins.
const ROUTES = [
  ['voice', /^voice \d+\/\d+|voice accepted|re-?lay/i],
  ['manager', /^manager\b|^\s+(note|problem|fix|issue)s?:/i],
  ['account', /cost of this job|spend this run|spend:/i],
  ['ship', /published|client page|composite link|timeline\/\?c=|^lead-\S+\s+https?:/i],
  ['editor', /^timings|^total\b|^\s*(script|voice|music|video|graphics|publish|render|share)\s+[\d.]+ s$/i],
  ['graphics', /graphic|pieces ready|badge|banner|end ?card|sticker|logo|van\b|frame/i],
  ['sound', /phone \d|timbre|narrator|lufs|loudness|music|whisper|vosk|sync|duck|audio|silence/i],
  ['fact', /narration window|did not say|fact|too long|too short|re-?timed|of speaking|words, about|check/i],
  ['copy', /^script|example ads|writer|draft|rewrit|brief/i]
];
const cleanLine = (l) => String(l).replace(/^\[[^\]]*\s\d+s\]\s*/, '');
function routeLog(log) {
  const raw = String(log || '').split('\n').map(cleanLine).filter((l) => l.trim());
  const out = [];
  for (let i = 0; i < raw.length; i++) {
    const l = raw[i], prev = raw[i - 1] || '';
    let st = 'foreman';
    if (/^script \(.*\):\s*$/i.test(prev) && !/^script/i.test(l)) st = 'script';
    else for (const [k, re] of ROUTES) if (re.test(l)) { st = k; break; }
    out.push([st, l.trim()]);
  }
  return out;
}
const sentences = (s) => String(s).split(/(?<=[.!?])\s+/).map((x) => x.trim()).filter(Boolean);

// ---------------------------------------------------------------- state from the server
const n = (v) => (v === undefined || v === null || v === '' ? '-' : Number(v).toLocaleString('en-US'));
let skew = 0;
const now = () => Date.now() + skew;
function clock(ms) {
  if (!ms) return '';
  const d = new Date(ms), today = new Date().toDateString() === d.toDateString();
  return (today ? '' : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' ') + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}
const ago = (ms) => { const s = Math.max(0, (now() - ms) / 1000); return s < 60 ? `${s | 0}s` : s < 3600 ? `${(s / 60) | 0}m ${(s % 60) | 0}s` : `${(s / 3600) | 0}h ${((s % 3600) / 60) | 0}m`; };

function emptyState() {
  const st = {};
  for (const s of ST) st[s.id] = { rows: [{ t: 'CONNECTING...', c: D }], full: [], on: false, sleepy: false };
  return { ok: false, up: false, paused: false, st, headline: 'CONNECTING...', script: [], voice: { k: 0, n: 0, on: false }, stamp: null, gfx: [], spend: null,
    stock: 0, stockMax: 1, freeMB: null, carry: 'ship', pkg: false, job: null, recentDone: 0, ticker: 'CONNECTING...', live: false };
}

// ---------------------------------------------------------------- the scene
export function mountFactory(host, { api, isOn = () => true }) {
  host.className = 'fl';
  host.innerHTML = `<canvas aria-label="The factory, live"></canvas>
    <div class="fl-pill"><i></i><span>Connecting…</span></div>
    <div class="fl-zoom"><button type="button" data-z="in" aria-label="Zoom in">+</button><button type="button" data-z="out" aria-label="Zoom out">−</button><button type="button" data-z="fit" aria-label="Fit">⤢</button></div>
    <p class="fl-hint">Pinch to zoom · drag to look around · tap someone to see their screen</p>
    <div class="fl-sheet" hidden><div class="fl-crt"><button type="button" class="fl-x" aria-label="Close">✕</button><div class="fl-glass"><div class="fl-in"></div></div><i class="fl-led"></i></div></div>`;
  const canvas = host.querySelector('canvas'), ctx = canvas.getContext('2d');
  const pill = host.querySelector('.fl-pill span'), dot = host.querySelector('.fl-pill i'), sheet = host.querySelector('.fl-sheet');
  // The art pack draws at WORLD_SCALE x, so the world canvas and the hidden scene canvas are kept at that size too;
  // anything smaller would shrink the art back down and throw the extra detail away.
  const world = document.createElement('canvas'); world.width = W * WORLD_SCALE; world.height = H * WORLD_SCALE;
  const wctx = world.getContext('2d');
  const scDpr = Math.max(1, Math.round(window.devicePixelRatio || 1));
  const sc = document.createElement('canvas'); sc.style.cssText = 'position:fixed;left:-9999px;top:0;width:' + (W * WORLD_SCALE / scDpr) + 'px;height:' + (H * WORLD_SCALE / scDpr) + 'px;pointer-events:none';
  document.body.appendChild(sc);
  const scene = createLiveOfficeScene(sc, { weather: 'sunny', staffMode: 'working', pixelScale: WORLD_SCALE / scDpr });   // fills the hidden canvas at any screen density
  // Busy staff who carry things around the building walk the halls while awake; everyone else types at a desk.
  const ON_FOOT = { summary: 'carrying', copy: 'carrying', foreman: 'carrying', stock: 'walking', pool: 'walking' };
  let lastMq = '';
  const lastSt = {}; let lastWx = '';
  const bg = document.createElement('canvas'); bg.width = W; bg.height = H;
  const bgctx = bg.getContext('2d');

  let seen = false, S = emptyState(), prev = null, pops = [], okAt = 0, err = '', lastTouch = Date.now(), polls = 0, pollTimer = 0, alive = true, slept = false;
  const truck = { x: 0, phase: 'park', t0: 0 };
  let openId = null;

  // ------------------------------------------------ data
  function update(d) {
    skew = d.now - Date.now();
    const w = d.worker || {}, L = d.leads || {}, t = now();
    const up = !!(w.at && t - w.at < 5 * 60000);
    const N = emptyState(); N.ok = true; N.up = up; N.paused = !!w.paused;
    const st = N.st, set = (id, rows, extra = {}) => Object.assign(st[id], { rows, full: rows.map((r) => r.t) }, extra);
    const job = d.running, recent = d.recent || [];
    const adJob = job && job.type !== 'pool' ? job : recent.find((j) => j.type === 'produce' || j.type === 'draft');
    const live = !!(job && job.type !== 'pool' && up);
    N.job = job; N.live = live;

    // lead pipeline (hourly, its own schedule)
    const leadsFresh = L.at && t - L.at < 50 * 60000, running = leadsFresh && up ? L.running : null;
    for (const k of Object.keys(LEAD_NAMES)) {
      const s = (L.stages || {})[k], cap = (L.caps || {})[k], today = (L.today || {})[k], on = running === k;
      const rows = [{ t: on ? '> WORKING...' : 'IDLE', c: on ? A : D }, { t: s ? s.text : 'NOT RUN YET', c: on ? G : g }, { t: s ? 'AT ' + clock(s.at) : '', c: D }];
      if (cap) rows.push({ t: `TODAY ${n(today || 0)} / ${n(cap.day)}`, c: g });
      set(k, rows, { on, sleepy: !on && (!s || t - s.at > 3 * 3600000), prog: cap && cap.day ? Math.min(1, (today || 0) / cap.day) : null, full: [s ? s.text : 'Not run yet', s ? 'At ' + clock(s.at) : '', cap ? `Today ${n(today || 0)} of ${n(cap.day)} (each run up to ${n(cap.run)})` : ''].filter(Boolean) });
      if (prev && s && prev.leadAt[k] && prev.leadAt[k] !== s.at) { const m = String(s.text).match(/\d[\d,]*/); pop(k, m ? '+' + m[0] : 'DONE'); }
    }
    N.leadAt = Object.fromEntries(Object.entries(L.stages || {}).map(([k, v]) => [k, v.at]));
    N.stock = L.readyStock || 0; N.stockMax = L.stockMax || 1; N.freeMB = L.freeMB ?? null;
    set('stock', [{ t: `READY: ${n(N.stock)}`, c: G }, { t: `ROOM FOR ${n(N.stockMax)}`, c: g }, { t: `${Math.round((N.stock / N.stockMax) * 100)}% FULL`, c: D }]);
    const gb = N.freeMB == null ? null : N.freeMB / 1024;
    set('disk', [{ t: gb == null ? 'NO READING' : `FREE: ${gb.toFixed(1)} GB`, c: G }, gb != null && N.freeMB < 1500 ? { t: 'LOW: SITE READING WAITS', c: RED } : { t: 'PLENTY OF ROOM', c: g }, { t: L.at ? 'CHECKED ' + clock(L.at) : '', c: D }]);

    // the ad job: route each log line to the workspace it belongs to
    const routed = adJob ? routeLog(adJob.log) : [];
    const per = {}; let script = [];
    for (const [k, l] of routed) { if (k === 'script') { script = sentences(l); (per.copy ||= []).push(l); } else (per[k] ||= []).push(l); }
    N.script = script;
    let act = null;
    if (live) {
      act = routed.length ? routed[routed.length - 1][0] : 'foreman';
      if (act === 'script') act = 'copy';
      if (job.type === 'render') act = 'editor';
      // after the manager passes the script, the voice records until its first line comes back
      const mi = routed.map(([, l]) => /^manager script: pass/i.test(l)).lastIndexOf(true);
      if (job.type === 'produce' && mi >= 0 && routed.slice(mi + 1).every(([k]) => k === 'manager')) act = 'voice';
    }
    N.act = act;
    const vl = [...(per.voice || [])].reverse().map((l) => l.match(/^voice (\d+)\/(\d+)/i)).find(Boolean);
    const vk = vl ? +vl[1] : 0, vn = vl ? +vl[2] : script.length;
    N.voice = { k: vk, n: vn, on: act === 'voice' };
    const label = adJob ? adJob.label || adJob.type : '';
    N.ticker = act === 'voice' ? `REC ${Math.min(vk + 1, vn || 1)}/${vn || '?'}  "${script[vk] || '...'}"` : live ? `STANDBY - NEXT UP: ${label}` : label ? `OFF AIR - LAST: ${label}` : 'OFF AIR';
    const mv = [...(per.manager || [])].reverse().map((l) => l.match(/^manager (script|frames): (\w+)/i)).find(Boolean);
    const checking = act === 'manager' && /^manager: checking/i.test(routed[routed.length - 1][1]);
    N.stamp = checking ? { what: /finished/i.test(routed[routed.length - 1][1]) ? 'FINAL AD' : 'SCRIPT', v: 'READING' }
      : mv ? { what: mv[1].toLowerCase() === 'frames' ? 'FINAL AD' : 'SCRIPT', v: /pass/i.test(mv[2]) ? 'PASSED' : 'FAILED' } : null;
    const gl = [...(per.graphics || [])].reverse().find((l) => /graphics: /i.test(l));
    N.gfx = gl ? [...gl.matchAll(/([a-z-]+)@/gi)].map((m) => m[1].toLowerCase()) : [];
    const cost = [...(per.account || [])].reverse().map((l) => l.match(/cost of this job: \$([\d.]+)/i)).find(Boolean);
    N.spend = w.spend || null;
    const AD = ['copy', 'fact', 'manager', 'voice', 'sound', 'graphics', 'editor'];
    const idleOld = !live && (!adJob || t - (adJob.finishedAt || 0) > 10 * 60000);
    for (const id of AD) {
      const lines = per[id] || [];
      const head = live ? (act === id ? { t: '> ' + label, c: A } : { t: lines.length ? 'DONE FOR ' + label : 'WAITING', c: D }) : { t: label ? 'LAST: ' + label : 'NO ADS YET', c: D };
      const col = live ? (act === id ? G : g) : D;
      set(id, [head, ...lines.map((l) => ({ t: l, c: /fail|error|stopp/i.test(l) ? RED : col }))], { on: act === id, sleepy: idleOld || !up, full: lines });
    }
    if (st.voice) st.voice.full = script.length ? script.map((s, i) => `${i < vk ? '✓' : i === vk && act === 'voice' ? '●' : '·'} ${s}`) : st.voice.full;
    // the accountant
    const usd = N.spend ? +N.spend.usd : null, capUsd = N.spend ? +N.spend.cap : null;
    set('account', [
      { t: usd == null ? 'NO LEDGER YET' : `BUDGET $${usd.toFixed(2)} / $${capUsd}`, c: G },
      { t: usd == null ? '' : `LEFT $${(capUsd - usd).toFixed(2)}`, c: capUsd - usd < 1 ? RED : g },
      { t: cost ? `THIS AD $${(+cost[1]).toFixed(4)}` : '', c: D },
      ...(per.account || []).slice(-2).map((l) => ({ t: l, c: D }))
    ], { on: act === 'account', sleepy: idleOld || !up });
    // shipping board
    const shipped = recent.filter((j) => (j.type === 'produce' || j.type === 'draft') && j.status !== 'running' && j.status !== 'queued');
    set('ship', [
      live ? { t: 'NOW: ' + label, c: A } : { t: 'DEPARTURES', c: WH },
      ...shipped.slice(0, 4).map((j) => ({ t: (j.status === 'done' ? 'OK ' : j.status === 'failed' ? 'XX ' : '-- ') + (j.label || j.type) + ' ' + clock(j.finishedAt), c: j.status === 'done' ? G : j.status === 'failed' ? RED : D })),
      ...(per.ship || []).slice(-1).map((l) => ({ t: l, c: g }))
    ], { on: act === 'ship', sleepy: idleOld || !up, full: [...shipped.map((j) => `${j.status === 'done' ? '✓' : '✕'} ${j.label || j.type} · ${clock(j.finishedAt)}${j.error ? ' · ' + j.error : ''}`), ...(per.ship || [])] });
    N.recentDone = shipped.filter((j) => j.status === 'done').length;
    if (prev && prev.doneIds) for (const j of shipped) if (j.status === 'done' && j.type === 'produce' && !prev.doneIds.includes(j.id)) { truck.phase = 'out'; pop('ship', 'SHIPPED!'); }
    N.doneIds = shipped.map((j) => j.id);
    // foreman
    set('foreman', job ? [{ t: 'ON: ' + (job.label || job.type), c: A }, { t: `FOR ${ago(job.startedAt || job.createdAt)}`, c: g }, { t: `QUEUE: ${d.queued}`, c: g }, ...(per.foreman || []).slice(-2).map((l) => ({ t: l, c: D }))]
      : [{ t: up ? 'NO JOB RUNNING' : 'PC OFFLINE', c: up ? g : RED }, { t: `QUEUE: ${d.queued}`, c: g }, recent[0] ? { t: `LAST: ${recent[0].label || recent[0].type} - ${recent[0].status}`, c: D } : { t: '', c: D }],
      { on: !!job && act === 'foreman', sleepy: !up, full: [job ? `On: ${job.label || job.type} for ${ago(job.startedAt || job.createdAt)}` : 'No job running', `Queue: ${d.queued}`, ...recent.map((j) => `${j.status} · ${j.type} · ${j.label || ''} · ${clock(j.createdAt)}`), ...(per.foreman || [])] });
    // librarian: the prospect pool
    const poolJob = job && job.type === 'pool' ? job : recent.find((j) => j.type === 'pool');
    const poolLines = poolJob ? String(poolJob.log || '').split('\n').filter((l) => l.trim()) : [];
    set('pool', [{ t: w.pool ? `POOL: ${n(w.pool.n)}` : 'POOL: -', c: G }, { t: w.pool ? 'BUILT ' + clock(w.pool.at) : '', c: D }, ...poolLines.slice(-3).map((l) => ({ t: l, c: job && job.type === 'pool' ? G : D }))],
      { on: !!(job && job.type === 'pool'), sleepy: !up || !(job && job.type === 'pool'), full: [w.pool ? `Pool of ${n(w.pool.n)} built ${clock(w.pool.at)}` : '', ...poolLines].filter(Boolean) });
    // the lead (Opus): the overview
    const state = !up ? 'PC OFFLINE' : N.paused ? 'PAUSED' : job ? 'WORKING' : 'READY';
    set('opus', [{ t: 'FACTORY: ' + state, c: !up || N.paused ? RED : A }, { t: job ? 'JOB: ' + (job.label || job.type) : 'NO JOB RUNNING', c: G },
      { t: `QUEUE ${d.queued} - STOCK ${n(N.stock)}`, c: g }, { t: running ? 'LEADS: ' + LEAD_NAMES[running] : 'LEADS: RESTING', c: g }, { t: usd == null ? '' : `SPENT $${usd.toFixed(2)} OF $${capUsd}`, c: D }], { on: !!job });
    set('manager', [{ t: act === 'manager' ? '> CHECKING ' + label : live ? 'WATCHING THE FLOOR' : label ? 'LAST: ' + label : 'WATCHING THE FLOOR', c: act === 'manager' ? A : D },
      ...(per.manager || []).map((l) => ({ t: l, c: /fail/i.test(l) ? RED : act === 'manager' ? G : live ? g : D }))], { on: act === 'manager', full: per.manager || [] });

    N.headline = !up ? 'PC OFFLINE' : N.paused ? 'PAUSED' : job ? (job.type === 'pool' ? 'REBUILDING THE POOL' : 'MAKING: ' + (job.label || job.type)) : running ? 'LEADS: ' + LEAD_NAMES[running] : 'READY FOR WORK';
    N.carry = act || running || (job && job.type === 'pool' ? 'pool' : 'ship');
    N.pkg = live;
    N.running = running; N.queued = d.queued || 0;
    prev = N; S = N; okAt = Date.now(); err = '';
    if (openId) showSheet(openId);
  }

  function pop(id, txt) { const s = BY[id]; if (s) pops.push({ x: s.x, y: s.y - 76, txt, t0: performance.now() }); }

  async function poll() {
    clearTimeout(pollTimer);
    if (!alive) return;
    if (host.isConnected) seen = true;
    if ((seen && !host.isConnected) || !isOn()) { stop(); return; }
    const idle = Date.now() - lastTouch > 15 * 60000 || polls > 1500;
    if (document.hidden || idle) { slept = idle; pollTimer = setTimeout(poll, 5000); pillText(); return; }
    slept = false;
    try { polls++; update(await api('factoryLive')); } catch (e) { err = String((e && e.message) || e).replace(/^functions\/[a-z-]+:?\s*/, ''); }
    pillText();
    pollTimer = setTimeout(poll, S.live ? 4000 : S.running ? 8000 : 15000);
  }
  function pillText() {
    dot.className = err ? 'bad' : slept ? 'off' : S.ok ? (S.up ? 'on' : 'bad') : 'off';
    pill.textContent = err ? 'Can\'t reach the factory: ' + err : slept ? 'Paused to save reads · tap to wake' : !S.ok ? 'Connecting…' : `Live · updated ${Math.max(0, ((Date.now() - okAt) / 1000) | 0)}s ago`;
  }
  const pillTimer = setInterval(() => { if (host.isConnected) seen = true; else if (seen) return stop(); pillText(); }, 1000);
  function stop() { alive = false; clearTimeout(pollTimer); clearInterval(pillTimer); ro.disconnect(); try { scene.destroy(); } catch (e) {} sc.remove(); }

  // ------------------------------------------------ the detail sheet
  const escH = (s) => String(s ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  function showSheet(id) {
    const s = BY[id], x = S.st[id];
    if (!s) return;
    openId = id;
    const on = S.ok && awake(s);
    const status = !S.ok ? 'Connecting…' : on ? 'Working now' : !S.up ? 'Asleep · the PC is offline' : 'Asleep';
    const lines = (x.full && x.full.length ? x.full : x.rows.map((r) => r.t)).filter(Boolean);
    sheet.querySelector('.fl-glass').classList.toggle('off', !on);
    sheet.querySelector('.fl-in').innerHTML = `<div class="fl-bar"><b>${escH(s.title)}</b><span class="fl-status ${on ? 'on' : ''}">${escH(status)}</span></div>
      <p class="fl-desc">${escH(DESC[id] || '')}</p>
      ${on ? `<p class="fl-now">&gt; ${escH(TAG[id])}<span class="fl-cur">_</span></p>` : '<p class="fl-now">Zz… screen saver</p>'}
      ${id === 'voice' ? `<p class="fl-desc">${escH(S.ticker)}</p>` : ''}
      ${id === 'manager' && S.stamp ? `<p class="fl-desc">${escH(S.stamp.what)}: ${escH(S.stamp.v)}</p>` : ''}
      <pre>${lines.length ? lines.map(escH).join('\n') : 'Nothing yet.'}</pre>`;
    sheet.hidden = false;
  }
  sheet.addEventListener('click', (e) => { if (e.target === sheet || e.target.closest('.fl-x')) { sheet.hidden = true; openId = null; } });

  // ------------------------------------------------ camera: pan, pinch, wheel
  let cw = 1, ch = 1, dpr = 1, zoom = 1, camX = 0, camY = 0, fitted = false;
  const minZoom = () => Math.min(cw / W, ch / H) * 0.9, maxZoom = 12;
  function clampCam() {
    const vw = cw / zoom, vh = ch / zoom;
    camX = vw >= W ? (W - vw) / 2 : Math.max(0, Math.min(W - vw, camX));
    camY = vh >= H ? (H - vh) / 2 : Math.max(0, Math.min(H - vh, camY));
  }
  function fit() { const base = Math.min(cw / W, ch / H); zoom = ch > cw * 1.2 ? Math.min(ch / H, base * 1.8) : base; camX = (W - cw / zoom) / 2; camY = 0; clampCam(); }
  function zoomAt(z, px, py) {
    z = Math.max(minZoom(), Math.min(maxZoom, z));
    const wx = camX + px / zoom, wy = camY + py / zoom;
    zoom = z; camX = wx - px / zoom; camY = wy - py / zoom; clampCam();
  }
  const ro = new ResizeObserver(() => {
    const top = Math.max(0, (document.querySelector('.navwrap') || host).getBoundingClientRect().bottom);
    host.style.top = top + 'px';
    const r = host.getBoundingClientRect();
    cw = Math.max(1, r.width); ch = Math.max(1, r.height); dpr = Math.min(3, window.devicePixelRatio || 1);
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    if (!fitted && r.width > 1) { fit(); fitted = true; } else clampCam();
  });
  ro.observe(host); ro.observe(document.body);

  const pts = new Map();
  let gest = null, tap = null, lastTap = null, tapTimer = 0;
  const pos = (e) => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  function begin() {
    const p = [...pts.values()];
    if (p.length === 1) gest = { mode: 'pan', x: p[0].x, y: p[0].y, cx: camX, cy: camY };
    else if (p.length >= 2) {
      const mx = (p[0].x + p[1].x) / 2, my = (p[0].y + p[1].y) / 2;
      gest = { mode: 'pinch', d: Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) || 1, z: zoom, wx: camX + mx / zoom, wy: camY + my / zoom };
    } else gest = null;
  }
  function touched() { lastTouch = Date.now(); if (slept) { slept = false; poll(); } }
  canvas.addEventListener('pointerdown', (e) => {
    touched(); canvas.setPointerCapture(e.pointerId);
    const p = pos(e); pts.set(e.pointerId, p);
    tap = pts.size === 1 ? { x: p.x, y: p.y, t: performance.now() } : null;
    begin();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId)) return;
    const p = pos(e); pts.set(e.pointerId, p);
    if (tap && Math.hypot(p.x - tap.x, p.y - tap.y) > 8) tap = null;
    if (!gest) return;
    if (gest.mode === 'pan' && pts.size === 1) { camX = gest.cx - (p.x - gest.x) / zoom; camY = gest.cy - (p.y - gest.y) / zoom; clampCam(); }
    else if (gest.mode === 'pinch' && pts.size >= 2) {
      const q = [...pts.values()], mx = (q[0].x + q[1].x) / 2, my = (q[0].y + q[1].y) / 2;
      zoom = Math.max(minZoom(), Math.min(maxZoom, gest.z * (Math.hypot(q[0].x - q[1].x, q[0].y - q[1].y) / gest.d)));
      camX = gest.wx - mx / zoom; camY = gest.wy - my / zoom; clampCam();
    }
  });
  const end = (e) => {
    if (!pts.has(e.pointerId)) return;
    pts.delete(e.pointerId);
    if (tap && e.type === 'pointerup' && performance.now() - tap.t < 400) {
      const t0 = tap, nowT = performance.now();
      if (lastTap && nowT - lastTap.t < 320 && Math.hypot(t0.x - lastTap.x, t0.y - lastTap.y) < 30) {
        clearTimeout(tapTimer); lastTap = null;
        if (zoom < 5) zoomAt(zoom * 2.2, t0.x, t0.y); else fit();
      } else {
        lastTap = { x: t0.x, y: t0.y, t: nowT };
        tapTimer = setTimeout(() => {
          lastTap = null;
          const wx = camX + t0.x / zoom, wy = camY + t0.y / zoom;
          const h = scene.getWorkerAt(wx * WORLD_SCALE / scDpr, wy * WORLD_SCALE / scDpr), hit = h && BY[h.id];
          if (hit) showSheet(hit.id); else { sheet.hidden = true; openId = null; }
        }, 330);
      }
    }
    tap = null; begin();
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); touched(); const p = pos(e); zoomAt(zoom * Math.exp(-e.deltaY * 0.0015), p.x, p.y); }, { passive: false });
  host.querySelector('.fl-zoom').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; touched();
    if (b.dataset.z === 'fit') fit(); else zoomAt(zoom * (b.dataset.z === 'in' ? 1.6 : 1 / 1.6), cw / 2, ch / 2);
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && alive) poll(); });

  // ------------------------------------------------ pixel helpers (crisp: rows of pixels, no anti-aliased paths)
  const rnd = Math.round;
  // a convex polygon of world points, filled one pixel row at a time
  function poly(pts, col) {
    c.fillStyle = col;
    let y0 = Infinity, y1 = -Infinity;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    for (let y = Math.floor(y0); y < Math.ceil(y1); y++) {
      const yc = y + 0.5; let xl = Infinity, xr = -Infinity;
      for (let k = 0; k < pts.length; k++) {
        const [ax, ay] = pts[k], [bx, by] = pts[(k + 1) % pts.length];
        if ((ay <= yc && by > yc) || (by <= yc && ay > yc)) { const x = ax + ((yc - ay) / (by - ay)) * (bx - ax); if (x < xl) xl = x; if (x > xr) xr = x; }
      }
      if (xr > xl) c.fillRect(rnd(xl), y, Math.max(1, rnd(xr) - rnd(xl)), 1);
    }
  }
  // a box: back corner (i, j, z), size di x dj tiles, h pixels tall; the two faces that look at the viewer and the top
  function box(i, j, z, di, dj, h, top, lf, rf) {
    const A = P(i, j + dj, z), B = P(i + di, j + dj, z), Dd = P(i + di, j, z);
    const A2 = P(i, j + dj, z + h), B2 = P(i + di, j + dj, z + h), D2 = P(i + di, j, z + h), T2 = P(i, j, z + h);
    if (h > 0) { poly([A2, B2, B, A], lf); poly([B2, D2, Dd, B], rf); }
    poly([T2, D2, B2, A2], top);
  }
  // patches on the left wall (the plane i = d) and the right wall (j = d)
  const wallL = (j0, j1, z0, z1, col, d = 0) => poly([P(d, j0, z1), P(d, j1, z1), P(d, j1, z0), P(d, j0, z0)], col);
  const wallR = (i0, i1, z0, z1, col, d = 0) => poly([P(i0, d, z1), P(i1, d, z1), P(i1, d, z0), P(i0, d, z0)], col);
  function disc(x, y, r, col) { c.fillStyle = col; for (let dy = -r; dy <= r; dy++) { const w = rnd(Math.sqrt(r * r - dy * dy)); c.fillRect(rnd(x) - w, rnd(y) + dy, w * 2 + 1, 1); } }
  const hsh = (k) => { const x = Math.sin(k * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
  function hull(pts) {
    pts = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const p of pts) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (const p of [...pts].reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }


  // ------------------------------------------------ light by time of day
  const LIGHT = {
    day: { win: '#ffe3a0', slat: '#eec27a', beam: 'rgba(255,226,160,0.12)', dim: 0 },
    dusk: { win: '#ffb070', slat: '#e48d58', beam: 'rgba(255,170,110,0.12)', dim: 0.12 },
    night: { win: '#34427e', slat: '#28336a', beam: 'rgba(140,160,255,0.05)', dim: 0.3 }
  };
  function timeOfDay() { const h = new Date().getHours() + new Date().getMinutes() / 60; return h < 6 || h >= 20 ? 'night' : h < 8 || h >= 17 ? 'dusk' : 'day'; }
  const WINL = [[1.4, 3.0], [11.2, 12.8]], WINR = [[3.3, 5.0]], WZ = [56, 128];
  // sunbeams: each window's light falls across the floor (left windows throw it right, right windows throw it down-left)
  const LK = 1 / 30;
  const BEAMS = [
    ...WINL.map(([j0, j1]) => hull([[j0, WZ[0]], [j0, WZ[1]], [j1, WZ[0]], [j1, WZ[1]]].flatMap(([j, z]) => [P(0, j, z), P(z * LK, j + z * LK * 0.3, 0)]))),
    ...WINR.map(([i0, i1]) => hull([[i0, WZ[0]], [i0, WZ[1]], [i1, WZ[0]], [i1, WZ[1]]].flatMap(([i, z]) => [P(i, 0, z), P(i + z * LK * 0.3, z * LK, 0)])))
  ];

  // ------------------------------------------------ drawing kit
  const OL = '#1b1426';   // the outline every figure and object gets
  // rectangles drawn as one figure: a dark outline round the whole silhouette, then the fills (p[5] set: no outline)
  function figure(list) {
    for (const p of list) if (!p[5]) R(p[0] - 1, p[1] - 1, p[2] + 2, p[3] + 2, OL);
    for (const p of list) R(p[0], p[1], p[2], p[3], p[4]);
  }
  function odisc(x, y, r, col) { disc(x, y, r + 1, OL); disc(x, y, r, col); }
  // static things are drawn once into their own little canvas and stamped each frame
  const SPR = {};
  function sprite(key, [x0, y0, w, h], fn) {
    let s = SPR[key];
    if (!s) {
      s = SPR[key] = document.createElement('canvas'); s.width = w; s.height = h;
      const cx = s.getContext('2d'); cx.translate(-x0, -y0);
      const keep = c; c = cx; fn(); c = keep;
    }
    c.drawImage(s, x0, y0);
  }
  // the screen box round a block of floor (i0..i1, j0..j1) up to zTop
  function bbox(i0, j0, i1, j1, zTop, pad = 10) {
    const x0 = Math.floor(P(i0, j1)[0]) - pad, x1 = Math.ceil(P(i1, j0)[0]) + pad;
    const y0 = Math.floor(P(i0, j0, zTop)[1]) - pad, y1 = Math.ceil(P(i1, j1, 0)[1]) + pad;
    return [x0, y0, x1 - x0, y1 - y0];
  }

  // ------------------------------------------------ the room (redrawn every minute: the light and the wall clock)
  let bgAt = 0, tod = 'day';
  const BOOK = ['#b8402e', '#2f6a8a', '#d8a03b', '#3f7a45', '#7a3f8a', '#e6d6b0', '#a05030', '#2a4a6a', '#c8705a'];
  function shelf(side, a0, a1, h = 104) {
    const d = 0.45, L = side === 'L';
    if (L) box(0, a0, 0, d, a1 - a0, h, '#8a5530', '#4e2d17', '#6b3f20'); else box(a0, 0, 0, a1 - a0, d, h, '#8a5530', '#6b3f20', '#4e2d17');
    const face = (b0, b1, z0, z1, col) => (L ? wallL(b0, b1, z0, z1, col, d) : wallR(b0, b1, z0, z1, col, d));
    const at = (a, z) => (L ? P(d, a, z) : P(a, d, z));
    face(a0 + 0.06, a1 - 0.06, 5, h - 5, '#3a2112');   // the dark inside
    for (let z = 7; z + 22 <= h; z += 25) {
      let a = a0 + 0.1, k = Math.floor(a0 * 41 + z * 3 + (L ? 0 : 500));
      while (a < a1 - 0.1) {
        if (hsh(k) > 0.85) { a += 5 / 32; k++; continue; }   // a gap on the shelf
        const bw = 3 + ((hsh(k + 1) * 3) | 0), bh = 14 + ((hsh(k + 2) * 7) | 0), col = BOOK[(hsh(k + 3) * BOOK.length) | 0];
        for (let s = 0; s < bw && a < a1 - 0.1; s++, a += 1 / 32) {
          const [x, y] = at(a, z);
          R(rnd(x), rnd(y) - bh, 1, bh, s === 0 ? OL : s === 1 ? shade(col, 1.18) : s === bw - 1 ? shade(col, 0.75) : col);
          if (s > 0 && s < bw - 1) R(rnd(x), rnd(y) - bh + 3, 1, 2, shade(col, 1.35));   // the label band
        }
        k++;
      }
      face(a0 + 0.06, a1 - 0.06, z - 3, z, '#8a5a30');   // the plank
    }
  }
  function cabinets(i0, n, w) {   // low filing cabinets against the right wall
    for (let k = 0; k < n; k++) {
      const i = i0 + k * w;
      box(i, 0, 0, w - 0.04, 0.5, 38, '#9aa4ae', '#7d8790', '#626b74');
      for (let r = 0; r < 3; r++) {
        const z1 = 35 - r * 11.5, z0 = z1 - 9.5;
        poly([P(i + 0.06, 0.5, z1), P(i + w - 0.1, 0.5, z1), P(i + w - 0.1, 0.5, z0), P(i + 0.06, 0.5, z0)], '#8a949e');
        const [hx, hy] = P(i + w / 2 - 0.02, 0.5, z1 - 3); R(rnd(hx) - 3, rnd(hy), 7, 2, '#3a4048'); R(rnd(hx) - 2, rnd(hy) - 4, 5, 3, '#f4efe0');
      }
    }
  }
  // the studio's sign: drawn flat once, then laid on the back wall in perspective
  const SIGN_W = 176, SIGN_H = 66;
  function makeSign() {
    const cv = document.createElement('canvas'); cv.width = SIGN_W; cv.height = SIGN_H;
    const keep = c; c = cv.getContext('2d');
    R(0, 0, SIGN_W, SIGN_H, '#5a3a22'); R(2, 2, SIGN_W - 4, SIGN_H - 4, '#8a5a32'); R(4, 4, SIGN_W - 8, SIGN_H - 8, '#241a34'); R(4, 4, SIGN_W - 8, 1, '#3a2c50');
    // the logo: a red stopwatch with a play button
    const lx = 32, ly = 37;
    disc(lx, ly - 24, 5, '#b5161b'); disc(lx, ly - 24, 2, '#241a34');   // the ring
    R(lx - 4, ly - 21, 9, 4, '#b5161b'); R(lx - 3, ly - 21, 2, 4, '#d8383c');   // the crown
    R(lx - 17, ly - 18, 6, 4, '#b5161b'); R(lx - 15, ly - 15, 5, 3, '#b5161b');   // the side button
    disc(lx + 1, ly, 19, '#0d0a12'); disc(lx - 1, ly, 19, '#b5161b');
    disc(lx - 1, ly, 13, '#7d0d11'); disc(lx - 1, ly, 12, '#d32a2f'); disc(lx - 4, ly - 4, 4, '#e04a4e');
    for (let r = -7; r <= 7; r++) R(lx - 5, ly + r, Math.round((7 - Math.abs(r)) * 1.6) + 1, 1, '#ffffff');
    text('POCKET WATCH', 64, 15, '#f4e6c8', 2);
    R(64, 29, 94, 1, '#8a5a32');
    text('STUDIO', 76, 34, '#f0c040', 3);
    c = keep; return cv;
  }
  const SIGN = makeSign(), SIGN_I = 5.7, SIGN_Z = 146;
  // the live data screen on the left wall (the text is drawn sharp on top each frame)
  const SCR = { j0: 3.6, j1: 10.8, z0: 50, z1: 150 };
  function floorTiles() {
    for (let i = 0; i < NI; i++) for (let j = 0; j < NJ; j++) {
      for (let h = 0; h < 2; h++) {   // two boards per tile, running along j
        const v = hsh(i * 31 + j * 7 + h * 3), col = v < 0.33 ? '#b8743b' : v < 0.66 ? '#c27e42' : '#ad6c36';
        poly([P(i + h / 2, j), P(i + h / 2 + 0.5, j), P(i + h / 2 + 0.5, j + 1), P(i + h / 2, j + 1)], col);
        poly([P(i + h / 2, j), P(i + h / 2 + 0.03, j), P(i + h / 2 + 0.03, j + 1), P(i + h / 2, j + 1)], '#8e5228');
      }
      if ((i + j * 3) % 4 === 0) poly([P(i, j + 0.5), P(i + 0.5, j + 0.5), P(i + 0.5, j + 0.53), P(i, j + 0.53)], '#8e5228');   // board ends
    }
  }
  function drawBg() {
    c = bgctx; bgAt = Date.now(); tod = timeOfDay(); const L = LIGHT[tod];
    R(0, 0, W, H, '#140f22');
    // the floor slab and its boards
    poly([P(0, NJ, 0), P(NI, NJ, 0), P(NI, NJ, -16), P(0, NJ, -16)], '#5e3519');
    poly([P(NI, 0, 0), P(NI, NJ, 0), P(NI, NJ, -16), P(NI, 0, -16)], '#4a2912');
    floorTiles();
    // each department's carpet; the break room gets checked lino
    for (const z of ZONES) {
      const [i0, i1] = z.i, [j0, j1] = z.j;
      if (!z.rug) {
        for (let i = i0; i < i1 - 0.01; i += 0.5) for (let j = j0; j < j1 - 0.01; j += 0.5) poly([P(i, j), P(i + 0.5, j), P(i + 0.5, j + 0.5), P(i, j + 0.5)], ((i + j) * 2) % 2 ? '#3f8a86' : '#e8e0c8');
        continue;
      }
      poly([P(i0, j0), P(i1, j0), P(i1, j1), P(i0, j1)], z.edge);
      poly([P(i0 + 0.12, j0 + 0.12), P(i1 - 0.12, j0 + 0.12), P(i1 - 0.12, j1 - 0.12), P(i0 + 0.12, j1 - 0.12)], z.rug);
      poly([P(i0 + 0.3, j0 + 0.3), P(i1 - 0.3, j0 + 0.3), P(i1 - 0.3, j0 + 0.34), P(i0 + 0.3, j0 + 0.34)], shade(z.rug, 1.2));
      poly([P(i0 + 0.3, j1 - 0.34), P(i1 - 0.3, j1 - 0.34), P(i1 - 0.3, j1 - 0.3), P(i0 + 0.3, j1 - 0.3)], shade(z.rug, 1.2));
    }
    // the two walls: plum plaster over wood panelling, a rail, a skirting board and a cap on top
    wallL(0, NJ, 0, WALLH, '#3a3058'); wallR(0, NI, 0, WALLH, '#2e2749');
    wallL(0, NJ, 0, 46, '#6a3f28'); wallR(0, NI, 0, 46, '#5a3522');
    for (let j = 0.5; j < NJ; j += 0.5) wallL(j - 0.02, j + 0.02, 8, 44, '#55321f');
    for (let i = 0.5; i < NI; i += 0.5) wallR(i - 0.02, i + 0.02, 8, 44, '#482a1a');
    wallL(0, NJ, 44, 48, '#8a5a3a'); wallR(0, NI, 44, 48, '#7a4e32');
    wallL(0, NJ, 0, 8, '#3a2216'); wallR(0, NI, 0, 8, '#301c12');
    poly([P(-0.3, -0.3, WALLH), P(0, -0.3, WALLH), P(0, NJ, WALLH), P(-0.3, NJ, WALLH)], '#5b4d84');
    poly([P(-0.3, -0.3, WALLH), P(NI, -0.3, WALLH), P(NI, 0, WALLH), P(0, 0, WALLH)], '#54477a');
    poly([P(-0.3, NJ, WALLH), P(0, NJ, WALLH), P(0, NJ, -16), P(-0.3, NJ, -16)], '#221b36');
    poly([P(NI, -0.3, WALLH), P(NI, 0, WALLH), P(NI, 0, -16), P(NI, -0.3, -16)], '#1b152c');
    // windows with blinds
    const win = (side, a0, a1) => {
      const f = side === 'L' ? wallL : wallR, m = (a0 + a1) / 2;
      f(a0 - 0.16, a1 + 0.16, WZ[0] - 6, WZ[1] + 6, '#6b4a2e');
      f(a0, a1, WZ[0], WZ[1], L.win);
      for (let z = WZ[0] + 4; z < WZ[1]; z += 6) f(a0, a1, z, z + 2, L.slat);
      f(m - 0.05, m + 0.05, WZ[0], WZ[1], '#6b4a2e');
      f(a0 - 0.26, a1 + 0.26, WZ[0] - 9, WZ[0] - 5, '#9a6a44');
    };
    for (const [a0, a1] of WINL) win('L', a0, a1);
    for (const [a0, a1] of WINR) win('R', a0, a1);
    // bookshelves and the records department's filing cabinets
    shelf('L', 13.2, 14.8); shelf('R', 0.5, 2.7);
    cabinets(6.5, 6, 0.86);
    // the studio sign above the cabinets, with a little picture light
    { const [x0, y0] = P(SIGN_I, 0, SIGN_Z); c.setTransform(1, 0.5, 0, 1, x0, y0); c.imageSmoothingEnabled = false; c.drawImage(SIGN, 0, 0); c.setTransform(1, 0, 0, 1, 0, 0); }
    wallR(SIGN_I + 2.3, SIGN_I + 3.2, SIGN_Z + 2, SIGN_Z + 5, '#c8a040', 0.06);
    // the data screen: a big wall-mounted monitor over a low cabinet
    box(0, SCR.j0 + 0.2, 0, 0.5, SCR.j1 - SCR.j0 - 0.4, 34, '#8a5530', '#6b3f20', '#4e2d17');
    for (let j = SCR.j0 + 0.3; j < SCR.j1 - 0.3; j += 1.2) { const [x, y] = P(0.5, j + 0.6, 22); R(rnd(x) - 1, rnd(y), 3, 2, '#e0b060'); }
    wallL(SCR.j0, SCR.j1, SCR.z0, SCR.z1, '#15131c', 0.03);
    wallL(SCR.j0 + 0.08, SCR.j1 - 0.08, SCR.z0 + 3, SCR.z1 - 3, '#2a2836', 0.04);
    wallL(SCR.j0 + 0.15, SCR.j1 - 0.15, SCR.z0 + 6, SCR.z1 - 4, '#06120c', 0.05);
    { const [x, y] = P(0.06, SCR.j0 + 0.3, SCR.z0 + 3); R(rnd(x) - 1, rnd(y), 2, 1, '#5dff9e'); }
    { const [x, y] = P(17.3, 0.04, 120), d = new Date(), hr = ((d.getHours() % 12) + d.getMinutes() / 60) / 12, mn = d.getMinutes() / 60;
      disc(x, y, 11, '#3a2a1c'); disc(x, y, 9, '#f4efe0'); R(rnd(x), rnd(y) - 8, 1, 2, '#666'); R(rnd(x), rnd(y) + 7, 1, 2, '#666');
      for (let k = 0; k <= 7; k++) { R(rnd(x + Math.sin(mn * 6.283) * k), rnd(y - Math.cos(mn * 6.283) * k), 1, 1, '#222'); if (k < 5) R(rnd(x + Math.sin(hr * 6.283) * k), rnd(y - Math.cos(hr * 6.283) * k), 2, 2, '#b8402e'); } }
  }

  // ------------------------------------------------ furniture
  const WOOD = { top: '#d99a56', hi: '#ecb470', lf: '#a9662f', rf: '#874c22', dk: '#5e3314' };
  function desk([i, j, di, dj]) {
    box(i + 0.04, j + 0.06, 0, 0.1, dj - 0.12, 17, WOOD.top, WOOD.lf, WOOD.rf);   // the end panel
    box(i + 0.14, j + 0.08, 2, di - 0.6, 0.06, 14, WOOD.dk, WOOD.dk, WOOD.dk);   // the modesty panel
    const q = i + di - 0.46, J = j + dj - 0.06;
    box(q, j + 0.06, 0, 0.42, dj - 0.12, 17, WOOD.top, WOOD.lf, WOOD.rf);   // the drawer pedestal
    for (let k = 0; k < 3; k++) {
      const z1 = 15.5 - k * 5, z0 = z1 - 4;
      poly([P(q + 0.05, J, z1), P(q + 0.37, J, z1), P(q + 0.37, J, z0), P(q + 0.05, J, z0)], '#b87438');
      const [kx, ky] = P(q + 0.21, J, z1 - 1.5); R(rnd(kx) - 1, rnd(ky), 3, 1, '#f0c860');
    }
    box(i, j, 17, di, dj, 3, WOOD.top, WOOD.lf, WOOD.rf);
    poly([P(i, j + dj, 20), P(i + di, j + dj, 20), P(i + di, j + dj, 19), P(i, j + dj, 19)], WOOD.hi);
  }
  const BEIGE = { top: '#f1e6c6', lf: '#ddd0aa', rf: '#bcae86', dk: '#9a8c66' };
  function crt(s) {
    const [i, j, di, dj] = s.mon;
    box(i + di * 0.3, j + dj * 0.3, 20, di * 0.4, dj * 0.4, 2, BEIGE.rf, BEIGE.dk, BEIGE.dk);   // the foot
    if (s.face === 'back') {   // the screen looks at the room: the tube behind, the bezel in front
      box(i + di * 0.16, j, 24, di * 0.68, dj * 0.5, 17, BEIGE.top, BEIGE.lf, BEIGE.rf);
      box(i, j + dj * 0.42, 22, di, dj * 0.58, 22, BEIGE.top, BEIGE.lf, BEIGE.rf);
      const J = j + dj, e = di * 0.08;
      poly([P(i + e, J, 42), P(i + di - e, J, 42), P(i + di - e, J, 24), P(i + e, J, 24)], '#8a7d5c');
      poly([P(i + di * 0.6, J, 23.5), P(i + di * 0.9, J, 23.5), P(i + di * 0.9, J, 22.5), P(i + di * 0.6, J, 22.5)], BEIGE.dk);
    } else {   // its back to the room
      box(i, j, 22, di, dj * 0.55, 22, BEIGE.top, BEIGE.lf, BEIGE.rf);
      box(i + di * 0.16, j + dj * 0.55, 24, di * 0.68, dj * 0.42, 17, BEIGE.top, BEIGE.lf, BEIGE.rf);
      for (let k = 0; k < 3; k++) { const z = 37 - k * 4, J = j + dj * 0.97; poly([P(i + di * 0.3, J, z), P(i + di * 0.7, J, z), P(i + di * 0.7, J, z - 1), P(i + di * 0.3, J, z - 1)], BEIGE.dk); }
    }
  }
  function keyboard(s) {
    const [i, j, di, dj] = s.kb;
    box(i, j, 20, di, dj, 2, '#ece3ca', '#cfc4a6', '#b2a688');
    for (let r = 1; r < 3; r++) { const jr = j + (dj * r) / 3; poly([P(i + 0.03, jr, 22), P(i + di - 0.03, jr, 22), P(i + di - 0.03, jr + 0.02, 22), P(i + 0.03, jr + 0.02, 22)], '#b9ad8e'); }
  }
  function lampBody([i, j]) {
    const [x0, y0] = P(i, j, 20), x = rnd(x0), y = rnd(y0);
    figure([[x - 4, y - 2, 9, 2, '#3a5a3a'], [x, y - 18, 2, 16, '#a8843a'], [x - 6, y - 25, 14, 6, '#2f7a4a']]);
    R(x - 6, y - 25, 14, 1, '#5fb07a'); R(x - 5, y - 23, 3, 2, '#4f9a6a'); R(x, y - 18, 1, 16, '#d8b45a');
  }
  const lampBulb = ([i, j], on) => { const [x0, y0] = P(i, j, 20); R(rnd(x0) - 5, rnd(y0) - 19, 12, 1, on ? '#fff4b8' : '#3a4a38'); };
  // something on each desk that says who sits there
  function item(kind, [i, j]) {
    const [x0, y0] = P(i, j, 20), x = rnd(x0), y = rnd(y0);
    switch (kind) {
      case 'mug': figure([[x - 3, y - 8, 7, 8, '#f4efe0'], [x + 4, y - 6, 2, 4, '#f4efe0']]); R(x - 3, y - 8, 7, 1, '#6b3a1a'); R(x - 3, y - 5, 7, 2, '#d85a4a'); break;
      case 'books': figure([[x - 7, y - 4, 13, 4, '#2f6a8a'], [x - 6, y - 8, 12, 4, '#b8402e'], [x - 7, y - 12, 12, 4, '#d8a03b']]); R(x + 4, y - 3, 1, 2, '#f4efe0'); R(x + 4, y - 7, 1, 2, '#f4efe0'); break;
      case 'papers': figure([[x - 7, y - 5, 13, 5, '#f4f4ec']]); R(x - 6, y - 4, 11, 1, '#c8c8bc'); R(x - 5, y - 2, 8, 1, '#c8c8bc'); break;
      case 'plant': figure([[x - 3, y - 6, 7, 6, '#c8704a']]); odisc(x, y - 10, 5, '#3f7a35'); disc(x - 2, y - 12, 3, '#56a046'); disc(x + 2, y - 13, 2, '#6cbc58'); break;
      case 'trophy': figure([[x - 4, y - 3, 9, 3, '#6b4a2e'], [x - 1, y - 8, 3, 5, '#d8a830'], [x - 4, y - 16, 9, 8, '#f0c040'], [x - 7, y - 15, 3, 4, '#f0c040'], [x + 5, y - 15, 3, 4, '#f0c040']]); R(x - 3, y - 15, 2, 5, '#fff0a0'); break;
      case 'clip': figure([[x - 5, y - 13, 10, 13, '#a87a4a']]); R(x - 4, y - 11, 8, 10, '#f4f4ec'); R(x - 2, y - 14, 4, 2, '#aaaaaa'); for (let r = 0; r < 3; r++) R(x - 3, y - 9 + r * 3, 6, 1, '#9aa0a8'); break;
      case 'notes': figure([[x - 5, y - 4, 9, 4, '#ffe14a'], [x - 2, y - 7, 8, 4, '#ff8ab0']]); break;
      case 'boxes': figure([[x - 7, y - 11, 13, 11, '#c8a070']]); R(x - 7, y - 11, 13, 2, '#e0bc88'); R(x - 3, y - 7, 6, 3, '#f4efe0'); break;
      case 'stamp': figure([[x - 5, y - 3, 10, 3, '#2a2a30'], [x - 2, y - 11, 4, 8, '#8a3a2a'], [x - 3, y - 14, 6, 3, '#a04a3a']]); break;
      case 'fan': figure([[x - 3, y - 3, 7, 3, '#5a6a7a'], [x, y - 10, 2, 7, '#5a6a7a']]); odisc(x + 1, y - 15, 5, '#a8b8c8'); R(x, y - 16, 3, 3, '#5a6a7a'); break;
      case 'cups': for (let k = 0; k < 3; k++) { figure([[x - 9 + k * 6, y - 7 + (k % 2), 5, 7, '#f4efe0']]); R(x - 9 + k * 6, y - 5 + (k % 2), 5, 2, '#8a5a3a'); } break;
      case 'mic': figure([[x - 4, y - 2, 9, 2, '#2a2a30'], [x, y - 16, 2, 14, '#5a5a64'], [x - 2, y - 26, 6, 10, '#3a3a44']]); R(x - 1, y - 24, 4, 1, '#8a8a94'); R(x - 1, y - 21, 4, 1, '#8a8a94'); break;
      case 'duck': figure([[x - 5, y - 6, 9, 6, '#ffd23b'], [x, y - 11, 6, 6, '#ffd23b'], [x + 6, y - 9, 3, 2, '#ff8a2a']]); R(x + 3, y - 9, 1, 1, OL); break;
      case 'palette': figure([[x - 7, y - 4, 14, 4, '#d8b080']]); R(x - 5, y - 4, 2, 1, '#d84a3b'); R(x - 2, y - 3, 2, 1, '#3b7dd8'); R(x + 1, y - 4, 2, 1, '#e0c03b'); R(x + 4, y - 3, 2, 1, '#2e9e6a'); break;
      case 'reel': odisc(x, y - 8, 6, '#4a4a54'); for (const [dx, dy] of [[-3, -2], [2, -2], [0, 2]]) R(x + dx, y - 8 + dy, 2, 2, OL); R(x - 1, y - 9, 2, 2, '#aaaaaa'); break;
      case 'calc': figure([[x - 4, y - 6, 9, 6, '#3a3a44']]); R(x - 3, y - 6, 7, 2, '#9adf9a'); R(x - 3, y - 3, 1, 1, '#cccccc'); R(x - 1, y - 3, 1, 1, '#cccccc'); R(x + 1, y - 3, 1, 1, '#cccccc'); R(x + 3, y - 3, 1, 1, '#ff8a6a'); break;
      case 'parcel': figure([[x - 6, y - 10, 12, 10, '#c89860']]); R(x - 1, y - 10, 2, 10, '#e8d8a8'); R(x - 6, y - 10, 12, 2, '#d8a870'); break;
      case 'laptop': figure([[x - 8, y - 3, 16, 3, '#9aa4b0'], [x - 7, y - 15, 14, 12, '#3a3f48']]); R(x - 6, y - 14, 12, 9, '#3a6a9a'); R(x - 5, y - 13, 6, 1, '#8acff0'); R(x - 5, y - 11, 8, 1, '#8acff0'); break;
      case 'glass': odisc(x - 1, y - 8, 4, '#cfe8f4'); R(x + 2, y - 5, 5, 2, '#6b4a2e'); R(x - 2, y - 10, 2, 1, '#ffffff'); break;
    }
  }
  function plant(i, j, tall) {
    box(i - 0.25, j - 0.25, 0, 0.5, 0.5, 18, '#d07a4e', '#b05e34', '#8a4722');
    box(i - 0.27, j - 0.27, 15, 0.54, 0.54, 3, '#e8946a', '#c06a40', '#9a5228');
    const [x0, y0] = P(i, j, 18), x = rnd(x0), y = rnd(y0);
    const leaves = tall
      ? [[0, -58, 16, '#2f6a2c'], [-12, -42, 12, '#3f7a35'], [12, -46, 12, '#3f7a35'], [-4, -70, 11, '#4a8a3a'], [6, -52, 10, '#56a046'], [-8, -54, 8, '#56a046'], [2, -64, 6, '#6cbc58']]
      : [[0, -10, 10, '#2f6a2c'], [-6, -14, 7, '#3f7a35'], [6, -16, 7, '#56a046'], [0, -20, 6, '#6cbc58']];
    if (tall) figure([[x - 1, y - 30, 4, 30, '#6b4423']]);
    for (const [dx, dy, r] of leaves) disc(x + dx, y + dy, r + 1, OL);
    for (const [dx, dy, r, col] of leaves) disc(x + dx, y + dy, r, col);
    for (const [dx, dy, r] of leaves) R(x + dx - (r >> 1), y + dy - (r >> 1), 3, 2, '#8ad070');
  }
  function sign(z) {
    const [x0, y0] = P(z.sign[0], z.sign[1]), x = rnd(x0), y = rnd(y0), w = tw(z.name) + 12, bg = z.rug || '#3f8a86';
    figure([[x - 1, y - 44, 3, 44, '#6b4a2e'], [x - 5, y - 2, 11, 3, '#4a3018'], [x - (w >> 1), y - 60, w, 15, shade(bg, 0.8)]]);
    R(x - (w >> 1) + 1, y - 59, w - 2, 13, bg); R(x - (w >> 1) + 1, y - 59, w - 2, 1, shade(bg, 1.35));
    center(z.name, x - (w >> 1), w, y - 55, '#fbf3e0');
  }

  // ------------------------------------------------ people
  // their habit at this moment: what their hands, mouth and head are doing
  function quirk(s, t, on) {
    const q = { dy: 0, mouth: 0, up: 0, act: null };
    if (!on) return q;
    const ph = t + hsh(s.x) * 20;
    switch (s.look.quirk) {
      case 'think': if (ph % 7 < 2.4) { q.act = 'chin'; q.up = -1; } break;
      case 'sip': if (ph % 9 < 2) q.act = 'sip'; break;
      case 'talk': q.mouth = ((t * 5 + s.x) | 0) % 2; break;
      case 'bob': q.dy = ((t * 2.4) | 0) % 2; break;
      case 'write': q.act = 'write'; break;
      case 'phone': q.act = 'phone'; q.mouth = ((t * 4 + s.x) | 0) % 2; break;
    }
    return q;
  }
  function hairFront(L, hx, hy) {   // the hair round a face (the head is 16 x 15 at hx, hy)
    const h = L.hair, out = [];
    switch (L.hs) {
      case 'bald': out.push([hx - 1, hy + 4, 2, 5, h], [hx + 15, hy + 4, 2, 5, h]); break;
      case 'curly': out.push([hx - 3, hy - 4, 22, 8, h], [hx - 3, hy + 3, 4, 8, h], [hx + 15, hy + 3, 4, 8, h]); break;
      case 'spiky': out.push([hx - 1, hy - 2, 18, 6, h], [hx, hy - 5, 3, 3, h], [hx + 5, hy - 6, 3, 4, h], [hx + 10, hy - 5, 3, 3, h], [hx - 1, hy + 3, 2, 4, h], [hx + 15, hy + 3, 2, 4, h]); break;
      case 'bob': out.push([hx - 2, hy - 2, 20, 6, h], [hx - 2, hy + 3, 3, 12, h], [hx + 15, hy + 3, 3, 12, h]); break;
      case 'long': out.push([hx - 2, hy - 2, 20, 6, h], [hx - 3, hy + 3, 4, 21, h], [hx + 15, hy + 3, 4, 21, h]); break;
      case 'side': out.push([hx - 1, hy - 2, 18, 6, h], [hx - 1, hy + 3, 9, 2, h], [hx - 1, hy + 3, 2, 5, h], [hx + 15, hy + 3, 2, 4, h]); break;
      default: out.push([hx - 1, hy - 2, 18, 5, h], [hx - 1, hy + 2, 2, 5, h], [hx + 15, hy + 2, 2, 5, h]);
    }
    if (L.hs === 'bun') out.push([hx + 5, hy - 7, 6, 5, h]);
    if (L.hs === 'pony') out.push([hx + 16, hy + 1, 4, 11, h]);
    return out;
  }
  function hats(L, hx, hy, out, front) {
    if (L.cap) { out.push([hx - 1, hy - 4, 18, 7, L.cap]); if (front) out.push([hx - 3, hy + 2, 21, 2, shade(L.cap, 0.72)]); }
    if (L.beret) out.push([hx - 2, hy - 4, 19, 5, L.beret], [hx + 6, hy - 6, 3, 2, L.beret]);
    if (L.hat) out.push([hx - 2, hy - 6, 20, 8, L.hat], [hx - 4, hy + 1, 24, 2, shade(L.hat, 0.8)]);
    if (L.phones) out.push([hx - 2, hy - 5, 20, 2, '#2a2a30'], [hx - 4, hy + 4, 4, 7, '#3a3a44'], [hx + 16, hy + 4, 4, 7, '#3a3a44']);
    if (L.headset) out.push([hx - 2, hy - 4, 20, 2, '#2a2a30'], [hx - 4, hy + 5, 3, 6, '#3a3a44']);
    if (L.bow) out.push([hx + 10, hy - 4, 3, 4, L.bow], [hx + 14, hy - 4, 3, 4, L.bow]);
  }
  function face(L, hx, hy, on, q, t, s) {
    const ey = hy + 7 + q.up;
    R(hx + 13, hy + 2, 3, L.beard ? 7 : 12, shade(L.skin, 0.88));   // the shaded side
    if (L.hs === 'bald') R(hx + 3, hy + 1, 4, 2, shade(L.skin, 1.15));
    c.globalAlpha = 0.45; R(hx + 1, hy + 10, 3, 2, '#ff6a7a'); R(hx + 12, hy + 10, 3, 2, '#ff6a7a'); c.globalAlpha = 1;
    if (!on || ((t * 0.9 + s.x * 0.37) % 4) < 0.15) { R(hx + 3, ey + 2, 3, 1, OL); R(hx + 10, ey + 2, 3, 1, OL); }   // closed: asleep, or a blink
    else { R(hx + 4, ey, 2, 3, OL); R(hx + 10, ey, 2, 3, OL); R(hx + 4, ey, 1, 1, '#ffffff'); R(hx + 10, ey, 1, 1, '#ffffff'); }
    if (L.glasses) { for (const gx of [hx + 2, hx + 9]) { R(gx, ey - 1, 6, 1, OL); R(gx, ey + 3, 6, 1, OL); R(gx, ey - 1, 1, 5, OL); R(gx + 5, ey - 1, 1, 5, OL); } R(hx + 8, ey, 1, 1, OL); }
    if (L.beard) R(hx + 6, hy + 12, 4, 1, shade(L.hair, 0.6));
    if (!on) R(hx + 7, hy + 11, 2, 2, '#5a2228');   // snoring
    else if (q.mouth) R(hx + 7, hy + 11, 3, 2, '#7a2a2a');
    else R(hx + 7, hy + 12, 3, 1, shade(L.skin, 0.55));
    if (L.stache) R(hx + 4, hy + 10, 8, 2, L.hair);
    if (L.hs !== 'bald' && !L.cap && !L.hat && !L.beret) R(hx + 3, hy - 1, 7, 1, shade(L.hair, 1.4));
  }
  function torsoDetail(L, x, y, dk) {
    R(x + 5, y, 5, 22, dk);   // the shaded side
    R(x - 3, y, 6, 2, shade(L.shirt, 1.18)); R(x - 1, y, 2, 2, L.skin);   // the collar
    if (L.tie) R(x - 1, y + 2, 2, 12, L.tie);
    if (L.vest) { R(x - 10, y + 6, 20, 2, '#e8ff40'); R(x - 10, y + 12, 20, 2, '#e8ff40'); }
  }
  // someone facing the room from behind their desk: layer 0 is drawn before the desk, layer 1 (hands) after it
  function personFront(s, t, on, layer) {
    const L = s.look, x = s.x, y = s.y, dk = shade(L.shirt, 0.78), q = quirk(s, t, on), down = !on && L.sleep !== 'lean';
    if (layer === 0) {
      figure([[x - 10, y - 40, 20, 20, '#2a2633']]); R(x - 8, y - 38, 16, 15, '#3a3646'); R(x - 10, y - 40, 20, 1, '#5a5470');   // the chair back
      const hunch = down ? 6 : 0;
      const parts = [[x - 10, y - 38 + hunch, 20, 22, L.shirt], [x - 13, y - 36 + hunch, 4, 13, L.shirt], [x + 9, y - 36 + hunch, 4, 13, dk]];
      if (down) { figure(parts); torsoDetail(L, x, y - 38 + hunch, dk); return; }
      const hx = x - 8 + (on ? 0 : 1), hy = on ? y - 55 + q.dy : y - 57;
      parts.push([x - 3, hy + 14, 6, 3, shade(L.skin, 0.85)], [hx, hy, 16, 15, L.skin]);
      if (L.beard) parts.push([hx + 1, hy + 9, 14, 8, L.hair]);
      parts.push(...hairFront(L, hx, hy)); hats(L, hx, hy, parts, true);
      if (q.act === 'chin') parts.push([x + 6, y - 40, 4, 12, dk], [x + 3, hy + 13, 5, 4, L.skin]);
      if (q.act === 'sip') parts.push([x + 6, y - 38, 4, 10, dk], [x + 1, hy + 11, 7, 6, '#f4efe0'], [x + 6, hy + 13, 4, 4, L.skin]);
      if (q.act === 'phone') parts.push([x + 9, y - 46, 4, 14, dk], [x + 10, hy + 3, 3, 10, '#2a2a30'], [x + 8, hy + 9, 4, 4, L.skin]);
      figure(parts);
      torsoDetail(L, x, y - 38, dk);
      face(L, hx, hy, on, q, t, s);
      if (L.spark && on && ((t * 2) | 0) % 2) { const sx = hx + 22, sy = hy - 4; R(sx, sy - 3, 2, 8, '#ffb08a'); R(sx - 3, sy, 8, 2, '#ffb08a'); }
      if (L.quirk === 'bob' && on) { const p = (t * 0.8) % 1; c.globalAlpha = 1 - p; R(hx + 20, hy - 2 - p * 14, 2, 6, '#fbf3e0'); R(hx + 18, hy + 3 - p * 14, 3, 2, '#fbf3e0'); c.globalAlpha = 1; }
      return;
    }
    if (down) {   // asleep with their head on their folded arms
      const hx = x - 8, hy = y - 32, parts = [[x - 14, y - 22, 28, 7, L.shirt], [hx, hy, 16, 13, L.hair]];
      hats(L, hx, hy + 2, parts, false);
      figure(parts);
      R(x - 14, y - 22, 28, 1, shade(L.shirt, 1.15)); R(hx + 3, hy + 2, 7, 2, shade(L.hair, 1.35));
      return;
    }
    const a = on && !q.act ? ((t * 8 + s.x) | 0) % 2 : 0, hands = [[x - 12, y - 19 - a, 5, 4, L.skin]];
    if (!q.act || q.act === 'write') hands.push([x + 7 + (q.act === 'write' ? ((t * 3) | 0) % 3 : 0), y - 19 - (on && !q.act ? 1 - a : 0), 5, 4, L.skin]);
    figure(hands);
    if (q.act === 'write') { const px = x + 10 + (((t * 3) | 0) % 3); R(px, y - 26, 2, 8, '#f0c040'); R(px, y - 26, 2, 1, '#ff8ab0'); }
  }
  // someone with their back to the room, in a wheeled chair facing their desk
  function personBack(s, t, on) {
    const L = s.look, x = s.x, y = s.y, dk = shade(L.shirt, 0.78), q = quirk(s, t, on);
    const lean = !on && L.sleep === 'lean', slump = !on && !lean;
    figure([[x - 13, y - 5, 26, 3, '#2a2633'], [x - 2, y - 18, 4, 13, '#3a3646']]);
    R(x - 14, y - 3, 4, 3, OL); R(x + 10, y - 3, 4, 3, OL); R(x - 2, y - 1, 4, 3, OL);   // the wheels
    const ty = ((t * 8 + s.x) | 0) % 2, sh = on && !q.act ? ty : 0, d = slump ? 6 : lean ? -2 : 0;
    const hx = x - 8 + (slump ? 2 : lean ? -1 : 0), hy = y - 58 + d + q.dy;
    const parts = [[x - 12, y - 42 + d, 24, 19, L.shirt], [x - 14, y - 38 + d + sh, 4, 13, L.shirt], [x + 10, y - 38 + d + (on && !q.act ? 1 - ty : 0), 4, 13, dk]];
    if (q.act === 'chin' || q.act === 'phone' || q.act === 'sip') parts.push([x + 9, hy + 8, 4, 16, dk], [x + 8, hy + 6, 5, 4, L.skin]);
    parts.push([x - 4, hy + 13, 8, 3, shade(L.skin, 0.85)], [hx - 1, hy + 6, 2, 4, L.skin], [hx + 15, hy + 6, 2, 4, L.skin]);
    const bald = L.hs === 'bald';
    parts.push([hx, hy, 16, 15, bald ? L.skin : L.hair]);
    if (L.hs === 'curly') parts.push([hx - 2, hy - 2, 20, 15, L.hair]);
    if (L.hs === 'long') parts.push([hx - 1, hy + 8, 18, 15, L.hair]);
    if (L.hs === 'bob') parts.push([hx - 1, hy + 6, 18, 9, L.hair]);
    if (L.hs === 'pony') parts.push([hx + 6, hy + 12, 4, 12, L.hair]);
    if (L.hs === 'bun') parts.push([hx + 5, hy - 5, 6, 5, L.hair]);
    if (L.hs === 'spiky') parts.push([hx + 1, hy - 3, 3, 3, L.hair], [hx + 6, hy - 4, 3, 4, L.hair], [hx + 11, hy - 3, 3, 3, L.hair]);
    if (bald) parts.push([hx, hy + 9, 16, 4, L.hair]);
    hats(L, hx, hy, parts, false);
    figure(parts);
    R(x + 6, y - 42 + d, 6, 19, dk); R(x - 12, y - 42 + d, 24, 1, shade(L.shirt, 1.15));
    if (!L.cap && !L.hat && !L.beret) R(hx + 3, hy + 2, 6, 2, shade(bald ? L.skin : L.hair, 1.3));
    if (L.quirk === 'bob' && on) { const p = (t * 0.8) % 1; c.globalAlpha = 1 - p; R(hx + 20, hy - 2 - p * 14, 2, 6, '#fbf3e0'); R(hx + 18, hy + 3 - p * 14, 3, 2, '#fbf3e0'); c.globalAlpha = 1; }
    figure([[x - 9, y - 25, 18, 8, '#3d3852'], [x - 13, y - 18, 26, 4, '#2e2a3e']]);   // the low chair back and seat, in front of them
    R(x - 7, y - 24, 14, 5, '#4a4462'); R(x - 9, y - 25, 18, 1, '#625c80');
  }
  function deskSet(s) {
    desk(s.desk);
    if (s.face === 'front') { keyboard(s); crt(s); } else { crt(s); keyboard(s); }
    lampBody(s.lamp);
    item(s.look.item, s.item);
    if (s.id === 'opus') { const [x, y] = P(s.desk[0] + 0.5, s.desk[1] + s.desk[3] - 0.12, 20); figure([[rnd(x) - 10, rnd(y) - 5, 20, 5, '#2a1e14']]); text('LEAD', rnd(x) - 7, rnd(y) - 5, '#f0c040'); }
  }
  // the glass of a screen that faces the room, redrawn each frame
  function glass(s, t, on) {
    if (s.face !== 'back') return;
    const [i, j, di, dj] = s.mon, J = j + dj, e = di * 0.12;
    poly([P(i + e, J, 40), P(i + di - e, J, 40), P(i + di - e, J, 26), P(i + e, J, 26)], on ? '#1f8f52' : '#0c1a14');
    if (on) for (let r = 0; r < 4; r++) {
      const len = (di - 2.6 * e) * (0.3 + 0.65 * hsh(r + ((t * 3) | 0) + s.x));
      poly([P(i + 1.3 * e, J, 37.5 - r * 3), P(i + 1.3 * e + len, J, 37.5 - r * 3), P(i + 1.3 * e + len, J, 36.5 - r * 3), P(i + 1.3 * e, J, 36.5 - r * 3)], '#b8ffd0');
    } else if (((t * 0.7 + s.x) | 0) % 3 === 0) { const [x, y] = P(i + di * (0.3 + 0.4 * hsh(((t * 0.7) | 0) + s.x)), J, 33); R(rnd(x), rnd(y), 2, 2, '#2f6a4a'); }
    const [lx, ly] = P(i + di * 0.85, J, 23); R(rnd(lx), rnd(ly), 2, 1, on ? '#5dff9e' : '#4a5a4a');
  }
  for (const s of ST) s.bb = bbox(s.desk[0] - 0.1, s.desk[1] - 0.1, s.desk[0] + s.desk[2] + 0.1, s.desk[1] + s.desk[3] + 0.1, 64);
  function seat(s, t) {
    const on = awake(s);
    if (s.face === 'front') { personFront(s, t, on, 0); sprite('seat-' + s.id, s.bb, () => deskSet(s)); lampBulb(s.lamp, on); personFront(s, t, on, 1); }
    else { sprite('seat-' + s.id, s.bb, () => deskSet(s)); glass(s, t, on); lampBulb(s.lamp, on); personBack(s, t, on); }
  }

  // ------------------------------------------------ the break room and the rest
  function breakCounter() {
    box(13.0, 13.4, 0, 3.4, 0.7, 22, '#e8e0d0', '#9a5a2a', '#7a4420');
    for (let k = 0; k < 4; k++) { const [x, y] = P(13.4 + k * 0.82, 14.1, 12); R(rnd(x) - 2, rnd(y), 5, 2, '#e0b060'); }
    box(13.25, 13.5, 22, 0.6, 0.45, 26, '#4a4a54', '#3a3a44', '#2a2a32');   // the coffee machine
    { const [x, y] = P(13.55, 13.95, 34); figure([[rnd(x) - 2, rnd(y), 5, 6, '#f4efe0']]); R(rnd(x) - 3, rnd(y) - 14, 2, 2, '#ff5040'); }
    box(15.3, 13.5, 22, 0.8, 0.5, 16, '#eeeeee', '#d0d0d0', '#b0b0b0');   // the microwave
    poly([P(15.38, 14.0, 35), P(15.85, 14.0, 35), P(15.85, 14.0, 26), P(15.38, 14.0, 26)], '#2a3a44');
    for (let k = 0; k < 3; k++) { const [x, y] = P(14.25 + k * 0.28, 13.9, 22); figure([[rnd(x), rnd(y) - 7, 6, 7, ['#f4efe0', '#d85a4a', '#3b7dd8'][k]]]); }
  }
  function sofa() {
    box(14.0, 8.0, 0, 2.6, 0.35, 30, '#4f9a96', '#3f8a86', '#2f6a66');   // the back
    box(14.0, 8.35, 0, 2.6, 0.7, 13, '#5fb0aa', '#3f8a86', '#2f6a66');   // the seat
    for (const i of [14.0, 16.35]) box(i, 8.25, 0, 0.25, 0.8, 20, '#4f9a96', '#3f8a86', '#2f6a66');
    poly([P(15.3, 8.35, 13), P(15.32, 8.35, 13), P(15.32, 9.05, 13), P(15.3, 9.05, 13)], '#3f8a86');
    // the office cat, asleep
    const [x0, y0] = P(15.8, 8.7, 13), x = rnd(x0), y = rnd(y0);
    figure([[x - 8, y - 7, 15, 7, '#e08a3a'], [x + 4, y - 10, 7, 7, '#e08a3a'], [x - 11, y - 3, 6, 3, '#e08a3a'], [x + 5, y - 12, 2, 2, '#e08a3a'], [x + 9, y - 12, 2, 2, '#e08a3a']]);
    R(x - 6, y - 6, 3, 1, '#b86a2a'); R(x - 1, y - 6, 3, 1, '#b86a2a'); R(x + 6, y - 7, 2, 1, OL); R(x + 9, y - 7, 1, 1, OL);
    box(14.6, 9.6, 0, 1.5, 0.7, 10, WOOD.top, WOOD.lf, WOOD.rf);   // the coffee table
    { const [mx, my] = P(15.0, 9.9, 10); figure([[rnd(mx) - 5, rnd(my) - 2, 10, 2, '#d84a3b'], [rnd(mx) + 6, rnd(my) - 6, 5, 6, '#f4efe0']]); }
  }
  function vending() {
    box(16.6, 7.5, 0, 0.9, 0.6, 58, '#c83a3a', '#a82a2a', '#821e1e');
    poly([P(16.68, 8.1, 54), P(17.2, 8.1, 54), P(17.2, 8.1, 16), P(16.68, 8.1, 16)], '#1a2a3a');
    for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) { const [x, y] = P(16.76 + k * 0.15, 8.1, 50 - r * 9); R(rnd(x), rnd(y), 3, 4, ['#ffd23b', '#5dd0ff', '#ff8ab0', '#8ae06a'][(r + k) % 4]); }
    poly([P(17.24, 8.1, 46), P(17.42, 8.1, 46), P(17.42, 8.1, 30), P(17.24, 8.1, 30)], '#d8d8d8');
  }
  function cooler() {
    box(12.85, 8.0, 0, 0.45, 0.45, 30, '#e8eef4', '#c8d0da', '#aab4c0');
    box(12.92, 8.07, 30, 0.31, 0.31, 18, '#9ad4f4', '#6aaee0', '#4a8ec8');
    { const [x, y] = P(13.07, 8.45, 22); R(rnd(x) - 1, rnd(y), 3, 2, '#3b7dd8'); }
  }
  function parcels() {
    box(10.4, 12.7, 0, 0.6, 0.6, 16, '#d8a870', '#c89860', '#a87840');
    box(11.1, 12.75, 0, 0.5, 0.5, 13, '#d8a870', '#c89860', '#a87840');
    box(10.5, 12.8, 16, 0.45, 0.45, 12, '#e0b480', '#c89860', '#a87840');
    for (const [i, j, z] of [[10.7, 13.3, 8], [11.35, 13.25, 6]]) { const [x, y] = P(i, j, z); R(rnd(x) - 1, rnd(y) - 4, 2, 8, '#e8d8a8'); }
  }
  const PLANTS = [[0.7, 0.7, true], [0.8, 10.9, true], [17.3, 0.7, true], [6.3, 6.5, false], [12.3, 6.5, false], [17.4, 14.5, true], [17.4, 11.0, false], [0.8, 14.3, false]];
  const sp = (key, b, fn) => ({ key: b.key, draw: () => sprite(key, b.bb, fn) });
  // everything that stands on the floor, back to front
  const PROPS = [
    ...ST.map((s) => ({ key: s.key, draw: (t) => seat(s, t) })),
    ...PLANTS.map(([i, j, tall], k) => sp('plant' + k, { key: i + j, bb: bbox(i - 0.5, j - 0.5, i + 0.5, j + 0.5, tall ? 110 : 50) }, () => plant(i, j, tall))),
    ...ZONES.map((z, k) => sp('sign' + k, { key: z.sign[0] + z.sign[1], bb: bbox(z.sign[0] - 2, z.sign[1] - 2, z.sign[0] + 2, z.sign[1] + 2, 70) }, () => sign(z))),
    sp('counter', { key: 13.0 + 1.7 + 13.4 + 0.35, bb: bbox(12.9, 13.3, 16.5, 14.2, 60) }, breakCounter),
    { key: 28.5, draw: steam },
    sp('sofa', { key: 14.0 + 1.3 + 8.0 + 1.2, bb: bbox(13.9, 7.9, 16.7, 10.4, 40) }, sofa),
    sp('vending', { key: 16.6 + 7.5 + 0.8, bb: bbox(16.5, 7.4, 17.6, 8.2, 66) }, vending),
    sp('cooler', { key: 12.85 + 8.0 + 0.4, bb: bbox(12.8, 7.9, 13.4, 8.6, 56) }, cooler),
    sp('parcels', { key: 10.8 + 13.1, bb: bbox(10.3, 12.6, 11.7, 13.5, 36) }, parcels)
  ].sort((a, b) => a.key - b.key);
  function steam(t) {
    if (!S.job) return;
    for (let k = 0; k < 3; k++) { const p = (t * 0.4 + k / 3) % 1, [x, y] = P(13.55, 13.75, 52 + p * 22); c.globalAlpha = 0.5 * (1 - p); R(rnd(x + Math.sin(p * 9 + k) * 3), rnd(y), 3, 3, '#e8e4f4'); c.globalAlpha = 1; }
  }

  const awake = (s) => { const x = S.st[s.id]; return !!(x && x.on) || ((s.id === 'stock' || s.id === 'disk') && !!S.running && S.up); };

  // ------------------------------------------------ the live board on the left wall, drawn sharp at screen resolution
  function board(t) {
    const k = zoom * dpr, [x0, y0] = P(0, SCR.j1, SCR.z1 - 6), uw = (SCR.j1 - SCR.j0) * 16, vh = SCR.z1 - SCR.z0 - 10;
    if (k * uw < 60) return;   // too small to read
    ctx.setTransform(k, -0.5 * k, 0, k, (x0 - camX) * k, (y0 - camY) * k);
    ctx.save(); ctx.beginPath(); ctx.rect(6, 0, uw - 12, vh); ctx.clip();
    const u0 = 10, u1 = uw - 10, f = (sz) => (ctx.font = `700 ${sz}px Consolas, 'Courier New', monospace`), put = (s, u, v, col, al = 'left') => { ctx.textAlign = al; ctx.fillStyle = col; ctx.fillText(s, u, v); };
    ctx.textBaseline = 'top';
    const st = !S.ok ? 'CONNECTING' : !S.up ? 'PC OFFLINE' : S.paused ? 'PAUSED' : S.job ? 'WORKING' : 'READY';
    f(5); put('PW STUDIO · LIVE', u0, 4, g);
    put(new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }), u1, 4, g, 'right');
    f(11); put(st, u0, 11, st === 'WORKING' ? A : st === 'READY' ? G : RED);
    if (S.live && ((t * 2) | 0) % 2) { ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(u1 - 22, 16, 2, 0, 6.3); ctx.fill(); f(5); put('ON AIR', u1, 14, RED, 'right'); }
    f(6); put(norm(S.headline).slice(0, 26), u0, 25, WH);
    const usd = S.spend ? +S.spend.usd : null, cap = S.spend ? +S.spend.cap : null, gb = S.freeMB == null ? null : S.freeMB / 1024;
    f(5); put('QUEUE ' + (S.queued || 0), u0, 35, g); put('SHIPPED ' + S.recentDone, u1, 35, g, 'right');
    const bar = (label, frac, val, col, v) => {
      put(label, u0, v, g);
      ctx.fillStyle = '#123224'; ctx.fillRect(u0 + 26, v, 34, 5);
      ctx.fillStyle = col; ctx.fillRect(u0 + 26, v, Math.round(34 * Math.max(0, Math.min(1, frac))), 5);
      put(val, u1, v, WH, 'right');
    };
    bar('STOCK', S.stock / (S.stockMax || 1), `${n(S.stock)}/${n(S.stockMax)}`, G, 44);
    bar('BUDGET', usd == null ? 0 : usd / (cap || 1), usd == null ? '-' : `$${usd.toFixed(2)}/$${cap}`, usd != null && cap - usd < 1 ? RED : A, 53);
    put('DISK ' + (gb == null ? '-' : gb.toFixed(1) + ' GB'), u0, 62, g);
    put(S.running ? 'LEADS: ' + LEAD_NAMES[S.running].toUpperCase().slice(0, 12) : 'LEADS: RESTING', u1, 62, g, 'right');
    put(S.job ? 'NOW: ' + norm(S.job.label || S.job.type).slice(0, 24) : 'NO JOB RUNNING', u0, 71, D);
    ctx.fillStyle = '#0f2a1e'; ctx.fillRect(6, vh - 11, uw - 12, 11);
    f(5); const tk = norm(S.ticker) + '   ·   ', tw2 = ctx.measureText(tk).width, off = (t * 18) % tw2;
    for (let u = u0 - off; u < u1; u += tw2) put(tk, u, vh - 9, S.live ? A : D);
    ctx.restore();
  }

  // ------------------------------------------------ the frame loop
  let lastDraw = 0;
  function frameLoop(ts) {
    if (!alive) return;
    requestAnimationFrame(frameLoop);
    if (document.hidden || ts - lastDraw < 66) return;
    lastDraw = ts;
    const t = ts / 1000;
    c = wctx; wctx.setTransform(WORLD_SCALE, 0, 0, WORLD_SCALE, 0, 0);
    for (const p of ST) { const m = awake(p) ? (ON_FOOT[p.id] || 'working') : 'asleep'; if (lastSt[p.id] !== m) { lastSt[p.id] = m; scene.setWorker(p.id, m); } }
    const wx2 = tod === 'night' ? 'night' : tod === 'evening' || tod === 'dusk' ? 'golden' : 'sunny'; if (wx2 !== lastWx) { lastWx = wx2; scene.setWeather(wx2); }
    // the wall board: what the factory is doing, in the pack's own marquee
    { const usd = S.spend ? +S.spend.usd : null, gb = S.freeMB == null ? null : S.freeMB / 1024, working = ST.filter((p) => awake(p)).length;
      const mq = JSON.stringify([S.headline, S.queued, S.stock, usd, gb, working, S.ticker, S.ok]);
      if (mq !== lastMq) { lastMq = mq;
        scene.setMarquee({ title: String(S.headline || 'POCKET WATCH').slice(0, 26), subtitle: S.ok ? (S.up ? 'ONLINE' : 'PC OFFLINE') + (S.paused ? ' · PAUSED' : '') : 'CONNECTING',
          metrics: [{ label: 'QUEUE', value: S.queued || 0, color: 'amber' }, { label: 'STOCK', value: S.stock || 0, color: 'mint' }, { label: 'WORKING', value: working, color: 'cyan' },
            { label: 'SPENT', value: usd == null ? '-' : '$' + usd.toFixed(0), color: 'coral' }],
          ticker: String(S.ticker || '') + (gb == null ? '' : '  ·  ' + gb.toFixed(1) + ' GB FREE'), theme: 'amber' }); } }
    scene.renderOnce(t);
    wctx.drawImage(sc, 0, 0, W, H);
    // pop-ups when a stage finishes
    pops = pops.filter((p) => ts - p.t0 < 2600);
    for (const p of pops) { const k = (ts - p.t0) / 2600, w = tw(p.txt, 2); c.globalAlpha = 1 - k * k; R(rnd(p.x - w / 2 - 3), rnd(p.y - k * 30 - 3), w + 6, 16, '#1f1a2e'); text(p.txt, rnd(p.x - w / 2), rnd(p.y - k * 30), '#ffec27', 2); c.globalAlpha = 1; }
    // to the screen
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#140f22'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    const k = zoom * dpr;
    ctx.imageSmoothingEnabled = k < WORLD_SCALE; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(world, Math.round(-camX * k), Math.round(-camY * k), Math.round(W * k), Math.round(H * k));
    // a green dot over whoever is working (tap them for the details)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const pulse = 0.55 + 0.45 * Math.sin(ts / 350);
    for (const s of ST) {
      if (!awake(s)) continue;
      const sx = Math.round((s.x + 0.5 - camX) * zoom), sy = Math.round((s.y - 64 - camY) * zoom) - 4;
      ctx.beginPath(); ctx.arc(sx, sy, 8, 0, 6.2832); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill();
      ctx.beginPath(); ctx.arc(sx, sy, 6, 0, 6.2832); ctx.fillStyle = '#fbf8f0'; ctx.fill();
      ctx.globalAlpha = pulse; ctx.beginPath(); ctx.arc(sx, sy, 4, 0, 6.2832); ctx.fillStyle = '#2ee66b'; ctx.fill(); ctx.globalAlpha = 1;
    }
  }
  drawBg();
  requestAnimationFrame(frameLoop);
  poll();

  return { update, setView(z, x, y) { zoom = z; camX = x; camY = y; clampCam(); fitted = true; }, show: showSheet, stop };
}
