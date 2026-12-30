// The four plumbing verticals, drawn live on a canvas: a port of the kit's plumbers.py, so nothing is ever rendered to video.
// ?f=1..4 picks the film and &c=<client id> fills it from that client's public ad record (no c = the Capeway sample).
// &t=<seconds> draws one still frame and sets window.__ready, for checking a frame against the kit's.
// The sound is the clock: every position below is worked out from the time alone. Coordinates are the kit's 1080x1920.
import { MEDIA_BASE, RECORDS, SOUND, LENGTH, SAMPLE, BELLS, END_CARD, FILMS, MUSIC } from './films.js?v=music';

const W = 1080, H = 1920, S = 2 / 3, D = Math.PI / 180;
const CREAM = '#fff5dc';
const BADGES = [[281, 1226, 227], [766, 1420, 192], [354, 1654, 196]];
const BADGE_AT = [6.31, 7.32, 8.28];
const POSTER_AT = 5.2;

const Q = new URLSearchParams(location.search);
const F = FILMS[Math.min(FILMS.length, Math.max(1, parseInt(Q.get('f'), 10) || 1)) - 1];
// All lettering inside x 90-900, y 285-1245: clear of the apps' captions and buttons, to Meta's margins for ads
// (14% top, 35% bottom). On where the film says so, or with &safe=1.
const SAFE = !!F.safe || Q.has('safe');
const CLIENT = (Q.get('c') || '').trim();
const STILL = Q.has('t') ? Math.min(LENGTH - 1 / 24, Math.max(0, +Q.get('t') || 0)) : null;

const $ = (id) => document.getElementById(id);
const stage = $('stage'), button = $('play'), note = $('note'), bar = $('bar'), spinner = $('spin'), holder = $('clips');
const canvas = $('screen'), main = canvas.getContext('2d', { alpha: false });
const prevCanvas = document.createElement('canvas');
prevCanvas.width = canvas.width; prevCanvas.height = canvas.height;
const prevCtx = prevCanvas.getContext('2d', { alpha: false });
const meter = document.createElement('canvas').getContext('2d');

let g = main, T = 0;           // the context being drawn and the film time being drawn
let C, P, mark = null, SHOTS;  // client, palette, logo image, this film's six shots

/* ---------- small maths, the same as the kit ---------- */
const sat = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => 1 - (1 - sat(x)) ** 3;
const spring = (q) => { const z = sat(q) - 1; return 1 + 2.45 * z ** 3 + 1.45 * z * z; };
const interp = (x, xs, ys) => {
  if (x <= xs[0]) return ys[0];
  for (let i = 1; i < xs.length; i++) if (x <= xs[i]) return ys[i - 1] + (ys[i] - ys[i - 1]) * (x - xs[i - 1]) / (xs[i] - xs[i - 1]);
  return ys[ys.length - 1];
};

/* ---------- text: typeset once, cropped to its ink, then moved word by word ---------- */
const fontOf = (n, b) => (b === 1 ? `400 ${n}px PVFraunces` : `${b} ${n}px PVNunito`);
const labels = new Map();
function label(s, n, w, c, b = 940, it = true) {
  if (!s) return null;
  const key = JSON.stringify([s, n, w, c, b, it]);
  if (labels.has(key)) return labels.get(key);
  const font = fontOf(n, b);
  meter.font = font;
  const len = meter.measureText(s).width;
  const raw = document.createElement('canvas');
  raw.width = Math.ceil((len + n) * S); raw.height = Math.ceil(2 * n * S);
  const x = raw.getContext('2d', { willReadFrequently: true });
  x.scale(S, S);
  if (it) x.transform(1, 0, -0.17, 1, 0.17 * n, 0);
  x.font = font; x.textBaseline = 'middle'; x.fillStyle = c;
  x.fillText(s, Math.floor(n / 2), n);
  const data = x.getImageData(0, 0, raw.width, raw.height).data;
  let l = raw.width, r = -1, top = raw.height, bottom = -1;
  const ink = new Uint8Array(raw.width);
  for (let j = 0; j < raw.height; j++) for (let i = 0; i < raw.width; i++) {
    if (!data[(j * raw.width + i) * 4 + 3]) continue;
    ink[i] = 1;
    if (i < l) l = i; if (i > r) r = i; if (j < top) top = j; if (j > bottom) bottom = j;
  }
  let out = null;
  if (r >= 0) {
    const cv = document.createElement('canvas');
    cv.width = r - l + 1; cv.height = bottom - top + 1;
    cv.getContext('2d').drawImage(raw, l, top, cv.width, cv.height, 0, 0, cv.width, cv.height);
    const gaps = [];
    for (let i = l; i <= r; i++) if (!ink[i]) gaps.push(i - l);
    let width = cv.width / S, height = cv.height / S;
    if (width > w) { height *= w / width; width = w; }
    out = { cv, w: width, h: height, gaps, len, font };
  }
  labels.set(key, out);
  return out;
}
// Draw a typeset label. From "when" each word springs up into place, one after the other.
function place(a, s, x, y, align, when) {
  if (!a) return;
  const left = Math.round(x - (align + 1) * a.w / 2);
  if (when < 0 || T > when + 1.5) { g.drawImage(a.cv, left, Math.round(y - a.h / 2), a.w, a.h); return; }
  const px = a.cv.width / a.w, cuts = [0];
  meter.font = a.font;
  for (let j = 0; j < s.length; j++) {
    if (s[j] !== ' ' || !a.gaps.length) continue;
    const pos = meter.measureText(s.slice(0, j + 1)).width / a.len * a.cv.width;
    cuts.push(a.gaps.reduce((best, z) => (Math.abs(z - pos) < Math.abs(best - pos) ? z : best)));
  }
  cuts.push(a.cv.width);
  for (let j = 0; j < cuts.length - 1; j++) {
    const l = cuts[j], h = cuts[j + 1], q = sat((T - when - 0.104 * j) / 0.34);
    if (q <= 0 || h <= l) continue;
    const k = spring(q), scale = q < 1 ? 0.75 + 0.25 * k : 1;
    const tw = (h - l) / px * scale, th = a.h * scale;
    if (q < 1) g.globalAlpha = sat(q * 3);
    g.drawImage(a.cv, l, 0, h - l, a.cv.height, left + ((h + l) / px - tw) / 2, y - th / 2 + 62 * (1 - k), tw, th);
    g.globalAlpha = 1;
  }
}
const txt = (s, x, y, n, w = 950, c = CREAM, b = 940, it = true, align = 0, when = -1) => place(label(s, n, w, c, b, it), s, x, y, align, when);
// A hopping phone digit changes size every frame, so it is scaled from one typesetting instead of set again.
function digit(ch, x, y, n, colour, when) {
  const base = label(ch, 144, 9999, colour, 1000, false);
  if (!base) return;
  let w = base.w * n / 144, h = base.h * n / 144;
  if (w > 79) { h *= 79 / w; w = 79; }
  place({ ...base, w, h, gaps: [] }, ch, x, y, 0, when);
}

