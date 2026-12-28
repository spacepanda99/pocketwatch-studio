// FILM ADS IN PRODUCTION (the user, 2026-12-23): the papercraft films (film/, drawn live) listed beside the clay ads on Creative > Production.
// Each film is a horizontal video with a number inside its industry, and every spoken sentence has a number and its own Play button, so
// "redo sentence 2 in tree service horizontal video 1" points at exactly one recording. The words and times come from the film's own
// client/client.json. A sentence recorded more than once shows its takes (film.json "takes"): picking one plays it and saves it for everywhere the film plays; the look is saved by pwAdmin saveAdLook to timelines/film-<name>/look.json, which film/player.js reads everywhere it plays.
const FILM = (name) => `/film/${name}/`;
export const filmId = (ad) => 'film-' + ad.film;
const SIGNS = [['openingWords', 'Opening words'], ['nameSign', 'Business name sign'], ['contactSign', 'Phone and website sign'], ['logoSign', 'Logo sign'], ['badges', 'Badges']];
const COLOURS = [['', 'Green · default'], ['blue', 'Blue'], ['red', 'Red'], ['charcoal', 'Charcoal']];

// REGION (the user, 2026-12-26): every film card has a Region menu. It shows the film with another view out of the window (film.json "regions", pictures in film/regions/),
// here only, so nothing changes for anyone else; a link can carry the same pick as &region=<id>. A film with one view so far shows the menu with that one.
export const filmCard = (ad, name, esc) => `<div class="card" data-film-card="${esc(ad.film)}"><div class="film-head"><p style="font-size:1.15rem;font-weight:600;margin:0">${esc(name)}</p>
  <label class="film-region small">Region <select data-region disabled><option>Loading…</option></select></label></div>
  <div class="vid-tl film${ad.tall ? ' tall' : ''}"><iframe data-ad-frame="${esc(ad.id)}" data-src="/film/?c=${encodeURIComponent(ad.film)}&full=1" title="${esc(name)}" allow="autoplay; fullscreen" allowfullscreen></iframe>
    <button type="button" class="vid-cover" data-cover aria-label="Play ${esc(name)}"><img alt="" loading="lazy" hidden><span></span></button></div>
  <details class="film-sent"><summary>Sentences</summary>
  <ol class="film-lines" data-lines><li class="small soft">Loading…</li></ol></details>
  <details class="ad-det" data-ad="${esc(ad.id)}"><summary>Details</summary><div class="ad-det-body"></div></details></div>`;

export const filmLookHtml = (film, esc, pct, vols) => (look) => {
  const opt = (list, cur) => list.map(([v, t]) => `<option value="${esc(v)}"${v === (cur || '') ? ' selected' : ''}>${esc(t)}</option>`).join('');
  const music = (film.music || []).map((m, i) => [i ? m.id : '', m.name + (i ? '' : ' · default')]).concat([['none', 'No music']]);
  return `<label>Music<select data-k="music">${opt(music, look.music)}</select></label>
    ${film.soundOnly ? '' : `<label>Truck and sign colour<select data-k="colour">${opt(COLOURS, look.colour)}</select></label>
    <label>Phone number effect<select data-k="phoneFx">${opt([['', 'Hop (each digit as it is said) · default'], ['none', 'None']], look.phoneFx)}</select></label>
    <label>Website effect<select data-k="webFx">${opt([['', 'Hop (letters left to right) · default'], ['none', 'None']], look.webFx)}</select></label>
    ${SIGNS.map(([k, t]) => `<label>${t}<select data-k="${k}">${opt([['', 'Show · default'], ['off', 'Hide']], look[k])}</select></label>`).join('')}`}
    ${vols.map(([k, t]) => `<label>${t}: <b data-out="${k}">${pct(look[k])}%</b><input type="range" min="0" max="200" step="10" value="${pct(look[k])}" data-k="${k}"></label>`).join('')}`;
};

