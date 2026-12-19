// AD VIDEO beside the music (the user, 2026-12-19: "add the video player in there as well, so we can see the video while
// we're doing it"). The vertical plumber ads are a live composite in ProfilePilot's player (admin/vertical/): shots cut
// from wider clips, the phone-tap shot and three caption lines. This draws the same thing from the same shot list
// (ads/manifest.json, copied from that player) on a 9:16 canvas, driven by the music page's clock, so play, pause,
// seek and section loops move the picture and the music together. The clips stream from the public timelines bucket;
// none of them are stored in this site. Captions are drawn in one plain style (the player's other styles are not copied).
const TL = 'https://storage.googleapis.com/skillsprouts-f2787.firebasestorage.app/timelines/';
const BIZ = { name: 'Capeway Plumbing & Heating', web: 'capewayplumbingandheating.com', phone: '(508) 888-3882' };
const TAP_X = 0.62, WIPE = 0.8, TAP_DUR = 2.5;
const url = (u) => String(u).replace(/^TL\//, TL);
const ease = (p) => p * p * (3 - 2 * p);
function centre(x, t) {
  if (typeof x === 'number') return x;
  if (t <= x[0][0]) return x[0][1];
  for (let i = 1; i < x.length; i++) if (t <= x[i][0]) return x[i - 1][1] + (x[i][1] - x[i - 1][1]) * ease((t - x[i - 1][0]) / (x[i][0] - x[i - 1][0]));
  return x[x.length - 1][1];
}
let tapScript = null;
function loadTapScript(base) {
  if (window.PhoneTap) return Promise.resolve();
  if (!tapScript) tapScript = new Promise((res, rej) => { const s = document.createElement('script'); s.src = base + 'phone-tap.js?v=1'; s.onload = res; s.onerror = e => { tapScript = null; rej(e); }; document.head.appendChild(s); });
  return tapScript;
}

export function makeAdVideo(canvas, spec, base, onState = () => {}) {
  const W = canvas.width, H = canvas.height, g = canvas.getContext('2d');
  const tapCanvas = document.createElement('canvas'); tapCanvas.width = 1376; tapCanvas.height = 768;
  let total = 0, tap = null, dead = false, tapFailed = false, state;
  const shots = spec.shots.map((a) => {
    const s = a === 'tap' ? { tap: true, dur: TAP_DUR, x: TAP_X, wipe: true } : { in: a[1], dur: a[2], x: a[3], wipe: !!a[4] };
    s.start = total; total += s.dur;
    if (!s.tap) {
      const v = s.v = document.createElement('video');
      v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = url(a[0]);
    }
    return s;
  });
  const tapAt = shots.find((s) => s.tap), last = shots[shots.length - 1];
  loadTapScript(base).then(() => window.PhoneTap(url(spec.tap))).then((t) => { tap = t; if (!dead) draw(lastT); }).catch(() => { tapFailed = true; if (!dead) draw(lastT); });
  for (const s of shots) if (s.v) {
    s.v.addEventListener('loadedmetadata', () => { if (!dead && !lastT) seekV(s.v,s.in,false); }, {once:true});
    for (const event of ['loadeddata','seeked','canplay','waiting','error']) {
      s.v.addEventListener(event, () => { if (!dead) draw(lastT); });
    }
  }
  const cues = [
    { text: spec.top, from: 0.25, to: spec.topUntil ? spec.topUntil - 0.2 : tapAt.start - 0.1, y: 0.1 },
    { text: spec.mid, from: tapAt.start + tapAt.dur + 0.5, to: tapAt.start + tapAt.dur + 5, y: 0.5 },
    { text: spec.end, from: last.start + 0.4, to: Infinity, y: 0.72, biz: true },
  ];
  function crop(img, iw, ih, x) {
    const sw = ih * W / H, sx = Math.max(0, Math.min(iw - sw, x * iw - sw / 2));
    g.drawImage(img, sx, 0, sw, ih, 0, 0, W, H);
  }
  function seekV(v, m, playing) { if (!v.seeking && v.readyState && Math.abs(v.currentTime - m) > (playing ? 0.25 : 0.03)) v.currentTime = m; }
  function paint(s, local) {
    if (s.tap) { if (tap) { tap.draw(tapCanvas.getContext('2d'), 1376, 768, Math.min(local, tap.duration - 0.01)); crop(tapCanvas, 1376, 768, s.x); } else { g.fillStyle = '#222'; g.fillRect(0, 0, W, H); } return; }
    const v = s.v;
    if (v.readyState >= 2) crop(v, v.videoWidth, v.videoHeight, centre(s.x, local));
    else { g.fillStyle = '#111'; g.fillRect(0, 0, W, H); }
  }
  function wrap(text, maxW) {
    const words = text.split(' '), lines = []; let cur = '';
    for (const w of words) { const t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
    if (cur) lines.push(cur);
    return lines;
  }
  function caption(c, t) {
    const u = t - c.from, out = Math.max(0, Math.min(1, (t - c.to) / 0.2));
    if (u < 0 || out >= 1) return;
    const a = Math.min(1, u / 0.2) * (1 - out), fs = Math.round(W * 0.062), pad = fs * 0.45;
    g.save(); g.globalAlpha = a; g.font = `800 ${fs}px system-ui, -apple-system, Segoe UI, Roboto, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    const lines = wrap(c.text, W * 0.82);
    if (c.biz) lines.push(BIZ.name, BIZ.web, BIZ.phone);
    const lh = fs * 1.22, h = lines.length * lh + pad * 2, w = Math.min(W * 0.92, Math.max(...lines.map((l) => g.measureText(l).width)) + pad * 2.4);
    const y0 = H * c.y - h / 2 + (1 - Math.min(1, u / 0.25)) * W * 0.02;
    g.fillStyle = 'rgba(255,247,230,0.94)'; g.beginPath(); if (g.roundRect) g.roundRect((W - w) / 2, y0, w, h, fs * 0.5); else g.rect((W - w) / 2, y0, w, h); g.fill();
    lines.forEach((l, i) => { g.fillStyle = c.biz && i >= lines.length - 3 ? '#b51417' : '#222'; g.fillText(l, W / 2, y0 + pad + lh * (i + 0.5)); });
    g.restore();
  }
  let lastT = 0;
  function draw(t) {
    lastT = t;
    let i = shots.length - 1; while (i > 0 && t < shots[i].start) i--;
    const s = shots[i], local = Math.max(0, Math.min(s.dur, t - s.start)), wiping = s.wipe && i > 0 && local < WIPE, prev = wiping ? shots[i - 1] : null;
    const status = s.tap ? (tap ? 'ready' : tapFailed ? 'error' : 'loading')
      : s.v.error ? 'error' : s.v.readyState >= 2 ? 'ready' : 'loading';
    if (status !== state) { state = status; onState(state); }
    if (wiping) {
      paint(prev, prev.dur);
      const d = ease(local / WIPE) * (W + H);
      g.save(); g.beginPath(); g.moveTo(0, 0); g.lineTo(d, 0); g.lineTo(0, d); g.closePath(); g.clip(); paint(s, local); g.restore();
    } else paint(s, local);
    for (const c of cues) caption(c, t);
    if (t > total) { g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 0, W, H); }
  }
  return {
    length: total,
    show(t, playing) {
      if (dead) return;
      let i = shots.length - 1; while (i > 0 && t < shots[i].start) i--;
      const s = shots[i], local = Math.max(0, Math.min(s.dur, t - s.start));
      for (const x of shots) if (x.v && x !== s && !x.v.paused) x.v.pause();
      if (s.v) {
        const m = s.in + local;
        if (playing && t < total) { seekV(s.v, m, true); if (s.v.paused) { try { const pr = s.v.play(); if (pr && pr.catch) pr.catch(() => {}); } catch {} } }
        else { if (!s.v.paused) s.v.pause(); seekV(s.v, m, false); }
      }
      const next = shots[i + 1];
      if (next && next.v && s.start + s.dur - t < 1) seekV(next.v, next.in, false);   // have the next shot's first frame ready
      if (s.wipe && i > 0 && local < WIPE && shots[i - 1].v) seekV(shots[i - 1].v, shots[i - 1].in + shots[i - 1].dur - 0.05, false);
      draw(t);
    },
    pause() { for (const x of shots) if (x.v && !x.v.paused) x.v.pause(); },
    destroy() { dead = true; for (const x of shots) if (x.v) { x.v.pause(); x.v.removeAttribute('src'); x.v.load(); } },
  };
}