/* ---------- shapes ---------- */
function disc(x, y, r, c) { if (r <= 0) return; g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 2 * Math.PI); g.fill(); }
function rect(x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }
function poly(points, c) {
  g.fillStyle = c; g.beginPath(); g.moveTo(...points[0]);
  for (const p of points.slice(1)) g.lineTo(...p);
  g.closePath(); g.fill();
}
function line(x1, y1, x2, y2, c, w) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
function rounded(x, y, w, h, r, c) {
  g.fillStyle = c; g.beginPath(); g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.fill();
}
function box(x, y, w, h, r, c) { rounded(x + 8, y + 14, w, h, r, '#553e32'); rounded(x + 4, y + 8, w, h, r, '#967558'); rounded(x, y, w, h, r, c); }
function rays(x, y, at, angle) {
  const q = sat((T - at) / 0.54);
  if (q <= 0 || q >= 1) return;
  for (const j of [-1, 0, 1]) {
    const f = angle + j * 0.49, a = 12 + q * 72, b = 14 + q * 72 + Math.sin(q * Math.PI) * 51;
    line(x + Math.cos(f) * a, y + Math.sin(f) * a, x + Math.cos(f) * b, y + Math.sin(f) * b, P.gold, 10);
  }
}
function stroke(x, y, w, at) {
  const z = ease((T - at) / 0.39);
  if (z) poly([[x, y], [x + w * z, y - 12 * z], [x + w * z - 5, y + 5], [x + 4, y + 12]], P.gold);
}
function dots(x, y, sx, sy, n, c) {
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const r = 9 * (1 - Math.hypot(i, j) / n);
    disc(x + sx * (i * 31 + j % 2 * 15), y + sy * j * 27, r, c);
  }
}
function ring(x, y, r) {
  const hoop = (cx, cy, width, c) => {
    if (r <= width) return disc(cx, cy, r, c);
    g.strokeStyle = c; g.lineWidth = width; g.beginPath(); g.arc(cx, cy, r - width / 2, 0, 2 * Math.PI); g.stroke();
  };
  hoop(x + 3, y + 7, 57, '#bc9362');
  hoop(x, y, 56, P.gold);
}
function logo(x, y) {
  box(x - 251, y - 88, 502, 176, 24, mark ? mark.plate : '#fff9eb');
  if (mark) {
    const k = Math.min(448 / mark.w, 148 / mark.h), w = mark.w * k, h = mark.h * k;
    g.drawImage(mark.img, x - w / 2, y - h / 2, w, h);
    return;
  }
  if (!C.descriptor) return txt(C.short.toUpperCase(), x, y, 80, 438, P.brand, 1000, false);
  txt(C.short.toUpperCase(), x, y - 23, 80, 438, P.brand, 1000, false);
  line(x - 190, y + 16, x + 190, y + 16, P.gold, 5);
  txt(C.descriptor.toUpperCase(), x, y + 46, 33, 410, P.dark, 900, false);
}
function badge(x, y, r) {
  disc(x + 9, y + 14, r, P.shadow);
  disc(x, y, r, P.brand);
  r -= 17;
  if (r <= 0) return;
  const step = r < 300 ? 4 : 2, span = r < 300 ? 2.5 : 1.2, rr = r - 1.5;
  g.strokeStyle = P.arc; g.lineWidth = 3; g.beginPath();
  for (let j = 0; j < 360; j += step) {
    g.moveTo(x + rr * Math.cos(j * D), y + rr * Math.sin(j * D));
    g.arc(x, y, rr, j * D, (j + span) * D);
  }
  g.stroke();
}
// The part (sx,sy,sw,sh) of a clip, measured on the kit's 1254x720 frame whatever the file's own size.
const drawable = (v) => !!v && v.readyState >= 2 && v.videoWidth > 0;
function pic(v, sx, sy, sw, sh, dx, dy, dw, dh) {
  if (!drawable(v)) return;
  const kx = v.videoWidth / 1254, ky = v.videoHeight / 720;
  g.drawImage(v, sx * kx, sy * ky, sw * kx, sh * ky, dx, dy, dw, dh);
}
function roundpic(v, sx, sy, side, x, y, r) {
  if (r <= 0) return;
  disc(x, y + 7, r + 12, '#886e51');
  disc(x, y, r + 8, CREAM);
  g.save(); g.beginPath(); g.arc(x, y, r, 0, 2 * Math.PI); g.clip();
  pic(v, sx, sy, side, side, x - r, y - r, 2 * r, 2 * r);
  g.restore();
}
function paper() {
  const fill = g.createLinearGradient(0, 0, 0, H);
  fill.addColorStop(0, 'rgb(255,247,224)'); fill.addColorStop(1, 'rgb(251,229,184)');
  rect(0, 0, W, H, fill);
}

/* ---------- the six shots ---------- */
const endOf = (i) => (i < SHOTS.length - 1 ? SHOTS[i + 1].at : LENGTH);
const shotAt = (t) => { let i = 0; while (i < SHOTS.length - 1 && t >= SHOTS[i + 1].at - 1e-6) i++; return i; };
// When in its shot a clip moves: the first waits for the opening title, the last plays once and holds.
const motion = (i) => (i === 0 ? (F.peek ? { wait: 0.2, long: 4.2 } : { wait: 1.3, long: 4.55 }) : { wait: 0, long: i === 5 ? 5 : endOf(i) - SHOTS[i].at });
function sourceTime(i, t) {
  const s = SHOTS[i], m = motion(i), p = sat((t - s.at - m.wait) / m.long);
  return { p, at: s.lo + (s.hi - s.lo) * p, rate: (s.hi - s.lo) / m.long };
}

