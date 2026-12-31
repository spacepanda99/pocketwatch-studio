const $ = (id) => document.getElementById(id), Q = new URLSearchParams(location.search);
const body = document.body, player = $('player'), stage = $('stage'), screenBox = $('screen'), poster = $('poster'), sound = $('sound'); let film = $('film');
const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const I = {
  play: icon('M8 5v14l11-7z'), pause: icon('M6 5h4v14H6zM14 5h4v14h-4z'),
  loud: icon('M4 9v6h4l5 5V4L8 9zM16 8a5 5 0 0 1 0 8zM16 4.2v2.1a6.5 6.5 0 0 1 0 11.4v2.1a8.5 8.5 0 0 0 0-15.6z'), muted: icon('M4 9v6h4l5 5V4L8 9zM21 9.4 19.6 8 17.5 10.1 15.4 8 14 9.4l2.1 2.1L14 13.6l1.4 1.4 2.1-2.1 2.1 2.1 1.4-1.4-2.1-2.1z'),
  full: icon('M5 5h6v2H7v4H5zM13 5h6v6h-2V7h-4zM5 13h2v4h4v2H5zM17 13h2v6h-6v-2h4z'), small: icon('M9 5h2v6H5V9h4zM13 5h2v4h4v2h-6zM5 13h6v6H9v-4H5zM13 13h6v2h-4v4h-2z'),
};
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const tellParent = (m) => { if (parent !== window) parent.postMessage(m, location.origin); };

// win: the film's page once it can draw. It is null while loading, and again while the picture is being rebuilt after the phone threw it away.
let win = null, dur = 30, now = 0, state = 'stopped', quality = 1, expanded = false;   // state: stopped | playing | paused

function fail(text, final) { asked = null; body.classList.remove('waiting'); body.classList.add('failed'); body.classList.toggle('final', !!final); $('lText').textContent = text; }
const sleep = (ms = 0) => new Promise((ok) => setTimeout(ok, ms));
const seen = () => new Promise((ok) => { if (!document.hidden) return ok(); const f = () => { if (!document.hidden) { document.removeEventListener('visibilitychange', f); ok(); } }; document.addEventListener('visibilitychange', f); });
// The ring round the watch. The browser moves it (and the hands) by itself, so they keep going while the film's page is busy building: each call only sets where to glide next.
let ring = 0;
function meter(p, secs = 2.5) { if (p <= ring && p) return; ring = p; const a = $('lArc').style; a.transition = p ? `transform ${secs}s cubic-bezier(.2,.6,.35,1)` : 'none'; a.transform = `rotate(${163 * (p - 1)}deg)`; if (!p) void $('lArc').getBoundingClientRect(); }