// ---- talking to the player in the frame ----
const frames = new Map();   // the frame's element -> { ready, ask, active, paint }
const post = (f, m) => f.contentWindow?.postMessage(m, location.origin);
addEventListener('message', (e) => {
  if (e.origin !== location.origin || !e.data || typeof e.data !== 'object') return;
  for (const [f, s] of frames) {
    if (!f.isConnected) { frames.delete(f); continue; }
    if (f.contentWindow !== e.source) continue;
    if (e.data.pwReady) { s.ready = true; if (s.picks) post(f, { pwTakes: s.picks }); if (s.ask) { post(f, s.ask); s.ask = null; } }
    if ('pwSegmentEnd' in e.data && e.data.pwSegmentEnd === s.ask_n) { s.active = 0; s.paint(); if (document.fullscreenElement === f) document.exitFullscreen(); }
  }
});
const stopped = (f) => { const s = frames.get(f); if (s) { s.ready = false; s.ask = null; s.active = 0; s.paint(); } };
const cover = (f, on) => { const c = f.parentElement.querySelector('[data-cover]'); if (c) c.hidden = !on; };
export function loadFrame(f) { if (f.dataset.on) return; f.dataset.on = '1'; cover(f, false); if (f.hasAttribute('src')) f.contentWindow?.location.replace(f.dataset.src); else f.src = f.dataset.src; }
export function dropFrame(f) { if (!f.dataset.on) return; delete f.dataset.on; stopped(f); f.contentWindow?.location.replace('about:blank'); cover(f, true); }
// only one film player runs at a time: the others go back to their cover, or are just paused while their card is open
function startFilm(f) {
  for (const o of document.querySelectorAll('[data-film-card] iframe[data-on]')) if (o !== f) { if (o.closest('.card').querySelector('details[open]')) post(o, { pwPause: true }); else dropFrame(o); }
  loadFrame(f);
}
export function reloadFilm(card) { const f = card.querySelector('iframe'); if (!f.dataset.on) return; stopped(f); f.contentWindow.location.reload(); }
export const tellFilm = (card, look) => { const f = card.querySelector('iframe'), picks = frames.get(f)?.picks; post(f, { pwLook: { ...look, ...(picks ? { takes: { ...picks } } : {}) } }); };   // the takes always come from the numbered list