function scene(i, t, v) {
  T = t;
  const shot = SHOTS[i], u = t - shot.at, p = sourceTime(i, t).p;
  if (i === 0) return F.peek ? peekOpening(shot, t, v) : opening(shot, t, p, v);
  if (i === 5) return endCard(t, u, v);

  let center = Math.trunc(shot.cx * 1254 + (i === 3 ? 30 * (p - 0.5) : 0));
  const pan = shot.pan;
  if (pan?.sway !== undefined) center = Math.trunc(1254 * (shot.cx + pan.sway * Math.sin(p * 3.14)));
  else if (pan) center = Math.trunc(1254 * (shot.cx + pan.by * ease((p - pan.from) / pan.over)));
  rect(0, 0, W, H, P.dark);
  // Services and payoff sit higher, so the picture is enlarged a little and lifted to keep the face clear.
  const lift = SAFE && i === 3 ? 330 : 0, zoom = lift ? 1.2 : i === 4 && F.payoffZoom || 1;
  pic(v, center - 202, 0, 405, 720, -W * (zoom - 1) / 2, -lift, W * zoom, H * zoom);

  if (i < 3) {
    const lines = [[C.short, C.descriptor], C.facts[0], C.facts[1]];
    lines.forEach((words, j) => {
      if (!words) return;
      let [x, y, r] = SAFE ? (i === 1 && F.closeBadges || [[265, 880, 170], [730, 940, 160], [470, 1095, 145]])[j] : (F.badges || BADGES)[j];
      const a = BADGE_AT[j], k = spring((t - a) / 0.52);
      if (k < 0.05) return;
      x += Math.trunc((1 - k) * (j !== 1 ? -280 : 290));
      y += i === 1 ? Math.trunc(60 * (1 - k) + 8 * Math.sin(3 * u + 3 * j)) : Math.trunc(8 * Math.sin(3 * (t - 5.85) + 3 * j));
      badge(x, y, Math.trunc(k * r));
      if (k > 0.94) rays(x + 130, y - 134, a + 0.27, -0.85);
      if (k <= 0.8) return;
      const one = !words[1];
      txt(words[0], x, one ? y : y - 40, 78, Math.round(r * 1.65), CREAM, j === 0 ? 1 : 940, j !== 0, 0, a + 0.12);
      if (!one) txt(words[1], x, y + 45, j === 0 ? 42 : 89, Math.round(r * 1.72), j < 2 ? P.gold : CREAM, 940, j !== 0, 0, a + 0.24);
    });
  } else if (SAFE && i === 3) {
    const y = 975 + Math.trunc(960 * (1 - spring((u - 0.17) / 0.55)));
    box(95, y, 660, 270, 44, P.brand);
    txt(F.services[0], 130, y + 53, 68, 590, CREAM, 960, true, -1, 11.66);
    txt(F.services[1], 130, y + 131, 80, 590, P.gold, 970, true, -1, 12.48);
    txt(F.services[2], 130, y + 208, 96, 590, P.gold, 1000, true, -1, 12.77);
    stroke(135, y + 257, 459, 12.49);
  } else if (i === 3) {
    rect(0, 1875, W, H - 1875, P.gold);
    const k = spring((u - 0.17) / 0.55), x = 56;
    if (k > 0.06) badge(242, 1642, Math.trunc(514 * k));
    txt(F.services[0], x, 1370, 83, 544, CREAM, 960, true, -1, 11.66);
    txt(F.services[1], x, 1490, 102, 537, P.gold, 970, true, -1, 12.48);
    txt(F.services[2], x, 1614, 128, 550, P.gold, 1000, true, -1, 12.77);
    stroke(x + 5, 1718, 459, 12.49);
  } else if (SAFE) {
    // at the top, over his hair, so the face stays clear
    const y = 295 - Math.trunc(700 * (1 - spring(u / 0.54)));
    box(95, y, 805, 272, 44, P.brand);
    for (let j = 139; j < 860; j += 24) for (const h of [y + 17, y + 255]) line(j, h, j + 12, h, P.dashB, 3);
    txt(F.payoff, 855, y + 71, 74, 700, CREAM, 800, true, 1, 15.48);
    txt(C.cta, 855, y + 171, 100, 700, P.gold, 990, true, 1, 16.04);
    stroke(355, y + 232, 500, 16.21);
    rays(140, y + 136, 16.07, 3.14);
  } else {
    const y = 1414 + Math.trunc(610 * (1 - spring(u / 0.54)));
    box(150, y, 905, 438, 47, P.brand);
    for (let j = 194; j < 1025; j += 24) for (const h of [y + 19, y + 419]) line(j, h, j + 12, h, P.dashB, 3);
    txt(F.payoff, 997, y + 124, 85, 772, CREAM, 800, true, 1, 15.48);
    txt(C.cta, 997, y + 286, 112, 788, P.gold, 990, true, 1, 16.04);
    stroke(460, y + 372, 520, 16.21);
    rays(140, y + 197, 16.07, 3.14);
  }
}

// The blue bar down the left with the headline on it, the same in all four openings. Each word arrives when the
// wide ad's announcer says it (F.said).
function titleBar(t) {
  const x = Math.trunc(-470 * (1 - ease((t - 0.9) / 0.42)));
  rect(x, 0, 454, H, '#aa8047'); rect(x, 0, 447, H, P.gold); rect(x, 0, 433, H, P.brand);
  dots(x + 30, 26, 1, 1, 13, P.dark);
  dots(x + 29, 1890, 1, -1, 13, P.dark);
  for (let j = 20; j < 1920; j += 24) line(x + 411, j, x + 411, j + 12, P.dashA, 3);
  const words = F.headline, count = words.length, said = F.said || FILMS[0].said, dx = SAFE ? 30 : 0, wide = SAFE ? 325 : 348;
  words.forEach((s, j) => {
    const y = (SAFE ? 1180 : 1272) - 109 * (count - 1 - j), a = said[j] - 0.05;
    if (j >= count - 2 && t > a) {
      const set = label(s, 105, wide, CREAM);
      const ex = 25 + dx + Math.trunc(Math.min(376, (set ? set.w : 0) + 37) * ease((t - a) / 0.19));
      poly([[24 + dx, y - 47], [ex, y - 54], [ex - 5, y + 49], [22 + dx, y + 53]], P.flag);
    }
    txt(s, 43 + dx, y, 105, wide, j === 1 ? P.gold : CREAM, 940, true, -1, a);
  });
  stroke(44 + dx, SAFE ? 1240 : 1358, 334, said[count - 1] + 0.25);
  rays(382, 1110, said[count - 2], -1.14);
}