// ---- the picture: the film page fills its window, so its window size is its sharpness. It is drawn at that size and stretched to fit. ----
const small = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 700;   // a phone: HD is already sharper than its screen can show
function fit() {
  // film.json "aspect" ("9:16" for a vertical film, 2026-12-27); 16:9 when it has none
  const [aw, ah] = /^\d+:\d+$/.test(F?.aspect || '') ? F.aspect.split(':').map(Number) : [16, 9];
  const w = innerWidth, h = innerHeight, k = Math.min(w / aw, h / ah), near = Math.abs(w / h / (aw / ah) - 1) < .01, bw = near ? w : k * aw, bh = near ? h : k * ah;   // a frame a hair off its shape is filled, with no black line
  Object.assign(screenBox.style, { width: bw + 'px', height: bh + 'px', left: (w - bw) / 2 + 'px', top: (h - bh) / 2 + 'px' });
  const long = Math.max(320, Math.round(Math.min(Math.max(bw, bh) * (devicePixelRatio || 1), small ? 1280 : 1920) * quality / 16) * 16), rw = aw >= ah ? long : long * aw / ah, rh = aw >= ah ? long * ah / aw : long;
  film.style.width = rw + 'px'; film.style.height = rh + 'px'; film.style.transform = `scale(${bw / rw}, ${bh / rh})`;
  if (win) { win.now = now; win.dispatchEvent(new win.Event('resize')); }   // redraw at the new size at once: waiting for the browser's own resize event shows one wrong frame
}
// a very quick fade from black at the start and to black at the end (the user, 2026-12-24); after the last moment it stays black until played again
const FADE = .25; let over = false;
function shade(t) { $('shade').style.opacity = over ? 1 : state === 'stopped' && t <= 0 ? 0 : clamp(Math.max(1 - t / FADE, 1 - (dur - .05 - t) / FADE), 0, 1); }
function draw(t) { if (!win) return; win.now = t; win.renderAt(t); shade(t); }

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
// The film shares one thread with the page around it. A slow picture is followed by a rest, so buttons, scrolling and the Back button always get their turn.
let raf = 0, resting = 0;
function next(rest = 0) { clearTimeout(resting); cancelAnimationFrame(raf); if (rest) resting = setTimeout(() => next(), rest); else raf = requestAnimationFrame(frame); }
function frame(at) {
  if (state !== 'playing') return;
  if (segTo !== null) {   // a sentence on its own ends on the sound's own clock: the last picture is left out when drawing it would take longer than what is left
    const left = segTo - sound.currentTime, one = Math.min(1.5, Math.max(16, at - last) / 1000) * 1.3;
    if (left <= one) { const n = segN, end = segTo; setTimeout(() => { if (segTo === end && segN === n && state === 'playing') pause(); }, Math.max(0, left * 1000)); return; }
  }
  const t0 = performance.now(); now = clamp(clock(), 0, dur); draw(now); showTime(); const cost = performance.now() - t0; next(cost > 45 ? Math.min(250, cost * .6) : 0);
  // a slow phone gets a softer picture instead of a jerky one: under about 24 pictures a second, draw fewer dots
  const gap = at - last; last = at;
  if (gap > 0 && at > settle) slow.push(Math.min(gap, 1000));
  if (slow.length >= (gap > 150 ? 6 : 24)) { const m = slow.sort((a, b) => a - b)[slow.length >> 1]; slow = []; if (m > 42 && quality > .45) { quality = Math.max(.45, quality * .78); settle = at + 400; fit(); } }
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
// A press before the film is ready is remembered: the watch shows, and the film starts by itself. Phones only allow sound that began with a tap, so the tap itself starts a silent one.
let asked = null, unlocking = null;
function ask(then) { asked = then; body.classList.add('waiting'); unlock(); start(); }
function unlock() {
  if (unlocking) return; const m = sound.muted, t = sound.currentTime; if (!sound.src) sound.src = URL.createObjectURL(wav([new Float32Array(800)], 8000)); sound.muted = true;
  const undo = () => { sound.pause(); if (t) sound.currentTime = t; sound.muted = m; }; unlocking = Promise.race([Promise.resolve(sound.play()).then(undo, undo), sleep(800)]);
}
let turns = 0;   // only the newest press counts: two quick ones must not start the picture twice
async function play() {
  if (state === 'playing') return;
  if (FULL) hush();   // the controls go the moment it is asked to play
  if (!win) return ask(play);
  if (unlocking) { await unlocking; if (!win || state === 'playing') return; }
  if (now >= dur - .05) seek(0);
  const turn = ++turns; try { await sound.play(); } catch (e) { if (turn !== turns) return; console.warn('play:', e.name, e.message); window.playError = e.name + ': ' + e.message; return; }          // the browser wants a tap first
  if (turn !== turns || !win) { if (!win) sound.pause(); return; }
  baseT = now; begun = false; baseAt = last = performance.now(); slow = []; settle = baseAt + 500;
  over = false; setState('playing'); shade(now); if (FULL) hush(); tellParent({ pwPlay: true }); next();
}
// one sentence on its own (the admin's numbered list): plays from its start and stops at its end. Any other press of play, pause or the bar ends it.
let segTo = null, segN = 0, segAsk = 0;   // segAsk: only the newest press counts while a new sound is being made
function segDone() { if (segTo === null) return; segTo = null; tellParent({ pwSegmentEnd: segN }); }
async function segment({ n, from, to }) { if (!win && to > from) return ask(() => segment({ n, from, to })); if (!win || !(to > from)) return tellParent({ pwSegmentEnd: n }); const turn = ++segAsk; pause(); await hearing; if (turn !== segAsk) return tellParent({ pwSegmentEnd: n }); pause(); seek(from); segTo = Math.min(to, dur - .02); segN = n; await play(); if (state !== 'playing' && segN === n) segDone(); }
function pause() { segDone(); turns++; if (state !== 'playing') { if (!sound.paused && !asked) sound.pause(); return; } sound.pause(); now = clamp(sound.currentTime, 0, dur); setState('paused'); draw(now); showTime(); }
function seek(t) { segDone(); over = false; now = clamp(t, 0, dur); sound.currentTime = Math.min(now, dur - .01); baseT = now; begun = false; baseAt = performance.now(); if (state === 'stopped' && now > 0) setState('paused'); if (state !== 'playing') draw(now); showTime(); }
function toggle(show) { const p = state === 'playing'; if (p) pause(); else play(); if (show && state !== 'stopped') { const f = $('flash'); f.innerHTML = p ? I.pause : I.play; f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); } }
setInterval(() => { if (state === 'playing') tellParent({ pwAt: now, pwOf: dur }); }, 1000);   // the client page counts what was really watched
sound.addEventListener('ended', () => { if (state !== 'playing') return; tellParent({ pwAt: dur, pwOf: dur }); segDone(); over = true; now = 0; sound.currentTime = 0; setState('stopped'); draw(0); showTime(); if (FULL && (native() || expanded)) fullscreen(); });

