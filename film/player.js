const $ = (id) => document.getElementById(id), Q = new URLSearchParams(location.search);
const body = document.body, player = $('player'), stage = $('stage'), screenBox = $('screen'), film = $('film'), poster = $('poster'), sound = $('sound');
const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const I = {
  play: icon('M8 5v14l11-7z'), pause: icon('M6 5h4v14H6zM14 5h4v14h-4z'),
  loud: icon('M4 9v6h4l5 5V4L8 9zM16 8a5 5 0 0 1 0 8zM16 4.2v2.1a6.5 6.5 0 0 1 0 11.4v2.1a8.5 8.5 0 0 0 0-15.6z'), muted: icon('M4 9v6h4l5 5V4L8 9zM21 9.4 19.6 8 17.5 10.1 15.4 8 14 9.4l2.1 2.1L14 13.6l1.4 1.4 2.1-2.1 2.1 2.1 1.4-1.4-2.1-2.1z'),
  full: icon('M5 5h6v2H7v4H5zM13 5h6v6h-2V7h-4zM5 13h2v4h4v2H5zM17 13h2v6h-6v-2h4z'), small: icon('M9 5h2v6H5V9h4zM13 5h2v4h4v2h-6zM5 13h6v6H9v-4H5zM13 13h6v2h-4v4h-2z'),
};
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const tellParent = (m) => { if (parent !== window) parent.postMessage(m, location.origin); };

let win = null, dur = 30, now = 0, state = 'stopped', quality = 1, expanded = false;   // state: stopped | playing | paused

function fail(text) { body.classList.add('failed'); $('lText').textContent = text; }

// ---- the picture: the film page fills its window, so its window size is its sharpness. It is drawn at that size and stretched to fit. ----
function fit() {
  const w = innerWidth, h = innerHeight, k = Math.min(w / 16, h / 9), near = Math.abs(w / h / (16 / 9) - 1) < .01, bw = near ? w : k * 16, bh = near ? h : k * 9;   // a frame a hair off 16:9 is filled, with no black line
  Object.assign(screenBox.style, { width: bw + 'px', height: bh + 'px', left: (w - bw) / 2 + 'px', top: (h - bh) / 2 + 'px' });
  const rw = Math.max(320, Math.round(Math.min(bw * (devicePixelRatio || 1), 1920) * quality / 16) * 16), rh = rw * 9 / 16;
  film.style.width = rw + 'px'; film.style.height = rh + 'px'; film.style.transform = `scale(${bw / rw}, ${bh / rh})`;
  if (win) { win.now = now; win.dispatchEvent(new win.Event('resize')); }   // redraw at the new size at once: waiting for the browser's own resize event shows one wrong frame
}
function draw(t) { if (!win) return; win.now = t; win.renderAt(t); }

// ---- the clock: the sound's own time, smoothed because some browsers report it in coarse steps ----
// The sound takes a moment to start after a tap. The picture waits for it (running ahead and snapping back made the fade-in flash), and never steps back while playing.
let baseT = 0, baseAt = 0, begun = false;
function clock() {
  const a = sound.currentTime, at = performance.now(), guess = baseT + (at - baseAt) / 1000;
  if (!begun) { if (a <= baseT + .001) return baseT; begun = true; baseT = a; baseAt = at; return a; }
  if (guess - a > .12 && baseT - a < 1 && !sound.paused) { baseAt = at; return baseT; }
  if (sound.paused || sound.readyState < 3 || Math.abs(a - guess) > .12) { baseT = a; baseAt = at; return a; }
  baseT = guess + (a - guess) * .05; baseAt = at; return baseT;
}
let last = 0, slow = [], settle = 0;
function frame(at) {
  if (state !== 'playing') return;
  requestAnimationFrame(frame);
  now = clamp(clock(), 0, dur); draw(now); showTime();
  // a slow phone gets a softer picture instead of a jerky one: under about 24 pictures a second, draw fewer dots
  const gap = at - last; last = at;
  if (gap > 0 && gap < 1000 && at > settle) slow.push(gap);
  if (slow.length >= 24) { const m = slow.sort((a, b) => a - b)[12]; slow = []; if (m > 42 && quality > .45) { quality = Math.max(.45, quality * .78); settle = at + 400; fit(); } }
}
function showTime() {
  const p = clamp(now / dur, 0, 1) * 100; $('pPlayed').style.width = $('pThumb').style.left = p + '%';
  $('clock').textContent = `${mmss(now)} / ${mmss(dur)}`; $('prog').setAttribute('aria-valuenow', now.toFixed(1)); $('prog').setAttribute('aria-valuetext', $('clock').textContent);
}
function setState(s) {
  state = s; body.classList.toggle('playing', s === 'playing'); body.classList.toggle('paused', s === 'paused');
  $('uPlay').innerHTML = s === 'playing' ? I.pause : I.play; const n = s === 'playing' ? 'Pause (k)' : 'Play (k)'; $('uPlay').title = n; $('uPlay').setAttribute('aria-label', n);
  wake();
}
async function play() {
  if (!win || state === 'playing') return;
  if (now >= dur - .05) seek(0);
  try { await sound.play(); } catch (e) { console.warn('play:', e.name, e.message); window.playError = e.name + ': ' + e.message; return; }          // the browser wants a tap first
  baseT = now; begun = false; baseAt = last = performance.now(); slow = []; settle = baseAt + 500;
  setState('playing'); tellParent({ pwPlay: true }); requestAnimationFrame(frame);
}
function pause() { if (state !== 'playing') return; sound.pause(); now = clamp(sound.currentTime, 0, dur); setState('paused'); draw(now); showTime(); }
function seek(t) { now = clamp(t, 0, dur); sound.currentTime = Math.min(now, dur - .01); baseT = now; begun = false; baseAt = performance.now(); if (state === 'stopped' && now > 0) setState('paused'); if (state !== 'playing') draw(now); showTime(); }
function toggle(show) { const p = state === 'playing'; if (p) pause(); else play(); if (show && state !== 'stopped') { const f = $('flash'); f.innerHTML = p ? I.pause : I.play; f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); } }
sound.addEventListener('ended', () => { now = 0; sound.currentTime = 0; setState('stopped'); draw(0); showTime(); });