// The company name is drawn after the bar, so it sits on top of it.
function titleName(t) {
  logo(SAFE ? 650 : 770, (SAFE ? 372 : 150) - Math.trunc((SAFE ? 430 : 260) * (1 - ease((t - 1) / 0.5))));
}

// Full screen on the cupboard: the doors creep open on his eyes, then the bar slides in beside him.
function peekOpening(shot, t, v) {
  rect(0, 0, W, H, P.dark);
  pic(v, Math.trunc(shot.cx * 1254) - 202, 0, 405, 720, 0, 0, W, H);
  titleBar(t);
  if (t > 0.9) titleName(t);
}

function opening(shot, t, p, v) {
  paper();
  if (t <= 0.9) return;
  const k = ease((t - 1) / 0.65), left = Math.max(0, Math.trunc(shot.cx * 1254 - 370 + 24 * p));
  if (k > 0.01) roundpic(v, left, 0, 720, 644, 1050, Math.trunc(476 * k));
  ring(1080, 1920, Math.trunc(262 * ease((t - 1.4) / 0.6)) + 1);
  titleBar(t);
  titleName(t);
}

// The tool bag end card (every business without its own van): the whole bag sits in the circle, and the phone
// number is lettered on its brass plate. Measured on the clip's 1254x720 frame.
const BAG = { x: 627, y: 372, plateX: 624, plateY: 515, scale: SAFE ? 0.284 : 0.695, r: SAFE ? 200 : 490, cy: SAFE ? 750 : 890 };
const offscreen = {};
function scrap(name, w, h) {
  const c = offscreen[name] || (offscreen[name] = document.createElement('canvas'));
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  const x = c.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.imageSmoothingQuality = 'high';
  return [c, x];
}
// The clip is wider than it is tall, so the circle above and below it is filled with a soft blur of itself
// (drawn tiny and stretched: canvas filters don't work on every phone).
function bagpic(v, k, cy, r) {
  disc(540, cy + 7, r + 12, '#886e51');
  disc(540, cy, r + 8, CREAM);
  if (!drawable(v)) return;
  const s = Math.pow(1104 / 360, 1 - k) * Math.pow(BAG.scale, k);
  const px = BAG.x, py = 360 + (BAG.y - 360) * k, w = Math.ceil(1254 * s), h = Math.ceil(720 * s);
  g.save(); g.beginPath(); g.arc(540, cy, r, 0, 2 * Math.PI); g.clip();
  const [tiny, a] = scrap('tiny', 32, 18), [soft, b] = scrap('soft', 128, 72);
  a.drawImage(v, 0, 0, 32, 18); b.drawImage(tiny, 0, 0, 128, 72);
  const bh = 2 * r + 80, bw = bh * 1254 / 720;
  g.imageSmoothingQuality = 'high'; g.drawImage(soft, 540 - bw / 2, cy - bh / 2, bw, bh);
  const [sharp, c] = scrap('sharp', w, h);
  c.clearRect(0, 0, w, h); c.drawImage(v, 0, 0, w, h);
  c.globalCompositeOperation = 'destination-in';
  for (const [x1, y1, x2, y2, top, bottom] of [[0, 0, 0, h, 24, 8], [0, 0, w, 0, 10, 10]]) {
    const len = x2 + y2, fade = c.createLinearGradient(x1, y1, x2, y2);
    fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(Math.min(0.4, top / len), '#000');
    fade.addColorStop(Math.max(0.6, 1 - bottom / len), '#000'); fade.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = fade; c.fillRect(0, 0, w, h);
  }
  g.drawImage(sharp, 540 - px * s, cy - py * s);
  g.restore();
}