sound.addEventListener('pause', () => { if (state === 'playing' && sound.paused && !sound.ended) pause(); });   // a phone call or another app took the sound: the picture stops with it

// ---- controls ----
// The admin's player (?full=1, the user, 2026-12-24): the first press fills the screen and waits; the next one plays with no controls; a touch brings them up.
const FULL = Q.get('full') === '1'; let idleTimer = 0, touch = false, hushed = 0;
function hush() { clearTimeout(idleTimer); player.classList.add('idle'); $('ui').style.transition = 'none'; hushed = performance.now() + 800; }   // the pointer "moving" as the screen grows doesn't count
function wake() { player.classList.remove('idle'); $('ui').style.transition = ''; clearTimeout(idleTimer); if (state === 'playing') idleTimer = setTimeout(() => player.classList.add('idle'), touch ? 3500 : 2500); }
stage.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && performance.now() > hushed) wake(); });
stage.addEventListener('pointerdown', (e) => { touch = e.pointerType !== 'mouse'; if (!player.classList.contains('idle')) wake(); }, true);
// A press on the bar belongs to the bar. It must never reach the picture as well: pausing swaps the button's icon, and the same press then started the film again.
for (const n of ['click', 'dblclick']) $('ui').addEventListener(n, (e) => { e.stopPropagation(); wake(); });
const onto = (e, b, pad) => { const r = b.getBoundingClientRect(); return e.clientX > r.left - pad && e.clientX < r.right + pad && e.clientY > r.top - pad && e.clientY < r.bottom + pad; };
let tapT = 0;
const loadOnly = () => warmRest(win);
stage.addEventListener('click', (e) => {
  if (body.classList.contains('final')) return;
  if (FULL && state !== 'playing' && !native() && !expanded) { fullscreen(); if (!win && !asked) ask(loadOnly); return; }   // asked for inside the press, the only time a browser allows it
  if (!win) { if (!asked || asked === loadOnly) play(); return; }
  if ((touch || FULL) && state === 'playing' && player.classList.contains('idle')) { if (onto(e, $('uPlay'), 6)) toggle(); return wake(); }   // on a phone the first tap brings the controls up; where the pause button is, it pauses at once
  const at = performance.now(); if (!touch && at - tapT < 300) { tapT = 0; return; } tapT = at;
  toggle(!e.target.closest('#bigPlay'));
});
// Full screen comes only from its own button or the f key: a double click used to do it too, so clicking again on a slow film filled the screen (the user, 2026-12-28).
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
  if (e.key === 'Escape' && expanded) { e.preventDefault(); return fullscreen(); }   // also while the film is loading
  if (!win || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase();
  if (k === ' ' && e.target.closest?.('button')) return;
  const a = { ' ': toggle, k: toggle, f: fullscreen, m: () => $('uMute').click(), arrowleft: () => seek(now - 5), arrowright: () => seek(now + 5), j: () => seek(now - 10), l: () => seek(now + 10), arrowup: () => volume(sound.volume + .1), arrowdown: () => volume(sound.volume - .1), home: () => seek(0), end: () => seek(dur) }[k] || (/^[0-9]$/.test(k) && (() => seek(dur * k / 10)));
  if (a) { e.preventDefault(); a(); wake(); }
});
addEventListener('message', (e) => { if (e.source !== parent || e.origin !== location.origin) return; if (e.data?.pwFsOff && expanded) { expanded = false; fsIcon(); } if (e.data?.pwPause) { segAsk++; asked = null; body.classList.remove('waiting'); pause(); } if (Number.isInteger(e.data?.pwMusic) && F?.music?.[e.data.pwMusic]) hear({ ...wanted(), music: F.music[e.data.pwMusic].id });
  if (e.data?.pwTakes && F) { const l = { ...wanted(), takes: { ...wanted().takes, ...e.data.pwTakes } }; if (heardIn(l) !== heardIn(wanted())) { pause(); hear(l); } } if (e.data?.pwSegment) segment(e.data.pwSegment); if (e.data?.pwLook) setLook(e.data.pwLook); });

