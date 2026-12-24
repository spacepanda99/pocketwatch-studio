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
  if (segTo !== null) {   // a sentence on its own ends on the sound's own clock: the last picture is left out when drawing it would take longer than what is left
    const left = segTo - sound.currentTime, one = Math.min(1.5, Math.max(16, at - last) / 1000) * 1.3;
    if (left <= one) { const n = segN, end = segTo; setTimeout(() => { if (segTo === end && segN === n && state === 'playing') pause(); }, Math.max(0, left * 1000)); return; }
  }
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
// one sentence on its own (the admin's numbered list): plays from its start and stops at its end. Any other press of play, pause or the bar ends it.
let segTo = null, segN = 0, segAsk = 0;   // segAsk: only the newest press counts while a new sound is being made
function segDone() { if (segTo === null) return; segTo = null; tellParent({ pwSegmentEnd: segN }); }
async function segment({ n, from, to }) { if (!win || !(to > from)) return tellParent({ pwSegmentEnd: n }); const ask = ++segAsk; pause(); await hearing; if (ask !== segAsk) return tellParent({ pwSegmentEnd: n }); pause(); seek(from); segTo = Math.min(to, dur - .02); segN = n; await play(); if (state !== 'playing' && segN === n) segDone(); }
function pause() { segDone(); if (state !== 'playing') return; sound.pause(); now = clamp(sound.currentTime, 0, dur); setState('paused'); draw(now); showTime(); }
function seek(t) { segDone(); now = clamp(t, 0, dur); sound.currentTime = Math.min(now, dur - .01); baseT = now; begun = false; baseAt = performance.now(); if (state === 'stopped' && now > 0) setState('paused'); if (state !== 'playing') draw(now); showTime(); }
function toggle(show) { const p = state === 'playing'; if (p) pause(); else play(); if (show && state !== 'stopped') { const f = $('flash'); f.innerHTML = p ? I.pause : I.play; f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); } }
sound.addEventListener('ended', () => { segDone(); now = 0; sound.currentTime = 0; setState('stopped'); draw(0); showTime(); });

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
addEventListener('message', (e) => { if (e.source !== parent || e.origin !== location.origin) return; if (e.data?.pwPause) { segAsk++; pause(); } if (Number.isInteger(e.data?.pwMusic) && F?.music?.[e.data.pwMusic]) hear({ ...wanted(), music: F.music[e.data.pwMusic].id });
  if (e.data?.pwTakes && win) { const l = { ...wanted(), takes: { ...wanted().takes, ...e.data.pwTakes } }; if (heardIn(l) !== heardIn(wanted())) { pause(); hear(l); } } if (e.data?.pwSegment) segment(e.data.pwSegment); if (e.data?.pwLook) setLook(e.data.pwLook); });