function endCard(t, u, v) {
  let k = sat((t - 21.42) / 0.82);
  k = k * k * (3 - 2 * k);
  let center = Math.round(1254 * interp(u, [0, 0.7, 1.25, 2.25, 3.25, 5], [0.85, 0.85, 0.816, 0.708, 0.642, 0.58]));
  center = C.van ? Math.min(1051, center) : 627;
  paper();
  if (k > 0.02) { ring(0, 0, 300); ring(W, H, 300); dots(1040, 42, -1, 1, 8, P.brand); dots(42, 1880, 1, -1, 8, P.brand); }
  const bag = !C.van;
  const high = SAFE;
  const r = Math.trunc(1104 - (high ? 904 : bag ? 1104 - BAG.r : 714) * k), cy = Math.trunc(960 - (high ? 210 : bag ? 960 - BAG.cy : 123) * k);
  center = Math.min(1051 - Math.round(157 * k), center);
  if (k === 0) {
    const half = 198 - 22 * ease((u - 2) / 1.07);
    pic(v, center - half, 360 - half * 16 / 9, 2 * half, 2 * half * 16 / 9, 0, 0, W, H);
  } else if (bag) bagpic(v, k, cy, r);
  else {
    const half = 360 - 16 * ease((t - 23.4) / 6);
    roundpic(v, center - half, 360 - half, 2 * half, 540, cy, r);
  }
  if (t <= 22.04) return;
  logo(540, (high ? 326 : 145) - Math.trunc((high ? 490 : 270) * (1 - ease((t - 22.04) / 0.43))));
  const top = high ? 512 : 340;
  txt(C.cta.toUpperCase(), 540, top, 85, high ? 720 : 963, P.brand, 1000, true, 0, 22.16);
  const low = bag && !high ? 123 : 0;   // the bigger circle pushes the name down
  txt(C.name, 540, high ? 1000 : 1332 + low, 66, high ? 720 : 960, P.dark, 1, false, 0, 22.28);
  stroke(200, high ? 1046 : 1393 + low, 680, 22.64);
  rays(907, top, 22.61, 0);
  rays(173, top, 22.61, Math.PI);
  if (C.number && t >= 22.78) {
    [...C.number].forEach((ch, j) => {
      const n = j - (j > 3) - (j > 7);
      const hop = ch === '-' ? 0 : Math.sin(Math.PI * sat((t - BELLS[n] + 0.095) / 0.24));
      const colour = hop > 0.1 ? '#b53129' : P.dark, when = 22.78 + j * 0.027;
      if (high) return digit(ch, 193 + 63 * j, 1105 - 34 * hop, Math.trunc(100 + 18 * hop), colour, when);
      if (!bag) return digit(ch, 100 + 80 * j, 1496 - 42 * hop, Math.trunc(122 + 22 * hop), colour, when);
      const px = 540 + (BAG.plateX - BAG.x) * BAG.scale, py = BAG.cy + (BAG.plateY - BAG.y) * BAG.scale;
      digit(ch, px + 46 * (j - 5.5), py - 22 * hop, Math.trunc(74 + 13 * hop), colour, when);
    });
  }
  // In the smaller circle the number sits below, so the bag's plate carries the trade.
  if (high && bag && C.descriptor && t >= 22.78) txt(C.descriptor.toUpperCase(), 540 + (BAG.plateX - BAG.x) * BAG.scale, BAG.cy + (BAG.plateY - BAG.y) * BAG.scale, 24, 150, P.dark, 900, false, 0, 22.78);
  if (C.website && t >= 23.14 && high) {
    const dy = Math.trunc(340 * (1 - spring((t - 23.14) / 0.54)));
    box(180, 1163 + dy, 720, 82, 41, P.gold);
    disc(222, 1204 + dy, 31, P.brand);
    poly([[199, 1203 + dy], [242, 1184 + dy], [223, 1225 + dy], [219, 1207 + dy]], CREAM);
    txt(C.website, 570, 1205 + dy, 46, 600, P.dark, 950, false, 0, 23.39);
    if (t > 26.6 && t < 27.38) {
      const z = Math.trunc(270 + 540 * sat((t - 26.6) / 0.78));
      line(z, 1236, z + 76, 1236, CREAM, 5);
    }
  } else if (C.website && t >= 23.14) {
    // With the number on the bag, the website moves up into its place.
    const dy = Math.trunc(340 * (1 - spring((t - 23.14) / 0.54))) - (bag ? 32 : 0);
    box(52, 1612 + dy, 976, 139, 69, P.gold);
    disc(124, 1680 + dy, 50, P.brand);
    poly([[90, 1678 + dy], [154, 1650 + dy], [125, 1711 + dy], [119, 1684 + dy]], CREAM);
    txt(C.website, 575, 1682 + dy, 55, 764, P.dark, 950, false, 0, 23.39);
    if (t > 26.6 && t < 27.38) {
      const z = Math.trunc(190 + 740 * sat((t - 26.6) / 0.78));
      line(z, 1734 - (bag ? 32 : 0), z + 76, 1734 - (bag ? 32 : 0), CREAM, 6);
    }
  }
}

