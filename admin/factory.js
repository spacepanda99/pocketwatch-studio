// Pocket Watch admin: the live factory (Factory diagram tab; the user's design, 2026-12-03).
// A pixel-art factory hall seen from above at an angle (roof and front wall cut away), one workspace per job.
// Every screen, sign and light shows what the factory PC is really doing, read from the admin-only pwAdmin
// `factoryLive` action, polled while this tab is open and in front, and stopped after 15 minutes without a touch
// (Firestore reads cost money). A forklift carries the job to whoever is working on it; the truck leaves the
// dock when an ad ships.
// Pinch or wheel to zoom, drag to pan, double-tap to zoom in, tap a workspace to read everything it shows.
// This repo is public: the scene only. No tool names, rules or business data live in this file.

// The hall: u runs along the building (right), v runs toward the viewer (down-left), z is up.
// Faces that look at the viewer are drawn flat, so each workspace is a flat "stage" standing on its own bay.
const W = 1160, H = 830, OX = 330, OY = 300, KX = 0.3, KY = 0.5;
const COLW = 124, PITCH = 190, AISLE = 18, LEN = 6 * COLW + 50, DEP = 960, WALL = 120;   // a side aisle runs down the left
const P = (u, v, z = 0) => [OX + u - v * KX, OY + v * KY - z];
const rowV = (r) => r * PITCH + 30;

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
  archive: { shirt: '#5a5a3b', hair: '#6b3d1f', skin: '#f1c39b' }
};
// id, row, column, span, kind, title, prop
const ST = [
  ['opus', 0, 0, 1, 'desk', 'THE LEAD - OPUS', 'plant'],
  ['manager', 0, 1, 2, 'window', 'MANAGER - CLAUDE HAIKU'],
  ['pool', 0, 3, 1, 'desk', 'LIBRARIAN', 'cabinet'],
  ['archive', 0, 4, 1, 'desk', 'ARCHIVIST', 'boxes'],
  ['disk', 0, 5, 1, 'tank', 'DISK SPACE'],
  ['website', 1, 0, 1, 'desk', 'SCOUT', 'books'],
  ['logo', 1, 1, 1, 'desk', 'LOGO INSPECTOR', 'lamp'],
  ['name', 1, 2, 1, 'desk', 'NAME COACH', 'mic'],
  ['summary', 1, 3, 1, 'desk', 'RESEARCHER', 'books'],
  ['contact', 1, 4, 1, 'desk', 'CONTACT FINDER', 'phone'],
  ['laptop', 1, 5, 1, 'desk', 'FIELD TEAM', 'radio'],
  ['stock', 2, 0, 1, 'shelves', 'STOCK'],
  ['ready', 2, 1, 1, 'desk', 'STOCK CLERK', 'boxes'],
  ['pipeline', 2, 2, 1, 'desk', 'DISPATCHER', 'phone'],
  ['copy', 2, 3, 1, 'desk', 'COPYWRITER', 'papers'],
  ['fact', 2, 4, 1, 'desk', 'FACT-CHECKER', 'stamp'],
  ['coffee', 2, 5, 1, 'coffee', 'BREAK ROOM'],
  ['voice', 3, 0, 2, 'booth', 'VOICE BOOTH'],
  ['sound', 3, 2, 1, 'mixer', 'SOUND ENGINEER'],
  ['graphics', 3, 3, 1, 'easel', 'GRAPHICS ARTIST'],
  ['editor', 3, 4, 1, 'desk', 'EDITOR', 'reel'],
  ['account', 3, 5, 1, 'jar', 'ACCOUNTANT'],
  ['foreman', 4, 0, 1, 'desk', 'FOREMAN', 'clip'],
  ['ship', 4, 4, 2, 'dock', 'SHIPPING DOCK']
].map(([id, r, col, span, kind, title, prop]) => {
  const u0 = 40 + col * COLW + 8, bay = span * COLW - 16, v0 = rowV(r), w = span === 1 ? 96 : 194;
  const [x, fl] = P(u0 + (bay - w) / 2, v0 + 50);
  return { id, r, col, span, kind, title, prop, u0, bay, v0, x: Math.round(x), y: Math.round(fl) - 102, w, look: LOOK[id] };
});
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
    <p class="fl-hint">Pinch to zoom · drag to look around · tap someone to read their screen</p>
    <div class="fl-sheet" hidden><button type="button" class="fl-x" aria-label="Close">✕</button><div class="fl-in"></div></div>`;
  const canvas = host.querySelector('canvas'), ctx = canvas.getContext('2d');
  const pill = host.querySelector('.fl-pill span'), dot = host.querySelector('.fl-pill i'), sheet = host.querySelector('.fl-sheet');
  const world = document.createElement('canvas'); world.width = W; world.height = H;
  const wctx = world.getContext('2d');
  const bg = document.createElement('canvas'); bg.width = W; bg.height = H;
  const bgctx = bg.getContext('2d');

  let seen = false, S = emptyState(), prev = null, pops = [], okAt = 0, err = '', lastTouch = Date.now(), polls = 0, pollTimer = 0, alive = true, slept = false;
  const truck = { x: 0, phase: 'park', t0: 0 };
  const fk = { u: BY.ship.u0 + 60, v: BY.ship.v0 + 160 };   // the forklift, in hall units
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
    set('coffee', [{ t: '', c: D }]);

    N.headline = !up ? 'PC OFFLINE' : N.paused ? 'PAUSED' : job ? (job.type === 'pool' ? 'REBUILDING THE POOL' : 'MAKING: ' + (job.label || job.type)) : running ? 'LEADS: ' + LEAD_NAMES[running] : 'READY FOR WORK';
    N.carry = act || running || (job && job.type === 'pool' ? 'pool' : 'ship');
    N.pkg = live;
    N.running = running;
    prev = N; S = N; okAt = Date.now(); err = '';
    if (openId) showSheet(openId);
  }

  function pop(id, txt) { const s = BY[id]; if (s) pops.push({ x: s.x + s.w / 2, y: s.y + 62, txt, t0: performance.now() }); }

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
    if (!s || id === 'coffee') return;
    openId = id;
    const status = !S.ok ? 'Connecting…' : x.on ? 'Working now' : x.sleepy ? 'Resting' : 'Waiting';
    const lines = (x.full && x.full.length ? x.full : x.rows.map((r) => r.t)).filter(Boolean);
    sheet.querySelector('.fl-in').innerHTML = `<h2>${escH(s.title)}</h2><p class="fl-desc">${escH(DESC[id] || '')}</p>
      <p class="fl-status ${x.on ? 'on' : ''}">${escH(status)}</p>
      ${id === 'voice' ? `<p class="fl-desc">${escH(S.ticker)}</p>` : ''}
      ${id === 'manager' && S.stamp ? `<p class="fl-desc">${escH(S.stamp.what)}: ${escH(S.stamp.v)}</p>` : ''}
      <pre>${lines.length ? lines.map(escH).join('\n') : 'Nothing yet.'}</pre>`;
    sheet.hidden = false;
  }
  sheet.querySelector('.fl-x').onclick = () => { sheet.hidden = true; openId = null; };

  // ------------------------------------------------ camera: pan, pinch, wheel
  let cw = 1, ch = 1, dpr = 1, zoom = 1, camX = 0, camY = 0, fitted = false;
  const minZoom = () => Math.min(cw / W, ch / H) * 0.9, maxZoom = 12;
  function clampCam() {
    const vw = cw / zoom, vh = ch / zoom;
    camX = vw >= W ? (W - vw) / 2 : Math.max(0, Math.min(W - vw, camX));
    camY = vh >= H ? (H - vh) / 2 : Math.max(0, Math.min(H - vh, camY));
  }
  function fit() { zoom = Math.min(cw / W, ch / H, 2); camX = 0; camY = 0; clampCam(); }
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
          const hit = [...ST].reverse().find((s) => wx >= s.x - 4 && wx < s.x + s.w + 4 && wy >= s.y && wy < s.y + 124);   // front-most first
          if (hit && hit.id !== 'coffee') showSheet(hit.id); else { sheet.hidden = true; openId = null; }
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

  // ------------------------------------------------ 3D helpers (crisp: rows and columns of pixels, no paths)
  const rnd = Math.round;
  // a flat patch on the ground or a roof: u0..u1 by v0..v1 at height z
  function quad(u0, u1, v0, v1, z, col) { for (let v = v0; v < v1; v += 2) { const [x, y] = P(u0, v, z); R(rnd(x), rnd(y), u1 - u0, 1, col); } }
  // a wall running toward the viewer (u fixed), h tall, from height z
  function wallV(u, v0, v1, z, h, col) { for (let v = v0; v <= v1; v++) { const [x, y] = P(u, v, z); R(rnd(x), rnd(y - h), 1, h, col); } }
  // a wall facing the viewer (v fixed)
  function wallU(u0, u1, v, z, h, col) { const [x, y] = P(u0, v, z); R(rnd(x), rnd(y - h), u1 - u0, h, col); }
  // a box: back-left-bottom corner (u, v, z), size du, dv, dh
  function box(u, v, z, du, dv, dh, top, front, side) { wallV(u + du, v, v + dv, z, dh, side); quad(u, u + du, v, v + dv, z + dh, top); wallU(u, u + du, v + dv, z, dh, front); }
  // the same, in screen pixels: the top of something whose front edge is at (x, y), n pixels deep
  function topFace(x, y, w, n, col) { for (let i = 0; i <= n; i++) R(x + rnd(i * 0.6), y - i, w, 1, col); }
  // a side going back from the column at x (top y, h tall), n pixels deep
  function sideBack(x, y, h, n, col) { for (let i = 0; i <= n; i++) R(x + rnd(i * 0.6), y - i, 1, h, col); }
  // a side coming toward the viewer from the column at x
  function sideFwd(x, y, h, n, col) { for (let i = 0; i <= n; i++) R(x - rnd(i * 0.6), y + i, 1, h, col); }

  // the billboard on the roof
  const BB = { x: 520, y: 92, w: 300, h: 50 };
  const STACKS = [[150, -70], [236, -70]];   // smokestacks (u, v) behind the back wall
  const stackTop = (i) => { const [x, y] = P(STACKS[i][0], STACKS[i][1]); return [rnd(x), rnd(y) - 230]; };
  const DOOR = [BY.ship.v0 - 10, BY.ship.v0 + 130];   // the dock door in the right wall

  // ------------------------------------------------ static background (redrawn every minute for the sky)
  let bgAt = 0;
  function drawBg() {
    c = bgctx; bgAt = Date.now();
    const h = new Date().getHours() + new Date().getMinutes() / 60;
    const night = h < 6 || h >= 20, dusk = !night && (h < 8 || h >= 17);
    const sky = night ? ['#0b1030', '#1b2250', '#141a3c'] : dusk ? ['#f0a070', '#6a70b8', '#8a7ab0'] : ['#7cc8f4', '#bfe6fb', '#a8d8f0'];
    const HZ = 200;   // the horizon
    for (let y = 0; y < HZ; y += 10) R(0, y, W, 10, y < 60 ? sky[0] : y < 140 ? sky[2] : sky[1]);
    if (night) for (let i = 0; i < 90; i++) R((i * 97) % W, (i * 53) % 150, 1, 1, i % 3 ? '#fff' : '#ffec9e');
    if (night) { R(1000, 24, 10, 10, '#f4f1d0'); R(1005, 24, 5, 5, sky[0]); } else { R(990, 20, 14, 14, '#ffe066'); R(993, 17, 8, 20, '#ffe066'); R(987, 23, 20, 8, '#ffe066'); }
    // far town
    const town = night ? '#20264a' : dusk ? '#6a5a7a' : '#8fb0c8';
    for (let i = 0; i < 40; i++) { const bw = 14 + ((i * 7) % 20), bh = 10 + ((i * 37) % 34), bx = (i * 61) % (W + 40) - 20; R(bx, HZ - bh, bw, bh, town); if (night) for (let k = 0; k < 3; k++) R(bx + 3 + k * 4, HZ - bh + 4 + ((i + k) % 3) * 5, 1, 1, '#ffd27a'); }
    // ground: grass, then the yard and the road
    const grass = night ? '#1f3326' : '#4f7a3e';
    R(0, HZ, W, H - HZ, grass);
    for (let i = 0; i < 260; i++) R((i * 89) % W, HZ + ((i * 47) % (H - HZ)), 2, 1, night ? '#2a4232' : '#5e8a48');
    quad(-60, LEN + 60, -100, DEP + 60, 0, night ? '#34343c' : '#77777f');           // the yard around the plant
    quad(LEN + 60, LEN + 600, DOOR[0] - 40, DOOR[1] + 40, 0, '#2e2e34');           // the road out of the dock
    for (let u = LEN + 80; u < LEN + 600; u += 40) quad(u, u + 20, (DOOR[0] + DOOR[1]) / 2 - 3, (DOOR[0] + DOOR[1]) / 2 + 3, 0, '#d8c050');

    // smokestacks and the water tower, behind the hall
    STACKS.forEach(([u, v], i) => {
      const [x, y] = P(u, v); const top = y - 230;
      R(rnd(x) - 2, rnd(top), 22, 230, '#7a3a2c'); R(rnd(x) + 14, rnd(top), 6, 230, '#5a2a20');
      for (let yy = top + 6; yy < y; yy += 14) R(rnd(x) - 2, rnd(yy), 22, 1, '#64302a');
      R(rnd(x) - 4, rnd(top), 26, 5, '#3a3a40'); for (const b of [20, 30]) R(rnd(x) - 2, rnd(top) + b, 22, 4, i ? '#e8e4d8' : '#c0392b');
    });
    // the hall floor: concrete with expansion joints
    quad(0, LEN, 0, DEP, 0, '#62656d');
    for (let v = 40; v < DEP; v += 40) quad(0, LEN, v, v + 2, 0, '#575a62');
    for (let u = 62; u < LEN; u += 62) for (let v = 0; v < DEP; v += 2) { const [x, y] = P(u, v); R(rnd(x), rnd(y), 1, 1, '#575a62'); }
    // bays, safety lines painted on the floor
    for (let r = 0; r < ZONES.length; r++) {
      const v0 = rowV(r);
      for (const s of ST.filter((q) => q.r === r)) { quad(s.u0, s.u0 + s.bay, v0, v0 + 128, 0, ZONES[r][1]); quad(s.u0, s.u0 + s.bay, v0 + 126, v0 + 128, 0, shade(ZONES[r][1], 0.7)); }
      quad(4, LEN - 4, v0 + 136, v0 + 140, 0, '#d8b23a');
      for (let u = 4; u < LEN - 4; u += 24) quad(u, u + 12, v0 + 136, v0 + 140, 0, '#2a2a2a');
    }
    // the back wall (we see its inside) with tall factory windows
    wallU(0, LEN, 0, 0, WALL, '#7a3a2e');
    for (let yy = 0; yy < WALL; yy += 4) { const [x, y] = P(0, 0, yy); for (let xx = (yy / 4) % 2 * 4; xx < LEN; xx += 8) R(rnd(x + xx), rnd(y - 3), 7, 3, '#86443a'); }
    for (let u = 20; u < LEN - 40; u += 62) { const [x, y] = P(u, 0, 112); R(rnd(x), rnd(y), 36, 40, '#2a2f3a'); R(rnd(x) + 2, rnd(y) + 2, 32, 36, night ? '#2a3560' : '#9fd0ee'); for (const k of [10, 21]) R(rnd(x) + 2 + k, rnd(y) + 2, 1, 36, '#2a2f3a'); R(rnd(x) + 2, rnd(y) + 19, 32, 1, '#2a2f3a'); }
    wallU(0, LEN, 0, 0, 6, '#4a2a24');
    // the sawtooth roof along the back: north-light glass on each tooth
    for (let u = 0; u < LEN; u += 62) {
      const [x0, y0] = P(u, 0, WALL);
      for (let k = 0; k <= 22; k++) for (let j = 0; j < 62; j++) R(rnd(x0 + j + k * 0.6), rnd(y0 - (30 * j) / 62 - k), 1, 1, k < 2 ? '#8a8e98' : '#6e727c');
      for (let j = 0; j < 62; j++) { const hh = rnd((30 * j) / 62); R(rnd(x0 + j), rnd(y0 - hh), 1, hh, '#5a5e68'); }
      sideBack(rnd(x0 + 62), rnd(y0 - 30), 30, 22, night ? '#3a5080' : '#a8dcf4');
    }
    // the billboard on the roof (headline drawn live)
    R(BB.x + 40, BB.y + BB.h, 3, 34, '#333'); R(BB.x + BB.w - 43, BB.y + BB.h, 3, 34, '#333');
    R(BB.x, BB.y, BB.w, BB.h, '#1a1626'); R(BB.x + 2, BB.y + 2, BB.w - 4, BB.h - 4, '#241e36');
    center('POCKET WATCH FACTORY', BB.x, BB.w, BB.y + 8, '#ffd27a', 2);
    // water tower and antenna on the roof
    { const [x, y] = P(40, 20, WALL); R(rnd(x) + 4, rnd(y) - 30, 2, 30, '#444'); R(rnd(x) + 26, rnd(y) - 30, 2, 30, '#444'); R(rnd(x), rnd(y) - 56, 32, 26, '#8a6a4a'); topFace(rnd(x), rnd(y) - 56, 32, 6, '#6a4a2a'); for (const b of [8, 18]) R(rnd(x), rnd(y) - 56 + b, 32, 2, '#6a4a2a'); }
    { const [x, y] = P(LEN - 30, 10, WALL); R(rnd(x), rnd(y) - 70, 2, 70, '#666'); R(rnd(x) - 5, rnd(y) - 50, 12, 1, '#666'); R(rnd(x) - 3, rnd(y) - 36, 8, 1, '#666'); }
    // the left wall (outside face, brick) with windows
    wallV(0, 0, DEP, 0, WALL, '#7a3428');
    for (let z = 2; z < WALL; z += 6) for (let v = (z / 6) % 2 * 10; v < DEP; v += 20) { const [x, y] = P(0, v, z); R(rnd(x), rnd(y) - 3, 4, 2, '#8a3d2e'); }
    for (let r = 0; r < ZONES.length; r++) wallV(0, rowV(r) + 30, rowV(r) + 110, 50, 44, night ? '#ffd27a' : '#2a3a4a');
    wallV(0, 0, DEP, WALL - 4, 4, '#5a2419');
    // the right wall: low, with the dock door
    wallV(LEN, 0, DOOR[0], 0, 18, '#6e3a30'); wallV(LEN, DOOR[1], DEP, 0, 18, '#6e3a30');
    wallV(LEN, DOOR[0], DOOR[0] + 6, 0, 70, '#555a64'); wallV(LEN, DOOR[1] - 6, DOOR[1], 0, 70, '#555a64');
    quad(LEN - 10, LEN + 40, DOOR[0], DOOR[1], 70, '#8a8f9c');   // the dock canopy
    for (let v = DOOR[0]; v < DOOR[1]; v += 8) { const [x, y] = P(LEN, v, 0); R(rnd(x), rnd(y) - 2, 3, 2, (v / 8) % 2 ? '#d8c050' : '#222'); }
    // the front wall is cut away: just its kerb
    box(0, DEP, 0, LEN, 8, 8, '#8a8a90', '#6a6a70', '#5a5a60');
  }

  function plate(s) { R(s.x + 4, s.y + 5, s.w - 8, 9, '#14121e'); R(s.x + 4, s.y + 13, s.w - 8, 1, '#000'); center(s.title, s.x + 4, s.w - 8, s.y + 7, '#d9cfae'); }
  // a sign on two posts (most bays) or a whole back wall (offices, studio, break room)
  function backing(s) {
    const { x, y, w } = s, wall = s.kind === 'window' || s.kind === 'booth' || s.kind === 'coffee' || s.id === 'opus';
    if (wall) {
      const col = s.kind === 'booth' ? '#2e2a3a' : s.kind === 'coffee' ? '#6a5a48' : '#4a4266';
      sideBack(x + w, y + 2, 100, 8, shade(col, 0.6)); topFace(x, y + 2, w, 8, shade(col, 0.8));
      R(x, y + 2, w, 100, col); R(x, y + 96, w, 6, shade(col, 0.7));
      if (s.kind !== 'coffee') { R(x + 2, y + 2, w - 4, 52, '#1c1a26'); }
    } else {
      for (const px of [x + 10, x + w - 12]) { R(px, y + 52, 2, 50, '#3a3a44'); R(px + 2, y + 52, 1, 50, '#22222a'); R(px - 2, y + 100, 6, 2, '#2a2a30'); }
      sideBack(x + w - 2, y + 2, 52, 4, '#111018'); topFace(x + 2, y + 2, w - 4, 4, '#3a3648');
      R(x + 2, y + 2, w - 4, 52, '#1c1a26'); R(x + 2, y + 53, w - 4, 1, '#0c0b12');
    }
  }
  function frame(x, y, w, h) { R(x - 2, y - 2, w + 4, h + 4, '#18181c'); R(x - 1, y - 1, w + 2, h + 2, '#34343c'); R(x, y, w, h, '#06140c'); }
  function chair(x, y) { R(x + 16, y + 74, 3, 14, '#2e2e36'); R(x + 16, y + 87, 15, 3, '#44444e'); topFace(x + 16, y + 87, 15, 3, '#55555f'); R(x + 22, y + 90, 2, 9, '#2e2e36'); R(x + 17, y + 99, 12, 2, '#222'); }
  function desk(x, y) { topFace(x + 34, y + 82, 56, 10, '#b57a48'); sideBack(x + 89, y + 83, 19, 10, '#5a3418'); R(x + 34, y + 82, 56, 3, '#9c6236'); R(x + 34, y + 85, 56, 1, '#6a3d1f'); R(x + 36, y + 86, 3, 16, '#7a4a2a'); R(x + 85, y + 86, 3, 16, '#7a4a2a'); R(x + 64, y + 86, 21, 9, '#7a4a2a'); R(x + 72, y + 90, 5, 1, '#c09060'); }
  function laptop(x, y) { R(x + 38, y + 80, 14, 2, '#8a8a94'); R(x + 51, y + 71, 2, 10, '#aaaab4'); }
  function mug(x, y) { R(x + 80, y + 77, 4, 5, '#e8e8e8'); R(x + 84, y + 78, 1, 3, '#e8e8e8'); }
  function staticStation(s) {
    const { x, y, w } = s;
    backing(s);
    if (s.kind !== 'coffee') plate(s);
    if (s.kind === 'desk' || s.kind === 'jar' || s.kind === 'mixer') {
      frame(x + 8, y + 18, 80, 32);
      chair(x, y); desk(x, y);
      if (s.kind === 'desk') { laptop(x, y); mug(x, y); }
      if (s.kind === 'mixer') { R(x + 36, y + 78, 52, 4, '#2a2a33'); R(x + 36, y + 77, 52, 1, '#55556a'); }
      if (s.kind === 'jar') { R(x + 38, y + 78, 12, 4, '#ddd'); R(x + 39, y + 79, 10, 1, '#555'); }
      const P = s.prop;
      if (P === 'books') { R(x + 58, y + 76, 14, 2, '#c0392b'); R(x + 59, y + 78, 12, 2, '#2e86c1'); R(x + 58, y + 80, 14, 2, '#27ae60'); }
      if (P === 'phone') { R(x + 60, y + 78, 10, 4, '#333'); R(x + 59, y + 76, 12, 2, '#222'); }
      if (P === 'mic') { R(x + 64, y + 72, 1, 10, '#777'); R(x + 63, y + 69, 3, 4, '#aaa'); R(x + 61, y + 81, 7, 1, '#555'); }
      if (P === 'papers') { R(x + 58, y + 79, 12, 3, '#f2f2e8'); R(x + 60, y + 77, 10, 2, '#e6e6d8'); }
      if (P === 'stamp') { R(x + 58, y + 80, 10, 2, '#8a1020'); }
      if (P === 'reel') { R(x + 59, y + 73, 9, 9, '#333'); R(x + 61, y + 75, 5, 5, '#777'); R(x + 63, y + 77, 1, 1, '#222'); }
      if (P === 'clip') { R(x + 60, y + 79, 8, 3, '#c8a060'); R(x + 61, y + 79, 6, 2, '#fff'); }
      if (P === 'plant') { R(x + 4, y + 92, 8, 10, '#a0522d'); R(x + 3, y + 84, 3, 8, '#2e8b57'); R(x + 7, y + 80, 3, 12, '#3cb371'); R(x + 10, y + 85, 3, 7, '#2e8b57'); }
      if (P === 'cabinet') { R(x + 4, y + 64, 12, 38, '#6b6b78'); for (let i = 0; i < 3; i++) { R(x + 5, y + 66 + i * 12, 10, 10, '#7d7d8c'); R(x + 9, y + 70 + i * 12, 3, 1, '#333'); } }
      if (P === 'boxes') { R(x + 4, y + 88, 12, 14, '#b07a45'); R(x + 6, y + 78, 9, 10, '#c08a55'); R(x + 9, y + 88, 2, 14, '#e0c080'); }
    }
    if (s.kind === 'window') {
      frame(x + 8, y + 18, 120, 32); frame(x + 140, y + 18, 46, 32);
      // a glass rail at the front of the office
      R(x + 96, y + 88, 90, 2, '#b8b8c4'); for (let i = 0; i <= 88; i += 22) R(x + 96 + i, y + 88, 2, 14, '#9a9aa8');
      // sofa, clock, art
      R(x + 10, y + 84, 44, 8, '#5a3a6a'); R(x + 10, y + 92, 44, 6, '#6e4a80'); R(x + 8, y + 86, 4, 12, '#4a2a5a'); R(x + 52, y + 86, 4, 12, '#4a2a5a'); R(x + 12, y + 98, 2, 4, '#222'); R(x + 50, y + 98, 2, 4, '#222');
      R(x + 22, y + 58, 22, 16, '#c8a060'); R(x + 24, y + 60, 18, 12, '#3a6ea5'); R(x + 24, y + 68, 18, 4, '#3cb371'); R(x + 34, y + 62, 4, 4, '#ffe066');
      R(x + 62, y + 92, 8, 10, '#a0522d'); R(x + 61, y + 82, 3, 10, '#2e8b57'); R(x + 65, y + 78, 3, 14, '#3cb371'); R(x + 68, y + 84, 3, 8, '#2e8b57');
    }
    if (s.kind === 'booth') {
      frame(x + 8, y + 18, 52, 16); frame(x + 70, y + 18, 116, 14);
      R(x + 4, y + 38, w - 8, 18, '#2a2a30'); R(x + 5, y + 39, w - 10, 16, '#3c3c46'); for (const bx of [x + 7, x + w - 9]) { R(bx, y + 41, 2, 2, '#888'); R(bx, y + 51, 2, 2, '#888'); }
      frame(x + 8, y + 42, 178, 12);
      // the booth
      sideFwd(x + 14, y + 60, 42, 22, '#241a30'); sideFwd(x + 121, y + 60, 42, 22, '#2e2240'); topFace(x + 14, y + 60, 108, 3, '#4a3a5a');
      R(x + 14, y + 60, 108, 42, '#1a1424'); R(x + 17, y + 63, 102, 39, '#3a2a4a');
      for (let yy = 0; yy < 36; yy += 6) for (let xx = 0; xx < 100; xx += 6) R(x + 18 + xx + ((yy / 6) % 2) * 3, y + 64 + yy, 3, 3, '#4a3660');
      R(x + 122, y + 64, 4, 38, '#6a5040'); R(x + 123, y + 82, 1, 3, '#e0c050');
      R(x + 72, y + 79, 1, 23, '#888'); R(x + 68, y + 101, 9, 1, '#666'); R(x + 66, y + 73, 2, 7, '#2a2a2a');
      R(x + 140, y + 70, 18, 28, '#222'); R(x + 142, y + 72, 14, 24, '#333'); R(x + 166, y + 88, 12, 2, '#7a4a2a'); R(x + 167, y + 90, 2, 12, '#5a3a20'); R(x + 175, y + 90, 2, 12, '#5a3a20');
    }
    if (s.kind === 'easel') {
      frame(x + 8, y + 18, 80, 32);
      R(x + 56, y + 86, 2, 16, '#7a4a2a'); R(x + 80, y + 86, 2, 16, '#7a4a2a'); R(x + 68, y + 86, 2, 16, '#6a3a1a'); R(x + 52, y + 84, 34, 2, '#7a4a2a');
      R(x + 62, y + 98, 14, 4, '#ddd'); R(x + 63, y + 99, 3, 2, '#c0392b'); R(x + 67, y + 99, 3, 2, '#2e86c1'); R(x + 71, y + 99, 3, 2, '#f1c40f');
    }
    if (s.kind === 'shelves') {
      frame(x + 8, y + 18, 80, 32);
      for (const yy of [72, 86, 100]) { topFace(x + 8, y + yy, 80, 8, '#7a5a3a'); R(x + 8, y + yy, 80, 2, '#8a6a4a'); }
      for (const px of [x + 8, x + 86]) { R(px, y + 58, 2, 44, '#6a4a2a'); sideBack(px + 1, y + 58, 2, 8, '#5a3a1a'); R(px + 5, y + 50, 2, 44, '#5a3a1a'); }
    }
    if (s.kind === 'tank') {
      frame(x + 8, y + 18, 80, 32);
      const ell = (cy, col) => { for (let i = -5; i <= 5; i++) { const hw = Math.round(22 * Math.sqrt(1 - (i / 5.5) ** 2)); R(x + 42 - hw, cy + i, hw * 2, 1, col); } };
      ell(y + 100, '#3a424e'); R(x + 20, y + 58, 44, 42, '#55606e'); R(x + 24, y + 60, 36, 40, '#1b2028'); ell(y + 58, '#7a8696'); R(x + 24, y + 57, 36, 3, '#1b2028'); R(x + 20, y + 100, 44, 2, '#7a8696');
      R(x + 64, y + 66, 22, 3, '#7a8696'); R(x + 84, y + 66, 3, 36, '#7a8696');
    }
    if (s.kind === 'dock') {
      frame(x + 82, y + 18, 106, 32);
      R(x + 4, y + 100, 90, 2, '#d8c050'); for (let i = 0; i < 90; i += 10) R(x + 4 + i, y + 100, 5, 2, '#222');
    }
    if (s.kind === 'coffee') {
      R(x + 4, y + 5, w - 8, 9, '#14121e'); center('BREAK ROOM', x + 4, w - 8, y + 7, '#d9cfae');
      R(x + 10, y + 20, 34, 30, '#2a6ea5'); R(x + 12, y + 22, 30, 26, '#9fd8ff'); R(x + 26, y + 22, 2, 26, '#2a6ea5'); R(x + 12, y + 34, 30, 2, '#2a6ea5');
      R(x + 52, y + 20, 36, 26, '#f4ecd8'); center('NO FAKE', x + 52, 36, y + 25, '#c0392b'); center('OFFERS', x + 52, 36, y + 32, '#c0392b'); center(':)', x + 52, 36, y + 39, '#333');
      R(x + 8, y + 82, 54, 3, '#b0b0b8'); R(x + 8, y + 85, 54, 17, '#8a8a94'); R(x + 14, y + 66, 14, 16, '#333'); R(x + 16, y + 70, 10, 4, '#666'); R(x + 19, y + 78, 4, 4, '#eee');
      R(x + 36, y + 76, 4, 6, '#e8e8e8'); R(x + 44, y + 76, 4, 6, '#d85a8a');
      R(x + 72, y + 60, 12, 16, '#bfe6fb'); R(x + 70, y + 76, 16, 26, '#e8e8e8'); R(x + 76, y + 82, 4, 2, '#2e86c1');
    }
  }

  // ------------------------------------------------ people
  function head(hx, hy, L, down, t) {
    R(hx, hy, 6, 6, L.skin);
    R(hx - 1, hy - 1, 7, 2, L.hair); R(hx - 1, hy + 1, 2, 4, L.hair);
    if (L.glasses) R(hx + 3, hy + (down ? 3 : 2), 3, 1, '#111'); else R(hx + 4, hy + (down ? 3 : 2), 1, 1, '#111');
    if (L.cap) { R(hx - 1, hy - 2, 7, 3, L.cap); R(hx + 5, hy, 3, 1, L.cap); }
    if (L.hat) { R(hx - 2, hy - 3, 9, 4, L.hat); R(hx - 3, hy, 11, 1, L.hat); }
    if (L.beret) { R(hx - 2, hy - 3, 8, 3, L.beret); R(hx + 2, hy - 4, 1, 1, L.beret); }
    if (L.phones) { R(hx - 1, hy - 2, 7, 1, '#222'); R(hx - 2, hy + 1, 2, 4, '#222'); }
    if (L.spark) { const on = ((t * 2) | 0) % 2; R(hx + 2, hy - 8, 1, 5, on ? '#ffa94d' : '#d97757'); R(hx, hy - 6, 5, 1, on ? '#ffa94d' : '#d97757'); if (on) { R(hx + 1, hy - 7, 1, 1, '#ffd8a8'); R(hx + 3, hy - 5, 1, 1, '#ffd8a8'); } }
  }
  function sit(x, y, L, on, t) {
    const hx = x + 21, hy = y + 68 + (on ? ((t * 3) | 0) % 2 : 0), pants = L.pants || '#2b3a55';
    R(x + 21, y + 84, 12, 3, pants); R(x + 30, y + 87, 3, 13, pants); R(x + 30, y + 100, 6, 2, '#111');
    R(hx - 1, hy + 7, 8, 10, L.shirt); if (L.tie) R(hx + 5, hy + 8, 1, 6, L.tie);
    R(hx + 1, hy + 6, 3, 1, L.skin);
    head(hx, hy, L, false, t);
    const hand = on ? ((t * 8) | 0) % 2 : 0;
    R(hx + 3, hy + 11, 12, 2, shade(L.shirt)); R(hx + 15, hy + 11 - hand, 2, 2, L.skin);
    return [hx, hy];
  }
  function stand(hx, floorY, L, t, { down = false, walk = false, arm = 0 } = {}) {
    const hy = floorY - 32, pants = L.pants || '#2b3a55', step = walk ? ((t * 6) | 0) % 2 : 0;
    R(hx, floorY - 14, 2, 12 - step, pants); R(hx + 4, floorY - 14, 2, 12 - (1 - step) * (walk ? 1 : 0), pants);
    R(hx - 1, floorY - 2, 4, 2, '#111'); R(hx + 3, floorY - 2, 4, 2, '#111');
    R(hx - 1, hy + 7, 8, 11, L.shirt); if (L.tie) R(hx + 5, hy + 8, 1, 6, L.tie);
    R(hx + 1, hy + 6, 3, 1, L.skin);
    head(hx, hy, L, down, t);
    if (arm) { R(hx + 4, hy + 9, 6, 2, shade(L.shirt)); R(hx + 10, hy + 8 + arm, 2, 2, L.skin); } else { R(hx + 3, hy + 9, 2, 7, shade(L.shirt)); R(hx + 3, hy + 16, 2, 2, L.skin); }
    return [hx, hy];
  }
  function zzz(hx, hy, t) {
    for (let i = 0; i < 2; i++) {
      const p = (t * 0.5 + i * 0.5) % 1;
      c.globalAlpha = 1 - p; text('Z', hx + 8 + p * 6, hy - 2 - p * 12, '#cfd8ff'); c.globalAlpha = 1;
    }
  }

  // ------------------------------------------------ screens (cached canvases)
  const scrCache = new Map();
  function screenImg(w, h, rows, cols, maxRows) {
    const lines = [];
    for (const r of rows) for (const l of wrap(r.t, cols)) lines.push({ t: l, c: r.c });
    const shown = lines.length > maxRows ? [lines[0], ...lines.slice(-(maxRows - 1))] : lines;
    const key = w + 'x' + h + '|' + shown.map((l) => l.c + l.t).join('\n');
    let img = scrCache.get(key);
    if (!img) {
      if (scrCache.size > 400) scrCache.clear();
      img = document.createElement('canvas'); img.width = w; img.height = h;
      const keep = c; c = img.getContext('2d');
      R(0, 0, w, h, '#06140c');
      shown.forEach((l, i) => text(l.t, 1, 1 + i * 6, l.c));
      c.fillStyle = 'rgba(0,0,0,0.22)'; for (let y = 1; y < h; y += 2) c.fillRect(0, y, w, 1);
      c = keep; img.last = shown.length ? shown[shown.length - 1].t.length : 0; img.rows = shown.length;
      scrCache.set(key, img);
    }
    return img;
  }
  function screen(x, y, w, h, st, t, cols, maxRows = 5) {
    const img = screenImg(w, h, st.rows, cols, maxRows);
    c.drawImage(img, x, y);
    if (st.on && ((t * 2) | 0) % 2 && img.rows) R(x + 1 + Math.min(cols - 1, img.last + (img.last ? 1 : 0)) * 4, y + 1 + (img.rows - 1) * 6, 3, 5, G);
    if (!S.up && S.ok) { c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(x, y, w, h); }
  }
  // working: a pool of light on the bay floor and a lit beacon on the sign
  function glow(s) {
    const m = s.x + (s.w >> 1), fl = s.y + 102; c.fillStyle = 'rgba(255,236,150,0.13)';
    for (let i = -12; i <= 12; i++) { const hw = Math.round((s.w / 2 + 6) * Math.sqrt(1 - (i / 12.5) ** 2)); c.fillRect(m - hw - i * 0.6, fl + i, hw * 2, 1); }
    R(m - 3, s.y - 4, 6, 4, ((performance.now() / 300) | 0) % 2 ? '#ffb020' : '#c07010'); R(m - 1, s.y - 5, 2, 1, '#ffe0a0');
  }

  // ------------------------------------------------ the moving parts
  function drawStation(s, t) {
    const { x, y, w } = s, st = S.st[s.id], on = st.on && S.up, L = s.look;
    if (on) glow(s);
    if (s.kind === 'desk' || s.kind === 'jar' || s.kind === 'mixer') {
      screen(x + 8, y + 18, 80, 32, st, t, 19);
      if (st.prog != null) { R(x + 6, y + 54, 84, 4, '#111'); R(x + 7, y + 55, Math.round(82 * st.prog), 2, st.prog >= 1 ? RED : G); }
      const [hx, hy] = sit(x, y, L, on, t);
      if (s.kind === 'desk' && on) { R(x + 50, y + 72, 1, 8, '#9ff3ff'); R(hx + 5, hy + 1, 1, 4, 'rgba(160,255,255,0.5)'); }
      if (s.prop === 'lamp') { R(x + 74, y + 80, 8, 2, '#333'); R(x + 77, y + 70, 1, 10, '#333'); R(x + 66, y + 68, 12, 3, '#c0392b'); if (on || ((t * 0.3) | 0) % 2) { c.fillStyle = 'rgba(255,240,150,0.35)'; c.beginPath(); c.moveTo(x + 66, y + 71); c.lineTo(x + 78, y + 71); c.lineTo(x + 74, y + 82); c.lineTo(x + 56, y + 82); c.fill(); } }
      if (s.prop === 'radio') { R(x + 60, y + 76, 12, 6, '#4a5a4a'); R(x + 70, y + 68, 1, 8, '#888'); R(x + 62, y + 78, 2, 2, on && ((t * 3) | 0) % 2 ? '#ff4040' : '#552222'); }
      if (s.prop === 'stamp') { const up = on ? Math.abs(Math.sin(t * 4)) * 5 : 0; R(x + 60, y + 72 - up, 6, 3, '#5a3a20'); R(x + 59, y + 75 - up, 8, 3, '#222'); R(x + 62, y + 68 - up, 2, 4, '#7a4a2a'); }
      if (s.prop === 'papers' && on) { const p = (t * 0.8) % 1; c.globalAlpha = 1 - p; R(x + 62 + p * 10, y + 74 - p * 14, 6, 4, '#fff'); c.globalAlpha = 1; }
      if (s.prop === 'phone' && on && ((t * 2) | 0) % 3 === 0) text('!', x + 66, y + 68, '#ffec27');
      if (s.kind === 'mixer') {
        for (let i = 0; i < 6; i++) { const lv = on || S.voice.on ? (Math.sin(t * (3 + i) + i) + 1) / 2 : 0.2; R(x + 39 + i * 4, y + 76 - lv * 3, 2, 2, '#ddd'); }
        for (let i = 0; i < 2; i++) { const lv = on || S.voice.on ? 0.3 + 0.7 * Math.abs(Math.sin(t * (5 + i * 1.7))) : 0.05; R(x + 66 + i * 10, y + 62, 8, 14, '#111'); R(x + 67 + i * 10, y + 75 - Math.round(12 * lv), 6, Math.round(12 * lv), lv > 0.85 ? RED : lv > 0.6 ? '#ffec27' : G); }
      }
      if (s.kind === 'jar') {
        const f = S.spend ? Math.min(1, S.spend.usd / S.spend.cap) : 0;
        R(x + 58, y + 62, 24, 20, 'rgba(200,240,255,0.35)'); R(x + 57, y + 61, 26, 2, '#aac'); R(x + 57, y + 62, 1, 20, '#aac'); R(x + 82, y + 62, 1, 20, '#aac');
        const hgt = Math.round(18 * f); for (let yy = 0; yy < hgt; yy += 2) for (let xx = 0; xx < 22; xx += 3) R(x + 59 + xx + (yy % 4 ? 1 : 0), y + 80 - yy, 2, 2, yy % 4 ? '#ffd400' : '#e0a800');
        if (f > 0.9) text('!', x + 69, y + 54, RED);
        if (on) { const p = (t * 1.2) % 1; R(x + 69, y + 50 + p * 24, 3, 3, '#ffd400'); }
      }
      if (S.pkg && S.act === s.id && s.kind === 'desk') { R(x + 70, y + 74, 9, 8, '#b07a45'); R(x + 74, y + 74, 2, 8, '#e0c080'); }
      if (st.sleepy && !on) zzz(hx, hy, t);
      return;
    }
    if (s.kind === 'window') {
      screen(x + 8, y + 18, 120, 32, st, t, 29);
      const sp = S.stamp;
      R(x + 140, y + 18, 46, 32, sp ? (sp.v === 'PASSED' ? '#0d3a1e' : sp.v === 'FAILED' ? '#3a0d14' : '#3a2a0d') : '#06140c');
      if (sp) {
        center(sp.what, x + 140, 46, y + 21, '#cfd8cf');
        const vis = sp.v !== 'READING' || ((t * 2) | 0) % 2;
        if (vis) { const col = sp.v === 'PASSED' ? '#5dff9e' : sp.v === 'FAILED' ? RED : A; R(x + 142, y + 30, 42, 15, col); R(x + 143, y + 31, 40, 13, sp.v === 'PASSED' ? '#0d3a1e' : sp.v === 'FAILED' ? '#3a0d14' : '#3a2a0d'); center(sp.v === 'READING' ? 'READING' : sp.v, x + 142, 42, y + 35, col); }
      } else center('NO VERDICT', x + 140, 46, y + 31, D);
      const [hx, hy] = stand(x + 134, y + 102, L, t, { down: true, arm: 2 });
      R(hx + 9, hy + 12, 6, 8, '#c8a060'); R(hx + 10, hy + 13, 4, 6, '#fff');
      if (on) { for (let i = 0; i < 3; i++) R(hx + 11, hy + 14 + i * 2, ((t * 4 + i) | 0) % 4, 1, '#555'); }
      // the wall clock (real time)
      const d = new Date(), cx0 = x + 82, cy0 = y + 64;
      R(cx0 - 5, cy0 - 5, 11, 11, '#eee'); R(cx0 - 4, cy0 - 4, 9, 9, '#fff');
      const hand = (a, len, col) => { for (let i = 0; i <= len; i++) R(Math.round(cx0 + Math.sin(a) * i), Math.round(cy0 - Math.cos(a) * i), 1, 1, col); };
      hand(((d.getHours() % 12) + d.getMinutes() / 60) / 12 * Math.PI * 2, 2, '#111'); hand(d.getMinutes() / 60 * Math.PI * 2, 4, '#444');
      return;
    }
    if (s.kind === 'booth') {
      const live = S.voice.on && S.up, blink = ((t * 1.5) | 0) % 2;
      R(x + 8, y + 18, 52, 16, live ? (blink ? '#ff1a3c' : '#d0102c') : '#3a0a12');
      center('ON AIR', x + 8, 52, y + 21, live ? '#fff' : '#6a2a32', 2);
      if (live) { c.fillStyle = 'rgba(255,40,60,0.18)'; c.fillRect(x + 2, y + 14, 64, 24); }
      const vt = S.voice, info = { rows: [{ t: live ? `TAKE ${Math.min(vt.k + 1, vt.n || 1)} OF ${vt.n || '?'}` : S.live ? 'STANDBY' : 'QUIET', c: live ? A : D }, { t: vt.n ? `${vt.k} OF ${vt.n} LINES DONE` : 'NO SCRIPT YET', c: live ? G : D }], on: false };
      screen(x + 70, y + 18, 116, 14, info, t, 28, 2);
      // the ticker
      R(x + 8, y + 42, 178, 12, '#140a02');
      c.save(); c.beginPath(); c.rect(x + 8, y + 42, 178, 12); c.clip();
      const msg = S.ticker + '     ', mw = tw(msg, 2) + 8, off = (t * 26) % mw;
      for (let k = 0; k < 3; k++) text(msg, Math.round(x + 186 - off + (k - 1) * mw), y + 43, live ? '#ffb020' : '#7a5410', 2);
      c.fillStyle = 'rgba(0,0,0,0.3)'; for (let yy = y + 42; yy < y + 54; yy += 2) c.fillRect(x + 8, yy, 178, 1);
      c.restore();
      // narrator at the mic
      const [hx, hy] = stand(x + 54, y + 102, L, t, { arm: live ? 1 : 0 });
      if (live && ((t * 7) | 0) % 2) R(hx + 5, hy + 4, 1, 1, '#3a1a10');
      R(x + 70, y + 72, 5, 7, '#9a9aa6'); R(x + 71, y + 73, 3, 5, '#c8c8d0');
      if (live) for (let i = 0; i < 3; i++) { const p = (t * 1.5 + i / 3) % 1; c.globalAlpha = 1 - p; R(x + 78 + p * 26, y + 70 - p * 4, 1, 8 + p * 8, '#ffd27a'); c.globalAlpha = 1; }
      R(x + 120, y + 58, 6, 4, live ? (blink ? '#ff2040' : '#a01020') : '#401018');
      const cone = live ? 1 + (((t * 8) | 0) % 2) : 0; R(x + 146 - cone, y + 78 - cone, 6 + cone * 2, 6 + cone * 2, '#555'); R(x + 148, y + 80, 2, 2, '#111');
      if (!S.live && st.sleepy) zzz(hx, hy, t);
      return;
    }
    if (s.kind === 'easel') {
      screen(x + 8, y + 18, 80, 32, st, t, 19);
      R(x + 54, y + 62, 30, 22, '#f4f0e6'); R(x + 55, y + 63, 28, 16, '#7fa8d8'); R(x + 55, y + 75, 28, 4, '#6a9a5a');
      const cols = { 'lower-third': '#c0392b', badge: '#f1c40f', headline: '#ffffff', 'contact-bug': '#2ecc71', 'logo-bug': '#8e44ad' };
      S.gfx.slice(0, 8).forEach((k, i) => { const col = cols[k] || '#e67e22'; if (k === 'lower-third') R(x + 55, y + 74, 18, 3, col); else if (k === 'headline') R(x + 58, y + 65, 22, 2, col); else R(x + 56 + (i % 4) * 7, y + 66 + ((i / 4) | 0) * 5, 5, 3, col); });
      const [hx, hy] = stand(x + 34, y + 102, L, t, { arm: on ? 1 + (((t * 5) | 0) % 3) : 0 });
      if (on) R(hx + 12, hy + 8 + (((t * 5) | 0) % 3), 4, 1, '#7a4a2a');
      if (st.sleepy && !on) zzz(hx, hy, t);
      return;
    }
    if (s.kind === 'shelves') {
      screen(x + 8, y + 18, 80, 32, st, t, 19);
      const full = Math.round(30 * Math.min(1, S.stock / S.stockMax));
      for (let i = 0; i < Math.max(full, S.stock > 0 ? 1 : 0); i++) { const row = (i / 10) | 0, col = i % 10; R(x + 11 + col * 7.5, y + 64 + row * 14, 6, 8, '#b07a45'); R(x + 13 + col * 7.5, y + 64 + row * 14, 2, 8, '#e0c080'); }
      return;
    }
    if (s.kind === 'tank') {
      screen(x + 8, y + 18, 80, 32, st, t, 19);
      const f = S.freeMB == null ? 0 : Math.min(1, S.freeMB / 10240), hgt = Math.round(38 * f);
      R(x + 24, y + 100 - hgt, 36, hgt, S.freeMB != null && S.freeMB < 1500 ? '#c0392b' : '#2e86c1');
      R(x + 24, y + 100 - hgt, 36, 1, '#7fc4ea');
      if (hgt > 3) for (let i = 0; i < 3; i++) { const p = (t * 0.4 + i / 3) % 1; R(x + 30 + i * 11, y + 98 - p * (hgt - 2), 2, 2, '#9fd8ff'); }
      const lim = Math.round(38 * Math.min(1, 1500 / 10240)); R(x + 22, y + 100 - lim, 40, 1, '#ff5a6e');
      return;
    }
    if (s.kind === 'dock') {
      screen(x + 82, y + 18, 106, 32, st, t, 26);
      for (let i = 0; i < Math.min(6, S.recentDone); i++) { const bx = x + 150 + (i % 3) * 11, by = y + 94 - ((i / 3) | 0) * 9; R(bx, by, 10, 8, '#b07a45'); R(bx + 4, by, 2, 8, '#e0c080'); }
      const carry = on || (truck.phase === 'park' && S.live && S.act === 'ship');
      const [hx, hy] = stand(x + 116, y + 102, L, t, { arm: carry ? 2 : 0, walk: carry });
      if (carry) { R(hx + 7, hy + 8, 9, 8, '#b07a45'); R(hx + 10, hy + 8, 2, 8, '#e0c080'); }
      if (st.sleepy && !on) zzz(hx, hy, t);
      return;
    }
    if (s.kind === 'coffee') {
      for (let i = 0; i < 2; i++) { const p = (t * 0.6 + i / 2) % 1; c.globalAlpha = 0.7 * (1 - p); R(x + 20 + Math.sin(t * 2 + i) * 2, y + 64 - p * 14, 2, 3, '#ffffff'); c.globalAlpha = 1; }
      const p = (t * 0.7) % 1; R(x + 77, y + 74 - p * 12, 2, 2, '#ffffff');
    }
  }

  function drawTruck(t, dt) {
    const [hx, hy] = P(LEN + 14, DOOR[1] - 20), far = W + 20 - hx;
    if (truck.phase === 'out') { truck.x += dt * 60; if (truck.x > far) { truck.phase = 'away'; truck.t0 = t; } }
    else if (truck.phase === 'away') { if (t - truck.t0 > 3) { truck.phase = 'in'; truck.x = far; } }
    else if (truck.phase === 'in') { truck.x -= dt * 60; if (truck.x <= 0) { truck.x = 0; truck.phase = 'park'; } }
    if (truck.phase === 'away') return;
    const x = rnd(hx + truck.x), y = rnd(hy) - 32, moving = truck.phase !== 'park';
    R(x - 2, y + 32, 70, 3, 'rgba(0,0,0,0.3)');
    // the box (back toward the dock), the cab in front
    topFace(x, y, 44, 14, '#d4d0c4'); sideBack(x + 44, y + 1, 25, 14, '#c8c2b0');
    R(x, y, 44, 26, '#eae6da'); R(x, y, 44, 2, '#c8c2b0'); R(x, y + 2, 1, 22, '#b8b2a0');
    text('PW', x + 13, y + 8, '#b51417', 2);
    topFace(x + 44, y + 8, 20, 10, '#d0262a'); sideBack(x + 64, y + 9, 17, 10, '#8f0f12');
    R(x + 44, y + 8, 20, 18, '#b51417'); R(x + 52, y + 10, 9, 7, '#9fd8ff'); R(x + 44, y + 20, 20, 2, '#8f0f12'); R(x + 63, y + 22, 3, 2, '#ffe066');
    for (const wx of [x + 6, x + 48]) { R(wx, y + 24, 9, 8, '#111'); R(wx + 3, y + 27, 3, 2, moving && ((t * 10) | 0) % 2 ? '#888' : '#555'); }
    if (moving) for (let i = 0; i < 3; i++) R(x - 6 - i * 5, y + 28 - i, 3, 2, 'rgba(200,200,200,0.5)');
  }

  // the forklift drives the job to whoever is working on it
  function moveForklift(dt) {
    const s = BY[S.carry] || BY.ship, tu = s.u0 + s.bay / 2 - 12, tv = s.v0 + 160;
    const du = tu - fk.u, dv = tv - fk.v, d = Math.hypot(du, dv);
    fk.moving = d > 2;
    if (!fk.moving) return;
    // along the aisle first, then up or down the side aisle
    const step = Math.min(d, 140 * dt);
    if (Math.abs(dv) > 2 && Math.abs(fk.u - AISLE) > 2) { const go = AISLE - fk.u; fk.u += Math.sign(go) * Math.min(Math.abs(go), step); fk.dir = Math.sign(go); }
    else if (Math.abs(dv) > 2) fk.v += Math.sign(dv) * Math.min(Math.abs(dv), step);
    else { fk.u += Math.sign(du) * Math.min(Math.abs(du), step); fk.dir = Math.sign(du); }
  }
  function drawForklift(t) {
    const [fx, fy] = P(fk.u, fk.v), x = rnd(fx), y = rnd(fy), rt = (fk.dir || 1) > 0, lift = S.pkg ? 6 : 0;
    R(x - 13, y - 1, 30, 3, 'rgba(0,0,0,0.25)');
    const mx = rt ? x + 12 : x - 14;   // the mast is on the front
    R(mx, y - 28, 2, 26, '#4a4a52'); R(mx + (rt ? 1 : 0), y - 28, 1, 26, '#6a6a72');
    const fx0 = rt ? mx + 2 : mx - 8; R(fx0, y - 4 - lift, 8, 1, '#888');
    if (S.pkg) { R(fx0, y - 13 - lift, 9, 9, '#b07a45'); R(fx0 + 4, y - 13 - lift, 2, 9, '#e0c080'); topFace(fx0, y - 13 - lift, 9, 3, '#c89060'); }
    topFace(x - 11, y - 14, 22, 6, '#ffc23d'); R(x - 11, y - 14, 22, 10, '#e8a317'); R(x - 11, y - 6, 22, 2, '#b07a10');
    R(x - 9, y - 26, 1, 12, '#2a2a2a'); R(x + 6, y - 26, 1, 12, '#2a2a2a'); topFace(x - 9, y - 27, 16, 4, '#333');
    head(x - 3, y - 22, LOOK.ship, false, t);
    for (const wx of [x - 9, x + 4]) { R(wx, y - 5, 6, 5, '#111'); R(wx + 2, y - 3, 2, 1, fk.moving && ((t * 10) | 0) % 2 ? '#888' : '#444'); }
    if (S.job && ((t * 2) | 0) % 2) R(x - 1, y - 30, 2, 2, '#ffb020');
  }

  // ------------------------------------------------ the frame loop
  let lastT = performance.now(), lastDraw = 0;
  function frameLoop(ts) {
    if (!alive) return;
    requestAnimationFrame(frameLoop);
    if (document.hidden || ts - lastDraw < 33) return;
    const dt = Math.min(0.1, (ts - lastT) / 1000); lastT = ts; lastDraw = ts;
    const t = ts / 1000;
    if (Date.now() - bgAt > 60000) drawBg();
    c = wctx;
    c.drawImage(bg, 0, 0);
    // clouds
    for (let i = 0; i < 4; i++) { const cxp = ((t * (3 + i) + i * 290) % (W + 80)) - 50, cyp = 14 + i * 22; c.globalAlpha = 0.85; R(cxp, cyp, 34, 6, '#fff'); R(cxp + 7, cyp - 4, 18, 5, '#fff'); c.globalAlpha = 1; }
    // smoke from the stacks: thicker while the factory works
    const working = S.up && !S.paused && (S.job || S.running);
    for (let i = 0; i < 2; i++) {
      const [sx0, sy0] = stackTop(i), puffs = working ? 6 : S.up ? 3 : 0;
      for (let k = 0; k < puffs; k++) { const p = (t * (working ? 0.35 : 0.2) + k / puffs + i * 0.37) % 1, r = 4 + p * 12; c.globalAlpha = 0.55 * (1 - p); R(rnd(sx0 + 9 + p * 50 - r / 2), rnd(sy0 - p * 90 - r / 2), rnd(r), rnd(r * 0.8), working ? '#d8d8dc' : '#b8b8c0'); c.globalAlpha = 1; }
    }
    // billboard status, bulbs, antenna
    R(BB.x + 6, BB.y + 28, BB.w - 12, 11, '#141020');
    center(S.headline.length > 70 ? S.headline.slice(0, 69) + '.' : S.headline, BB.x, BB.w, BB.y + 31, !S.up ? RED : S.paused ? A : '#9fe8b8');
    for (let i = 0; i < 37; i++) { const on = working ? (i + ((t * 4) | 0)) % 2 : S.up ? 1 : 0; R(BB.x + 4 + i * 8, BB.y - 3, 2, 2, on ? '#ffe066' : '#5a4a2a'); R(BB.x + 4 + i * 8, BB.y + BB.h + 1, 2, 2, on ? '#ffe066' : '#5a4a2a'); }
    const ant = !S.ok ? '#888' : !S.up ? '#ff2040' : S.job ? '#ffb020' : '#30ff80';
    { const [ax, ay] = P(LEN - 30, 10, WALL); if (((t * 1.4) | 0) % 2 || !S.up) R(rnd(ax) - 1, rnd(ay) - 74, 4, 4, ant); }
    // the hall, back to front; the forklift slots in at its depth
    moveForklift(dt);
    let fkDone = false;
    for (const s of ST) {
      if (!fkDone && s.v0 > fk.v) { drawForklift(t); fkDone = true; }
      c.drawImage(s.img, s.x - SP, s.y - SP);
      drawStation(s, t);
    }
    if (!fkDone) drawForklift(t);
    drawTruck(t, dt);
    // pop-ups
    pops = pops.filter((p) => ts - p.t0 < 2600);
    for (const p of pops) { const k = (ts - p.t0) / 2600; c.globalAlpha = 1 - k * k; R(p.x - tw(p.txt) / 2 - 2, p.y - k * 18 - 2, tw(p.txt) + 4, 9, '#000'); text(p.txt, Math.round(p.x - tw(p.txt) / 2), Math.round(p.y - k * 18), '#ffec27'); c.globalAlpha = 1; }
    if (S.ok && !S.up) { c.fillStyle = 'rgba(5,5,25,0.45)'; c.fillRect(0, 0, W, H); }
    // to the screen
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#0d0b1a'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false;
    const k = zoom * dpr;
    ctx.drawImage(world, Math.round(-camX * k), Math.round(-camY * k), Math.round(W * k), Math.round(H * k));
  }
  // each workspace's furniture is drawn once into its own sprite, so things in front can cover things behind
  const SP = 40;
  for (const s of ST) {
    const cv = document.createElement('canvas'); cv.width = s.w + SP * 2; cv.height = 102 + SP * 2;
    const k = cv.getContext('2d'); k.translate(SP - s.x, SP - s.y); c = k; staticStation(s); s.img = cv;
  }
  drawBg();
  requestAnimationFrame(frameLoop);
  poll();

  return { update, setView(z, x, y) { zoom = z; camX = x; camY = y; clampCam(); fitted = true; }, show: showSheet, stop };
}