// ---- the look and the sound: what the admin's Details saved (timelines/film-<name>/look.json), or the film as made ----
// takes: { "<sentence>": <take> } picks another recording of a sentence (film.json "takes"; the one inside the voice file is "made").
// look: { music: <id in film.json> | 'none', musicVol, voiceVol, sfxVol (1 = as made), colour, phoneFx, webFx, and 'off' for a sign }
const LOOKS = 'https://storage.googleapis.com/skillsprouts-f2787.firebasestorage.app/timelines/';
let F = null, base = null, look = {}, heardNow = '', soundAsk = 0; const files = {};
async function savedLook(id) {   // the film as made if it can't be read in time
  try { const r = await fetch(`${LOOKS}film-${id}/look.json?t=${Date.now()}`, { cache: 'no-store', signal: AbortSignal.timeout?.(3000) }); return r.ok ? await r.json() : {}; } catch { return {}; }
}
const tune = (l) => l.music === 'none' ? -1 : Math.max(0, (F.music || []).findIndex((m) => m.id === l.music));
const vol = (v) => (Number.isFinite(+v) && v !== '' && v != null ? clamp(+v, 0, 3) : 1);
// the picked takes that differ from the voice file, and their real times for the picture (the opening words appear as they are said)
const swaps = (l) => Object.entries(F?.takes || {}).flatMap(([n, s]) => { const t = s.list.find((x) => x.id === l.takes?.[n]); return t && t.id !== s.made ? [{ n, clear: s.clear, ...t }] : []; });
const lookFor = (l) => ({ ...l, lines: Object.fromEntries(swaps(l).map((t) => [t.n, [t.from, t.to]])) });
const getFile = (u) => files[u] ||= fetch(new URL(u, base)).then((r) => { if (!r.ok) throw new Error('no sound'); return r.arrayBuffer(); }).catch((e) => { delete files[u]; throw e; });
// the ready-made sound when nothing was turned up or down; otherwise voice, effects and music are added together here
async function soundOf(l) {
  const i = tune(l), other = swaps(l), g = { music: vol(l.musicVol), voice: vol(l.voiceVol), effects: vol(l.sfxVol) };
  if (!F.parts || (!other.length && i >= 0 && g.music === 1 && g.voice === 1 && g.effects === 1)) return new Blob([await getFile(F.music ? F.music[Math.max(0, i)].sound : F.sound)], { type: 'audio/mp4' });
  const list = [[F.parts.voice, g.voice], [F.parts.effects, g.effects]]; if (i >= 0) list.push([F.music[i].part, g.music]);
  const Ctx = window.OfflineAudioContext || window.webkitOfflineAudioContext, rate = 48000, ac = new Ctx(2, rate * 30, rate);
  for (const t of other) list.push([t.sound, g.voice, t.at]);
  for (const [u, k, from = 0] of list) {
    if (!k) continue; const s = ac.createBufferSource(), v = ac.createGain(), d = await ac.decodeAudioData((await getFile(u)).slice(0));
    if (u === F.parts.voice) for (const { clear: [a, b] } of other) for (let c = 0; c < d.numberOfChannels; c++) d.getChannelData(c).fill(0, Math.round(a * d.sampleRate), Math.round(b * d.sampleRate));   // the old recording of that sentence
    s.buffer = d; v.gain.value = k; s.connect(v); v.connect(ac.destination); s.start(from);
  }
  const out = await ac.startRendering(), ch = [out.getChannelData(0), out.getChannelData(1)], n = out.length;
  let peak = 0; for (const c of ch) for (let k = 0; k < n; k++) { const x = Math.abs(c[k]); if (x > peak) peak = x; }
  const s = 32767 * (peak > .98 ? .98 / peak : 1), v = new DataView(new ArrayBuffer(44 + n * 4)), str = (o, t) => { for (let k = 0; k < t.length; k++) v.setUint8(o + k, t.charCodeAt(k)); };   // too loud together: the whole sound comes down a little
  str(0, 'RIFF'); v.setUint32(4, 36 + n * 4, true); str(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true); v.setUint32(24, rate, true); v.setUint32(28, rate * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, n * 4, true);
  for (let k = 0, o = 44; k < n; k++) for (const c of ch) { v.setInt16(o, c[k] * s, true); o += 2; }
  return new Blob([v.buffer], { type: 'audio/wav' });
}
// swap the sound and carry on from the same moment
let hearing = Promise.resolve(), want = null;   // want: the look whose sound is still being made; compare and build on it, not on the one still playing
const wanted = () => want || look, hear = (l) => { want = l; return (hearing = swapSound(l).finally(() => { if (want === l) want = null; })); };
async function swapSound(l) {
  const ask = ++soundAsk; let blob; try { blob = await soundOf(l); } catch (e) { console.warn('sound:', e); return tellParent({ pwMusicNow: tune(look) }); }
  if (ask !== soundAsk) return;
  look = l; if (!win) return; win.filmLook = lookFor(l);
  const on = state === 'playing', stopped = state === 'stopped'; pause(); const t = now, old = heardNow; heardNow = URL.createObjectURL(blob);
  await new Promise((ok) => { sound.addEventListener('loadedmetadata', ok, { once: true }); setTimeout(ok, 3000); sound.src = heardNow; sound.load(); });
  if (old) URL.revokeObjectURL(old);
  sound.currentTime = stopped ? 0 : Math.min(t, dur - .01); if (on) play(); tellParent({ pwMusicNow: tune(l) });
}
// a change saved in the admin: signs and hopping show at once, the sound swaps, a new colour repaints the film (the admin reloads this page for that)
const heardIn = (l) => JSON.stringify([...['music', 'musicVol', 'voiceVol', 'sfxVol'].map((k) => l[k] ?? ''), swaps(l).map((t) => [t.n, t.id])]);
function setLook(l) { if (!win) { look = l; return; } win.filmLook = lookFor(l); draw(now); if (!want && heardIn(l) === heardIn(look)) look = l; else hear(l); }
addEventListener('pagehide', pause);

// ---- loading: the film's files, then one quick hidden pass so nothing stutters the first time it appears ----
async function load() {
  $('bigPlay').innerHTML = I.play; setState('stopped'); mute(false); fsIcon(); fit();
  const id = Q.get('c') || ''; if (!/^[a-z0-9-]{1,40}$/.test(id)) return fail('This video isn’t here.');
  const [r, saved] = await Promise.all([fetch(`${id}/film.json`, { cache: 'no-cache' }), savedLook(id)]); if (!r.ok) return fail('This video isn’t here.');
  F = await r.json(); look = saved; base = new URL(`${id}/`, location.href); document.title = film.title = F.title || 'Commercial';
  poster.src = new URL(F.poster, base); poster.hidden = false;
  const c = document.createElement('canvas'); if (!c.getContext('webgl2')) return fail('This browser can’t draw this video. Please try another browser.');
  // the whole sound is fetched first (about 600 KB), so it never stops to buffer and jumping about is instant
  const heard = soundOf(look).catch((e) => { console.warn('sound:', e); look = { ...look, music: '', musicVol: 1, voiceVol: 1, sfxVol: 1, takes: {} }; return soundOf(look); }).then((b) => { sound.src = heardNow = URL.createObjectURL(b); });
  heard.catch(() => {});
  let lost = false; const arc = setInterval(() => { let n = 0; try { n = film.contentWindow.performance.getEntriesByType('resource').length; } catch { /* not there yet */ } $('lArc').style.strokeDashoffset = 163 * (1 - Math.min(n / (F.files || 60), .92)); }, 250);
  try {
    film.src = new URL(F.page + (F.page.includes('?') ? '&' : '?') + 'dpr=1' + (/^[a-z]{1,20}$/.test(look.colour || '') ? '&colour=' + look.colour : ''), base);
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
    win = w; w.filmLook = lookFor(look); fit(); draw(0);
    w.document.querySelector('canvas').addEventListener('webglcontextlost', () => { pause(); body.classList.remove('ready'); fail('The picture stopped. Please reload the page.'); });
  } catch (e) { console.error(e); return fail('This video didn’t load. Please reload the page.'); } finally { clearInterval(arc); }
  $('prog').setAttribute('aria-valuemax', dur); showTime(); $('lArc').style.strokeDashoffset = 0; body.classList.add('ready');
  tellParent({ pwReady: true }); if (F.music) { tellParent({ pwTunes: F.music.map((m) => m.name) }); tellParent({ pwMusicNow: tune(look) }); }
}
load().catch((e) => { console.error(e); fail('This video didn’t load. Please reload the page.'); });
