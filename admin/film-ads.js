// FILM ADS IN PRODUCTION (the user, 2026-12-23): the papercraft films (film/, drawn live) listed beside the clay ads on Creative > Production.
// Each film is a horizontal video with a number inside its industry, and every spoken sentence has a number and its own Play button, so
// "redo sentence 2 in tree service horizontal video 1" points at exactly one recording. The words and times come from the film's own
// client/client.json; the look is saved by pwAdmin saveAdLook to timelines/film-<name>/look.json, which film/player.js reads everywhere it plays.
const FILM = (name) => `/film/${name}/`;
export const filmId = (ad) => 'film-' + ad.film;
const SIGNS = [['openingWords', 'Opening words'], ['nameSign', 'Business name sign'], ['contactSign', 'Phone and website sign'], ['logoSign', 'Logo sign'], ['badges', 'Badges']];
const COLOURS = [['', 'Green · default'], ['blue', 'Blue'], ['red', 'Red'], ['charcoal', 'Charcoal']];

export const filmCard = (ad, name, esc) => `<div class="card" data-film-card="${esc(ad.film)}"><p style="font-size:1.15rem;font-weight:600;margin:0 0 12px">${esc(name)}</p>
  <div class="vid-tl film"><iframe data-ad-frame="${esc(ad.id)}" src="/film/?c=${encodeURIComponent(ad.film)}" title="${esc(name)}" allow="autoplay; fullscreen" allowfullscreen loading="lazy"></iframe></div>
  <h3 style="margin:16px 0 4px;font-size:15px">Sentences</h3>
  <ol class="film-lines" data-lines><li class="small soft">Loading…</li></ol>
  <details class="ad-det" data-ad="${esc(ad.id)}"><summary>Details</summary><div class="ad-det-body"></div></details></div>`;

export const filmLookHtml = (film, esc, pct, vols) => (look) => {
  const opt = (list, cur) => list.map(([v, t]) => `<option value="${esc(v)}"${v === (cur || '') ? ' selected' : ''}>${esc(t)}</option>`).join('');
  const music = (film.music || []).map((m, i) => [i ? m.id : '', m.name + (i ? '' : ' · default')]).concat([['none', 'No music']]);
  return `<label>Music<select data-k="music">${opt(music, look.music)}</select></label>
    <label>Truck and sign colour<select data-k="colour">${opt(COLOURS, look.colour)}</select></label>
    <label>Phone number effect<select data-k="phoneFx">${opt([['', 'Hop (each digit as it is said) · default'], ['none', 'None']], look.phoneFx)}</select></label>
    <label>Website effect<select data-k="webFx">${opt([['', 'Hop (letters left to right) · default'], ['none', 'None']], look.webFx)}</select></label>
    ${SIGNS.map(([k, t]) => `<label>${t}<select data-k="${k}">${opt([['', 'Show · default'], ['off', 'Hide']], look[k])}</select></label>`).join('')}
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
    if (e.data.pwReady) { s.ready = true; if (s.ask) { post(f, s.ask); s.ask = null; } }
    if ('pwSegmentEnd' in e.data && e.data.pwSegmentEnd === s.active) { s.active = 0; s.paint(); }
  }
});
export function reloadFilm(card) { const f = card.querySelector('iframe'), s = frames.get(f); if (s) { s.ready = false; s.ask = null; s.active = 0; s.paint(); } f.contentWindow.location.reload(); }
export const tellFilm = (card, look) => post(card.querySelector('iframe'), { pwLook: { ...look } });

export async function setupFilm(card, ad, esc) {
  const f = card.querySelector('iframe'), list = card.querySelector('[data-lines]'), s = { ready: false, ask: null, active: 0, paint() {} };
  frames.set(f, s);
  let lines; try { const r = await fetch(FILM(ad.film) + 'play/client/client.json', { cache: 'no-cache' }); if (!r.ok) throw 0; lines = (await r.json()).lines; } catch { list.innerHTML = '<li class="small soft">Could not load the sentences. Refresh the page to try again.</li>'; return; }
  list.innerHTML = lines.map((l, i) => `<li data-n="${i + 1}"><button type="button" class="btn ghost" data-seg="${i + 1}"></button><b class="film-n">${i + 1}</b>
    <span>${esc(l.text)} <span class="small soft">${l.from.toFixed(1)}–${l.to.toFixed(1)} s</span></span></li>`).join('');
  s.paint = () => { for (const li of list.children) { const n = +li.dataset.n, on = n === s.active, b = li.querySelector('button'); li.classList.toggle('on', on); b.textContent = on ? 'Stop' : 'Play'; b.setAttribute('aria-label', `${on ? 'Stop' : 'Play'} sentence ${n}`); } };
  s.paint();
  list.onclick = (e) => {
    const b = e.target.closest('[data-seg]'); if (!b) return; const n = +b.dataset.seg, l = lines[n - 1];
    if (n === s.active) { s.active = 0; s.ask = null; s.paint(); return post(f, { pwPause: true }); }
    // a touch of room before and after, without running into the next sentence
    const next = lines[n], m = { pwSegment: { n, from: Math.max(0, l.from - .12), to: Math.min(l.to + .25, next ? next.from - .02 : 1e9) } };
    s.active = n; s.paint();
    if (s.ready) post(f, m); else { s.ask = m; f.loading = 'eager'; }
  };
}
