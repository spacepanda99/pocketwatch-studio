// A prospect's page: <site>/<slug> (readable, e.g. /bison-plumbing; 404.html loads this page there and sets
// window.PW_ID) or the older /watch/?id=<token>. Their commercials in one column, widescreen and vertical in turn (4 of each), each
// previewed in the composite player (player.js: layers, nothing rendered yet), sold only as the full set (no per-video
// prices since 2026-12-03, the user's choice), and the
// introductory offer (20% off for the 14 days of the email campaign: first email on day 0, follow-ups on days 3, 7
// and 13; the day-13 email is the "last chance" one).
//
// Everything comes from, and checkout goes through, two Firebase functions on ProfilePilot's project
// (functions/pocketwatch.js there): pwGetOffer (page data, prices worked out on the server) and pwCheckout (makes the
// Stripe Checkout session). Payment is Stripe's embedded form in the #checkout section at the bottom of this page.
// After paying, pwGetOffer is called with the session id, the order is recorded (the Stripe webhook records it too),
// and we render the videos and email the download link (they are not ready the moment the payment goes through).
// The form is simply there (no button to open it): it is for the full set.
// It is made when the buyer scrolls near it, so a page that is only glanced at (or fetched by an email scanner) doesn't
// create a Stripe session. A session's contents are fixed, so a change of order replaces the form.
// If Stripe.js can't load, there is a button to Stripe's own checkout page instead.
// Publishable key, safe in public code (same account as ProfilePilot's js/stripe-config.js).
const STRIPE_KEY = 'pk_live_51U7g0q25dTAGrbc02SiAnZsrhQdT5MtBvNGjSqc8kuFYaMfkEh3REoXSWyzp7EYNjJ3fmz8gJVvPmohr1yYPpluC008ypv2MKo';
const API = 'https://us-central1-skillsprouts-f2787.cloudfunctions.net/';

