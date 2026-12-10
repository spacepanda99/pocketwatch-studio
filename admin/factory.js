// Pocket Watch admin: the live office (Factory > Live tab). Redesigned 2026-12-10 from the user's reference:
// a warm isometric pixel-art office, bookshelves and sunlit windows, desks in pods of four with beige CRTs.
// Each job is a person at a desk: awake and typing while that job runs, asleep at the desk otherwise.
// Tap a person to see their screen (a CRT pop-up) with everything that job shows.
// Live data comes from the admin-only pwAdmin `factoryLive` action, polled while this tab is open and in front,
// and stopped after 15 minutes without a touch (Firestore reads cost money).
// Pinch or wheel to zoom, drag to pan, double-tap to zoom in.
// This repo is public: the scene only. No tool names, rules or business data live in this file.

// Isometric: i runs down-right, j runs down-left, z is up (world pixels). One floor tile is 32x16 world pixels;
// the world canvas is small and drawn scaled up with no smoothing, so every pixel stays a crisp block.
const W = 448, H = 316, NI = 13, NJ = 12, WALLH = 84, OX = 24 + NJ * 16, OY = WALLH + 16;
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

// ---------------------------------------------------------------- the building
// one row of bays per zone, back (0) to front (4)
const ZONES = [['OFFICE AND RECORDS', '#5a5078'], ['INTAKE AND RESEARCH', '#3d6478'], ['STOCK AND WRITERS ROOM', '#5f4a6a'], ['STUDIO AND EDIT', '#46557a'], ['SHIPPING', '#5e5a50']];

