// A buyer's download page: <site>/<business-name>/downloads#k=<private key from the delivery email>.
// (404.html loads this page there and sets window.PW_ID.) The list comes from ProfilePilot's pwGetDownloads function
// (functions/pw-render.js there). The key stays after the # so it never reaches a web server's logs.
const API = 'https://us-central1-skillsprouts-f2787.cloudfunctions.net/';
const TIMELINE_PLAYER = 'https://profilepilot-e9d73.web.app/admin/timeline/';
// a vertical ad has its own player (same rule as watch/watch.js)
const playerOf = (t, record) => (/-v[1-4](-es)?$/.test(t) ? new URL('../admin/music/vertical.html', document.baseURI).href + '?c=' : TIMELINE_PLAYER + (record ? '?embed=1&presentation=1&still=1&rec=' : '?embed=1&presentation=1&still=1&c=')) + encodeURIComponent(t);
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const slug = (window.PW_ID || new URLSearchParams(location.search).get('id') || '').replace(/[^A-Za-z0-9_-]/g, '');
const key = (/[#&]k=([A-Za-z0-9_-]+)/.exec(location.hash) || [])[1] || '';
let again = null;

function missing() { $('loading').hidden = true; $('app').hidden = true; $('missing').hidden = false; }

function card(v) {
  const el = document.createElement('article');
  el.className = 'vid ' + v.shape;
  el.dataset.id = v.id;
  el.innerHTML = `
    ${v.shape === 'logo' && v.url ? `<div class="vid-logo"><img src="${esc(v.url + '&view=1')}" alt="${esc(v.title)}"></div>` : ''}
    ${v.timeline ? `<div class="vid-tl${v.shape === 'tall' ? ' tall' : ''}"><iframe src="${esc(playerOf(v.timeline, v.mode === 'record'))}" title="${esc(v.title)}" allow="autoplay; fullscreen" allowfullscreen loading="lazy"></iframe></div>` : ''}
    <div class="vid-info">
      <h3>${esc(v.title)}</h3>
      <p class="vid-use">${v.shape === 'logo' ? 'PNG picture' : (v.shape === 'tall' ? 'Vertical 9:16' : 'Widescreen 16:9') + ' · MP4' + (v.lang === 'es' ? ' · Español' : '')}</p>
      <div class="vid-buy"></div>
    </div>`;
  return el;
}

// the button, or "being prepared" until the file exists
function action(el, v) {
  const box = el.querySelector('.vid-buy'), state = v.url ? v.url : '';
  if (box.dataset.state === state && box.firstChild) return;
  box.dataset.state = state;
  box.innerHTML = /^https:\/\//.test(v.url)
    ? `<a class="btn" href="${esc(v.url)}" rel="noreferrer">${v.shape === 'logo' ? 'Download logo' : 'Download video'}</a>`
    : '<span class="dl-wait">Being prepared. This page updates on its own.</span>';
}

async function load() {
  const r = await fetch(API + 'pwGetDownloads', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data: { slug, key } }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) { const e = new Error((j.error && j.error.message) || 'Something went wrong.'); e.gone = j.error && j.error.status === 'NOT_FOUND'; throw e; }
  const d = j.result;
  document.title = `Downloads for ${d.business} · Pocket Watch Studio`;
  $('title').textContent = d.business;
  // cards are made once, so a preview that is playing isn't reset by a refresh
  // the server sends widescreen, then vertical, then the logo; Spanish ones can turn up later, so each goes in at its own place
  for (const [at, v] of d.videos.entries()) {
    let el = $('vids').querySelector(`[data-id="${CSS.escape(v.id)}"]`);
    if (!el) $('vids').insertBefore(el = card(v), $('vids').children[at] || null);
    action(el, v);
  }
  $('vids').classList.toggle('dl-one', d.videos.length === 1);
  $('vids').classList.toggle('dl-mix', d.videos.some((v) => v.shape === 'tall') && d.videos.some((v) => v.shape !== 'tall'));
  $('all').hidden = !d.zip;
  if (d.zip) { $('all-btn').textContent = `Download all ${d.zip.count} (.zip)`; $('all-btn').href = d.zip.url; }
  $('loading').hidden = true; $('app').hidden = false;
  clearTimeout(again);
  if (d.videos.some((v) => !v.url)) again = setTimeout(() => load().catch(() => {}), 30000);
}

if (!slug || !key) missing();
else load().catch((e) => {
  if (e.gone) return missing();
  $('loading').innerHTML = '<p>We couldn\'t load your downloads just now. Please refresh in a minute.</p>';
});