const TIMELINE_PLAYER = 'https://profilepilot-e9d73.web.app/admin/timeline/';
import { setFs } from './vid-fs.js?v=1';
import {plumberAds} from '../admin/horizontal/plumber-ads.js';
// record: the ad is an ad record (records/<id>.json, 2026-12-23), drawn live by the same player
// a film the browser draws itself (timeline "film-<name>", 2026-12-23) plays in ../film/. Films are samples for now: no price, no empty places, no Spanish
const isFilm = (v) => /^film-/.test(v.timeline || ''), ownFilm = (v) => /^film-lead-/.test(v.timeline || '');   // ownFilm: made for this company, for sale like any ad; other films are samples
function timelineUrl(id, record) {
  if (/^film-/.test(id)) return new URL('../film/', document.baseURI).href + '?c=' + encodeURIComponent(id.slice(5));
  // a vertical ad (<client>-v1 … -v4, -es for Spanish) plays in the vertical player
  if (/-v[1-4](-es)?$/.test(id)) return new URL('../admin/music/vertical.html', document.baseURI).href + '?c=' + encodeURIComponent(id);
  if (record) return TIMELINE_PLAYER + '?embed=1&presentation=1&rec=' + encodeURIComponent(id);
  const player = plumberAds.includes(id)
    ? new URL('../admin/horizontal/', document.baseURI).href : TIMELINE_PLAYER;
  return player + '?embed=1&presentation=1&c=' + encodeURIComponent(id);
}
// the timeline player in its frame asks this page for two things (2026-12-03): pause the other ads when one starts, and
// make its frame fill the screen where the phone has no full-screen mode for it (iPhone)
window.addEventListener('message', (e) => {
  if (!e.data || typeof e.data !== 'object') return;
  const frames = [...document.querySelectorAll('.vid-tl iframe')], f = frames.find((x) => x.contentWindow === e.source);
  if (!f || !f.src || e.origin !== new URL(f.src).origin) return;
  if ('pwAt' in e.data) watching.at(f, e.data);
  if (e.data.pwReady) players.ready(f, e.data.more);
  if (e.data.pwLoaded) players.ready(f);
  if (e.data.pwPlay) {
    for (const x of frames) if (x !== f) { try { x.contentWindow.postMessage({ pwPause: true }, '*'); } catch (err) {} }
    if (window.PWPlayer && PWPlayer.pauseAll) PWPlayer.pauseAll();
  }
  if ('pwFs' in e.data) setFs(f, !!e.data.pwFs);
});
// ONE PLAYER AT A TIME (2026-12-26): every video used to start loading at once (8 players, 54 MB), so the first one took about a minute on a
// phone. Now the first loads alone; each of the others starts when it is near the screen and the one before it has all it needs (pwLoaded,
// or pwReady from players with nothing more to fetch, or a time limit), or at once when someone scrolls to it or taps it.
const players = (() => {
  const near = new Set(), seen = new Set(), waiters = [];
  let busy = null, timer = 0, started = false;
  const frameOf = (box) => box.querySelector('iframe');
  const onScreen = (f) => { const r = f.parentElement.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
  const firstDone = () => { if (started) return; started = true; for (const run of waiters.splice(0)) run(); };
  function start(f) {
    if (!f.dataset.src) return;
    busy = f; f.src = f.dataset.src; delete f.dataset.src; f.parentElement.classList.remove('vid-tl-off');
    clearTimeout(timer); timer = setTimeout(() => ready(f), 25000);
  }
  function pump() {
    if (busy) return;
    const next = [...document.querySelectorAll('.vid-tl iframe[data-src]')].find((f) => near.has(f.parentElement));
    if (next) start(next);
  }
  // more: Play is there but clips are still arriving, so the next one waits for them (20 s at most: a phone may not fetch them all before a tap)
  function ready(f, more) { if (busy !== f) return; clearTimeout(timer); if (more) { timer = setTimeout(() => ready(f), 20000); return; } busy = null; firstDone(); pump(); }
  return {
    ready,
    // runs once the first video can play (or 12 s have passed): for things that would slow it down
    after(run) { if (started) run(); else waiters.push(run); },
    watch() {
      const boxes = [...document.querySelectorAll('.vid-tl')];
      if (!boxes.length) return firstDone();
      const close = new IntersectionObserver((list) => { for (const e of list) near[e.isIntersecting ? 'add' : 'delete'](e.target); pump(); }, { rootMargin: '400px 0px' });
      // someone is looking at one that hasn't started, and the one loading is off screen: it goes now
      const looking = new IntersectionObserver((list) => { for (const e of list) { const f = frameOf(e.target); seen[e.isIntersecting ? 'add' : 'delete'](f); if (e.isIntersecting && f.dataset.src && busy && !onScreen(busy)) start(f); } }, { threshold: .6 });
      start(frameOf(boxes[0]));
      for (const box of boxes) { close.observe(box); looking.observe(box); box.addEventListener('click', () => start(frameOf(box))); }
    },
  };
})();
const $ = (id) => document.getElementById(id);
const money = (n) => '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(Math.round(n * 100) / 100) ? 0 : 2, maximumFractionDigits: 2 });
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const params = new URLSearchParams(location.search);
const token = (window.PW_ID || params.get('id') || '').replace(/[^A-Za-z0-9_-]/g, '');
const sessionId = (params.get('session_id') || '').replace(/[^A-Za-z0-9_]/g, '');
const preview = params.get('preview') === '1';   // the admin looking: not counted as a visit
let data = null, pkgOn = false, pkgOffScreen = false, scrolled = false, coOnScreen = false;
let form = null;              // the mounted Stripe form
let run = 0;                  // goes up whenever the form is closed, so a slow answer for an old order is dropped
let formKey = '';             // the order the form (shown or loading) is for
let near = false, typed = false, paidNow = false, stripeJs = null, timer = 0;
let opening = Promise.resolve();   // Stripe allows one form at a time, so they are made one after another

// Firebase callable functions over plain fetch (no SDK needed): POST {data}, answer {result} or {error}.
async function call(name, data, begun) {
  const r = await (begun || fetch(API + name, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data }) }));
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) { const e = new Error((j.error && j.error.message) || 'Something went wrong.'); e.status = j.error && j.error.status; throw e; }
  return j.result;
}