// ---- the look and the sound: what the admin's Details saved (timelines/film-<name>/look.json), or the film as made ----
// takes: { "<sentence>": <take> } picks another recording of a sentence (film.json "takes"; the one inside the voice file is "made").
// look: { music: <id in film.json> | 'none', musicVol, voiceVol, sfxVol (1 = as made), colour, phoneFx, webFx, and 'off' for a sign }
const LOOKS = 'https://storage.googleapis.com/skillsprouts-f2787.firebasestorage.app/timelines/';
let F = null, base = null, look = {}, heardNow = '', soundAsk = 0; const files = {};
// A company's own film (tree service and landscaping, 2026-12-31; id "lead-..."): the film itself is shared by every company and sits here in kit/, their words, logo and sound are in Storage.
// The factory puts them there (ProfilePilot video-editor/ad-factory/film-ads.mjs and film-kit.mjs). On this PC they are read from film/test-films/ instead.
const OWN = /^lead-[a-z0-9-]{2,110}$/, OWN_AT = location.hostname === 'localhost' ? new URL('test-films/', location.href).href : 'https://storage.googleapis.com/skillsprouts-f2787.firebasestorage.app/films/', KIT = /^kit\/[a-z0-9-]+\/p\/[0-9a-f]{12}\/(index\.html|pack\.bin)$/;
const fileAt = (u) => new URL(u, KIT.test(u) ? location.href : base);
// the view out of the window (film.json "regions": [{id, name, poster}], the first is the film as made): ?region= on this page's address, else the one saved in look.json
const region = () => { const r = Q.get('region') || look.region || ''; return F?.regions?.some((x) => x.id === r) && r !== F.regions[0].id ? r : ''; };
async function savedLook(id, early) {   // the film as made if it can't be read in time
  try { const r = await Promise.race([early || fetch(`${LOOKS}film-${id}/look.json?t=${Date.now()}`, { cache: 'no-store' }), sleep(3000).then(() => { throw 0; })]); return r.ok ? await r.json() : {}; } catch { return {}; }
}
const tune = (l) => l.music === 'none' ? -1 : Math.max(0, (F.music || []).findIndex((m) => m.id === l.music));
const vol = (v) => (Number.isFinite(+v) && v !== '' && v != null ? clamp(+v, 0, 3) : 1);
// the picked takes that differ from the voice file, and their real times for the picture (the opening words appear as they are said)
const swaps = (l) => Object.entries(F?.takes || {}).flatMap(([n, s]) => { const t = s.list.find((x) => x.id === l.takes?.[n]); return t && t.id !== s.made ? [{ n, clear: s.clear, ...t }] : []; });
const lookFor = (l) => ({ ...l, lines: Object.fromEntries(swaps(l).map((t) => [t.n, [t.from, t.to]])) });
const getFile = (u) => files[u] ||= fetch(fileAt(u)).then((r) => { if (!r.ok) throw new Error('no sound'); return r.arrayBuffer(); }).catch((e) => { delete files[u]; throw e; });
function wav(ch, rate, k = 1) {
  const n = ch[0].length, c = ch.length, v = new DataView(new ArrayBuffer(44 + n * c * 2)), str = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
  str(0, 'RIFF'); v.setUint32(4, 36 + n * c * 2, true); str(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, c, true); v.setUint32(24, rate, true); v.setUint32(28, rate * c * 2, true); v.setUint16(32, c * 2, true); v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, n * c * 2, true);
  for (let i = 0, o = 44; i < n; i++) for (const x of ch) { v.setInt16(o, x[i] * 32767 * k, true); o += 2; }
  return new Blob([v.buffer], { type: 'audio/wav' });
}
// the ready-made sound when nothing was turned up or down; otherwise voice, effects and music are added together here
async function soundOf(l) {
  const i = tune(l), other = swaps(l), g = { music: vol(l.musicVol), voice: vol(l.voiceVol), effects: vol(l.sfxVol) };
  if (!F.parts || (!other.length && i >= 0 && g.music === 1 && g.voice === 1 && g.effects === 1)) return new Blob([await getFile(F.music ? F.music[Math.max(0, i)].sound : F.sound)], { type: 'audio/mp4' });
  const list = [[F.parts.voice, g.voice], [F.parts.effects, g.effects]]; if (i >= 0) list.push([F.music[i].part, g.music]);
  const Ctx = window.OfflineAudioContext || window.webkitOfflineAudioContext, rate = 48000, ac = new Ctx(2, Math.round(rate * (F.seconds || 30)), rate);
  for (const t of other) list.push([t.sound, g.voice, t.at]);
  for (const [u, k, from = 0] of list) {
    if (!k) continue; const s = ac.createBufferSource(), v = ac.createGain(), d = await ac.decodeAudioData((await getFile(u)).slice(0));
    if (u === F.parts.voice) for (const { clear: [a, b] } of other) for (let c = 0; c < d.numberOfChannels; c++) d.getChannelData(c).fill(0, Math.round(a * d.sampleRate), Math.round(b * d.sampleRate));   // the old recording of that sentence
    s.buffer = d; v.gain.value = k; s.connect(v); v.connect(ac.destination); s.start(from);
  }
  const out = await ac.startRendering(), ch = [out.getChannelData(0), out.getChannelData(1)], n = out.length;
  let peak = 0; for (const c of ch) for (let k = 0; k < n; k++) { const x = Math.abs(c[k]); if (x > peak) peak = x; }
  return wav(ch, rate, peak > .98 ? .98 / peak : 1);   // too loud together: the whole sound comes down a little
}
// swap the sound and carry on from the same moment
let hearing = Promise.resolve(), want = null;   // want: the look whose sound is still being made; compare and build on it, not on the one still playing
const wanted = () => want || look, hear = (l) => { want = l; return (hearing = swapSound(l).finally(() => { if (want === l) want = null; })); };
async function swapSound(l) {
  const ask = ++soundAsk; let blob; try { blob = await soundOf(l); } catch (e) { console.warn('sound:', e); return tellParent({ pwMusicNow: tune(look) }); }
  if (ask !== soundAsk) return;
  look = l; if (!heardNow) return; if (win) win.filmLook = lookFor(l);
  const on = state === 'playing', stopped = state === 'stopped'; pause(); const t = now, old = heardNow; heardNow = URL.createObjectURL(blob);
  await new Promise((ok) => { sound.addEventListener('loadedmetadata', ok, { once: true }); setTimeout(ok, 3000); sound.src = heardNow; sound.load(); });
  if (old) URL.revokeObjectURL(old);
  sound.currentTime = stopped ? 0 : Math.min(t, dur - .01); if (on) play(); tellParent({ pwMusicNow: tune(l) });
}
// a change saved in the admin: signs and hopping show at once, the sound swaps, a new colour repaints the film (the admin reloads this page for that)
const heardIn = (l) => JSON.stringify([...['music', 'musicVol', 'voiceVol', 'sfxVol'].map((k) => l[k] ?? ''), swaps(l).map((t) => [t.n, t.id])]);
function setLook(l) { if (!heardNow) { look = l; return; } if (win) { win.filmLook = lookFor(l); draw(now); } if (!want && heardIn(l) === heardIn(look)) look = l; else hear(l); }