const LOOKS = 'https://storage.googleapis.com/skillsprouts-f2787.firebasestorage.app/timelines/';
const json = async (u, o) => { const r = await fetch(u, o); if (!r.ok) throw new Error('not there'); return r.json(); };
let asks = 0;   // every press gets its own number, so the end of an earlier one can't stop the button of a newer one
export async function setupFilm(card, ad, esc, api) {
  const f = card.querySelector('iframe'), list = card.querySelector('[data-lines]'), s = { ready: false, ask: null, ask_n: 0, active: 0, picks: null, paint() {} };
  frames.set(f, s);
  const tap = card.querySelector('[data-cover]');
  tap.onclick = () => { s.ask = { pwSegment: { n: s.ask_n = ++asks, from: 0, to: 1e9 } }; startFilm(f);   // one press does it all (2026-12-28): fill the screen, show the loading watch (no second button), then play
    f.requestFullscreen?.().catch(() => {});
    f.addEventListener('load', () => { if (s.ask) f.contentDocument?.body.classList.add('waiting'); }, { once: true }); };
  card.querySelector('.ad-det').addEventListener('toggle', (e) => { if (e.target.open) loadFrame(f); });   // Details change the look, so the player has to be there
  let lines, film, saved; try {
    [film, saved] = await Promise.all([json(FILM(ad.film) + 'film.json', { cache: 'no-cache' }), json(`${LOOKS}${filmId(ad)}/look.json?t=${Date.now()}`, { cache: 'no-store' }).catch(() => ({}))]);
    ({ lines } = await json(FILM(ad.film) + film.page.replace(/[^/]*$/, '') + 'client/client.json'));   // beside the film's own page (film.json says where; it moves with every version)
  } catch { list.innerHTML = '<li class="small soft">Could not load the sentences. Refresh the page to try again.</li>'; return; }
  const takes = film.takes || {}, pick = {}; for (const [n, t] of Object.entries(takes)) pick[n] = t.list.some((x) => x.id === saved.takes?.[n]) ? saved.takes[n] : t.made;
  const rs = film.regions || [], sel = card.querySelector('[data-region]');
  sel.innerHTML = rs.length ? rs.map((r, i) => `<option value="${esc(i ? r.id : '')}">${esc(r.name)}</option>`).join('') : '<option>As made (one region so far)</option>'; sel.disabled = rs.length < 2;
  const picture = tap.querySelector('img'), showPoster = () => { const p = (rs.find((r) => r.id === sel.value) || film).poster; if (p) { picture.src = FILM(ad.film) + p; picture.hidden = false; } };
  showPoster();
  sel.onchange = () => { stopped(f); f.dataset.src = `/film/?c=${encodeURIComponent(ad.film)}&full=1${sel.value ? '&region=' + encodeURIComponent(sel.value) : ''}`; if (f.dataset.on) f.src = f.dataset.src; showPoster(); };
  if (Object.keys(pick).length) s.picks = pick;   // sent when the player is ready, in case a take was picked before then
  const line = (n) => takes[n]?.list.find((x) => x.id === pick[n]) || lines[n - 1];   // the picked take's own times
  list.innerHTML = lines.map((l, i) => `<li data-n="${i + 1}"><button type="button" class="btn ghost" data-seg="${i + 1}"></button><b class="film-n">${i + 1}</b>
    <span>${esc(l.text)} <span class="small soft" data-time></span>${takes[i + 1] ? `<span class="film-takes" role="group" aria-label="Takes of sentence ${i + 1}">${takes[i + 1].list.map((t) => `<button type="button" data-take="${t.id}" title="${esc(t.note || '')}">${esc(t.name)}</button>`).join('')}<span class="small soft" data-said role="status"></span></span>` : ''}</span></li>`).join('');
  s.paint = () => { for (const li of list.children) { const n = +li.dataset.n, on = n === s.active, b = li.querySelector('[data-seg]'), l = line(n); li.querySelector('[data-time]').textContent = `${l.from.toFixed(1)}–${l.to.toFixed(1)} s`;
    for (const k of li.querySelectorAll('[data-take]')) k.setAttribute('aria-pressed', +k.dataset.take === pick[n]); li.classList.toggle('on', on); b.textContent = on ? 'Stop' : 'Play'; b.setAttribute('aria-label', `${on ? 'Stop' : 'Play'} sentence ${n}`); } };
  s.paint();
  // one save at a time, always of the newest pick
  let saving = Promise.resolve(); const kept = { ...pick };
  const save = (n) => {
    const said = list.querySelector(`li[data-n="${n}"] [data-said]`), id = pick[n]; said.textContent = 'Saving…';
    saving = saving.then(async () => { if (pick[n] !== id) return;
      try { await api('saveAdLook', { id: filmId(ad), look: { takes: { [n]: id } } }); kept[n] = id; if (pick[n] === id) said.textContent = 'Saved. This take now plays everywhere.'; }
      catch (e) { if (pick[n] === id) { pick[n] = kept[n]; if (s.ready) post(f, { pwTakes: { [n]: kept[n] } }); s.active = 0; s.paint(); said.textContent = 'Not saved: ' + (e.message || e); } } });
  };
  list.onclick = (e) => {
    const k = e.target.closest('[data-take]'), b = k || e.target.closest('[data-seg]'); if (!b) return; const n = +b.closest('li').dataset.n;
    if (k) { const id = +k.dataset.take, changed = pick[n] !== id; pick[n] = id; if (changed) { if (s.ready) post(f, { pwTakes: { [n]: id } }); save(n); } }
    const l = line(n);
    if (!k && n === s.active) { s.active = 0; s.ask = null; s.paint(); return post(f, { pwPause: true }); }
    // a touch of room before and after, without running into the next sentence
    const next = lines[n], m = { pwSegment: { n: s.ask_n = ++asks, from: Math.max(0, l.from - .12), to: Math.min(l.to + .25, next ? next.from - .02 : 1e9) } };
    s.active = n; s.paint();
    if (s.ready) post(f, m); else { s.ask = m; startFilm(f); }
  };
}
// The live plumbing verticals (film/plumber-verticals/): a tall player that fills in the words of whoever is picked above them.
// the music a live vertical can play (film/plumber-verticals/films.js MUSIC); '' = as made
export const LIVE_MUSIC = [['', 'Original'], ['playful', 'Playful'], ['breezy-guitar', 'Breezy guitar'], ['country-porch', 'Country porch'], ['sunny-whistle', 'Sunny whistle'], ['happy-handclaps', 'Happy handclaps']];
export const liveSrc = (n, client) => `/film/plumber-verticals/?f=${Number(n)}${client ? '&c=' + encodeURIComponent(client) : ''}`;
export const liveCard = (ad, name, client, esc) => `<div class="card"><p style="font-size:1.15rem;font-weight:600;margin:0 0 8px">${esc(name)}</p>
  <div class="vid-tl film tall"><iframe data-live="${Number(ad.live)}" src="${esc(liveSrc(ad.live, client))}" title="${esc(name)}" allow="autoplay; fullscreen" allowfullscreen loading="lazy"></iframe></div></div>`;