// ---- controls ----
let idleTimer = 0;
function wake() { player.classList.remove('idle'); clearTimeout(idleTimer); if (state === 'playing') idleTimer = setTimeout(() => player.classList.add('idle'), 2500); }
stage.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') wake(); });
let tapT = 0;
stage.addEventListener('click', (e) => {
  if (!win || e.target.closest('#ui')) return wake();
  const touch = e.pointerType && e.pointerType !== 'mouse';
  if (touch && state === 'playing' && player.classList.contains('idle')) return wake();   // on a phone the first tap brings the controls up
  const at = performance.now(); if (!touch && at - tapT < 300) { tapT = 0; return; } tapT = at;
  toggle(!e.target.closest('#bigPlay'));
});
stage.addEventListener('dblclick', (e) => { if (win && !e.target.closest('#ui')) { toggle(); fullscreen(); } });
$('uPlay').onclick = () => toggle();
function mute(m) { sound.muted = m; $('uMute').innerHTML = m || !sound.volume ? I.muted : I.loud; $('uMute').title = m ? 'Unmute (m)' : 'Mute (m)'; $('uMute').setAttribute('aria-label', $('uMute').title); $('uVol').value = m ? 0 : sound.volume; }
$('uMute').onclick = () => { if (!sound.volume) sound.volume = 1; mute(!sound.muted); };
function volume(v) { sound.volume = clamp(v, 0, 1); mute(sound.volume === 0); }
$('uVol').oninput = (e) => volume(+e.target.value);
const prog = $('prog'); let wasPlaying = false, pend = null;
const at = (e) => { const r = prog.getBoundingClientRect(); return clamp((e.clientX - r.left) / r.width, 0, 1) * dur; };
const seekSoon = (t) => { if (pend === null) requestAnimationFrame(() => { const p = pend; pend = null; seek(p); }); pend = t; };
prog.addEventListener('pointerdown', (e) => { if (!win) return; e.preventDefault(); prog.focus({ preventScroll: true }); prog.setPointerCapture(e.pointerId); wasPlaying = state === 'playing'; pause(); player.classList.add('seeking'); seekSoon(at(e)); });
prog.addEventListener('pointermove', (e) => { if (player.classList.contains('seeking')) seekSoon(at(e)); });
for (const n of ['pointerup', 'pointercancel']) prog.addEventListener(n, () => { if (!player.classList.contains('seeking')) return; player.classList.remove('seeking'); requestAnimationFrame(() => { if (wasPlaying) play(); }); });