// WHAT THEY WATCHED (the user, 2026-12-28): each player says where it is once a second, and this adds up what really played (a skip ahead
// doesn't count) and tells the server (pwWatch in ProfilePilot's functions/pw-watch.js). ?e=2 in the address says email 2 brought them; it
// counts once the page has been open and seen for 2 seconds, because mail scanners open links too. Never on the admin's own looks.
const watching = (() => {
  let mine = preview; try { mine = mine || localStorage.pwAdmin === '1'; } catch (e) {}   // admin.js marks the browser the admin signs in on
  const ads = new Map(), email = /^[1-4]$/.test(params.get('e') || '') ? +params.get('e') : 0;
  const send = (report) => fetch(API + 'pwWatch', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data: { token, ...report } }) }).catch(() => {});
  function flush() {
    const videos = [];
    for (const [id, a] of ads) if (a.secs >= .5 || a.plays) { videos.push({ id, secs: a.secs, best: a.best, len: a.len, plays: a.plays }); a.secs = 0; a.plays = 0; }
    if (videos.length) send({ videos });
  }
  function at(el, { pwAt, pwOf }) {
    const box = el.closest('.vid'), id = box && box.dataset.id;
    if (mine || !id || !(pwAt >= 0) || !(pwOf > 0)) return;
    let a = ads.get(id);
    if (!a) ads.set(id, a = { secs: 0, best: 0, len: 0, plays: 1, last: 0 });
    else if (pwAt < 2 && a.last > pwOf * .9) { a.plays++; a.last = 0; }   // from the top again after the end
    const moved = pwAt - a.last;
    if (moved > 0 && moved <= 3) a.secs += moved;
    a.last = pwAt; a.len = pwOf; a.best = Math.max(a.best, pwAt);
    if (a.secs >= 10 || (a.secs && pwAt >= pwOf)) flush();
  }
  document.addEventListener('pwat', (e) => at(e.target, e.detail));
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
  addEventListener('pagehide', flush);
  return { at, opened() {
    if (!email) return;
    const u = new URL(location.href); u.searchParams.delete('e'); history.replaceState(null, '', u);   // a reload or a shared address isn't another click
    if (mine) return;
    let seen = 0; const timer = setInterval(() => { if (!document.hidden && ++seen >= 4) { clearInterval(timer); send({ email }); } }, 500);
  } };
})();

function missing() { $('loading').hidden = true; $('app').hidden = true; $('missing').hidden = false; }

// the discount as shown, worked out from the prices the server sent (they're set in the admin panel)
const off = (P) => Math.round((1 - P.now.pkg / P.regular.pkg) * 100);