// ---- loading ----
// The poster and the play button show at once; everything else arrives behind them. film.json and look.json are asked for by index.html before this file is even read.
// The film's pictures, letters and lists come as one download (film.json "pack"), stay in memory, and are handed to the film's page: rebuilding the picture later needs no internet.
let stale = false, packing = null, heard = null, sized = false, starting = null, told = false;
window.filmPack = async (u) => { const get = await packing; return get ? get(u.split('?')[0]) : null; };
async function getPack({ url, bytes }) {
  const stop = new AbortController(); let timer; const alive = () => { clearTimeout(timer); timer = setTimeout(() => stop.abort(), 15000); };   // a phone's connection can hang without an error
  try {
    alive(); const r = await fetch(fileAt(url), { signal: stop.signal }); if (!r.ok) throw new Error('pack ' + r.status);
    const parts = []; let got = 0;
    if (r.body?.getReader) for (const rd = r.body.getReader(); ;) { const { done, value } = await rd.read(); if (done) break; alive(); parts.push(value); got += value.length; const p = .1 + .5 * Math.min(1, got / bytes); if (p > ring + .04) meter(p, 1.5); }
    else parts.push(await r.arrayBuffer());
    const all = new Blob(parts), n = 4 + new DataView(await all.slice(0, 4).arrayBuffer()).getUint32(0, true); if (all.size < bytes) throw new Error('pack cut short');
    const list = new Map(JSON.parse(await all.slice(4, n).text()).map((e) => [e.n, e]));
    return (name) => { const e = list.get(name); if (!e || (e.z && !window.DecompressionStream)) return null; const b = all.slice(n + e.o, n + e.o + e.l, e.t); return e.z ? new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).blob() : b; };
  } finally { clearTimeout(timer); }
}
const final = (text) => Object.assign(new Error(text), { final: true });
async function gather(alone) {   // alone: the pack failed twice, let the film's page fetch its files one by one
  if (!F || stale) {
    const id = Q.get('c') || '', e = window.early || {}; window.early = null; const own = OWN.test(id), home = own ? `${OWN_AT}${id}/` : `${id}/`; if (!own && !/^[a-z0-9-]{1,40}$/.test(id)) throw final('This video isn’t here.');
    const [r, saved] = await Promise.all([e.film || fetch(`${home}film.json`, { cache: 'no-cache' }), told ? look : savedLook(id, e.look)]); if (r.status === 404 || (own && r.status === 403)) throw final('This video isn’t here.'); if (!r.ok) throw new Error('film.json ' + r.status);
    F = await r.json(); if (own && !(KIT.test(F.page) && KIT.test(F.pack?.url) && F.own)) { F = null; throw final('This video isn’t here.'); } stale = false; look = saved; base = new URL(home, location.href); document.title = F.title || 'Commercial'; poster.src = new URL(F.regions?.find((r) => r.id === region())?.poster || F.poster, base); poster.hidden = false;
    const c = document.createElement('canvas').getContext('webgl2'); if (!c) throw told ? new Error('no picture yet') : final('This browser can’t draw this video. Please try another browser.'); c.getExtension('WEBGL_lose_context')?.loseContext();
  }
  if (!packing && F.own) { packing = Promise.all([getPack(F.own), alone ? null : getPack(F.pack)]).then(([own, all]) => (u) => own(u) || (all && all(u))); packing.catch(() => {}); }   // their own files are nowhere else, so they always come
  else if (!packing && F.pack && !alone) { packing = getPack(F.pack); packing.catch(() => {}); }
  // the whole sound is fetched first (about 600 KB), so it never stops to buffer and jumping about is instant
  if (!heard) { let made = look; heard = soundOf(look).catch((e) => { console.warn('sound:', e); made = look = { ...look, music: '', musicVol: 1, voiceVol: 1, sfxVol: 1, takes: {} }; return soundOf(look); }).then((b) => { if (!heardNow) sound.src = heardNow = URL.createObjectURL(b); if (heardIn(look) !== heardIn(made)) hear(look); });   // another choice was made while this one was on its way
  heard.catch(() => {}); }
}
async function build() {
  const old = film; film = document.createElement('iframe'); Object.assign(film, { id: 'film', title: F.title || 'Commercial', tabIndex: -1 }); film.setAttribute('aria-hidden', 'true');   // a new frame each time: a second address in the same one would add a step to the Back button
  film.src = fileAt(F.page).href + '?dpr=1' + (/^[a-z]{1,20}$/.test(look.colour || '') ? '&colour=' + look.colour : '') + (region() ? '&region=' + region() : ''); old.replaceWith(film); fit();
  const w = film.contentWindow, until = performance.now() + 45000; let broke = false, doc = null;
  const watch = () => { if (w.document === doc) return; doc = w.document; for (const n of ['error', 'unhandledrejection']) w.addEventListener(n, () => { broke = true; }, true); };   // a file that never came
  watch(); await packing; meter(.72, 4);
  while (!w.filmReady) { watch(); if (broke || performance.now() > until) throw new Error('film did not start'); await sleep(40); }
  // a slow computer gets the time it needs: starting over would only do the same work again. Give up only when nothing has moved for a long time (filmStep: 0 to 1, told by films that count their steps)
  let done = false; const ready = w.filmReady.then(() => { done = true; }); ready.catch(() => { done = true; });
  for (let step = -1, moved = performance.now(); !done; await Promise.race([ready, sleep(200)])) { const s = w.filmStep ?? -1; if (s !== step) { step = s; moved = performance.now(); meter(.72 + .13 * s, .4); } if (performance.now() - moved > 90000) throw new Error('film did not finish'); }
  await ready; meter(.85, 2.5); await heard; dur = w.duration || 30; w.filmLook = lookFor(look);
  const canvas = w.document.querySelector('canvas'), gl = canvas.getContext('webgl2'), gone = () => { if (gl?.isContextLost()) throw new Error('picture lost'); };
  // put every picture on the graphics chip, in small bites so the page stays alive, then draw the next few seconds once: nothing stutters when it first appears
  let bite = performance.now(); for (const step of w.warm?.() || []) { step(); if (performance.now() - bite > 24) { await sleep(); gone(); bite = performance.now(); } }
  meter(.95, 1.5);   // a film that is a video underneath (noWarm) skips the practice drawing: jumping around it would only fetch more of it
  if (!w.noWarm && !w.artReady) { const from = performance.now(); for (const t of [.1, .8, 1.6, 2.6, 4]) { w.renderAt(Math.min(now + t, dur)); await sleep(); if (performance.now() - from > 2500) break; } }   // a slow device starts sooner instead
  if (!sized && !w.noWarm) {   // see how fast this device draws, and pick the sharpness now: changing it during the first seconds would show
    const px = new Uint8Array(4), took = [], dot = document.createElement('canvas'); dot.width = dot.height = 1; const dc = dot.getContext('2d', { willReadFrequently: true });
    const done = () => { if (gl) gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); else { dc.drawImage(canvas, 0, 0, 1, 1); dc.getImageData(0, 0, 1, 1); } };   // wait until the picture is really drawn, also for a film without WebGL
    const from = performance.now(); for (const t of [12, 18, 2, 12, 18]) { const a = performance.now(); w.renderAt(t); done(); took.push(performance.now() - a); await sleep(); if (performance.now() - from > 1500) break; }
    const ms = took.length > 4 ? took.slice(2).sort((a, b) => a - b)[1] : took[took.length - 1]; if (ms > 28) quality = clamp(Math.sqrt(28 / ms), .45, 1); sized = true;
  }
  gone(); win = w; fit(); draw(now); canvas.addEventListener('webglcontextlost', () => lose(w));
}
function start() {
  return starting ||= (async () => {
    body.classList.remove('failed'); $('lText').textContent = 'Loading...'; meter(0); meter(.3, 6);
    for (let n = 1; ; n++) {
      try { await seen(); await gather(n > 2); await build(); break; }
      catch (e) { console.warn('loading, try ' + n + ':', e); if (e.final) return fail(e.message, true); if (n === 4) return fail('The video didn’t load. Tap to try again.'); stale = true; packing = null; if (!heardNow) heard = null; await sleep(700 * n); }
    }
    meter(1, .2); body.classList.add('ready'); tellParent({ pwReady: true }); body.classList.remove('waiting', 'still'); $('prog').setAttribute('aria-valuemax', dur); showTime();
    if (!told) { told = true; tellParent({ pwReady: true }); if (F.music) { tellParent({ pwTunes: F.music.map((m) => m.name) }); tellParent({ pwMusicNow: tune(look) }); } }
    const go = asked; asked = null; if (go) go(); else warmRest(win);
  })().finally(() => { starting = null; });
}
// while nobody has pressed play, quietly draw the rest of the film once behind the poster
async function warmRest(w) { if (w.noWarm || w.artReady) return; for (let t = 5; t < dur; t++) { await sleep(120); if (win !== w || state !== 'stopped' || document.hidden) return; const a = performance.now(); w.renderAt(t); const ms = performance.now() - a; if (ms > 400) break; if (ms > 45) await sleep(ms * 2); } if (win === w && state === 'stopped') draw(now); }

