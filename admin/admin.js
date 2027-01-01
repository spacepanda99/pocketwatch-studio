// Pocket Watch back office. Everything goes through the admin-only Cloud Function pwAdmin (ProfilePilot's
// functions/pw-admin.js); this page holds no keys and no data of its own. This repo is public: keep it that way.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { getFunctions, httpsCallable } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-functions.js';
import { getStorage, ref, getBytes } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js';
import { castSpellEffect } from './spell.js?v=1';
import { runCard, statsCard, flowchart, tickClocks } from './runs.js?v=8';
import { scriptsCard, wireScripts } from './claude-scripts.js?v=3';
import { alertsHtml, rulesHtml, wireAlerts, wireRules, showCount, signature, allLinesHtml, wireLines } from './alerts.js?v=6';

// a Firebase web config is public by design; access is decided by the signed-in account's admin claim
const app = initializeApp({ apiKey: 'AIzaSyBR6Y178cCWBqsF3mpLIbH_SWpDlU_VThU', authDomain: 'skillsprouts-f2787.firebaseapp.com', projectId: 'skillsprouts-f2787', storageBucket: 'skillsprouts-f2787.firebasestorage.app', appId: '1:672662248930:web:acabdf8ad026f80d0cadbb' });
const auth = getAuth(app);
const fn = httpsCallable(getFunctions(app), 'pwAdmin', { timeout: 60000 });
// Firebase reports a dropped connection as the bare word "internal" (an error on the server says "INTERNAL"). Reading is tried again by itself.
// Anything that changes something is never sent twice from here: it may have arrived even though the answer didn't.
const api = async (action, data = {}) => {
  for (let i = 0; ; i++) {
    try { return (await fn({ action, ...data })).data; }
    catch (e) {
      if (!e || e.message !== 'internal') throw e;
      const reads = /^(get|list)[A-Z]|^(overview|claudeScripts)$/.test(action);
      if (reads && i < 2) { await new Promise((ok) => setTimeout(ok, 1000 * (i + 1))); continue; }
      const d = new Error(reads ? 'No connection to the server. Check your internet, then try again.' : 'The connection dropped. It may or may not have gone through, so refresh and look before you press it again.');
      d.dropped = true; throw d;
    }
  }
};

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const web = (u) => (/^https?:\/\//i.test(String(u || '')) ? String(u) : '');
const money = (cents) => '$' + (cents / 100).toLocaleString('en-US', { minimumFractionDigits: 2 });
const when = (ms) => (ms ? new Date(ms).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '');
const tag = (s) => `<span class="tag ${esc(s)}">${esc(s)}</span>`;
const SITE = location.hostname === 'pocketwatch.studio' ? '' : 'https://pocketwatch.studio';
const pageUrl = (slug) => `${SITE}/watch/?id=${encodeURIComponent(slug)}&preview=1`;
const EDITOR = 'https://profilepilot-e9d73.web.app/admin/editor?project=';
const STAGES = ['picked', 'scripted', 'ready', 'contacted', 'replied', 'won', 'lost', 'skip'];

// Audio is optional. Start decoding during the gesture, never await it in a client action.
let cueContext, cueGain, cueVolume = 60, cueMuted = false;
const clips = new Map();
try {
  const volume = Number(localStorage.getItem('pwCueVolume') ?? 60);
  if (volume >= 0 && volume <= 100) cueVolume = volume;
  cueMuted = localStorage.getItem('pwCueMuted') === 'true';
} catch {}
function updateGain() {
  if (cueGain) cueGain.gain.value = cueMuted ? 0 : cueVolume / 100;
}
function audioBus() {
  if (cueMuted || !cueVolume) return;
  try {
    if (!cueContext) {
      cueContext = new AudioContext();
      cueGain = cueContext.createGain();
      cueGain.connect(cueContext.destination);
      updateGain();
    }
    if (cueContext.state !== 'running') cueContext.resume().catch(() => {});
    return { context: cueContext, output: cueGain };
  } catch {}
}
function unlockCues() {
  if (!audioBus()) return;
  try {
    for (const name of ['approve', 'reject', 'next']) {
      if (clips.has(name)) continue;
      clips.set(name, null);
      fetch('sounds/' + name + '.wav').then(r => r.arrayBuffer())
        .then(bytes => cueContext.decodeAudioData(bytes))
        .then(buffer => clips.set(name, buffer)).catch(() => clips.delete(name));
    }
  } catch {}
}
function playCue(name) {
  if (document.hidden || !clips.get(name) || cueContext?.state !== 'running') return;
  try {
    const source = cueContext.createBufferSource();
    source.buffer = clips.get(name);
    source.connect(cueGain);
    source.start();
  } catch {}
}

let toastTimer;
function toast(msg, bad, undo) {
  const t = $('#toast'); t.textContent = msg; t.className = 'show' + (bad ? ' bad' : '');
  // an Undo link for a few seconds (the user, 2026-12-02: after Reject)
  if (undo) { const u = document.createElement('button'); u.className = 'toast-undo'; u.textContent = 'Undo'; u.onclick = () => { clearTimeout(toastTimer); t.className = ''; undo(); }; t.append(u); }
  // an open drawer is in the top layer, so the message has to live inside it to be seen
  ($('#drawer').open ? $('#drawer') : document.body).appendChild(t);
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.className = ''; }, bad ? 7000 : undo ? 5000 : 3000);
}
const errText = (e) => String((e && e.message) || e).replace(/^functions\/[a-z-]+:?\s*/, '');
// run something from a button: disable it meanwhile, report problems
async function act(btn, work, done) {
  if (btn) btn.disabled = true;
  try { const r = await work(); if (done) toast(done); return r; }
  catch (e) { toast(errText(e), true); return null; }
  finally { if (btn) btn.disabled = false; }
}
// keeps only finished "Word = sound" entries, so an untouched prefill "Word = " is not saved
function cleanSay(v) { const t = String(v || '').trim(); return t.includes('=') ? t.split(/[,;]/).map((x) => x.trim()).filter((x) => !/=s*$/.test(x) && x).join(', ') : t; }
function on(el, sel, handler, type = 'click') { for (const x of $$(sel, el)) x.addEventListener(type, (e) => handler(x, e)); }

// ---------------------------------------------------------------- sign in
$('#login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target; $('#login-msg').textContent = '';
  try { await signInWithEmailAndPassword(auth, f.email.value.trim(), f.password.value); }
  catch { $('#login-msg').textContent = 'That email and password didn\'t work.'; }
});
$('#signout').addEventListener('click', () => signOut(auth));
onAuthStateChanged(auth, async (user) => {
  const admin = user && (await user.getIdTokenResult()).claims.admin === true;
  $('#login').hidden = !!admin; $('#app').hidden = !admin;
  if (user && !admin) { $('#login-msg').textContent = 'That account isn\'t an admin.'; await signOut(auth); }
  if (admin) { try { localStorage.pwAdmin = '1'; } catch {} route(); restoreSession(); }   // the client pages don't count this browser (watch.js)
  else if (clientSession) leaveClient();
});

// ---------------------------------------------------------------- routing
let view = '', timer = null, turn = 0;
const views = {};
// Keep my place (the user, 2026-12-28): the last page and how far down each page was, through reloads and reopening.
const SPOT = 'pwKeepSpot';
let settled = false;   // false while a page loads, so its jump to the top isn't saved as the place
const spot = () => { try { return JSON.parse(localStorage.getItem(SPOT)) || {}; } catch { return {}; } };
const keepSpot = (patch) => { try { localStorage.setItem(SPOT, JSON.stringify({ ...spot(), ...patch })); } catch {} };
addEventListener('scroll', () => { if (settled && view && !clientSession && !drawer.open) keepSpot({ y: { ...spot().y, [view]: Math.round(scrollY) } }); }, { passive: true });
function route() {
  if (!auth.currentUser) return;
  if (clientSession) leaveClient();
  if (!location.hash && spot().view) history.replaceState(null, '', location.pathname + location.search + '#' + spot().view);
  view = (location.hash.slice(1) || 'today').split('/')[0];
  if (view === 'music' || view === 'ads') view = 'production'; // Existing bookmarks
  if (view === 'pages' || view === 'completed') view = 'factory'; // folded into Status (2026-12-08)
  if (!views[view]) view = 'today';
  // tab rows: main (level 0), sub rows (level 1), and Factory > Process's own row (level 2, the user, 2026-12-05).
  // Start at the deepest row holding this view, light its link, then walk up lighting each parent link and showing its row.
  const rows = $$('.tabs'), lvl = (r) => !r.classList.contains('sub') ? 0 : +(r.dataset.level || 1);
  for (const a of $$('.tabs a')) a.classList.remove('on');
  for (const r of rows) if (lvl(r)) r.hidden = true;
  const has = (r, h) => [...r.querySelectorAll('a')].find((x) => x.hash === h);
  let row = rows.filter((r) => has(r, '#' + view)).sort((a, b) => lvl(b) - lvl(a))[0], h = '#' + view;
  while (row) {
    has(row, h).classList.add('on'); row.hidden = false;
    if (!lvl(row)) break;
    h = '#' + row.dataset.for;
    const up = lvl(row) - 1;
    row = rows.find((r) => lvl(r) === up && has(r, h));
  }
  clearTimeout(timer);
  settled = false;
  keepSpot({ view });
  const here = view;
  draw(true).then(() => { if (view !== here) return; if (!clientSession) scrollTo(0, (spot().y || {})[here] || 0); settled = true; });
  checkAlerts();
}
// Use the selected tab's own name, including nested tabs like Database.
const dialSymbols = {
  home: 'M-13 0L0 -12L13 0M-10 -2V11H-3V3H3V11H10V-2',
  analysis: 'M-12 -11V11H13M-8 6V2M0 6V-4M8 6V-10',
  production: 'M-13 -9H13V9H-13ZM-5 -5L4 0L-5 5ZM-10 -5V-4M-10 0V1M-10 5V6M10 -5V-4M10 0V1M10 5V6',
  emails: 'M-13 -9H13V9H-13ZM-13 -8L0 2L13 -8M-12 8L-5 0M12 8L5 0',
  costs: 'M0 -13V13M7 -6C7 -11 -7 -11 -7 -5S7 -1 7 5S-7 11 -7 6',
  orders: 'M0 -13L12 -7V7L0 13L-12 7V-7ZM-12 -7L0 -1L12 -7M0 -1V13M-6 -10L6 -4V1',
  ready: 'M-13 10V-9H-8V-1L1 -7V-1L12 -7V10ZM-7 5V3M0 5V3M7 5V3'
};
function tabLoader() {
  const active = $$('.tabs a.on');
  const label = active.at(-1)?.textContent.trim() || ({notready:'Not ready', rejected:'Rejected'})[view] || 'Factory';
  const path = dialSymbols[active[0]?.hash.slice(1) || 'ready'];
  return `<div class="tab-loader" role="status">
    <svg class="tab-dial" viewBox="-52 -52 104 104" aria-hidden="true" fill="none">
      <circle r="46" fill="#151a21" stroke="#927355" stroke-width="2"/>
      <circle r="41" stroke="#f7ce92" stroke-width="5" pathLength="48" stroke-dasharray=".25 .75"/>
      <circle r="35" stroke="#577a84" stroke-width="2" fill="#08151e"/>
      <circle r="31" stroke="#5de4ff" stroke-width="1.5" pathLength="60" stroke-dasharray="13 7" class="tab-inner"/>
      ${path ? `<path d="${path}" transform="scale(1.42)" stroke="#b0f5ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`
        : `<g transform="translate(-24 -15) scale(.64)">${gearPair}</g>`}
      <g class="pw-racer"><path d="M-47 0A47 47 0 0 1 0 -47" stroke="#ff9a26" stroke-width="3"/><circle cy="-47" r="3" fill="#fff0b3"/></g>
    </svg>
    <div class="tab-caption"><span>Loading</span> <strong>${esc(label)}</strong>
      <div class="pw-rail" aria-hidden="true"></div>
    </div>
  </div>`;
}
function panelLoader(label) {
  return `<div class="panel-loader" role="status">${gears}<span>Loading ${esc(label)}…</span></div>`;
}

// each section draws into its own element; a slow answer for a section you've left is thrown away
async function draw(fresh, auto) {
  const mine = ++turn, box = document.createElement('div');
  if (fresh) $('#view').innerHTML = view === 'ready' ? loadingProcess() : tabLoader();
  const loading = $('.queue-loader', $('#view'));
  try { await views[view](box, loading); }
  catch (e) { box.innerHTML = `<div class="card"><p>${esc(errText(e))}</p></div>`; }
  if (mine === turn && !(auto && keepAlerts(box))) $('#view').replaceChildren(box);
}
// The page refreshes itself while the factory works. A video open in an alert must not start over each time, so when the alerts are the same
// ones, that section stays where it is and everything around it is replaced (moving it would reload the player).
function keepAlerts(box) {
  const find = (el) => el && el.querySelector('[data-fold="alerts"]'), old = find($('#view')), next = find(box);
  if (!old || !next || !old.open || !old.querySelector('iframe') || old.dataset.sig !== next.dataset.sig || old.parentElement.parentElement !== $('#view') || next.parentElement !== box) return false;
  const home = old.parentElement;
  for (const n of [...home.childNodes]) if (n !== old) n.remove();
  let after = false;
  for (const n of [...box.childNodes]) { if (n === next) after = true; else if (after) home.append(n); else old.before(n); }
  return true;
}
addEventListener('hashchange', route);

function workerState(w) {
  const dot = $('#worker-dot');
  const up = w && Date.now() - (w.at || 0) < (w.current ? 20 : 5) * 60000;   // a very busy PC can miss its sign of life in the middle of a job
  dot.className = 'dot-label' + (up ? (w.paused ? '' : w.current ? ' busy' : ' on') : '');
  dot.textContent = !up ? 'Factory PC offline' : w.pausedWhy ? 'Factory paused: ' + w.pausedWhy : w.paused ? 'Factory paused' : w.current ? 'Factory working' : 'Factory ready';
  return up;
}

// Home only loads when requested. Keep its reads separate from the active Process session.
views.home = async (el) => {
  const { mountHome } = await import('./home.js?v=15');
  await mountHome(el, { api, audioBus, userId: auth.currentUser?.uid, retry: () => draw(true) });
};

// ---------------------------------------------------------------- today
views.today = async (el) => {
  const d = await api('overview');
  const up = workerState(d.worker), failed = d.jobs.filter((j) => j.status === 'failed').length;
  const stat = (n, label, href, hot) => `<a class="stat${hot ? ' hot' : ''}" href="${href}"><b>${esc(n)}</b><span>${esc(label)}</span></a>`;
  el.innerHTML = `
    <h1>Today</h1>
    ${d.settings.paused ? '<p class="warn">The factory is paused. Turn it back on in Settings.</p>' : ''}
    ${up ? '' : '<p class="warn">The factory PC hasn\'t checked in for a while. Jobs will wait until it does.</p>'}
    <h2>Needs you</h2>
    <div class="grid">
      ${stat(d.due, 'follow-ups due', '#outreach', d.due)}
      ${stat(d.counts.ready, 'commercials ready to pitch', '#outreach', d.counts.ready)}
      ${stat(d.toDeliver, 'orders to deliver', '#orders', d.toDeliver)}
      ${stat(d.unread, 'unanswered messages', '#inbox', d.unread)}
    </div>
    <h2 style="margin-top:20px">By stage</h2>
    <div class="grid">${STAGES.filter((s) => s !== 'skip').map((s) => stat(d.counts[s], s, '#ready')).join('')}</div>
    <h2 style="margin-top:20px">Money and limits</h2>
    <div class="grid">
      ${stat(money(d.revenue), `sales, ${d.orders} order${d.orders === 1 ? '' : 's'}`, '#orders')}
      ${stat(`${d.usage.paid || 0} / ${d.settings.dailyPaidCap}`, 'paid jobs today', '#factory')}
      ${stat(`${d.usage.emails || 0} / ${d.settings.dailyEmailCap}`, d.settings.sendingEnabled ? 'pitch emails today' : 'emails (sending is off)', '#settings')}
      ${d.worker && d.worker.spend ? stat(`$${Number(d.worker.spend.usd).toFixed(2)}`, `of $${d.worker.spend.cap} Gemini budget used`, '#factory') : ''}
    </div>
    ${failed ? `<p class="warn" style="margin-top:16px">${failed} recent job${failed === 1 ? '' : 's'} failed. <a href="#factory">See why</a></p>` : ''}`;
};

// ---------------------------------------------------------------- find prospects
let pool = null, mineIds = null;
// Database (the user, 2026-12-02; was "Prospects"): every business we have, the pool AND the ones that stopped earlier,
// filtered by what they're missing. An email address beats a contact form.
const F = { q: '', cat: '', state: '', status: '', contact: '', logo: '', name: '', added: '', min: 0, page: 0 };
// Process button icons (the user, 2026-12-07: "if it has an email, an envelope icon"): what a list already has. A "?" is
// the thing you check while processing it.
const PI_SVG = {
  logo: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 17l-5-5-9 8"/></svg>',
  name: '<svg viewBox="0 0 24 24"><path d="M4 5h16v10H9l-5 4z"/></svg>',
  email: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
  form: '<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/></svg>'
};
const PI_LABEL = { logo: 'Logo', name: 'Name the voice can say', email: 'Email address', form: 'Contact form on their website' };
// icons('logo', 'name?', 'email'): a trailing ? marks the one you check
const icons = (...keys) => `<span class="pi" aria-hidden="true">${keys.map((k) => { const q = k.endsWith('?'), key = k.replace('?', ''); return `<span class="pi-i${q ? ' q' : ''}" title="${PI_LABEL[key]}${q ? ': you check it' : ''}">${PI_SVG[key]}${q ? '<b>?</b>' : ''}</span>`; }).join('')}</span>`;
const contactOf = (i) => (i.email ? 'email' : web(i.contactForm) ? (i.hasForm === 0 ? 'page' : 'form') : 'none');
const DB_WHY = { 'no logo': 'no logo', 'logo background': 'logo background', 'logo source': 'logo not from their site', 'logo not screened': 'logo not checked', 'logo format': 'logo file type',
  specialist: 'specialist', 'several locations': 'several locations', website: 'website down', 'no contact': 'no email or form', 'summary failed': 'summary failed', name: 'name flagged' };
function missing(i) {
  const out = [];
  if (i.stopped) out.push('stopped: ' + (DB_WHY[i.why] || i.why));
  const c = contactOf(i);
  if (c !== 'email') out.push(c === 'none' ? 'no email or form' : c === 'form' ? 'form, no email' : 'contact page, no email');
  if (!i.canMake && !i.stopped) out.push(DB_WHY[i.why] || 'no usable logo');
  if (i.hardName && i.why !== 'name') out.push('name flagged');
  return out;
}
const picks = new Set();
async function loadPool(file = 'pool') {
  const bytes = new Uint8Array(await getBytes(ref(getStorage(app), `exports/pocketwatch/${file}.json.gz`)));
  const body = new Response(bytes).body;
  const text = bytes[0] === 0x1f && bytes[1] === 0x8b ? await new Response(body.pipeThrough(new DecompressionStream('gzip'))).text() : new TextDecoder().decode(bytes);
  const d = JSON.parse(text);
  const obj = (r) => Object.fromEntries(d.fields.map((f, i) => [f, r[i]]));
  return { at: d.at, items: d.items.map(obj), rejected: d.rejected ? d.rejected.map(obj) : null };   // rejected: businesses that stopped before the pool
}
views.find = async (el) => {
  mineIds = new Set((await api('listProspects')).prospects.map((p) => p.id));
  if (!pool) { try { pool = await loadPool(); } catch (e) { if (e.code !== 'storage/object-not-found') throw e; } }
  const everyone = pool ? (pool.dbAll ||= [...pool.items, ...(pool.rejected || []).map((r) => ({ ...r, stopped: true }))]) : [];
  const cats = [...new Set(everyone.map((i) => baseCat(i.category)).filter(Boolean))].sort();
  const states = [...new Set(everyone.map((i) => i.state).filter(Boolean))].sort();
  const pick = (cur, list) => list.map(([v, t]) => `<option value="${v}"${v === cur ? ' selected' : ''}>${t}</option>`).join('');
  const opt = (list, cur, all) => `<option value="">${all}</option>` + list.map((x) => `<option value="${esc(x)}"${x === cur ? ' selected' : ''}>${esc(list === cats ? tradeName(x) : x)}</option>`).join('');
  el.innerHTML = `
    <h1>Database</h1>
    <div class="card">
      <div class="row"><span class="grow soft">${pool ? `${(pool.items.length + (pool.rejected || []).length).toLocaleString()} businesses (${pool.items.length.toLocaleString()} can be pitched), built ${when(pool.at)}` : 'The pool hasn\'t been built yet.'}</span>
        <button class="btn ghost" id="repool">Rebuild the pool</button></div>
      ${pool ? `<div class="grid" style="margin-top:12px">
        <label>Search<input id="q" type="search" value="${esc(F.q)}" placeholder="name, city or website"></label>
        <label>Trade<select id="cat">${opt(cats, F.cat, 'Every trade')}</select></label>
        <label>State<select id="state">${opt(states, F.state, 'Every state')}</select></label>
        <label>At least this many reviews<input id="min" type="number" min="0" value="${F.min}"></label></div>
        <div class="grid" style="margin-top:10px">
          <label>Status<select id="status">${pick(F.status, [['', 'Everyone'], ['pool', 'Can be pitched'], ['stopped', 'Stopped earlier']])}</select></label>
          <label>Contact<select id="contact">${pick(F.contact, [['', 'Any'], ['email', 'Has an email'], ['noemail', 'No email'], ['form', 'Contact form only'], ['page', 'Contact page only'], ['none', 'No email or form']])}</select></label>
          <label>Logo<select id="logo">${pick(F.logo, [['', 'Any'], ['ok', 'Commercial can be made'], ['no', 'No usable logo']])}</select></label>
          <label>Name<select id="name">${pick(F.name, [['', 'Any'], ['ok', 'Name is fine'], ['flagged', 'Name flagged']])}</select></label>
          <label>In the factory<select id="added">${pick(F.added, [['', 'Any'], ['no', 'Not added yet'], ['yes', 'Already added']])}</select></label></div>` : ''}
    </div>
    <div id="results"></div>
    <div class="card"><h2>Add one by hand</h2>
      <form id="manual" class="row end">
        <label class="grow">Website<input name="domain" required placeholder="example.com"></label>
        <label class="grow">Business name<input name="business"></label>
        <label class="grow">Email<input name="email" type="email"></label>
        <button class="btn ghost">Add</button>
      </form>
      <p class="small soft">A business added by hand can be tracked and contacted. The factory can only make commercials for businesses from the pool.</p>
    </div>`;
  $('#repool', el).onclick = (e) => act(e.target, () => api('queueJob', { type: 'pool' }), 'Queued. The factory PC will rebuild it.').then(() => { pool = null; });
  $('#manual', el).onsubmit = (e) => {
    e.preventDefault();
    const f = e.target;
    act($('button', f), () => api('addProspects', { items: [{ domain: f.domain.value, business: f.business.value, email: f.email.value }] }), 'Added to the factory.').then((r) => r && f.reset());
  };
  if (!pool) return;
  const results = $('#results', el);
  const list = () => {
    const q = F.q.toLowerCase();
    const contactOk = (i) => { const c = contactOf(i); return !F.contact || (F.contact === 'noemail' ? c !== 'email' : c === F.contact); };
    const found = everyone.filter((i) => (!F.cat || baseCat(i.category) === F.cat) && (!F.state || i.state === F.state) && (!F.status || (F.status === 'stopped') === !!i.stopped)
      && contactOk(i) && (!F.logo || (F.logo === 'ok') === !!i.canMake) && (!F.name || (F.name === 'flagged') === !!i.hardName)
      && (!F.added || (F.added === 'yes') === mineIds.has(i.domain))
      && i.reviews >= F.min && (!q || `${i.name} ${i.city} ${i.domain}`.toLowerCase().includes(q))).sort((a, b) => b.reviews - a.reviews);
    const pages = Math.max(1, Math.ceil(found.length / 50)); F.page = Math.min(F.page, pages - 1);
    results.innerHTML = `<div class="card">
      <div class="row"><span class="grow">${found.length.toLocaleString()} match</span>
        <button class="btn red" id="add"${picks.size ? '' : ' disabled'}>Add ${picks.size || ''} to the factory</button></div>
      <div class="scroll"><table><thead><tr><th></th><th>Business</th><th>Where</th><th>Reviews</th><th>Reach them by</th><th>Missing</th></tr></thead><tbody>
      ${found.slice(F.page * 50, F.page * 50 + 50).map((i) => `<tr>
        <td>${mineIds.has(i.domain) ? tag('added') : i.stopped ? '' : `<input type="checkbox" data-pick="${esc(i.domain)}"${picks.has(i.domain) ? ' checked' : ''} aria-label="Pick ${esc(i.name)}">`}</td>
        <td><b>${esc(i.name)}</b><br><a class="small soft" href="https://${esc(i.domain)}" target="_blank" rel="noopener noreferrer">${esc(i.domain)}</a></td>
        <td>${esc([i.city, i.state].filter(Boolean).join(', '))}</td>
        <td>${i.reviews ? `${i.reviews}${i.rating ? ` <span class="soft">(${i.rating})</span>` : ''}` : ''}</td>
        <td class="small">${[i.email && esc(i.email), web(i.contactForm) && `<a href="${esc(i.contactForm)}" target="_blank" rel="noopener noreferrer">${i.hasForm === 0 ? 'contact page' : 'contact form'}</a>`, !i.email && !i.contactForm && '<span class="soft">no email or form found</span>', i.phone && esc(i.phone)].filter(Boolean).join('<br>')}</td>
        <td class="small">${missing(i).map((m) => `<span class="tag">${esc(m)}</span>`).join(' ') || '<span class="soft">nothing</span>'}</td></tr>`).join('')}
      </tbody></table></div>
      <div class="row"><button class="btn ghost" id="prev"${F.page ? '' : ' disabled'}>Back</button><span class="soft">Page ${F.page + 1} of ${pages}</span><button class="btn ghost" id="next"${F.page < pages - 1 ? '' : ' disabled'}>Next</button></div>
    </div>`;
    on(results, '[data-pick]', (c) => { if (c.checked) picks.add(c.dataset.pick); else picks.delete(c.dataset.pick); const b = $('#add', results); b.disabled = !picks.size; b.textContent = `Add ${picks.size || ''} to the factory`; }, 'change');
    $('#prev', results).onclick = () => { F.page--; list(); };
    $('#next', results).onclick = () => { F.page++; list(); };
    $('#add', results).onclick = (e) => act(e.target, async () => {
      const items = pool.items.filter((i) => picks.has(i.domain)).slice(0, 100).map((i) => ({ ...i, business: i.name }));
      await api('addProspects', { items });
      for (const i of items) { mineIds.add(i.domain); picks.delete(i.domain); }
      list();
    }, 'Added to the factory.');
  };
  for (const [id, key] of [['q', 'q'], ['cat', 'cat'], ['state', 'state'], ['min', 'min'], ['status', 'status'], ['contact', 'contact'], ['logo', 'logo'], ['name', 'name'], ['added', 'added']]) {
    $('#' + id, el).addEventListener('input', (e) => { F[key] = e.target.type === 'checkbox' ? e.target.checked : key === 'min' ? Number(e.target.value) || 0 : e.target.value; F.page = 0; list(); });
  }
  list();
};

// ---------------------------------------------------------------- pipeline
let catFilter = 'plumbing';   // a base trade ("plumbing"), never "winter:..."
// Factory floor Process buttons take only businesses with a real email, never a form alone (the user, 2026-12-03);
// the rest of the rejected names and logos are listed on Not ready instead
const procContact = 'email';
let pipePage = 0;
let listPage = 0, listOpen = false;   // Process > List (the user, 2026-12-08): collapsed by default, 25 a page, A-Z jump
let filtersOpen = false; // industry filters start hidden behind a button beside the title
const PIPE_PAGE = 100;
// the order of the list a business was opened from, for the details panel's "Next client" button
let order = [];
// Logos ahead (2026-12-02): whenever a business opens, the next AHEAD in the list get their logos ready, so Next client
// doesn't wait. Logos already uploaded are downloaded into the browser; missing ones are asked of the factory PC.
const AHEAD = 15, known = new Map(), warmed = new Set(), logoImgs = [];
function warmAhead(id, order, review) {
  const at = order.indexOf(id);
  if (at < 0) return;
  const ask = [];
  for (const x of order.slice(at + 1, at + 1 + AHEAD)) {
    if (warmed.has(x)) continue;
    warmed.add(x);
    const p = known.get(x);
    if (p && web(p.logoUrl)) { const img = new Image(); img.src = p.logoUrl; logoImgs.push(img); if (logoImgs.length > 60) logoImgs.shift(); }
    else ask.push(x);
  }
  if (!ask.length) return;
  // Process rejected (2026-12-02): a reviewed business is not a prospect until it opens, so the ones ahead are added
  // now (that asks the factory PC for their logo), then wantLogos covers any that were already prospects
  const rv = review, add = rv ? ask.map((x) => rv.items.get(x)).filter((it) => it && !it.added) : [];
  (add.length ? api('addProspects', { items: add.map(addItem) }).then(() => add.forEach((it) => { it.added = true; })) : Promise.resolve())
    .then(() => api('wantLogos', { ids: ask })).catch(() => ask.forEach((x) => warmed.delete(x)));
}
// a Rejected-list item as an addProspects entry (showLogo: ask the factory PC for its logo even when it can't make one)
function addItem(item) {
  const i = item.src || {};
  return { domain: item.domain || item.id, business: i.name || item.name, category: i.category || item.category || '', city: i.city || item.city || '', state: i.state || item.state || '',
    email: i.email || '', phone: i.phone || '', contactForm: i.contactForm || '', reviews: i.reviews || 0, rating: i.rating || 0, canMake: !!i.canMake, showLogo: true, stage: 'review' };
}
function prospectTable(list, namesOnly, why) {
  // the Factory floor shows just the names, a little bigger, with no header row (the user's ask, 2026-12-02)
  if (namesOnly) return `<div class="scroll"><table><tbody>
    ${list.map((p) => `<tr class="click" data-open="${esc(p.id)}">
      <td><button class="link" style="font-size:1.15rem;font-weight:600">${esc(p.business)}</button><br><span class="small soft">${esc([p.city, p.state, p.category].filter(Boolean).join(' · '))}</span>${why ? ' ' + whyNot(p).map(tag).join(' ') : ''}</td></tr>`).join('')}
  </tbody></table></div>`;
  return `<div class="scroll"><table><thead><tr><th>Business</th><th>Stage</th><th>Page views</th><th>Contacts</th><th>Next</th></tr></thead><tbody>
    ${list.map((p) => `<tr class="click" data-open="${esc(p.id)}">
      <td><button class="link">${esc(p.business)}</button><br><span class="small soft">${esc([p.city, p.state, p.category].filter(Boolean).join(' · '))}</span></td>
      <td>${tag(p.stage)}${p.unsubscribed ? ' ' + tag('unsubscribed') : ''}</td>
      <td>${p.views || ''}${p.lastViewedAt ? `<br><span class="small soft">${when(p.lastViewedAt)}</span>` : ''}</td>
      <td>${(p.touches || []).length || ''}</td>
      <td class="small">${p.nextTouchAt ? (p.nextTouchAt <= Date.now() ? '<b>due now</b>' : when(p.nextTouchAt)) : ''}</td></tr>`).join('')}
  </tbody></table></div>`;
}
const wireRows = (el, encounter = null) => {
  order = $$('[data-open]', el).map((tr) => tr.dataset.open); review = null;
  on(el, '[data-open]', (tr, e) => { if (!e.target.matches('input,a')) openProspect(tr.dataset.open, encounter); });
};

// Ready / Not ready (the user, 2026-12-02): Ready = the factory can make it AND it has a real email address. Everything
// else in the factory is Not ready, with why: only a contact form, no email or form at all, or no usable logo.
// Ads (the user, 2026-12-03): our first ad, shown with one client's real commercial in the same timeline player the
// client pages use (watch/watch.js). The player frame asks this page to fill the screen where the phone can't (iPhone).
const TIMELINE_PLAYER = 'https://profilepilot-e9d73.web.app/admin/timeline/';
const HORIZONTAL_PLAYER = new URL('./horizontal/', import.meta.url).href;
import { questActions } from './quest-actions.js?v=1';
import { setFs } from '../watch/vid-fs.js?v=1';
import {plumberSign} from './horizontal/plumber-signs.js?v=2';
import {plumberAds} from './horizontal/plumber-ads.js';
import { filmCard, filmLookHtml, setupFilm, reloadFilm, tellFilm, liveCard, liveSrc, loadFrame, dropFrame, LIVE_MUSIC } from './film-ads.js?v=normal1';
const [AD_SAMPLE, AD_SAMPLE2, AD_SAMPLE3, AD_SAMPLE4] = plumberAds;
window.addEventListener('message', (e) => {
  if (e.origin !== location.origin || !e.data || typeof e.data !== 'object' || !('pwFs' in e.data)) return;
  const f = [...document.querySelectorAll('.vid-tl iframe')].find((x) => x.contentWindow === e.source);
  if (f) setFs(f, !!e.data.pwFs);
});
let notReason = '';
const NOT_WHY = { form: 'Contact form, no email', none: 'No email or form', logo: 'Has email, no usable logo', rnames: 'Name turned down', rlogo: 'Logo turned down' };
const REJ_WHY = { rnames: 'names', rlogo: 'logo' };
const whyNot = (p) => p.rejected ? [p.rejected === 'names' ? 'rejected name' : 'rejected logo', p.contact === 'none' ? 'no email or form' : 'form only']
  : [!p.canMake && 'no usable logo', !p.email && (p.contactForm ? 'form only' : 'no email or form')].filter(Boolean);
// rejected names / logos still to decide with no real email (they aren't prospects yet; opening one adds it, as Process does)
const rejNoEmail = (rej, kind) => rejectToDo(rej.lists, kind, catFilter).filter((x) => contactOf(x.src || {}) !== 'email')
  .map((x) => ({ ...x, mode: kind, id: x.domain, business: x.name, rejected: kind, contact: contactOf(x.src || {}) }));
// Drive the three lamps from the requests, not a timer. The belt loops for
// as long as data is pending, with no minimum delay for a fast response.
function loadingProcess() {
  return `<section class="queue-loader" role="status" aria-label="Loading Quest">
    <div class="line-window" aria-hidden="true">
      <div class="line-rail"></div>
      <div class="line-cards">${Array.from({ length: 7 }, () => `<div class="line-card">
        <svg viewBox="0 0 64 42" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="15" cy="16" r="5"/><path d="M6 31a9 9 0 0 1 18 0M30 13h25M30 20h19M30 27h22"/>
        </svg></div>`).join('')}</div>
      <div class="line-belt"></div>
      <div class="line-scanner"><i></i></div>
      <div class="line-motor">${gears}</div>
      <div class="line-motor right">${gears}</div>
    </div>
    <h1>Loading queues</h1>
    <div class="line-status"><span data-load="approved">Approved</span><span data-load="review">Review</span><span data-load="forms">Forms</span></div>
  </section>`;
}

// Fixed levels keep difficulty independent of queue size and which queues are visible.
const encounters = {
  'pipe-start': [1, 'Moss Slime', 'moss-slime'],
  names: [2, 'Whisper Imp', 'whisper-imp'],
  logo: [3, 'Crest Mimic', 'crest-mimic'],
  'pipe-forms': [4, 'Ink Goblin', 'ink-goblin'],
  'pipe-prob': [5, 'Bog Troll', 'bog-troll'],
  'pipe-notready': [6, 'Stone Golem', 'stone-golem'],
  several: [7, 'Forked Hydra', 'forked-hydra'],
  specialist: [8, 'Rune Wraith', 'rune-wraith'],
  website: [9, 'Web Widow', 'web-widow'],
  other: [10, 'Frost Dragon', 'frost-dragon']
};

function encounterLabel(target, title) {
  const [level, name, portrait] = encounters[target];
  return `<span class="monster">
    <img src="./monsters/${portrait}.webp" width="56" height="56" alt="">
    <span>Lv ${level}</span></span>
    <span class="queue-title">${name}<small>${title}</small></span>`;
}

// Decided businesses leave the queues (the user, 2026-12-21). Cast Spell only puts one in the batch queue (pwBatch) and an old Reject
// left it at stage "skip"; the server still lists both, so they are taken out here, along with their share of the counts.
function dropDecided(r, waiting) {
  const gone = r.prospects.filter((p) => p.stage === 'skip' || waiting.has(p.id) || p.progress?.queued);
  if (!gone.length) return { ...r, dropped: 0 };
  const less = (n, by) => Math.max(0, (n || 0) - by), out = { ...r, dropped: gone.length, catCounts: { ...r.catCounts }, reasons: { ...r.reasons } };
  out.prospects = r.prospects.filter((p) => !gone.includes(p));
  out.total = less(r.total, gone.length);
  for (const p of gone) {
    const c = baseCat(p.category), why = !p.email ? (p.contactForm ? 'form' : 'none') : 'logo';
    if (c in out.catCounts) out.catCounts[c] = less(out.catCounts[c], 1);
    if (why in out.reasons) out.reasons[why] = less(out.reasons[why], 1);
  }
  return out;
}
async function listQueue(args) {
  const [r, batch] = await Promise.all([api('listReady', args), api('listBatch').catch(() => ({ groups: [] }))]);
  return dropDecided(r, new Set(batch.groups.flatMap((g) => g.items.map((i) => i.id))));
}

const readyList = (which) => async (el, loading) => {
  const requestTurn = turn;
  const loaded = (key, data) => {
    const lamp = loading?.querySelector(`[data-load="${key}"]`);
    if (lamp) lamp.dataset.result = data ? 'ok' : 'unavailable';
    return data;
  };
  // the server counts for real but sends at most 500 rows; industries come from the pool (a Storage file, no database reads)
  if (!pool) { try { pool = await loadPool(); } catch (e) { if (e.code !== 'storage/object-not-found') throw e; } }
  const notready = which === 'notready';
  const load = (cats) => listQueue({ which, categories: cats, ...(catFilter ? { category: catFilter } : {}), ...(notready && notReason && !REJ_WHY[notReason] ? { reason: notReason } : {}) });
  // one industry per trade: "winter:plumbing" and "plumbing" are the same menu entry (the server matches both)
  let cats = pool ? [...new Set(pool.items.map((i) => baseCat(i.category)).filter(Boolean))].sort() : [];
  // Process email forms (the user, 2026-12-07): can be made, has a contact form but no email. Hidden if it can't load
  // (a new database index takes a few minutes to build).
  const loadForms = () => (notready ? Promise.resolve(null) : listQueue({ which: 'forms', categories: cats, ...(catFilter ? { category: catFilter } : {}) }).catch(() => null));
  let [res, rej, forms] = await Promise.all([
    load(cats).then(data => loaded('approved', data)),
    buildRejected().catch(() => null).then(data => loaded('review', data)),
    loadForms().then(data => loaded('forms', data))
  ]);
  if (turn !== requestTurn) return;
  // the email forms are also counted under Not ready
  const settle = () => { if (!notready && forms?.dropped) res.notReadyN = Math.max(0, res.notReadyN - forms.dropped); };
  settle();
  if (!cats.length) cats = [...new Set(res.prospects.map((p) => baseCat(p.category)).filter(Boolean))].sort();
  if (catFilter && !cats.includes(catFilter)) cats = [...cats, catFilter].sort();
  // Not ready's industry menu counts both groups per trade (in the factory + turned down with no email), and lists every
  // trade that has any, so the trades add up to the total (the user, 2026-12-03: 16,000 here but only 2,000 plumbers)
  const extraByCat = {};
  if (notready && rej) for (const k of ['names', 'logo']) for (const x of rejectToDo(rej.lists, k, '')) {
    const c = baseCat(x.category);
    if (c && contactOf(x.src || {}) !== 'email') extraByCat[c] = (extraByCat[c] || 0) + 1;
  }
  if (notready) cats = [...new Set([...cats, ...Object.keys(extraByCat)])].sort();
  // Not ready also lists the rejected names / logos without a real email, so nothing drops out of sight
  let extra = {};
  const withExtra = () => {
    extra = notready && rej ? { rnames: rejNoEmail(rej, 'names'), rlogo: rejNoEmail(rej, 'logo') } : {};
    if (!notready) return res.prospects;
    if (REJ_WHY[notReason]) return extra[notReason] || [];
    return notReason ? res.prospects : [...res.prospects, ...(extra.rnames || []), ...(extra.rlogo || [])];
  };
  const extraN = () => (extra.rnames || []).length + (extra.rlogo || []).length;
  const reasonN = (r) => (!r ? res.total + extraN() : REJ_WHY[r] ? (extra[r] || []).length : res.reasons[r]);
  let all = withExtra();
  const n = (c) => notready ? ((res.catCounts && res.catCounts[c]) || 0) + (extraByCat[c] || 0)
    : (res.catCounts && c in res.catCounts ? res.catCounts[c] : all.filter((p) => baseCat(p.category) === c).length);
  // every rejected name or logo whatever its contact, plus every business still in the factory that is not ready (the email forms are among those)
  const HARD = ['several', 'specialist', 'website', 'other'];
  const hardN = (k) => rej ? rejectToDo(rej.lists, k, catFilter, '').length : 0;
  // Count each pending domain once per trade in one pass. Re-scanning
  // every review list for each option twice blocked the phone's UI thread.
  const pendingByTrade = new Map();
  if (!notready && rej) {
    for (const k of ['names', 'logo', ...HARD]) {
      for (const item of rej.lists[k]) {
        if (item.status !== 'pending' || !item.domain) continue;
        const trade = baseCat(item.category);
        if (!pendingByTrade.has(trade)) pendingByTrade.set(trade, new Set());
        pendingByTrade.get(trade).add(item.domain);
      }
    }
  }
  const rejAllN = (c) => pendingByTrade.get(c)?.size || 0;
  const notReadyOf = (c) => c === catFilter ? (res.notReadyN || 0) : ((res.notReadyCats || {})[c] || 0);
  const totalN = (c) => notready ? n(c) : n(c) + rejAllN(c) + notReadyOf(c);
  const listExtras = () => { if (notready) return []; const seen = new Set(all.map((p) => p.id)), out = [], add = (x) => { if (!seen.has(x.id)) { seen.add(x.id); out.push(x); } };
    if (rej) for (const k of ['names', 'logo']) for (const x of rejectToDo(rej.lists, k, catFilter, procContact)) add({ ...x, mode: k, id: x.domain, business: x.name, rejected: k, contact: contactOf(x.src || {}) });
    if (forms) forms.prospects.forEach(add);
    return out; };
  const listed = (c) => totalN(c) || c === catFilter;
  // Process problematic (the user, 2026-12-07): turned down on the name or the logo, no email, but a contact form or
  // page to pitch through. Each one opens with why it was turned down at the top.
  // Process not ready (the user, 2026-12-08, replaces the Rejected tab): everything that is not ready, one by one, each opening with why. In the
  // factory but missing an email or logo, plus the rejected names and logos with no email. Rows load when you press it (up to 500 reads).
  const notReadyTotal = () => notready ? 0 : (res.notReadyN || 0) + (rej ? rejNoEmail(rej, 'names').length + rejNoEmail(rej, 'logo').length : 0);
  const probList = () => { if (!rej || notready) return []; const seen = new Set(), out = [];
    for (const k of ['names', 'logo']) for (const x of rejectToDo(rej.lists, k, catFilter, 'form')) if (!seen.has(x.domain)) { seen.add(x.domain); out.push({ ...x, mode: k }); }
    return out.sort((a, c) => String(a.name).localeCompare(String(c.name))); };
  const chip = (r) => `<button class="chip${r === notReason ? ' on' : ''}" data-why="${r}">${r ? NOT_WHY[r] : 'All'} ${reasonN(r).toLocaleString()}</button>`;
  const shown = () => (notready ? reasonN(notReason) : res.total);
  const LIST_PAGE = 25;
  const nameOf = (p) => String(p.business || p.name || '').trim();
  const sortedAll = () => [...all, ...listExtras()].sort((a, c) => nameOf(a).localeCompare(nameOf(c)));
  const letterOf = (p) => { const ch = nameOf(p).charAt(0).toUpperCase(); return ch >= 'A' && ch <= 'Z' ? ch : '#'; };
  let listEncounters;
  const listHtml = () => {
    const rows = sortedAll(), pgs = Math.max(1, Math.ceil(rows.length / LIST_PAGE));
    if (listPage >= pgs) listPage = pgs - 1;
    const part = rows.slice(listPage * LIST_PAGE, (listPage + 1) * LIST_PAGE);
    // The alphabetical list can change opponents between clients.
    listEncounters = Object.fromEntries(part.map(p => [p.id, p.rejected ||
      (forms?.prospects.includes(p) ? 'pipe-forms' : 'pipe-start')]));
    const have = new Set(rows.map(letterOf));
    const cur = part.length ? letterOf(part[0]) : '';
    const abc = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ#'].map((l) => `<button class="chip${l === cur ? ' on' : ''}" data-letter="${l}"${have.has(l) ? '' : ' disabled style="opacity:.35;cursor:default"'}>${l}</button>`).join('');
    return `<details id="pipe-list-box" class="card"${listOpen ? ' open' : ''} style="margin-top:14px"><summary style="cursor:pointer;font-weight:600">Client list</summary>
      <div style="margin-top:12px">${part.length ? prospectTable(part, true, false) + `<div class="row" style="flex-wrap:wrap;gap:8px"><span class="grow soft">${listPage * LIST_PAGE + 1}–${listPage * LIST_PAGE + part.length} of ${rows.length}${rows.length >= 500 ? ' (first 500 loaded)' : ''}</span><button class="btn ghost" id="list-prev"${listPage ? '' : ' disabled'}>Previous</button><button class="btn ghost" id="list-next"${listPage < pgs - 1 ? '' : ' disabled'}>Next</button></div>
        <div class="chips" style="margin:10px 0 0;flex-wrap:wrap">${abc}</div>` : '<p class="empty">Nothing ready. Pick businesses under Database.</p>'}</div></details>`;
  };
  const paint = () => {
    const pages = Math.max(1, Math.ceil(all.length / PIPE_PAGE));
    if (pipePage >= pages) pipePage = pages - 1;
    const list = all.slice(pipePage * PIPE_PAGE, (pipePage + 1) * PIPE_PAGE);
    // Preserve the original queue order and hooks. Counts are independent, as
    // the same business can qualify for more than one review queue.
    const queue = (target, title, count, symbols, type = '') => {
      const attr = target.startsWith('pipe-') ? `id="${target}"` : `data-process="${target}"`;
      return `<button type="button" class="btn pbtn ${type} ${notready ? '' : 'encounter'}" ${attr} ${!count ? 'disabled' : ''}>
        ${notready ? `${symbols}<span class="queue-title">${title}</span>` : encounterLabel(target, title) + symbols}
        <b class="queue-count">${count.toLocaleString()}</b>
        <span class="queue-arrow" aria-hidden="true">›</span></button>`;
    };
    const queues = [];
    if (rej && !notready) {
      queues.push(queue('names', 'Rejected names', rejectToDo(rej.lists, 'names', catFilter, procContact).length, icons('name?', 'email')));
      queues.push(queue('logo', 'Rejected logos', rejectToDo(rej.lists, 'logo', catFilter, procContact).length, icons('logo?', 'email')));
    }
    if (!notready) {
      if (forms?.total) queues.push(queue('pipe-forms', 'Email forms', forms.total, icons('logo', 'name', 'form'), 'forms'));
      const problems = probList().length, missing = notReadyTotal();
      if (problems) queues.push(queue('pipe-prob', 'Problematic', problems, icons('logo?', 'name?', 'form'), 'problems'));
      if (missing) queues.push(queue('pipe-notready', 'Not ready', missing, icons('logo?', 'name?')));
      for (const [key, label] of [['several', 'Several locations'], ['specialist', 'Specialists'], ['website', 'Website down'], ['other', 'No contact or failed summary']]) {
        const count = hardN(key);
        if (count) queues.push(queue(key, label, count, icons('logo?', 'name?'), 'other'));
      }
    }
    el.className = 'process-console';
    el.innerHTML = `<div class="process-top"><h1>${notready ? 'Rejected' : 'Quest'}</h1>
      <select id="pipe-cat" aria-label="Industry"><option value="">Every industry</option>${cats.filter(listed).map((c) => `<option value="${esc(c)}"${c === catFilter ? ' selected' : ''}>${esc(tradeName(c))} (${totalN(c).toLocaleString()})</option>`).join('')}</select>${notready ? '' : `<label class="check quest-quick"><input type="checkbox" id="quest-quick"${questQuick ? ' checked' : ''}> Quick review</label>`}</div>
      ${notready ? '' : '<div data-learned></div>'}
      ${(!notready || all.length) ? queue('pipe-start', notready ? 'Process not ready' : 'Approved', all.length ? shown() : 0, notready ? icons('logo?', 'name?') : icons('logo', 'name', 'email'), 'primary') : '<p class="soft">No clients in this queue.</p>'}
      ${queues.length ? `<h2 class="queue-heading">Review encounters</h2><div class="queues">${queues.join('')}</div>` : ''}
      ${!notready && (!rej || !forms) ? '<p class="queue-warning">Some queues could not load. <button class="link" data-retry-queues>Retry</button></p>' : ''}
      ${notready ? '' : listHtml()}
      ${notready ? '' : `<details class="queue-help"><summary>Levels and icons</summary><p>Levels show difficulty. Each count shows clients in that queue. Logged plumbing emails move you along the map.</p><div class="pi-key">${['logo', 'name', 'email', 'form'].map((k) => `<span>${icons(k)} ${PI_LABEL[k]}</span>`).join('')}<span>${icons('name?')} Needs your review</span></div></details>`}
      <p class="soft">${notready
        ? `${res.total.toLocaleString()} are in the factory but missing something: add an email and it moves to <a href="#ready">Quest</a> (${res.readyN.toLocaleString()}). The other ${extraN().toLocaleString()} were turned down on their name or logo before reaching the factory, and have no email.`
        : `Approved clients have a usable logo and email. ${res.notReadyN.toLocaleString()} more are not ready.`}</p>
      ${notready ? `<div class="chips" style="margin-bottom:10px;flex-wrap:wrap">${chip('')}</div>
        <p class="small soft" style="margin:0 0 4px"><b>In the factory, missing something</b> · ${res.total.toLocaleString()}</p>
        <div class="chips" style="margin-bottom:10px;flex-wrap:wrap">${['form', 'none', 'logo'].map(chip).join('')}</div>
        <p class="small soft" style="margin:0 0 4px"><b>Turned down before the factory, no email</b> · ${extraN().toLocaleString()}</p>
        <div class="chips" style="margin-bottom:12px;flex-wrap:wrap">${['rnames', 'rlogo'].map(chip).join('')}</div>` : ''}
      ${!notready ? '' : `<div class="card">
        ${list.length ? prospectTable(list, true, notready) + `<div class="row"><span class="grow soft">${pipePage * PIPE_PAGE + 1}–${pipePage * PIPE_PAGE + list.length} of ${all.length}${all.length >= 500 ? ' (first 500 loaded)' : ''}</span><button class="btn ghost" id="pipe-prev"${pipePage ? '' : ' disabled'}>Previous</button><button class="btn ghost" id="pipe-next"${pipePage < pages - 1 ? '' : ' disabled'}>Next</button></div>` : `<p class="empty">${notready ? 'Nothing missing here.' : 'Nothing ready. Pick businesses under Database.'}</p>`}
      </div>`}`;
    if (!notready) import('./learned.js?v=1').then((L) => L.showLearned($('[data-learned]', el), { api, toast, errText })).catch(() => {});
    on(el, '[data-retry-queues]', () => draw(true));
    if ($('#quest-quick', el)) $('#quest-quick', el).onchange = (e) => { questQuick = e.target.checked; try { localStorage.pwQuestQuick = questQuick ? '1' : '0'; } catch {} };
    $('#pipe-cat', el).onchange = async (e) => { catFilter = e.target.value; pipePage = 0; listPage = 0; [res, forms] = await Promise.all([load(cats), loadForms()]); settle(); all = withExtra(); paint(); };
    on(el, '[data-process]', (b) => startReview(el, b.dataset.process, rejectToDo(rej.lists, b.dataset.process, catFilter, procContact)));
    on(el, '[data-why]', async (b) => { notReason = b.dataset.why; pipePage = 0; res = await load(cats); all = withExtra(); paint(); });
    wireRows(el, notready ? 'pipe-notready' : listEncounters);
    if (!notready) {
      const box = $('#pipe-list-box', el); if (box) box.ontoggle = () => { listOpen = box.open; };
      const goList = (n) => { listPage = n; listOpen = true; paint(); $('#pipe-list-box', el)?.scrollIntoView?.({ block: 'start' }); };
      if ($('#list-prev', el)) $('#list-prev', el).onclick = () => goList(listPage - 1);
      if ($('#list-next', el)) $('#list-next', el).onclick = () => goList(listPage + 1);
      on(el, '[data-letter]', (b) => { const l = b.dataset.letter; const i = sortedAll().findIndex((p) => letterOf(p) === l); if (i >= 0) goList(Math.floor(i / LIST_PAGE)); });
    }
    // the rejected rows open in review mode (Approve / Reject, Paste logo), like the Process buttons
    const rejRows = [...all, ...listExtras()].filter((p) => p.rejected);
    const reviewAll = () => { if (rejRows.length) { review = { mode: 'names', items: new Map(rejRows.map((x) => [x.domain, x])) }; } };
    reviewAll();
    // Start processing: the whole filtered list (not just this page) is the Next client order, starting at the first
    for (const p of [...all, ...listExtras()]) known.set(p.id, p);
    if ($('#pipe-notready', el)) $('#pipe-notready', el).onclick = (b) => act($('#pipe-notready', el), async () => {
      const r2 = await listQueue({ which: 'notready', categories: [], ...(catFilter ? { category: catFilter } : {}) });
      const rows = [...r2.prospects, ...(rej ? [...rejNoEmail(rej, 'names'), ...rejNoEmail(rej, 'logo')] : [])], seen = new Set(), list = rows.filter((x) => !seen.has(x.id) && seen.add(x.id));
      if (!list.length) { toast('Nothing to process in that list.', true); return; }
      for (const p of list) known.set(p.id, p);
      const rr = list.filter((p) => p.rejected); review = rr.length ? { mode: 'names', items: new Map(rr.map((x) => [x.domain, x])) } : null;
      order = list.map((p) => p.id); openQueue('pipe-notready');
    });
    if ($('#pipe-prob', el)) $('#pipe-prob', el).onclick = () => startReview(el, 'logo', probList(), 'pipe-prob');
    if ($('#pipe-forms', el)) $('#pipe-forms', el).onclick = () => { review = null; for (const p of forms.prospects) known.set(p.id, p); order = forms.prospects.map((p) => p.id); if (order.length) openQueue('pipe-forms'); else toast('Nothing to process in that list.', true); };
    if (all.length && $('#pipe-start', el)) $('#pipe-start', el).onclick = () => { review = null; reviewAll(); order = all.map((p) => p.id); openQueue(notready ? 'pipe-notready' : 'pipe-start'); };
    const goPage = (n) => { pipePage = n; paint(); el.scrollIntoView?.({ block: 'start' }); };
    if ($('#pipe-prev', el)) $('#pipe-prev', el).onclick = () => goPage(pipePage - 1);
    if ($('#pipe-next', el)) $('#pipe-next', el).onclick = () => goPage(pipePage + 1);
  };
  paint();
};
// Horizontal ads in Production, grouped by industry.
const AD_LIST = [
  { id: AD_SAMPLE, quote: 'Ignoring problems doesn\'t make them go away', tag: 'plumber1', industry: 'plumbing' },
  { id: AD_SAMPLE2, quote: 'Need saving from scary noises???', tag: 'scary noise', industry: 'plumbing' },
  // Plumber 3's title (the user, 2026-12-05)
  { id: AD_SAMPLE3, quote: 'Plumbing Problems Are Nothing to Lose Sleep Over', tag: 'plumber ad 3', industry: 'plumbing' },
  // Plumber 4's title (the user, 2026-12-07)
  { id: AD_SAMPLE4, quote: 'Is your water heater giving you the cold shoulder?', tag: 'plumber ad 4', industry: 'plumbing' },
  // Papercraft films, drawn live by film/ (film-ads.js). The number a film is called by is its place inside its industry.
  { id: 'film-western-hemlock', film: 'western-hemlock', quote: 'The View', tag: 'The View', industry: 'tree-service' },
  // Tree service verticals (9:16, cut wood style), music only, beside their wide films (2026-12-28)
  { id: 'film-the-view-vertical', film: 'the-view-vertical', quote: 'The View, vertical', tag: 'The View, vertical', industry: 'tree-service', soundOnly: true, tall: true },
  { id: 'film-the-view-rendered', film: 'the-view-rendered', quote: 'The View Rendered', tag: 'The View Rendered', industry: 'tree-service' },
  { id: 'film-the-storm', film: 'the-storm', quote: 'The Storm', tag: 'The Storm', industry: 'tree-service' },
  { id: 'film-the-storm-vertical', film: 'the-storm-vertical', quote: 'The Storm, vertical', tag: 'The Storm, vertical', industry: 'tree-service', soundOnly: true, tall: true },
  { id: 'film-the-kite-eater', film: 'the-kite-eater', inactive: true, quote: 'The Kite Eater', tag: 'The Kite Eater', industry: 'tree-service' },
  // The Kite Eater vertical goes in Inactive (the user, 2026-12-28)
  { id: 'film-the-kite-eater-vertical', film: 'the-kite-eater-vertical', inactive: true, quote: 'The Kite Eater, vertical', tag: 'The Kite Eater, vertical', industry: 'tree-service', soundOnly: true, tall: true },
  { id: 'film-the-midnight-scratch', film: 'the-midnight-scratch', quote: 'The Midnight Scratch', tag: 'The Midnight Scratch', industry: 'tree-service' },
  { id: 'film-the-midnight-scratch-vertical', film: 'the-midnight-scratch-vertical', quote: 'The Midnight Scratch, vertical', tag: 'The Midnight Scratch, vertical', industry: 'tree-service', soundOnly: true, tall: true },
  { id: 'film-the-sunny-room', film: 'the-sunny-room', quote: 'The Sunny Room', tag: 'The Sunny Room', industry: 'tree-service' },
  { id: 'film-the-sunny-room-vertical', film: 'the-sunny-room-vertical', quote: 'The Sunny Room, vertical', tag: 'The Sunny Room, vertical', industry: 'tree-service', soundOnly: true, tall: true },
  // Over the Fence: no voice yet, The View's music (2026-12-28)
  { id: 'film-over-the-fence', film: 'over-the-fence', quote: 'Over the Fence', tag: 'Over the Fence', industry: 'tree-service', soundOnly: true },
  { id: 'film-over-the-fence-vertical', film: 'over-the-fence-vertical', quote: 'Over the Fence, vertical', tag: 'Over the Fence, vertical', industry: 'tree-service', soundOnly: true, tall: true },
  { id: 'film-the-pop-up-book', film: 'the-pop-up-book', inactive: true, quote: 'The Pop-Up Book', tag: 'The Pop-Up Book', industry: 'tree-service' },
  { id: 'film-the-red-door', film: 'the-red-door', quote: 'The Red Door', tag: 'The Red Door', industry: 'landscaping', soundOnly: true },
  { id: 'film-saturdays-back', film: 'saturdays-back', quote: 'Saturdays Back', tag: 'Saturdays Back', industry: 'landscaping', soundOnly: true },
  { id: 'film-whole-family', film: 'whole-family', quote: 'The Whole Family Is Coming', tag: 'The Whole Family Is Coming', industry: 'landscaping', soundOnly: true },
  // Portrait landscaping films (9:16) with animated text and music only.
  { id: 'film-the-red-door-vertical', film: 'the-red-door-vertical', quote: 'The Red Door, vertical', tag: 'The Red Door, vertical', industry: 'landscaping', soundOnly: true, tall: true },
  { id: 'film-saturdays-back-vertical', film: 'saturdays-back-vertical', quote: 'Saturdays Back, vertical', tag: 'Saturdays Back, vertical', industry: 'landscaping', soundOnly: true, tall: true },
  { id: 'film-whole-family-vertical', film: 'whole-family-vertical', quote: 'The Whole Family Is Coming, vertical', tag: 'The Whole Family Is Coming, vertical', industry: 'landscaping', soundOnly: true, tall: true },
  { id: 'film-the-grand-opening-vertical', film: 'the-grand-opening-vertical', quote: 'The Grand Opening, vertical', tag: 'The Grand Opening, vertical', industry: 'landscaping', soundOnly: true, tall: true },
  { id: 'film-other-side-vertical', film: 'other-side-vertical', quote: 'The Other Side of the Fence, vertical', tag: 'The Other Side of the Fence, vertical', industry: 'landscaping', soundOnly: true, tall: true },
  { id: 'film-the-getaway', film: 'the-getaway', quote: 'The Getaway', tag: 'The Getaway', industry: 'landscaping', soundOnly: true },
  { id: 'film-the-grand-opening', film: 'the-grand-opening', quote: 'The Grand Opening', tag: 'The Grand Opening', industry: 'landscaping', soundOnly: true },
  { id: 'film-the-garden-path', film: 'the-garden-path', quote: 'The Garden Path', tag: 'The Garden Path', industry: 'landscaping', soundOnly: true },
  { id: 'film-other-side', film: 'other-side', quote: 'The Other Side of the Fence', tag: 'The Other Side of the Fence', industry: 'landscaping', soundOnly: true },
  { id: 'film-the-napkin-plan', film: 'the-napkin-plan', quote: 'The Napkin Plan', tag: 'The Napkin Plan', industry: 'landscaping', soundOnly: true },
  { id: 'film-the-other-roof', film: 'the-other-roof', quote: 'The Other Roof', tag: 'The Other Roof', industry: 'roofing', soundOnly: true },
  { id: 'film-the-shingle-storm', film: 'the-shingle-storm', quote: 'The Shingle Storm', tag: 'The Shingle Storm', industry: 'roofing', soundOnly: true },
  { id: 'film-the-listing-photo', film: 'the-listing-photo', quote: 'The Listing Photo', tag: 'The Listing Photo', industry: 'roofing', soundOnly: true },
  // Silent review cuts with sample branding: no voice or music yet, not offered to customers.
  { id: 'film-the-patchwork-roof', film: 'the-patchwork-roof', quote: 'The Patchwork Roof', tag: 'The Patchwork Roof (silent review cut)', industry: 'roofing', soundOnly: true },
  { id: 'film-sweeping-up-the-roof', film: 'sweeping-up-the-roof', quote: 'Sweeping Up the Roof', tag: 'Sweeping Up the Roof (silent review cut)', industry: 'roofing', soundOnly: true },
  { id: 'film-the-crew', film: 'the-crew', quote: 'The Crew', tag: 'The Crew', industry: 'landscaping', soundOnly: true },
  // Plumbing verticals drawn live with each client's own words (film/plumber-verticals/). The older four stay in the editor's slots.
  ...['Ignoring Problems', 'Scary Noises', 'Lose Sleep', 'Cold Shoulder'].map((quote, i) => ({ id: 'live-plumber-vertical-' + (i + 1), live: i + 1, quote, tag: 'New vertical ' + (i + 1), industry: 'plumbing', tall: true })),
  // The old cut of vertical 1, which opens on the towel: inactive (the user, 2026-12-27)
  { id: 'live-plumber-vertical-1-old', live: 5, name: 'Old vertical 1', inactive: true, quote: 'Ignoring Problems, towel opening', tag: 'Old vertical 1', industry: 'plumbing', tall: true },
];
let liveFor = '', liveClients = null;   // whose words the live verticals show ('' = the Capeway sample)
let adFilter = '';       // the Industry pull-down ('' = every industry); kept while you move between tabs
let adInactive = false;  // the Status pull-down: active ads unless Inactive is picked
// Make inactive / Make active in each video's Details (the user, 2026-12-27). What was switched is saved online (pwAdmin
// setAdStatus) and remembered here for an instant first picture; AD_LIST's inactive: says the rest.
let adStatus = {}, adSwitches = 0;
try { adStatus = JSON.parse(localStorage.getItem('pwAdStatus')) || {}; } catch { /* storage off */ }
const isInactive = (ad) => adStatus[ad.id] ?? !!ad.inactive;
const keepAdStatus = (next) => { adStatus = next; try { localStorage.setItem('pwAdStatus', JSON.stringify(next)); } catch { /* storage off */ } };
// Every ad is on one page (the user, 2026-12-27). A preview runs a whole video player, and dozens at once would stall a phone.
// A film shows its cover picture and loads only when tapped (a film player is heavy enough to make the page slow to answer);
// the lighter previews load as they come near the screen. Both are emptied once far off, unless their card is open.
function watchFrames(list) {
  const watch = new IntersectionObserver((entries) => { for (const { target: f, isIntersecting } of entries) {
    if (isIntersecting) { if (!f.closest('[data-film-card]')) loadFrame(f); }
    else if (!f.closest('.card')?.querySelector('details[open]')) dropFrame(f);
  } }, { rootMargin: '700px 0px' });
  for (const f of list) watch.observe(f);
  return watch;
}
// Tools (the user, 2026-12-04): the players we use to look at work together. They open in a new tab.
// Their own tab under Creative since 2026-12-05 (were at the bottom of the Ads tab).
const AD_TOOLS = [
  { name: 'Blender viewer', about: 'The Blockout Player: plays the Blender scene so we can review it together.', url: 'https://profilepilot.online/admin/blockout/' },
  { name: 'Code viewer', about: 'Plays the plumber ad that is drawn live in code (three.js).', url: 'https://profilepilot.online/admin/plumber-ad/' },
  { name: 'Remotion viewer', about: 'Plays the Remotion graphics (animated end card and badges) live, scrub the time and pick the package.', url: 'https://profilepilot.online/admin/remotion-viewer' },
];
const toolCard = (t) => `<div class="card" style="margin:0"><p style="font-weight:600;margin:0 0 6px">${esc(t.name)}</p><p class="small soft" style="margin:0 0 12px">${esc(t.about)}</p><a class="btn" href="${esc(t.url)}" target="_blank" rel="noopener">Open</a></div>`;
// Motion Graphics (the user, 2026-12-07): pick an industry first, then see every graphic the ads of that industry use
// (name plates, contact plates, headlines, badges, offer banners, end cards), pulled from each ad's published timeline.json
// (graphics[]: { template, start, duration, doc }). Each one is the same iframe the ad player lays over a shot; the clock is set
// with __setT(seconds since the graphic started). Nothing is rendered or paid for. Drawn over a stand-in picture.
let gfxIndustry = 'plumbing';
const GFX_KIND = { 'lower-third': 'Name plate / contact plate', headline: 'Headline banner', badge: 'Badge', checklist: 'Checklist', offer: 'Offer banner', 'contact-bug': 'Contact bug', 'logo-bug': 'Logo bug', 'end-card': 'End card' };
const gfxKind = (t) => GFX_KIND[t] || (String(t).startsWith('remotion-') ? 'Remotion: ' + String(t).slice(9).replace(/-/g, ' ') : String(t).replace(/-/g, ' '));
// The headings are PLACEMENTS on the picture (the user, 2026-12-07: "the titles are just motion graphics placement"). Where each kind sits:
// name plate and phone/website plate bottom left, badges top right, headline and offer banner along the bottom, logo bottom right.
const GFX_PLACES = ['Top left', 'Top right', 'Bottom left', 'Bottom centre', 'Bottom right', 'Full screen', 'Other'];
const GFX_PLACE_OF = { 'lower-third': 'Bottom left', 'contact-bug': 'Bottom left', badge: 'Top right', checklist: 'Top right', headline: 'Bottom centre', offer: 'Bottom centre', 'logo-bug': 'Bottom right' };
const gfxPlace = (t) => GFX_PLACE_OF[t] || (String(t).includes('end-card') ? 'Full screen' : 'Other');
// which shared-look key each graphic kind's concept choice is saved under (the name plate and contact plate share one), see views.graphics and the player
const GFX_FX_KEY = { 'lower-third': 'lowerThirdFx', 'contact-bug': 'lowerThirdFx', headline: 'headlineFx', badge: 'badgeFx', 'logo-bug': 'logoFx' };
const gfxCache = {};   // ad id -> its graphics list, kept while the page is open
async function gfxOf(id) {
  if (!gfxCache[id]) { const tl = await getPublic(TL_BUCKET + encodeURIComponent(id) + '/timeline.json'); gfxCache[id] = ((tl && tl.graphics) || []).filter((g) => g && g.doc); }
  return gfxCache[id];
}
// MOTION GRAPHICS PAGE (the user, 2026-12-07): pick an industry, then every graphic its ads use, grouped by where it sits on the picture.
// "Everything on the motion graphics page should show the live preview and be selectable ... a consistent layout so the select button
// is always in the same place." So every card is the same: a 16:9 live preview that loops by itself, a name, two lines about it, then
// one footer row with the details on the left and Select on the right. Select saves to the industry's shared look (SHARED_LOOK), the one
// Ads > Look and sound shows and every ad of the industry plays.
//  - Small graphics (plates, badges, headline, logo): the same iframe the ad player lays over a shot, its clock set with __setT; one ~25 fps clock.
//  - End card (phone number, website, business name, graphics package): the real ad player in its silent loop mode (?loop=1&from=fx),
//    with only that one choice changed, so it shows exactly what the ad will play.
// Only cards on screen run; an end-card player is unloaded again once it is well off screen, so a long page stays light.
const FX_GROUPS = () => [
  ['Phone number', 'digitFx', 'digitfx', DIGIT_FX.filter(([v]) => v !== 'none'), 'On the bag the number is etched in brass: the digits never move, only the engraving lights up.'],
  ['Website', 'webFx', 'webfx', WEB_FX.filter(([v]) => v !== 'none'), ''],
  ['Business name', 'nameFx', 'namefx', NAME_FX, 'How the company name comes in on the end card.']];
const LOOK_DEFAULT = { digitFx: 'flash', webFx: 'bounce', nameFx: 'fade', graphics: 'original', lowerThirdFx: 'original', headlineFx: 'original', badgeFx: 'original', logoFx: 'original' };
const GFX_SEC = (title, n, sub, inner) => `<details style="margin:14px 0"><summary style="cursor:pointer;font-size:1.05rem;font-weight:600">${esc(title)} <span class="small soft">(${n})</span></summary>${sub ? `<p class="small soft" style="margin:4px 0 8px">${esc(sub)}</p>` : '<div style="height:8px"></div>'}${inner}</details>`;
views.graphics = async (el) => {
  const inds = [...new Set(AD_LIST.filter((a) => !a.film && !a.live).map((a) => a.industry).filter(Boolean))].sort((a, b) => tradeName(a).localeCompare(tradeName(b)));
  if (!inds.includes(gfxIndustry)) gfxIndustry = inds[0];
  el.innerHTML = `<div style="display:flex;flex-wrap:wrap;gap:12px;align-items:end;margin-bottom:14px"><label style="min-width:220px">Industry<select id="gfx-ind">${inds.map((i) => `<option value="${esc(i)}"${i === gfxIndustry ? ' selected' : ''}>${esc(tradeName(i))}</option>`).join('')}</select></label></div>
    <div id="gfx-body"></div>`;
  const body = $('#gfx-body', el);
  $('#gfx-ind', el).onchange = (e) => { gfxIndustry = e.target.value; fill(); };
  async function fill() {
    body.innerHTML = panelLoader('motion graphics');
    const ads = AD_LIST.filter((a) => a.industry === gfxIndustry && !a.film && !a.live), sh = SHARED_LOOK[gfxIndustry];
    const [got, gal, savedLook] = await Promise.all([Promise.all(ads.map(async (a) => [a, await gfxOf(a.id)])),
      sh ? getPublic(TL_BUCKET + 'shared/' + sh.key + '-gfx-concepts.json') : null, sh ? getPublic(TL_BUCKET + 'shared/' + sh.key + '-look.json') : null]);
    const look = { ...(savedLook || {}) }; delete look.at;
    // the small graphics: the ads' own ("Original") and the new concepts, by placement
    const groups = {}, seen = new Set();
    for (const [a, list] of got) for (const g of list) {
      const sig = g.template + '|' + g.doc; if (seen.has(sig)) continue; seen.add(sig);
      const k = GFX_FX_KEY[g.template]; (groups[gfxPlace(g.template)] = groups[gfxPlace(g.template)] || []).push({ doc: g.doc, D: +g.duration || 3, name: 'Original', about: `As made for ${a.tag || a.id}.`, meta: gfxKind(g.template), fx: k ? [k, 'original'] : null });
    }
    for (const c of (gal && gal.concepts) || []) { const k = GFX_FX_KEY[c.template]; if (!k) continue;
      (groups[gfxPlace(c.template)] = groups[gfxPlace(c.template)] || []).push({ doc: c.doc, D: +c.duration || 3, name: c.name, about: c.about, meta: gfxKind(c.template) + ' · new', fx: [k, c.id] }); }
    const kinds = Object.keys(groups).sort((x, y) => GFX_PLACES.indexOf(x) - GFX_PLACES.indexOf(y));
    // the end card: the real player, looping from just before the phone number, with one choice changed per card
    const ad0 = ads[0], base = ad0 ? `${HORIZONTAL_PLAYER}?embed=1&loop=1&from=fx&c=${encodeURIComponent(ad0.id)}` : '';
    const endSecs = !ad0 ? [] : []
      .concat(FX_GROUPS().map(([name, k, p, list, note]) => [name + ' effects', note, list.map(([v, t]) => { const [n, ...r] = String(t).split(' (');
        return { src: `${base}&graphics=original&${p}=${encodeURIComponent(v)}`, name: n, about: r.join(' (').replace(/\)$/, ''), meta: name, fx: [k, v] }; })]));
    if (!kinds.length && !endSecs.length) { body.innerHTML = `<div class="card"><p class="small soft" style="margin:0">No graphics found for ${esc(tradeName(gfxIndustry))} yet (no published ad timelines with graphics).</p></div>`; return; }
    const items = [];
    const cardOf = (x) => { items.push(x); const i = items.length - 1; return `<div class="card gfx-card" style="margin:0;padding:10px;display:flex;flex-direction:column">
        <div style="position:relative;aspect-ratio:16/9;border-radius:8px;overflow:hidden;background:${x.src ? '#000' : 'linear-gradient(135deg,#3a4a63,#1b2433 60%,#5a3d2b)'}"><iframe data-gfx="${i}" scrolling="no" tabindex="-1" allow="autoplay" style="position:absolute;inset:0;width:100%;height:100%;border:0;background:transparent;pointer-events:none"></iframe></div>
        <p style="font-weight:600;margin:8px 0 2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(x.name)}</p>
        <p class="small soft" style="margin:0;min-height:2.6em;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden" title="${esc(x.about || '')}">${esc(x.about || '')}</p>
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;margin-top:auto;padding-top:8px"><span class="small soft">${esc(x.meta)}${x.D ? ' · ' + x.D.toFixed(1) + ' s' : ''}</span>
          <button type="button" class="btn ghost" style="padding:4px 12px;min-width:104px" data-gfx-sel="${i}"${sh && x.fx ? '' : ' disabled title="Only industries with one shared look can pick graphics"'}>Select</button></div></div>`; };
    const grid = (list) => `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px">${list.map(cardOf).join('')}</div>`;
    body.innerHTML = endSecs.map(([t, note, list]) => GFX_SEC(t, list.length, note, grid(list))).join('')
      + kinds.map((k) => GFX_SEC(k, groups[k].length, '', grid(groups[k]))).join('');
    // SELECT: every card with the chosen value of its look key reads "Selected ✓" (the name plate and contact plate share one key)
    const marks = () => { for (const b of $$('[data-gfx-sel]', body)) { const x = items[+b.dataset.gfxSel]; if (!x.fx || !sh) continue; const [k, v] = x.fx, on = (look[k] || LOOK_DEFAULT[k]) === v;
      b.textContent = on ? 'Selected ✓' : 'Select'; b.className = on ? 'btn' : 'btn ghost'; } };
    marks();
    for (const b of $$('[data-gfx-sel]', body)) b.onclick = async () => {
      const [k, v] = items[+b.dataset.gfxSel].fx, before = look[k]; look[k] = v; marks(); b.textContent = 'Saving…';
      try { const r = await api('saveAdLook', { id: 'shared-' + sh.key, look }); for (const kk of Object.keys(look)) delete look[kk]; Object.assign(look, r.look); delete look.at; marks(); }
      catch (e) { if (before == null) delete look[k]; else look[k] = before; marks(); alert('Not saved: ' + (e.message || e)); }
    };
    // LIVE PREVIEWS: load when on screen; small graphics loop on one shared clock (plays, holds its last frame 0.9 s, plays again);
    // end-card players loop themselves and are unloaded once far off screen
    const setT = (fr, t) => { try { fr.contentWindow.__setT(t); } catch { try { fr.contentWindow.postMessage({ __t: t }, '*'); } catch {} } };
    const live = new Map(), HOLD = 0.9;
    const near = new IntersectionObserver((es) => { for (const e of es) { const fr = e.target, x = items[+fr.dataset.gfx];
      if (e.isIntersecting) { if (fr.dataset.ready) { if (!x.src) live.set(fr, { t0: performance.now(), last: -1 }); continue; } fr.dataset.ready = '1';
        if (x.src) fr.src = x.src; else { fr.addEventListener('load', () => { fr.dataset.loaded = '1'; }, { once: true }); fr.srcdoc = x.doc; live.set(fr, { t0: performance.now(), last: -1 }); } }
      else { live.delete(fr); } } }, { rootMargin: '100px' });
    const far = new IntersectionObserver((es) => { for (const e of es) { const fr = e.target; if (!e.isIntersecting && fr.dataset.ready && items[+fr.dataset.gfx].src) { delete fr.dataset.ready; fr.src = 'about:blank'; } } }, { rootMargin: '900px' });
    for (const fr of $$('iframe[data-gfx]', body)) { near.observe(fr); if (items[+fr.dataset.gfx].src) far.observe(fr); }
    let prev = 0; const run = body.dataset.gfxRun = String(Date.now() + Math.random());
    const tick = (now) => {
      if (!document.body.contains(body) || body.dataset.gfxRun !== run) { near.disconnect(); far.disconnect(); return; }
      if (now - prev >= 40) { prev = now; for (const [fr, st] of live) { if (!fr.dataset.loaded) continue; const x = items[+fr.dataset.gfx], t = ((now - st.t0) / 1000) % (x.D + HOLD), tt = Math.min(t, x.D - 0.01);
        if (tt !== st.last) { st.last = tt; setT(fr, tt); } } }
      requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }
  await fill();
};
// Logos (the user, 2026-12-07): the logo building department. The user picked 22 favorite plumbing logos out of 200 (pwLogoFavs).
// 2026-12-08: the page shows the collections (logos/collections.json: Modern plumber, Retro plumber) with each one's logos and prompt, the
// favorites (collapsed) and Components: the parts kit in logos/parts.js that every logo Claude draws is assembled from.
views.logos = async (el) => {
  const [list, cols, P] = await Promise.all([fetch('logos/plumbing.json?v=2').then((r) => r.json()), fetch('logos/collections.json?v=1').then((r) => r.json()), logoKit()]);
  await P.loadFonts();
  const c0 = P.PALETTES[0], cell = (inner, label) => `<div class="card" style="margin:0;display:flex;flex-direction:column;gap:6px;align-items:center"><div style="background:#fff;border-radius:8px;width:100%;display:flex;align-items:center;justify-content:center;padding:10px;min-height:120px">${inner}</div><p class="small" style="margin:0;text-align:center">${esc(label)}</p></div>`;
  const grid = (min, items) => `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(${min}px,1fr));gap:12px;margin:0 0 18px">${items.join('')}</div>`;
  const h = (t, sub) => `<h3 style="margin:14px 0 4px">${t}</h3>${sub ? `<p class="small soft" style="margin:0 0 10px">${sub}</p>` : ''}`;
  const big = (svg) => svg.replace('<svg ', '<svg style="width:100%;max-height:200px" ');
  const sample = { name: 'Riverside', script: 'The', services: ['Plumbing', 'Heating', 'Drains'], slogan: 'Local. Reliable. Honest.', est: 1987, c: c0, font: P.NAME_FONTS[1], scriptFont: P.SCRIPT_FONTS[0], icon: 'drop', ring: true };
  const SAMPLE_FOR = { badge: { frame: 'shield', icon: 'drop' }, side: { icon: 'drop-check' }, slant: { font: P.NAME_FONTS[4] }, script: { font: P.NAME_FONTS[0], icon: null }, geo: { icon: 'drop', font: P.NAME_FONTS[3] }, seal: { c: P.PALETTES[5], icon: 'wrenches', font: P.NAME_FONTS[0] },
    emblem: { c: P.PALETTES[2], icon: 'drop', font: P.NAME_FONTS[2], name: 'Riverside Plumbing' }, pipeframe: { c: P.PALETTES[1], font: P.NAME_FONTS[0] },
    monogram: { c: P.PALETTES[3], icon: 'drop', font: P.NAME_FONTS[3] }, roofline: { c: P.PALETTES[4], font: P.NAME_FONTS[0], icon: 'house' },
    modern: { c: P.PALETTES.find((x) => x.id === 'cobalt-mint') || c0, font: P.NAME_FONTS.find((f) => f.id === 'poppins'), icon: 'drop', tile: 'square', name: 'Riverside Plumbing' },
    stacked: { c: P.PALETTES.find((x) => x.id === 'teal-sun') || c0, font: P.NAME_FONTS.find((f) => f.id === 'outfit'), icon: 'house-drop', tile: 'circle' },
    wordmark: { c: P.PALETTES.find((x) => x.id === 'slate-coral') || c0, font: P.NAME_FONTS.find((f) => f.id === 'sora'), icon: 'drop', case: 'lower' } };
  // shaped tops with the name fitted under them (name shape "Fit to frame", the default on these)
  const FITTED = [['dome', 'point', 'top', 'drop', 'Dome top, icon over it'], ['gable', 'notch', 'top', 'house-drop', 'Roof peak'], ['mountain', 'flat', 'none', null, 'Mountain range'],
    ['dome', 'round', 'bottom', 'wrench', 'Dome top, icon under it'], ['gable', 'point', 'none', null, 'Roof peak, no icon'], ['mountain', 'point', 'top', 'snowflake', 'Mountain, icon on the summit']];
  el.innerHTML = `<h1>Logos</h1>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin:0 0 12px">${Object.entries(cols.collections).map(([k, C]) => `<button type="button" class="btn${k === cols.default ? '' : ' ghost'}" data-lgcol="${esc(k)}">${esc(C.name)}</button>`).join('')}</div>
    <div id="lg-col"></div>
    <details class="card" style="margin:0 0 16px"><summary style="font-weight:600">Favorite logos (${list.items.length})</summary>
      <p class="small soft" style="margin:8px 0 12px">Plumbers. The examples the logo prompt was written from.</p>
      ${grid(220, list.items.map((x) => `<div class="card" style="margin:0;display:flex;flex-direction:column;gap:8px">
        <div style="background:#fff;border-radius:8px;height:150px;display:flex;align-items:center;justify-content:center;padding:10px"><img src="logos/plumbing/${esc(x.img)}" alt="${esc(x.name)}" loading="lazy" style="max-width:100%;max-height:130px;object-fit:contain"></div>
        <p style="font-weight:600;margin:0">${esc(x.name)}</p><p class="small soft" style="margin:0">${esc(x.domain)} · ${x.reviews} reviews</p></div>`))}</details>
    <details class="card" open style="margin:0 0 16px"><summary style="font-weight:600">Components</summary>
      <p class="small soft" style="margin:8px 0 0">Every logo is put together from these parts: layout × frame × icon × colors × font. Sample name: Riverside.</p>
      ${h('Mix', 'Random combinations of the parts, to see the range.')}
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin:0 0 10px"><button type="button" class="btn" id="lg-mix">Shuffle</button></div><div id="lg-mixgrid"></div>
      ${h('Layouts', 'Retro: six layout types from the favorites and four plumber foundations (1 to 10). Modern: M1 to M3, drawn flat.')}
      ${grid(260, Object.entries(P.LAYOUTS).map(([k, L]) => cell(big(P.drawLogo(k, { ...sample, ...SAMPLE_FOR[k] })), L.name)))}
      ${h('Name shapes', 'How the name is bent. Fit to frame lays the letter tops under a roof, arch or mountain; on shapes with no frame it acts as Arch.')}
      ${grid(260, Object.entries(P.NAME_SHAPES).map(([k, S]) => cell(big(P.drawLogo(k === 'fit' ? 'roofline' : 'side', { ...sample, icon: 'drop-check', c: P.PALETTES[1], font: P.NAME_FONTS[0], nameShape: k })), S.name)))}
      ${h('Fitted to the frame', 'Badges with a shaped top: the letter tops rise in one smooth peak under the edge, kept clear of the icon and the snow cap.')}
      ${grid(240, FITTED.map(([top, bottom, at, icon, label], i) => cell(big(P.drawLogo('badge', { ...sample, frame: 'arch', top, bottom, iconAt: at, icon, est: i % 2 ? null : 1987, c: P.PALETTES[(i * 3) % P.PALETTES.length], font: P.NAME_FONTS[[0, 1, 2, 3, 5, 9][i]] })), label)))}
      ${h('Badge frames', 'Shapes for layout 1.')}
      ${grid(220, Object.entries(P.FRAMES).map(([k, F], i) => cell(big(P.drawLogo('badge', { ...sample, frame: k, c: P.PALETTES[i % P.PALETTES.length], font: P.NAME_FONTS[i % P.NAME_FONTS.length] })), F.name)))}
      ${h('Icons', 'One per logo: solid shapes, light from the upper left, one highlight.')}
      ${grid(120, Object.entries(P.ICONS).map(([k, I]) => cell(P.iconSvg(k, c0, 80), I.name)))}
      ${h('Ribbons and extras')}
      ${grid(220, Object.values(P.EXTRAS).map((E) => cell(big(E.svg(c0)), E.name)))}
      ${h('Colors', 'Palettes taken from the favorites.')}
      ${grid(200, P.PALETTES.map((p) => cell(`<div style="display:flex;gap:4px;flex-wrap:wrap">${[p.main, p.accent, p.accent2, p.ink, p.light].map((x) => `<span style="width:30px;height:30px;border-radius:6px;background:${x};border:1px solid #ccc"></span>`).join('')}</div>`, p.name)))}
      ${h('Fonts', 'Free for commercial use (SIL Open Font License).')}
      ${grid(200, [...P.NAME_FONTS.map((f) => cell(`<span style="font-family:'${f.f}';font-weight:${f.w};font-size:34px;color:#1b2f6b">RIVERSIDE</span>`, `${f.f} · ${f.note}`)),
        ...P.SCRIPT_FONTS.map((f) => cell(`<span style="font-family:'${f.f}';font-size:38px;color:#d62828">Riverside</span>`, `${f.f} · script`))])}
    </details>`;
  const mix = () => { $('#lg-mixgrid', el).innerHTML = grid(260, Array.from({ length: 8 }, () => { const r = P.randomLogo(); return cell(big(r.svg), `${P.LAYOUTS[r.layout].name.slice(3)} · ${r.o.font.f} · ${r.o.c.id}${r.layout === 'badge' ? ' · ' + r.o.frame : ''}`); })); };
  $('#lg-mix', el).onclick = mix; mix();
  // a collection: its logos (the latest per business, pwLogoDesigns) and its prompt
  let want = null;
  const showCol = async (k) => {
    const C = cols.collections[k], box = $('#lg-col', el); want = k;
    el.querySelectorAll('[data-lgcol]').forEach((b) => b.classList.toggle('ghost', b.dataset.lgcol !== k));
    box.innerHTML = panelLoader('logo collection');
    const [prompt, res] = await Promise.all([fetch(`logos/${C.prompt}?v=${Date.now()}`).then((r) => r.text()), api('listLogoDesigns', { collection: k }).catch((e) => ({ error: errText(e) }))]);
    if (want !== k) return;
    const items = res.items || [];
    box.innerHTML = `<div class="card" style="margin:0 0 16px"><p style="font-weight:600;margin:0 0 8px">${esc(C.name)}: logos (${items.length})</p>
        ${res.error ? `<p class="warn">${esc(res.error)}</p>` : items.length ? grid(240, items.map((x) => { let svg; try { svg = big(specSvg(P, x.spec)); } catch { svg = '<p class="small soft">Could not draw</p>'; } return cell(svg, x.business); })) : '<p class="small soft" style="margin:0">None yet. Open a business and use Redo logo with this collection.</p>'}</div>
      <details class="card" style="margin:0 0 16px"><summary style="font-weight:600">${esc(C.name)}: logo prompt</summary>
        <pre style="white-space:pre-wrap;margin:8px 0 0;font:inherit;font-size:.9rem">${esc(prompt)}</pre></details>`;
  };
  el.addEventListener('click', (e) => { const b = e.target.closest('[data-lgcol]'); if (b) showCol(b.dataset.lgcol); });
  showCol(cols.default);
};
views.tools = async (el) => {
  el.innerHTML = `<h1>Tools</h1>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px">${AD_TOOLS.map(toolCard).join('')}</div>`;
};
const previewUrl = id => HORIZONTAL_PLAYER + '?embed=1&c=' + encodeURIComponent(id) + (id === AD_SAMPLE3 ? '&opening=1' : '');
const adCard = (ad) => `<div class="card"><p style="font-size:1.15rem;font-weight:600;margin:0 0 12px">${esc(ad.quote ? `“${ad.quote}”` : 'TBD')}</p>
        <div class="vid-tl${ad.id === AD_SAMPLE3 ? ' opening-review' : ''}"><iframe data-ad-frame="${esc(ad.id)}" src="${esc(previewUrl(ad.id))}" title="${esc(ad.quote || ad.tag)}" allow="autoplay; fullscreen" allowfullscreen loading="lazy"></iframe></div>
        <details class="ad-det" data-ad="${esc(ad.id)}"><summary>Details</summary>
          ${ad.id === AD_SAMPLE2 ? `<p><a class="btn ghost" target="_blank" rel="noopener" href="${HORIZONTAL_PLAYER}?embed=1&c=${AD_SAMPLE2}&pipes=1">Compare pipe sounds</a></p>` : ''}
          <div class="ad-det-body"></div></details></div>`;

// AD DETAILS (the user, 2026-12-05): a "Details" section under each ad, closed until opened. It picks the phone-number
// effect, the website effect, the music and three volumes (saved by pwAdmin saveAdLook to timelines/<id>/look.json,
// which the player reads), and lists every shot as a thumbnail with the prompt that made it (timelines/<id>/shots.json,
// built by video-editor/ad-factory/ad-details.mjs; README rule "Every ad keeps its shot prompts").
const TL_BUCKET = 'https://storage.googleapis.com/skillsprouts-f2787.firebasestorage.app/timelines/';
const DIGIT_FX = [['flash', 'Flash (each digit lights up as it is said)'], ['forge', 'Forge (each digit glows red-hot in the brass, sparks fly)'], ['lightbeam', 'Light beam (light shines out of each engraved digit)'], ['laser', 'Laser etch (a laser burns each digit white-hot to amber, sparks fall)'], ['glint', 'Glint (a sheen runs over each digit, diamond stars pop and twinkle)'], ['none', 'None']];
const WEB_FX = [['bounce', 'Bounce (letters hop left to right)'], ['marker', 'Marker (yellow highlighter stroke)'], ['shine', 'Shine (a light sweep)'], ['water', 'Water fill (the box fills with water, letters turn white)'], ['stamp', 'Rubber stamp (box slams down, ink ring bursts out)'], ['flap', 'Split-flap (letters flip like an airport board)'], ['burst', 'Burst (letters jump out and spring back, a ring pops)'], ['domino', 'Domino (letters tip over in turn and rock back)'], ['browser', 'Browser bar (typed into an address bar, then clicked)'], ['none', 'None']];
const NAME_FX = [['fade', 'Fade in'], ['drop', 'Drop (the plaque falls in, squashes and puffs dust)'], ['hinge', 'Hinge (the plaque swings down from its top edge)'], ['pop', 'Pop (springs out with a twist, then a shine and sparkles)']];   // the business name's entrance (2026-12-07, admin/timeline/namefx.js)
const TITLE_FONTS = [['clay', 'Claymation (Fredoka)'], ['plex', 'Clean (IBM Plex Sans)'], ['block', 'Heavy block (Archivo Black)'], ['serif', 'Serif (Roboto Slab)'], ['nunito', 'Rounded 3D (Nunito)'], ['baloo', 'Chunky rounded 3D (Baloo 2)'], ['mplus', 'Soft rounded 3D (M PLUS Rounded)']];   // the company name on the end card (2026-12-05)
// GRAPHIC CONCEPTS (2026-12-07): picked here or with Select on Motion Graphics; the player swaps in timelines/<id>/gfx-alt.json
const CONCEPT_FX = [['lowerThirdFx', 'Name and contact plates', [['pipe', 'Pipe run'], ['brass', 'Brass plate'], ['label', 'Label maker']]], ['headlineFx', 'Headline banner', [['drop', 'Gravity drop'], ['water', 'Water fill'], ['tape', 'Tape measure']]], ['badgeFx', 'Badges', [['gauge', 'Pressure gauge'], ['sign', 'Hanging sign'], ['coin', 'Brass coin']]], ['logoFx', 'Logo', [['magnet', 'Magnet snap'], ['scroll', 'Scroll unroll'], ['lid', 'Pocket-watch lid']]]];
const VOLS = [['musicVol', 'Music volume'], ['voiceVol', 'Voice volume (narration and announcer)'], ['sfxVol', 'Sound effects volume']];
const getPublic = async (u) => { try { const r = await fetch(u + '?t=' + Date.now(), { cache: 'no-store' }); return r.ok ? await r.json() : null; } catch { return null; } };
const looks = {};   // id -> the saved look, kept while the page is open
// SHARED LOOK (the user, 2026-12-05: "One version of the look and sound details up above ... it will change it for all the plumber
// videos, and then they can still have their own individual shots"). The panel saves timelines/shared/<key>-look.json
// (pwAdmin saveAdLook, id "shared-<key>"), which the player uses for every ad in the group IN PLACE OF the ad's own look.json.
// Each ad's Details then shows only its own shots.
const SHARED_LOOK = { plumbing: { key: 'plumber', name: 'plumber' } };
const GFX_PACKS = [['original', 'Original (pictures with effects)'], ['remotion-1', 'Remotion package 1 (animated, drawn live)']];
const pct = (v) => Math.round((v == null || v === '' ? 1 : Number(v)) * 100);
const lookHtml = (look, tl) => {
  const tracks = (tl.audio || []).filter((a) => a.music && a.id);
  const opt = (list, cur, def) => list.map(([v, t]) => `<option value="${esc(v)}"${v === (cur || def) ? ' selected' : ''}>${esc(t)}${v === def ? ' · default' : ''}</option>`).join('');
  const musicList = tracks.map((a) => [a.id, a.label || a.id]).concat([['none', 'No music']]);
  const rem = look.graphics === 'remotion-1', hide = rem ? ' style="display:none"' : '';
  // GRAPHICS PACKAGE (the user, 2026-12-06): one level above the three style pickers. Original = the pictures with the effects below; Remotion package 1 = the animated end card drawn live (the player reads look.graphics).
  return `<label>Graphics package<select data-k="graphics">${GFX_PACKS.map(([v, t]) => `<option value="${v}"${v === (look.graphics || 'original') ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
      <label data-orig${hide}>Phone number effect<select data-k="digitFx">${opt(DIGIT_FX, look.digitFx, 'flash')}</select></label>
      <label data-orig${hide}>Business name font<select data-k="titleFont">${opt(TITLE_FONTS, look.titleFont, 'clay')}</select></label>
      <label data-orig${hide}>Business name effect<select data-k="nameFx">${opt(NAME_FX, look.nameFx, 'fade')}</select></label>
      <label data-orig${hide}>Website effect<select data-k="webFx">${opt(WEB_FX, look.webFx, 'bounce')}</select></label>
      ${CONCEPT_FX.map(([k, t, list]) => `<label>${esc(t)}<select data-k="${k}">${opt([['original', 'Original']].concat(list), look[k], 'original')}</select></label>`).join('')}
      <label>Music<select data-k="music">${opt(musicList, look.music, tl.musicDefault || (tracks[0] && tracks[0].id) || 'none')}</select></label>
      ${VOLS.map(([k, t]) => `<label>${t}: <b data-out="${k}">${pct(look[k])}%</b><input type="range" min="0" max="200" step="10" value="${pct(look[k])}" data-k="${k}"></label>`).join('')}`;
};
// the look controls in "body" (its .ad-look, [data-status] and [data-reset]): every change saves to "saveId", then reload() refreshes the players
function wireLook(body, look, tl, saveId, reload, savedMsg, html = lookHtml) {
  const status = $('[data-status]', body);
  let timer, revision = 0, pending = Promise.resolve();
  // Serialize writes so a slow response cannot overwrite a newer control change.
  const save = () => {
    clearTimeout(timer);
    const rev = ++revision;
    status.textContent = 'Saving…';
    timer = setTimeout(() => {
      pending = pending.then(async () => {
        if (rev !== revision) return;
        try {
          const r = await api('saveAdLook', { id: saveId, look: { ...look } });
          if (rev !== revision) return;
          for (const k of Object.keys(look)) delete look[k];
          Object.assign(look, r.look);
          delete look.at;
          status.textContent = savedMsg;
          reload();
        } catch (e) {
          if (rev === revision) status.textContent = 'Not saved: ' + (e.message || e);
        }
      });
    }, 700);
  };
  body.addEventListener('input', (e) => { const k = e.target.dataset.k; if (!k || e.target.type !== 'range') return; $(`[data-out="${k}"]`, body).textContent = e.target.value + '%'; });
  body.addEventListener('change', (e) => { const k = e.target.dataset.k; if (!k) return;
    if (e.target.type === 'range') { const n = Number(e.target.value) / 100; if (n === 1) delete look[k]; else look[k] = n; }
    else look[k] = e.target.value;
    if (k === 'graphics') $$('[data-orig]', body).forEach((l) => { l.style.display = look.graphics === 'remotion-1' ? 'none' : ''; });
    save(); });
  $('[data-reset]', body).onclick = () => { for (const k of Object.keys(look)) delete look[k]; $('.ad-look', body).innerHTML = html(look, tl); save(); };
}
const reloadAd = (id) => { const fr = document.querySelector(`iframe[data-ad-frame="${CSS.escape(id)}"]`); if (!fr) return; const url = `${previewUrl(id)}&t=${Date.now()}`; if (fr.dataset.src) { fr.dataset.src = url; if (!fr.dataset.on) return; } fr.src = url; };
// The four plumber cuts share the same hanging signs. Use the graphic's
// published key as its ID so a missing sign never renumbers its neighbors.
function mountSigns(panel, ad, timeline) {
  const body = $('[data-signs-body]', panel);
  let loaded = false;
  panel.ontoggle = async () => {
    if (!panel.open || loaded) return;
    loaded = true;
    body.innerHTML = panelLoader('signs');
    const pack = await getPublic(TL_BUCKET + ad.id + '/gfx-alt.json');
    const signs = Object.entries(pack?.badge?.sign || {}).filter(([id, doc]) =>
      /^\d+$/.test(id) && typeof doc === 'string' && doc && timeline.graphics?.[id]?.template === 'badge');
    if (!signs.length) {
      loaded = false;
      body.textContent = 'Could not load the signs. Close and reopen Signs to retry.';
      return;
    }
    body.innerHTML = '<p class="small soft">These hanging signs appear in all four horizontal plumber ads.</p><div class="sign-grid"></div>';
    const grid = $('.sign-grid', body);
    for (const [id, doc] of signs) {
      const title = 'Plumber Sign #' + id;
      const duration = timeline.graphics[id].duration;
      const card = document.createElement('article');
      card.innerHTML = `<div class="sign-stage"><iframe sandbox="allow-scripts" tabindex="-1" title="${title}"></iframe></div>
        <div class="sign-caption"><strong>${title}</strong><button type="button" class="btn ghost" aria-label="Replay ${title}" disabled>Replay</button></div>`;
      const frame = $('iframe', card), replay = $('button', card);
      const seek = t => frame.contentWindow.postMessage({__t:t}, '*');
      const hold = () => seek(duration - .55);
      frame.onload = () => { hold(); replay.disabled = false; };
      frame.srcdoc = plumberSign(id, doc);
      grid.append(card);
      replay.onclick = () => {
        replay.disabled = true;
        const start = performance.now();
        function tick(now) {
          if (!card.isConnected) return;
          const t = (now - start) / 1000;
          if (!panel.open || t >= duration) {
            hold();
            replay.disabled = false;
            return;
          }
          seek(t);
          requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      };
    }
  };
}
// the shared panel above the ads, one per industry in SHARED_LOOK that has ads in the list
async function openSharedLook(holder, industry) {
  const { key, name } = SHARED_LOOK[industry], ads = AD_LIST.filter((ad) => ad.industry === industry && !ad.live);
  const [tl, saved] = await Promise.all([getPublic(TL_BUCKET + ads[0].id + '/timeline.json'), getPublic(TL_BUCKET + 'shared/' + key + '-look.json')]);
  if (!tl) { holder.innerHTML = '<p class="small soft">Could not load the ' + esc(name) + ' ads.</p>'; return; }
  const look = { ...(saved || {}) }; delete look.at;
  holder.innerHTML = `<div class="card" style="margin-bottom:14px"><details><summary style="cursor:pointer"><h3 style="display:inline;margin:0;font-size:16px">End Card</h3></summary>
    <p class="small soft" style="margin:0 0 10px">These settings apply to all ${ads.length} ${esc(name)} ads. Each ad's own shots are under its Details.</p>
    <div class="ad-look">${lookHtml(look, tl)}</div>
    <div class="row" style="flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0 0"><span class="small soft grow" data-status>Changes save by themselves and every ${esc(name)} ad below reloads with them.</span>
      <button class="btn ghost" data-reset style="padding:8px 14px">Back to the ads as made</button></div></details></div>
    <div class="card" style="margin-bottom:14px"><details data-signs>
      <summary style="cursor:pointer"><h3 style="display:inline;margin:0;font-size:16px">Signs</h3></summary>
      <div data-signs-body></div>
    </details></div>`;
  mountSigns($('[data-signs]', holder), ads[0], tl);
  wireLook(holder, look, tl, 'shared-' + key, () => ads.forEach((ad) => reloadAd(ad.id)), `Saved. Every ${name} ad has the new look.`);
}
// COST (the user, 2026-12-05: "log the cost for each video, including regenerations ... list it in the details of each video").
// shots.json carries it (video-editor/ad-factory/ad-details.mjs, from the ad factory's cost log): costs = what this ad paid for, by kind,
// models and regenerations, plus "borrowed" shots another ad paid for (the shared plumber template); shots[].cost = the clip and the
// pictures it was made from, every try counted. Spend before 2026-12-05 was added from the old generation logs and given to an ad by date.
const COST_KIND = { video: 'AI video', image: 'Pictures', voice: 'Voice', music: 'Music', sfx: 'Sound effects', script: 'Script', cloud: 'Cloud test pictures and recordings' };
const MODEL_NAME = (m) => String(m)
  .replace('bytedance/seedance-2.0/mini/reference-to-video', 'Seedance 2.0 mini').replace('bytedance/seedance-2.0/reference-to-video', 'Seedance 2.0')
  .replace('fal-ai/bytedance/seedream/v4.5/text-to-image', 'Seedream 4.5').replace('fal-ai/bytedance/seedream/v4.5/edit', 'Seedream 4.5 edit')
  .replace('fal-ai/kling-video/o1/image-to-video', 'Kling O1').replace('fal-ai/elevenlabs/sound-effects/v2', 'ElevenLabs sound effects')
  .replace('gemini-3.1-flash-image', 'Gemini image').replace(/^lyria-.*/, 'Lyria music').replace(/^gemini-.*-tts$/, 'Gemini voice').replace(/^gemini-.*-lite$/, 'Gemini Flash-Lite');
const costUsd = (n) => '$' + (n || 0).toFixed(n && n < 0.1 ? 3 : 2);
const AD_NAME = (id) => (id === 'template-plumber1' ? 'the Plumber 1 template' : (AD_LIST.find((x) => x.id === id) || {}).tag || id);
function costHtml(c) {
  if (!c) return '<p class="small soft">No cost breakdown yet (video-editor/ad-factory/ad-details.mjs builds it).</p>';
  const lent = (c.borrowed || []).reduce((a, b) => a + b.usd, 0), kinds = Object.entries(c.steps || {}).sort((a, b) => b[1].usd - a[1].usd);
  const models = Object.entries(c.models || {}).sort((a, b) => b[1] - a[1]);
  const from = [...new Set((c.borrowed || []).map((b) => b.from))].map(AD_NAME).join(', ');
  // the headline is THE total (the user, 2026-12-05): every paid try, regenerations included, plus the shared shots it plays
  return `<div class="ad-cost">
      <div class="ad-cost-big"><b>${costUsd(c.total + lent)}</b><span class="small soft">total, every try included</span></div>
      <div class="ad-cost-big"><b>${c.regenerations || 0}</b><span class="small soft">regenerations (extra tries)</span></div></div>
    <p class="small soft" style="margin:4px 0 0">${costUsd(c.total)} made for this ad${lent ? ` + ${costUsd(lent)} of shared shots (paid under ${esc(from)})` : ''}${c.at ? ` · as of ${esc(new Date(c.at).toLocaleString())}` : ''}</p>
    ${kinds.length ? `<div class="ad-cost-kinds">${kinds.map(([k, v]) => `<span><b>${esc(COST_KIND[k] || k)}</b> ${costUsd(v.usd)} <span class="soft">· ${v.calls} call${v.calls === 1 ? '' : 's'}</span></span>`).join('')}</div>` : ''}
    ${models.length ? `<p class="small soft" style="margin:6px 0 0">Models: ${models.map(([m, n]) => `${esc(MODEL_NAME(m))} ×${n}`).join(', ')}</p>` : ''}
    ${c.unpriced ? `<p class="small soft" style="margin:4px 0 0">${c.unpriced} older call${c.unpriced === 1 ? '' : 's'} with no price on file, counted as $0.</p>` : ''}`;
}
function shotCost(sc) {
  if (!sc) return '';
  const models = [...new Set(sc.parts.flatMap((p) => p.models || []))].map(MODEL_NAME), regen = sc.tries - sc.parts.length;
  return `<p class="small ad-shot-cost"><b>${costUsd(sc.usd)}</b> · ${sc.tries} tries${regen > 0 ? ` (${regen} regeneration${regen === 1 ? '' : 's'})` : ''} · ${esc(models.join(', '))}</p>
    <p class="small soft" style="margin:0 0 6px">${sc.parts.map((p) => `${esc(p.shot)} ${p.step === 'image' ? 'picture' : 'clip'}: ${p.tries}× ${costUsd(p.usd)}${p.from ? ` (from ${esc(p.from.split(', ').map(AD_NAME).join(', '))})` : ''}`).join(' · ')}</p>`;
}
async function openAdDetails(box) {
  const id = box.dataset.ad, body = $('.ad-det-body', box), ad = AD_LIST.find((x) => x.id === id) || {}, shared = SHARED_LOOK[ad.industry];
  body.innerHTML = panelLoader('ad details');
  if (ad.film) return openFilmDetails(box, body, ad);
  const [tl, shotsDoc, saved, costsNow] = await Promise.all([getPublic(TL_BUCKET + id + '/timeline.json'), getPublic(TL_BUCKET + id + '/shots.json'), shared ? null : getPublic(TL_BUCKET + id + '/look.json'), getPublic(TL_BUCKET + id + '/costs.json')]);
  if (!tl) { body.innerHTML = '<p class="small soft">This ad has no timeline yet.</p>'; return; }
  const look = looks[id] = { ...(saved || {}) }; delete look.at;
  const shots = (shotsDoc && shotsDoc.shots) || [];
  // the sample's shot list, cut the same way as the video (ProfilePilot's latest-cuts.js, also what client pages play)
  if (id === AD_SAMPLE) try { (await import('https://profilepilot-e9d73.web.app/admin/timeline/latest-cuts.js')).editShots(shots); } catch (e) { console.warn(e); }
  const shotRow = (sh, n) => `<div class="ad-shot">
      ${sh.thumb ? `<img src="${esc(sh.thumb)}?v=${shotsDoc.version || 0}" alt="" loading="lazy">` : `<div class="ad-shot-none small soft">${sh.type === 'phone-tap' ? 'Phone tap: drawn live, not generated' : sh.type === 'black' ? 'Blank' : 'No picture'}</div>`}
      <div style="min-width:0"><p style="font-weight:600;margin:0 0 2px">${n + 1}. ${esc(sh.label)}</p>
        <p class="small soft" style="margin:0 0 6px">${sh.duration ? sh.duration.toFixed(2) + ' s' : ''}${sh.model ? ' · ' + esc(sh.model) : ''}</p>
        ${shotCost(sh.cost)}
        ${sh.refs && sh.refs.length ? `<p class="small soft" style="margin:0 0 4px">Reference images</p><div class="ad-refs">${sh.refs.map((r) => typeof r === 'string' ? `<span class="small soft">${esc(r)}</span>` : r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener" title="${esc(r.name)}"><img src="${esc(r.url)}?v=${shotsDoc.version || 0}" alt="${esc(r.name)}" loading="lazy"></a>` : `<span class="small soft">${esc(r.name)} (missing)</span>`).join('')}</div>` : ''}
        ${sh.prompt ? `<pre class="ad-prompt">${esc(sh.prompt)}</pre><button class="btn ghost" data-copy="${n}" style="padding:7px 12px;font-size:13px">Copy prompt</button>` : (sh.type === 'video' ? '<p class="small soft" style="margin:0">No saved prompt for this shot.</p>' : '')}</div></div>`;
  body.innerHTML = (shared ? `<p class="small soft" style="margin:10px 0 4px">End Card settings apply to all ${esc(shared.name)} ads. <a target="_blank" rel="noopener" href="${plumberAds.includes(id) ? HORIZONTAL_PLAYER + '?embed=1&c=' : TIMELINE_PLAYER + '?c='}${esc(id)}">Open the full editor player</a></p>`
    : `<h3 style="margin:10px 0 8px;font-size:15px">Look and sound</h3>
    <div class="ad-look">${lookHtml(look, tl)}</div>
    <div class="row" style="flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0 4px"><span class="small soft grow" data-status>Changes save by themselves and the player above reloads with them.</span>
      <button class="btn ghost" data-reset style="padding:8px 14px">Back to the ad as made</button>
      <a class="btn ghost" style="padding:8px 14px" target="_blank" rel="noopener" href="${plumberAds.includes(id) ? HORIZONTAL_PLAYER + '?embed=1&c=' : TIMELINE_PLAYER + '?c='}${esc(id)}">Open the full editor player</a></div>`) + `
    <h3 style="margin:18px 0 8px;font-size:15px">Cost</h3>
    ${costHtml(costsNow || (shotsDoc && shotsDoc.costs))}
    <h3 style="margin:18px 0 8px;font-size:15px">Shots (${shots.length || (tl.segments || []).length})</h3>
    ${shots.length ? shots.map(shotRow).join('') : '<p class="small soft">The shot list for this ad has not been built yet (video-editor/ad-factory/ad-details.mjs).</p>'}`;
  if (!shared) wireLook(body, look, tl, id, () => reloadAd(id), 'Saved. The player above has the new look.');
  body.addEventListener('click', (e) => { const b = e.target.closest('[data-copy]'); if (!b) return; const sh = shots[Number(b.dataset.copy)];
    navigator.clipboard.writeText(sh.prompt).then(() => { b.textContent = 'Copied'; setTimeout(() => (b.textContent = 'Copy prompt'), 1500); }, () => { b.textContent = 'Copy failed'; }); });
}
// a papercraft film's Details: the same panel with the options a film really has
const filmName = (ad) => ad.live ? `${tradeName(ad.industry)} · ${ad.name || 'New vertical ' + ad.live} · ${ad.quote}` : `${tradeName(ad.industry)} · ${ad.tall ? 'Vertical' : 'Horizontal'} video ${AD_LIST.filter((x) => x.industry === ad.industry && !x.tall === !ad.tall).indexOf(ad) + 1} · ${ad.quote}${ad.inactive ? ' · Inactive' : ''}`;
async function openFilmDetails(box, body, ad) {
  const card = box.closest('[data-film-card]'), id = ad.id;
  const [film, doc, saved] = await Promise.all([getPublic(`/film/${ad.film}/film.json`), getPublic(TL_BUCKET + id + '/shots.json'), getPublic(TL_BUCKET + id + '/look.json')]);
  if (!film) throw new Error('the film did not answer.');
  const look = looks[id] = { ...(saved || {}) }; delete look.at; let colour = look.colour || '';
  const html = filmLookHtml({ ...film, soundOnly: ad.soundOnly }, esc, pct, ad.soundOnly ? VOLS.filter(([k]) => k !== 'sfxVol') : VOLS), shots = (doc && doc.shots) || [];
  body.innerHTML = `<h3 style="margin:10px 0 8px;font-size:15px">Look and sound</h3>
    <div class="ad-look">${html(look)}</div>
    <div class="row" style="flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0 4px"><span class="small soft grow" data-status>Changes save by themselves and show in the player above.</span>
      <button class="btn ghost" data-reset style="padding:8px 14px">Back to the ad as made</button></div>
    <h3 style="margin:18px 0 8px;font-size:15px">Cost</h3>
    ${costHtml(doc && doc.costs)}
    <h3 style="margin:18px 0 8px;font-size:15px">Shots (${shots.length})</h3>
    ${shots.map((sh, n) => `<div class="ad-shot"><img src="${esc(sh.thumb)}?v=${doc.version || 0}" alt="" loading="lazy">
      <div style="min-width:0"><p style="font-weight:600;margin:0 0 2px">${n + 1}. ${esc(sh.label)}</p><p class="small soft" style="margin:0 0 6px">${sh.from.toFixed(1)}–${sh.to.toFixed(1)} s</p><p class="small" style="margin:0">${esc(sh.text)}</p></div></div>`).join('')}`;
  // a new colour repaints every paper piece, so the film loads again; everything else changes in place
  wireLook(body, look, null, id, () => { if ((look.colour || '') !== colour) { colour = look.colour || ''; reloadFilm(card); } else tellFilm(card, look); }, 'Saved. The player above has the new look.', html);
  // the player takes a choice at once, so it can be heard while it saves, and also if it can't be saved
  const hearNow = () => tellFilm(card, look);
  body.addEventListener('change', (e) => { if (e.target.dataset.k && e.target.dataset.k !== 'colour') hearNow(); });
  $('[data-reset]', body).addEventListener('click', hearNow);
}
// Production remembers one format per browser. Older "both" preferences open the editor.
const AD_SHAPES = [['both', 'Both'], ['horizontal', 'Horizontal'], ['vertical', 'Vertical']];   // Both is the default (the user, 2026-12-27)
const AD_VERTICAL_SLOTS = { plumbing: 4 };
const VERTICAL_PLAYER = 'https://profilepilot-e9d73.web.app/admin/vertical/';
const adShape = () => { let v = ''; try { v = localStorage.getItem('pwAdShape2') || ''; } catch { /* storage off */ } return v === 'horizontal' || v === 'vertical' ? v : 'both'; };
// one column, each with its own Details laid out like the horizontal ads' (the user, 2026-12-10, phone first); the three parts
// stay empty until a real vertical ad exists
const VERTICAL_PARTS = [['Cost', 'What this video cost to make, every try included.'], ['Shots', 'Each shot with its picture, model, reference images and prompt.']];
// A vertical ad with music of its own (the user, 2026-12-14): 1940s orchestral scores, cut to end where the ad ends.
const VERTICAL_OWN_MUSIC = {};
// Local auditions only. ProfilePilot currently forces the shower track, so these
// synced scores use a Studio copy of cut 1. Leave the shared look and other ads alone.
const ROSS_STEADY_SWING = [
  ['g1', 'Easy Does It · clarinet and brass'],
  ['g2', 'Sidewalk Strut · muted trumpet'],
  ['g3', 'Lucky Break · sax and trumpet'],
  ['g4', 'Top Hat Shuffle · swinging reeds'],
  ['g5', 'Right on Time · brass and drums'],
];
const ROSS_SWING = [
  ['s1', 'Silk and Spats · sweet saxes'],
  ['s2', 'The Leaky Lindy · muted trumpet'],
  ['s3', 'Tick Tock Hop · vibraphone'],
  ['s4', 'Blue Note Blues · smoky tenor'],
  ['s5', 'Swing Shift · brass and drums'],
];
const ROSS_ORCHESTRAL = [
  ['1', 'A Little Silver Lining · flute and harp'],
  ['2', 'The Drip Detective · playful pizzicato'],
  ['3', 'Sunday in June · oboe waltz'],
  ['4', 'The Midnight Plumber · piano and clarinet'],
  ['5', 'A Hero in Overalls · horn march'],
];
const ROSS_JAZZ = [
  ['j1', 'Café on the Corner · violin'],
  ['j2', 'Pocket Change · acoustic guitar'],
  ['j3', 'A Paris Morning · clarinet'],
  ['j4', 'Hot Club Hustle · guitar duet'],
  ['j5', 'One Last Turn · violin and accordion'],
];
const ROSS_GENRES = [
  { key: 'jazz', name: 'Gypsy Jazz', groups: [['Gypsy Jazz', ROSS_JAZZ]] },
  { key: 'swing', name: 'Big Band Swing', groups: [
    ['Swing Shift · steady tempo', ROSS_STEADY_SWING], ['Big Band Swing · original', ROSS_SWING],
  ] },
  { key: 'orchestra', name: 'Orchestral', groups: [['Orchestral', ROSS_ORCHESTRAL]] },
];
function setupRossMusic(box) {
  const frame = $('iframe', box.closest('.card'));
  const original = frame.src, storageKey = 'pw.vertical.plumbing.1.score';
  box.innerHTML = `<div class="ad-look">
    <label style="display:block">Genre<select data-genre style="width:100%">
      <option value="">All genres</option>
      ${ROSS_GENRES.map(g => `<option value="${g.key}">${esc(g.name)}</option>`).join('')}
    </select></label>
    <label style="display:block;margin-top:8px">Track<select data-track style="width:100%"></select></label>
    <p class="small soft" style="margin:4px 0 8px">Saved in this browser only</p>
    <audio hidden controls preload="none" aria-label="Listen to the score alone" style="width:100%"></audio></div>`;
  const genre = $('[data-genre]', box), track = $('[data-track]', box), audio = $('audio', box);
  const sessionOnly = () => { $('p', box).textContent = 'Preview for this session'; };
  const read = key => {
    try { return localStorage.getItem(key); } catch { sessionOnly(); return null; }
  };
  const genreOf = id => ROSS_GENRES.find(g => g.groups.some(([, list]) => list.some(([v]) => v === id)));
  const saved = read(storageKey);
  const savedGenre = genreOf(saved);
  // Older versions saved just the track ID. Infer its genre on the first visit.
  genre.value = read(storageKey + '.filter') === '' ? '' : (savedGenre?.key || '');
  function populate(id) {
    const selected = ROSS_GENRES.find(g => g.key === genre.value);
    track.replaceChildren();
    if (!selected) track.add(new Option('Shared music (default)', ''));
    const groups = selected ? selected.groups : ROSS_GENRES.flatMap(g => g.groups);
    for (const [name, list] of groups) {
      const parent = groups.length === 1 ? track : document.createElement('optgroup');
      if (parent !== track) { parent.label = name; track.append(parent); }
      for (const [value, title] of list) parent.append(new Option(title, value));
    }
    if (Array.from(track.options).some(opt => opt.value === id)) track.value = id;
  }
  function apply() {
    const id = track.value;
    audio.pause();
    audio.hidden = !id;
    if (id) audio.src = 'ross/score-' + id + '.mp3';
    else audio.removeAttribute('src');
    const url = id ? new URL('music/vertical.html?v=21&ad=1&score=' + id, document.baseURI).href : original;
    if (frame.src !== url) frame.src = url;
    try {
      localStorage.setItem(storageKey, id);
      localStorage.setItem(storageKey + '.filter', genre.value);
      const active = genreOf(id);
      if (active) localStorage.setItem(storageKey + '.' + active.key, id);
    } catch { sessionOnly(); }
  }
  genre.addEventListener('change', () => {
    populate(genre.value ? read(storageKey + '.' + genre.value) : track.value);
    apply();
  });
  track.addEventListener('change', apply);
  populate(saved);
  apply();
}
const verticalCard = (i) => `<div class="card"><p style="font-size:1.15rem;font-weight:600;margin:0 0 12px">Vertical video ${i + 1}</p>
  <div class="ad-vslot"><iframe src="music/vertical.html?v=21&ad=${i + 1}" data-vframe="plumbing" title="Vertical video ${i + 1}" allow="autoplay; fullscreen" allowfullscreen loading="lazy"></iframe></div>
  <div class="row" style="margin-top:8px"><span class="small soft">Rough draft</span>
    <button class="btn ghost" data-edit-vertical="${i + 1}">Edit video ${i + 1}</button></div>${i === 0 ? '<div data-ross-music></div>' : ''}${VERTICAL_OWN_MUSIC[i + 1] ? `<div data-vown="${i + 1}"></div>` : ''}
  <details class="ad-det ad-vdet"><summary>Details</summary><div class="ad-det-body">${VERTICAL_PARTS.map(([t, about]) => `<h3 style="margin:14px 0 4px;font-size:15px">${t}</h3><p class="small soft" style="margin:0">Nothing yet. ${about}</p>`).join('')}</div></details></div>`;
// One look for all the vertical ads of an industry (the user, 2026-12-10): caption style, music, volume. The player
// (admin/vertical/ on ProfilePilot) reads timelines/shared/<name>-vertical-look.json.
const VERTICAL_LOOK = { plumbing: { id: 'vertical-plumber', name: 'plumber' } };
// the user, 2026-12-18: one music choice only, the 1940s shower score (every older track was removed from the list)
const VERTICAL_MUSIC = [['shower-score', '1940s orchestral score (shower ad)', 'music-shower-score.mp3']];
async function verticalLook(name) {
  const look = { ...await getPublic(TL_BUCKET + 'shared/' + name + '-vertical-look.json') };
  // a style once kept in this browser only (the server didn't know it yet): online now, so clients get it too
  try {
    const key = 'pwVerticalStyle:'+name, mine = localStorage.getItem(key);
    const { at, ads, ...own } = look;
    if (mine && mine !== look.graphics) { look.graphics = own.graphics = mine; if (!at) return look; await api('saveAdLook', { id: 'vertical-'+name, look: own }); }
    if (mine) localStorage.removeItem(key);
  } catch {}
  return look;
}
async function openVerticalLook(holder, industry, onSaved) {
  const { VERTICAL_STYLES } = await import('./music/captions.js?v=8');
  const { id, name } = VERTICAL_LOOK[industry];
  const look = await verticalLook(name); delete look.at;
  const opts = (list, cur) => list.map(([v, t], i) => `<option value="${v}"${v === (cur || list[0][0]) ? ' selected' : ''}>${esc(t)}${i ? '' : ' · default'}</option>`).join('');
  holder.innerHTML = `<div class="card" style="margin-bottom:14px"><h3 style="margin:0 0 4px;font-size:16px">Look and sound: all ${AD_VERTICAL_SLOTS[industry]} vertical ${esc(name)} ads</h3>
    <div class="ad-look"><label>Graphics<select data-k="graphics">${opts(VERTICAL_STYLES, look.graphics)}</select></label>
      <label>Music<select data-k="music">${opts(VERTICAL_MUSIC, look.music)}</select></label>
      <audio controls preload="none" data-listen style="width:100%;margin:2px 0 8px"></audio>
      <label>Music volume: <b data-out>${Math.round((look.musicVol ?? 1) * 100)}%</b><input type="range" min="0" max="100" step="10" value="${Math.round((look.musicVol ?? 1) * 100)}" data-k="musicVol"></label></div>
    <p class="small soft" data-status style="margin:10px 0 0">Changes save by themselves and the vertical ads reload with them.</p></div>`;
  const listen = $('[data-listen]', holder), status = $('[data-status]', holder); let timer = null;
  const track = () => { const m = VERTICAL_MUSIC.find(([v]) => v === look.music) || VERTICAL_MUSIC[0]; listen.hidden = !m[2]; if (m[2]) listen.src = VERTICAL_PLAYER + m[2] + '?v=2'; };
  track();
  // drawn under that ad's card but saved with the shared look, so neither control overwrites the other
  const owns = Object.entries(VERTICAL_OWN_MUSIC).flatMap(([n, list]) => {
    const box = $(`[data-vown="${n}"]`, holder.parentElement); if (!box) return [];
    const k = 'music' + n;
    box.innerHTML = `<div class="ad-look"><label>Music for this ad only<select data-k="${k}">${list.map(([v, t]) => `<option value="${v}"${v === (look[k] || '') ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label><audio controls preload="none" style="width:100%;margin:2px 0 8px"></audio></div>`;
    const audio = $('audio', box);
    const show = () => { const m = list.find(([v]) => v === (look[k] || '')); audio.hidden = !m?.[2]; if (m?.[2]) audio.src = VERTICAL_PLAYER + m[2] + '?v=2'; };
    show();
    return [{ box, k, show }];
  });
  const changed = (e) => { const k = e.target.dataset.k; if (!k) return;
    look[k] = k === 'musicVol' ? Number(e.target.value) / 100 : e.target.value;
    if (k === 'music') track();
    owns.find((o) => o.k === k)?.show();
    clearTimeout(timer); status.textContent = 'Saving…';
    timer = setTimeout(async () => {
      const key = 'pwVerticalStyle:'+name;
      try {
        await api('saveAdLook', { id, look });
        try { localStorage.removeItem(key); } catch {}
        status.textContent = 'Saved. All the vertical ' + name + ' ads have the new look.';
      } catch (err) {
        if (!['marquee','blueprint','ribbon'].includes(look.graphics)) {
          status.textContent = 'Not saved: ' + (err.message || err); return;
        }
        try { localStorage.setItem(key,look.graphics); }
        catch { status.textContent = 'Unable to save graphics.'; return; }
        status.textContent = 'Graphics saved on this browser only. Shared settings could not be saved.';
      }
      onSaved(look.graphics);
      $$(`iframe[data-vframe="${industry}"]`).forEach((fr) => { fr.src = fr.src.replace(/&t=\d+$/, '') + '&t=' + Date.now(); }); }, 700); };
  owns.forEach((o) => o.box.addEventListener('change', changed));
  holder.addEventListener('input', (e) => { if (e.target.dataset.k === 'musicVol') $('[data-out]', holder).textContent = e.target.value + '%'; });
  holder.addEventListener('change', changed);
}
const verticalHtml = (c) => `${VERTICAL_LOOK[c] ? `<div data-vlook="${c}"></div>` : ''}<div class="ad-vlist">${Array.from({ length: AD_VERTICAL_SLOTS[c] }, (_, i) => verticalCard(i)).join('')}</div>`;
views.production = (el) => {
  let shape = location.hash === '#music' ? 'vertical' : adShape();
  let frameWatch;
  el.innerHTML = `<div class="production-controls">
    <label>Format<select id="ad-shape">${AD_SHAPES.map(([k,t]) => `<option value="${k}">${t}</option>`).join('')}</select></label>
    <label>Industry<select id="ad-cat"></select></label>
    <label>Status<select id="ad-status"><option value="">Active</option><option value="inactive">Inactive</option></select></label>
  </div>
  <div id="ad-shared"></div><div id="ad-list"></div>
  <details class="production-previews card" hidden>
    <summary>Vertical previews and shared settings</summary>
    <div id="ad-vertical"></div>
  </details>
  <div data-editor hidden></div>`;
  const format = $('#ad-shape',el), industry = $('#ad-cat',el), status = $('#ad-status',el);
  status.value = adInactive ? 'inactive' : '';
  const shown = () => AD_LIST.filter((a) => isInactive(a) === adInactive);
  const slots = () => (adInactive ? AD_VERTICAL_SLOTS : {});   // the editor's slots, their previews and shared settings are all inactive (2026-12-27)
  const previews = $('.production-previews',el), gallery = $('#ad-vertical',el), editor = $('[data-editor]',el);
  format.value = shape;
  let studio;
  function showEditor(show) {
    editor.hidden = !show;
    if (show && !studio) {
      editor.innerHTML = panelLoader('editor');
      studio = import('./music/studio.js?v=64').then(({mountStudio}) =>
        mountStudio(editor, {toast, loaderIcons:LOADER_ICONS, verticalLook:verticalLook(VERTICAL_LOOK.plumbing.name), saveOnline:(data) => api('saveVerticalAd', data)})
      ).catch(e => { editor.textContent = errText(e); });
    }
    editor.dispatchEvent(new Event('productionvisibility'));
  }
  function clearPreviews() {
    for (const audio of $$('audio',gallery)) audio.pause();
    gallery.replaceChildren();
  }
  function showPreviews() {
    clearPreviews();
    if (!previews.open || previews.hidden) return;
    editor.dispatchEvent(new Event('productionpause'));
    gallery.innerHTML = Object.keys(AD_VERTICAL_SLOTS).filter(c=>!adFilter || c===adFilter).map(verticalHtml).join('');
    $$('[data-ross-music]',gallery).forEach(setupRossMusic);
    for (const h of $$('[data-vlook]',gallery)) {
      openVerticalLook(h,h.dataset.vlook,graphics=>{
        editor.dispatchEvent(new CustomEvent('productionstyle',{detail:graphics}));
      }).catch(e=>{ h.textContent = errText(e); });
    }
  }
  previews.ontoggle = showPreviews;
  gallery.onclick = async e => {
    const edit = e.target.closest('[data-edit-vertical]');
    if (!edit) return;
    await studio;
    if (editor.hidden || !edit.isConnected) return;
    const picker = $('[data-ad]',editor);
    if (!picker || picker.disabled) return toast('Wait for the editor to finish loading.',true);
    previews.open = false;
    if (picker.value !== edit.dataset.editVertical) {
      picker.value = edit.dataset.editVertical;
      picker.dispatchEvent(new Event('change'));
    }
    picker.focus({preventScroll:true});
    el.scrollIntoView({block:'start'});
  };
  // vertical videos by industry: the editor's slots plus any tall film
  const tallCounts = () => shown().filter(a=>a.tall).reduce((n,{industry:c})=>({...n,[c]:(n[c]||0)+1}), {...slots()});
  function fillIndustries() {
    if (shape === 'vertical' && !tallCounts()[adFilter]) adFilter = '';
    const counts = shape === 'horizontal' ? {} : tallCounts();
    if (shape !== 'vertical') for (const {industry:c,tall} of shown()) if (!tall) counts[c]=(counts[c]||0)+1;
    const cats=Object.keys(counts).sort((a,b)=>tradeName(a).localeCompare(tradeName(b)));
    // an industry that only has horizontal videos is still in the vertical menu; picking it switches the format
    const wideOnly = shape === 'vertical' ? [...new Set(shown().map(a=>a.industry))].filter(c=>!counts[c]) : [];
    if (!cats.includes(adFilter)) adFilter='';
    industry.replaceChildren(new Option(`Every industry (${Object.values(counts).reduce((n,v)=>n+v,0)})`,''),
      ...cats.map(c=>new Option(`${tradeName(c)} (${counts[c]})`,c)),
      ...wideOnly.map(c=>new Option(`${tradeName(c)} (horizontal)`,c)));
    industry.value=adFilter;
  }
  function paint() {
    const vertical = shape!=='horizontal';   // shows the vertical editor and previews
    const edits = vertical && adInactive && (!adFilter || !!AD_VERTICAL_SLOTS[adFilter]);   // the editor and previews are only for industries with editor slots
    if (!edits) previews.open=false;
    previews.hidden=!edits;
    showEditor(edits);
    showPreviews();
    const list = shown().filter(ad=>(shape==='both' || !!ad.tall===vertical) && (!adFilter || ad.industry===adFilter));
    const sh = Object.keys(SHARED_LOOK).filter((c) => list.some((ad) => ad.industry === c && !ad.live)), holder = $('#ad-shared', el);
    if (holder.dataset.for !== sh.join()) { holder.dataset.for = sh.join(); holder.innerHTML = sh.map((c) => `<div data-shared="${esc(c)}"></div>`).join('');
      for (const c of sh) {
        const target = $(`[data-shared="${CSS.escape(c)}"]`,holder);
        openSharedLook(target,c).catch(e=>{ target.textContent=errText(e); });
      }
    }
    frameWatch?.disconnect();
    $('#ad-list', el).innerHTML = list.map((ad, i) => ad.live ? (list.findIndex((x) => x.live) !== i ? '' : '<div class="card"><label>Show it for <select data-live-for><option value="">Capeway (sample)</option></select></label></div>') + liveCard(ad, filmName(ad), liveFor, esc) : ad.film ? filmCard(ad, filmName(ad), esc) : adCard(ad)).join('') .replace(/(<iframe data-[\w-]+="[^"]*") src=/g, '$1 data-src=') || (shape === 'vertical' || edits ? '' : '<p class="soft">No ads for this industry yet.</p>');
    const pick = $('[data-live-for]', el);
    if (pick) {
      liveClients ||= api('listProcessed').then((r) => r.items).catch(() => { liveClients = null; return []; });
      liveClients.then((items) => { for (const c of items) pick.add(new Option([c.business, c.city].filter(Boolean).join(', ') || c.id, c.id)); pick.value = liveFor; });
      pick.onchange = () => { liveFor = pick.value; for (const f of $$('iframe[data-live]', el)) { f.dataset.src = liveSrc(f.dataset.live, liveFor); if (f.dataset.on) f.src = f.dataset.src; } };
    }
    for (const c of el.querySelectorAll('[data-film-card]')) setupFilm(c, list.find((ad) => ad.film === c.dataset.filmCard), esc, api);
    for (const d of el.querySelectorAll('#ad-list details.ad-det')) d.addEventListener('toggle', () => { if (d.open && !d.dataset.loaded) { d.dataset.loaded = '1'; openAdDetails(d).catch((e) => { d.dataset.loaded = ''; $('.ad-det-body', d).innerHTML = '<p class="small soft">Could not load: ' + esc(e.message || e) + '</p>'; }); } });
    frameWatch = watchFrames($$('iframe[data-src]', $('#ad-list', el)));
    addStatusButtons(list);
    if (!list.length) $('#ad-list', el).innerHTML = `<p class="small soft">No ${adInactive ? 'inactive' : 'active'} videos here.</p>`;
  };
  // the music of a live vertical, saved like a film's look; the player reads it when it loads
  function liveMusic(det, frame, ad) {
    const id = 'film-plumber-vertical-' + ad.live, label = document.createElement('label'), note = document.createElement('p');
    label.innerHTML = 'Music<select disabled>' + LIVE_MUSIC.map(([v, n]) => `<option value="${v}">${n}</option>`).join('') + '</select>';
    note.className = 'small soft'; note.textContent = 'Saves by itself. Press play above to hear it.';
    det.append(label, note);
    const pick = $('select', label);
    getPublic(TL_BUCKET + id + '/look.json').catch(() => null).then((look) => { pick.value = look?.music || ''; pick.disabled = false; });
    pick.onchange = async () => {
      pick.disabled = true; note.textContent = 'Saving…';
      try {
        await api('saveAdLook', { id, look: pick.value ? { music: pick.value } : {} });
        note.textContent = 'Saved. Press play above to hear it.';
        if (frame.dataset.on) frame.src = frame.dataset.src;
      } catch (e) { note.textContent = 'Not saved: ' + errText(e); }
      pick.disabled = false;
    };
  }
  // called after the Details listeners are on, so the Details made here for a live vertical only holds its button
  function addStatusButtons(list) {
    for (const card of $$('#ad-list > .card', el)) {
      const frame = $('iframe[data-ad-frame], iframe[data-live]', card);
      const ad = frame && list.find((a) => frame.dataset.live ? a.live === Number(frame.dataset.live) : a.id === frame.dataset.adFrame);
      if (!ad) continue;
      let det = $('details.ad-det', card);
      if (!det) { det = document.createElement('details'); det.className = 'ad-det'; det.innerHTML = '<summary>Details</summary>'; card.append(det); }
      const row = document.createElement('p'), b = document.createElement('button'), label = () => (isInactive(ad) ? 'Make active' : 'Make inactive');
      row.style.margin = '10px 0'; b.type = 'button'; b.className = 'btn ghost'; b.style.padding = '8px 14px'; b.textContent = label();
      row.append(b); $('summary', det).after(row);
      if (ad.live) liveMusic(det, frame, ad);
      b.onclick = async () => {
        const inactive = !isInactive(ad);
        b.disabled = true; b.textContent = 'Saving…';
        try { await api('setAdStatus', { id: ad.id, inactive }); }
        catch (e) { b.disabled = false; b.textContent = label(); return toast('Not saved: ' + errText(e), true); }
        adSwitches++; keepAdStatus({ ...adStatus, [ad.id]: inactive });
        toast(`“${ad.quote}” is now ${inactive ? 'inactive' : 'active'}.`);
        if (!format.isConnected) return;
        // take only this card away, so the rest keep playing and the page stays where it is
        const redrawn = !card.isConnected, was = adFilter;
        card.remove(); fillIndustries();
        if (redrawn || adFilter !== was || !$('#ad-list iframe', el)) paint();
      };
    }
  }
  industry.onchange = () => {
    adFilter=industry.value;
    if (shape==='vertical' && adFilter && !tallCounts()[adFilter]) {
      shape=format.value='horizontal';
      try { localStorage.setItem('pwAdShape2',shape); } catch {}
      fillIndustries();
    }
    paint();
  };
  status.onchange = () => {
    adInactive = status.value === 'inactive';
    fillIndustries();
    paint();
  };
  format.onchange = () => {
    shape=format.value;
    try { localStorage.setItem('pwAdShape2',shape); } catch {}
    fillIndustries();
    paint();
  };
  fillIndustries();
  paint();
  // what was switched on another device: redraw only if it changes which ads are which
  const asked = adSwitches;
  api('getAdStatus').then(({ ads }) => {
    if (asked !== adSwitches) return;
    const changed = AD_LIST.some((a) => (ads[a.id] ?? !!a.inactive) !== isInactive(a));
    keepAdStatus(ads);
    if (changed && format.isConnected) { fillIndustries(); paint(); }
  }).catch((e) => toast('Could not check which ads are inactive: ' + errText(e), true));
};
views.ready = readyList('ready');
views.notready = readyList('notready');
views.pipeline = async () => { location.hash = '#ready'; };   // old links

// ---------------------------------------------------------------- rejected
// Rejected (the user's ask, 2026-12-02): every business left out, grouped by why, filterable by industry.
// The pool file carries both the businesses the factory can pitch (items) and, since 2026-12-02, every business that
// stopped earlier (rejected: site down, several locations, name, logo...), each with its reason, so all of them show
// here. Flagged names come from Firestore; By hand = Reject on the details panel (stage skip). The industry pick comes
// first and every count below it (tabs, To decide / Rejected, logo problems) follows it.
const WHY = { 'no logo': 'No logo found', 'logo background': 'Logo background not plain', 'logo source': 'Logo not from their site\'s logo tag', 'logo not screened': 'Logo not checked yet', 'logo format': 'Logo file type (AVIF)', specialist: 'Specialist plumber',
  'several locations': 'Several locations', website: 'Website down or empty', 'no contact': 'No email, form or logo', 'summary failed': 'Website summary failed' };
const R = { tab: 'names', cat: '', why: '', q: '', page: 0, help: false, done: 'todo' };
// Process rejected names / logos (the user, 2026-12-02): go through a Rejected list one by one in the details panel.
// review = { mode: 'names' | 'logo', items: Map(domain -> list item) }; each business becomes a prospect when it opens.
// Approve = the whole Advance run (names skip the name check; logos use the pasted logo); Reject = skip.
let review = null;
// businesses confirmed as rejected (pwConfig/rejectDone): domain -> tab; loaded with the page
let rejectDone = {};
const quest = questActions({ api, note: (id, tab) => { if (tab) rejectDone[id] = tab; else delete rejectDone[id]; } });
const sameName = (s) => String(s || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, ' ').replace(/\b(llc|inc|co|corp|ltd|the)\b/g, '').trim();
// the Rejected lists (names, logo, several...), shared by the Rejected view and the Factory floor's Process buttons
async function buildRejected() {
  if (!pool) { try { pool = await loadPool(); } catch (e) { if (e.code !== 'storage/object-not-found') throw e; } }
  const [{ names }, { prospects: skipped }, { done }] = await Promise.all([api('listFlaggedNames'), api('listProspects', { stage: 'skip' }), api('listRejectDone')]);
  rejectDone = done || {};
  const items = pool ? pool.items : [], stopped = pool ? pool.rejected || [] : [];
  const byDomain = new Map([...stopped, ...items].map((i) => [i.domain, i]));
  const fromPool = (i, reason) => ({ id: i.domain, name: i.name, domain: i.domain, category: i.category, city: i.city, state: i.state, reason, src: i });
  // a decision made on this page (pwConfig/rejectDone): "kept" = approved, any other value = rejected
  const decided = (d, fallback) => rejectDone[d] === 'kept' ? 'approved' : rejectDone[d] ? 'rejected' : fallback;
  // Flagged names live here now (the user, 2026-12-02: moved off Factory floor), every status, with Keep / Reject.
  const named = new Map();
  for (const n of names) {
    const i = byDomain.get(n.domain || n.id) || {};
    named.set(n.domain || n.id, { id: n.id, name: n.name || i.name || n.id, domain: n.domain || n.id, category: i.category || '', city: i.city || '', state: i.state || '', reason: n.reason || '', status: n.status && n.status !== 'pending' ? n.status : decided(n.domain || n.id, 'pending'), say: n.say || '', updatedAt: n.updatedAt, flagged: true, src: i });
  }
  // a name that failed the check (hardName 1) is still to decide; only hardName 2 (excluded-names.json) is rejected for good.
  // Pools built before 2026-12-02 evening used 1 for both: there, a failed check carries the words it worried about (note).
  for (const i of items) if (i.hardName && !named.has(i.domain)) named.set(i.domain, { ...fromPool(i, i.note || 'The voice got it wrong'), status: decided(i.domain, i.hardName === 2 || !i.note ? 'rejected' : 'pending') });
  for (const i of stopped) if (i.why === 'name' && !named.has(i.domain)) named.set(i.domain, { ...fromPool(i, i.note || 'Failed the name check'), status: decided(i.domain, 'pending') });
  // a name still in question is the real reason: its logo was never screened because the name stopped it first, so it
  // belongs under Names, not Logo (2026-12-02: Process rejected logos was showing name rejects as "Logo not checked yet")
  const nameHeld = (d) => named.has(d) && named.get(d).status !== 'approved';
  const noMake = items.filter((i) => !i.canMake && !nameHeld(i.domain));
  const LOGO = ['no logo', 'logo background', 'logo source', 'logo not screened', 'logo format'];
  const markDone = (list) => list.map((x) => ({ ...x, status: decided(x.domain, 'pending') }));
  const lists = {
    names: [...named.values()],
    logo: markDone([...noMake.filter((i) => i.why !== 'specialist'), ...stopped.filter((i) => LOGO.includes(i.why) && !nameHeld(i.domain))].map((i) => fromPool(i, WHY[i.why] || 'No usable logo'))),
    several: markDone(stopped.filter((i) => i.why === 'several locations').map((i) => fromPool(i, WHY['several locations']))),
    specialist: markDone([...noMake, ...stopped].filter((i) => i.why === 'specialist').map((i) => fromPool(i, WHY.specialist))),
    website: markDone(stopped.filter((i) => i.why === 'website').map((i) => fromPool(i, WHY.website))),
    other: markDone(stopped.filter((i) => ['no contact', 'summary failed'].includes(i.why)).map((i) => fromPool(i, WHY[i.why]))),
    hand: skipped.map((p) => ({ id: p.id, name: p.business, domain: p.domain || p.id, category: p.category, city: p.city, state: p.state, reason: p.notes ? String(p.notes).slice(0, 120) : 'Rejected on its details panel', open: true }))
  };
  return { lists, skipped };
}
// what a Process button walks through, A to Z, in one industry (or all)
const rejectToDo = (lists, kind, cat, contact = '') => lists[kind].filter((x) => (!cat || baseCat(x.category) === baseCat(cat)) && x.status === 'pending' && x.domain && (!contact || (contact === 'form' ? ['form', 'page'].includes(contactOf(x.src || {})) : contactOf(x.src || {}) === contact))).sort((a, c) => String(a.name).localeCompare(String(c.name)));
function startReview(el, kind, list, encounter = kind) {
  if (!list.length) { toast('Nothing to process in that list.', true); return; }
  wireRows(el);
  review = { mode: kind, items: new Map(list.map((x) => [x.domain, x])) };
  order = list.map((x) => x.domain);
  openQueue(encounter);
}
// A queue opens in the quick review (the user, 2026-12-29), or in the client panel when Quick review is switched off on the Quest. Same businesses, same
// order, same actions. Details in the quick review carries on in the panel from the business it is on.
let questQuick = true; try { questQuick = localStorage.pwQuestQuick !== '0'; } catch {}
async function openQueue(encounter) {
  if (!questQuick) return openProspect(order[0], encounter);
  if (!auth.currentUser || clientSession || drawer.open || $('.pwq')) return;
  unlockCues();
  const rv = review, from = view, ids = order, Q = await import('./quest-review.js?v=2').catch(() => null);
  if (!Q) { toast('Quick review didn\'t load, so this is the client panel.', true); return openProspect(ids[0], encounter); }
  const items = ids.map((id) => { const item = rv && rv.items.get(id); return item ? { id, name: item.name || item.business || id, item, mode: item.mode || rv.mode, add: { ...addItem(item), domain: id } } : { id, name: (known.get(id) || {}).business || id }; });
  Q.openQuest({ api, actions: quest, toast, errText, toPng, plainName, cleanSay, web, cue: playCue, items, title: 'Quick review',
    why: (x) => (x.item ? WHY[(x.item.src || {}).why] || '' : ''),
    details: (rest) => { if (view !== from) return; order = rest; review = rv; openProspect(rest[0], encounter); },
    closed: () => { if (view === from && !clientSession) draw(false); } });
}
views.rejected = async (el) => {
  const { lists } = await buildRejected();
  const TABS = { names: 'Names', logo: 'Logo', several: 'Several locations', specialist: 'Specialist', website: 'Website down', other: 'Other', hand: 'Rejected by hand' };
  for (const k of Object.keys(TABS)) if (k !== 'names' && k !== 'hand' && !lists[k].length) delete TABS[k];
  if (!TABS[R.tab]) R.tab = 'names';
  // every industry with anything rejected; the count is each business once, whatever its reasons
  const allCats = new Map();
  { const seen = new Set();
    for (const k of Object.keys(TABS)) for (const x of lists[k]) { const key = x.domain || x.id; if (seen.has(key)) continue; seen.add(key); allCats.set(baseCat(x.category), (allCats.get(baseCat(x.category)) || 0) + 1); } }
  const total = [...allCats.values()].reduce((a, b) => a + b, 0);
  const cats = [...allCats.keys()].filter(Boolean).sort((a, b) => tradeName(a).localeCompare(tradeName(b)));
  if (R.cat && !allCats.has(R.cat)) R.cat = '';
  const FL = { pending: 'To decide', approved: 'Kept (with note)', rejected: 'Rejected' };
  const DONE = { todo: 'To decide', done: 'Rejected' };   // Logo and Several locations: confirmed or not
  const nameCard = (n) => `<div class="card" data-id="${esc(n.id)}"><div class="row" style="flex-wrap:wrap"><div class="grow"><b>${esc(n.name)}</b>${n.category ? ` <span class="small soft">· ${esc(tradeName(n.category))}</span>` : ''}<br>
      <span class="small soft"><a class="soft" href="https://${esc(n.domain)}" target="_blank" rel="noopener noreferrer">${esc(n.domain)}</a>${[n.city, n.state].filter(Boolean).length ? ' · ' + esc([n.city, n.state].filter(Boolean).join(', ')) : ''}${n.reason ? ' · ' + esc(n.reason) : ''}${n.updatedAt ? ' · ' + when(n.updatedAt) : ''}</span></div></div>
      ${n.flagged ? `<div class="row" style="flex-wrap:wrap;gap:8px;margin-top:10px"><input class="grow" data-say placeholder="How it is said, written as a respelling, e.g. Zachow = Zack-cow" value="${esc(n.say)}" style="min-width:240px">
        <button class="btn" data-set="approved">Keep, with this note</button>
        ${n.status === 'rejected' ? '' : '<button class="btn ghost" data-set="rejected">Reject</button>'}
        ${n.status === 'pending' ? '' : '<button class="btn ghost" data-set="pending">Back to undecided</button>'}</div>` : ''}</div>`;
  const inCat = (list) => R.cat ? list.filter((x) => baseCat(x.category) === R.cat) : list;
  // what a Process button walks through, A to Z (its button shows how many)
  // tabs with a decision count only what is still to decide, so they match the Process buttons (the user, 2026-12-02)
  const DECIDE = ['names', 'logo', 'several'];
  const toDo = (kind) => rejectToDo(lists, kind, R.cat);
  const hasDone = () => R.tab === 'logo' || R.tab === 'several';
  const paint = () => {
    const all = inCat(lists[R.tab]);
    const base = R.tab === 'names' ? all.filter((n) => n.status === flaggedTab) : hasDone() ? all.filter((x) => x.status === (R.done === 'done' ? 'rejected' : 'pending')) : all;
    const whyCount = {};
    for (const x of base) whyCount[x.reason] = (whyCount[x.reason] || 0) + 1;
    const whys = Object.keys(whyCount).sort();
    if (!whys.includes(R.why)) R.why = '';
    const q = R.q.toLowerCase();
    const found = base.filter((x) => (!R.why || x.reason === R.why) && (!q || `${x.name} ${x.domain} ${x.city}`.toLowerCase().includes(q))).sort((a, b) => String(a.name).localeCompare(String(b.name)));
    const pages = Math.max(1, Math.ceil(found.length / 50)); R.page = Math.min(R.page, pages - 1);
    const row = (x) => `<tr${x.open ? ` class="click" data-open="${esc(x.id)}"` : ''}>
            <td>${x.open ? `<button class="link"><b>${esc(x.name)}</b></button>` : `<b>${esc(x.name)}</b>`}<br><a class="small soft" href="https://${esc(x.domain)}" target="_blank" rel="noopener noreferrer">${esc(x.domain)}</a></td>
            <td>${x.category ? esc(tradeName(x.category)) : ''}</td>
            <td>${esc([x.city, x.state].filter(Boolean).join(', '))}</td>
            <td class="small">${esc(x.reason)}</td>${R.tab === 'several' && x.status === 'pending' ? `<td><button class="btn red" data-reject-name="${esc(x.domain)}" style="white-space:nowrap">Reject all named this</button></td>` : ''}</tr>`;
    el.innerHTML = `<div class="row" style="flex-wrap:wrap;gap:8px;align-items:center"><h1 style="margin:0">Rejected</h1><label style="margin:0;display:flex;align-items:center;gap:6px;flex-wrap:wrap"><span class="small soft">Industry</span> <select id="r-cat"><option value="">Every industry (${total.toLocaleString()})</option>${cats.map((c) => `<option value="${esc(c)}"${R.cat === c ? ' selected' : ''}>${esc(tradeName(c))} (${allCats.get(c).toLocaleString()})</option>`).join('')}</select></label>${R.tab === 'names' ? '<button class="chip" id="r-q-help" title="How flagged names work" aria-expanded="' + R.help + '">?</button>' : ''}
        <span class="grow"></span><button class="btn blue" data-process="names">Process rejected names (${toDo("names").length.toLocaleString()})</button><button class="btn green" data-process="logo">Process rejected logos (${toDo("logo").length.toLocaleString()})</button></div>
      ${R.tab === 'names' ? `<p class="soft card" id="r-help"${R.help ? '' : ' hidden'}>The name check isn't sure the AI voice can say these. Reject one and it is skipped for good, or write how it is said and it stays in. <b>Write it with an equals sign: the word as written, then how to spell it so the voice says it right, like <code>Zachow = Zack-cow</code>.</b> Several are fine, separated by commas. A note without an equals sign changes nothing. Numbers like 1st, 24/7 and AAA are already handled. The factory picks up your answers the next time <code>flagged-sync.mjs</code> runs.</p>` : ''}
      <div class="chips">${Object.entries(TABS).map(([k, label]) => `<button class="chip${k === R.tab ? ' on' : ''}" data-tab="${k}">${label} ${(DECIDE.includes(k) ? inCat(lists[k]).filter((x) => x.status === 'pending') : inCat(lists[k])).length.toLocaleString()}</button>`).join('')}</div>
      ${R.tab === 'names' ? `
      <div class="row" style="flex-wrap:wrap;gap:8px;margin-bottom:12px">${Object.keys(FL).map((k) => `<button class="btn ${k === flaggedTab ? '' : 'ghost'}" data-fl="${k}">${FL[k]} (${all.filter((n) => n.status === k).length.toLocaleString()})</button>`).join('')}</div>` : ''}
      ${hasDone() ? `
      <div class="row" style="flex-wrap:wrap;gap:8px;margin-bottom:12px">${Object.keys(DONE).map((k) => `<button class="btn ${k === R.done ? '' : 'ghost'}" data-done="${k}">${DONE[k]} (${all.filter((x) => x.status === (k === 'done' ? 'rejected' : 'pending')).length.toLocaleString()})</button>`).join('')}</div>` : ''}
      ${!pool && R.tab !== 'hand' ? '<p class="warn">The pool hasn\'t been built yet, so only names rejected by hand show here.</p>' : ''}
      ${pool && !pool.rejected ? '<p class="small soft">This pool is older than the full rejected list. It refreshes by itself within six hours.</p>' : ''}
      <div class="card">
        <div class="grid">
          ${whys.length > 1 ? `<label>Why<select id="r-why"><option value="">Every reason (${base.length.toLocaleString()})</option>${whys.map((w) => `<option value="${esc(w)}"${w === R.why ? ' selected' : ''}>${esc(w)} (${whyCount[w].toLocaleString()})</option>`).join('')}</select></label>` : ''}
          <label>Search<input id="r-q" type="search" value="${esc(R.q)}" placeholder="name, city or website"></label>
        </div>
        <p class="soft" style="margin:12px 0 4px">${found.length.toLocaleString()} business${found.length === 1 ? '' : 'es'}</p>
        ${found.length && R.tab === 'names' ? `</div>${found.slice(R.page * 50, R.page * 50 + 50).map(nameCard).join('')}<div class="card">` : ''}
        ${found.length ? `${R.tab === 'names' ? '' : `<div class="scroll"><table><thead><tr><th>Business</th><th>Industry</th><th>Where</th><th>Why</th>${R.tab === 'several' && R.done === 'todo' ? '<th></th>' : ''}</tr></thead><tbody>
          ${found.slice(R.page * 50, R.page * 50 + 50).map(row).join('')}
        </tbody></table></div>`}
        <div class="row" style="flex-wrap:wrap"><button class="btn ghost" id="r-prev"${R.page ? '' : ' disabled'}>Back</button><span class="soft">Page ${R.page + 1} of ${pages}</span><button class="btn ghost" id="r-next"${R.page < pages - 1 ? '' : ' disabled'}>Next</button></div>` : '<p class="empty">Nothing here.</p>'}
      </div>`;
    on(el, '[data-tab]', (b) => { R.tab = b.dataset.tab; R.why = ''; R.done = 'todo'; R.page = 0; paint(); });
    on(el, '[data-fl]', (b) => { flaggedTab = b.dataset.fl; R.page = 0; paint(); });
    on(el, '[data-done]', (b) => { R.done = b.dataset.done; R.why = ''; R.page = 0; paint(); });
    on(el, '[data-set]', (b) => {
      const card = b.closest('[data-id]'), say = $('[data-say]', card).value.trim();
      if (b.dataset.set === 'approved' && !say) { toast('Write how it is said first.', true); return; }
      act(b, () => api('saveFlaggedName', { id: card.dataset.id, status: b.dataset.set, say }), 'Saved.').then((r) => {
        if (!r) return;
        const n = lists.names.find((x) => x.id === card.dataset.id);
        if (n) { n.status = b.dataset.set; n.say = say; n.updatedAt = Date.now(); }
        paint();
      });
    });
    // Several locations: rejecting one rejects every business with the same name (the user, 2026-12-02)
    on(el, '[data-reject-name]', (b) => {
      const one = lists.several.find((x) => x.domain === b.dataset.rejectName); if (!one) return;
      const key = sameName(one.name), same = lists.several.filter((x) => x.status === 'pending' && sameName(x.name) === key);
      act(b, async () => { for (let i = 0; i < same.length; i += 500) await api('markRejectDone', { ids: same.slice(i, i + 500).map((x) => x.domain), tab: 'several' }); return true; },
        `Rejected ${same.length.toLocaleString()} named ${one.name}.`).then((r) => { if (!r) return; for (const x of same) { x.status = 'rejected'; rejectDone[x.domain] = 'several'; } paint(); });
    });
    $('#r-cat', el).onchange = (e) => { R.cat = e.target.value; R.why = ''; R.page = 0; paint(); };
    if ($('#r-q-help', el)) $('#r-q-help', el).onclick = () => { R.help = !R.help; paint(); };
    // every undecided one of that kind in the chosen industry: the number on its button
    on(el, '[data-process]', (b) => {
      startReview(el, b.dataset.process, toDo(b.dataset.process));
    });
    if ($('#r-why', el)) $('#r-why', el).onchange = (e) => { R.why = e.target.value; R.page = 0; paint(); };
    const qBox = $('#r-q', el);
    qBox.oninput = () => { R.q = qBox.value; R.page = 0; paint(); const b = $('#r-q', el); b.focus(); b.setSelectionRange(b.value.length, b.value.length); };
    if ($('#r-prev', el)) { $('#r-prev', el).onclick = () => { R.page--; paint(); }; $('#r-next', el).onclick = () => { R.page++; paint(); }; }
    wireRows(el);
  };
  paint();
};

// a pasted picture -> PNG (at most 1000 px across), as base64 for pwAdmin pasteLogo plus a preview address
async function toPng(blob) {
  const bmp = await createImageBitmap(blob), k = Math.min(1, 1000 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(bmp.width * k)); c.height = Math.max(1, Math.round(bmp.height * k));
  const g = c.getContext('2d'); g.drawImage(bmp, 0, 0, c.width, c.height);
  unBlack(g, c.width, c.height);
  const png = await new Promise((ok) => c.toBlob(ok, 'image/png'));
  const b64 = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = no; r.readAsDataURL(png); });
  return { b64, url: URL.createObjectURL(png) };
}
// Copying a see-through logo often loses the see-through part and fills it with black. If the
// picture has no see-through pixels and its border is nearly all black, clear the black that touches the border.
function unBlack(g, w, h) {
  const im = g.getImageData(0, 0, w, h), d = im.data, n = w * h;
  for (let i = 3; i < d.length; i += 4) if (d[i] < 250) return;
  const dark = (i) => Math.max(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) < 40;
  const edge = [];
  for (let x = 0; x < w; x++) edge.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) edge.push(y * w, y * w + w - 1);
  if (edge.filter(dark).length < edge.length * 0.9) return;
  const seen = new Uint8Array(n), st = edge.filter(dark);
  st.forEach((i) => { seen[i] = 1; });
  while (st.length) {
    const i = st.pop(), x = i % w, y = (i - x) / w;
    const v = Math.max(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]);
    d[i * 4 + 3] = v < 12 ? 0 : Math.round(255 * (v - 12) / 28);
    for (const j of [x > 0 && i - 1, x < w - 1 && i + 1, y > 0 && i - w, y < h - 1 && i + w]) if (j !== false && !seen[j] && dark(j)) { seen[j] = 1; st.push(j); }
  }
  g.putImageData(im, 0, 0);
}
// ---------------------------------------------------------------- Redo logo (2026-12-08)
// Opening "Redo logo" asks the factory PC's Claude (Sonnet) for a design: it picks parts from the logo kit (logos/parts.js,
// the collection's style guide in logos/collections/) and this page draws the SVG. pwAdmin drawLogo; pw-worker.mjs drawLogosNow.
let kitP = null;
// logo collections (2026-12-08; the same ids as logos/collections.json and pwAdmin LOGO_COLLECTIONS, first = default)
const LOGO_COLLECTIONS = [['auto', 'Auto (Claude picks)'], ['modern-plumber', 'Modern plumber'], ['retro-plumber', 'Retro plumber'], ['modern-plumber-2', 'Plumber Modern 2'], ['modern-plumber-3', 'Plumber Modern 3']];
// Icons Sonnet drew for names the kit had no picture for (pwLogoIcons) join the kit: {main} {accent}... in their SVG become the palette colours
function addIcon(P, ic) {
  if (!ic || !ic.key || !ic.svg || P.ICONS[ic.key]) return;
  P.ICONS[ic.key] = { name: ic.name || ic.key, svg: (c) => ic.svg.replace(/{(main|accent|accent2|ink|light)}/g, (m, k) => c[k] || '#000') };
  if (!P.SMALL_ICONS.includes(ic.key)) P.SMALL_ICONS.push(ic.key);
}
const logoKit = () => kitP || (kitP = import('./logos/parts.js?v=9').then(async (P) => {
  await P.loadFonts();
  try { for (const ic of (await api('listLogoIcons')).icons) addIcon(P, ic); } catch {}
  return P;
}));
const LOADER_ICONS = ['drop', 'flame', 'wrench', 'house', 'snowflake', 'faucet', 'bolt', 'shield'];
function specSvg(P, spec) {
  addIcon(P, spec.newIcon);
  const o = { ...spec, c: spec.colors, font: P.NAME_FONTS.find((f) => f.id === spec.font) || P.NAME_FONTS[1],
    scriptFont: P.SCRIPT_FONTS.find((f) => f.id === spec.scriptFont) || P.SCRIPT_FONTS[0], est: spec.est || null };
  return P.drawLogo(P.LAYOUTS[spec.layout] ? spec.layout : 'side', o);
}
// an SVG drawn into a picture can't reach web fonts, so the fonts it uses go inside it
async function svgWithFonts(P, svg) {
  const css = await fetch(P.FONT_CSS).then((r) => r.text());
  const used = new Set([...svg.matchAll(/font-family="([^"]+)"/g)].map((m) => m[1].replace(/'/g, '').split(',')[0].trim()));
  const faces = [];
  for (const b of css.match(/@font-face\s*{[^}]*}/g) || []) {
    const fam = (b.match(/font-family:\s*'([^']+)'/) || [])[1], url = (b.match(/url\(([^)]+)\)/) || [])[1], range = (b.match(/unicode-range:([^;]+)/) || [])[1];
    if (!fam || !url || !used.has(fam) || (range && !/U\+0000-00FF/i.test(range))) continue;
    const blob = await fetch(url).then((r) => r.blob());
    const data = await new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(blob); });
    faces.push(b.replace(url, data));
  }
  return svg.replace(/(<svg[^>]*>)/, `$1<style>${faces.join('')}</style>`);
}
async function svgToPng(P, svg) {
  const full = await svgWithFonts(P, svg);
  const vb = (full.match(/viewBox="([^"]+)"/) || [, '0 0 400 300'])[1].split(/\s+/).map(Number), k = 1000 / Math.max(vb[2], vb[3]);
  const img = new Image(); img.src = URL.createObjectURL(new Blob([full], { type: 'image/svg+xml' }));
  await img.decode(); await new Promise((r) => setTimeout(r, 150));   // fonts inside the picture settle after decode
  const c = document.createElement('canvas'); c.width = Math.round(vb[2] * k); c.height = Math.round(vb[3] * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return new Promise((ok) => c.toBlob(ok, 'image/png'));
}
// Same clockwork in a client plate, the Redo logo preview and Factory Status.
// The sweep is decorative. The stage and elapsed time come from the job.
function logoLoader(label, timed = false) {
  return `<div class="logo-loader" role="status">
    <svg class="pw-dial" viewBox="-56 -65 112 120" aria-hidden="true" fill="none">
      <rect x="-11" y="-62" width="22" height="12" rx="6" stroke="#edb66d" stroke-width="3"/>
      <path d="M-7 -51H7M-7 -48H7" stroke="#ffcb7e" stroke-width="3"/>
      <circle r="46" fill="#080d12" stroke="#a06b3b" stroke-width="2"/>
      <circle r="43" stroke="#ffb34d" stroke-width="2" stroke-dasharray="59 8.544"/>
      <circle r="38" stroke="#78e4ec" stroke-width="4" pathLength="60" stroke-dasharray=".24 .76"/>
      <circle r="37" stroke="#f5d6a1" stroke-width="7" pathLength="60" stroke-dasharray=".42 4.58"/>
      <circle r="30" fill="#181c21" stroke="#48535b"/>
      <g transform="translate(-26 -16) scale(.69)">${gearPair}</g>
      <g class="pw-hand"><path d="M0 9V-32" stroke="#ff8c22" stroke-width="2.4" stroke-linecap="round"/><circle cy="-32" r="2.6" fill="#ffe5b4"/></g>
      <circle r="4" stroke="#ffe3ae" stroke-width="2" fill="#151719"/>
      <g class="pw-racer"><path d="M-49 0A49 49 0 0 1 0 -49" stroke="#ff8b28" stroke-width="2.7"/><circle cy="-49" r="3" fill="#ffe4a1"/></g>
    </svg>
    <div class="pw-caption"><div class="pw-ticks" aria-hidden="true"></div>
      <span class="lclock"><span class="lstage">${esc(label)}</span>${timed ? ' <b>0:00</b>' : ''}</span>
      <div class="pw-rail" aria-hidden="true"></div>
    </div>
  </div>`;
}

// A URL can exist before the browser receives the image. Never delay cached images.
function watchLogo(body) {
  const plate = $('.logo-plate', body), img = $('.dhero', plate);
  if (!img) return;
  const finish = () => {
    if (img.parentElement !== plate) return;
    $('.logo-loader', plate)?.remove();
    if (img.naturalWidth) {
      img.hidden = false;
      plate.classList.add('logo-ready');
    } else {
      const retry = document.createElement('button');
      retry.type = 'button'; retry.className = 'btn ghost';
      retry.textContent = 'Logo unavailable · Retry';
      retry.onclick = () => {
        const fresh = new Image();
        fresh.alt = img.alt; fresh.className = 'dhero'; fresh.src = img.src;
        plate.replaceChildren(fresh);
        watchLogo(body);
      };
      plate.replaceChildren(retry);
    }
  };
  if (img.complete) { finish(); return; }
  img.hidden = true;
  plate.insertAdjacentHTML('beforeend', logoLoader('Loading logo'));
  img.onload = img.onerror = finish;
}

function wireRedoLogo(body, id, p) {
  const box = $('.redo-logo', body); if (!box) return;
  const view = $('.lview', box), why = $('.lwhy', box), again = $('[data-ldraw]', box), use = $('[data-luse]', box);
  let spec = (p.logoDraw || {}).status === 'done' ? p.logoDraw.spec : null, polling = 0;
  const alive = () => box.isConnected && !body.inert;
  const waiting = async () => {
    view.innerHTML = logoLoader('Waiting for the factory PC', true);
    again.hidden = use.hidden = true; why.textContent = ''; $('.lctl', box).hidden = true;
    const t0 = Date.now(), b = $('.lclock b', view);
    const tick = setInterval(() => { if (!b.isConnected) return clearInterval(tick); const s = Math.floor((Date.now() - t0) / 1000); b.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, 1000);
  };
  // controls under the picture: they change the drawing at once, no new request to Sonnet
  const controls = (P) => {
    const ctl = $('.lctl', box), cs = Object.values(spec.colors || {}), badge = spec.layout === 'badge', flat = !!P.LAYOUTS[spec.layout]?.flat, art = !!P.LAYOUTS[spec.layout]?.art, quad = !!P.LAYOUTS[spec.layout]?.quad;
    const opts = (o, cur) => Object.entries(o).map(([k, v]) => `<option value="${esc(k)}"${k === cur ? ' selected' : ''}>${esc(v.name || k)}</option>`).join('');
    const placeAt = { top: { name: 'Over the top' }, bottom: { name: 'Over the bottom' }, left: { name: 'Over the left side' }, right: { name: 'Over the right side' }, none: { name: 'No icon' } };
    ctl.innerHTML = `<label>Text colour<span class="lcol"><input type="color" data-lc="nameColor" value="${esc(spec.nameColor || (badge ? spec.colors.light : spec.colors.main))}">${cs.filter((c, i) => cs.indexOf(c) === i).map((c) => `<button type="button" class="swatch" data-lsw="${esc(c)}" style="background:${esc(c)}" aria-label="Text colour ${esc(c)}"></button>`).join('')}</span></label>
      <label>Icon<select data-lc="icon">${opts(Object.fromEntries(Object.entries(P.ICONS).filter(([, v]) => !!v.art === art)), spec.icon)}</select></label>
      ${flat ? `<label>Mark<select data-lc="tile">${opts({ square: { name: 'In a rounded square' }, circle: { name: 'In a circle' }, none: { name: 'Icon alone' } }, spec.tile || 'square')}</select></label>
      <label>Name case<select data-lc="case">${opts({ title: { name: 'As spelled' }, lower: { name: 'lower case' }, upper: { name: 'ALL CAPS' } }, spec.case || 'title')}</select></label>
      <label>Layout<select data-lc="layout">${opts(Object.fromEntries(Object.entries(P.LAYOUTS).filter(([, L]) => L.flat && !!L.quad === quad)), spec.layout)}</select></label>`
      : (art ? '' : `<label>Name shape<select data-lc="nameShape">${opts({ auto: { name: 'Automatic' }, ...P.NAME_SHAPES }, spec.nameShape || 'auto')}</select></label>`)}
      ${badge ? `<label>Icon placement<select data-lc="iconAt">${opts(placeAt, spec.iconAt || 'top')}</select></label>
      <label>Top shape<select data-lc="top">${opts({ ...P.TOPS, ...(spec.topPoints ? { custom: { name: 'Custom (Sonnet drew it)' } } : {}) }, spec.top || P.FRAMES[spec.frame]?.top)}</select></label>
      <label>Bottom shape<select data-lc="bottom">${opts(P.BOTTOMS, spec.bottom || P.FRAMES[spec.frame]?.bottom)}</select></label>` : ''}`;
    if (quad) {   // Plumber Modern 3: four glyph pickers, the light half of the name, the tile order
      const G = P.GLYPHS, cells = spec.cells || ['plunger', 'pipewrench', 'wrench', 'faucet'];
      ctl.innerHTML = ['Top-left roof', 'Top-right roof', 'Bottom-left square', 'Bottom-right square'].map((n, i) => `<label>${n}<select data-lc="cell${i}">${opts(i < 2 ? Object.fromEntries(Object.entries(G).filter(([k]) => P.ROOF_GLYPHS.includes(k))) : G, cells[i])}</select></label>`).join('')
        + `<label>Light half of the name<input type="text" maxlength="14" data-lc="name2" value="${esc(spec.name2 ?? '')}" placeholder="Plumbing"></label>
        <label>Name case<select data-lc="case">${opts({ title: { name: 'As spelled' }, lower: { name: 'lower case' }, upper: { name: 'ALL CAPS' } }, spec.case || 'title')}</select></label>
        <label>Layout<select data-lc="layout">${opts(Object.fromEntries(Object.entries(P.LAYOUTS).filter(([, L]) => L.quad)), spec.layout)}</select></label>
        <label>Swap light and dark tiles<input type="checkbox" data-lc="swap"${spec.swap ? ' checked' : ''}></label>`;
    }
    ctl.hidden = false;
    const redraw = () => { const v = $('.lsvg', view); if (v) { v.classList.remove('pop'); v.innerHTML = specSvg(P, spec); } };
    ctl.oninput = (e) => { const k = e.target.dataset.lc; if (!k) return; if (/^celld$/.test(k)) { const c = (spec.cells || ['plunger', 'pipewrench', 'wrench', 'faucet']).slice(); c[+k[4]] = e.target.value; spec.cells = c; } else if (k === 'swap') spec.swap = e.target.checked; else spec[k] = e.target.value; if (k === 'icon' && badge && spec.iconAt === 'none') { spec.iconAt = 'top'; $('[data-lc=iconAt]', ctl).value = 'top'; } redraw(); };
    ctl.onclick = (e) => { const b = e.target.closest('[data-lsw]'); if (!b) return; spec.nameColor = b.dataset.lsw; $('[data-lc=nameColor]', ctl).value = b.dataset.lsw; redraw(); };
  };
  const show = async () => {
    const P = await logoKit();
    view.innerHTML = `<div class="lsvg pop">${specSvg(P, spec)}</div>`; controls(P);
    why.textContent = [spec.meaning, spec.newIcon ? `New icon added to the library: ${spec.newIcon.name}.` : ''].filter(Boolean).join(' ') || spec.why || ''; again.hidden = use.hidden = false;
  };
  const fail = (msg) => { view.innerHTML = `<p class="warn" style="margin:0">${esc(msg)}</p>`; again.hidden = false; use.hidden = !spec; };
  const poll = () => {
    const mine = ++polling; let tries = 0;
    const look = async () => {
      if (mine !== polling || !alive()) return;
      if (++tries > 260) return fail('No answer from the factory PC after 13 minutes. Is it on?');
      try {
        const d = (await api('getProspect', { id })).prospect.logoDraw || {};
        if (d.status === 'done' && d.spec) { spec = d.spec; return show(); }
        if (d.status === 'failed') return fail(d.error || 'The drawing failed.');
        // what the factory PC says it is doing; the PC pings every 15 s, so a long silence means the PC, not Claude, is the problem
        const s = $('.lstage', view), quiet = Date.now() - Math.max(d.beat || 0, d.at || 0) > 90000;
        if (s) s.textContent = quiet ? (d.status === 'wanted' ? 'The factory PC has not picked this up yet. Is it on?' : 'The factory PC has gone quiet, it should restart the drawing') : d.status === 'wanted' ? (d.stage || 'Waiting for the factory PC') : (d.stage || 'Claude is working');
      } catch {}
      setTimeout(look, 3000);
    };
    setTimeout(look, 1500);
  };
  const start = async () => {
    await waiting();
    try { await api('drawLogo', { id, useLogo: !!$('[data-luselogo]', body)?.checked, collection: $('[data-lcol]', body)?.value }); poll(); } catch (e) { fail(errText(e)); }
  };
  box.addEventListener('toggle', () => {
    if (!box.open || view.childElementCount) return;
    const st = (p.logoDraw || {}).status;
    if (spec) show(); else if (st === 'wanted' || st === 'working') { waiting(); poll(); }
  });
  if (box.open) { if (spec) show(); else { waiting(); poll(); } }
  again.addEventListener('click', start);
  // Redo logo opens the options (collection, use client's logo); only Draw logo calls Claude (the user, 2026-12-08)
  const opts = $('.redo-opts', body);
  $('[data-redo-opts]', body)?.addEventListener('click', () => { if (opts) opts.hidden = !opts.hidden; });
  $('[data-ldraw-go]', body)?.addEventListener('click', () => { box.hidden = false; box.open = true; start(); });
  use.addEventListener('click', () => act(use, async () => {
    const png = await svgToPng(await logoKit(), specSvg(await logoKit(), spec));
    if (!alive()) return;
    if (onPasteImage) return onPasteImage(png);   // a turned-down business: Approve uses it, like a pasted logo
    const { b64 } = await toPng(png);
    await api('pasteLogo', { id, png: b64, made: true });
    api('dismissLogo', { id }).catch(() => {});   // it leaves the Logos list on Status once used
    if (alive()) paintProspect(id);
  }, onPasteImage ? null : 'Saved as their logo. The next ad uses it.'));
}

// Ctrl+V of a picture while a review panel is open goes to its Paste logo
let onPasteImage = null;
document.addEventListener('paste', (e) => {
  if (!onPasteImage || !clientSession || panel.firstElementChild?.inert) return;
  const f = [...(e.clipboardData?.files || [])].find((x) => x.type.startsWith('image/'));
  if (f) { e.preventDefault(); onPasteImage(f); }
});

// ---------------------------------------------------------------- outreach
views.outreach = async (el) => {
  const all = (await api('listProspects')).prospects;
  const due = all.filter((p) => p.stage === 'contacted' && p.nextTouchAt && p.nextTouchAt <= Date.now()).sort((a, b) => a.nextTouchAt - b.nextTouchAt);
  const ready = all.filter((p) => p.stage === 'ready' && !p.unsubscribed);
  const waiting = all.filter((p) => p.stage === 'contacted' && !(p.nextTouchAt && p.nextTouchAt <= Date.now())).sort((a, b) => (b.lastViewedAt || 0) - (a.lastViewedAt || 0));
  const block = (title, list, none) => `<div class="card"><h2>${title} (${list.length})</h2>${list.length ? prospectTable(list) : `<p class="empty">${none}</p>`}</div>`;
  el.innerHTML = `<h1>Outreach</h1><p class="soft">Nothing is ever sent by itself. Open a business to read and send its next note. Notes go on day 0, 3, 7 and 13; the introductory price starts with the first one.</p>
    ${block('Follow-ups due', due, 'Nothing due.')}${block('Ready for the first contact', ready, 'No finished commercials waiting.')}${block('Waiting', waiting, 'Nobody is waiting.')}`;
  wireRows(el);
};

// Communication > Today, Replies, Wording and Health: the email campaigns (the user, 2026-12-29). Test mode: it can only write to the user's own addresses.
const outFn = httpsCallable(getFunctions(app), 'pwOutreach', { timeout: 120000 });
const outreach = async (el, name) => {
  const { mountOutreach } = await import('./outreach.js?v=2');
  return mountOutreach(el, name, { esc, toast, act, openBusiness: (id) => openProspect(id), editCampaign: (c) => openCampaign(c), runCampaign: (id, on) => api('runCampaign', { id, on }),
    call: async (action, data = {}) => (await outFn({ action, ...data })).data });
};
for (const name of ['emails', 'replies', 'health']) views[name] = (el) => outreach(el, name);

// Factory > Owl Tower: finished commercials wait here for a Looks good, then go out by contact form or email (the user, 2026-12-29).
views.tower = async (el) => {
  const { mountTower } = await import('./owl-tower.js?v=5');
  return mountTower(el, { esc, toast, act, api, on, when, pageUrl, errText, openBusiness: (id) => openProspect(id) });
};

// Communication > Email Results (the user, 2026-12-28)
views.results = async (el) => {
  const { mountEmailResults } = await import('./email-results.js?v=1');
  await mountEmailResults(el, { api, esc, wireRows });
  $('[data-reload]', el).onclick = () => draw(false);
};

// ---------------------------------------------------------------- one business
const drawer = $('#drawer');
let player = null;
drawer.addEventListener('close', () => { document.body.appendChild($('#toast')); draw(false); });
drawer.addEventListener('click', (e) => { if (e.target === drawer) drawer.close(); });
// Keep my place (the user, 2026-12-08): going off to look at a business's website must not lose the review. A background tab can be discarded and
// reloaded by the browser, which used to drop the open panel and the whole Process list. The place (open business, the list, its order) is kept in
// localStorage while the panel is open, put back after sign-in, and forgotten when the panel is closed on purpose (12 hours at most).
const KEEP = 'pwKeepPlace';
function keepSession(id) {
  const { order, review, encounter } = clientSession;
  const put = (r) => localStorage.setItem(KEEP, JSON.stringify({ at: Date.now(), hash: location.hash, id, order, encounter, review: r }));
  try {
    const all = review ? { mode: review.mode, items: [...review.items.entries()] } : null;
    try { put(all); } catch { put(review && review.items.get(id) ? { mode: review.mode, items: [[id, review.items.get(id)]] } : null); }
  } catch {}
}
// Open in Ad Factory (the user, 2026-12-08): the phone app "Open in Ad Factory" (form-filler-android, OpenInFactoryActivity) opens
// /admin/?open=<website> in Chrome. That business's panel opens; if it is on the saved Process list, the list comes back with it.
async function openFromLink(raw) {
  const started = turn;
  const host = String(raw).toLowerCase().replace(/^[a-z]+:\/\//, '').split(/[/?#]/)[0].replace(/:\d+$/, '');
  const tries = [...new Set([host, host.replace(/^www\.?/, '')])].filter((h) => /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(h));
  let s; try { s = JSON.parse(localStorage.getItem(KEEP) || 'null'); } catch {}
  for (const id of tries) {
    const inList = s && s.review && s.review.items.find(([d]) => d === id);
    if (inList) { order = Array.isArray(s.order) ? s.order : [id]; review = { mode: s.review.mode, items: new Map(s.review.items) }; return openProspect(id, s.encounter); }
  }
  for (const id of tries) {
    try { await api('getProspect', { id }); if (started !== turn || clientSession || !auth.currentUser) return; review = null; order = [id]; return openProspect(id); } catch {}
  }
  toast(`${host || 'That website'} is not in the factory yet. Find it under Factory → Quest first.`, true);
}
function restoreSession() {
  const link = new URLSearchParams(location.search).get('open');
  if (link) { history.replaceState(null, '', location.pathname + location.hash); openFromLink(link); return; }
  let s; try { s = JSON.parse(localStorage.getItem(KEEP) || 'null'); } catch {}
  if (!s || !s.id || Date.now() - s.at > 12 * 3600e3 || drawer.open) return;
  order = Array.isArray(s.order) ? s.order : [s.id];
  review = s.review ? { mode: s.review.mode, items: new Map(s.review.items) } : null;
  if (s.hash && location.hash !== s.hash && /^#[a-z]+(\/client)?$/.test(s.hash)) {
    history.replaceState(null, '', s.hash);
    route();
  }
  openProspect(s.id, s.encounter);
}

// The client page shares the real navigation, never the message/campaign dialog.
// Keep its ordered review list independent of any background list refresh.
const panel = $('#client-panel');
let clientSession = null;
function leaveClient() {
  clientSession = null;
  onPasteImage = null;
  player?.pause(); player = null;
  panel.removeAttribute('aria-busy');
  panel.replaceChildren();
  panel.hidden = true;
  $('#view').hidden = false;
  $('#app').classList.remove('with-client');
  try { localStorage.removeItem(KEEP); } catch {}
}
function closeClient() {
  if (!clientSession) return;
  const { scroll, opener, pushed } = clientSession;
  leaveClient();
  if (pushed) {
    history.back();
    return;
  }
  history.replaceState(null, '', '#' + view);
  opener?.focus({ preventScroll: true });
  window.scrollTo(0, scroll);
  draw(false);
}
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && clientSession && !drawer.open && !e.defaultPrevented) closeClient();
});
async function openProspect(id, encounter = null) {
  if (!auth.currentUser || clientSession || drawer.open) return;
  unlockCues();
  clientSession = { order, review, encounter, reviewed: new Set(), scroll: window.scrollY, opener: document.activeElement };
  // One entry for the entire queue. Android Back returns to the originating tab.
  if (!location.hash.endsWith('/client')) {
    history.pushState(null, '', '#' + view + '/client');
    clientSession.pushed = true;
  }
  $('#view').hidden = true;
  $('#app').classList.add('with-client');
  panel.hidden = false;
  panel.innerHTML = `<div><button class="btn" data-close>Close</button><div class="client-pending">${logoLoader('Loading client')}</div></div>`;
  $('[data-close]', panel).onclick = closeClient;
  window.scrollTo(0, 0);
  await paintProspect(id);
}

// the running job's log, newest line last; the worker saves it every few seconds
const liveLog = (j) => (j.log || (j.status === 'queued' ? 'Waiting for the factory PC to pick it up...' : 'Starting...')).split(String.fromCharCode(10)).slice(-25).join(String.fromCharCode(10));

// what the factory manager (Claude, on the factory PC) found on the last build
function managerNotes(m) {
  if (!m) return '';
  return [['script', 'Script'], ['frames', 'Finished ad']].map(([key, label]) => {
    const v = m[key];
    if (!v) return '';
    if (v.error) return `<p class="warn">Manager, ${label.toLowerCase()}: not checked (${esc(v.error)}). Look at it yourself.</p>`;
    const list = [...(v.problems || []), ...(v.notes || [])];
    return `<p class="${v.pass ? 'small soft' : 'warn'}">Manager, ${label.toLowerCase()}: ${v.pass ? 'passed' : 'FAILED'}${list.length ? '<br>' + list.map(esc).join('<br>') : ''}</p>`;
  }).join('');
}

// Twelve and nine teeth, with opposite pitch speeds. Only running jobs turn the gears.
function gear(teeth, radius, phase, color) {
  const points = [];
  for (let i = 0; i < teeth; i++) {
    for (const [offset, depth] of [[-.38, -2], [-.21, 2], [.21, 2], [.38, -2]]) {
      const angle = (i + offset) * 2 * Math.PI / teeth + phase;
      points.push([(radius + depth) * Math.cos(angle), (radius + depth) * Math.sin(angle)].map(n => n.toFixed(2)).join(','));
    }
  }
  return `<g class="cog" fill="${color}">
    <polygon points="${points.join(' ')}" stroke="#ffffff80" stroke-width=".8" stroke-linejoin="round"/>
    <circle r="${radius - 5}" fill="#191a1d"/>
    ${[0, 60, 120].map(a => `<path transform="rotate(${a})" d="M0 ${4-radius}V${radius-4}" stroke="${color}" stroke-width="3"/>`).join('')}
    <circle r="6"/><circle r="3" fill="#141312"/>
  </g>`;
}
const mesh = Math.asin(-12 / 35);
const gearPair = `
  <g transform="translate(23 28)">${gear(12, 20, mesh, '#ffbd57')}</g>
  <g transform="translate(55.88 16)">${gear(9, 15, mesh + Math.PI + Math.PI / 9, '#ced4db')}</g>`;
const gears = `<svg viewBox="0 0 76 51" aria-hidden="true" class="gears">${gearPair}</svg>`;
// Reuse the same mechanism in the header, driven by the existing worker heartbeat.
$('#worker-dot').insertAdjacentHTML('afterend', gears);
function factoryMeter(busy, last, p) {
  const status = busy?.status || last?.status || (p.stage === 'skip' ? 'rejected' : 'idle');
  const label = { queued: 'Queued', running: 'Processing', done: 'Completed', failed: 'Failed', rejected: 'Rejected' }[status];
  const text = label ? label + (busy?.type ? ' · ' + busy.type : '') :
    last ? 'Last job · ' + status : p.canMake ? 'Ready to process' : 'Needs review';
  return `<div role="status" class="factory-meter" data-status="${esc(status)}">${gears}
    <div>${esc(text)}<div class="segments" aria-hidden="true"></div></div></div>`;
}

// Keep one live form. Only the outgoing logo is copied for the short transition.
function slideLogo(previous, body) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const plate = $('.logo-plate', previous);
  if (!plate) return;
  const bay = $('.logo-bay', body);
  const old = plate.cloneNode(true);
  old.setAttribute('aria-hidden', 'true');
  old.classList.add('outgoing');
  $('.logo-slot', bay).append(old);
  bay.classList.add('switching');
  setTimeout(() => { old.remove(); bay.classList.remove('switching'); }, 650);
}

const plainName = (n) => String(n || '').replace(/[,\s]+(L\.?L\.?C\.?|Inc\.?|Incorporated|Corp\.?|Corporation|Co\.|Ltd\.?|L\.?L\.?P\.?|P\.?L\.?L\.?C\.?|LC)\s*$/i, '').trim();
// Keep the opponent local to the queue. The same client can appear in different battles.
function clientIdentity(p, encounter) {
  const [level, name, portrait] = typeof encounter === 'string' && Object.hasOwn(encounters, encounter)
    ? encounters[encounter] : [];
  const city = [p.city, p.state].filter(Boolean).join(', ');
  // The name hangs on a quest banner tinted like the monster's queue button (the user, 2026-12-21).
  return `<div class="client-identity${portrait ? ' with-crest' : ''}"${portrait ? ` data-foe="${esc(encounter)}"` : ''}>
    ${portrait ? `<span class="client-crest"><img src="./monsters/${portrait}.webp" width="44" height="44" alt=""></span>` : ''}
    <div class="client-name">
      ${portrait ? `<div class="client-rank">Lv ${level} <i></i> ${name}</div>` : ''}
      <h1>${esc(p.business || p.domain)}</h1>
    </div>
  </div>
  <div class="client-address">
    ${city ? `<span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>${esc(city)}</span>` : ''}
    ${p.domain ? `<a class="dsite" href="https://${esc(p.domain)}" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.5" ry="10"/><path d="M2 12h20"/></svg>${esc(p.domain)}</a>` : ''}
  </div>`;
}

function castSpell(action) {
  return `<svg width="23" height="23" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M15 1l1.9 6.1L23 9l-6.1 1.9L15 17l-1.9-6.1L7 9l6.1-1.9ZM5 1l1 2.8L9 5 6 6 5 9 4 6 1 5l3-1.2ZM20 15l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z"/>
    <path d="m2 22 8.6-8.6" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  </svg><span>Cast Spell</span>`; // no cost line (the user, 2026-12-21: the old 2 cents was wrong)
}

// spell: a running Cast Spell effect. The next client loads while this one dissolves, and only then takes its place.
async function paintProspect(id, retainDraft = false, spell = null) {
  const session = clientSession;
  if (!session) return;
  const { order, review, encounter } = session;
  const previous = panel.firstElementChild;
  if (previous.inert) return;
  const request = session.request = Symbol();
  const switching = previous.dataset.id && previous.dataset.id !== id;
  // A fresh node keeps delayed saves, log polls and clipboard reads bound to their original client.
  const body = document.createElement('div');
  const current = () => session === clientSession && body.isConnected && !body.inert;
  // Keep Close available even if the initial request is slow.
  if (previous.dataset.id && !retainDraft) previous.inert = true;
  const vanished = spell && spell.dissolve(previous);
  if (switching && !spell) $('.logo-slot', previous).insertAdjacentHTML('beforeend', logoLoader('Loading client'));
  panel.setAttribute('aria-busy', 'true');
  player?.pause();
  warmAhead(id, order, review);
  const rv = review && review.items.get(id) ? review : null, item = rv ? rv.items.get(id) : null;
  // A Not ready list can mix rejected names and logos.
  const rvMode = rv ? (item.mode || rv.mode) : null;
  let d;
  try {
    if (item && !item.added) {
      await api('addProspects', { items: [{ ...addItem(item), domain: id }] });
      item.added = true;
    }
    if (session !== clientSession || request !== session.request) return;
    d = await api('getProspect', { id });
    if (!d?.prospect || !Array.isArray(d.jobs)) throw new Error('Could not load the client. Try again.');
    await vanished;
  } catch (e) {
    await vanished;
    spell?.restore(previous);
    if (session !== clientSession || request !== session.request) return;
    panel.removeAttribute('aria-busy');
    $('.logo-slot > .logo-loader', previous)?.remove();
    previous.inert = false;
    if (previous.dataset.id) { toast(errText(e), true); return; }
    previous.innerHTML = `<p>${esc(errText(e))}</p><button class="btn ghost" data-close>Close</button>`;
    $('[data-close]', previous).onclick = closeClient;
    return;
  }
  if (session !== clientSession || request !== session.request) return;
  keepSession(id);
  const p = d.prospect, o = d.offer, mail = d.nextEmail, busy = d.jobs.find((j) => j.status === 'queued' || j.status === 'running'), last = d.jobs[0];
  const stopped = ['replied', 'won', 'lost', 'skip'].includes(p.stage) || p.unsubscribed;
  const field = (name, label, value, type = 'text') => `<label>${label}<input name="${name}" type="${type}" value="${esc(value)}"></label>`;
  const at = order.indexOf(id), nextId = at >= 0 ? order[at + 1] : null;
  // The logo runs across the top of the panel; colours centred above it, the name under it (the user's ask, 2026-12-02)
  const logo = web(p.logoUrl) ? `<img class="dhero" src="${esc(p.logoUrl)}" alt="Client logo">` :
    p.logoWanted ? `<div class="dlogo-wait">${logoLoader('Loading logo')}</div>` : '<span>No logo on file</span>';
  const rejected = p.stage === 'skip';
  // the words the name check flagged, written as "Word = " so the user only types how it sounds (the user, 2026-12-08)
  const riskyWords = ((rv && rvMode === 'names' && item.reason ? String(item.reason).split(' — ')[0] : '') || ((((d.jobs || []).find((j) => j.status === 'failed') || {}).error || '').match(/pronounced right[^(]*(([^)]*))/) || [])[1] || '').split(',').map((w) => w.trim()).filter((w) => w && w.length < 40);
  const sayStart = riskyWords.map((w) => w + ' = ').join(', ');
  const specialBox = `<label class="small" for="special" style="display:block;margin:0 0 4px"><b>Special instructions</b> <span class="soft">for the factory (the script writer and the manager read this)</span></label><textarea id="special" rows="3" maxlength="1000" placeholder="e.g. Say they are family owned. Ignore the 24/7 claim, the website backs it up." style="width:100%;margin:0 0 8px">${esc(p.specialInstructions || '')}</textarea>`;
  body.innerHTML = `
    <div class="dclient"><div class="dtop"><button class="btn ghost" data-close>Close</button><div class="dcolours">${(p.logoColors || []).map((c) => `<button type="button" class="swatch" data-swatch="${esc(c)}" style="background:${esc(c)}" title="Use ${esc(c)} in the commercial"></button>`).join('')}<input id="brand-color" type="color" title="Commercial colour" aria-label="Commercial colour" value="${esc(p.color || (p.logoColors || [])[0] || '#b51417')}"${p.color ? ' data-had="1"' : ''}></div><button class="btn" data-next${nextId ? '' : ' disabled'}>Next client →</button></div>
      <div class="logo-bay"><div class="logo-slot"><div class="logo-plate">${logo}</div></div>
        <i class="ram"></i><i class="ram right"></i><i class="clamp"></i><i class="clamp right"></i><i class="clamp bottom"></i><i class="clamp right bottom"></i>
      </div>
      <div class="row logo-tools" style="justify-content:center;align-items:center;gap:6px 10px;flex-wrap:wrap;margin:6px 0 0">${rv && (rvMode === 'logo' || !p.canMake) ? '<button class="btn ghost" data-paste style="padding:3px 10px;font-size:12px">Paste logo</button>' : ''}
<button type="button" class="btn ghost" data-redo-opts style="padding:3px 10px;font-size:12px">Redo logo</button></div>
      <div class="redo-opts row" hidden style="justify-content:center;align-items:center;gap:6px 14px;flex-wrap:wrap;margin:6px 0 0"><label class="small" style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">Collection <select data-lcol>${LOGO_COLLECTIONS.map(([k, n]) => `<option value="${k}"${k === ((p.logoDraw || {}).collection || LOGO_COLLECTIONS[0][0]) ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
        <label class="small redo-use"><input type="checkbox" data-luselogo> Use client's logo</label><button type="button" class="btn" data-ldraw-go style="padding:3px 12px;font-size:12px">Send to Claude</button></div>
      <div class="redo-wrap">
      <details class="redo-logo"${['wanted', 'working', 'done'].includes((p.logoDraw || {}).status) ? ' open' : ' hidden'}><summary><span class="redo-name">Redo logo</span></summary>
        <div class="lview" aria-live="polite"></div>
        <div class="lctl" hidden></div>
        <p class="small soft lwhy"></p>
        <div class="row" style="flex-wrap:wrap;gap:8px;justify-content:center"><button type="button" class="btn ghost" data-ldraw hidden>Draw another</button><button type="button" class="btn" data-luse hidden>Use this logo</button></div>
      </details></div>
      <div class="dtitle">
        ${clientIdentity(p, typeof encounter === 'string' ? encounter : encounter?.[id])}
        ${rv ? `<span class="small client-warning">${rvMode === 'names' ? 'Turned down: name' : rvMode === 'logo' ? 'Turned down: logo' : 'Stopped earlier'}${item.reason ? ` (${esc(item.reason)})` : ''}</span>` : ''}<span class="row client-email"><span class="small" data-email-status></span><button type="button" class="btn ghost" data-paste-email style="padding:3px 10px;font-size:12px">Paste email</button></span>${p.stage === 'picked' ? '' : tag(p.stage)}</div></div>

    <div class="card">
      <label for="friendly" style="display:block;margin:0 0 4px"><b>Friendly name</b> <span class="small soft">what a person would call them. Used in the voice and the emails; the commercial still shows the business name</span></label>
      <input id="friendly" maxlength="120" value="${esc(p.friendlyName || plainName(p.business))}" style="width:100%;margin-bottom:12px">
      <div class="say-wrap"><input id="say" value="${esc(p.say || sayStart)}" placeholder="How to say it, in your own words (Claude writes the respelling)" aria-label="Pronunciation note"><button type="button" class="say-help" data-say-help aria-label="How to write a pronunciation note" aria-expanded="false" title="How to write it">?</button></div>
      <div class="say-tip" hidden>
        <p><b>Just say it in plain words.</b> For example: <i>"Zachow is said Zack-cow"</i> or <i>"the second word sounds like Jerr-it"</i>. Claude turns it into the exact respelling the voice reads, when the commercial is made.</p>
        <p>You can still write it yourself: <code>Zachow = Zack-cow, Gerrit = Jerr-it</code>. That is used exactly as typed.</p>
      </div>
      <div class="row" style="flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-top:6px"><label for="say" style="white-space:nowrap;margin:0">Pronunciation note</label><button type="button" class="btn ghost" data-say style="white-space:nowrap">Save note</button></div>
      ${busy || (rejected && !rv) ? factoryMeter(busy, last, p) : ''}
      ${busy ? `<button class="link small" data-reload>Check again</button>
        <details open><summary class="small">What the factory is doing now (updates by itself)</summary><pre id="live">${esc(liveLog(busy))}</pre></details>` : ''}
      ${!busy && last && last.status === 'failed' ? `<p class="warn">Last try failed: ${esc(last.error)}${/pronounce|SKIPPED/i.test(last.error || '') ? '<br><label class="check"><input type="checkbox" id="force"> Make it anyway despite the name check</label>' : ''}</p>` : ''}
      ${!busy && last && last.status === 'failed' && /manager stopped/i.test(last.error || '') ? '<label class="check"><input type="checkbox" id="skip-manager"> Make it anyway despite the manager</label>' : ''}
      ${!busy ? managerNotes(p.manager) : ''}
      ${rv ? `<div class="review-box" style="margin-top:12px">
        ${rvMode !== 'names' ? `<p class="small" style="margin:0 0 8px"><b>${rvMode === 'logo' ? 'Logo problem' : 'Why it stopped'}:</b> ${esc(item.reason || 'rejected')}</p>` : !p.canMake ? `<p class="small" style="margin:0 0 8px"><b>Logo problem:</b> ${esc(WHY[(item.src || {}).why] || 'Logo not checked yet (the name stopped it first)')}</p>` : ''}
        ${specialBox}
        ${!busy ? factoryMeter(null, last, p) : ''}
        <div class="row" style="flex-wrap:wrap;gap:8px">
          <button class="btn red" data-rv-reject style="flex:1;white-space:nowrap"${busy ? ' disabled' : ''}>Reject</button>
          <button class="btn green" data-rv-approve${busy ? ' disabled' : ''}>${castSpell(p.composite ? 'Approve remake' : 'Approve')}</button></div></div>`
      : rejected ? '<p class="soft">Rejected. <button class="link" data-unreject>Put it back</button></p>' : `
        ${specialBox}
        ${!busy ? factoryMeter(null, last, p) : ''}
        <div class="row" style="flex-wrap:wrap;margin-top:12px">
          <button class="btn red" data-reject${busy ? ' disabled' : ''}>Reject</button>
          ${p.canMake ? `<button class="btn green" data-advance${busy ? ' disabled' : ''}>${castSpell(p.composite ? 'Remake ad' : 'Make ad')}</button>` : ''}</div>
        ${p.canMake ? '' : '<p class="small soft">The factory can\'t make one for this business: no usable logo on file.</p>'}`}
    </div>

    <div class="card"><h2>Commercial</h2>
      ${web(p.composite) ? '' : '<p class="soft">Not made yet.</p>'}
      ${web(p.composite) ? `<div class="preview${(o?.videos || []).some((v) => v.shape === 'tall' && p.composite.endsWith(v.composite)) ? ' tall' : ''}" id="player"></div>
        <p class="row small"><a href="${esc(p.composite)}" target="_blank" rel="noopener">Open the preview</a>
        ${p.projectId ? `<a href="${EDITOR}${encodeURIComponent(p.projectId)}" target="_blank" rel="noopener">Edit in the video editor</a>` : ''}
        ${p.slug ? `<a href="${pageUrl(p.slug)}" target="_blank" rel="noopener">Their page</a>` : ''}
        ${o ? `<span class="soft">${o.views || 0} visit${o.views === 1 ? '' : 's'}${o.offerStart ? `, offer started ${esc(o.offerStart)}` : ', offer not started'}</span>` : ''}</p>` : ''}
    </div>

    <div class="card"><h2>Details</h2>
      <form id="details">
        <div class="grid">
          ${field('business', 'Business name (as shown)', p.business)}${field('phone', 'Phone', p.phone)}${field('email', 'Email', p.email, 'email')}
          ${field('city', 'City', p.city)}${field('state', 'State', p.state)}${field('contactForm', 'Contact form address', p.contactForm)}
          <label>Stage<select name="stage">${STAGES.map((s) => `<option${s === p.stage ? ' selected' : ''}>${s}</option>`).join('')}</select></label>
        </div>
        <label style="margin-top:10px">Notes<textarea name="notes" rows="3">${esc(p.notes)}</textarea></label>
        <div class="row" style="margin-top:10px"><button class="btn">Save</button>${(p.touches || []).length ? '' : '<button type="button" class="link" data-remove>Remove from the factory</button>'}</div>
        <p class="small soft">Name, phone and colour take effect the next time the commercial is made. Cast Spell saves them first.</p>
      </form>
    </div>

    ${d.watch && (d.watch.videos.length || Object.keys(d.watch.clicks).length) ? `<div class="card"><h2>What they watched</h2>
      <p>${d.watch.watched} of ${d.watch.of} commercials${Object.keys(d.watch.clicks).length ? `. Clicked email ${Object.keys(d.watch.clicks).join(', ')}` : ''}.</p>
      ${d.watch.videos.length ? `<ul class="small">${d.watch.videos.map((v) => `<li>${esc(v.title || 'Untitled')}: ${v.percent}% through, ${Math.round(v.secs)} seconds, ${when(v.lastAt)}</li>`).join('')}</ul>` : ''}</div>` : ''}

    <div class="card"><h2>Outreach</h2>
      ${p.unsubscribed ? '<p class="warn">They unsubscribed. Don\'t contact them again.</p>' : ''}
      ${(p.touches || []).length ? `<ul class="small">${p.touches.map((t) => `<li>Note ${t.n + 1} by ${esc(t.how)}, ${when(t.at)}${t.subject ? `: ${esc(t.subject)}` : ''}</li>`).join('')}</ul>` : ''}
      ${stopped ? '<p class="soft">Follow-ups are stopped.</p>' : !mail ? `<p class="soft">${(p.touches || []).some((t) => t.how === 'form') ? 'They were pitched by form and have had their one follow-up.' : 'All four notes are done.'}</p>` : !p.slug ? '<p class="soft">Make the commercial first, so there is a page to send.</p>' : `
        <p class="small soft">Note ${mail.n + 1} of 4${p.nextTouchAt ? `, due ${when(p.nextTouchAt)}` : ''}. Read it before it goes.</p>
        ${mail.n ? `<p class="small">${mail.version === 'watched' ? 'This is the version for people who <b>watched</b> a commercial.' : 'This is the version for people who <b>haven\'t watched</b> a commercial yet.'}</p>` : ''}
        <label>Subject<input id="subject" value="${esc(mail.subject)}"></label>
        <label style="margin-top:8px">Message<textarea id="message" rows="9">${esc(mail.body)}</textarea></label>
        <div class="row" style="margin-top:10px">
          <button class="btn red" data-send${p.email ? '' : ' disabled'}>Send email</button>
          <button class="btn ghost" data-copy>Copy message</button>
          ${web(p.contactForm) ? `<a class="btn ghost" href="${esc(p.contactForm)}" target="_blank" rel="noopener noreferrer">Open their contact form</a>` : ''}
          <button class="link" data-log="form">I sent it through the form</button>
          <button class="link" data-log="phone">I called</button>
          <button class="link" data-log="email">I emailed it myself</button>
        </div>`}
    </div>

    ${d.jobs.length ? `<div class="card"><h2>Factory history</h2>${d.jobs.slice(0, 5).map((j) => `<details><summary>${tag(j.status)} ${esc(j.type)} · ${when(j.createdAt)}</summary><pre>${esc(j.log || j.error || 'No log yet.')}</pre></details>`).join('')}</div>` : ''}`;

  body.dataset.id = id;
  if (retainDraft && previous.dataset.id === id) {
    for (const field of $$('#say, #friendly, #special, #subject, #message, #details input, #details textarea', previous)) {
      if (field.value === field.defaultValue) continue;
      const replacement = field.id ? $('#' + CSS.escape(field.id), body) :
        field.form?.id === 'details' && $('#details', body).elements.namedItem(field.name);
      if (replacement) replacement.value = field.value;
    }
    const stage = $('#details', previous).elements.stage;
    if ([...stage.options].some(o => o.defaultSelected && !o.selected)) $('#details', body).elements.stage.value = stage.value;
    const color = $('#brand-color', previous);
    if (color?.dataset.touched) {
      const input = $('#brand-color', body);
      input.value = color.value;
      input.dataset.touched = '1';
    }
  }
  const focused = retainDraft && previous.contains(document.activeElement) ? document.activeElement : null;
  watchLogo(body);
  if (switching && !spell) slideLogo(previous, body);
  if (spell) {
    body.classList.add('spell-in');
    body.addEventListener('animationend', (e) => { if (e.target === body) body.classList.remove('spell-in'); });
  }
  panel.replaceChildren(body);
  panel.removeAttribute('aria-busy');
  if (focused?.id && focused.matches('input, textarea')) {
    const input = $('#' + CSS.escape(focused.id), body);
    input?.focus({ preventScroll: true });
    if (input && focused.selectionStart != null) input.setSelectionRange(focused.selectionStart, focused.selectionEnd);
  }
  if (switching || !previous.dataset.id) {
    window.scrollTo(0, 0);
    $('[data-close]', body).focus({ preventScroll: true });
  }
  const again = () => current() && paintProspect(id);
  // Retain editable text across automatic job/logo updates, never across clients.
  const refreshAfterPoll = () => current() && paintProspect(id, true);
  // While a job runs, refresh its log every 6 s and redraw the client page when it ends (stops if the drawer closes or after 90 minutes)
  if (busy) {
    const stop = Date.now() + 90 * 60 * 1000, pre = $('#live', body);
    const poll = async () => {
      if (!body.isConnected || Date.now() > stop) return;
      try {
        const n = await api('getProspect', { id }), j = n.jobs.find((x) => x.id === busy.id);
        if (!body.isConnected) return;
        if (!j || (j.status !== 'queued' && j.status !== 'running')) return refreshAfterPoll();
        const meter = $('.factory-meter', body);
        if (meter.dataset.status !== j.status) meter.outerHTML = factoryMeter(j, j, p);
        pre.textContent = liveLog(j); pre.scrollTop = pre.scrollHeight;
      } catch {}
      setTimeout(poll, 6000);
    };
    pre.scrollTop = pre.scrollHeight; setTimeout(poll, 6000);
  }
  const token = (String(p.composite || '').match(/[?&](?:c|rec)=([A-Za-z0-9_-]+)/) || [])[1], isRec = /[?&]rec=/.test(String(p.composite || ''));   // rec: an ad record
  if (token && String(p.composite).includes('/admin/timeline/')) {
    // the plumber commercial plays in ProfilePilot's player, the same one their page shows
    $('#player', body).innerHTML = `<iframe src="${plumberAds.includes(token) && !isRec ? HORIZONTAL_PLAYER : TIMELINE_PLAYER}?embed=1&presentation=1&${isRec ? 'rec' : 'c'}=${encodeURIComponent(token)}" title="Commercial" style="width:100%;aspect-ratio:16/9;border:0" allow="autoplay; fullscreen" allowfullscreen></iframe>`;
  } else if (token) player = window.PWPlayer.mount($('#player', body), token);
  $('[data-close]', body).onclick = closeClient;
  on(body, '[data-reload]', again);
  // left as the business name = nothing of its own, so it follows a later change of the business name
  const friendly = (business = p.business) => { const v = $('#friendly', body).value.trim(); return [plainName(business), plainName(p.business), business, p.business].includes(v) ? '' : v; };
  const details = () => {
    const f = $('#details', body), patch = {};
    for (const k of ['business', 'phone', 'email', 'city', 'state', 'contactForm', 'notes']) patch[k] = f.elements[k].value;
    patch.friendlyName = friendly(patch.business);
    const c = $('#brand-color', body);
    if (c.dataset.had || c.dataset.touched) patch.color = c.value;
    if (f.elements.stage.value !== p.stage) patch.stage = f.elements.stage.value;
    return patch;
  };
  // Email status and Paste email (the user, 2026-12-08): copy the address off their website, press the button, it is saved as theirs
  const showEmail = () => { const st = $('[data-email-status]', body); if (st) st.innerHTML = p.email ? `${icons('email')} <b>${esc(p.email)}</b>` : web(p.contactForm) ? 'No email. It has a contact form.' : '<span class="warn">No email or contact form yet.</span>'; };
  showEmail();
  on(body, '[data-paste-email]', (b) => act(b, async () => {
    let t = ''; try { t = await navigator.clipboard.readText(); } catch { throw new Error('The browser would not read the clipboard. Paste the address into Email under Details and press Save.'); }
    const m = String(t).match(/[A-Za-z0-9._%+'-]+@[A-Za-z0-9.-]+.[A-Za-z]{2,}/);
    if (!m) throw new Error('There is no email address on the clipboard. Copy it from their website first.');
    const email = m[0].toLowerCase();
    await api('saveProspect', { id, patch: { email } });
    p.email = email; const inp = $('#details', body).elements.email; if (inp) inp.value = email; showEmail();
    return email;
  }, 'Email saved.'));
  $('#details', body).onsubmit = (e) => { e.preventDefault(); act($('button', e.target), () => api('saveProspect', { id, patch: details() }), 'Saved.').then((r) => r && again()); };
  on(body, '[data-remove]', (b) => confirm(`Remove ${p.business} from the factory?`) && act(b, () => api('removeProspect', { id }), 'Removed.').then((r) => r && current() && closeClient()));
  const goNext = () => { if (nextId && current()) paintProspect(nextId); };
  on(body, '[data-next]', async () => {
    if (!nextId || !current()) return;
    unlockCues();
    await paintProspect(nextId);
    if (session === clientSession && panel.firstElementChild?.dataset.id === nextId) playCue('next');
  });
  // Cast Spell went through: dissolve to the next client. After the last one in a queue, back to the list; one opened alone stays.
  const castDone = async (spell, r) => {
    try {
      if (!r || !current()) return;
      if (nextId) await paintProspect(nextId, false, spell);
      else if (order.length > 1) { await spell.dissolve(body); if (current()) closeClient(); }
      else { spell.flash(); await again(); }
    } finally { spell?.end(); }
  };
  function decision(name, result) {
    if (!current() || result?.error || result?.ok === false || result?.success === false) return;
    if (name !== 'approve') playCue(name);   // Cast Spell has its own sound
    if (!rv) return;
    session.reviewed.add(id);
    const count = document.createElement('span');
    count.className = 'review-count ' + name;
    count.textContent = session.reviewed.size + ' reviewed this session';
    $('#toast').append(count);
  }
  const pick = $('#brand-color', body);
  const markColor = () => {
    for (const b of $$('[data-swatch]', body)) b.setAttribute('aria-pressed', String(b.dataset.swatch.toLowerCase() === pick.value));
  };
  markColor();
  pick.addEventListener('input', () => { pick.dataset.touched = '1'; markColor(); });
  on(body, '[data-swatch]', (b) => { pick.value = b.dataset.swatch; markColor(); pick.dataset.touched = '1'; toast('Colour picked. Cast Spell or Save keeps it.'); });
  // Special instructions (the user, 2026-12-08): typed above Reject / Approve, kept on the business, read by the factory's script writer and manager
  const special = () => { const s = $('#special', body); return s ? { specialInstructions: s.value.trim() } : {}; };
  on(body, '#special', (s) => { if (s.value.trim() !== (p.specialInstructions || '')) act(null, () => api('saveProspect', { id, patch: special() }), 'Instructions saved.').then((r) => r && (p.specialInstructions = s.value.trim())); }, 'change');
  on(body, '#friendly', (f) => {
    const next = friendly(), before = p.friendlyName || plainName(p.business);
    if (next === (p.friendlyName || '')) { f.value = before; return; }
    act(null, () => api('saveProspect', { id, patch: { friendlyName: next } }), 'Friendly name saved.').then((r) => {
      if (!r) return;
      p.friendlyName = next;
      const now = next || plainName(p.business);
      if (!current()) return;
      f.value = now;
      // the email on this panel says it at once, with anything typed into it kept
      for (const k of ['#subject', '#message']) { const m = $(k, body); if (m && before) m.value = m.value.split(before).join(now); }
    });
  }, 'change');
  const saveSay = async () => { const say = cleanSay($('#say', body).value); if (say !== (p.say || '')) { await api('savePronunciation', { id, say }); p.say = say; } return say; };
  on(body, '[data-say]', (b) => act(b, saveSay, 'Note saved. The voice uses it next time it records.'));
  on(body, '[data-say-help]', (b) => { const tip = $('.say-tip', body); tip.hidden = !tip.hidden; b.setAttribute('aria-expanded', String(!tip.hidden)); });
  // Advance = the whole run on the factory PC (pw-worker.mjs runAd): script, manager check, voice, video, client page
  on(body, '[data-advance]', (b) => { const spell = castSpellEffect(b, audioBus()); return act(b, () => quest.make({
    id, p, patch: { ...details(), ...special() }, saveSay, force: $('#force', body)?.checked, skip: $('#skip-manager', body)?.checked
  }), 'Added to the batch queue. The count is under Status.').then((r) => castDone(spell, r)); });
  // review (Process rejected names / logos)
  let pastedPng = null;
  onPasteImage = rv ? async (blob) => {
    try {
      const { b64, url } = await toPng(blob);
      if (!current()) return;
      pastedPng = b64;
      const img = document.createElement('img');
      img.className = 'dhero'; img.alt = 'Pasted logo';
      $('.logo-plate', body).replaceChildren(img);
      img.src = url;
      if ($('#paste-note', body)) $('#paste-note', body).textContent = 'Pasted. Approve uses this logo.';
      toast('Logo pasted. Approve to use it.');
    } catch { toast('That picture could not be read. Copy the logo again.', true); }
  } : null;
  wireRedoLogo(body, id, p);
  on(body, '[data-paste]', async () => {
    try {
      for (const it of await navigator.clipboard.read()) {
        const t = it.types.find((x) => x.startsWith('image/'));
        if (t) { const image = await it.getType(t); if (current()) return onPasteImage(image); return; }
      }
      toast('There is no picture on the clipboard. Copy the logo first.', true);
    } catch { toast('The browser would not read the clipboard. Click the panel and press Ctrl+V instead.', true); }
  });
  on(body, '[data-rv-approve]', (b) => {
    unlockCues();
    const spell = p.canMake || pastedPng ? castSpellEffect(b, audioBus()) : null;   // no logo: only the message below
    return act(b, async () => {
      if (!p.canMake && !pastedPng) throw new Error('Paste a logo first: the factory has no usable logo for this business.');
      const r = await quest.approve({ id, p, item, mode: rvMode, patch: { ...details(), ...special() }, saveSay, png: pastedPng, force: $('#force', body)?.checked, skip: $('#skip-manager', body)?.checked });
      pastedPng = null;
      return r;
    }, 'Approved. It is in the batch queue; the count is under Cauldron.').then((r) => {
      if (r) decision('approve', r);
      return castDone(spell, r);
    });
  });
  // Reject = gone for good: out of the pipeline (stage "gone") and off the to-decide list (the user, 2026-12-02)
  on(body, '[data-rv-reject]', (b) => {
    unlockCues();
    return act(b, () => quest.reject({ id, p, item, mode: rvMode, say: cleanSay($('#say', body).value) })).then((was) => {
      if (!was) return;
      toast(`Rejected ${p.business}.`, false, () => act(null, async () => {
        await quest.unreject({ id, item, was });
        session.reviewed.delete(id);
        session === clientSession ? paintProspect(id) : draw(false);
      }, 'Put back.'));
      decision('reject');
      if (nextId) goNext(); else if (current()) closeClient();
    });
  });
  on(body, '[data-reject]', (b) => {
    unlockCues();
    // out of every list for good, like a review reject (the user, 2026-12-21; it used to stay listed at stage "skip")
    return act(b, () => quest.drop({ id })).then((r) => {
      if (!r) return;
      toast(`Rejected ${p.business}.`, false, () => act(null, async () => {
        await quest.undrop({ id, p });
        session === clientSession ? paintProspect(id) : draw(false);
      }, 'Put back.'));
      decision('reject');
      if (nextId) goNext(); else if (current()) closeClient();
    });
  });
  on(body, '[data-unreject]', (b) => act(b, () => api('saveProspect', { id, patch: { stage: 'picked' } }), 'Put back.').then((r) => r && again()));
  // the factory PC uploads the logo seconds after the business is picked (pw-worker.mjs watchLogos); look again a few times
  if (p.logoWanted && !p.logoUrl) {
    let tries = 0;
    const look = async () => {
      const wait = $('.dlogo-wait', body);
      if (!body.isConnected || !wait) return;
      if (++tries > 20) {
        wait.innerHTML = '<button class="btn ghost" type="button">Still waiting · Check again</button>';
        $('button', wait).onclick = refreshAfterPoll;
        return;
      }
      try { const n = (await api('getProspect', { id })).prospect; if (wait.isConnected && (n.logoUrl || !n.logoWanted)) return refreshAfterPoll(); } catch {}
      setTimeout(look, 3000);
    };
    setTimeout(look, 3000);
  }
  on(body, '[data-send]', (b) => confirm(`Send this email to ${p.email}?`) && act(b, () => api('sendEmail', { id, subject: $('#subject', body).value, body: $('#message', body).value, version: mail.version }), 'Sent.').then((r) => r && again()));
  on(body, '[data-copy]', () => navigator.clipboard.writeText($('#message', body).value).then(() => toast('Copied.'), () => toast('Couldn\'t copy.', true)));
  on(body, '[data-log]', (b) => confirm(`Record that you contacted them (${b.dataset.log})?`) && act(b, () => api('logTouch', { id, how: b.dataset.log, version: mail.version }), 'Recorded.').then((r) => r && again()));
}

// ---------------------------------------------------------------- lead data
const STEPS = [['website', 'Website reading'], ['logo', 'Logo check'], ['name', 'Name check'], ['summary', 'Website summaries'], ['ready', 'Ready for an ad'], ['contact', 'Contact search']];
function baseCat(c) { return String(c || '').replace(/^winter:/, ''); }
const tradeName = (t) => { const s = String(t || 'other').replace(/^winter:/, '').replace(/-/g, ' '); return s.charAt(0).toUpperCase() + s.slice(1); };
// ---------------------------------------------------------------- Research > Ad library (the user, 2026-12-05)
// The real local-business commercials the YouTube ad finder collected (ProfilePilot youtube-ads/, Storage exports/youtubeAds/advertisers.json.gz,
// the same file as ProfilePilot's Advertising page "Proven Advertisers"). Read-only here: industry pull-down, search, 5 ads a page (the user, 2026-12-05).
let adlib = null, adlibCat = '', adlibQ = '', adlibPage = 0, adlibFmt = '';   // adlibFmt: '' | horizontal | vertical (the user, 2026-12-07)
const ADLIB_PAGE = 5;   // the user, 2026-12-05
async function loadAdlib() {
  const bytes = new Uint8Array(await getBytes(ref(getStorage(app), 'exports/youtubeAds/advertisers.json.gz')));
  const body = new Response(bytes).body;
  const text = bytes[0] === 0x1f && bytes[1] === 0x8b ? await new Response(body.pipeThrough(new DecompressionStream('gzip'))).text() : new TextDecoder().decode(bytes);
  return JSON.parse(text);
}
const adlibNum = (n) => (n == null ? '' : n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? Math.round(n / 1e3) + 'K' : String(n));
const adlibCard = (a, ads = a.ads) => `<div class="card"><p style="font-size:1.1rem;font-weight:600;margin:0 0 4px">${esc(a.name || a.website || a.channel || '')}</p>
  <p class="small soft" style="margin:0 0 10px">${esc([a.category, [a.city, a.state].filter(Boolean).join(', ')].filter(Boolean).join(' · '))}${a.website ? ` · <a href="https://${esc(a.website)}" target="_blank" rel="noopener">${esc(a.website)}</a>` : ''}${a.phone ? ' · ' + esc(a.phone) : ''}</p>
  ${(ads || []).map((v) => `<div style="margin:0 0 8px"><div class="row" style="flex-wrap:wrap;gap:8px;align-items:center">
    <span class="grow">${esc(v.title || v.id)} <span class="small soft">${[v.short ? 'Vertical' : '', v.seconds ? v.seconds + ' s' : '', v.views != null ? adlibNum(v.views) + ' views' : '', (v.published || '').slice(0, 4)].filter(Boolean).join(' · ')}</span></span>
    <a class="small soft" href="https://www.youtube.com/watch?v=${encodeURIComponent(v.id)}" target="_blank" rel="noopener">Open on YouTube</a></div>
    <div data-adlib-box="${esc(v.id)}" data-adlib-v="${v.short ? 1 : ''}" style="margin-top:6px">${adlibThumb(v.id, v.short)}</div></div>`).join('')}</div>`;
// the player shows its thumbnail first (the user, 2026-12-05); a click swaps in the real YouTube player
// vertical videos (YouTube Shorts) get a tall 9:16 frame
const ADLIB_FRAME = 'position:relative;width:100%;max-width:640px;aspect-ratio:16/9;background:#000;border-radius:8px;overflow:hidden';
const ADLIB_FRAME_V = 'position:relative;width:100%;max-width:300px;aspect-ratio:9/16;background:#000;border-radius:8px;overflow:hidden';
const adlibFrame = (vertical) => (vertical ? ADLIB_FRAME_V : ADLIB_FRAME);
function adlibThumb(id, vertical) {
  const i = encodeURIComponent(id);
  return `<button type="button" data-adlib-play="${esc(id)}" aria-label="Play commercial" style="${adlibFrame(vertical)};display:block;padding:0;border:0;cursor:pointer;background:#000 url('https://i.ytimg.com/vi/${i}/hqdefault.jpg') center/cover no-repeat">
    <span style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:68px;height:48px;border-radius:12px;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center">
    <span style="width:0;height:0;border-left:18px solid #fff;border-top:11px solid transparent;border-bottom:11px solid transparent;margin-left:4px"></span></span></button>`;
}
views.adlib = async (el) => {
  if (!adlib) {
    try { adlib = await loadAdlib(); }
    catch (e) { if (e.code !== 'storage/object-not-found') throw e; el.innerHTML = '<div class="card"><p>No ad library yet.</p></div>'; return; }
  }
  const all = adlib.advertisers || [];
  const counts = {}; for (const a of all) if (a.category) counts[a.category] = (counts[a.category] || 0) + 1;
  const cats = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
  el.innerHTML = `<div class="row" style="flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:6px"><h1 class="grow" style="margin:0">Ad library</h1>
    <label style="margin:0;display:flex;align-items:center;gap:6px;flex-wrap:wrap"><span class="small soft">Industry</span><select id="adlib-cat" aria-label="Industry"><option value="">Every industry (${all.length})</option>${cats.map((c) => `<option value="${esc(c)}"${c === adlibCat ? ' selected' : ''}>${esc(c)} (${counts[c]})</option>`).join('')}</select></label>
    <label style="margin:0;display:flex;align-items:center;gap:6px;flex-wrap:wrap"><span class="small soft">Format</span><select id="adlib-fmt" aria-label="Format"><option value="">Horizontal and vertical</option><option value="horizontal"${adlibFmt === 'horizontal' ? ' selected' : ''}>Horizontal</option><option value="vertical"${adlibFmt === 'vertical' ? ' selected' : ''}>Vertical (Shorts)</option></select></label>
    <input id="adlib-q" type="search" placeholder="Search name, city, website" aria-label="Search" value="${esc(adlibQ)}" style="max-width:240px"></div>
    <p class="small soft" style="margin:0 0 12px">Real local-business commercials found on YouTube${adlib.generatedAt ? ', updated ' + esc(new Date(adlib.generatedAt).toLocaleDateString()) : ''}.</p>
    <div id="adlib-list"></div><div id="adlib-pager"></div>`;
  const paint = () => {
    const q = adlibQ.trim().toLowerCase();
    const list = all.filter((a) => (!adlibCat || a.category === adlibCat) && (!q || [a.name, a.city, a.state, a.website, a.channel].join(' ').toLowerCase().includes(q)));
    // page by ad, not by business: 5 videos a page, grouped under their business
    const items = list.flatMap((a) => (a.ads || []).filter((v) => !adlibFmt || (adlibFmt === 'vertical') === !!v.short).map((v) => ({ a, v })));
    const pages = Math.max(1, Math.ceil(items.length / ADLIB_PAGE));
    if (adlibPage >= pages) adlibPage = pages - 1;
    const from = adlibPage * ADLIB_PAGE, shown = items.slice(from, from + ADLIB_PAGE);
    const groups = []; for (const it of shown) { const g = groups[groups.length - 1]; if (g && g.a === it.a) g.ads.push(it.v); else groups.push({ a: it.a, ads: [it.v] }); }
    $('#adlib-list', el).innerHTML = groups.map((g) => adlibCard(g.a, g.ads)).join('') || '<p class="soft">No ads match.</p>';
    $('#adlib-pager', el).innerHTML = pages > 1 ? `<div class="row" style="flex-wrap:wrap;gap:8px;align-items:center"><span class="grow soft">Ads ${from + 1}–${from + shown.length} of ${items.length} · page ${adlibPage + 1} of ${pages}</span><button class="btn ghost" id="adlib-prev"${adlibPage ? '' : ' disabled'}>Previous</button><button class="btn ghost" id="adlib-next"${adlibPage < pages - 1 ? '' : ' disabled'}>Next</button></div>` : '';
    const go = (n) => { adlibPage = n; paint(); el.scrollIntoView?.({ block: 'start' }); };
    if ($('#adlib-prev', el)) $('#adlib-prev', el).onclick = () => go(adlibPage - 1);
    if ($('#adlib-next', el)) $('#adlib-next', el).onclick = () => go(adlibPage + 1);
  };
  // one player open at a time
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-adlib-play]'); if (!b) return;
    for (const x of el.querySelectorAll('[data-adlib-box]')) if (x.querySelector('iframe')) x.innerHTML = adlibThumb(x.dataset.adlibBox, x.dataset.adlibV);
    const id = encodeURIComponent(b.dataset.adlibPlay), box = b.parentElement, vert = box.dataset.adlibV;
    box.innerHTML = `<div style="${adlibFrame(vert)}"><iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1" title="Commercial" style="position:absolute;inset:0;width:100%;height:100%;border:0" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe></div>`;
  });
  $('#adlib-cat', el).addEventListener('change', (e) => { adlibCat = e.target.value; adlibPage = 0; paint(); });
  $('#adlib-fmt', el).addEventListener('change', (e) => { adlibFmt = e.target.value; adlibPage = 0; paint(); });
  $('#adlib-q', el).addEventListener('input', (e) => { adlibQ = e.target.value; adlibPage = 0; paint(); });
  paint();
};
views.leads = async (el) => {
  const { leads: d } = await api('leadStats');
  if (!d) { el.innerHTML = '<h1>Lead data</h1><div class="card"><p class="empty">The factory PC has not reported yet.</p></div>'; return; }
  const n = (v) => Number(v || 0).toLocaleString('en-US');
  const sum = (k) => d.trades.reduce((a, t) => a + Number(t[k] || 0), 0);
  const rows = (list) => list.map(([k, label]) => `<tr><td>${label}</td>${d.trades.map((t) => `<td>${n(t[k])}</td>`).join('')}<td><b>${n(sum(k))}</b></td></tr>`).join('');
  const table = (title, list) => `<div class="card"><h2>${title}</h2><div class="scroll"><table><thead><tr><th></th>${d.trades.map((t) => `<th>${esc(tradeName(t.trade))}</th>`).join('')}<th>All</th></tr></thead><tbody>${rows(list)}</tbody></table></div></div>`;
  const waits = { website: 'notRead', summary: 'waitingSummary', contact: 'waitingContact', logo: 'waitingLogo', name: 'waitingName', ready: 'waitingReady' };
  el.innerHTML = `<h1>Lead data</h1>
    <p class="soft">Single-location businesses, plumbers first. Only those with a working logo and a sayable name get a website summary. The factory PC works through what is waiting every hour, a limited batch at a time, at no cost. Pausing the factory pauses this too.</p>
    ${(d.notes || []).map((x) => `<p class="warn">${esc(x)}</p>`).join('')}
    ${d.readyStock === undefined ? '' : `<div class="card"><h2>${n(d.readyStock)} plumbers ready for an ad</h2><p class="small soft">Logo, name, website facts, phone number and phone screenshot all checked. It adds more every hour, up to ${n(d.stockMax)}.</p></div>`}
    <div class="card"><div class="row"><div class="grow"><b>${d.running ? `Working now: ${esc((STEPS.find((s) => s[0] === d.running) || [0, d.running])[1])}` : 'Waiting for the next run'}</b><br>
      <span class="small soft">Updated ${when(d.at)} · ${n(d.freeMB)} MB of disk free on the PC</span></div><button class="btn ghost" id="reload">Refresh</button></div>
      <div class="scroll"><table><thead><tr><th>Step</th><th>Waiting</th><th>Done today</th><th>Daily limit</th><th>Last run</th></tr></thead><tbody>
      ${STEPS.map(([k, label]) => { const s = (d.stages || {})[k]; return `<tr><td>${label}</td><td>${n(sum(waits[k]))}</td><td>${n((d.today || {})[k])}</td><td>${n((d.caps[k] || {}).day)}</td><td class="small">${s ? `${esc(s.text)}<br><span class="soft">${when(s.at)}</span>` : 'not run yet'}</td></tr>`; }).join('')}
      </tbody></table></div><p class="small soft">"Done today" counts what each run was given to work on.</p></div>
    ${table('Ready to make a commercial', [['ready', 'Logo works'], ['goodName', 'and the name is fine to say'], ['riskyName', 'name flagged as risky'], ['waitingName', 'name not checked yet'], ['summarisedGood', 'Summarised, so in the Database'], ['readyEmail', 'Has an email'], ['readyForm', 'No email, contact page or form'], ['best', 'Fine name and an email']])}
    ${table('How far each business has got', [['total', 'Total'], ['notRead', 'Website not read yet'], ['waitingSummary', 'Qualified, waiting to be summarised'], ['summarised', 'Summarised'], ['unreachable', 'Website did not load'], ['noText', 'Website had almost no text'], ['waitingContact', 'Waiting for the contact search']])}`;
  $('#reload', el).onclick = () => draw(false);
};

// ---------------------------------------------------------------- analysis
// Research > Analysis (the user, 2026-12-07): charts of where leads, ads and money stand (analysis.js, loaded on first visit).
views.analysis = async (el) => {
  const { mountAnalysis } = await import('./analysis.js?v=3');
  const json = async (p) => JSON.parse(new TextDecoder().decode(await getBytes(ref(getStorage(app), p))));
  await mountAnalysis(el, {
    api, json, reload: () => draw(false), whyLabel: (w) => DB_WHY[w] || w,
    getPool: async () => { if (!pool) pool = await loadPool(); return pool; },
    openDb: ({ state, cat }) => { Object.assign(F, { state, cat: cat || '', page: 0 }); location.hash = '#find'; },
  });
};

// ---------------------------------------------------------------- factory
const openLogs = new Set();
// ---------------------------------------------------------------- factory diagram
// The live factory: the pixel-art office, one worker per job, every screen fed by pwAdmin factoryLive (factory.js).
views.diagram = async (el) => {
  const { mountFactory } = await import('./factory.js?v=14');
  window.scrollTo(0, 0);
  if (view === 'diagram') mountFactory(el, { api, isOn: () => view === 'diagram' && !!auth.currentUser });
};

// ---------------------------------------------------------------- ad campaigns
// An A/B campaign compares two email subjects. Each new business gets a running campaign for its industry by itself, and the subjects
// take turns (functions/pw-campaigns.js, 2026-12-29).
const usd = (n) => '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: Number(n) % 1 ? 2 : 0, maximumFractionDigits: 2 });
// short price dropdown label: "$499 package −20% = $399" (the set's regular price, the discount, the introductory price)
const pkgLabel = (pr) => {
  const reg = pr && pr.regular && +pr.regular.pkg, off = pr && pr.offer && +pr.offer.pkg;
  if (!reg) return '';
  const pct = off && off < reg ? Math.round((1 - off / reg) * 100) : 0;
  return pct ? `${usd(reg)} package −${pct}% = ${usd(off)}` : `${usd(reg)} package`;
};
const priceLine = (pr) => pr ? `Introductory ${usd(pr.offer.pkg)} the set · then ${usd(pr.regular.pkg)}` : '';
// The A/B campaigns, their results and who got what are in outreach.js (2026-12-29). The price campaigns are below them.
views.campaigns = async (el) => {
  const box = document.createElement('div'), prices$ = document.createElement('div');
  el.replaceChildren(box, prices$);
  const [, { campaigns: prices }] = await Promise.all([outreach(box, 'campaigns').catch((e) => { box.innerHTML = `<div class="card"><p>${esc(errText(e))}</p></div>`; }), api('listPriceCampaigns')]);
  prices$.innerHTML = `<div class="head-row" style="margin-top:24px"><h1>Price campaigns</h1><button class="btn red" id="add-price">Add price campaign</button></div>
    <p class="soft">Every business starts on the default and stays on it. Change one by hand from its details panel (Price). Its page charges these prices.</p>
    ${prices.length ? prices.map((c) => `<div class="card"><div class="row" style="flex-wrap:wrap"><div class="grow"><b>${esc(c.name)}</b> ${c.isDefault ? tag('default') : ''}<br>
      <span class="small">${priceLine(c.prices)}</span><br><span class="small soft">${c.assigned || 0} business${c.assigned === 1 ? '' : 'es'}</span></div>
      ${c.isDefault ? '' : `<button class="btn ghost" data-default="${esc(c.id)}">Make default</button>`}
      <button class="btn ghost" data-edit-price="${esc(c.id)}">Edit</button></div></div>`).join('') : '<div class="card"><p class="empty">No price campaigns yet.</p></div>'}`;
  $('#add-price', el).onclick = () => openPriceCampaign(null);
  on(prices$, '[data-edit-price]', (b) => openPriceCampaign(prices.find((c) => c.id === b.dataset.editPrice)));
  on(prices$, '[data-default]', (b) => act(b, () => api('setDefaultPriceCampaign', { id: b.dataset.default }), 'New businesses start on it now.').then((r) => r && views.campaigns(el)));
  // the editor was open when the page reloaded: bring it back
  const was = drafts().open;
  if (!drawer.open && was !== undefined) { const { campaigns } = await api('listCampaigns'), found = campaigns.find((c) => c.id === was); if (was === '' || found) openCampaign(found || null); }
};
// Unsaved campaign typing is kept on this device until it is saved. open = the campaign in the editor ('' = a new one).
const DRAFTS = 'pwCampaignDrafts';
const drafts = () => { try { return { d: {}, ...JSON.parse(localStorage.getItem(DRAFTS)) }; } catch { return { d: {} }; } };
const putDrafts = (change) => { const x = drafts(); change(x); try { localStorage.setItem(DRAFTS, JSON.stringify(x)); } catch {} };
function openPriceCampaign(c) {
  const body = $('#drawer-body');
  const pr = (c && c.prices) || { offer: {}, regular: {} };
  const num = (name, label, v) => `<label>${label}<input name="${name}" type="number" min="1" max="5000" step="0.01" required value="${v == null ? '' : v}"></label>`;
  body.innerHTML = `<div class="dhead"><h1>${c ? 'Edit price campaign' : 'Add price campaign'}</h1><button class="btn ghost" data-close>Close</button></div>
    <form id="price-form" class="card">
      <label>Name<input name="name" required maxlength="80" value="${esc(c ? c.name : '')}" placeholder="Standard"></label>
      <div class="grid" style="margin-top:12px">${num('op', 'Introductory, the set ($)', pr.offer.pkg)}${num('rp', 'Regular, the set ($)', pr.regular.pkg)}</div>
      ${c && c.assigned ? `<p class="small soft">Saving changes the price on the pages of the ${c.assigned} business${c.assigned === 1 ? '' : 'es'} on it.</p>` : ''}
      <div class="row" style="flex-wrap:wrap;margin-top:12px"><button class="btn red">Save price campaign</button>
        ${c && !c.isDefault && !c.assigned ? '<button type="button" class="link" data-delete>Delete</button>' : ''}</div>
    </form>`;
  if (!drawer.open) drawer.showModal();
  $('[data-close]', body).onclick = () => drawer.close();
  $('#price-form', body).onsubmit = (e) => {
    e.preventDefault();
    const f = e.target.elements;
    act($('button', e.target), () => api('savePriceCampaign', { id: c ? c.id : '', name: f.name.value, prices: { offer: { pkg: f.op.value }, regular: { pkg: f.rp.value } } }), 'Price campaign saved.').then((r) => r && drawer.close());
  };
  on(body, '[data-delete]', (b) => confirm(`Delete ${c.name}?`) && act(b, () => api('deletePriceCampaign', { id: c.id }), 'Deleted.').then((r) => r && drawer.close()));
}
// the four emails of a campaign, and the fields that are filled in for each business (pw-admin.js compose)
const EMAIL_DAYS = ['first day', '3 days later', '7 days later', '13 days later'];
const CAMPAIGN_INDUSTRIES = [['', 'Every industry'], ['plumbing', 'Plumbing'], ['tree-service', 'Tree service'], ['landscaping', 'Landscaping'], ['roofing', 'Roofing'], ['hvac', 'HVAC'], ['house-cleaning', 'House cleaning'], ['other', 'Everything else']];
const EMAIL_TAGS = [['Business name', '{business}'], ['How many commercials', '{ads}'], ['City', '{city}'], ['Website', '{website}'], ['Commercial link', '{link}'], ['Price', '{price}'], ['Offer end date', '{offer_end}']];
async function openCampaign(c) {
  const body = $('#drawer-body');
  const s = (c && c.subjects) || {};
  let templates, watchedSet;
  try { ({ templates, templatesWatched: watchedSet } = (await api('getSettings')).settings); } catch (e) { toast(errText(e), true); return; }
  // blank parts show the Settings wording, which is what would be sent
  const mails = templates.map((t, i) => { const own = (c && c.emails && c.emails[i]) || {}; return { subject: own.subject || t.subject, body: own.body || t.body }; });
  const seen = (watchedSet || []).map((t, i) => { const own = (c && c.emailsWatched && c.emailsWatched[i]) || {}; return { subject: own.subject || t.subject, body: own.body || t.body }; });
  const see = (n, w) => `<details data-see="${n}${w ? 'w' : ''}" style="margin-top:8px"><summary class="small" style="cursor:pointer;min-height:32px;display:list-item">See how it goes out</summary><div></div></details>`;
  const locked = !!(c && c.id && c.results && (c.results.A.sent || c.results.B.sent));
  const box = (s, b, m, n, w) => `<label>Subject<input data-field name="${s}" maxlength="200" value="${esc(m.subject)}"></label>
      <label style="margin-top:8px">Message<textarea data-field name="${b}" rows="10" maxlength="4000">${esc(m.body)}</textarea></label>${see(n, w)}`;
  body.innerHTML = `<div class="dhead"><h1>${c && c.id ? 'Edit campaign' : 'Add campaign'}</h1><button class="btn ghost" data-close>Close</button></div>
    <form id="campaign" class="card">
      <div class="grid">
        <label>Campaign name<input name="name" required maxlength="80" value="${esc(c ? c.name : '')}" placeholder="Plumber Campaign 1"></label>
        <label>Industry<select name="industry">${CAMPAIGN_INDUSTRIES.map(([k, v]) => `<option value="${k}"${(c && c.industry || '') === k ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
        <input type="hidden" name="type" value="ab">
      </div>
      <p class="small soft" style="margin:10px 0 0">Businesses take turns between subject A and B on email 1. Emails 2 to 4 have one subject each. While links are off, the link in a message goes out as a line asking them to reply for it. What you save here stays as it is.</p>
      <div style="position:sticky;top:0;z-index:1;background:inherit;padding:10px 0;margin-top:12px">
        <p class="small soft" style="margin:0 0 6px">Click in a subject or message, then add a field:</p>
        <div class="row" style="flex-wrap:wrap;gap:6px">${EMAIL_TAGS.map(([t, v]) => `<button type="button" class="chip" data-tag="${v}">${t}</button>`).join('')}</div>
      </div>
      ${mails.map((m, i) => `<h2 style="margin-top:16px">Email ${i + 1} <span class="small soft">${EMAIL_DAYS[i]}</span></h2>
      ${i ? `<div style="display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))">
        <div><h4>Hasn't watched a commercial</h4>${box('s' + i, 'b' + i, m, i)}</div>
        ${seen[i] ? `<div><h4>Watched a commercial</h4>${box('ws' + i, 'wb' + i, seen[i], i, true)}</div>` : ''}</div>`
        : `<label>Subject A<input data-field name="A" required maxlength="200" value="${esc(s.A || '')}"${locked ? ' readonly' : ''}></label>
      <label style="margin-top:8px">Subject B<input data-field name="B" required maxlength="200" value="${esc(s.B || '')}"${locked ? ' readonly' : ''}></label>${locked ? '<p class="small soft">These two have gone out, so they stay as they are for the results. Copy the campaign to try new ones.</p>' : ''}
      <label style="margin-top:8px">Message<textarea data-field name="b0" rows="10" maxlength="4000">${esc(m.body)}</textarea></label>${see(0)}`}`).join('')}
      <div class="row" style="flex-wrap:wrap;margin-top:12px"><button class="btn red">Save campaign</button>
        ${c && c.id && !c.assigned ? '<button type="button" class="link" data-delete>Delete campaign</button>' : ''}</div>
    </form>`;
  if (!drawer.open) drawer.showModal();
  $('[data-close]', body).onclick = () => drawer.close();
  const form = $('#campaign', body), cid = c ? c.id || 'copy of ' + c.name : '', draft = drafts().d[cid];
  const keep = () => putDrafts((x) => { x.d[cid] = Object.fromEntries(new FormData(form)); });
  const forget = () => putDrafts((x) => { delete x.d[cid]; });
  if (draft) {
    for (const [k, v] of Object.entries(draft)) if (form.elements[k]) form.elements[k].value = v;
    form.insertAdjacentHTML('afterbegin', '<p class="small soft">Your unsaved text is back. <button type="button" class="link" data-discard>Discard it</button></p>');
    $('[data-discard]', form).onclick = () => { forget(); openCampaign(c); };
  }
  form.addEventListener('input', keep);
  putDrafts((x) => { x.open = cid; });
  drawer.addEventListener('close', () => putDrafts((x) => { delete x.open; }), { once: true });
  // a field button types its {tag} where the cursor last was (mousedown is stopped so the box keeps the cursor)
  let field = $('[name="b0"]', body);
  on(body, '[data-field]', (x) => { field = x; }, 'focus');
  on(body, '[data-tag]', (b, e) => e.preventDefault(), 'mousedown');
  on(body, '[data-tag]', (b) => { field.focus(); field.setRangeText(b.dataset.tag, field.selectionStart, field.selectionEnd, 'end'); keep(); });
  const typed = () => {
    const f = form.elements;
    const emails = EMAIL_DAYS.map((_, i) => ({ subject: i ? f['s' + i].value : '', body: f['b' + i].value }));
    const emailsWatched = seen.length ? EMAIL_DAYS.map((_, i) => ({ subject: i ? f['ws' + i].value : '', body: i ? f['wb' + i].value : '' })) : undefined;
    return { name: f.name.value, type: f.type.value, industry: f.industry.value, subjects: { A: f.A.value, B: f.B.value }, emails, emailsWatched };
  };
  // the email being typed, filled in for a real business: without its link and as saved
  on(body, '[data-see]', async (d) => {
    if (!d.open) return;
    const hold = d.lastElementChild, k = d.dataset.see; hold.className = 'inline';
    try { (await outreach(hold, 'preview'))({ campaign: typed(), n: Number(k[0]), watched: k.length > 1 }).catch((e) => { hold.textContent = errText(e); }); } catch (e) { hold.textContent = errText(e); }
  }, 'toggle');
  form.onsubmit = (e) => {
    e.preventDefault();
    act($('button.red', e.target), () => api('saveCampaign', { id: (c && c.id) || '', ...typed() }),'Campaign saved.').then((r) => { if (r) { forget(); drawer.close(); } });
  };
  on(body, '[data-delete]', (b) => confirm(`Delete ${c.name}?`) && act(b, () => api('deleteCampaign', { id: c.id }), 'Deleted.').then((r) => { if (r) { forget(); drawer.close(); } }));
}

// ---------------------------------------------------------------- what the paid AI calls cost
// Written by the factory PC (video-editor/ad-factory/gemini-cost.cjs): one line per paid call.
// What the factory PC says about itself: its step list, times, money and tokens (runs.js draws it). Read at most once a minute.
let stepFile = null, stepFileAt = 0;
async function factorySteps() {
  if (stepFile && Date.now() - stepFileAt < 60000) return stepFile;
  try { stepFile = JSON.parse(new TextDecoder().decode(await getBytes(ref(getStorage(app), 'exports/factory/steps.json')))); stepFileAt = Date.now(); } catch {}
  return stepFile;
}
// Data > Flowchart (the user, 2026-12-21): the map of every step, worker and repair, with the businesses running now lit up on it.
views.flowchart = async (el) => {
  const [S, list] = await Promise.all([factorySteps(), api('listProcessed').then((r) => r.items).catch(() => [])]);
  el.innerHTML = flowchart(S, list.filter((x) => x.progress.run && !x.progress.live && !x.progress.failed));
  $$('[data-to]', el).forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault(); const t = document.getElementById(a.dataset.to);
    if (t) t.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }));
};
views.costs = async (el) => {
  let d;
  const steps = factorySteps();
  const runs = api('listProcessed').then((r) => r.items).catch(() => []);
  try { d = JSON.parse(new TextDecoder().decode(await getBytes(ref(getStorage(app), 'exports/factory/costs.json')))); }
  catch { el.innerHTML = '<h1>Costs</h1><p class="empty">No paid calls logged yet.</p>' + statsCard(await steps) + timeCard(await runs); return; }
  const usd = (n) => (n === null || n === undefined ? 'unknown' : '$' + n.toFixed(6));
  const table = (head, rows) => `<div class="scroll"><table><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const done = d.ads.filter((a) => a.voice > 0 && a.script > 0), avg = done.length ? done.reduce((s, a) => s + a.total, 0) / done.length : null;
  el.innerHTML = `<h1>Costs</h1>${statsCard(await steps)}
    <div class="card"><h2>${usd(d.total)} in ${d.calls} paid calls</h2>
      <p class="small soft">Since ${esc((d.since || '').slice(0, 10))}. Tokens as Google counted them, at its list price. Google's bill is the final word.${d.unpriced ? ` ${d.unpriced} call(s) got no answer and are not counted.` : ''}</p>
      <p>${avg === null ? 'No ad has a recorded voice yet.' : `Average per ad with a voice: <b>${usd(avg)}</b>, so 1,000 ads would be about $${(avg * 1000).toFixed(2)}.`}</p>
      ${table(['Step', 'Calls', 'Cost'], Object.entries(d.steps).map(([k, s]) => [esc(k), s.calls, usd(s.usd)]))}</div>
    <div class="card"><h2>Per ad</h2>${table(['Ad', 'Script', 'Voice', 'Music', 'Total'], d.ads.map((a) => [esc(a.id.replace(/^lead-/, '')), usd(a.script), usd(a.voice), usd(a.music), `<b>${usd(a.total)}</b>`]))}</div>
    <div class="card"><h2>Per day</h2>${table(['Day', 'Cost'], d.days.map(([k, v]) => [esc(k), usd(v)]))}</div>
    <div class="card"><h2>Last ${d.recent.length} calls</h2>${table(['When', 'Model', 'Tokens in', 'Tokens out', 'Cost'], d.recent.map((r) => [when(Date.parse(r.at)), esc(r.model), r.inTok, r.outTok + r.thoughtTok, usd(r.usd) + (r.estimated ? ' (estimated)' : '')]))}</div>
    ${timeCard(await runs)}`;
};
// Time (2026-12-02): average seconds per step over the latest runs on Status (up to 60). A step counts only when it got its tick.
function timeCard(items) {
  const avg = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : null);
  const per = RUN_STEPS.map(() => []), whole = [];
  for (const x of items) {
    const t = stepSecs(x.progress || {});
    t.forEach((s, i) => { if (i && s !== null) per[i].push(s); });
    if (x.progress && x.progress.live && x.progress.queued) whole.push((x.progress.live - x.progress.queued) / 1000);
  }
  const rows = RUN_STEPS.slice(1).map(([, label], j) => `<tr><td>${label}</td><td>${per[j + 1].length}</td><td>${secs(avg(per[j + 1])) || '–'}</td></tr>`).join('');
  const w = avg(whole);
  return `<div class="card"><h2>Time</h2>
    <p>${w === null ? 'No run has reached a live client page yet.' : `Average from Queued to Client page live: <b>${secs(w)}</b> (about ${(w / 60).toFixed(1)} minutes) over ${whole.length} run${whole.length === 1 ? '' : 's'}.`}</p>
    <div class="scroll"><table><thead><tr><th>Step</th><th>Runs</th><th>Average</th></tr></thead><tbody>${rows}</tbody></table></div>
    <p class="small soft">Seconds from the step before it to its green tick, over the latest ${items.length} runs on Status.</p></div>`;
}

// The Cauldron's sections (the user, 2026-12-21): closed until you open them, and they stay how you left them on this device. Alerts are the
// exception: they open by themselves when there is something new to answer.
const folds = (() => { try { return JSON.parse(localStorage.getItem('pwFolds') || '{}') || {}; } catch { return {}; } })();
const setFold = (k, v) => { folds[k] = v; try { localStorage.setItem('pwFolds', JSON.stringify(folds)); } catch { /* storage off */ } };
const fold = (key, title, says, html, { open = folds[key] === true, hot = false } = {}) => `<details class="caul-fold sec${hot ? ' hot' : ''}" data-fold="${key}"${open ? ' open' : ''}><summary><span>${title}</span>${says ? `<em>${says}</em>` : ''}</summary><div class="sec-in">${html}</div></details>`;
// the count next to the factory's state, on every page of the admin
let alertsAt = 0;
const noAlerts = { items: [], pc: [], rules: [], wanted: [] }, getAlerts = async () => ({ ...noAlerts, ...await api('listAlerts') });
async function checkAlerts() {
  if (view === 'factory' || Date.now() - alertsAt < 60000) return;
  alertsAt = Date.now();
  try { showCount($('#alert-count'), await getAlerts()); } catch { /* the next page asks again */ }
}
// one line per computer, only when there is more than one
function computersHtml(list) {
  if (!list || list.length < 2) return '';
  return `<ul class="pcs">${[...list].sort((a, b) => (a.role === 'helper') - (b.role === 'helper') || a.name.localeCompare(b.name)).map((c) => {
    const up = Date.now() - (c.at || 0) < (c.current ? 20 : 5) * 60000;
    return `<li><i class="cb-dot ${!up ? 'off' : c.current ? 'busy' : 'on'}"></i><b>${esc(c.name)}</b><span>${!up ? `off, last seen ${c.at ? when(c.at) : 'never'}` : c.pausedWhy ? 'paused' : c.current ? esc(c.current.label || c.current.type) : 'ready'}</span></li>`;
  }).join('')}</ul>`;
}
views.factory = async (el) => {
  const [d, s, al] = await Promise.all([api('listJobs'), api('getSettings'), getAlerts().catch((e) => ({ ...noAlerts, error: errText(e) })), factorySteps()]);
  const nAlerts = al.items.length + al.pc.length, sig = signature(al); alertsAt = Date.now(); showCount($('#alert-count'), al);
  const w = d.worker, up = workerState(w), paused = s.settings.paused;
  const ic = (d) => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  el.innerHTML = `<div class="caul-bar"><i class="cb-dot ${!up ? 'off' : w.current ? 'busy' : 'on'}"></i>
      <b class="cb-t">${!up ? 'PC offline' : w.pausedWhy ? 'Paused: ' + esc(w.pausedWhy) : w.current ? esc(w.current.label || w.current.type) : 'PC ready'}</b>
      <span class="cb-s">${w ? when(w.at) : 'never seen'}${w && w.spend ? ` · $${Number(w.spend.usd).toFixed(2)}/$${w.spend.cap}` : ''}</span>
      <button class="cb-i ${paused ? 'hot' : ''}" id="pause" title="${paused ? 'Resume the factory' : 'Pause the factory'}" aria-label="${paused ? 'Resume the factory' : 'Pause the factory'}">${paused ? ic('<path d="M7 4v16l13-8z"/>') : ic('<path d="M8 5v14M16 5v14"/>')}</button>
      <button class="cb-i" id="reload" title="Refresh" aria-label="Refresh">${ic('<path d="M20 12a8 8 0 1 1-2.5-5.8"/><path d="M20 4v5h-5"/>')}</button></div>
    ${computersHtml(d.computers)}
    ${fold('alerts', 'Alerts', al.error ? 'could not load' : nAlerts || 'none', al.error ? `<p class="warn">${esc(al.error)}</p>` : alertsHtml(al, { stepFile, when, pageUrl }), { open: nAlerts > 0 ? folds.alerts !== sig : false, hot: nAlerts > 0 })}
    <div id="sec-proc"></div><div id="sec-done"></div>
    ${fold('rules', 'What the manager has learned', (al.rules || []).length || 'nothing yet', rulesHtml(al, { when }))}
    ${fold('jobs', 'Job log', d.jobs.length || '', `<div class="card">
      ${d.jobs.length ? d.jobs.map((j) => `<details data-log="${esc(j.id)}"${openLogs.has(j.id) ? ' open' : ''}>
        <summary>${tag(j.status)} <b>${esc(j.label || j.type)}</b> <span class="small soft">${esc(j.type)}${j.paid ? ', paid' : ''}${(d.computers || []).length > 1 && j.pc ? ` · ${esc((d.computers.find((c) => c.id === j.pc) || { name: j.pc }).name)}` : ''} · ${when(j.createdAt)}</span>
        ${j.status === 'queued' ? ` <button class="link" data-cancel="${esc(j.id)}">Cancel</button>` : ''}</summary>
        ${j.error ? `<p class="warn">${esc(j.error)}</p>` : ''}${j.result && web(j.result.url) ? `<p><a href="${esc(j.result.url)}" target="_blank" rel="noopener">Download the MP4</a></p>` : ''}
        <pre>${esc(j.log || 'No log yet.')}</pre>
        ${j.prospectId ? `<button class="link" data-open="${esc(j.prospectId)}">Open this business</button>` : ''}</details>`).join('') : '<p class="empty">No jobs yet.</p>'}
    </div>`)}`;
  const [pr, dn] = await Promise.all([pagesSection($('#sec-proc', el)), completedSection($('#sec-done', el))]);
  order = [...pr.ids, ...dn.ids];
  on(el, 'details[data-fold]', (x) => setFold(x.dataset.fold, x.dataset.fold === 'alerts' ? (x.open ? '' : sig) : x.open), 'toggle');
  $('[data-fold="alerts"]', el).dataset.sig = sig;
  wireAlerts($('[data-fold="alerts"]', el), al, { api, act, on, toPng, toast, redraw: () => draw(false), openDrawer: (x) => { failedList = al.items.filter((y) => y.kind === 'stopped' && y.id !== x.id && canOpen(y)); openFailed(x); } });
  wireRules($('[data-fold="rules"]', el), { api, act, on, redraw: () => draw(false) });
  on(el, '[data-rule]', (b) => act(b, () => api('removeRule', { list: b.dataset.rule, id: b.dataset.id, at: Number(b.dataset.at) || 0 }), 'Removed.').then((r) => r && draw(false)));
  on(el, 'details[data-log]', (x) => { if (x.open) openLogs.add(x.dataset.log); else openLogs.delete(x.dataset.log); }, 'toggle');
  on(el, '[data-cancel]', (b, e) => { e.preventDefault(); act(b, () => api('cancelJob', { id: b.dataset.cancel }), 'Cancelled.').then(() => draw(false)); });
  on(el, '[data-open]', (b) => openProspect(b.dataset.open));
  $('#reload', el).onclick = () => draw(false);
  $('#pause', el).onclick = (e) => act(e.currentTarget, () => api('saveSettings', { patch: { paused: !paused } })).then(() => draw(false));
  // keep an eye on running work, only while this page is open and in front
  clearTimeout(timer);
  {
    const busy = pr.busy || d.jobs.some((j) => j.status === 'queued' || j.status === 'running');
    const tick = () => { timer = setTimeout(() => { if (view !== 'factory') return; if (document.hidden || drawer.open || clientSession || document.activeElement?.matches('#cs-card input, #cs-card select, .al textarea, .al-rules textarea, .al iframe')) tick(); else draw(false, true); }, !busy ? 60000 : w && w.current ? 10000 : 20000); };
    tick();
  }
};

// ---------------------------------------------------------------- client pages
// Processed (2026-12-02): every business sent through Advance, with a green tick for each step the factory PC has done,
// ending on "Client page live". The worker writes the ticks on the business (pw-worker.mjs runAd, progress).
const RUN_STEPS = [['queued', 'Queued'], ['started', 'Started'], ['script', 'Script written'], ['checked', 'Script checked'], ['made', 'Voice and video made'], ['live', 'Client page live']];
// Seconds each step took: from the previous ticked step's time to this one's (2026-12-02).
function stepSecs(pr) {
  let prev = null;
  // a tick is a time; before 2026-12-03 a failed run's script went in progress.script (a list), which showed NaN seconds
  return RUN_STEPS.map(([k]) => { if (!pr[k]) return null; if (typeof pr[k] !== 'number') return null; const s = prev === null ? 0 : Math.max(0, (pr[k] - prev) / 1000); prev = pr[k]; return s; });
}
const secs = (s) => (s === null || s === undefined ? '' : s < 10 ? s.toFixed(1) + 's' : Math.round(s).toLocaleString() + 's');
function progressSteps(pr, id) {
  const failAt = pr.failed ? RUN_STEPS.findIndex(([k]) => !pr[k]) : -1, took = stepSecs(pr);
  return `<ol class="steps list">${RUN_STEPS.map(([k, label], i) => {
    const cls = pr[k] ? 'done' : i === failAt ? 'fail' : 'todo';
    return `<li class="${cls}"><span class="dot" aria-hidden="true">${cls === 'done' ? '✓' : cls === 'fail' ? '✕' : ''}</span><span class="grow">${label}</span><span class="secs">${i ? secs(took[i]) : ''}</span></li>`;
  }).join('')}</ol>${pr.failed ? `<p class="warn small" style="margin:4px 0 0">${esc(pr.failed)}</p>` : ''}`;
}
const failedScriptOf = (pr) => pr.failedScript || (Array.isArray(pr.script) ? pr.script : null);
// Cut options (the user, 2026-12-03): a run that failed for being too long shows Haiku's cuts, the words each removes and the length it
// makes (worked out on the PC, pw-worker failedCuts). Picking one remakes the ad with those words cut (only changed lines are re-recorded).
const cutsHtml = (c) => !c || !c.options || !c.options.length ? '' : `<h3>Cut to fit</h3><p class="small soft">It takes ${c.total} s to say and must fit in ${c.budget} s. Haiku's options:</p>
  ${c.options.map((o, i) => `<div class="card" style="padding:10px 12px;margin:8px 0">
    <p style="margin:0 0 6px">${o.cuts.map((t) => `<s>${esc(t)}</s>`).join(' · ')}</p>
    <div class="row" style="flex-wrap:wrap;gap:6px 10px;align-items:center"><span class="small ${o.fits ? '' : 'warn'}">About ${o.seconds} s${o.fits ? '' : ', may still be too long'}</span>${o.why ? `<span class="small soft">${esc(o.why)}</span>` : ''}
    <button class="btn" data-cut="${i}" style="margin-left:auto">Cut this and remake</button></div></div>`).join('')}`;
// A failed run's error opens its script and the voice it made, to hear what went wrong (pw-worker saveFailedVoice).
function openFailed(x) {
  const pr = x.progress, body = $('#drawer-body'), script = failedScriptOf(pr) || x.script || [];
  body.innerHTML = `<h2>${esc(x.business)}</h2><p class="warn">${esc(pr.failed)}</p>
    ${(pr.lines || {}).lang === 'es' && web(pr.voiceUrl) ? '<p class="small soft">The whole English voice:</p>' : ''}${web(pr.voiceUrl) ? `<audio controls preload="metadata" src="${esc(pr.voiceUrl)}" style="width:100%"></audio><p class="small"><a href="${esc(pr.voiceUrl)}" target="_blank" rel="noopener">Open the audio file</a></p>` : '<p class="soft">No voice was made before it stopped.</p>'}
    ${allLinesHtml(x)}${cutsHtml(pr.cuts)}<h3>${(pr.lines || {}).lang === 'es' ? 'English script' : 'Script'}</h3>${script && script.length ? `<p class="small soft">Change any line, or empty a line to drop it. Only changed lines are recorded again, which costs about a cent.</p>${script.map((l, i) => `<textarea class="al-line" rows="2" maxlength="300" data-line="${i}" aria-label="Line ${i + 1}">${esc(l)}</textarea>`).join('')}
      <button class="btn" data-f="words" disabled>Use these words</button>` : '<p class="soft">No script saved.</p>'}
    <div class="row" style="flex-wrap:wrap;gap:8px;margin-top:14px"><button class="btn" data-f="accept">Accept</button><button class="btn ghost" data-f="reject">Reject</button><button class="btn ghost" data-f="close" style="margin-left:auto">Close</button></div>`;
  // Accept / Reject (2026-12-02, the user): Accept reruns it with acceptVoice (pw-worker re-lays a short voice free, then phone-sync may place
  // the number by its spot in the sentence); Reject sets the business gone. Either one moves straight on to the next failed run, or closes.
  const next = () => { failedList = failedList.filter((y) => y.id !== x.id); const n = failedList[0]; if (n) openFailed(n); else { drawer.close(); if (view === 'factory') draw(false); } };
  wireLines($('[data-lines]', body), x);
  on(body, '[data-f="close"]', () => drawer.close());
  const lines = () => $$('[data-line]', body).map((t) => t.value.replace(/\s+/g, ' ').trim()).filter(Boolean);
  on(body, '[data-line]', () => { const l = lines(); $('[data-f="words"]', body).disabled = !l.length || l.join('\n') === script.join('\n'); }, 'input');
  on(body, '[data-f="words"]', (b) => act(b, () => api('queueJob', { type: 'produce', id: x.id, paid: true, confirmPaid: true, redo: [], sentences: lines() }), 'Your words are in. It carries on with them.').then((r) => { if (r) next(); }));
  on(body, '[data-f="accept"]', (b) => act(b, () => api('queueJob', { type: 'produce', id: x.id, paid: true, confirmPaid: true, redo: [], acceptVoice: true }), 'Accepted, it carries on').then((r) => { if (r) next(); }));
  on(body, '[data-cut]', (b) => { const o = pr.cuts.options[Number(b.dataset.cut)]; act(b, () => api('queueJob', { type: 'produce', id: x.id, paid: true, confirmPaid: true, redo: [], sentences: o.sentences }), 'Cut, remaking it').then((r) => { if (r) next(); }); });
  on(body, '[data-f="reject"]', (b) => act(b, () => api('saveProspect', { id: x.id, patch: { stage: 'gone' } }), 'Rejected').then((r) => { if (r) next(); }));
  if (!drawer.open) drawer.showModal();
}
let failedList = [];
const canOpen = (x) => !!(web(x.progress.voiceUrl) || failedScriptOf(x.progress) || (x.script || []).length || x.progress.cuts);
// Processing / Completed (2026-12-02, split from Processed): Processing has every run that is going or failed; Completed has the ones whose
// client page is live, plus every client page. A failed run's error plays the voice it made (pw-worker saveFailedVoice).
// Which step lists you folded or unfolded, so the page's own refresh doesn't undo it.
const runOpen = new Map();
const wireRuns = (el) => { tickClocks(el); $$('details[data-run]', el).forEach((d) => d.addEventListener('toggle', () => runOpen.set(d.dataset.run, d.open))); };
const procCard = (list, empty) => `<div class="card">${list.length ? list.map((x) => `<div class="proc">
      <div class="row" style="flex-wrap:wrap;align-items:baseline;gap:4px 10px"><button class="link" data-open="${esc(x.id)}" style="font-weight:600">${esc(x.business)}</button>
        <span class="small soft">${esc([x.city, x.state].filter(Boolean).join(', '))}${x.progress.queued ? ` · ${when(x.progress.queued)}` : ''}</span>
        ${x.progress.live && x.slug ? `<a class="small" href="${pageUrl(x.slug)}" target="_blank" rel="noopener" style="margin-left:auto">See the page</a>` : ''}</div>
      ${x.progress.run && x.progress.run.steps ? runCard(x, stepFile, { open: runOpen.get(x.id) === true }) : progressSteps(x.progress, x.id)}
</div>`).join('') : `<p class="empty">${empty}</p>`}</div>`;
// Batch queue (the user, 2026-12-07): approved businesses wait here, one queue per commercial, and go to the factory together so their scripts are
// written at half price. A queue starts by itself when it reaches the batch size; "Process now" starts it early.
const commercialName = (k) => (k === 'plumber' ? 'Plumber' : String(k || 'other').replace(/[-:]+/g, ' ').replace(/^./, (c) => c.toUpperCase())) + ' commercial';
const claudeLegend = (tokens) => { const by = (tokens && tokens.by) || {}, f = (n) => n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'k' : String(n);
  const rows = Object.entries(by).map(([m, v]) => `<span><b>${esc(m)}</b> ${v.calls} calls · ${f(v.in + v.out)} tokens · avg ${f(Math.round((v.in + v.out) / Math.max(1, v.calls)))} per call</span>`).join('');
  return `<div class="caul-legend"><b>Claude tokens</b>${rows || '<span>No Claude script calls logged yet.</span>'}<span class="soft">A script is about 3 calls (write + checks). Compare the plan meter before and after a batch to turn tokens into a share of the weekly allowance.</span></div>`; };
const batchCard = ({ size, writer, groups, tokens }) => `<div class="caul" id="batch-card"><div class="caul-head"><span class="caul-title">Waiting for Abracadabra</span>
    <label class="caul-writer" title="Who writes the scripts">Scripts <select id="script-writer">${[['gemini', 'Gemini'], ['sonnet', 'Claude Sonnet'], ['opus', 'Claude Opus']].map(([v, t]) => `<option value="${v}"${(writer || 'gemini') === v ? ' selected' : ''}>${t}</option>`).join('')}</select></label></div>
  ${groups.length ? groups.map((g) => { const n = g.items.length, ready = n >= size; return `<div class="caul-row${ready ? ' ready' : ''}">
    <div class="caul-top"><strong>${esc(commercialName(g.commercial).replace(' commercial', ''))}</strong>
      <span class="caul-count">${ready ? 'READY' : 'Waiting for ' + size} · ${Math.min(n, 99)}/${size}</span></div>
    <div class="caul-runes" aria-hidden="true">${Array.from({ length: size }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>
    <button class="caul-go" data-release="${esc(g.commercial)}" ${ready ? '' : 'disabled title="Needs ' + size + '"'}>Abracadabra</button>
    <div class="caul-chips">${g.items.map((i) => `<span>${esc(i.business)}<button data-unbatch="${esc(i.id)}" title="Take out of the queue" aria-label="Remove ${esc(i.business)}">×</button></span>`).join('')}</div></div>`; }).join('') : `<p class="caul-empty">The cauldron is empty. Cast Spell on a business to add it.</p>`}${claudeLegend(tokens)}</div>`;
// Logos (the user, 2026-12-08): Redo logo keeps going on the factory PC after the panel is closed, so every drawing shows here with its state.
// Done ones wait until you use or dismiss them.
const logoCard = (list) => `<div class="card" id="logo-card">${list.length ? list.map((x) => `<div class="proc"><div class="row" style="flex-wrap:wrap;align-items:center;gap:6px 12px">
    <button class="link" data-open="${esc(x.id)}" style="font-weight:600">${esc(x.business)}</button>
    <span class="small soft">${esc([x.city, x.state].filter(Boolean).join(', '))}</span>
    <span class="small" style="margin-left:auto">${x.status === 'failed' ? esc(x.error || 'Failed') : x.status === 'done' ? 'Ready' : ''}</span></div>
    ${x.status === 'wanted' || x.status === 'working' ? `<div class="lview" data-lwait="${esc(x.id)}" data-since="${Number(x.startedAt || x.at || Date.now())}"></div>` : ''}
    ${x.status === 'done' && x.spec ? `<div class="lsvg" data-lthumb="${esc(x.id)}" style="max-width:260px;margin-top:8px"></div>` : ''}
    <div class="row" style="flex-wrap:wrap;gap:6px;margin-top:8px">${x.status === 'done' ? `<button class="btn" data-open="${esc(x.id)}">Open client details</button>` : ''}${x.status === 'failed' ? `<button class="btn" data-lretry="${esc(x.id)}">Try again</button>` : ''}${x.status !== 'wanted' && x.status !== 'working' ? `<button class="btn ghost" data-ldismiss="${esc(x.id)}">Dismiss</button>` : ''}</div></div>`).join('') : '<p class="empty">No logos being drawn. Open a business, press Redo logo, and it shows up here; you can close the panel and move on.</p>'}</div>`;
async function pagesSection(el) {
  const [{ items: all }, batch, { items: logos }, , scripts] = await Promise.all([api('listProcessed'), api('listBatch'), api('listLogoDraws'), factorySteps(), api('claudeScripts').catch(() => ({}))]), items = all.filter((x) => !x.progress.live && !x.progress.failed && !x.progress.dismissed && x.stage !== 'gone');
  // what is being made, what is next and what waits for you to press Abracadabra are one queue (the user, 2026-12-21); anything stopped is in Alerts
  const now = items.filter((x) => ['running', 'fixing'].includes((x.progress.run || {}).state) || (x.progress.started && !(x.progress.run || {}).state)), line = items.filter((x) => !now.includes(x)), spell = batch.groups.reduce((n, g) => n + g.items.length, 0);
  const says = [now.length === 1 ? `working on ${esc(now[0].business || now[0].name || now[0].id)}` : now.length ? now.length + ' working' : '', line.length ? line.length + ' in line' : '', spell ? spell + ' waiting for you' : ''].filter(Boolean).join(' · ') || 'empty';
  el.innerHTML = `${fold('queue', 'Queue', says, `<h3 class="q-h">Working on now</h3>${procCard(now, 'Nothing right now.')}${line.length ? `<h3 class="q-h">Next in line</h3>${procCard(line, '')}` : ''}${batchCard(batch)}`)}${fold('scripts', 'Claude scripts', ['wanted', 'running', 'waiting'].includes((scripts.run || {}).state) ? `writing ${(scripts.run || {}).done || 0} of ${scripts.run.amount}` : '', scriptsCard(scripts, esc))}${fold('logos', 'Logos', logos.length || '', logoCard(logos))}`;
  wireScripts(el, { api, act, esc, toast: (m) => toast(m, true), loadList: () => loadPool('claude-scripts'), openText: (html) => {
    const body = $('#drawer-body'); body.innerHTML = html; $('[data-close]', body).onclick = () => drawer.close(); if (!drawer.open) drawer.showModal(); } });
  // Render immediately, even while the logo drawing library is offline.
  const waits = $$('[data-lwait]', el);
  if (waits.length) {
    for (const w of waits) w.innerHTML = logoLoader('Waiting for the factory PC', true);
    const paint = (list) => {
      for (const w of waits) {
        if (!w.isConnected) continue;
        const d = list.find((y) => y.id === w.dataset.lwait); if (!d) continue;
        const quiet = Date.now() - Math.max(d.beat || 0, d.at || 0) > 90000, st = $('.lstage', w);
        if (st) st.textContent = quiet ? (d.status === 'wanted' ? 'The factory PC has not picked this up yet. Is it on?' : 'The factory PC has gone quiet, it should restart the drawing') : d.status === 'wanted' ? (d.stage || 'Waiting for the factory PC') : (d.stage || 'Claude is working');
      }
    };
    paint(logos);
    const tick = setInterval(() => {
      if (!waits[0].isConnected) return clearInterval(tick);
      for (const w of waits) { const b = $('.lclock b', w); if (b) { const sec = Math.max(0, Math.floor((Date.now() - Number(w.dataset.since)) / 1000)); b.textContent = Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); } }
    }, 1000);
    // quicker look than the page's 20 s refresh, only the stage text changes
    const look = setInterval(async () => {
      if (!waits[0].isConnected) return clearInterval(look);
      try { paint((await api('listLogoDraws')).items); } catch {}
    }, 4000);
  }
  if (logos.some((x) => x.status === 'done' && x.spec)) logoKit().then((P) => logos.forEach((x) => { const t = $(`[data-lthumb="${x.id}"]`, el); if (t && x.spec) t.innerHTML = specSvg(P, x.spec); }));
  on(el, '[data-luse]', (b) => act(b, async () => { const x = logos.find((y) => y.id === b.dataset.luse), P = await logoKit(); const { b64 } = await toPng(await svgToPng(P, specSvg(P, x.spec))); await api('pasteLogo', { id: x.id, png: b64, made: true }); await api('dismissLogo', { id: x.id }); }, 'Saved as their logo. The next ad uses it.').then((r) => r && draw(false)));
  on(el, '[data-lretry]', (b) => act(b, () => api('drawLogo', { id: b.dataset.lretry }), 'Drawing it again.').then((r) => r && draw(false)));
  on(el, '[data-ldismiss]', (b) => act(b, () => api('dismissLogo', { id: b.dataset.ldismiss }), 'Dismissed.').then((r) => r && draw(false)));
  on(el, '[data-release]', (b) => b.disabled || !confirm('Abracadabra: every business in this queue gets its script, voice, all its videos and a live page, one step at a time. This spends paid Gemini, mostly on the voices. Go?') ? null : act(b, async () => { const r = await api('releaseBatch', { commercial: b.dataset.release }); toast(r.message); return r; }, '').then((r) => r && draw(false)));
  on(el, '#script-writer', (i) => act(i, () => api('saveSettings', { patch: { scriptWriter: i.value } }), 'Scripts will be written by ' + i.value + '.').then((r) => r && draw(false)), 'change');
  on(el, '[data-unbatch]', (b) => act(b, () => api('removeBatch', { id: b.dataset.unbatch }), 'Taken out of the queue.').then((r) => r && draw(false)));
  wireRuns(el);
  return { ids: items.map((x) => x.id), busy: items.some((x) => !x.progress.failed) || logos.some((x) => x.status === 'wanted' || x.status === 'working') };
}
async function completedSection(el) {
  const [{ pages }, { items: all }] = await Promise.all([api('listPages'), api('listProcessed')]), items = all.filter((x) => x.progress.live);
  el.innerHTML = `${fold('done', 'Completed', items.length || '', procCard(items, 'No run has reached a live client page yet.'))}
    ${fold('pages', 'All client pages', pages.length || '', `<div class="card">${pages.length ? `<div class="scroll"><table><thead><tr><th>Page</th><th>Videos</th><th>Sold</th><th>Visits</th><th>Offer began</th><th></th></tr></thead><tbody>
    ${pages.map((p) => `<tr><td><b>${esc(p.business)}</b><br><a class="small soft" href="${pageUrl(p.slug)}" target="_blank" rel="noopener">/${esc(p.slug)}</a> ${p.off ? tag('off') : ''}</td>
      <td>${p.videos}</td><td>${p.sold || ''}</td><td>${p.views || ''}${p.lastViewedAt ? `<br><span class="small soft">${when(p.lastViewedAt)}</span>` : ''}</td><td>${esc(p.offerStart || 'not yet')}</td>
      <td><button class="btn ghost" data-page="${esc(p.slug)}">Manage</button></td></tr>`).join('')}</tbody></table></div>` : '<p class="empty">No client pages yet. The factory makes one with each commercial.</p>'}</div>`)}`;
  wireRuns(el);
  on(el, '[data-page]', (b) => openPage(b.dataset.page));
  return { ids: items.map((x) => x.id) };
}
async function openPage(slug) {
  const body = $('#drawer-body');
  body.innerHTML = panelLoader('client page');
  if (!drawer.open) drawer.showModal();
  let d;
  try { d = await api('getPage', { slug }); }
  catch (e) { body.innerHTML = `<p>${esc(errText(e))}</p>`; return; }
  const o = d.page;
  let videos = (o.videos || []).map((v) => ({ ...v }));
  body.innerHTML = `<div class="dhead"><div><h1>${esc(o.business)}</h1><a class="small soft" href="${pageUrl(slug)}" target="_blank" rel="noopener">/${esc(slug)}</a></div><button class="btn ghost" data-close>Close</button></div>
    <div class="card"><div class="grid">
      <label>Business name<input id="p-biz" value="${esc(o.business)}"></label>
      <label>Offer began (empty = not started)<input id="p-start" type="date" value="${esc(o.offerStart || '')}"></label>
      <label>Offer length in days<input id="p-days" type="number" min="1" max="60" value="${o.offerDays || 14}"></label></div>
      <label class="check" style="margin-top:10px"><input id="p-off" type="checkbox"${o.off ? ' checked' : ''}> Switch this page off (visitors see “not found”)</label></div>
    <div class="card"><h2>Videos</h2><div id="p-videos"></div></div>
    <button class="btn red" id="p-save">Save page</button>`;
  const list = () => {
    $('#p-videos', body).innerHTML = videos.length ? videos.map((v, i) => `<div class="row" style="margin-bottom:10px">
      <input class="grow" style="flex:1 1 220px;width:auto" data-title="${i}" value="${esc(v.title)}" aria-label="Title">
      ${tag(v.shape === 'tall' ? 'vertical' : 'widescreen')}${(o.paid || {})[v.id] ? tag('sold') : ''}
      <button class="link" data-up="${i}"${i ? '' : ' disabled'}>Up</button>
      ${v.projectId ? `<a class="small" href="${EDITOR}${encodeURIComponent(v.projectId)}" target="_blank" rel="noopener">Edit</a><button class="link" data-render="${esc(v.projectId)}">Render MP4</button>` : ''}
      ${(o.paid || {})[v.id] ? '' : `<button class="link" data-del="${i}">Remove</button>`}</div>`).join('') : '<p class="soft">No videos on this page.</p>';
    on(body, '[data-title]', (x) => { videos[x.dataset.title].title = x.value; }, 'input');
    on(body, '[data-up]', (x) => { const i = Number(x.dataset.up); [videos[i - 1], videos[i]] = [videos[i], videos[i - 1]]; list(); });
    on(body, '[data-del]', (x) => { videos.splice(Number(x.dataset.del), 1); list(); toast('Removed here. Press Save page to keep it.'); });
    on(body, '[data-render]', (x) => confirm('Render this video to an MP4 on the factory PC? It is free and takes a while.') && act(x, () => api('queueJob', { type: 'render', projectId: x.dataset.render }), 'Queued. See Factory.'));
  };
  list();
  $('[data-close]', body).onclick = () => drawer.close();
  $('#p-save', body).onclick = (e) => act(e.target, () => api('savePage', { slug, patch: { business: $('#p-biz', body).value, offerStart: $('#p-start', body).value, offerDays: $('#p-days', body).value, off: $('#p-off', body).checked, videos: videos.map((v) => ({ id: v.id, title: v.title })) } }), 'Saved.');
}

// ---------------------------------------------------------------- orders
// What each bought video is doing (order.renders, written by ProfilePilot functions/pw-render.js and the cloud job).
const RENDER_SAYS = {
  starting: () => ['running', 'Starting'],
  rendering: (r) => ['running', `Rendering in the cloud${r.startedAt ? ', ' + Math.max(1, Math.round((Date.now() - r.startedAt) / 60000)) + ' min so far' : ''}${(r.tries || 1) > 1 ? ' (second try)' : ''}`],
  done: (r) => ['done', `File ready${r.seconds ? ` · took ${Math.floor(r.seconds / 60)}m ${r.seconds % 60}s` : ''}`],
  waiting: (r) => ['queued', `Waiting, starts by itself: ${r.reason || ''}`],
  retry: () => ['queued', 'Trying again'],
  failed: (r) => ['failed', `Failed: ${r.error || 'unknown reason'}`],
  'needs-admin': (r) => ['failed', `Needs you: ${r.reason || ''}`],
};
const renderSays = (o, v) => {
  const r = (o.renders || {})[v.id];
  if (r) return (RENDER_SAYS[r.status] || (() => ['', r.status]))(r);
  if (o.status === 'to-render') return ['queued', o.fix && o.fix.status !== 'done' ? 'Waiting for the corrected commercial' : 'Starts in a moment'];
  return ['', (o.files || {})[v.id] ? 'Link saved' : ''];
};
const ORDER_SAYS = { 'to-render': 'making the videos', delivering: 'sending', held: 'ready, not sent', delivered: 'delivered' };
const ORDER_KIND = { 'to-render': 'running', delivering: 'running', held: 'to-render', delivered: 'delivered' };
views.orders = async (el) => {
  const { orders } = await api('listOrders');
  const rank = (v) => (v.shape === 'logo' ? 2 : v.shape === 'tall' ? 1 : 0);
  const stuck = (o) => o.status === 'to-render' && (o.videos || []).some((v) => ['failed', 'needs-admin', 'waiting'].includes(((o.renders || {})[v.id] || {}).status));
  const page = (o) => (o.dlKey && o.token ? `https://pocketwatch.studio/${encodeURIComponent(o.token)}/downloads#k=${encodeURIComponent(o.dlKey)}` : '');
  const card = (o) => {
    const vids = [...(o.videos || [])].sort((a, b) => rank(a) - rank(b)), ready = vids.filter((v) => (o.files || {})[v.id]).length;
    return `<div class="card" data-order="${esc(o.id)}">
    <div class="row"><div class="grow"><b>${esc(o.business)}</b> <span class="tag ${ORDER_KIND[o.status] || ''}">${esc(ORDER_SAYS[o.status] || o.status)}</span><br><span class="small soft">${money(o.amount)} · ${when(o.createdAt)} · ${esc(o.email || 'no email')} · ${ready} of ${vids.length} files ready</span></div>
      ${page(o) ? `<a class="btn ghost" href="${esc(page(o))}" target="_blank" rel="noopener">Download page</a>` : ''}${stuck(o) ? '<button class="btn red" data-retry="1">Try again</button>' : ''}</div>
    ${o.heldWhy && o.status === 'held' ? `<p class="small" style="margin:8px 0 0"><b>Not sent yet:</b> ${esc(o.heldWhy)}</p>` : ''}
    ${o.fix ? `<p class="small" style="margin:8px 0 0"><b>Buyer corrected:</b> ${esc([o.fix.website, o.fix.phone, o.fix.logo && 'a new logo'].filter(Boolean).join(', '))} · ${o.fix.status === 'done' ? 'commercial remade' : o.fix.status === 'waiting' ? 'being remade on the PC' : `remake it by hand${o.fix.error ? ': ' + esc(o.fix.error) : ''}`}</p>` : ''}
    ${vids.map((v) => {
      const [kind, says] = renderSays(o, v), r = (o.renders || {})[v.id];
      return `<div class="row end" style="margin-top:10px">
      <label class="grow">${esc(v.title)} (${v.shape === 'logo' ? 'logo' : v.shape === 'tall' ? 'vertical' : 'widescreen'})${says ? ` <span class="tag ${kind}" style="white-space:normal;justify-self:start" data-state="${esc(v.id)}">${esc(says)}</span>` : ''}<input data-file="${esc(v.id)}" value="${esc((o.files || {})[v.id] || '')}" placeholder="Filled in when the file is ready"></label>
      ${r && r.status === 'needs-admin' ? `<button class="btn ghost" data-render="${esc(v.id)}">Render on the PC</button>` : ''}</div>`;
    }).join('')}
    <div class="row" style="margin-top:12px"><button class="btn ghost" data-save>Save links</button><button class="btn red" data-deliver>${o.status === 'delivered' ? 'Email the links again' : 'Email the buyer'}</button></div></div>`;
  };
  el.innerHTML = `<h1>Orders</h1><p class="soft">After a purchase, every video is made into a finished file in the cloud: widescreen and vertical. One that fails is tried again by itself.</p>${orders.length ? orders.map(card).join('') : '<div class="card"><p class="empty">No orders yet.</p></div>'}`;
  for (const box of $$('[data-order]', el)) {
    const o = orders.find((x) => x.id === box.dataset.order);
    const files = () => Object.fromEntries($$('[data-file]', box).map((i) => [i.dataset.file, i.value.trim()]));
    $('[data-save]', box).onclick = (e) => act(e.target, () => api('saveOrder', { id: o.id, files: files() }), 'Saved.');
    $('[data-deliver]', box).onclick = (e) => confirm(`Email the download links to ${o.email}?`) && act(e.target, async () => { await api('saveOrder', { id: o.id, files: files() }); return api('deliverOrder', { id: o.id }); }, 'Sent.').then((r) => r && draw(false));
    on(box, '[data-retry]', (b) => act(b, () => api('retryRender', { id: o.id }), 'Trying again.').then((r) => r && draw(false)));
    // only a video with no timeline ad (from before those existed): the video editor on the PC renders it
    on(box, '[data-render]', (b) => act(b, async () => {
      const v = (await api('getPage', { slug: o.token })).page.videos.find((x) => x.id === b.dataset.render);
      if (!v || !v.projectId) throw new Error('That video is no longer on their page, so render it from the video editor.');
      return api('queueJob', { type: 'render', projectId: v.projectId, orderId: o.id, videoId: v.id });
    }, 'Queued. The link appears here when it is done.'));
  }
  // while something is being made, look again every 20 seconds (not while someone is typing a link)
  const first = $('h1', el);
  const again = () => {
    if (!first.isConnected) return;
    const typing = document.activeElement && el.contains(document.activeElement) && document.activeElement.matches('input');
    if (document.hidden || typing) setTimeout(again, 20000); else draw(false);
  };
  if (orders.some((o) => ['to-render', 'delivering'].includes(o.status))) setTimeout(again, 20000);
};

// ---------------------------------------------------------------- messages
views.inbox = async (el) => {
  const { inquiries } = await api('listInquiries');
  el.innerHTML = `<h1>Messages</h1><p class="soft">From the contact form on pocketwatch.studio. Each one is also emailed to you.</p>
    ${inquiries.length ? inquiries.map((m) => `<div class="card"><div class="row"><div class="grow"><b>${esc(m.name)}</b>${m.business ? `, ${esc(m.business)}` : ''}<br>
      <span class="small soft"><a href="mailto:${esc(m.email)}">${esc(m.email)}</a>${m.phone ? ` · ${esc(m.phone)}` : ''} · ${when(m.createdAt)}</span></div>
      <button class="btn ghost" data-done="${esc(m.id)}" data-now="${m.done ? 1 : ''}">${m.done ? 'Answered (undo)' : 'Mark answered'}</button></div>
      <p style="white-space:pre-wrap">${esc(m.message)}</p></div>`).join('') : '<div class="card"><p class="empty">No messages yet.</p></div>'}`;
  on(el, '[data-done]', (b) => act(b, () => api('saveInquiry', { id: b.dataset.done, done: !b.dataset.now })).then(() => draw(false)));
};

// ---------------------------------------------------------------- email, contacts, pitches
// Pocket Watch email (the user's request, 2026-12-20): Communication > Email, Contacts and Pitches, and the Pocket Watch
// email card in Settings, all through the admin-only pwMail function (ProfilePilot functions/pw-mail.js). Email is the
// Workspace Gmail mailbox itself, read live through Google's Gmail API: search, folders, labels, stars, archive, trash,
// attachments, reply, reply all and forward. "Only Pocket Watch mail" (on by default) hides the mailbox's other mail.
const mailFn = httpsCallable(getFunctions(app), 'pwMail', { timeout: 120000 });
const mail = async (action, data = {}) => (await mailFn({ action, ...data })).data;
const MAIL_FOLDERS = [['INBOX', 'Inbox'], ['STARRED', 'Starred'], ['SENT', 'Sent'], ['ALL', 'All mail'], ['SPAM', 'Spam'], ['TRASH', 'Trash']];
const mailView = { folder: 'INBOX', q: '', everything: false, tokens: [''], page: 0 };
let mailLabels = null, mailCfg = null;
const who = (name, addr) => (name ? `${esc(name)} <span class="small soft">${esc(addr)}</span>` : esc(addr));
const firstName = (n) => String(n || '').trim().split(/\s+/)[0] || '';
const fillIn = (t, c) => String(t || '').replace(/\{(name|first_name|business)\}/g, (_, k) => (c ? (k === 'first_name' ? firstName(c.name) : c[k] || '') : '') || (k === 'business' ? 'your business' : 'there'));
const shortWhen = (ms) => { if (!ms) return ''; const d = new Date(ms); return d.toDateString() === new Date().toDateString() ? d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); };
const STAR = (on) => `<span aria-hidden="true" style="color:${on ? '#e0a100' : 'var(--line)'};font-size:18px">★</span>`;
const mailSetupCard = (e) => `<div class="card"><h2>Gmail isn't connected yet</h2><p>${esc(errText(e))}</p><p class="small soft">The steps, with every value to paste, are in <a href="#settings">Settings</a> under Pocket Watch email.</p></div>`;

views.email = async (el) => {
  const v = mailView;
  if (!mailCfg) mailCfg = await mail('getMailSettings').catch(() => null);
  let page;
  try {
    [page] = await Promise.all([
      mail('listThreads', { folder: v.folder, q: v.q, everything: v.everything, pageToken: v.tokens[v.page] }),
      mailLabels ? null : mail('listLabels').then((r) => { mailLabels = r.labels; }).catch(() => { mailLabels = []; })
    ]);
  } catch (e) { el.innerHTML = `<h1>Email</h1>${mailSetupCard(e)}`; return; }
  if (page.nextPageToken) v.tokens[v.page + 1] = page.nextPageToken;
  const s = mailCfg && mailCfg.settings;
  const warn = s && !s.sendingEnabled ? '<p class="warn">Sending to other people is off. Send a test from <a href="#settings">Settings</a>, then switch it on there.</p>' : '';
  el.innerHTML = `<h1>Email</h1><p class="soft">Your Gmail, live${s && s.fromAddress ? `, sending as ${esc(s.fromAddress)}` : ''}.</p>${warn}
    <div class="row" style="margin-bottom:10px"><button class="btn red" data-new>New email</button>
      <form data-search class="row grow" style="flex-wrap:wrap"><input name="q" class="grow" value="${esc(v.q)}" placeholder="Search mail, like the Gmail search box"><button class="btn ghost">Search</button>${v.q ? '<button class="btn ghost" type="button" data-clear>Clear</button>' : ''}</form></div>
    <div class="row" style="margin-bottom:10px"><div class="chips" style="margin:0">${MAIL_FOLDERS.map(([id, name]) => `<button class="chip${v.folder === id ? ' on' : ''}" data-folder="${id}">${name}</button>`).join('')}</div>
      ${(mailLabels || []).length ? `<select data-label style="width:auto"><option value="">Labels…</option>${mailLabels.map((l) => `<option value="${esc(l.id)}"${v.folder === l.id ? ' selected' : ''}>${esc(l.name)}</option>`).join('')}</select>` : ''}
      <label class="check"><input type="checkbox" data-scope${v.everything ? '' : ' checked'}> Only Pocket Watch mail</label>
      <span class="grow"></span><button class="btn ghost" data-refresh>Refresh</button></div>
    <div class="card">${page.threads.length ? `<div class="scroll"><table><tbody>${page.threads.map((t) => `<tr class="click" data-thread="${esc(t.id)}">
      <td style="width:28px"><button class="link" data-star="${esc(t.id)}" data-on="${t.starred ? 1 : ''}" title="${t.starred ? 'Unstar' : 'Star'}">${STAR(t.starred)}</button></td>
      <td style="width:26%">${t.unread ? '<b>' : ''}${esc(t.people.join(', '))}${t.unread ? '</b>' : ''}${t.count > 1 ? ` <span class="small soft">${t.count}</span>` : ''}</td>
      <td>${t.unread ? `<b>${esc(t.subject)}</b>` : esc(t.subject)} <span class="small soft">${esc(t.snippet)}</span></td>
      <td class="small" style="white-space:nowrap;text-align:right">${shortWhen(t.date)}</td></tr>`).join('')}</tbody></table></div>`
      : `<p class="empty">${v.q ? 'Nothing matches that search.' : v.everything ? 'Nothing here.' : 'No Pocket Watch mail here. Untick Only Pocket Watch mail to see the whole mailbox.'}</p>`}
      <div class="row"><span class="grow"></span><button class="btn ghost" data-newer${v.page ? '' : ' disabled'}>Newer</button><button class="btn ghost" data-older${page.nextPageToken ? '' : ' disabled'}>Older</button></div></div>`;
  const go = (patch) => { Object.assign(v, patch, { tokens: [''], page: 0 }); draw(false); };
  on(el, '[data-new]', () => compose({}));
  on(el, '[data-folder]', (b) => go({ folder: b.dataset.folder }));
  const lab = $('[data-label]', el); if (lab) lab.onchange = () => lab.value && go({ folder: lab.value });
  $('[data-scope]', el).onchange = (e) => go({ everything: !e.target.checked });
  $('[data-search]', el).onsubmit = (e) => { e.preventDefault(); go({ q: e.target.elements.q.value.trim() }); };
  on(el, '[data-clear]', () => go({ q: '' }));
  on(el, '[data-refresh]', () => draw(false));
  on(el, '[data-newer]', () => { v.page = Math.max(0, v.page - 1); draw(false); });
  on(el, '[data-older]', () => { v.page += 1; draw(false); });
  on(el, '[data-star]', (b, e) => { e.stopPropagation(); act(b, () => mail('modifyThread', { id: b.dataset.star, [b.dataset.on ? 'remove' : 'add']: ['STARRED'] })).then((r) => r && draw(false)); });
  on(el, '[data-thread]', (tr, e) => { if (!e.target.closest('[data-star]')) openThread(tr.dataset.thread); });
};

// one conversation in the side panel
async function openThread(threadId) {
  const body = $('#drawer-body');
  body.innerHTML = panelLoader('conversation');
  if (!drawer.open) drawer.showModal();
  let th;
  try { th = await mail('getThread', { id: threadId }); }
  catch (e) { body.innerHTML = `<p>${esc(errText(e))}</p><button class="btn ghost" data-close>Close</button>`; on(body, '[data-close]', () => drawer.close()); return; }
  const msgs = th.messages, last = msgs[msgs.length - 1], lastIn = [...msgs].reverse().find((m) => !m.sent) || last;
  const labels = [...new Set(msgs.flatMap((m) => m.labels))];
  const inInbox = labels.includes('INBOX'), starred = labels.includes('STARRED'), inTrash = labels.includes('TRASH');
  const userLabels = (mailLabels || []).filter((l) => labels.includes(l.id));
  body.innerHTML = `<div class="row" style="margin-bottom:12px"><button class="btn ghost" data-close>Close</button><span class="grow"></span>
      <button class="btn ghost" data-mod="${inInbox ? 'archive' : 'inbox'}">${inInbox ? 'Archive' : 'Move to Inbox'}</button>
      <button class="btn ghost" data-mod="unread">Mark unread</button><button class="btn ghost" data-mod="star">${starred ? 'Unstar' : 'Star'}</button>
      <button class="btn ghost" data-trash>${inTrash ? 'Take out of Trash' : 'Trash'}</button>
      ${(mailLabels || []).length ? `<select data-addlabel style="width:auto"><option value="">Add label…</option>${mailLabels.filter((l) => !labels.includes(l.id)).map((l) => `<option value="${esc(l.id)}">${esc(l.name)}</option>`).join('')}</select>` : ''}</div>
    <h2 style="margin-top:0">${esc(msgs[0].subject || '(no subject)')}</h2>
    ${userLabels.length ? `<p>${userLabels.map((l) => `<span class="tag">${esc(l.name)} <button class="link" data-unlabel="${esc(l.id)}" title="Remove label">×</button></span>`).join(' ')}</p>` : ''}
    ${th.contact ? `<p class="small soft">${th.contact.kind === 'prospect' ? 'A business in the factory' : 'In your contacts'}: ${esc(th.contact.name)}</p>` : ''}
    ${msgs.map((m, i) => `<div class="card">
      <div class="row"><div class="grow"><b>${esc(m.from.name || m.from.address)}</b> <span class="small soft">${esc(m.from.address)}</span><br>
        <span class="small soft">to ${esc(m.to)}${m.cc ? `, cc ${esc(m.cc)}` : ''} · ${when(m.date)}</span></div>
        ${m.html ? `<button class="btn ghost" data-plain="${i}">Plain text</button>` : ''}</div>
      ${m.unsubscribe ? '<p class="warn">They asked to unsubscribe, so this admin won\'t email them again.</p>' : ''}
      <div data-body="${i}" style="margin-top:10px"></div>
      ${m.attachments.length ? `<div class="row" style="margin-top:10px">${m.attachments.map((a, k) => `<button class="btn ghost" data-att="${i}:${k}">📎 ${esc(a.name)} <span class="small soft">${Math.max(1, Math.round(a.size / 1024))} KB</span></button>`).join('')}</div>` : ''}</div>`).join('')}
    <div class="row"><button class="btn red" data-reply>Reply</button><button class="btn ghost" data-replyall>Reply all</button><button class="btn ghost" data-fwd>Forward</button>
      <span class="grow"></span>${!th.contact && !lastIn.sent ? '<button class="btn ghost" data-addc>Add to contacts</button>' : ''}</div>`;
  // HTML mail shows in a locked-down frame: no scripts, no access to this page; links open in a new tab
  const showBody = (i, plain) => {
    const m = msgs[i], box = $(`[data-body="${i}"]`, body);
    if (!m.html || plain) { box.innerHTML = `<p style="white-space:pre-wrap;margin:0">${esc(m.text)}</p>`; return; }
    const f = document.createElement('iframe');
    f.setAttribute('sandbox', 'allow-popups allow-popups-to-escape-sandbox');
    f.setAttribute('referrerpolicy', 'no-referrer');
    f.style.cssText = 'width:100%;height:420px;border:1px solid var(--line);border-radius:8px;background:#fff;resize:vertical';
    f.srcdoc = `<base target="_blank"><meta name="referrer" content="no-referrer"><style>body{font:15px/1.45 system-ui,Arial,sans-serif;margin:12px;color:#19191c}img{max-width:100%;height:auto}</style>${m.html}`;
    box.replaceChildren(f);
  };
  msgs.forEach((_, i) => showBody(i, false));
  on(body, '[data-plain]', (b) => { const p = !b.dataset.on; b.dataset.on = p ? '1' : ''; b.textContent = p ? 'Formatted' : 'Plain text'; showBody(+b.dataset.plain, p); });
  on(body, '[data-close]', () => drawer.close());
  const mod = (b, add, remove, msg) => act(b, () => mail('modifyThread', { id: th.id, add, remove }), msg).then((r) => r && openThread(th.id));
  on(body, '[data-mod]', (b) => {
    const k = b.dataset.mod;
    if (k === 'archive') return act(b, () => mail('modifyThread', { id: th.id, remove: ['INBOX'] }), 'Archived.').then((r) => r && drawer.close());
    if (k === 'inbox') return mod(b, ['INBOX'], [], 'Moved to Inbox.');
    if (k === 'unread') return act(b, () => mail('modifyThread', { id: th.id, add: ['UNREAD'] }), 'Marked unread.').then((r) => r && drawer.close());
    return mod(b, starred ? [] : ['STARRED'], starred ? ['STARRED'] : []);
  });
  on(body, '[data-trash]', (b) => act(b, () => mail('trashThread', { id: th.id, undo: inTrash }), inTrash ? 'Taken out of Trash.' : 'Moved to Trash.').then((r) => r && drawer.close()));
  const al = $('[data-addlabel]', body); if (al) al.onchange = () => al.value && mod(al, [al.value], [], 'Label added.');
  on(body, '[data-unlabel]', (b) => mod(b, [], [b.dataset.unlabel], 'Label removed.'));
  on(body, '[data-att]', (b) => {
    const [i, k] = b.dataset.att.split(':').map(Number), m = msgs[i], a = m.attachments[k];
    act(b, () => mail('getAttachment', { messageId: m.id, attachmentId: a.attachmentId, name: a.name })).then((r) => {
      if (!r) return;
      const bytes = Uint8Array.from(atob(r.data), (c) => c.charCodeAt(0));
      const url = URL.createObjectURL(new Blob([bytes], { type: a.type || 'application/octet-stream' }));
      const link = Object.assign(document.createElement('a'), { href: url, download: a.name }); document.body.append(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    });
  });
  const mine = new Set([mailCfg && mailCfg.settings && mailCfg.settings.fromAddress, mailCfg && mailCfg.mailbox].filter(Boolean));
  const addrs = (s) => String(s || '').split(',').map((x) => (x.match(/<([^>]+)>/) || [, x])[1].trim().toLowerCase()).filter((x) => x && !mine.has(x));
  const quote = (m) => `\n\n${when(m.date)}, ${m.from.name || m.from.address} wrote:\n${m.text.split('\n').slice(0, 60).map((l) => '> ' + l).join('\n')}`;
  const re = (s) => (/^re:/i.test(s) ? s : `Re: ${s}`);
  const replyBase = { subject: re(last.subject || ''), body: quote(lastIn), threadId: th.id, inReplyTo: lastIn.messageId, references: [lastIn.references, lastIn.messageId].filter(Boolean).join(' ') };
  const replyTo = lastIn.sent ? addrs(lastIn.to)[0] : (addrs(lastIn.replyTo)[0] || lastIn.from.address);
  on(body, '[data-reply]', () => compose({ ...replyBase, to: replyTo }));
  on(body, '[data-replyall]', () => {
    const everyone = [...new Set([replyTo, ...addrs(lastIn.to), ...addrs(lastIn.cc)])].filter(Boolean);
    compose({ ...replyBase, to: everyone[0] || '', cc: everyone.slice(1).join(', ') });
  });
  on(body, '[data-fwd]', () => compose({ subject: /^fwd?:/i.test(last.subject) ? last.subject : `Fwd: ${last.subject || ''}`,
    body: `\n\n---------- Forwarded message ----------\nFrom: ${lastIn.from.name ? `${lastIn.from.name} <${lastIn.from.address}>` : lastIn.from.address}\nDate: ${when(lastIn.date)}\nSubject: ${lastIn.subject}\nTo: ${lastIn.to}\n\n${lastIn.text}`,
    note: lastIn.attachments.length ? 'Attachments in the original aren\'t forwarded. Add them again below if you need them.' : '' }));
  on(body, '[data-addc]', () => editContact(null, { name: lastIn.from.name, email: lastIn.from.address }));
}

async function compose({ to = '', cc = '', subject = '', body = '', threadId = '', inReplyTo = '', references = '', pitchId = '', note = '' }) {
  const box = $('#drawer-body');
  box.innerHTML = panelLoader('email editor');
  if (!drawer.open) drawer.showModal();
  const [{ contacts }, { pitches }] = await Promise.all([mail('listContacts').catch(() => ({ contacts: [] })), mail('listPitches').catch(() => ({ pitches: [] }))]);
  const byEmail = (a) => contacts.find((c) => c.email === String(a).trim().toLowerCase());
  box.innerHTML = `<div class="row" style="margin-bottom:12px"><button class="btn ghost" data-close>${threadId ? 'Back' : 'Close'}</button><span class="grow"></span></div>
    <h2 style="margin-top:0">${threadId ? 'Reply' : 'New email'}</h2>${note ? `<p class="small soft">${esc(note)}</p>` : ''}
    <form id="compose" class="grid" style="grid-template-columns:1fr">
      <label>To<input name="to" list="pw-contacts" value="${esc(to)}" placeholder="name@business.com" autocomplete="off" required></label>
      <datalist id="pw-contacts">${contacts.map((c) => `<option value="${esc(c.email)}">${esc([c.name, c.business].filter(Boolean).join(', '))}</option>`).join('')}</datalist>
      <label>Cc (optional)<input name="cc" value="${esc(cc)}"></label>
      ${pitches.length && !threadId ? `<label>Start from a pitch<select name="pitch"><option value="">None</option>${pitches.map((p) => `<option value="${esc(p.id)}"${p.id === pitchId ? ' selected' : ''}>${esc(p.name)}</option>`).join('')}</select></label>` : ''}
      <label>Subject<input name="subject" value="${esc(subject)}" required></label>
      <label>Message<textarea name="body" rows="12" required>${esc(body)}</textarea></label>
      <label>Attach files (7 MB in all at most)<input name="files" type="file" multiple></label>
      <label class="check"><input type="checkbox" name="isPitch"> This is a sales pitch (adds your mailing address and an unsubscribe line)</label>
      <p class="small soft" style="margin:0">Your signature from Settings goes at the end.</p>
      <div class="row"><button class="btn red">Send</button></div>
    </form>`;
  const f = $('#compose', box), x = f.elements;
  const usePitch = () => {
    const p = pitches.find((q) => q.id === x.pitch.value);
    if (!p) return;
    const c = byEmail(x.to.value);
    x.subject.value = fillIn(p.subject, c); x.body.value = fillIn(p.body, c); x.isPitch.checked = true;
  };
  if (x.pitch) { x.pitch.onchange = usePitch; if (pitchId) usePitch(); }
  on(box, '[data-close]', () => (threadId ? openThread(threadId) : drawer.close()));
  const readFile = (file) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok({ name: file.name, type: file.type, data: String(r.result).split(',')[1] || '' }); r.onerror = no; r.readAsDataURL(file); });
  f.onsubmit = (e) => {
    e.preventDefault();
    const btn = $('button.red', f);
    act(btn, async () => {
      const files = [...(x.files.files || [])];
      if (files.reduce((n, file) => n + file.size, 0) > 7 * 1024 * 1024) throw new Error('Attachments can add up to 7 MB at most.');
      const attachments = await Promise.all(files.map(readFile));
      return mail('sendMail', { to: x.to.value, cc: x.cc.value, subject: x.subject.value, body: x.body.value, threadId, inReplyTo, references, pitch: x.isPitch.checked, attachments });
    }, 'Sent.').then((r) => { if (!r) return; if (r.threadId && r.via === 'gmail') openThread(r.threadId); else drawer.close(); });
  };
}

views.contacts = async (el) => {
  const { contacts } = await mail('listContacts');
  el.innerHTML = `<h1>Contacts</h1><p class="soft">People you email from Pocket Watch. Businesses in the factory stay under Outreach.</p>
    <div class="row" style="margin-bottom:12px"><button class="btn red" data-new>New contact</button><input class="grow" data-q placeholder="Search names, businesses, emails" style="max-width:360px"></div>
    <div class="card">${contacts.length ? `<div class="scroll"><table><thead><tr><th>Name</th><th>Business</th><th>Email</th><th>Phone</th></tr></thead><tbody>${contacts.map((c) => `<tr class="click" data-c="${esc(c.id)}" data-text="${esc([c.name, c.business, c.email].join(' ').toLowerCase())}">
      <td><button class="link">${esc(c.name || '(no name)')}</button></td><td>${esc(c.business)}</td><td>${esc(c.email)}</td><td>${esc(c.phone)}</td></tr>`).join('')}</tbody></table></div>`
      : '<p class="empty">No contacts yet.</p>'}</div>`;
  on(el, '[data-new]', () => editContact(null, {}));
  on(el, '[data-c]', (tr) => editContact(tr.dataset.c, contacts.find((c) => c.id === tr.dataset.c)));
  const q = $('[data-q]', el);
  if (q) q.oninput = () => { const t = q.value.trim().toLowerCase(); for (const tr of $$('[data-c]', el)) tr.hidden = t && !tr.dataset.text.includes(t); };
};

function editContact(id, c = {}) {
  const box = $('#drawer-body');
  if (!drawer.open) drawer.showModal();
  box.innerHTML = `<div class="row" style="margin-bottom:12px"><button class="btn ghost" data-close>Close</button><span class="grow"></span>
      ${id ? '<button class="btn ghost" data-del>Delete</button><button class="btn" data-mail>Email them</button>' : ''}</div>
    <h2 style="margin-top:0">${id ? esc(c.name || c.email) : 'New contact'}</h2>
    <form id="contact" class="grid">
      <label>Name<input name="name" value="${esc(c.name)}"></label><label>Business<input name="business" value="${esc(c.business)}"></label>
      <label>Email<input name="email" type="email" value="${esc(c.email)}" required></label><label>Phone<input name="phone" value="${esc(c.phone)}"></label>
      <label style="grid-column:1/-1">Notes<textarea name="notes" rows="5">${esc(c.notes)}</textarea></label>
      <div class="row"><button class="btn red">Save</button></div></form>`;
  on(box, '[data-close]', () => drawer.close());
  on(box, '[data-mail]', () => compose({ to: c.email }));
  on(box, '[data-del]', (b) => confirm(`Delete ${c.name || c.email} from contacts?`) && act(b, () => mail('deleteContact', { id }), 'Deleted.').then((r) => r && drawer.close()));
  $('#contact', box).onsubmit = (e) => {
    e.preventDefault();
    const f = e.target.elements;
    act($('button.red', e.target), () => mail('saveContact', { id, contact: { name: f.name.value, business: f.business.value, email: f.email.value, phone: f.phone.value, notes: f.notes.value } }), 'Saved.').then((r) => r && drawer.close());
  };
}

views.pitches = async (el) => {
  const { pitches } = await mail('listPitches');
  el.innerHTML = `<h1>Pitches</h1><p class="soft">Saved emails to start from. You can use {name}, {first_name} and {business}; they're filled in from the contact you're writing to. The factory's four follow-up notes stay in Settings.</p>
    <div class="row" style="margin-bottom:12px"><button class="btn red" data-new>New pitch</button></div>
    ${pitches.length ? pitches.map((p) => `<div class="card"><div class="row"><div class="grow"><b>${esc(p.name)}</b><br><span class="small soft">${esc(p.subject)}</span></div>
      <button class="btn ghost" data-edit="${esc(p.id)}">Edit</button><button class="btn" data-use="${esc(p.id)}">Use</button></div>
      <p class="small" style="white-space:pre-wrap;margin:10px 0 0">${esc(p.body.length > 400 ? p.body.slice(0, 400) + '…' : p.body)}</p></div>`).join('') : '<div class="card"><p class="empty">No pitches yet.</p></div>'}`;
  on(el, '[data-new]', () => editPitch(null, {}));
  on(el, '[data-edit]', (b) => editPitch(b.dataset.edit, pitches.find((p) => p.id === b.dataset.edit)));
  on(el, '[data-use]', (b) => compose({ pitchId: b.dataset.use }));
};

function editPitch(id, p = {}) {
  const box = $('#drawer-body');
  if (!drawer.open) drawer.showModal();
  box.innerHTML = `<div class="row" style="margin-bottom:12px"><button class="btn ghost" data-close>Close</button><span class="grow"></span>${id ? '<button class="btn ghost" data-del>Delete</button>' : ''}</div>
    <h2 style="margin-top:0">${id ? esc(p.name) : 'New pitch'}</h2>
    <form id="pitch" class="grid" style="grid-template-columns:1fr">
      <label>Name (only you see it)<input name="name" value="${esc(p.name)}" required></label>
      <label>Subject<input name="subject" value="${esc(p.subject)}" required></label>
      <label>Message<textarea name="body" rows="12" required>${esc(p.body)}</textarea></label>
      <p class="small soft" style="margin:0">You can use {name}, {first_name} and {business}. Your signature is added when it's sent.</p>
      <div class="row"><button class="btn red">Save</button></div></form>`;
  on(box, '[data-close]', () => drawer.close());
  on(box, '[data-del]', (b) => confirm(`Delete the pitch "${p.name}"?`) && act(b, () => mail('deletePitch', { id }), 'Deleted.').then((r) => r && drawer.close()));
  $('#pitch', box).onsubmit = (e) => {
    e.preventDefault();
    const f = e.target.elements;
    act($('button.red', e.target), () => mail('savePitch', { id, pitch: { name: f.name.value, subject: f.subject.value, body: f.body.value } }), 'Saved.').then((r) => r && drawer.close());
  };
}

// Settings > Pocket Watch email: its own card and Save, so the rest of Settings works even if pwMail is down
async function mailSettingsCard(el) {
  const card = document.createElement('div');
  card.className = 'card';
  el.append(card);
  let d;
  try { d = mailCfg = await mail('getMailSettings'); }
  catch (e) { card.innerHTML = `<h2>Pocket Watch email</h2><p class="small soft">Not available yet: ${esc(errText(e))}</p>`; return; }
  const s = d.settings, code = (t) => `<code style="user-select:all;word-break:break-all">${esc(t)}</code>`;
  card.innerHTML = `<h2>Pocket Watch email</h2>
    <p class="small soft">Email shows your Workspace mailbox (${esc(d.mailbox)}) live through Google's Gmail API, and sends as the address below. It has to be listed in Gmail under Settings, Accounts, Send mail as.</p>
    <div class="row" style="margin:0 0 12px"><button class="btn ghost" type="button" data-gcheck>Check the Gmail connection</button><span class="small" data-gstatus></span></div>
    <details style="margin:0 0 14px"><summary style="cursor:pointer;font-weight:600">One-time Gmail setup (about 10 minutes)</summary>
      <ol class="small" style="line-height:1.6;padding-left:20px">
        <li>In Google Cloud console, project ${code(d.project)}: APIs &amp; Services, Library. Turn on <b>Gmail API</b>, then <b>IAM Service Account Credentials API</b>.</li>
        <li>IAM &amp; Admin, Service Accounts, Create service account. Name it ${code(d.serviceAccount.split('@')[0])} and skip the role steps. Open it and copy its <b>Unique ID</b> (a long number).</li>
        <li>On that service account's <b>Permissions</b> tab, Grant access: principal ${code('672662248930-compute@developer.gserviceaccount.com')} with the role <b>Service Account Token Creator</b>. No key file is needed.</li>
        <li>In Google Admin (admin.google.com): Security, Access and data control, API controls, Manage Domain Wide Delegation, Add new. Client ID: the Unique ID from step 2. Scope: ${code(d.scope)}</li>
        <li>Wait a few minutes, then press Check the Gmail connection above.</li>
      </ol></details>
    <form id="mail-settings" class="grid">
      <label>Pocket Watch address<input name="fromAddress" value="${esc(s.fromAddress)}" placeholder="mike@${esc(d.domain)}"></label>
      <label>Sender name<input name="fromName" value="${esc(s.fromName)}"></label>
      <label>Emails a day at most<input name="dailyCap" type="number" min="1" max="200" value="${esc(s.dailyCap)}"></label>
      <label style="grid-column:1/-1">Signature<textarea name="signature" rows="4">${esc(s.signature)}</textarea></label>
      <label class="check" style="grid-column:1/-1"><input type="checkbox" name="sendingEnabled"${s.sendingEnabled ? ' checked' : ''}> Allow sending to other people from Email (${d.sentToday} sent today)</label>
      <div class="row" style="grid-column:1/-1"><button class="btn red">Save email settings</button><button class="btn ghost" type="button" data-test>Send a test to ${esc(s.fromAddress || 'the Pocket Watch address')}</button></div></form>`;
  const f = $('#mail-settings', card), st = $('[data-gstatus]', card);
  f.onsubmit = (e) => {
    e.preventDefault();
    const x = f.elements;
    act($('button.red', f), () => mail('saveMailSettings', { patch: { fromAddress: x.fromAddress.value, fromName: x.fromName.value, dailyCap: x.dailyCap.value, signature: x.signature.value, sendingEnabled: x.sendingEnabled.checked } }), 'Email settings saved.')
      .then((r) => { if (r) mailCfg = null; });
  };
  on(card, '[data-gcheck]', (b) => { st.textContent = 'Checking…'; act(b, () => mail('gmailStatus')).then((r) => { st.textContent = r ? `Connected to ${r.emailAddress}.` : 'Not connected yet. The message above says which step is missing.'; }); });
  on(card, '[data-test]', (b) => act(b, () => mail('sendMail', { test: true }), 'Test sent. It shows in Communication, Email, Inbox in a minute.'));
}

// ---------------------------------------------------------------- flagged names
// Moved into Ready > Rejected (the user, 2026-12-02). Old #flagged links land on that tab.
let flaggedTab = "pending";
views.flagged = async () => { location.hash = "#ready"; };

// ---------------------------------------------------------------- settings
views.settings = async (el) => {
  const s = (await api('getSettings')).settings;
  const check = (k, label) => `<label class="check"><input type="checkbox" name="${k}"${s[k] ? ' checked' : ''}> ${label}</label>`;
  const num = (name, label, v, step = 1) => `<label>${label}<input type="number" name="${name}" value="${v}" min="0" step="${step}"></label>`;
  el.innerHTML = `<h1>Settings</h1>
    <div class="card"><h2>Appearance</h2><label class="switch"><input type="checkbox" id="dark-mode"${document.documentElement.dataset.theme === 'dark' ? ' checked' : ''}><span class="track"></span> Dark mode</label><p class="small soft" style="margin:8px 0 0">Applies to this admin only, and is remembered on this device.</p>
      <label class="switch cue-control"><input type="checkbox" id="cue-muted"${cueMuted ? ' checked' : ''}><span class="track"></span> Mute review and Home sounds</label>
      <label>Feedback volume <input type="range" id="cue-volume" min="0" max="100" value="${cueVolume}"></label></div>
    <form id="settings">
    <div class="card"><h2>Factory</h2>${check('paused', 'Pause the factory')}${check('paidAllowed', 'Allow paid steps (each one still asks you first)')}
      <div class="grid" style="margin-top:10px">${num('dailyJobCap', 'Jobs a day at most', s.dailyJobCap)}${num('dailyPaidCap', 'Paid jobs a day at most', s.dailyPaidCap)}</div></div>
    <div class="card"><h2>Pitch email</h2>
      <p class="warn">Emails go from ProfilePilot's Gmail account for now. Cold email is safer from a separate domain with SPF, DKIM and DMARC set up, so leave sending off until you're happy with that.</p>
      ${check('sendingEnabled', 'Allow sending from this panel')}
      <div class="grid" style="margin-top:10px"><label>Sender name<input name="senderName" value="${esc(s.senderName)}"></label>
        <label>Your mailing address (goes in every pitch)<input name="mailingAddress" value="${esc(s.mailingAddress)}"></label>${num('dailyEmailCap', 'Pitch emails a day at most (50 max)', s.dailyEmailCap)}</div></div>
    <div class="card"><h2>Contact forms</h2><p class="small soft">What the Pocket Watch Forms app puts in a business's contact form. A form box with no answer here is left empty.</p>
      <div class="grid">${[['name', 'Your name'], ['company', 'Company'], ['email', 'Email', 'email'], ['phone', 'Phone', 'tel'], ['street', 'Street address'], ['city', 'City'], ['state', 'State'], ['zip', 'Zip code']].map(([k, label, type]) => `<label>${label}<input data-form="${k}" type="${type || 'text'}" value="${esc(s.forms[k])}"></label>`).join('')}</div>
      <label style="margin-top:10px">Subject<input data-form="subject" value="${esc(s.forms.subject)}"></label>
      <label style="margin-top:6px">Note<textarea data-form="note" rows="9">${esc(s.forms.note)}</textarea></label>
      <p class="small soft">You can use {business}, {city}, {ads}, {link}, {price} and {offer_end}. You can change the note for one business in the Owl Tower. Clear it here to get the standard one back.</p></div>
    <div class="card"><h2>Fallback prices</h2><p class="small soft">Used only by a page with no price campaign. Set real prices under Ad Campaigns, Price campaigns.</p><div class="grid">
      ${num('op', 'Introductory, the set ($)', s.prices.offer.pkg, 0.01)}${num('rp', 'Regular, the set ($)', s.prices.regular.pkg, 0.01)}
      ${num('offerDays', 'Introductory price lasts (days)', s.offerDays)}</div></div>
    <div class="card"><h2>The four notes</h2><p class="small soft">You can use {business}, {city}, {link} and {offer_end}. Day 0, 3, 7 and 13.</p>
      ${s.templates.map((t, i) => `<label style="margin-top:10px">Note ${i + 1} subject<input data-subject="${i}" value="${esc(t.subject)}"></label><label style="margin-top:6px">Note ${i + 1} message<textarea data-body="${i}" rows="6">${esc(t.body)}</textarea></label>`).join('')}</div>
    <button class="btn red">Save settings</button></form>`;
  $('#cue-muted', el).onchange = e => {
    cueMuted = e.target.checked;
    updateGain();
    try { localStorage.setItem('pwCueMuted', cueMuted); } catch {}
  };
  $('#cue-volume', el).oninput = e => {
    cueVolume = e.target.valueAsNumber;
    updateGain();
    try { localStorage.setItem('pwCueVolume', cueVolume); } catch {}
  };
  $('#dark-mode', el).onchange = (e) => {
    const on = e.target.checked;
    if (on) document.documentElement.dataset.theme = 'dark'; else delete document.documentElement.dataset.theme;
    try { localStorage.setItem('pwAdminTheme', on ? 'dark' : 'light'); } catch (_) {}
  };
  $('#settings', el).onsubmit = (e) => {
    e.preventDefault();
    const f = e.target.elements;
    const patch = {
      paused: f.paused.checked, paidAllowed: f.paidAllowed.checked, sendingEnabled: f.sendingEnabled.checked,
      senderName: f.senderName.value, mailingAddress: f.mailingAddress.value,
      forms: Object.fromEntries($$('[data-form]', e.target).map((x) => [x.dataset.form, x.value])),
      dailyJobCap: f.dailyJobCap.value, dailyPaidCap: f.dailyPaidCap.value, dailyEmailCap: f.dailyEmailCap.value, offerDays: f.offerDays.value,
      prices: { offer: { pkg: f.op.value }, regular: { pkg: f.rp.value } },
      templates: s.templates.map((_, i) => ({ subject: $(`[data-subject="${i}"]`, el).value, body: $(`[data-body="${i}"]`, el).value }))
    };
    act($('button', e.target), () => api('saveSettings', { patch }), 'Settings saved.');
  };
  await mailSettingsCard(el);
};

// Chrome on a phone keeps an accidental pinch through a refresh, which cuts the page off on the right.
// Back to full width on opening and on changing tab; pinching still works in between.
function unzoom() {
  const m = document.querySelector('meta[name=viewport]'), root = document.documentElement;
  if (!m || !((window.visualViewport || {}).scale > 1.01)) return;
  // Chrome only takes up a new zoom limit when the page is laid out again, so each change nudges the page by a pixel for a moment.
  const limit = (n) => { m.content = 'width=device-width, initial-scale=1, maximum-scale=' + n; root.style.paddingBottom = '1px'; requestAnimationFrame(() => requestAnimationFrame(() => { root.style.paddingBottom = ''; })); };
  limit(1);
  setTimeout(() => limit(5), 300);
}
addEventListener('load', () => setTimeout(unzoom, 300));
addEventListener('pageshow', () => setTimeout(unzoom, 300));
addEventListener('hashchange', () => setTimeout(unzoom, 100));