const isRec = (v) => v.mode === 'record' && v.shape !== 'tall';
function card(v) {
  const el = document.createElement('article');
  el.className = 'vid ' + v.shape + (v.paid ? ' is-paid' : '');
  el.dataset.id = v.id;
  el.innerHTML = `
    ${v.timeline
      // a timeline ad plays in ProfilePilot's player (customer mode), so there is one player for it and the admin
      ? `<div class="vid-tl vid-tl-off${v.shape === 'tall' ? ' tall' : ''}"><iframe data-src="${timelineUrl(v.timeline, isRec(v))}" title="${esc(v.title || 'Commercial')}" allow="autoplay; fullscreen" allowfullscreen></iframe></div>`
      : `<div class="vid-frame ${v.shape}">${v.composite ? '' : `<div class="vid-soon"><span>Preview coming soon</span></div>`}</div>`}
    <div class="vid-info">
      <h3>${esc(v.title || 'Commercial')}${v.lang ? ` <span>· ${esc(v.lang)}</span>` : ''}</h3>
      <p class="vid-use">${v.shape === 'tall' ? 'Vertical 9:16' : isFilm(v) ? 'Widescreen 16:9' : 'Widescreen 16:9 · HD 720p'}</p>
      ${v.timeline && !isFilm(v) ? `<div class="vid-lang" hidden><span>Includes English and Spanish</span><span class="lang-tg" role="group" aria-label="Language"><button type="button" data-lang="" aria-pressed="true">English</button><button type="button" data-lang="-es" aria-pressed="false">Español</button></span></div>` : ''}
      ${v.paid ? `<div class="vid-buy"><span class="vid-paid">✓ Bought. We'll email your file.</span></div>` : ''}
    </div>`;
  if (v.composite && !v.timeline) PWPlayer.mount(el.querySelector('.vid-frame'), v.composite);
  if (v.timeline && !isFilm(v)) langToggle(el, v.timeline, isRec(v));
  if (isFilm(v) && !ownFilm(v) && preview) musicSwitch(el);
  return el;
}

// TRYING MUSIC (the user, 2026-12-23): on a film's ?preview=1 page only, buttons play the same film with other music. Clients never see them.
function musicSwitch(el) {
  const f = el.querySelector('.vid-tl iframe'), box = document.createElement('div'); box.className = 'vid-lang'; box.hidden = true;
  const press = (n) => box.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(i === n)));
  addEventListener('message', (e) => {
    if (e.source !== f.contentWindow || e.origin !== location.origin) return;
    if (Array.isArray(e.data?.pwTunes)) { box.innerHTML = `<span>Try the music (only you see this)</span><span class="tunes" role="group" aria-label="Music">${e.data.pwTunes.map((n, i) => `<button type="button" aria-pressed="${!i}">${esc(n)}</button>`).join('')}</span>`; box.hidden = false; }
    if (Number.isInteger(e.data?.pwMusicNow)) press(e.data.pwMusicNow);
  });
  box.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const n = [...box.querySelectorAll('button')].indexOf(b); press(n); f.contentWindow.postMessage({ pwMusic: n }, location.origin); });
  el.querySelector('.vid-use').after(box);
}

// ENGLISH / SPANISH (the user, 2026-12-09): a timeline ad with a Spanish version (timelines/<id>-es, made by the ad factory's spanish/es.mjs)
// shows "Includes English and Spanish" and a toggle that plays either one in the same player. While the other one loads, an hourglass
// covers the picture until the player's frame has loaded (then the player's own loader takes over until it can play).
function langToggle(el, tl, record) {
  const box = el.querySelector('.vid-lang'), wrap = el.querySelector('.vid-tl'), f = wrap.querySelector('iframe');
  const store = 'https://storage.googleapis.com/skillsprouts-f2787.firebasestorage.app/';
  fetch(record ? store + 'records/' + encodeURIComponent(tl.replace(/-p[2-4]$/, '') + '-es') + '.json' : store + 'timelines/' + encodeURIComponent(tl + '-es') + '/es.json', { cache: 'no-store' })   // a tiny marker each Spanish build publishes (the bucket allows GET from other sites, not HEAD)
   
    .then((r) => { if (r.ok) box.hidden = false; }).catch(() => {});
  box.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-lang]'); if (!b || b.getAttribute('aria-pressed') === 'true') return;
    for (const x of box.querySelectorAll('button')) x.setAttribute('aria-pressed', String(x === b));
    wrap.classList.add('vid-tl-wait');
    const done = () => { wrap.classList.remove('vid-tl-wait'); f.removeEventListener('load', done); };
    f.addEventListener('load', done); setTimeout(done, 15000);
    delete f.dataset.src; wrap.classList.remove('vid-tl-off');
    f.src = timelineUrl(tl + b.dataset.lang, record);
  });
}

// Every page shows 4 widescreen and 4 vertical commercials (the user, 2026-12-02): slots the prospect doesn't have yet are
// filled with placeholders that look like the rest ("Preview coming soon"). They aren't on the server; the full set is
// charged by the server as usual.
const SLOTS = {
  wide: ['Fast, friendly service', 'Local and trusted', 'Seasonal special'],
  tall: ['Quick call-out', 'Meet the team', 'Before and after', 'Special offer'],
};
function fillSlots(vids) {
  for (const shape of ['wide', 'tall']) {
    const have = vids.filter((v) => (v.shape === 'tall') === (shape === 'tall')).length;
    for (let i = have; i < 4; i++) vids.push({ id: 'slot-' + shape + i, title: SLOTS[shape][i - (shape === 'wide' ? 1 : 0)] || 'Commercial', shape, composite: '', timeline: '', paid: false, slot: true });
  }
  return vids;
}

function render(d) {
  let countdown = null;
  const own = (d.videos || []).some(ownFilm), sample = !own && (d.videos || []).some(isFilm);
  d.videos = sample || own ? d.videos : fillSlots(d.videos || []);
  if (sample && d.videos.length === 1) document.querySelector('.w-hero h1').textContent = 'We crafted this commercial just for you, with no obligation.';
  const P = d.offer, live = P.live, end = P.end ? new Date(P.end) : null;
  const vids = d.videos || [], wide = vids.filter((v) => v.shape !== 'tall'), tall = vids.filter((v) => v.shape === 'tall');
  const anyPaid = vids.some((v) => v.paid), unpaid = vids.filter((v) => !v.paid);
  document.title = `Commercials for ${d.business} · Pocket Watch Studio`;
  // the client's logo on the right of the brand row (the user, 2026-12-05)
  if (d.logo) { const cl = $('client-logo'); cl.onload = () => { cl.hidden = false; document.body.classList.add('has-client-logo'); }; cl.alt = d.business || ''; cl.src = d.logo; }
  $('thanks').hidden = !d.justPaid;
  // Pete and Ross are only in the plumber commercial (a video with a timeline), so other trades never see their names
  $('plumber-rights').hidden = !vids.some((v) => v.timeline && !isFilm(v));
  $('pkg-clock').hidden = $('bar-clock').hidden = !live;

  for (const x of document.querySelectorAll('.off-pct')) x.textContent = off(P);
  // the offer box (the end time comes from the server, which is what decides the price). It ends at midnight Hawaii
  // time, so the last day is named in Hawaii time too (elsewhere in the U.S. that is the same calendar day).
  $('deal').hidden = !(live && end && unpaid.length) || sample;
  if (!$('deal').hidden) {
    $('deal-text').innerHTML = `Order by <strong>${new Date(end - 1000).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'Pacific/Honolulu' })}</strong> to get the introductory price.`;
    // one countdown, shown the same way everywhere there is a .clock (deal box, each video, the full set, the bar)
    const tick = () => {
      const ms = end - Date.now();
      if (ms <= 0) { if (!typed && !paidNow) location.reload(); return; }   // never wipe a card half typed in
      const s = Math.floor(ms / 1000), two = (n) => String(n).padStart(2, '0');
      const parts = [[Math.floor(s / 86400), 'days'], [two(Math.floor(s / 3600) % 24), 'hrs'], [two(Math.floor(s / 60) % 60), 'min'], [two(s % 60), 'sec']];
      const html = parts.map(([n, u]) => `<span><b>${n}</b><i>${u}</i></span>`).join('');
      for (const c of document.querySelectorAll('.clock')) c.innerHTML = html;
    };
    countdown = () => { tick(); setInterval(tick, 1000); };
  }

  // the package: everything on the page (only while nothing on it was bought one by one, from before 2026-12-03)
  data = d; pkgOn = vids.length >= 2 && !anyPaid && !sample;
  checks();
  $('pkg-wrap').hidden = !pkgOn;
  if (pkgOn) {
    $('pkg-title').textContent = `All ${vids.length} commercials`;
    $('pkg-desc').textContent = wide.length && tall.length ? `Every commercial on this page: ${wide.length} widescreen and ${tall.length} vertical, in one checkout.` : 'Every commercial on this page, in one checkout.';
    $('pkg-list').innerHTML = [wide.length && `${wide.length} × widescreen`, tall.length && `${tall.length} × vertical`, 'Full-quality files', 'Yours to keep', !own && 'Exclusive local rights to the characters'].filter(Boolean).map((x) => `<li>${x}</li>`).join('');
    $('pkg-now').textContent = money(P.now.pkg);
    // during the offer the crossed-out price is the set's own regular price, so it reads $349 to $279.20
    $('pkg-was').textContent = live ? money(P.regular.pkg) : '';
    $('pkg-each').textContent = `About ${money(Math.round(P.now.pkg / vids.length))} a video`;
    $('pkg-save').textContent = live ? `You save ${money(P.regular.pkg - P.now.pkg)} on the full set.` : '';
  }

  // one column: every widescreen first, then every vertical (the user, 2026-12-21; they used to alternate). The newest ad ("cold shoulder", -p4) stays on top (the user, 2026-12-09)
  const newest = (v) => (/-p4$/.test(v.timeline || '') ? 1 : 0), first = [...wide].sort((a, b) => newest(b) - newest(a));
  $('vids').innerHTML = '';
  for (const v of [...first, ...tall]) $('vids').appendChild(card(v));
  if (countdown) countdown();
  for (const b of document.querySelectorAll('[data-buy]')) b.addEventListener('click', goPay);
  // clicking into Stripe's frame is the only sign the page gets that someone started filling it in
  addEventListener('blur', () => { if ($('co-form').contains(document.activeElement)) typed = true; });

  // nothing left to buy: no checkout section
  $('checkout').hidden = !pkgOn;
  document.querySelector('.w-secure').hidden = !pkgOn;
  new IntersectionObserver(([en]) => { coOnScreen = en.isIntersecting; bar(); }).observe($('checkout'));

  // the sticky bar: the set once they scroll, while its card is off screen (never on first load, so nothing covers the videos)
  document.body.classList.add('has-bar');
  if (pkgOn) new IntersectionObserver(([en]) => { pkgOffScreen = !en.isIntersecting; bar(); }).observe($('pkg'));
  if (pkgOn) addEventListener('scroll', () => { const s = scrollY > 200; if (s !== scrolled) { scrolled = s; bar(); } }, { passive: true });
  $('loading').hidden = true; $('app').hidden = false;

  // the full set is selected and its checkout is open as soon as the page loads (the user, 2026-12-02)
  near = pkgOn;
  heading(order());
  players.watch();
  // Stripe's script and form are heavy, so they come after the first video, or at once if someone goes to the checkout (2026-12-26)
  let asked = false;
  const openCheckout = () => { if (asked) return; asked = true; refresh(); };
  players.after(openCheckout);
  new IntersectionObserver(([en], io) => { if (en.isIntersecting) { io.disconnect(); openCheckout(); } }, { rootMargin: '300px 0px' }).observe($('checkout'));
}

function changed() { refresh(); bar(); }

// "Website is correct" / "Phone number is correct": unticked opens a box for the right one. The same checks as the server
// (functions/pocketwatch.js). Payment waits until what's typed is usable.
const usable = {
  website: (v) => { const d = v.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split(/[/?#]/)[0]; return d.length <= 60 && /^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/.test(d) ? d : ''; },
  phone: (v) => { const d = v.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, ''); return /^[2-9]\d{2}[2-9]\d{6}$/.test(d) ? d : ''; },
};
const KINDS = { website: 'website address', phone: 'phone number' };
// "Logo is correct" (2026-12-05): unticked shows the logo and a Replace logo button. The picture is uploaded at once
// (pwLogoUpload keeps it private and answers with an id) and the id goes with the checkout, so the remake uses it.
let logoId = '', logoBusy = false;
const logoWrong = () => !!data.logo && !$('ok-logo').checked;
function corrections() {
  const send = {}, missing = [];
  for (const k of Object.keys(KINDS)) {
    if (!data[k] || $('ok-' + k).checked) continue;
    const v = usable[k]($('fix-' + k).value);
    if (v) send[k] = v; else missing.push(KINDS[k]);
  }
  let logo = false;
  if (logoWrong()) { if (logoId && !logoBusy) send.logo = logoId; else logo = true; }
  return { send, missing, logo };
}
function fixNote() {
  const words = Object.keys(KINDS).some((x) => data[x] && !$('ok-' + x).checked);
  $('co-fix-note').hidden = !words && !logoWrong();
  $('co-fix-note').textContent = words ? `We'll remake your video with the new details, including the voice, before we send it to you.` : `We'll remake your video with your new logo before we send it to you.`;
}
function logoMsg(text, bad) { const m = $('co-logo-msg'); m.textContent = text; m.hidden = !text; m.classList.toggle('is-bad', !!bad); }
async function pickLogo(file) {
  if (!file) return;
  if (!/^image\/(png|jpeg|webp)$/.test(file.type)) return logoMsg('Please choose a PNG, JPG or WebP picture.', true);
  if (file.size > 5 * 1024 * 1024) return logoMsg('That picture is too big. Please choose one under 5 MB.', true);
  logoBusy = true; $('co-logo-btn').disabled = true; logoMsg('Uploading your logo…');
  refresh();
  try {
    const b64 = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = () => no(new Error('That file couldn\'t be read.')); r.readAsDataURL(file); });
    logoId = (await call('pwLogoUpload', { token, type: file.type, data: b64 })).logo;
    $('co-logo-img').src = URL.createObjectURL(file);
    logoMsg('New logo uploaded. It goes into your video.');
  } catch (e) { logoMsg(e.message || 'Your logo didn\'t upload. Please try again.', true); }
  logoBusy = false; $('co-logo-btn').disabled = false; $('co-logo-file').value = '';
  refresh();
}
function checks() {
  let any = false;
  for (const k of Object.keys(KINDS)) {
    const box = document.querySelector('.co-field[data-kind="' + k + '"]');
    box.hidden = !data[k];
    if (!data[k]) continue;
    any = true;
    box.querySelector('strong').textContent = data[k];
    const ok = $('ok-' + k), input = $('fix-' + k);
    ok.onchange = () => {
      input.hidden = ok.checked;
      fixNote();
      if (!ok.checked) input.focus();
      refresh();
    };
    input.oninput = () => refresh();
  }
  const lbox = document.querySelector('.co-field[data-kind="logo"]');
  lbox.hidden = !data.logo;
  if (data.logo) {
    any = true;
    if (!logoId) $('co-logo-img').src = data.logo;
    $('ok-logo').onchange = () => { $('fix-logo').hidden = $('ok-logo').checked; fixNote(); refresh(); };
    $('co-logo-btn').onclick = () => $('co-logo-file').click();
    $('co-logo-file').onchange = () => pickLogo($('co-logo-file').files[0]);
  }
  $('co-check').hidden = !any;
}

// What the form is for: always the full set (videos aren't sold one by one since 2026-12-03).
function order() {
  const count = pkgOn ? data.videos.length : 0;
  return { asSet: true, count, total: data.offer.now.pkg, title: `All ${count} commercials`, key: count ? 'set' : '' };
}

// the line above the form: what it is for
function heading(o) {
  // the set's card shows it is the one selected
  const setOn = pkgOn && o.asSet;
  $('pkg').classList.toggle('is-picked', setOn);
  $('pkg-btn').textContent = setOn ? '✓ Selected' : 'Get the full set';
  $('pkg-btn').setAttribute('aria-pressed', String(setOn));
  $('co-empty').hidden = !!o.count;
  // Stripe's form right below names the set and its price, so this line stays hidden (it said the same thing twice; the user, 2026-12-05)
  $('co-head').hidden = true;
  if (!o.count) return;
  $('co-head-title').textContent = o.title;
  $('co-head-sum').textContent = money(o.total);
}

function closeForm() {
  run++; formKey = ''; typed = false;
  clearTimeout(timer);
  if (form) { form.destroy(); form = null; }
  $('co-form').innerHTML = '';
  $('co-status').hidden = $('co-error').hidden = $('co-retry').hidden = true;
}

// Brings the heading and the form in line with the order. The old form goes at once, so nobody can pay for an order
// they have just changed; the new one waits a moment in case they are still picking.
function refresh() {
  if (paidNow) return;
  const o = order(), fix = corrections();
  o.fix = fix.send;
  const key = o.key && o.key + JSON.stringify(fix.send);
  heading(o);
  if (key && !fix.missing.length && !fix.logo && key === formKey) return;
  closeForm();
  if (!o.count || !near) return;
  $('co-status').hidden = false;
  if (fix.missing.length || fix.logo) {
    const logo = fix.logo ? (logoBusy ? 'wait for your logo to finish uploading' : 'upload your new logo') : '';
    $('co-status').textContent = fix.missing.length ? `Enter the correct ${fix.missing.join(' and ')}${logo ? ' and ' + logo : ''} to continue to payment.` : `Please ${logo} to continue to payment.`;
    return;
  }
  const mine = run;
  formKey = key;
  $('co-status').textContent = 'Loading secure payment…';
  // longer while a correction is being typed, so the form isn't made for half a web address
  const typing = document.activeElement && /^fix-/.test(document.activeElement.id);
  timer = setTimeout(() => { opening = opening.then(() => openForm(o, mine)).catch(() => {}); }, typing ? 1500 : 600);
}

function stripe() {
  if (!stripeJs) stripeJs = new Promise((ok, no) => {
    const s = document.createElement('script');
    const fail = () => { stripeJs = null; s.remove(); no(new Error('Stripe.js did not load')); };
    const limit = setTimeout(fail, 12000);
    s.src = 'https://js.stripe.com/v3/';
    s.onload = () => { clearTimeout(limit); if (window.Stripe) ok(window.Stripe(STRIPE_KEY)); else fail(); };
    s.onerror = () => { clearTimeout(limit); fail(); };
    document.head.appendChild(s);
  });
  return stripeJs;
}

async function openForm(o, mine) {
  if (mine !== run) return;
  const what = { item: 'package', ...o.fix };
  const failed = (message, label, again) => {
    if (mine !== run) return;
    closeForm();
    $('co-error').textContent = message;
    $('co-error').hidden = $('co-retry').hidden = false;
    $('co-retry-btn').textContent = label;
    $('co-retry-btn').onclick = again;
  };
  const retry = (e) => failed(e.message || 'Checkout didn\'t open. Please try again.', 'Try again', refresh);
  let js;
  try { js = await stripe(); }
  catch (e) {   // the form can't load here: offer Stripe's own checkout page
    return failed('The payment form couldn\'t load here.', 'Pay on Stripe\'s secure page', async () => {
      try { location.href = (await call('pwCheckout', { token, ...what })).url; } catch (err) { retry(err); }
    });
  }
  try {
    const r = await call('pwCheckout', { token, ...what, embedded: true });
    if (mine !== run) return;
    const made = await js.initEmbeddedCheckout({ clientSecret: r.clientSecret, onComplete: () => done(r.sessionId, o) });
    if (mine !== run) return made.destroy();   // the order changed while it was loading
    form = made;
    form.mount('#co-form');
    $('co-status').hidden = true;
  } catch (e) { retry(e); }
}

const toCheckout = () => $('checkout').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });

// the "get the set" buttons: take them to the form
function goPay() {
  if (!paidNow) { near = true; changed(); }
  toCheckout();
}

// Paid, without leaving the page: thank them here, mark what they bought, and record the order.
async function done(id, o) {
  paidNow = true;
  const bought = new Set(data.videos.map((v) => v.id));
  closeForm();
  $('co-head').hidden = $('co-empty').hidden = $('co-note').hidden = $('co-title').hidden = $('co-send').hidden = true;
  $('co-done').hidden = false;
  $('co-check').hidden = true;
  if (Object.keys(o.fix).length === 1 && o.fix.logo) $('co-done').querySelector('p').textContent = "We're remaking your video with your new logo, then making the full-quality files. We'll email you the download link as soon as they're ready. Stripe has emailed you a receipt.";
  else if (Object.keys(o.fix).length) $('co-done').querySelector('p').textContent = "We're remaking your video with your new details, including the voice, then making the full-quality files. We'll email you the download link as soon as they're ready. Stripe has emailed you a receipt.";
  for (const v of data.videos) {
    if (!bought.has(v.id)) continue;
    v.paid = true;
    const el = document.querySelector(`.vid[data-id="${v.id}"]`);
    el.classList.add('is-paid');
    el.querySelector('.vid-info').insertAdjacentHTML('beforeend', '<div class="vid-buy"><span class="vid-paid">✓ Bought. We\'ll email your file.</span></div>');
  }
  // another order starts with a fresh page, so the prices and the set offer come from the server again
  pkgOn = false;
  $('pkg-wrap').hidden = $('deal').hidden = true;
  bar(); toCheckout();
  try { await call('pwGetOffer', { token, sessionId: id }); } catch (e) { /* the Stripe webhook records it too */ }
}

// The sticky bar (it steps aside while the checkout section is on screen).
function bar() {
  const P = data.offer, all = data.videos.length;
  const show = !paidNow && !coOnScreen && pkgOn && pkgOffScreen && scrolled;
  const el = $('bar');
  $('bar-title').textContent = `All ${all} commercials · ${money(P.now.pkg)}`;
  $('bar-sub').textContent = P.live ? `Save ${money(P.regular.pkg - P.now.pkg)}` : `About ${money(Math.round(P.now.pkg / all))} a video`;
  $('bar-set').textContent = 'Get the set';
  el.classList.toggle('show', show); el.setAttribute('aria-hidden', show ? 'false' : 'true');
  for (const x of el.querySelectorAll('button')) x.tabIndex = show ? 0 : -1;
}

// Coming back from Stripe's own page with the Back button can restore this page mid-checkout.
addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });

(async () => {
  if (!token) return missing();
  try {
    const ask = { token, sessionId: sessionId || undefined, preview: preview || undefined };
    let d, begun = window.PW_EARLY;   // index.html asks for the page's data before this file has even loaded
    for (let tries = 1; !d; tries++) {
      // a dropped connection used to show "We couldn't find this page": it is asked again twice first (2026-12-26)
      try { d = await call('pwGetOffer', ask, begun); }
      catch (e) { if (tries >= 3 || e.status === 'NOT_FOUND' || e.status === 'INVALID_ARGUMENT') throw e; await new Promise((r) => setTimeout(r, tries * 1500)); }
      begun = null;
    }
    if (sessionId) history.replaceState(null, '', window.PW_ID ? location.pathname : location.pathname + '?id=' + encodeURIComponent(token));
    render(d);
    watching.opened();
  } catch (e) { missing(); }
})();
