// Factory > Owl Tower > Quick review (the user, 2026-12-29: "I need to be able to approve them all very quickly").
// One screen a business: real pictures from its own ads, what the ads say, and the voice saying its name, number and website. Looks good and Remake
// do what they do in the list. The next business is loaded while this one is looked at.
//
// What differs between businesses is the name, number, website, logo, website picture, a few words on screen and the voice, so that is what is shown:
//   the last card, the number plate and logo, and their website on the phone   drawn by the ad's own player (ProfilePilot admin/timeline/?hold=...)
//   the end of the vertical ads                                                 admin/music/vertical.html?hold=end
//   the voice from "Call ..." to the end                                        the ad's own recording, cut by its saved times
// The other ads aren't shown, they are compared: compare() reads the files they play from and says so when one doesn't match.
// Looks good stays off until every picture is really on the screen. If one can't be shown, it is decided under Full ads.
const STORE = 'https://storage.googleapis.com/skillsprouts-f2787.firebasestorage.app/', PLAYER = 'https://profilepilot-e9d73.web.app/admin/timeline/';
const COMPOSITE = 'https://firebasestorage.googleapis.com/v0/b/skillsprouts-f2787.firebasestorage.app/o/';
import { AHEAD, FIRST_LOOK, esc, icon, openShell, seen } from './review-shell.js?v=2';

