// A prospect's page: <site>/<slug> (readable, e.g. /bison-plumbing; 404.html loads this page there and sets
// window.PW_ID) or the older /watch/?id=<token>. Their commercials in two groups (4 widescreen, 4 vertical), each
// previewed in the composite player (player.js: layers, nothing rendered yet), single and package prices, and the
// introductory offer (20% off for the 14 days of the email campaign: first email on day 0, follow-ups on days 3, 7
// and 13; the day-13 email is the "last chance" one).
//
// Everything comes from, and checkout goes through, two Firebase functions on ProfilePilot's project
// (functions/pocketwatch.js there): pwGetOffer (page data, prices worked out on the server) and pwCheckout (makes the
// Stripe Checkout session). Payment is Stripe's embedded form in the #checkout section at the bottom of this page.
// After paying, pwGetOffer is called with the session id, the order is recorded (the Stripe webhook records it too),
// and we render the videos and email the download link (they are not ready the moment the payment goes through).
// The form is simply there (no button to open it): it holds the picked videos, or the full set when nothing is picked.
// It is made when the buyer scrolls near it, so a page that is only glanced at (or fetched by an email scanner) doesn't
// create a Stripe session. A session's contents are fixed, so a change of order replaces the form.
// If Stripe.js can't load, there is a button to Stripe's own checkout page instead.
// Publishable key, safe in public code (same account as ProfilePilot's js/stripe-config.js).
const STRIPE_KEY = 'pk_live_51U7g0q25dTAGrbc02SiAnZsrhQdT5MtBvNGjSqc8kuFYaMfkEh3REoXSWyzp7EYNjJ3fmz8gJVvPmohr1yYPpluC008ypv2MKo';
const API = 'https://us-central1-skillsprouts-f2787.cloudfunctions.net/';

const TIMELINE_PLAYER = 'https://profilepilot-e9d73.web.app/admin/timeline/';
// the timeline player in its frame asks this page for two things (2026-12-03): pause the other ads when one starts, and
// make its frame fill the screen where the phone has no full-screen mode for it (iPhone)
window.addEventListener('message', (e) => {
  if (e.origin !== new URL(TIMELINE_PLAYER).origin || !e.data || typeof e.data !== 'object') return;
  const frames = [...document.querySelectorAll('.vid-tl iframe')], f = frames.find((x) => x.contentWindow === e.source);
  if (!f) return;
  if (e.data.pwPlay) {
    for (const x of frames) if (x !== f) { try { x.contentWindow.postMessage({ pwPause: true }, '*'); } catch (err) {} }
    if (window.PWPlayer && PWPlayer.pauseAll) PWPlayer.pauseAll();
  }
  if ('pwFs' in e.data) { const on = !!e.data.pwFs; f.parentElement.classList.toggle('vid-tl-fs', on); document.documentElement.classList.toggle('vid-fs-open', on); }
});
const $ = (id) => document.getElementById(id);
const money = (n) => '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(Math.round(n * 100) / 100) ? 0 : 2, maximumFractionDigits: 2 });
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const params = new URLSearchParams(location.search);
const token = (window.PW_ID || params.get('id') || '').replace(/[^A-Za-z0-9_-]/g, '');
const sessionId = (params.get('session_id') || '').replace(/[^A-Za-z0-9_]/g, '');
const preview = params.get('preview') === '1';   // the admin looking: not counted as a visit
const picked = new Set();   // videos ticked to buy together
let data = null, pkgOn = false, pkgOffScreen = false, scrolled = false, coOnScreen = false;
let wantSet = false;          // "get the set" was pressed
let form = null;              // the mounted Stripe form
let run = 0;                  // goes up whenever the form is closed, so a slow answer for an old order is dropped
let formKey = '';             // the order the form (shown or loading) is for
let near = false, typed = false, paidNow = false, stripeJs = null, timer = 0;
let opening = Promise.resolve();   // Stripe allows one form at a time, so they are made one after another