// ---- leaving and coming back: a phone throws the picture away when the page is out of sight. It is rebuilt by itself, at the same moment, behind a photo of where it was. ----
let losses = 0;
function lose(w) {
  if (win !== w) return; const on = state === 'playing'; pause(); win = null; body.classList.remove('ready'); if (state === 'paused') { if (!$('still').src || on) $('still').src = poster.src; body.classList.add('still'); }
  if (++losses > 2) quality = Math.max(.45, quality * .8);   // it keeps happening: this phone is short of memory, so draw fewer dots
  if (on && !document.hidden) ask(play); else start();
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return check();
  if (asked) { asked = null; body.classList.remove('waiting'); } pause();
  if (win && state === 'paused') try { const c = document.createElement('canvas'); c.width = 960; c.height = 540; c.getContext('2d').drawImage(win.document.querySelector('canvas'), 0, 0, 960, 540); $('still').src = c.toDataURL('image/jpeg', .85); } catch { /* the poster does */ }
});
function check() { if (win) { if (win.document.querySelector('canvas').getContext('webgl2')?.isContextLost()) lose(win); else draw(now); } else if (!body.classList.contains('final')) start(); }
addEventListener('pagehide', pause); addEventListener('pageshow', (e) => { if (e.persisted) check(); }); addEventListener('online', () => { if (body.classList.contains('failed') && !body.classList.contains('final')) start(); });

$('bigPlay').innerHTML = I.play; setState('stopped'); mute(false); fsIcon(); fit(); start();
