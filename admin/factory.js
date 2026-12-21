// Factory > Live. Keep the admin-only snapshot and job-log routing independent
// of the artwork. Poll only while this tab is open and in front.
import { mountHall } from './academy.js?v=1';

const G = '#5dff9e', g = '#3fb07c', D = '#4f6e60', A = '#ffb347', RED = '#ff5a6e', WH = '#e8f4ee';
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
  for (const id of Object.keys(TITLES)) st[id] = { rows: [{ t: 'CONNECTING...', c: D }], full: [], on: false, sleepy: false };
  return { ok: false, up: false, paused: false, st, headline: 'CONNECTING...', script: [], voice: { k: 0, n: 0, on: false }, stamp: null, gfx: [], spend: null,
    stock: 0, stockMax: 1, freeMB: null, carry: 'ship', pkg: false, job: null, recentDone: 0, ticker: 'CONNECTING...', live: false };
}

// ---------------------------------------------------------------- the scene
export function mountFactory(host, { api, isOn = () => true }) {
  const hall = mountHall(host, { titles: TITLES, descriptions: DESC, tags: TAG, touched });
  const { pill, dot, pop } = hall;
  let seen = false, S = emptyState(), prev = null, okAt = 0, err = '', lastTouch = Date.now(), polls = 0, pollTimer = 0, alive = true, slept = false;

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
    if (prev && prev.doneIds) for (const j of shipped) if (j.status === 'done' && j.type === 'produce' && !prev.doneIds.includes(j.id)) { pop('ship', 'SHIPPED!'); }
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
    hall.update(S);
  }

  async function poll() {
    clearTimeout(pollTimer);
    if (!alive) return;
    if (host.isConnected) seen = true;
    if ((seen && !host.isConnected) || !isOn()) { stop(); return; }
    const idle = Date.now() - lastTouch > 15 * 60000 || polls > 1500;
    if (document.hidden || idle) { slept = idle; pollTimer = setTimeout(poll, 5000); pillText(); return; }
    slept = false;
    try {
      polls++;
      const snapshot = await api('factoryLive');
      if (!alive || !isOn()) return stop();
      update(snapshot);
    } catch (e) { err = String((e && e.message) || e).replace(/^functions\/[a-z-]+:?\s*/, ''); }
    if (!alive) return;
    pillText();
    pollTimer = setTimeout(poll, S.live ? 4000 : S.running ? 8000 : 15000);
  }
  function pillText() {
    dot.className = err ? 'bad' : slept ? 'off' : S.ok ? (S.up ? 'on' : 'bad') : 'off';
    pill.textContent = err ? 'Can\'t reach the factory: ' + err : slept ? 'Paused to save reads · tap to wake' : !S.ok ? 'Connecting…' : `Live · updated ${Math.max(0, ((Date.now() - okAt) / 1000) | 0)}s ago`;
  }
  // A rapid switch away and back can leave an old host detached before its first poll returns.
  const pillTimer = setInterval(() => {
    if (!host.isConnected || !isOn()) return stop();
    seen = true;
    pillText();
  }, 1000);

  function stop() {
    if (!alive) return;
    alive = false;
    clearTimeout(pollTimer);
    clearInterval(pillTimer);
    document.removeEventListener('visibilitychange', visibility);
    hall.stop();
  }
  function visibility() { if (!document.hidden && alive) poll(); }
  function touched() {
    lastTouch = Date.now();
    if (slept) { slept = false; poll(); }
  }
  document.addEventListener('visibilitychange', visibility);
  poll();
  return { update, setView: hall.setView, show: hall.show, stop };
}