// ---- full screen: the browser's own, or on an iPhone the client page makes this frame fill the window ----
const native = () => document.fullscreenElement || document.webkitFullscreenElement;
function fsIcon() { const on = expanded || !!native(); $('uFs').innerHTML = on ? I.small : I.full; $('uFs').title = on ? 'Exit full screen (f)' : 'Full screen (f)'; $('uFs').setAttribute('aria-label', $('uFs').title); }
async function fullscreen() {
  if (native()) return (document.exitFullscreen || document.webkitExitFullscreen).call(document);
  const ask = player.requestFullscreen || player.webkitRequestFullscreen;
  if (!expanded && ask) try { await ask.call(player); return; } catch { /* fall through */ }
  expanded = !expanded; tellParent({ pwFs: expanded }); fsIcon();
}
$('uFs').onclick = fullscreen;
for (const n of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(n, () => { fsIcon(); fit(); });
addEventListener('resize', fit);
addEventListener('keydown', (e) => {
  if (!win || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase();
  if (k === ' ' && e.target.closest?.('button')) return;
  const a = { ' ': toggle, k: toggle, f: fullscreen, m: () => $('uMute').click(), arrowleft: () => seek(now - 5), arrowright: () => seek(now + 5), j: () => seek(now - 10), l: () => seek(now + 10), arrowup: () => volume(sound.volume + .1), arrowdown: () => volume(sound.volume - .1), home: () => seek(0), end: () => seek(dur), escape: () => expanded && fullscreen() }[k] || (/^[0-9]$/.test(k) && (() => seek(dur * k / 10)));
  if (a) { e.preventDefault(); a(); wake(); }
});
addEventListener('message', (e) => { if (e.source !== parent || e.origin !== location.origin) return; if (e.data?.pwPause) pause(); if (Number.isInteger(e.data?.pwMusic)) music(e.data.pwMusic); });

// ---- trying different music (the page's ?preview=1 only): the same moment carries on with the other sound ----
let tunes = [], tuneNow = 0, tuneAsk = 0; const blobs = {};
const getSound = (i) => blobs[i] ||= fetch(tunes[i]).then((r) => { if (!r.ok) throw new Error('no sound'); return r.arrayBuffer(); }).then((b) => URL.createObjectURL(new Blob([b], { type: 'audio/mp4' }))).catch((e) => { delete blobs[i]; throw e; });
async function music(i) {
  if (!win || !tunes[i]) return; const ask = ++tuneAsk;
  let url; try { url = await getSound(i); } catch { return tellParent({ pwMusicNow: tuneNow }); }
  if (ask !== tuneAsk || i === tuneNow) return tellParent({ pwMusicNow: tuneNow });
  const on = state === 'playing'; pause(); const t = now;
  await new Promise((ok) => { sound.addEventListener('loadedmetadata', ok, { once: true }); setTimeout(ok, 3000); sound.src = url; sound.load(); });
  tuneNow = i; sound.currentTime = Math.min(t, dur - .01); if (on) play(); tellParent({ pwMusicNow: i });
}
addEventListener('pagehide', pause);

// ---- loading: the film's files, then one quick hidden pass so nothing stutters the first time it appears ----
async function load() {
  $('bigPlay').innerHTML = I.play; setState('stopped'); mute(false); fsIcon(); fit();
  const id = Q.get('c') || ''; if (!/^[a-z0-9-]{1,40}$/.test(id)) return fail('This video isn’t here.');
  const r = await fetch(`${id}/film.json`, { cache: 'no-cache' }); if (!r.ok) return fail('This video isn’t here.');
  const F = await r.json(), base = new URL(`${id}/`, location.href); document.title = film.title = F.title || 'Commercial';
  poster.src = new URL(F.poster, base); poster.hidden = false;
  const c = document.createElement('canvas'); if (!c.getContext('webgl2')) return fail('This browser can’t draw this video. Please try another browser.');
  // the whole sound is fetched first (about 600 KB), so it never stops to buffer and jumping about is instant
  tunes = (F.music || [{ sound: F.sound }]).map((m) => new URL(m.sound, base).href);
  const heard = getSound(0).then((u) => { sound.src = u; });
  heard.catch(() => {});
  let lost = false; const arc = setInterval(() => { let n = 0; try { n = film.contentWindow.performance.getEntriesByType('resource').length; } catch { /* not there yet */ } $('lArc').style.strokeDashoffset = 163 * (1 - Math.min(n / (F.files || 60), .92)); }, 250);
  try {
    film.src = new URL(F.page + (F.page.includes('?') ? '&' : '?') + 'dpr=1', base);
    await new Promise((ok, no) => { film.onload = ok; film.onerror = no; });
    const w = film.contentWindow; w.addEventListener('error', () => { lost = true; }); w.addEventListener('unhandledrejection', () => { lost = true; });
    const until = performance.now() + 60000;
    while (!w.filmReady) { if (lost || performance.now() > until) throw new Error('film did not start'); await new Promise((k) => setTimeout(k, 60)); }
    await w.filmReady; await heard; dur = w.duration || 30;
    const stop = performance.now() + 5000; for (let t = .5; t < dur && performance.now() < stop; t += 1) { w.renderAt(t); await new Promise((k) => setTimeout(k)); }
    // see how fast this device draws, and pick the sharpness now: changing it during the first seconds would show
    const gl = w.document.querySelector('canvas').getContext('webgl2'), px = new Uint8Array(4), took = [];
    for (const t of [6, 12, 6.5, 12.5, 18]) { const a = performance.now(); w.renderAt(t); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); took.push(performance.now() - a); await new Promise((k) => setTimeout(k)); }
    const ms = took.sort((a, b) => a - b)[2]; if (ms > 28) quality = clamp(Math.sqrt(28 / ms), .45, 1);
    win = w; fit(); draw(0);
    w.document.querySelector('canvas').addEventListener('webglcontextlost', () => { pause(); body.classList.remove('ready'); fail('The picture stopped. Please reload the page.'); });
  } catch (e) { console.error(e); return fail('This video didn’t load. Please reload the page.'); } finally { clearInterval(arc); }
  $('prog').setAttribute('aria-valuemax', dur); showTime(); $('lArc').style.strokeDashoffset = 0; body.classList.add('ready');
  if (F.music) tellParent({ pwTunes: F.music.map((m) => m.name) });
}
load().catch((e) => { console.error(e); fail('This video didn’t load. Please reload the page.'); });