/* ---------- one finished frame: the shot, the join with the one before, grain and fades ---------- */
let prevFor = -1;
const JOIN = { 1: 0.52, 3: 0.52, 4: 0.41, 5: 0.61 };
function circle(a, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, 2 * Math.PI); g.clip(); }
// The shot before, as it looked on its last frame: what the new shot shrinks away from or opens over.
function keepPrevious(i, v) {
  if (!drawable(v)) return;
  g = prevCtx;
  g.setTransform(S, 0, 0, S, 0, 0);
  scene(i - 1, SHOTS[i].at - 1 / 24, v);
  g = main;
  prevFor = i;
}
function render(t) {
  const i = shotAt(t), u = t - SHOTS[i].at, v = videos.get(i), join = JOIN[i];
  const joining = join && u < join && prevFor === i;
  g = main;
  g.setTransform(S, 0, 0, S, 0, 0);
  if (joining && i >= 4) {
    g.drawImage(prevCanvas, 0, 0, W, H);
    g.save();
    if (i === 4) circle(g, 540, 820, Math.trunc(1450 * ease(u / join)));
    else circle(g, 540, 750, Math.trunc(1290 * sat(u / join)));
    scene(i, t, v);
    g.restore();
  } else {
    scene(i, t, v);
    if (joining) {
      const k = 1 - sat(u / join) ** 1.6;
      if (k >= 1) g.drawImage(prevCanvas, 0, 0, W, H);
      else if (k > 0) {
        const w = W * k, h = H * k, cx = 540 * k + 480 * (1 - k), cy = 960 * k + 1070 * (1 - k) + 480 * (1 - k) ** 3;
        g.save();
        circle(g, cx, cy, k * (540 + 600 * k ** 4));
        g.drawImage(prevCanvas, cx - w / 2, cy - h / 2, w, h);
        g.restore();
      }
    }
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 0.055;
  g.drawImage(grain, 0, 0);
  const fade = STILL === null && state !== 'playing' && state !== 'paused' ? 1 : Math.min(sat((t - 0.35) / 0.55), sat((29.88 - t) / 0.54));
  g.globalAlpha = 1 - fade;
  if (fade < 1) rect(0, 0, canvas.width, canvas.height, '#000');
  g.globalAlpha = 1;
  bar.style.transform = `scaleX(${sat(t / LENGTH)})`;
  mark_time(t);
}
let grain;
function makeGrain() {
  grain = document.createElement('canvas');
  grain.width = canvas.width; grain.height = canvas.height;
  const x = grain.getContext('2d'), image = x.createImageData(grain.width, grain.height);
  let seed = 4;
  const random = () => { seed = (seed + 0x6D2B79F5) | 0; let z = Math.imul(seed ^ (seed >>> 15), 1 | seed); z ^= z + Math.imul(z ^ (z >>> 7), 61 | z); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
  for (let i = 0; i < image.data.length; i += 4) {
    const n = 128 + 48 * Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
    image.data[i] = image.data[i + 1] = image.data[i + 2] = n;
    image.data[i + 3] = 255;
  }
  x.putImageData(image, 0, 0);
}

/* ---------- files: the free Cloudflare mirror first, Google when it isn't there ---------- */
const CDN = 'https://pocketwatch-media.pages.dev/';
const within = (ms) => (AbortSignal.timeout ? AbortSignal.timeout(ms) : undefined);
const mirrored = fetch(CDN + 'list.json', { signal: within(4000) }).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
const media = async (url) => { const path = (await mirrored)[url]; return path ? CDN + path.replace(/^m\//, 's/') : url; };
function source(element, url) {
  media(url).then((first) => {
    if (element.dropped) return;
    element.addEventListener('error', () => {
      if (element.dropped) return;
      if (element.src !== url) { element.src = url; element.load(); } else element.failed = true;
    });
    element.src = first;
    element.load();
  });
}

/* ---------- clips: only the one showing and the next ones are ever loaded ---------- */
const videos = new Map();
function load(i, start) {
  if (videos.has(i)) return videos.get(i);
  const v = document.createElement('video');
  v.muted = v.defaultMuted = true;
  v.playsInline = true;
  v.preload = 'auto';
  v.setAttribute('playsinline', '');
  // Seeking makes a phone fetch the frame even when it would otherwise stop at the file's header.
  v.addEventListener('loadedmetadata', () => { v.currentTime = v.first ?? Math.max(0.001, SHOTS[i].lo); }, { once: true });
  v.first = start;
  holder.appendChild(v);
  videos.set(i, v);
  source(v, MEDIA_BASE + SHOTS[i].clip + '.mp4');
  return v;
}
function release(i) {
  const v = videos.get(i);
  if (!v) return;
  v.dropped = true;
  v.pause(); v.removeAttribute('src'); v.load(); v.remove();
  videos.delete(i);
}
const seekTo = (v, at) => new Promise((done) => {
  const give = setTimeout(done, 20000);
  const check = () => {
    if (v.failed) { clearTimeout(give); return done(); }
    if (v.readyState >= 1 && !v.seeking && Math.abs(v.currentTime - at) > 0.03) v.currentTime = at;
    if (drawable(v) && !v.seeking && Math.abs(v.currentTime - at) <= 0.03) { clearTimeout(give); return done(); }
    setTimeout(check, 40);
  };
  check();
});
// Keep the clip in step with the sound: small drifts by speed, big ones by jumping.
function follow(v, i, t) {
  if (v.readyState < 1) return;
  const want = sourceTime(i, t);
  if (want.p <= 0 || want.p >= 1) {
    if (!v.paused) v.pause();
    if (!v.seeking && Math.abs(v.currentTime - want.at) > 0.15) v.currentTime = want.at;
    return;
  }
  if (v.paused) v.play().catch(() => {});
  const drift = v.currentTime - want.at;
  let rate = want.rate;
  if (Math.abs(drift) > 0.35 && !v.seeking) v.currentTime = want.at + 0.05;
  else if (Math.abs(drift) > 0.07) rate *= drift > 0 ? 0.9 : 1.1;
  if (Math.abs(v.playbackRate - rate) > 0.01) v.playbackRate = rate;
}

/* ---------- playing ---------- */
let track = SOUND;
// the music picked for this video in the Pocket Watch admin (Creative > Details); none or no answer: the video as made
async function pickedTrack() {
  try {
    const n = FILMS.indexOf(F) + 1;
    const r = await fetch(`${MEDIA_BASE.replace('shared/plumber-verticals/', '')}film-plumber-vertical-${n}/look.json?t=${Date.now()}`, { cache: 'no-store', signal: AbortSignal.timeout(3000) });
    const id = r.ok ? (await r.json()).music : '';
    return MUSIC.includes(id) ? `music-${id}.m4a` : SOUND;
  } catch { return SOUND; }
}
const sound = new Audio();
sound.preload = 'auto';
let state = 'loading', waiting = 0, stalled = 0, heard = 0, heardAt = 0, shown = -1, raf = 0;
const channel = 'BroadcastChannel' in window ? new BroadcastChannel('pw-plumber-verticals') : null;

function clock() {
  const now = performance.now();
  if (sound.currentTime !== heard) { heard = sound.currentTime; heardAt = now; }
  const t = Math.min(LENGTH - 1 / 24, heard + (sound.paused ? 0 : Math.min(0.12, (now - heardAt) / 1000)));
  return t < shown && shown - t < 0.15 ? shown : t;
}
function show(what) {
  state = what;
  stage.dataset.state = what;
  playIcon();
  wake();
  button.hidden = !(what === 'poster' || what === 'paused' || what === 'ended');
  button.setAttribute('aria-label', what === 'ended' ? 'Play again' : 'Play');
}
const busy = (on) => { spinner.hidden = !on; };
function tick() {
  raf = 0;
  if (state !== 'playing') return;
  raf = requestAnimationFrame(tick);
  const t = waiting ? sound.currentTime : clock(), i = shotAt(t), u = t - SHOTS[i].at, v = load(i), now = performance.now();
  for (const [j, other] of videos) if (j !== i && !other.paused && (j < i || !waiting)) other.pause();
  for (const j of [i + 1, i + 2]) if (j < SHOTS.length && SHOTS[j].at - t < 4.5) load(j);
  const unseen = i === 0 && t < 0.9;
  if (waiting) {
    if ((v.readyState >= 3 && !v.seeking) || v.failed || unseen || now - waiting > 10000) {
      if (now - waiting > 10000) v.failed = true;
      waiting = 0; stalled = 0; busy(false);
      sound.play().catch(() => pause());
    } else if (v.readyState >= 1) {
      // A phone may not fetch a paused clip: let it run, it is put back in step when the sound starts again.
      if (v.paused) v.play().catch(() => {});
    }
    return;
  }
  if (!unseen && !v.failed && !drawable(v)) {
    stalled ||= now;
    if (now - stalled > 250) { waiting = now; busy(true); sound.pause(); }
    return;
  }
  stalled = 0;
  follow(v, i, t);
  if (shown >= 0 && Math.abs(t - shown) < 1 / 31) return;
  if (JOIN[i] && u < JOIN[i] && prevFor !== i) keepPrevious(i, videos.get(i - 1));
  if (!JOIN[i] || prevFor === i || u >= JOIN[i]) for (const j of [...videos.keys()]) if (j < i) release(j);
  shown = t;
  render(t);
}
function start() {
  show('playing');
  if (!raf) raf = requestAnimationFrame(tick);
}
function pause() {
  if (state !== 'playing') return;
  show('paused');
  waiting = 0; busy(false);
  sound.pause();
  for (const v of videos.values()) v.pause();
}
function play() {
  if (state === 'loading' || state === 'playing') return;
  if (state === 'poster' || state === 'ended' || sound.failed) {
    if (sound.failed) { sound.failed = false; source(sound, MEDIA_BASE + track); }
    for (const j of [...videos.keys()]) if (j > 0) release(j);
    const first = load(0);
    first.first = undefined;
    if (first.readyState >= 1) first.currentTime = Math.max(0.001, SHOTS[0].lo);
    try { sound.currentTime = 0; } catch { /* not loaded yet */ }
    prevFor = -1; shown = -1; heard = 0; waiting = 0; stalled = 0;
  }
  channel?.postMessage('play');
  start();
  // Called straight from the tap, so the phone lets the sound start.
  sound.play().catch(() => { if (!waiting) pause(); });
}
function finish() {
  show('ended');
  cancelAnimationFrame(raf); raf = 0;
  for (const v of videos.values()) v.pause();
  busy(false);
  render(29.3);
  bar.style.transform = 'scaleX(1)';
}
sound.addEventListener('ended', finish);
sound.addEventListener('pause', () => { if (state === 'playing' && !waiting && !sound.ended) pause(); });
sound.addEventListener('error', () => setTimeout(() => {
  if (!sound.failed) return;
  pause();
  say('The sound didn’t load. Tap to try again.', true);
}, 0));
/* ---------- controls: play, seek, sound, full screen ---------- */
const ui = $('ui'), slider = $('seek'), ppBtn = $('pp'), muteBtn = $('mute'), fsBtn = $('fs');
const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const ICONS = {
  play: 'M7 4v16l13-8z', pause: 'M6 4h4v16H6zm8 0h4v16h-4z',
  loud: 'M3 9v6h4l5 5V4L7 9zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z',
  muted: 'M3 9v6h4l5 5V4L7 9zm18.3.1-1.4-1.4-2.4 2.4-2.4-2.4-1.4 1.4 2.4 2.4-2.4 2.4 1.4 1.4 2.4-2.4 2.4 2.4 1.4-1.4-2.4-2.4z',
  full: 'M4 4h6v2H6v4H4zm10 0h6v6h-2V6h-4zM4 14h2v4h4v2H4zm14 0h2v6h-6v-2h4z',
  small: 'M8 4h2v6H4V8h4zm6 0h2v4h4v2h-6zM4 14h6v6H8v-4H4zm10 0h6v2h-4v4h-2z',
};
let held = null, idleTimer = 0, expanded = false;   // held: null, or whether it was playing when the slider was taken
function playIcon() { if (ppBtn) { const on = state === 'playing'; ppBtn.innerHTML = icon(on ? ICONS.pause : ICONS.play); ppBtn.setAttribute('aria-label', on ? 'Pause' : 'Play'); } }
function mark_time(t) { if (held === null) slider.value = t; const s = Math.floor(+slider.value); $('time').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
function wake() {
  clearTimeout(idleTimer); stage.classList.remove('idle');
  idleTimer = setTimeout(() => { if (state === 'playing' && held === null) stage.classList.add('idle'); }, 2500);
}
async function seek(t) {
  if (state === 'loading') return;
  t = Math.max(0, Math.min(LENGTH - 0.1, t));
  const playing = state === 'playing', i = shotAt(t);
  try { sound.currentTime = t; } catch { /* not loaded yet */ }
  for (const j of [...videos.keys()]) if (j !== i && j !== i + 1) release(j);
  prevFor = -1; shown = -1; heard = sound.currentTime; heardAt = performance.now(); waiting = 0; stalled = 0;
  mark_time(t);
  if (playing) return;   // the next tick picks it up
  show('paused');
  const at = Math.max(0.001, sourceTime(i, t).at);
  await seekTo(load(i, at), at);
  if (state === 'paused' && Math.abs(+slider.value - t) < 0.1) render(t);
}
slider.max = LENGTH;
slider.addEventListener('input', () => { held ??= state === 'playing'; pause(); seek(+slider.value); });
slider.addEventListener('change', () => { const was = held; held = null; if (was) play(); });
ppBtn.onclick = () => { note.hidden = true; if (state === 'playing') pause(); else play(); };
const muteIcon = () => { muteBtn.innerHTML = icon(sound.muted ? ICONS.muted : ICONS.loud); muteBtn.setAttribute('aria-label', sound.muted ? 'Unmute' : 'Mute'); };
muteBtn.onclick = () => { sound.muted = !sound.muted; muteIcon(); wake(); };
// the browser's own full screen, or on an iPhone the page around this frame makes the frame fill the window
const native = () => document.fullscreenElement || document.webkitFullscreenElement;
const fsIcon = () => { const on = expanded || !!native(); fsBtn.innerHTML = icon(on ? ICONS.small : ICONS.full); fsBtn.setAttribute('aria-label', on ? 'Exit full screen' : 'Full screen'); };
async function fullscreen() {
  if (native()) return (document.exitFullscreen || document.webkitExitFullscreen).call(document);
  const root = document.documentElement, ask = root.requestFullscreen || root.webkitRequestFullscreen;
  if (!expanded && ask) try { await ask.call(root); return; } catch { /* fall through */ }
  expanded = !expanded; if (parent !== window) parent.postMessage({ pwFs: expanded }, location.origin); fsIcon();
}
fsBtn.onclick = fullscreen;
addEventListener('message', (e) => { if (e.source === parent && e.origin === location.origin && e.data?.pwFsOff && expanded) { expanded = false; fsIcon(); } });   // closed from the page around it
for (const n of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(n, fsIcon);
ui.addEventListener('click', (e) => { e.stopPropagation(); wake(); });
stage.addEventListener('pointermove', wake);
playIcon(); muteIcon(); fsIcon();

// on a phone the first tap on a playing film brings the controls up; the next one pauses it
let wasIdle = false;
stage.addEventListener('pointerdown', (e) => { wasIdle = e.pointerType === 'touch' && stage.classList.contains('idle'); });
stage.addEventListener('click', () => { note.hidden = true; if (wasIdle) { wasIdle = false; return wake(); } if (state === 'playing') pause(); else play(); });
addEventListener('keydown', (e) => { if (e.code === 'Space') { e.preventDefault(); if (state === 'playing') pause(); else play(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
channel?.addEventListener('message', () => pause());

function say(words, passing) {
  note.textContent = words;
  note.hidden = false;
  note.classList.toggle('passing', !!passing);
}

/* ---------- the client ---------- */
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, k) => '#' + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * k).toString(16).padStart(2, '0')).join('');
const light = (h) => { const [r, gr, b] = rgb(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * gr + 0.0722 * b; };
const contrast = (a, b) => { const [x, y] = [light(a), light(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
function palette(client) {
  if (client.sample) {
    return { brand: client.brand, dark: client.dark, gold: client.accent, shadow: '#08283e', arc: '#86aacc', dashA: '#76a8cc', dashB: '#83aecb', flag: '#ba2735' };
  }
  let brand = /^#[0-9a-f]{6}$/i.test(client.brand || '') ? client.brand : SAMPLE.brand;
  while (contrast(brand, CREAM) < 4.5) brand = mix(brand, '#000000', 0.06);
  const dark = mix(brand, '#000000', 0.4);
  // The red flag behind the headline's last words would vanish on a red brand.
  const near = Math.hypot(...rgb(brand).map((v, i) => v - rgb('#ba2735')[i])) < 90;
  return { brand, dark, gold: SAMPLE.accent, shadow: mix(brand, '#000000', 0.55), arc: mix(brand, '#ffffff', 0.5), dashA: mix(brand, '#ffffff', 0.42), dashB: mix(brand, '#ffffff', 0.48), flag: near ? dark : '#ba2735' };
}
// The same split as ad-factory/vertical-films.mjs, for a client whose words file isn't published.
function splitName(full) {
  const name = String(full).replace(/[,\s]+(incorporated|inc|llc|l\.l\.c|pllc|corp|ltd)\.?$/i, '').trim();
  const trade = /\s(plumbing|plumbers?|piping|heating|drains?|sewer|rooter|water heaters?|mechanical|hvac|air|cooling|septic|roofing|roofers|services?|contractors)\b/gi;
  for (const m of name.matchAll(trade)) {
    const short = name.slice(0, m.index).replace(/[\s,&-]+$/, '');
    if (short.length < 2 || /(^(the|mr\.?|mrs\.?|your|all|best)|\b(of|and))$/i.test(short)) continue;
    return { short, descriptor: name.slice(m.index + 1).trim() };
  }
  return { short: name, descriptor: '' };
}
const pair = (f) => Array.isArray(f) && f.length === 2 && f.every((s) => typeof s === 'string' && s.trim() && s.length <= 40);
async function getClient() {
  if (!CLIENT) return { ...SAMPLE, sample: true };
  if (!/^[a-z0-9][a-z0-9-]{1,120}$/i.test(CLIENT)) return null;
  const get = (url) => fetch(url, { cache: 'no-store', signal: within(10000) }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  const [record, words] = await Promise.all([get(RECORDS + CLIENT + '.json'), get(RECORDS + CLIENT + '/verticals.json')]);
  const biz = record?.name ? record : words; // the public record, else what was published for these films
  if (!biz?.name) return null;
  const split = splitName(biz.name);
  let facts = (words?.facts || []).filter(pair).slice(0, 2);
  if (!facts.length) {
    const serving = (record?.graphics || []).map((x) => /^serving\s+(.{2,30})$/i.exec(x?.params?.subtitle || '')).find(Boolean);
    facts = serving ? [['Serving', serving[1]]] : [];
  }
  return {
    name: biz.name,
    short: words?.short || split.short,
    descriptor: words?.short ? words.descriptor || '' : split.descriptor,
    brand: record?.theme?.primary || words?.brand,
    facts,
    phone: biz.phone || '',
    website: String(biz.website || '').replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/+$/, ''),
    cta: SAMPLE.cta,
    logo: biz.logo?.url ? { url: new URL(biz.logo.url, RECORDS).href, aspect: biz.logo.aspect, plate: biz.logo.plate } : null,
  };
}
function getLogo(logo) {
  if (!logo) return null;
  return new Promise((done) => {
    const img = new Image();
    const give = setTimeout(() => done(null), 10000);
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      clearTimeout(give);
      const w = logo.aspect > 0 ? logo.aspect * 100 : img.naturalWidth, h = logo.aspect > 0 ? 100 : img.naturalHeight;
      const plate = logo.plate === 'dark' ? P.dark : /^#[0-9a-f]{6}$/i.test(logo.plate || '') ? logo.plate : '#fff9eb';
      done(w && h ? { img, w, h, plate } : null);
    };
    img.onerror = () => { clearTimeout(give); done(null); };
    img.src = logo.url;
  });
}

async function fonts() {
  const faces = [new FontFace('PVNunito', 'url(fonts/Nunito.ttf)', { weight: '200 1000' }), new FontFace('PVFraunces', 'url(fonts/Fraunces.ttf)')];
  await Promise.all(faces.map(async (face) => { document.fonts.add(await face.load()); }));
}

async function init() {
  document.title = `${F.name} · plumbing vertical`;
  const [client] = await Promise.all([getClient(), fonts()]);
  if (!client) { busy(false); say('No ad record for this client yet.'); window.__ready = true; return; }
  C = client;
  const digits = String(C.phone).replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
  C.number = digits.length === 10 ? `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}` : '';
  C.van = C.name === 'Capeway Plumbing & Heating' && digits === '5088883882';
  P = palette(C);
  SHOTS = [...F.shots, C.van ? END_CARD.van : END_CARD.other];
  mark = await getLogo(C.logo);
  makeGrain();

  if (STILL !== null) {
    state = 'paused';
    const i = shotAt(STILL), u = STILL - SHOTS[i].at;
    if (JOIN[i] && u < JOIN[i]) {
      const before = load(i - 1);
      await seekTo(before, Math.max(0.001, sourceTime(i - 1, SHOTS[i].at - 1 / 24).at));
      keepPrevious(i, before);
    }
    const at = Math.max(0.001, sourceTime(i, STILL).at);
    await seekTo(load(i, at), at);
    render(STILL);
    busy(false);
    window.__ready = true;
    return;
  }

  const at = sourceTime(0, POSTER_AT).at;
  const first = load(0, at);
  track = await pickedTrack();
  source(sound, MEDIA_BASE + track);
  show('poster');
  render(POSTER_AT);
  await seekTo(first, at);
  busy(false);
  if (state === 'poster') render(POSTER_AT);
  window.__ready = true;
}
init().catch((error) => {
  console.error(error);
  busy(false);
  say('This film didn’t load. Reload to try again.');
});