// what each worker looks like
const LOOK = {
  opus: { shirt: '#d97757', hair: '#3b2418', skin: '#f1c39b', spark: true },
  manager: { shirt: '#e9b48a', hair: '#7a4a2a', skin: '#f6d2b0', spark: true },
  website: { shirt: '#3b7dd8', hair: '#2b1a10', skin: '#c68a5a' },
  logo: { shirt: '#d84a3b', hair: '#e0c060', skin: '#f1c39b' },
  name: { shirt: '#8a4bd8', hair: '#111111', skin: '#8d5a3a' },
  summary: { shirt: '#2e9e6a', hair: '#6b3d1f', skin: '#f1c39b', glasses: true },
  contact: { shirt: '#d8a03b', hair: '#222222', skin: '#c68a5a', phones: true },
  laptop: { shirt: '#5a6b7d', hair: '#b84a2a', skin: '#f1c39b', cap: '#2e5e3e' },
  ready: { shirt: '#7d5a3b', hair: '#444444', skin: '#8d5a3a', cap: '#c0392b' },
  pipeline: { shirt: '#3bb0d8', hair: '#dddddd', skin: '#f1c39b' },
  copy: { shirt: '#d85a8a', hair: '#3b2418', skin: '#f6d2b0' },
  fact: { shirt: '#4a4a8a', hair: '#888888', skin: '#c68a5a', glasses: true },
  voice: { shirt: '#222222', hair: '#3b2418', skin: '#8d5a3a', phones: true },
  sound: { shirt: '#2a6b5a', hair: '#c06030', skin: '#f1c39b', phones: true },
  graphics: { shirt: '#e0c03b', hair: '#d85a8a', skin: '#f1c39b', beret: '#c0392b' },
  editor: { shirt: '#333333', hair: '#111111', skin: '#c68a5a', glasses: true },
  account: { shirt: '#dddddd', hair: '#555555', skin: '#f1c39b', glasses: true, tie: '#2a4a8a' },
  ship: { shirt: '#7d5a3b', hair: '#222222', skin: '#8d5a3a', cap: '#d8a03b' },
  foreman: { shirt: '#d8803b', hair: '#333333', skin: '#c68a5a', hat: '#ffd400' },
  pool: { shirt: '#6b3d6b', hair: '#bbbbbb', skin: '#f6d2b0', glasses: true },
  archive: { shirt: '#5a5a3b', hair: '#6b3d1f', skin: '#f1c39b' },
  stock: { shirt: '#b8603a', hair: '#e0c060', skin: '#f6d2b0', cap: '#3b5a8a' },
  disk: { shirt: '#4a7a8a', hair: '#2b1a10', skin: '#c68a5a', glasses: true }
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
// who sits where: pods of four desks back to back (the back pair face you, the front pair have their backs to you)
const PODS = [
  [1.4, 1.3, ['website', 'logo', 'name', 'summary']],
  [5.4, 1.3, ['contact', 'laptop', 'pool', 'archive']],
  [9.4, 1.3, ['stock', 'ready', 'pipeline', 'disk']],
  [1.4, 6.2, ['copy', 'fact', 'voice', 'sound']],
  [5.4, 6.2, ['graphics', 'editor', 'ship', 'account']],
  [9.4, 6.2, ['manager', 'foreman']]
];
const ST = [];
for (const [pi, pj, ids] of PODS) ids.forEach((id, k) => {
  const i0 = pi + (k % 2);
  ST.push(k < 2
    ? { id, face: 'front', pi: i0 + 0.22, pj: pj + 0.5, desk: [i0 + 0.04, pj + 0.78, 0.92, 0.62], mon: [i0 + 0.6, pj + 0.84, 0.32, 0.28], lamp: [i0 + 0.14, pj + 1.28] }
    : { id, face: 'back', pi: i0 + 0.5, pj: pj + 2.4, desk: [i0 + 0.04, pj + 1.42, 0.92, 0.62], mon: [i0 + 0.3, pj + 1.5, 0.4, 0.34], lamp: [i0 + 0.86, pj + 1.56] });
});
ST.push({ id: 'opus', face: 'front', pi: 6.1, pj: 9.85, desk: [5.5, 10.15, 1.9, 0.7], mon: [6.6, 10.25, 0.4, 0.3], lamp: [5.65, 10.7] });
for (const s of ST) {
  s.title = TITLES[s.id]; s.look = LOOK[s.id];
  [s.x, s.y] = P(s.pi, s.pj).map(Math.round);
  s.key = s.face === 'front' ? s.desk[0] + s.desk[2] / 2 + s.desk[1] + s.desk[3] : s.pi + s.pj;   // draw order, back to front
}
ST.sort((a, b) => a.key - b.key);
const BY = Object.fromEntries(ST.map((s) => [s.id, s]));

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
  const world = document.createElement('canvas'); world.width = W; world.height = H;
  const wctx = world.getContext('2d');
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
    N.running = running;
    prev = N; S = N; okAt = Date.now(); err = '';
    if (openId) showSheet(openId);
  }

  function pop(id, txt) { const s = BY[id]; if (s) pops.push({ x: s.x, y: s.y - 40, txt, t0: performance.now() }); }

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
  function stop() { alive = false; clearTimeout(pollTimer); clearInterval(pillTimer); ro.disconnect(); }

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
          let hit = null, best = 20;
          for (const s of ST) { const d = Math.hypot(wx - s.x, (wy - (s.y - 14)) * 0.8); if (d < best) { best = d; hit = s; } }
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
    day: { win: '#ffe3a0', slat: '#eec27a', beam: 'rgba(255,226,160,0.13)', dim: 0 },
    dusk: { win: '#ffb070', slat: '#e48d58', beam: 'rgba(255,170,110,0.13)', dim: 0.12 },
    night: { win: '#34427e', slat: '#28336a', beam: 'rgba(140,160,255,0.05)', dim: 0.3 }
  };
  function timeOfDay() { const h = new Date().getHours() + new Date().getMinutes() / 60; return h < 6 || h >= 20 ? 'night' : h < 8 || h >= 17 ? 'dusk' : 'day'; }
  const WINL = [[2.3, 3.9], [7.0, 8.6]], WINR = [[9.2, 10.8]], WZ = [26, 70];
  // sunbeams: each window's light falls across the floor (left windows throw it right, the right window throws it down-left)
  const LK = 1 / 15;
  const BEAMS = [
    ...WINL.map(([j0, j1]) => hull([[j0, WZ[0]], [j0, WZ[1]], [j1, WZ[0]], [j1, WZ[1]]].flatMap(([j, z]) => [P(0, j, z), P(z * LK, j + z * LK * 0.3, 0)]))),
    ...WINR.map(([i0, i1]) => hull([[i0, WZ[0]], [i0, WZ[1]], [i1, WZ[0]], [i1, WZ[1]]].flatMap(([i, z]) => [P(i, 0, z), P(i + z * LK * 0.3, z * LK, 0)])))
  ];

  // ------------------------------------------------ the room (redrawn every minute: the light and the wall clock)
  let bgAt = 0, tod = 'day';
  const BOOK = ['#b8402e', '#2f6a8a', '#d8a03b', '#3f7a45', '#7a3f8a', '#e6d6b0', '#a05030', '#2a4a6a', '#c8705a'];
  function shelf(side, a0, a1) {
    const d = 0.42, h = 58, L = side === 'L';
    if (L) box(0, a0, 0, d, a1 - a0, h, '#8a5530', '#4e2d17', '#6b3f20'); else box(a0, 0, 0, a1 - a0, d, h, '#8a5530', '#6b3f20', '#4e2d17');
    const face = (b0, b1, z0, z1, col) => (L ? wallL(b0, b1, z0, z1, col, d) : wallR(b0, b1, z0, z1, col, d));
    const at = (a, z) => (L ? P(d, a, z) : P(a, d, z));
    face(a0 + 0.05, a1 - 0.05, 3, h - 3, '#3a2112');   // the dark inside
    for (let z = 4; z + 12 <= h; z += 13) {
      let a = a0 + 0.08, k = Math.floor(a0 * 41 + z * 3 + (L ? 0 : 500));
      while (a < a1 - 0.08) {
        if (hsh(k) > 0.86) { a += 3 / 16; k++; continue; }   // a gap on the shelf
        const bw = 2 + ((hsh(k + 1) * 2) | 0), bh = 7 + ((hsh(k + 2) * 4) | 0), col = BOOK[(hsh(k + 3) * BOOK.length) | 0];
        for (let s = 0; s < bw && a < a1 - 0.08; s++, a += 1 / 16) { const [x, y] = at(a, z); R(rnd(x), rnd(y) - bh, 1, bh, s === 0 ? shade(col, 0.72) : s === bw - 1 ? shade(col, 1.15) : col); }
        k++;
      }
      face(a0 + 0.05, a1 - 0.05, z - 2, z, '#8a5a30');   // the plank
    }
  }
  function drawBg() {
    c = bgctx; bgAt = Date.now(); tod = timeOfDay(); const L = LIGHT[tod];
    R(0, 0, W, H, '#140f22');
    // the floor slab and its big warm tiles
    poly([P(0, NJ, 0), P(NI, NJ, 0), P(NI, NJ, -9), P(0, NJ, -9)], '#5e3519');
    poly([P(NI, 0, 0), P(NI, NJ, 0), P(NI, NJ, -9), P(NI, 0, -9)], '#4a2912');
    for (let i = 0; i < NI; i++) for (let j = 0; j < NJ; j++) {
      const odd = (i + j) % 2;
      poly([P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], odd ? '#b06c36' : '#c58242');
      poly([P(i + 0.1, j + 0.1), P(i + 0.9, j + 0.1), P(i + 0.9, j + 0.9), P(i + 0.1, j + 0.9)], odd ? '#b8743b' : '#cd8b4a');
    }
    // the two walls, panelled, with a skirting board and a cap on top
    wallL(0, NJ, 0, WALLH, '#3a3058'); wallR(0, NI, 0, WALLH, '#2e2749');
    for (let j = 1; j < NJ; j++) wallL(j - 0.03, j + 0.03, 6, WALLH, '#332a4e');
    for (let i = 1; i < NI; i++) wallR(i - 0.03, i + 0.03, 6, WALLH, '#29223f');
    wallL(0, NJ, 0, 6, '#5a3322'); wallR(0, NI, 0, 6, '#4a2a1c');
    wallL(0, NJ, 5, 6, '#7a4a30'); wallR(0, NI, 5, 6, '#6a3f28');
    poly([P(-0.3, -0.3, WALLH), P(0, -0.3, WALLH), P(0, NJ, WALLH), P(-0.3, NJ, WALLH)], '#5b4d84');
    poly([P(-0.3, -0.3, WALLH), P(NI, -0.3, WALLH), P(NI, 0, WALLH), P(0, 0, WALLH)], '#54477a');
    poly([P(-0.3, NJ, WALLH), P(0, NJ, WALLH), P(0, NJ, -9), P(-0.3, NJ, -9)], '#221b36');
    poly([P(NI, -0.3, WALLH), P(NI, 0, WALLH), P(NI, 0, -9), P(NI, -0.3, -9)], '#1b152c');
    // windows with blinds
    const win = (side, a0, a1) => {
      const f = side === 'L' ? wallL : wallR, m = (a0 + a1) / 2;
      f(a0 - 0.14, a1 + 0.14, WZ[0] - 4, WZ[1] + 4, '#6b4a2e');
      f(a0, a1, WZ[0], WZ[1], L.win);
      for (let z = WZ[0] + 3; z < WZ[1]; z += 4) f(a0, a1, z, z + 1, L.slat);
      f(m - 0.04, m + 0.04, WZ[0], WZ[1], '#6b4a2e');
      f(a0 - 0.22, a1 + 0.22, WZ[0] - 6, WZ[0] - 3, '#9a6a44');
    };
    for (const [a0, a1] of WINL) win('L', a0, a1);
    for (const [a0, a1] of WINR) win('R', a0, a1);
    // bookshelves
    for (const [a0, a1] of [[0.5, 1.9], [4.4, 6.6], [9.4, 11.7]]) shelf('L', a0, a1);
    for (const [a0, a1] of [[0.6, 2.6], [6.3, 8.6], [11.2, 12.8]]) shelf('R', a0, a1);
    // the whiteboard: a bar chart and a pie
    wallR(3.0, 5.8, 28, 68, '#8e8e9c', 0.02); wallR(3.08, 5.72, 30, 66, '#f4f1e8', 0.03);
    [10, 15, 12, 21, 18, 27].forEach((hb, k) => wallR(3.3 + k * 0.22, 3.44 + k * 0.22, 35, 35 + hb, ['#d85a4a', '#3b7dd8', '#e0b030'][k % 3], 0.04));
    { const [x, y] = P(5.25, 0.04, 54); disc(x, y, 7, '#3b7dd8'); c.fillStyle = '#d85a4a'; for (let dy = -7; dy <= 0; dy++) c.fillRect(rnd(x), rnd(y) + dy, rnd(Math.sqrt(49 - dy * dy)) + 1, 1); disc(x - 2, y + 2, 1, '#f4f1e8'); }
    wallR(3.2, 5.6, 26, 28, '#6a6a76', 0.08);
    // the wall clock shows the real time
    { const [x, y] = P(7.45, 0.04, 74), d = new Date(), hr = ((d.getHours() % 12) + d.getMinutes() / 60) / 12, mn = d.getMinutes() / 60;
      disc(x, y, 6, '#3a2a1c'); disc(x, y, 5, '#f4efe0');
      for (let k = 0; k <= 4; k++) { R(rnd(x + Math.sin(mn * 6.283) * k), rnd(y - Math.cos(mn * 6.283) * k), 1, 1, '#222'); if (k < 3) R(rnd(x + Math.sin(hr * 6.283) * k), rnd(y - Math.cos(hr * 6.283) * k), 1, 1, '#b8402e'); } }
    // a rug under the lead's desk
    poly([P(5.1, 9.3), P(7.9, 9.3), P(7.9, 11.6), P(5.1, 11.6)], '#7a2e3a');
    poly([P(5.25, 9.45), P(7.75, 9.45), P(7.75, 11.45), P(5.25, 11.45)], '#a8504a');
    poly([P(5.4, 9.6), P(7.6, 9.6), P(7.6, 11.3), P(5.4, 11.3)], '#86343f');
  }

  // ------------------------------------------------ furniture and people
  function plant(i, j, tall) {
    box(i - 0.2, j - 0.2, 0, 0.4, 0.4, 9, '#c8704a', '#a4552f', '#86431f');
    const [x, y] = P(i, j, 9);
    if (tall) { R(rnd(x), rnd(y) - 14, 2, 14, '#6b4423'); for (const [dx, dy, r, col] of [[0, -30, 9, '#2f6a2c'], [-6, -22, 7, '#3f7a35'], [6, -24, 7, '#3f7a35'], [-2, -36, 6, '#56a046'], [3, -27, 5, '#56a046'], [-4, -28, 3, '#6cbc58']]) disc(x + dx, y + dy, r, col); }
    else for (const [dx, dy, r, col] of [[0, -6, 6, '#2f6a2c'], [-3, -8, 4, '#3f7a35'], [3, -9, 4, '#56a046'], [0, -11, 3, '#6cbc58']]) disc(x + dx, y + dy, r, col);
  }
  function desk([i, j, di, dj]) {
    box(i, j, 0, di, dj, 10, '#c97f42', '#9a5a2a', '#7a4420');
    const [x0, y0] = P(i + 0.1, j + dj, 7), [x1, y1] = P(i + di - 0.1, j + dj, 7);   // a drawer line on the front
    poly([[x0, y0], [x1, y1], [x1, y1 + 1], [x0, y0 + 1]], '#7e4622');
  }
  function monitor(s, t, on) {
    const [i, j, di, dj] = s.mon;
    box(i + di * 0.3, j + dj * 0.3, 10, di * 0.4, dj * 0.4, 1, '#cfc2a0', '#b3a582', '#9a8c6a');   // the stand
    box(i, j, 11, di, dj, 10, '#efe4c8', '#d8cba8', '#bcad88');
    if (s.face !== 'back') return;   // only the front pair's screens face the room
    const je = j + dj, e = 0.05;
    poly([P(i + e, je, 19.5), P(i + di - e, je, 19.5), P(i + di - e, je, 12.5), P(i + e, je, 12.5)], on ? '#2fbf6a' : '#0e1f17');
    if (on) for (let r = 0; r < 3; r++) {
      const len = (di - 3 * e) * (0.35 + 0.6 * hsh(r + ((t * 3) | 0) + s.x));
      poly([P(i + 2 * e, je, 18 - r * 2), P(i + 2 * e + len, je, 18 - r * 2), P(i + 2 * e + len, je, 17 - r * 2), P(i + 2 * e, je, 17 - r * 2)], '#c8ffd8');
    } else if (((t * 0.7 + s.x) | 0) % 3 === 0) { const [x, y] = P(i + di * 0.5, je, 16); R(rnd(x), rnd(y), 1, 1, '#2f6a4a'); }
  }
  function lamp([i, j], on) {
    const [x0, y0] = P(i, j, 10), x = rnd(x0), y = rnd(y0);
    R(x - 2, y - 1, 5, 2, '#4a3418'); R(x, y - 8, 1, 7, '#8a6a30');
    R(x - 2, y - 11, 6, 3, on ? '#e8b448' : '#9a7a3a'); R(x - 1, y - 12, 4, 1, on ? '#f6d070' : '#b89048');
    if (on) R(x - 1, y - 8, 4, 1, '#fff4b8');
  }
  function keyboard(s) { const [mi, mj, mdi, mdj] = s.mon; box(mi, mj + mdj + 0.08, 10, mdi, 0.14, 1, '#ddd4bc', '#c2b89c', '#a89e82'); }
  function chairBase(x, y) { R(x - 1, y - 7, 2, 4, '#1c1a22'); R(x - 5, y - 3, 11, 2, '#26232f'); R(x - 5, y - 1, 2, 1, '#111'); R(x + 4, y - 1, 2, 1, '#111'); R(x, y, 2, 1, '#111'); }
  function accessories(L, x, y, front) {   // x, y: top-left of the 7x7 head
    if (L.phones) { R(x - 1, y - 2, 9, 1, '#222'); R(x - 2, y + 2, 2, 3, '#333'); R(x + 7, y + 2, 2, 3, '#333'); }
    if (L.cap) { R(x - 1, y - 2, 9, 3, L.cap); if (front) R(x - 1, y + 1, 9, 1, shade(L.cap, 0.7)); }
    if (L.beret) { R(x - 1, y - 2, 8, 2, L.beret); R(x + 1, y - 3, 5, 1, L.beret); }
    if (L.hat) { R(x - 1, y - 3, 9, 4, L.hat); R(x - 2, y + 1, 11, 1, shade(L.hat, 0.8)); }
  }
  function person(s, t, on) {
    const L = s.look, x = s.x, y = s.y, dk = shade(L.shirt, 0.78), ph = (t * 7 + s.x) | 0;
    if (s.face === 'front') {
      R(x - 5, y - 23, 11, 14, '#26232f'); R(x - 5, y - 23, 11, 1, '#3d3a4a');   // the chair back behind them
      R(x - 4, y - 16, 9, 9, L.shirt); R(x + 3, y - 16, 2, 9, dk); R(x - 4, y - 16, 9, 1, shade(L.shirt, 1.12));
      if (L.tie) R(x, y - 15, 1, 6, L.tie);
      R(x - 6, y - 15, 2, 6, L.shirt); R(x + 5, y - 15, 2, 6, dk);
      if (on) { R(x - 6, y - 10 - (ph % 2), 2, 2, L.skin); R(x + 5, y - 10 - ((ph + 1) % 2), 2, 2, L.skin); }
      const hx = x - 3, hy = on ? y - 24 + (((t * 0.6 + s.x) | 0) % 5 === 0 ? 1 : 0) : y - 20;   // asleep: head nodded down
      R(x - 1, hy + 7, 3, 1, shade(L.skin, 0.85));
      R(hx, hy, 7, 7, L.skin); R(hx, hy - 1, 7, on ? 3 : 4, L.hair); R(hx - 1, hy, 1, 4, L.hair); R(hx + 7, hy, 1, 4, L.hair);
      if (on) {
        if (L.glasses) { R(hx + 1, hy + 3, 5, 1, '#222'); R(hx + 1, hy + 3, 2, 2, '#222'); R(hx + 4, hy + 3, 2, 2, '#222'); }
        else if (((t * 0.9 + s.x * 0.37) % 4) < 0.12) { R(hx + 2, hy + 4, 1, 1, '#2a1e1a'); R(hx + 4, hy + 4, 1, 1, '#2a1e1a'); }   // a blink
        else { R(hx + 2, hy + 3, 1, 2, '#1d1a22'); R(hx + 4, hy + 3, 1, 2, '#1d1a22'); }
        R(hx + 3, hy + 6, 1, 1, shade(L.skin, 0.75));
      } else { R(hx + 1, hy + 5, 2, 1, '#3a2a22'); R(hx + 4, hy + 5, 2, 1, '#3a2a22'); }
      accessories(L, hx, hy, true);
      if (L.spark && on && ((t * 2) | 0) % 2) { const sx = hx + 10, sy = hy - 4; R(sx, sy - 2, 1, 5, '#ff9a6a'); R(sx - 2, sy, 5, 1, '#ff9a6a'); }
    } else {
      chairBase(x, y);
      const sh = on ? ph % 2 : 0, slump = on ? 0 : 3;
      R(x - 5, y - 17 + slump, 11, 9, L.shirt); R(x - 5, y - 17 + slump, 1, 9, dk); R(x + 5, y - 17 + slump, 1, 9, dk);
      R(x - 6 + sh, y - 15 + slump, 2, 5, L.shirt); R(x + 5 - sh, y - 15 + slump, 2, 5, dk);
      const hx = x - 3 + (on ? 0 : 1), hy = y - 25 + slump + (on ? 0 : 1);
      R(x - 1, hy + 7, 3, 1, L.skin);
      R(hx, hy, 7, 7, L.hair); R(hx + 1, hy + 6, 5, 1, shade(L.hair, 0.8)); R(hx - 1, hy + 3, 1, 2, L.skin); R(hx + 7, hy + 3, 1, 2, L.skin);
      R(hx + 1, hy, 4, 1, shade(L.hair, 1.25));
      accessories(L, hx, hy, false);
      R(x - 5, y - 15, 11, 8, '#26232f'); R(x - 5, y - 15, 11, 1, '#3d3a4a'); R(x - 5, y - 8, 11, 1, '#1a1820');   // the chair back in front of them
    }
  }
  function seat(s, t) {
    const on = awake(s);
    if (s.face === 'front') { person(s, t, on); desk(s.desk); monitor(s, t, on); lamp(s.lamp, on); }
    else { desk(s.desk); monitor(s, t, on); keyboard(s); lamp(s.lamp, on); person(s, t, on); }
  }
  function coffeeCorner(t) {
    box(10.3, 10.5, 0, 2.4, 0.6, 12, '#c97f42', '#9a5a2a', '#7a4420');
    box(10.5, 10.6, 12, 0.5, 0.35, 12, '#3a3a44', '#2a2a32', '#1f1f26');   // the coffee machine
    { const [x, y] = P(10.75, 10.95, 16); R(rnd(x), rnd(y), 2, 3, '#6b3a1a'); R(rnd(x) - 1, rnd(y) - 6, 1, 1, '#ff5040'); }
    for (const k of [0, 1, 2]) { const [x, y] = P(11.4 + k * 0.3, 10.8, 12); R(rnd(x), rnd(y) - 3, 3, 3, '#f4efe0'); R(rnd(x) + 3, rnd(y) - 2, 1, 1, '#f4efe0'); }
    if (S.job) for (let k = 0; k < 3; k++) { const p = (t * 0.4 + k / 3) % 1, [x, y] = P(10.75, 10.75, 26 + p * 12); c.globalAlpha = 0.5 * (1 - p); R(rnd(x + Math.sin(p * 9 + k) * 2), rnd(y), 2, 2, '#e8e4f4'); c.globalAlpha = 1; }
    box(12.3, 9.6, 0, 0.42, 0.42, 16, '#e8eef4', '#c8d0da', '#aab4c0');   // the water cooler
    box(12.36, 9.66, 16, 0.3, 0.3, 10, '#8ec8f0', '#6aaee0', '#4a8ec8');
  }
  const PLANTS = [[0.55, 0.55, true], [0.6, 11.4, true], [12.5, 0.6, true], [4.75, 5.1, false], [8.75, 5.1, false], [12.6, 11.5, true]];
  // everything that stands on the floor, back to front
  const PROPS = [
    ...ST.map((s) => ({ key: s.key, draw: (t) => seat(s, t) })),
    ...PLANTS.map(([i, j, tall]) => ({ key: i + j, draw: () => plant(i, j, tall) })),
    { key: 21.6, draw: coffeeCorner }
  ].sort((a, b) => a.key - b.key);

  const awake = (s) => { const x = S.st[s.id]; return !!(x && x.on) || ((s.id === 'stock' || s.id === 'disk') && !!S.running && S.up); };

  // ------------------------------------------------ the frame loop
  let lastDraw = 0;
  function frameLoop(ts) {
    if (!alive) return;
    requestAnimationFrame(frameLoop);
    if (document.hidden || ts - lastDraw < 50) return;
    lastDraw = ts;
    const t = ts / 1000;
    if (Date.now() - bgAt > 60000) drawBg();
    c = wctx;
    c.drawImage(bg, 0, 0);
    for (const p of PROPS) p.draw(t);
    // sunbeams and drifting dust
    c.globalCompositeOperation = 'lighter';
    c.fillStyle = LIGHT[tod].beam;
    for (const b of BEAMS) poly(b, LIGHT[tod].beam);
    if (tod !== 'night') for (let k = 0; k < 14; k++) { const b = BEAMS[k % BEAMS.length], q = b[(k * 3) % b.length], r = b[(k * 5 + 2) % b.length], f = hsh(k), drift = (t * 0.03 + hsh(k + 7)) % 1; R(rnd(q[0] + (r[0] - q[0]) * f + Math.sin(t * 0.5 + k) * 4), rnd(q[1] + (r[1] - q[1]) * drift), 1, 1, 'rgba(255,240,200,0.5)'); }
    c.globalCompositeOperation = 'source-over';
    // evening and night: the room dims and the desk lamps and screens of whoever is working glow
    const dim = LIGHT[tod].dim + (S.ok && !S.up ? 0.3 : 0);
    if (dim) { c.fillStyle = `rgba(10,8,30,${dim})`; c.fillRect(0, 0, W, H); }
    c.globalCompositeOperation = 'lighter';
    for (const s of ST) {
      if (!awake(s)) continue;
      const [lx, ly] = P(s.lamp[0], s.lamp[1], 18), g1 = c.createRadialGradient(lx, ly, 1, lx, ly, 26);
      g1.addColorStop(0, 'rgba(255,190,100,0.18)'); g1.addColorStop(1, 'rgba(255,200,110,0)'); c.fillStyle = g1; c.fillRect(lx - 26, ly - 26, 52, 52);
      if (s.face === 'back') { const [mx, my] = P(s.mon[0] + s.mon[2] / 2, s.mon[1] + s.mon[3], 16), g2 = c.createRadialGradient(mx, my, 1, mx, my, 14); g2.addColorStop(0, 'rgba(80,255,150,0.14)'); g2.addColorStop(1, 'rgba(80,255,150,0)'); c.fillStyle = g2; c.fillRect(mx - 14, my - 14, 28, 28); }
    }
    c.globalCompositeOperation = 'source-over';
    // the sleepers' Zs
    for (const s of ST) {
      if (awake(s)) continue;
      for (let k = 0; k < 2; k++) { const p = (t * 0.35 + k / 2 + hsh(s.x) ) % 1; c.globalAlpha = Math.min(1, (1 - p) * 1.6); text('Z', rnd(s.x + 5 + p * 7), rnd(s.y - 30 - p * 14), '#e8e4f4'); c.globalAlpha = 1; }
    }
    // pop-ups when a stage finishes
    pops = pops.filter((p) => ts - p.t0 < 2600);
    for (const p of pops) { const k = (ts - p.t0) / 2600; c.globalAlpha = 1 - k * k; R(rnd(p.x - tw(p.txt) / 2 - 2), rnd(p.y - k * 18 - 2), tw(p.txt) + 4, 9, '#1f1a2e'); text(p.txt, rnd(p.x - tw(p.txt) / 2), rnd(p.y - k * 18), '#ffec27'); c.globalAlpha = 1; }
    // to the screen
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#140f22'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false;
    const k = zoom * dpr;
    ctx.drawImage(world, Math.round(-camX * k), Math.round(-camY * k), Math.round(W * k), Math.round(H * k));
    // name tags over whoever is working, drawn sharp at screen resolution
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font = '600 11px system-ui, -apple-system, Segoe UI, sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
    for (const s of ST) {
      if (!awake(s)) continue;
      const txt = TAG[s.id], w = Math.ceil(ctx.measureText(txt).width) + 12, sx = Math.round((s.x + 0.5 - camX) * zoom), sy = Math.round((s.y - 30 - camY) * zoom) - 12;
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(sx - w / 2 + 1, sy - 8, w, 18);
      ctx.fillStyle = '#2a2340'; ctx.fillRect(sx - w / 2 - 1, sy - 10, w + 2, 20);
      ctx.fillStyle = '#fbf8f0'; ctx.fillRect(sx - w / 2, sy - 9, w, 18);
      ctx.beginPath(); ctx.moveTo(sx - 4, sy + 9); ctx.lineTo(sx + 4, sy + 9); ctx.lineTo(sx, sy + 13); ctx.closePath(); ctx.fillStyle = '#fbf8f0'; ctx.fill();
      ctx.fillStyle = '#1f1a2e'; ctx.fillText(txt, sx, sy + 0.5);
    }
  }
  drawBg();
  requestAnimationFrame(frameLoop);
  poll();

  return { update, setView(z, x, y) { zoom = z; camX = x; camY = y; clampCam(); fitted = true; }, show: showSheet, stop };
}