// Firebase callable functions over plain fetch (no SDK needed): POST {data}, answer {result} or {error}.
async function call(name, data) {
  const r = await fetch(API + name, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) { const e = new Error((j.error && j.error.message) || 'Something went wrong.'); e.status = j.error && j.error.status; throw e; }
  return j.result;
}

function missing() { $('loading').hidden = true; $('app').hidden = true; $('missing').hidden = false; }

// the discount as shown, worked out from the prices the server sent (they're set in the admin panel)
const off = (P) => Math.round((1 - P.now.single / P.regular.single) * 100);

function card(v, live, P) {
  const el = document.createElement('article');
  el.className = 'vid ' + v.shape + (v.paid ? ' is-paid' : '');
  el.dataset.id = v.id;
  el.innerHTML = `
    ${v.timeline
      // a timeline ad plays in ProfilePilot's player (customer mode), so there is one player for it and the admin
      ? `<div class="vid-tl"><iframe src="${TIMELINE_PLAYER}?embed=1&c=${encodeURIComponent(v.timeline)}" title="${esc(v.title || 'Commercial')}" allow="autoplay; fullscreen" allowfullscreen loading="lazy"></iframe></div>`
      : `<div class="vid-frame ${v.shape}">${v.composite ? '' : `<div class="vid-soon"><span>Preview coming soon</span></div>`}</div>`}
    <div class="vid-info">
      <h3>${esc(v.title || 'Commercial')}${v.lang ? ` <span>· ${esc(v.lang)}</span>` : ''}</h3>
      <p class="vid-use">${v.shape === 'tall' ? 'Vertical 9:16' : 'Widescreen 16:9'}</p>
      <div class="vid-buy">
        ${v.paid
          ? `<span class="vid-paid">✓ Bought. We'll email your file.</span>`
          : `<p class="price small">${live ? `<s>${money(P.regular.single)}</s> ` : ''}<strong>${money(P.now.single)}</strong></p>
             <button type="button" class="btn btn-ghost btn-small pick" data-pick="${esc(v.id)}" aria-pressed="false" aria-label="Select ${esc(v.title || 'this commercial')} (${v.shape === 'tall' ? 'vertical' : 'widescreen'}), ${money(P.now.single)}">Select</button>`}
      </div>
      ${live && !v.paid ? `<p class="vid-left">${off(P)}% off ends in <span class="clock"></span></p>` : ''}
    </div>`;
  if (v.composite && !v.timeline) PWPlayer.mount(el.querySelector('.vid-frame'), v.composite);
  return el;
}

// Every page shows 4 widescreen and 4 vertical commercials (the user, 2026-12-02): slots the prospect doesn't have yet are
// filled with placeholders that look and price like the rest ("Preview coming soon"). They aren't on the server, so a
// checkout never sends their ids (see openForm); the full set is charged by the server as usual.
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
  d.videos = fillSlots(d.videos || []);
  const P = d.offer, live = P.live, end = P.end ? new Date(P.end) : null;
  const vids = d.videos || [], wide = vids.filter((v) => v.shape !== 'tall'), tall = vids.filter((v) => v.shape === 'tall');
  const anyPaid = vids.some((v) => v.paid), unpaid = vids.filter((v) => !v.paid);
  document.title = `Commercials for ${d.business} · Pocket Watch Studio`;
  $('thanks').hidden = !d.justPaid;
  // Pete and Ross are only in the plumber commercial (a video with a timeline), so other trades never see their names
  $('plumber-rights').hidden = !vids.some((v) => v.timeline);
  $('pkg-clock').hidden = $('bar-clock').hidden = !live;

  for (const x of document.querySelectorAll('.off-pct')) x.textContent = off(P);
  // the offer box (the end time comes from the server, which is what decides the price). It ends at midnight Hawaii
  // time, so the last day is named in Hawaii time too (elsewhere in the U.S. that is the same calendar day).
  $('deal').hidden = !(live && end && unpaid.length);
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

  // the package: everything on the page, only while nothing has been bought one by one
  data = d; pkgOn = vids.length >= 2 && !anyPaid;
  checks();
  $('pkg-wrap').hidden = !pkgOn;
  if (pkgOn) {
    $('pkg-title').textContent = `All ${vids.length} commercials`;
    $('pkg-desc').textContent = wide.length && tall.length ? `Every commercial on this page: ${wide.length} widescreen and ${tall.length} vertical, in one checkout.` : 'Every commercial on this page, in one checkout.';
    $('pkg-list').innerHTML = [wide.length && `${wide.length} × widescreen`, tall.length && `${tall.length} × vertical`, 'Full-quality files', 'Yours to keep', 'Exclusive local rights to the characters'].filter(Boolean).map((x) => `<li>${x}</li>`).join('');
    $('pkg-now').textContent = money(P.now.pkg);
    const oneByOne = P.now.single * vids.length, saved = oneByOne - P.now.pkg;
    // during the offer the crossed-out price is the set's own regular price, so it reads $349 to $279.20
    $('pkg-was').textContent = live ? money(P.regular.pkg) : saved > 0 ? money(oneByOne) : '';
    $('pkg-each').textContent = `About ${money(Math.round(P.now.pkg / vids.length))} a video instead of ${money(P.now.single)}`;
    $('pkg-save').textContent = live ? `You save ${money(P.regular.pkg - P.now.pkg)} on the full set.` : saved > 0 ? `You save ${money(saved)} over buying them one at a time.` : '';
  }
  // under each group: what the same video costs inside the set
  for (const tip of ['wide-tip', 'tall-tip']) {
    $(tip).hidden = !pkgOn;
    if (pkgOn) $(tip).innerHTML = `Select the ones you want, or <button type="button" class="linkbtn" data-buy="package">get all ${vids.length} for ${money(P.now.pkg)}</button> (about ${money(Math.round(P.now.pkg / vids.length))} each).`;
  }

  for (const [list, box, group] of [[wide, 'vids-wide', 'g-wide'], [tall, 'vids-tall', 'g-tall']]) {
    $(group).hidden = !list.length; $(box).innerHTML = '';
    for (const v of list) $(box).appendChild(card(v, live, P));
  }
  if (countdown) countdown();
  for (const b of document.querySelectorAll('[data-buy]')) b.addEventListener('click', () => { wantSet = true; goPay(); });
  for (const b of document.querySelectorAll('[data-pick]')) b.addEventListener('click', () => toggle(b));
  $('bar-picks').addEventListener('click', () => { wantSet = false; goPay(); });
  // clicking into Stripe's frame is the only sign the page gets that someone started filling it in
  addEventListener('blur', () => { if ($('co-form').contains(document.activeElement)) typed = true; });

  // nothing left to buy: no checkout section
  $('checkout').hidden = !unpaid.length;
  document.querySelector('.w-secure').hidden = !unpaid.length;
  new IntersectionObserver(([en]) => { coOnScreen = en.isIntersecting; bar(); }).observe($('checkout'));

  // the sticky bar: the picks and what the set would cost; with nothing picked, the set once they scroll, while its
  // card is off screen (never on first load, so nothing covers the videos)
  document.body.classList.add('has-bar');
  if (pkgOn) new IntersectionObserver(([en]) => { pkgOffScreen = !en.isIntersecting; bar(); }).observe($('pkg'));
  if (pkgOn) addEventListener('scroll', () => { const s = scrollY > 200; if (s !== scrolled) { scrolled = s; bar(); } }, { passive: true });
  $('loading').hidden = true; $('app').hidden = false;

  // the full set is selected and its checkout is open as soon as the page loads (the user, 2026-12-02)
  near = !!unpaid.length;
  refresh();
}

function toggle(b) {
  const id = b.dataset.pick, on = !picked.has(id);
  if (on) picked.add(id); else picked.delete(id);
  b.setAttribute('aria-pressed', String(on)); b.textContent = on ? '✓ Selected' : 'Select';
  b.closest('.vid').classList.toggle('is-picked', on);
  wantSet = false;
  changed();
}

function changed() { refresh(); bar(); }

// "Website is correct" / "Phone number is correct": unticked opens a box for the right one. The same checks as the server
// (functions/pocketwatch.js). Payment waits until what's typed is usable.
const usable = {
  website: (v) => { const d = v.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split(/[/?#]/)[0]; return d.length <= 60 && /^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/.test(d) ? d : ''; },
  phone: (v) => { const d = v.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, ''); return /^[2-9]\d{2}[2-9]\d{6}$/.test(d) ? d : ''; },
};
const KINDS = { website: 'website address', phone: 'phone number' };
function corrections() {
  const send = {}, missing = [];
  for (const k of Object.keys(KINDS)) {
    if (!data[k] || $('ok-' + k).checked) continue;
    const v = usable[k]($('fix-' + k).value);
    if (v) send[k] = v; else missing.push(KINDS[k]);
  }
  return { send, missing };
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
      $('co-fix-note').hidden = Object.keys(KINDS).every((x) => !data[x] || $('ok-' + x).checked);
      if (!ok.checked) input.focus();
      refresh();
    };
    input.oninput = () => refresh();
  }
  $('co-check').hidden = !any;
}

// What the form is for: the picks, or the full set when it was asked for or nothing is picked. When the picks cost as
// much as the set or more, it is the set (the server charges the set price then too, so nobody pays more for fewer videos).
function order() {
  const P = data.offer.now, vids = data.videos, picks = vids.filter((v) => picked.has(v.id) && !v.paid);
  const asSet = pkgOn && (wantSet || !picks.length || picks.length * P.single >= P.pkg);
  const count = asSet ? vids.length : picks.length;
  const total = asSet ? P.pkg : Math.round(P.single * 100) * picks.length / 100;
  const title = asSet ? `All ${count} commercials` : count === 1 ? picks[0].title || 'Commercial' : `${count} commercials`;
  return { asSet, picks, count, total, title, key: asSet ? 'set' : picks.map((v) => v.id).join() };
}

// the line above the form: what it is for, and the other choice
function heading(o) {
  const P = data.offer.now, n = o.picks.length, mine = Math.round(P.single * 100) * n / 100;
  // the set's card shows it is the one selected
  const setOn = pkgOn && o.asSet;
  $('pkg').classList.toggle('is-picked', setOn);
  $('pkg-btn').textContent = setOn ? '✓ Selected' : 'Get the full set';
  $('pkg-btn').setAttribute('aria-pressed', String(setOn));
  $('co-empty').hidden = !!o.count;
  $('co-head').hidden = !o.count;
  if (!o.count) return;
  $('co-head-title').textContent = o.title;
  $('co-head-sum').textContent = money(o.total);
  const nudge = $('co-nudge'), link = (text, set) => {
    nudge.innerHTML = '<button type="button" class="linkbtn"></button>';
    nudge.firstChild.textContent = text;
    nudge.firstChild.addEventListener('click', () => { wantSet = set; changed(); });
  };
  nudge.textContent = '';
  if (!pkgOn) return;
  if (!o.asSet) { link(`Get all ${data.videos.length} for ${money(P.pkg)}`, true); nudge.append(` (${money(P.pkg - o.total)} more)`); }
  else if (!n) nudge.textContent = 'Or select videos above to buy only those.';
  else if (mine < P.pkg) link(`Buy only my ${n === 1 ? 'pick' : n + ' picks'} (${money(mine)})`, false);
  else nudge.textContent = `Less than your ${n} picks cost one by one.`;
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
  if (key && !fix.missing.length && key === formKey) return;
  closeForm();
  if (!o.count || !near) return;
  $('co-status').hidden = false;
  if (fix.missing.length) { $('co-status').textContent = `Enter the correct ${fix.missing.join(' and ')} to continue to payment.`; return; }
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
  const real = o.picks.filter((v) => !v.slot).map((v) => v.id);   // placeholder slots aren't on the server
  const what = { ...(o.asSet || !real.length ? { item: 'package' } : { items: real }), ...o.fix };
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

// the "get the set" and "buy these" buttons: set the order and take them to the form
function goPay() {
  if (!paidNow) { near = true; changed(); }
  toCheckout();
}

// Paid, without leaving the page: thank them here, mark what they bought, and record the order.
async function done(id, o) {
  paidNow = true;
  const bought = new Set(o.asSet ? data.videos.map((v) => v.id) : o.picks.map((v) => v.id));
  closeForm();
  $('co-head').hidden = $('co-empty').hidden = $('co-note').hidden = $('co-title').hidden = $('co-send').hidden = true;
  $('co-done').hidden = false;
  $('co-check').hidden = true;
  if (Object.keys(o.fix).length) $('co-done').querySelector('p').textContent = "We're remaking your video with your new details, including the voice, then making the full-quality files. We'll email you the download link as soon as they're ready. Stripe has emailed you a receipt.";
  for (const v of data.videos) {
    if (!bought.has(v.id)) continue;
    v.paid = true;
    const el = document.querySelector(`.vid[data-id="${v.id}"]`);
    el.classList.remove('is-picked'); el.classList.add('is-paid');
    el.querySelector('.vid-buy').innerHTML = '<span class="vid-paid">✓ Bought. We\'ll email your file.</span>';
    const left = el.querySelector('.vid-left'); if (left) left.remove();
  }
  // another order starts with a fresh page, so the prices and the set offer come from the server again
  pkgOn = false;
  $('pkg-wrap').hidden = $('deal').hidden = $('wide-tip').hidden = $('tall-tip').hidden = true;
  for (const b of document.querySelectorAll('[data-pick]')) b.hidden = true;
  picked.clear(); bar(); toCheckout();
  try { await call('pwGetOffer', { token, sessionId: id }); } catch (e) { /* the Stripe webhook records it too */ }
  if (data.videos.some((v) => !v.paid)) {
    const again = document.createElement('button');
    again.type = 'button'; again.className = 'btn btn-ghost btn-small'; again.textContent = 'Buy more videos';
    again.addEventListener('click', () => location.reload());
    $('co-done').appendChild(again);
  }
}

// The sticky bar's words and buttons (it steps aside while the checkout section is on screen). When the picks cost as
// much as the set or more, only the set is offered.
function bar() {
  const P = data.offer.now, n = picked.size, total = n * P.single, all = data.videos.length;
  const better = pkgOn && total >= P.pkg, show = !paidNow && !coOnScreen && (n > 0 || (pkgOn && pkgOffScreen && scrolled));
  const el = $('bar'), picks = $('bar-picks'), set = $('bar-set'), meter = $('bar-meter');
  if (!n) { $('bar-title').textContent = `All ${all} commercials · ${money(P.pkg)}`; $('bar-sub').textContent = `Save ${money(Math.max(0, all * P.single - P.pkg))} over one at a time`; }
  else if (better) { $('bar-title').textContent = `Get all ${all} for ${money(P.pkg)}`; $('bar-sub').textContent = `Less than the ${money(total)} your ${n} picks cost on their own`; }
  else {
    $('bar-title').textContent = `${n} selected · ${money(total)}`;
    $('bar-sub').textContent = pkgOn ? `${money(P.pkg - total)} more gets all ${all}` : 'One checkout';
  }
  picks.hidden = !n || better; picks.textContent = `Buy ${n === 1 ? 'this one' : 'these ' + n}`;
  set.hidden = !pkgOn; set.textContent = better ? `Get all ${all}` : `All ${all} · ${money(P.pkg)}`;
  meter.hidden = !pkgOn || !n; meter.firstElementChild.style.width = Math.min(100, (total / P.pkg) * 100) + '%';
  el.classList.toggle('show', show); el.setAttribute('aria-hidden', show ? 'false' : 'true');
  for (const x of el.querySelectorAll('button')) x.tabIndex = show ? 0 : -1;
}

// Coming back from Stripe's own page with the Back button can restore this page mid-checkout.
addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });

(async () => {
  if (!token) return missing();
  try {
    const d = await call('pwGetOffer', { token, sessionId: sessionId || undefined, preview: preview || undefined });
    if (sessionId) history.replaceState(null, '', window.PW_ID ? location.pathname : location.pathname + '?id=' + encodeURIComponent(token));
    render(d);
  } catch (e) { missing(); }
})();