// ---------------------------------------------------------------- comparing
export const phoneKey = (v) => String(v || '').replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
export const siteKey = (v) => String(v || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/[/?#].*$/, '');
export const nameKey = (v) => String(v || '').toLowerCase().replace(/&/g, ' and ').replace(/[,\s]+(l\.?l\.?c\.?|inc\.?|incorporated|corp\.?|corporation|co\.?|ltd\.?|p\.?l\.?l\.?c\.?)\s*$/i, '').replace(/['’.]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
// Does this sentence say the name? Its first word that isn't "the" is enough: the voice may write "&" as "and", or leave off "LLC".
export function saysName(text, name) { const word = nameKey(name).split(' ').find((w) => w !== 'the'), said = nameKey(text); return !word || (' ' + said).includes(' ' + word) || said.replace(/ /g, '').includes(nameKey(name).replace(/ /g, '')); }

// ---------------------------------------------------------------- reading an ad
const getJson = async (url) => { const r = await fetch(url, { cache: 'no-store' }); if (!r.ok) throw new Error(`${r.status} ${url}`); return r.json(); };
const words = (doc) => { const d = new DOMParser().parseFromString(doc || '', 'text/html'); return (sel) => [...d.querySelectorAll(sel)].map((x) => x.textContent.trim()).filter(Boolean).join(' '); };
const tidy = (s) => { const t = String(s || '').replace(/\s+/g, ' ').trim(); return t && t === t.toUpperCase() ? t[0] + t.slice(1).toLowerCase() : t; };
const badge = (big, small) => { const t = (/^since$/i.test(small) ? [small, big] : [big, small]).filter(Boolean).join(' ').replace(/\b[A-Z]{4,}\b/g, (w) => (w === 'HVAC' ? w : w.toLowerCase())); return t[0] ? t[0].toUpperCase() + t.slice(1) : ''; };

// An ad record: the words are in it. All four widescreen ads are drawn from this one file.
export function fromRecord(r) {
  const g = r.graphics || [], plate = (g.find((x) => x.template === 'lower-third') || {}).params || {}, v = r.voice, base = STORE + 'records/';
  return { name: r.name, phone: r.phone, website: r.website, place: plate.subtitle || '', claims: g.map((x) => (x.template === 'badge' ? badge(x.params.big, x.params.small) : x.template === 'headline' ? tidy(x.params.text) : '')).filter(Boolean),
    voice: v ? { url: new URL(v.url, base).href, digits: v.digits, lines: (v.sentences || []).map((s) => ({ ...s, text: s.heard ? '' : s.text })) } : null };
}
// The older kind: a whole timeline, with the words inside its drawn graphics.
export function fromTimeline(t) {
  const g = (t.graphics || []).map((x) => ({ kind: x.template, w: words(x.doc) })), one = (kind, sel) => { const x = g.find((y) => y.kind === kind); return x ? x.w(sel) : ''; };
  const fire = (t.segments || []).flatMap((s) => s.overlays || []).map((o) => o.fire).filter((f) => f && Array.isArray(f.digits)).pop(), say = (t.audio || []).find((a) => /^narration/i.test(a.label || ''));
  return { name: one('lower-third', '.l1'), phone: one('contact-bug', '.l1'), website: one('contact-bug', '.l2'), place: one('lower-third', '.l2'),
    claims: g.map((x) => (x.kind === 'badge' ? badge(x.w('.bg'), x.w('.sm')) : x.kind === 'headline' ? tidy([...new DOMParser().parseFromString(t.graphics[g.indexOf(x)].doc, 'text/html').querySelectorAll('.w')].map((w) => w.textContent).join(' ')) : '')).filter(Boolean),
    voice: say ? { url: say.src, digits: fire ? fire.digits : null, lines: [] } : null, card: cardOf(t) };
}
// What the last card is made of. Two ads with the same files here end on the same picture.
const cardOf = (t) => { const s = (t.segments || []).at(-1) || {}; return JSON.stringify([s.src, s.ref || '', (s.overlays || []).map((o) => o.src)]); };
export function fromComposite(p) {
  const b = p.business || {}, a = (p.audio || []).find((x) => /voice|narrat/i.test(`${x.id} ${x.label} ${x.name}`)) || (p.audio || [])[0];
  return { name: b.name, phone: b.phone, website: b.website, place: '', claims: [], voice: a && a.src ? { url: a.src, digits: null, lines: [] } : null };
}

// A film made for the company (tree service, landscaping): its film.json says what is on screen (ProfilePilot ad-factory/film-ads.mjs).
const OWN_FILM = /^film-(lead-[a-z0-9-]+)$/, filmBase = (ad) => `${STORE}films/${ad.timeline.match(OWN_FILM)[1]}/`;
export function fromFilm(f, base) {
  const b = f.biz || {}, lines = (f.lines || []).map((l) => ({ start: l.from, end: l.to, text: l.text }));
  return { name: b.name, phone: b.phone, website: b.website, place: b.place || '', claims: f.claims || [], voice: f.voice ? { url: new URL(f.sound, base).href, digits: f.call == null ? null : [f.call + 0.01], lines } : null };
}

// The other ads of the set against the one that is shown. Returns what doesn't match, in words.
export async function compare(main, ads, read = getJson) {
  const wrong = [], check = (label, a) => {
    if (phoneKey(a.phone) !== phoneKey(main.phone)) wrong.push(`${label} shows the number ${a.phone || '(none)'}.`);
    if (siteKey(a.website) !== siteKey(main.website)) wrong.push(`${label} shows the website ${a.website || '(none)'}.`);
    if (nameKey(a.name) !== nameKey(main.name)) wrong.push(`${label} shows the name ${a.name || '(none)'}.`);
  };
  await Promise.all(ads.map(async (ad) => {
    const n = (ad.timeline.match(/-[pv](\d)/) || [, '1'])[1], own = OWN_FILM.test(ad.timeline), label = own ? ad.timeline.replace(/^film-lead-/, '') : ad.shape === 'tall' ? `Vertical ${n}` : `Widescreen ${n}`;
    try {
      if (own) { const f = await read(filmBase(ad) + 'film.json'); return check(`${String(f.title || ad.timeline).split(' · ')[0]}${ad.shape === 'tall' ? ' (vertical)' : ''}`, fromFilm(f, filmBase(ad))); }
      if (ad.shape === 'tall') { const v = await read(`${STORE}timelines/${encodeURIComponent(ad.timeline)}/vertical.json`), b = v.biz || {}; return check(label, { name: b.name, phone: b.phone, website: b.web }); }
      if (ad.mode === 'record') return;   // drawn from the same record as the one that is shown
      const t = fromTimeline(await read(`${STORE}timelines/${encodeURIComponent(ad.timeline)}/timeline.json`)); check(label, t);
      if (main.card && t.card !== main.card) wrong.push(`${label} ends on a different picture.`);
    } catch { wrong.push(`${label} couldn't be checked.`); }
  }));
  return wrong.sort();
}

// ---------------------------------------------------------------- the voice
let ctx = null;
export function unlock() { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume().catch(() => {}); } catch { ctx = null; } }   // inside the tap that opens the screen
// Where "Call <name> at" starts: the last pause before the first digit. Within a quarter of a second of the real place on the 27 ads whose times are known.
export function pauseBefore(data, rate, at) {
  const w = Math.round(rate * 0.02), level = []; for (let i = 0; i + w < data.length && i / rate < at; i += w) { let s = 0; for (let k = i; k < i + w; k += 4) s += data[k] * data[k]; level.push(Math.sqrt(s / (w / 4))); }
  const loud = [...level].sort((a, b) => a - b)[Math.floor(level.length * 0.95)] || 0;
  for (let i = Math.min(level.length - 1, Math.floor((at - 0.7) / 0.02)), quiet = 0; i >= 0; i--) { if (level[i] < loud * 0.06) quiet++; else { if (quiet >= 9) return (i + quiet + 1) * 0.02; quiet = 0; } }
  return 0;
}
async function loadVoice(fact, script) {
  const v = fact.voice; if (!v || !ctx) return null;
  const r = await fetch(v.url); if (!r.ok) throw new Error('voice ' + r.status);
  const buf = await ctx.decodeAudioData(await r.arrayBuffer()), timed = v.lines.length ? v.lines : [], first = Array.isArray(v.digits) ? v.digits.find((d) => typeof d === 'number') : null;
  const last = timed.filter((l) => first == null || l.start < first).at(-1), start = last && first != null ? last.start : first != null ? pauseBefore(buf.getChannelData(0), buf.sampleRate, first) : pauseBefore(buf.getChannelData(0), buf.sampleRate, buf.duration - 5);
  const text = (last && last.text) || (script || []).at(-1) || '', out = { buf, text, whole: [timed.length ? timed[0].start : 0, buf.duration], parts: [[Math.max(0, start - 0.08), buf.duration]], unnamed: false };
  // a last line without the name ("Call or text 412-..."): the line that does say it goes first
  if (text && !saysName(text, fact.name)) { const l = timed.find((x) => x.text && saysName(x.text, fact.name)); if (l) out.parts.unshift([Math.max(0, l.start - 0.08), l.end + 0.1]); else out.unnamed = true; }
  return out;
}

// ---------------------------------------------------------------- the screen
// items: the businesses to look at, as listTower gives them. closed({ approved }) is called once it is left and everything is saved.
export function openReview({ api, toast, errText, pageUrl, items, closed }) {
  const isForm = (x) => !!x.form || !x.email;   // the same rule as Looks good on the server: their form goes first when there is one
  const queue = [...items.filter(isForm), ...items.filter((x) => !isForm(x))], total = queue.length;
  const done = [], waits = new Set(), cards = new Map();   // done: approved here, newest last, for Undo
  let now = null, playing = null, over = false, sound = true, left = 0; try { sound = localStorage.pwReviewSound !== '0'; } catch {}
  const { root, $, deck, foot, big, undoFor } = openShell({ label: 'Quick review', tools: '<button class="pwq-i" data-q="sound"></button>', gone: leave,
    escape: () => { if (!root.querySelector('.pwq-pic.big') && big.hidden) return false; unzoom(); paint(); return true; } });

  // ---- one business
  const PICTURES = { end: 'The last card', corner: 'Number and logo', phone: 'Their website', tall: 'The vertical ads' };
  function build(x) {
    if (cards.has(x.id)) return cards.get(x.id);
    const el = document.createElement('section'), ads = (x.ads || []).filter((a) => !a.lang), c = { x, el, need: {}, facts: null, notes: null, voice: null, seenAt: 0, bad: '' }; cards.set(x.id, c);
    el.className = 'pwq-card'; el.inert = true;
    const wide = ads.find((a) => a.shape === 'wide' && /^lead-[a-z0-9-]+$/.test(a.timeline) && !/-p[2-4]$/.test(a.timeline)), tall = ads.find((a) => a.shape === 'tall' && /-v[1-4]$/.test(a.timeline)), comp = !wide && ads.find((a) => a.composite && !a.timeline),
      films = !wide && !comp ? ads.filter((a) => OWN_FILM.test(a.timeline || '')) : [], film = films.find((a) => a.shape === 'wide') || films[0], filmTall = film && films.find((a) => a !== film && a.shape === 'tall');
    const pics = wide ? ['end', 'corner', 'phone', ...(tall ? ['tall'] : [])] : comp ? ['end', 'corner'] : film ? ['end', 'corner', ...(filmTall ? ['tall'] : [])] : [];
    el.innerHTML = `<div class="pwq-name"><h2>${esc(x.business)}</h2><p><span>${esc([x.city, x.id].filter(Boolean).join(' · '))}</span> <i class="ab form">${isForm(x) ? 'Form' : 'Email'}</i></p><button class="pwo-btn" data-q="full">Full ads</button></div>
      <div class="pwq-notes" data-notes role="status"></div>
      <div class="pwq-pics${pics.length > 2 ? '' : ' few'}">${pics.map((k) => `<button class="pwq-pic ${k}" data-pic="${k}" aria-label="${comp && k === 'corner' ? 'Earlier in the ad' : PICTURES[k]}, larger"><span class="fr"></span><span class="wait">Loading</span></button>`).join('')}<div class="pwq-say"><b>On screen</b><ul data-claims></ul></div></div>
      <div class="pwq-voice"><button class="pwo-btn" data-q="play" disabled>${icon('play')}<span>Name</span></button><p data-line></p><button class="pwo-link" data-q="whole" hidden>Whole script</button></div>`;
    deck.append(el);
    const state = (k, s) => { if (c.need[k] === 'ok' && s !== 'ok') return; c.need[k] = s; const p = $(`[data-pic="${k}"]`, el); if (p) { p.classList.toggle('on', s === 'ok'); p.classList.toggle('bad', s === 'bad'); $('.wait', p).textContent = s === 'bad' ? 'Didn\'t load' : ''; } if (now === c) paint(); };
    for (const k of [...pics, 'facts']) c.need[k] = 'wait';
    if (!pics.length) { c.bad = 'These ads can\'t be shown as pictures.'; c.need.facts = 'bad'; }
    // the pictures
    if (wide) {
      const id = encodeURIComponent(wide.timeline), src = (k) => (k === 'tall' ? `${new URL('music/vertical.html', import.meta.url).href}?c=${encodeURIComponent(tall.timeline)}&hold=end` : `${PLAYER}?embed=1&presentation=1&hold=${k}&${wide.mode === 'record' ? 'rec' : 'c'}=${id}`);
      c.frames = pics.map((k) => { const f = document.createElement('iframe'); f.title = PICTURES[k]; f.tabIndex = -1; f.src = src(k); $(`[data-pic="${k}"] .fr`, el).append(f); return [f, k]; });
      c.timer = setTimeout(() => { for (const k of pics) if (c.need[k] === 'wait') state(k, 'bad'); }, 60000);
    }
    c.heard = (e) => { const hit = (c.frames || []).find(([f]) => f.contentWindow === e.source); if (hit && e.data && (e.data.pwHeld || e.data.pwGone)) state(hit[1], e.data.pwHeld ? 'ok' : 'bad'); };
    c.mounts = [];
    // a company's own film: the stills the factory saved with it
    if (film) for (const k of pics) { const ad = k === 'tall' ? filmTall : film; getJson(filmBase(ad) + 'film.json').then((f) => { const img = new Image(), u = (f.stills || {})[k === 'corner' ? 'corner' : 'end']; img.alt = PICTURES[k]; img.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:contain'; img.onload = () => state(k, 'ok'); img.onerror = () => state(k, 'bad'); if (!u) return state(k, 'bad'); img.src = new URL(u, filmBase(ad)).href; $(`[data-pic="${k}"] .fr`, el).append(img); }).catch(() => state(k, 'bad')); }
    if (comp) for (const k of pics) mountComposite(c, comp.composite, k, state);
    // the words, and the other ads against them
    c.ready = (async () => {
      let f;
      if (wide) f = wide.mode === 'record' ? fromRecord(await getJson(`${STORE}records/${id0(wide)}.json`)) : fromTimeline(await getJson(`${STORE}timelines/${id0(wide)}/timeline.json`));
      else if (comp) f = fromComposite(await getJson(`${COMPOSITE}${encodeURIComponent(`adPreviews/${comp.composite}/project.json`)}?alt=media`));
      else if (film) f = fromFilm(await getJson(filmBase(film) + 'film.json'), filmBase(film));
      else return;
      c.facts = f; const others = wide || film ? ads.filter((a) => a !== (wide || film) && a.timeline) : [], wrong = await compare(f, others), notes = [];
      if (nameKey(f.name) !== nameKey(x.business)) notes.push(`The ads say "${f.name}". On file it is "${x.business}".`);
      if (x.phone && phoneKey(f.phone) !== phoneKey(x.phone)) notes.push(`The ads show ${f.phone || 'no number'}. The number on file is ${x.phone}.`);
      if (siteKey(f.website) !== siteKey(x.id)) notes.push(`The ads show ${f.website || 'no website'}. Their site is ${x.id}.`);
      notes.push(...wrong); const unseen = ads.length - others.length - 1;
      if (unseen > 0) notes.push(`${unseen} more on the page ${unseen === 1 ? 'isn\'t' : 'aren\'t'} covered here. See Full ads.`);
      if (!f.voice) notes.push('There is no voice recorded.');
      c.notes = notes; c.all = others.length + 1; state('facts', 'ok');
      if (f.voice) try { c.voice = await loadVoice(f, x.script); if (c.voice && c.voice.unnamed) c.notes.push('The last line doesn\'t say the name. Play the whole script.'); } catch { c.voice = null; c.notes.push('The voice didn\'t load. Hear it in Full ads.'); }
      c.voiceDone = true; if (now === c) { paint(); if (sound && !over) say('parts'); }
    })().catch(() => state('facts', 'bad'));
    return c;
  }
  const id0 = (ad) => encodeURIComponent(ad.timeline);
  // An ad of another trade: the page's own layer player, put at the moment we want.
  function mountComposite(c, token, k, state) {
    const box = document.createElement('div'); $(`[data-pic="${k}"] .fr`, c.el).append(box); if (!window.PWPlayer) return state(k, 'bad'); c.mounts.push(PWPlayer.mount(box, token));
    const t0 = performance.now(), look = setInterval(() => {
      if (!box.isConnected || box.classList.contains('cp-fail') || performance.now() - t0 > 40000) { clearInterval(look); return state(k, 'bad'); }
      const bar = box.querySelector('.cp-scrub'), v = box.querySelector('video'); if (!box.classList.contains('cp-ready')) return;
      const at = k === 'end' ? Math.max(0, bar.max - 1.2) : Math.min(7, bar.max / 3); if (Math.abs(bar.value - at) > 0.11) { bar.value = at; bar.dispatchEvent(new Event('input')); return; }
      if (v.readyState >= 2 && !v.seeking) { clearInterval(look); setTimeout(() => state(k, 'ok'), 400); }
    }, 150);
  }
  const drop = (c) => { if (!c) return; clearTimeout(c.timer); cards.delete(c.x.id); for (const [f] of c.frames || []) f.src = 'about:blank'; c.el.remove(); };
  const finished = (c) => Object.values(c.need).every((s) => s !== 'wait') && (c.voiceDone || !c.facts || !c.facts.voice);
  const shown = (c) => !c.bad && Object.values(c.need).every((s) => s === 'ok');

  // ---- what is on the screen
  function paint() {
    $('[data-count]').textContent = now ? `${queue.length} to go` : ''; const b = $('[data-q="sound"]'); b.innerHTML = icon(sound ? 'sound' : 'mute'); b.setAttribute('aria-label', sound ? 'The name plays by itself. Turn off' : 'The name doesn\'t play by itself. Turn on');
    const l = done.at(-1); undoFor(l && `Looks good for ${l.business}`);
    if (!now) return;
    const c = now, bad = c.bad || Object.values(c.need).includes('bad'), ok = shown(c);
    if (c.facts) $('[data-claims]', c.el).innerHTML = [c.facts.place, ...c.facts.claims].filter((t, i, a) => t && a.findIndex((y) => y.toLowerCase() === t.toLowerCase()) === i).map((t) => `<li>${esc(t)}</li>`).join('');
    $('[data-notes]', c.el).innerHTML = [...(bad ? [`${c.bad || 'Something here didn\'t load.'} Decide in Full ads.`] : []), ...(c.notes || [])].map((t) => `<p class="pwo-warn">${esc(t)}</p>`).join('') || (c.notes ? `<p class="pwo-ok">${c.all > 1 ? `All ${c.all} ads have this name, number and website` : 'Name, number and website match what is on file'}</p>` : '<p class="soft">Checking the other ads</p>');
    const play = $('[data-q="play"]', c.el), v = c.voice; play.disabled = !v; play.innerHTML = icon(playing ? 'stop' : 'play') + `<span>${playing ? 'Stop' : 'Name'}</span>`; $('[data-q="whole"]', c.el).hidden = !v;
    $('[data-line]', c.el).textContent = v ? v.text || 'Name, number and website' : c.voiceDone || c.need.facts === 'bad' || (c.facts && !c.facts.voice) ? 'No voice to play' : 'Loading the voice';
    if (foot.dataset.mode !== 'say') { foot.dataset.mode = 'go'; foot.innerHTML = `<div class="pwq-acts"><button class="pwo-btn" data-q="remake">Remake</button><button class="pwo-btn" data-q="skip">Skip</button><button class="pwo-btn go" data-q="good"${ok ? '' : ' disabled'}>${ok ? 'Looks good' : bad ? 'Can\'t show it' : 'Loading'}</button></div>`; }
  }
  function show() {
    hush(); const x = queue[0]; for (const c of [...cards.values()]) if (!queue.slice(0, AHEAD + 1).includes(c.x)) drop(c);
    delete foot.dataset.mode; unzoom();
    if (!x) return end();
    now = build(x); for (const c of cards.values()) { c.el.classList.toggle('now', c === now); c.el.inert = c !== now; } seen(now); 
    paint(); if (sound && now.voice) say('parts'); ahead();
  }
  // the next ones load one at a time, after everything before them is in
  let aheadAt = 0; async function ahead() {
    const turn = ++aheadAt; for (const x of queue.slice(0, AHEAD + 1)) { if (turn !== aheadAt || over) return; const c = build(x); while (!finished(c)) { await new Promise((r) => setTimeout(r, 150)); if (turn !== aheadAt || over) return; } }
  }
  function end() {
    now = null; paint(); foot.innerHTML = ''; deck.innerHTML = `<section class="pwq-card now pwq-end"><h2>${left ? 'That\'s all of them, for now' : 'That\'s all of them'}</h2><p>${done.length ? `${done.length} ${done.length === 1 ? 'is' : 'are'} ready to pitch, ${done.filter(isForm).length} by contact form.` : 'Nothing was approved this time.'}${left ? ` ${left} skipped.` : ''}</p><button class="pwo-btn go" data-q="close">${done.some(isForm) ? 'Go to the forms' : 'Back to the Owl Tower'}</button></section>`;
  }

  // ---- the voice
  function hush() { if (playing) { for (const s of playing) { s.onended = null; try { s.stop(); } catch {} } playing = null; } }
  function say(what) {
    hush(); const v = now && now.voice; if (!v || !ctx) return; if (ctx.state !== 'running') ctx.resume().catch(() => {});
    let at = ctx.currentTime + 0.05; const list = (what === 'whole' ? [v.whole] : v.parts).map(([a, b]) => { const s = ctx.createBufferSource(); s.buffer = v.buf; s.connect(ctx.destination); s.start(at, a, b - a); at += b - a + 0.25; return s; });
    playing = list; list.at(-1).onended = () => { if (playing === list) { playing = null; paint(); } }; paint();
  }

  // ---- deciding
  // The next business shows at once; the answer is saved behind it. If saving fails, this one comes back to the front.
  const send = (x, work, back) => { const p = work().catch((e) => { toast(`${x.business}: ${errText(e)}`, true); back(); }).finally(() => waits.delete(p)); waits.add(p); return p; };
  const again = (x) => { if (over || queue.includes(x)) return; queue.unshift(x); const c = cards.get(x.id); if (c) drop(c); if (!now) deck.innerHTML = ''; show(); };
  let tapAt = 0;   // when the finger went down, not when a slow phone got to it
  const fresh = () => tapAt - now.seenAt < FIRST_LOOK;
  function good(full) {
    const c = now; if (!c || fresh() || !(full || shown(c))) return;
    const x = c.x, rec = Object.assign(x, { saved: null }); queue.shift(); done.push(rec);
    x.saved = send(x, () => api('approveVideos', { id: x.id, live: x.live }), () => { const i = done.lastIndexOf(rec); if (i >= 0) done.splice(i, 1); again(x); });
    show();
  }
  async function undo() {
    const x = done.pop(); if (!x) return; paint(); await x.saved; if (queue.includes(x)) return;   // saving it had failed, so it is back already
    await send(x, () => api('unapproveVideos', { id: x.id }).then(() => again(x)), () => { done.push(x); paint(); });
  }
  // a reason, and the start of the half that only you know: "The number is wrong" alone comes straight back as an alert, because the manager can't guess the right one
  const FIX = { 'The logo is hard to see': '', 'The name is said wrong': 'Say it like', 'The number is wrong': 'It should be', 'The website is wrong': 'It should be', 'The logo is wrong': 'It should' }, FIXES = Object.keys(FIX);
  const unfinished = (m) => /(Say it like|It should be|It should)[\s.]*($|The (logo|name|number|website) is )/.test(m);
  function ask() {
    hush(); foot.dataset.mode = 'say'; foot.innerHTML = `<div class="pwq-fix">${FIXES.map((t) => `<button class="pwo-chip" data-fix>${t}</button>`).join('')}</div><label>What should change?<textarea data-say rows="2" maxlength="600"></textarea></label>
      <p class="soft small">Making it again costs a few cents.</p><div class="pwq-acts"><button class="pwo-btn" data-q="keep">Never mind</button><button class="pwo-btn go" data-q="remake-go">Send to the factory</button></div>`;
    unzoom(); paint();
  }
  function remake() {
    const x = now.x, message = $('[data-say]').value.trim(); if (!message) return toast('Say what should change first.', true);
    if (unfinished(message)) { $('[data-say]').focus(); return toast('Finish the sentence, so the manager knows what is right.', true); }
    const reasons = FIXES.filter((t) => message.includes(t));   // watched: the manager is told that it had passed this one
    queue.shift(); send(x, () => api('queueJob', { id: x.id, type: 'produce', paid: true, confirmPaid: true, redo: [], message, watched: true, reasons }).then(() => toast(`${x.business} is back in the factory.`)), () => again(x)); delete foot.dataset.mode; show();
  }
  // ---- larger, and the full ads
  function unzoom() { for (const p of root.querySelectorAll('.pwq-pic.big')) p.classList.remove('big'); if (!big.hidden) { big.hidden = true; big.innerHTML = ''; } }
  function full() { hush(); big.hidden = false; big.innerHTML = `<iframe src="${esc(pageUrl(now.x.slug))}" title="${esc(now.x.business)}: their page" allow="autoplay; fullscreen" allowfullscreen></iframe><div class="pwq-acts"><button class="pwo-btn" data-q="back">Back</button><button class="pwo-btn" data-q="remake">Remake</button><button class="pwo-btn go" data-q="good-full">Looks good</button></div>`; paint(); }

  const DO = { close: () => history.back(), sound: () => { sound = !sound; try { localStorage.pwReviewSound = sound ? '1' : '0'; } catch {} if (sound) say('parts'); else hush(); paint(); }, undo, play: () => (playing ? (hush(), paint()) : say('parts')), whole: () => say('whole'),
    good: () => good(false), 'good-full': () => good(true), skip: () => { if (fresh()) return; queue.shift(); left++; show(); }, remake: ask, keep: () => { delete foot.dataset.mode; paint(); }, 'remake-go': remake, full, back: () => { unzoom(); paint(); } };
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-q],[data-pic],[data-fix]'); if (!b || b.disabled) { if (e.target.closest('.pwq-pic')) unzoom(); return; } if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
    if (b.dataset.pic) { const on = b.classList.contains('big'); unzoom(); if (!on) b.classList.add('big'); return; }
    if ('fix' in b.dataset) { const t = $('[data-say]'); const half = FIX[b.textContent]; t.value = [t.value.trim(), b.textContent + '.', half].filter(Boolean).join(' ') + (half ? ' ' : ''); b.disabled = true; if (half) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } return; }
    tapAt = e.timeStamp; DO[b.dataset.q](b);
  });
  const heard = (e) => { for (const c of cards.values()) c.heard(e); }, hide = () => { if (document.hidden) { hush(); if (now) paint(); } };
  async function leave() {
    if (over) return; over = true; hush(); removeEventListener('message', heard); document.removeEventListener('visibilitychange', hide);
    for (const c of [...cards.values()]) drop(c); await Promise.all([...waits]); closed({ approved: done.length });
  }
  addEventListener('message', heard); document.addEventListener('visibilitychange', hide);
  show();
}
