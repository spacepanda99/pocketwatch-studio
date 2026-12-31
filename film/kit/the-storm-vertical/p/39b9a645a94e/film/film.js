// THE STORM - Pocket Watch tree service series, film 1. renderAt(seconds) draws exactly that moment; nothing depends on playing in order.
// Story: 2 a.m., a storm. A limb of the old maple crashes down outside the nursery window, by the crib, and the same gust tears a limb off the oak across the yard.
// The parents take the baby up. Dawn: the crew saws both limbs into sections and carries them to the truck (every piece is the grown limb itself, cut up).
// The sun breaks through, and the family pushes the baby's pram up the stone path across the lawn where the limbs lay, to the little tree: the very tree of "The View".
// The end card is the side of the truck.
import { T, clamp, lerp, ss, lin, pop, tw, rnd, kf, path, hex, index, setIndex, loaded, zones, Piece, group, layer, quad, mat, cut, letters, measure, tex, getJ, picture, font, warmers } from './engine.js';
import S from './settings.js';
import { graphics } from './gfx.js';
import { opening } from './opening.js';
import { PaperTree } from './tree.js';
const Q = new URLSearchParams(location.search), W = 1600, H = 900, deg = Math.PI / 180;
const [C, idx, TREE, MAPLE, OAK] = await Promise.all([getJ(S.client), getJ('tex/index.json'), getJ(S.tree), getJ(S.maple), getJ(S.oak)]); setIndex(idx);
await Promise.all([font('Lilita', 'lilita-one-latin-400-normal.woff2'), font('NunitoB', 'nunito-latin-900-normal.woff2')]);
// the logo's own shape, read from the picture, so any client's logo keeps its proportions
const LOGO = C.logo ? await picture(S.logoFolder + C.logo).then(im => im.naturalWidth / im.naturalHeight, () => 398 / 327) : 398 / 327;
const R = new T.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, preserveDrawingBuffer: true }); R.outputColorSpace = T.LinearSRGBColorSpace; R.autoClear = false; R.sortObjects = true;
const scene = new T.Scene(), over = new T.Scene(), cam = new T.PerspectiveCamera(43, 16 / 9, .05, 2000), ocam = new T.OrthographicCamera(0, W, 0, H, -10, 10);
window.__film = { cam, R };   // the tall film moves this film's camera through here

/* ---------- time: the story keeps its own clock. The end card, the payoff before it and the last look stretch to fit the client's pitch ---------- */
const lineOf = re => C.lines.find(l => re.test(l.text)) || C.lines[C.lines.length - 1];
const endAt = C.graphics.find(g => g.kind === 'end card').from, lastWord = Math.max(...C.lines.map(l => l.to));
const A0 = Math.min(14.6, endAt - 4);
const MAP = [[0, 0], [A0, A0], [endAt - .5, 19.0], [endAt + .3, 19.8], [clamp(lastWord, endAt + 4, 27.6), 27.4], [30, 30]];
const story = t => { for (let i = 1; i < MAP.length; i++) if (t <= MAP[i][0]) return lerp(MAP[i - 1][1], MAP[i][1], lin(MAP[i - 1][0], MAP[i][0], t)); return 30; };
// story beats (story seconds)
const B = { flash1: 1.15, flash2: 2.45, snap: 3.35, land: 3.92, wake: 4.02, rush: 4.35, lift: 5.35, hug: 6.25, dawn0: 6.6, dawn1: 8.4, out: 8.0, truck: 8.7, park: 9.65,
  cuts: [10.25, 11.05, 11.85, 12.65, 13.45, 14.2], wave: 14.75, back: 15.6, sun: 16.3, pat: 16.7, fam: 15.7, stop: 18.7 };

/* ---------- the world, back to front ---------- */
const E = 430, V = S.view, out = {};
const add = (d, name, o = {}, z) => { const g = layer(scene, d, z); return Object.assign(new Piece(g, name, o), { g }); };
// the view out of the window can be another kind of country (settings region): its own picture for a layer where it has one, else the film's
const SN = S.region.snow, RI = S.region.dir ? await getJ(S.region.dir + 'index.json') : {};
const own = (slot, name, o) => RI[slot] ? [slot, { ...o, rect: RI[slot], map: tex(S.region.dir + slot + '.webp') }] : [name, o];
const vw = (d, slot, name, o = {}) => add(d, ...own(slot, name, o));
out.sky = vw(900, 'sky', V.sky, { ext: 1000 }); const sun = add(860, 'sun', {}); sun.g.ord = 0;
out.far = vw(260, 'far', V.far, { ext: E, sh: [5, 8, 14, .28] }); 
const clouds = [['cloud1', 420, 1], ['cloud2', 420, -.6], ['cloud3', 420, .7]].map(([n, d, v]) => Object.assign(add(d, n, { sh: [7, 10, 12, .3] }), { v }));
out.mid = vw(170, 'mid', V.mid, { ext: E, sh: [7, 9, 16, .36] });
const birds = [[1010, 122, 1], [1090, 92, .8]].map(([x, y, s], i) => { const g = group(layer(scene, 150), { x, y, s }); return { g, x, y, w1: new Piece(g, 'birdw1', {}), b: new Piece(g, 'birdb', {}), w2: new Piece(g, 'birdw2', {}) }; });
out.t2 = vw(120, 'trees2', V.trees2, { ext: E, sh: [4, 5, 10, .3] }); out.t1 = vw(104, 'trees1', V.trees1, { ext: E, sh: [5, 7, 11, .36] }); out.lake = vw(90, 'water', V.water, { ext: E });
const roadFar = add(65.7, 'road_far', {}); roadFar.renderOrder = 0;
out.rf = roadFar; out.hb = vw(66, 'hills_back', 'hills_back', { ext: E, sh: [3, -5, 12, .3] }); roadFar.mesh.renderOrder = out.hb.mesh.renderOrder + .5;
out.hf = vw(50, 'hills_front', 'hills_front', { ext: 1000, sh: [3, -6, 12, .32] }); /* wide enough to run on under the parked truck */ out.road = add(40, 'road', { ext: 1000, sh: [2, -7, 14, .34] });
// storm clouds: the same paper clouds, bigger and dyed with the night; they clear off to both sides when the sun comes
const storm = [['cloud1', 380, 1.0, 420, 70, 2.4, -1], ['cloud2', 360, .8, 1180, 40, 2.6, 1], ['cloud3', 340, 1.1, 820, 120, 2.2, -1], ['cloud1', 320, .9, 160, 150, 2.0, -1], ['cloud2', 300, 1.2, 1450, 160, 2.1, 1], ['cloud3', 290, .7, 640, 30, 2.8, 1]]
  .map(([n, d, v, x, y, s, side], i) => { const g = layer(scene, d); const r = index[n], cx = r[0] + r[2] / 2, cy = r[1] + r[3] / 2; const p = new Piece(g, n, { rect: [r[0] - cx, r[1] - cy, r[2], r[3]], x, y, s, sh: [9, 12, 16, .32] }); return Object.assign(p, { g, v, x0: x, y0: y, side, i }); });
// lightning: one jagged cut of pale card
const bolt = (() => { const g = layer(scene, 395), pts = [[0, 0]]; let x = 0, y = 0; for (let i = 0; i < 9; i++) { x += (rnd(i * 3.1) - .45) * 46; y += 30 + rnd(i * 5.7) * 14; pts.push([x, y]); } const w = 260, h = 380, ox = 130;
  const m = cut(z => { z.strokeStyle = '#fff8dc'; z.lineWidth = 9; z.lineJoin = 'miter'; z.beginPath(); pts.forEach(([a, b], i) => i ? z.lineTo(ox + a, 10 + b) : z.moveTo(ox + a, 10 + b)); z.stroke(); z.lineWidth = 5; z.beginPath(); z.moveTo(ox + pts[4][0], 10 + pts[4][1]); z.lineTo(ox + pts[4][0] + 50, 10 + pts[4][1] + 46); z.lineTo(ox + pts[4][0] + 64, 10 + pts[4][1] + 90); z.stroke(); }, w, h, 2, { edge: 1.2, light: '#ffffff', dark: 'rgba(80,90,140,.6)' });
  return new Piece(g, 'bolt', { rect: [-ox, -10, w, h], map: m.map, x: 1080, y: 40 }); })();

/* truck: 1 unit = half a picture pixel at distance 40, its wheels at y=440. It parks off to the right, out of the window's sight */
const TX = S.truckX ?? 1640, TY = 625; let truck;
const nameParts = (() => { const g = C.graphics.find(g => g.kind === 'name plate'); return [g.text, g.small]; })();
function makeTruck(par, small) {
  const g = group(par, { s: .5 }), b = group(g, { x: -443, y: -440 }), K = S.truck, r = { g, b };
  new Piece(b, 't_under', { sh: [4, 6, 12, .3] }); r.wheels = [190, 706].map(x => new Piece(b, 't_wheel', { x, y: 392 })); r.body = group(b);
  const q = r.body; new Piece(q, 't_boxtrim', {}); new Piece(q, 't_box', { tint: K.body, sh: [5, 7, 10, .4] }); new Piece(q, 't_boxtrim', { rect: index.t_boxtrim }).visible = false;
  new Piece(q, 't_cab', { tint: K.cab, sh: [6, 6, 10, .35] }); new Piece(q, 't_cabtrim', {});
  if (!small) {
    r.name = signLine(q, nameParts[0], 'Lilita', K.letters, 52, 206, 452, 74); r.small = signLine(q, nameParts[1], 'NunitoB', K.letters, 52, 238, 452, 28);
    r.phone = signLine(q, C.phone, 'Lilita', K.phone, 46, 312, 464, 84, true); r.web = signLine(q, C.website, 'NunitoB', K.letters, 52, 344, 452, 34);
  }
  new Piece(q, 't_door', { tint: K.door, sh: [3, 4, 6, .35] });
  if (!small) { const lw = Math.min(114, 94 * LOGO), lh = lw / LOGO;   /* about two thirds of the door, never stretched */ if (C.logo) r.logo = new Piece(q, 'logo', { rect: [0, 0, lw, lh], map: tex(S.logoFolder + C.logo), x: 576, y: 205, sh: [1.6, 2.2, 2.2, .45], res: 3 }); }
  new Piece(q, 't_mirror', { sh: [3, 4, 5, .35] });
  return r;
}
/** a line of letters cut from card, fitted into a width; each letter its own piece so it can hop */
function signLine(par, str, font, fill, x, base, width, px, each = true, res = 4) {
  const w0 = measure(str, 100, font) / 100; px = Math.min(px, width / w0); let cx = x + (width - w0 * px) / 2; const L = [];
  for (let i = 0; i < str.length; i++) { const ch = str[i], a = measure(str.slice(0, i + 1), px, font) - measure(ch, px, font); if (ch === ' ') continue; const l = letters(ch, px, font, fill, res);
    const p = new Piece(par, ch, { rect: [-l.w / 2, -px * .94, l.w, l.h], map: l.map, x: cx + a - px * .08 + l.w / 2, y: base, sh: [px * .03, px * .045, px * .05, .5], res }); p.bx = p.position.x; p.by = base; p.ch = ch; p.px = px; L.push(p); }
  return L;
}
const tG = layer(scene, 40), loader = person(tG, 2, 'b', .25);
truck = makeTruck(tG);

out.knoll = add(33, 'yard', { ext: E, sh: [2, -6, 12, .3] });
// the lawn runs on under the camera when it looks down from outside the window
out.lawn = (() => { const m = cut(z => { z.fillStyle = '#5f9a4c'; z.fillRect(0, 0, 400, 200); z.fillStyle = 'rgba(40,90,40,.25)'; for (let i = 0; i < 90; i++) z.fillRect(rnd(i) * 400, rnd(i * 3) * 200, 3, 9); }, 400, 200, 1, { edge: 0 }); const g = layer(scene, 31.5); return Object.assign(new Piece(g, 'lawn', { rect: [-900, 640, 3400, 1200], map: m.map }), { g }); })();
function blob(col = 'rgba(4,22,28,1)') { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, col); g.addColorStop(.5, col.replace(/,1\)$/, ',.55)')); g.addColorStop(1, col.replace(/,1\)$/, ',0)')); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new T.CanvasTexture(c); t.premultiplyAlpha = true; return t; }

/* ---------- the trees ---------- */
// all grown by ../tree-system: the old maple by the house, its broken limb, and the sapling, which is The View's tree at the age it has on move-in day
const base = { transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor };
let lowT = 1e9; truck.g.traverse(o => { if (o.isMesh) lowT = Math.min(lowT, o.renderOrder); }); const pile = group(tG);
const MX = 385, MY = 632, MD = 27, MS = S.mapleSize ?? 1.1, ML = S.brokenLimb ?? 0;
const ML_ = layer(scene, MD), mapleO = group(ML_, { x: MX, y: MY, s: MS }), maple = new PaperTree(mapleO, MAPLE, { T, base, light: zones.out, ord: ML_.ord, step: 1e-3 });
// the fallen limb is drawn by its own copy of the maple, so the saw can take it away a section at a time without touching the tree
const clipX = { value: 1e6 };
maple.pose({ age: 1, season: ['a', 'a', 1] });
// the second tree of the yard: an oak, grown by ../tree-system like the maple. The same gust tears a limb off it too
const OX = S.oakX ?? 1470, OY = S.oakY ?? 630, OD = S.oakDepth ?? 31, OS = S.oakSize ?? .46, OSEA = ['g', 'a', .6];
const OL_ = layer(scene, OD), oakO = group(OL_, { x: OX, y: OY, s: OS }), oak = new PaperTree(oakO, OAK, { T, base, light: zones.out, ord: OL_.ord, step: 1e-3 }); oak.pose({ age: 1, season: OSEA });
/** A limb that breaks off one of the grown trees. Every copy of it (falling, lying on the lawn, each sawn section, each piece in the truck) is that same grown limb, cut out of the tree's own skeleton, with the same leaves */
function limbOnly(d, bi) { const keep = new Map([[0, 0]]); d.b.forEach((b, i) => { if (i === bi || (b[0] > 0 && keep.has(b[0]))) keep.set(i, keep.size); }); const ks = [...keep.keys()];
  return { ...d, b: d.b.filter((b, i) => keep.has(i)).map((b, i0) => [keep.get(b[0]) ?? -1, b[1], b[2], b[3], b[4], ks[i0]]), l: d.l.map((l, i) => [l, i]).filter(([l]) => keep.has(l[0])).map(([l, i]) => [keep.get(l[0]), l[1], l[2], l[3], l[4], i]) }; }
/** a stretch of that limb, from f0 to f1 along it (0 = where it broke off, 1 = its tip), as a person would saw it: the side branches go with the stretch they grow from, whole */
function slice(d, f0, f1) {
  const q = d.b[1][4], n = q.length / 4, pt = f => { const x = clamp(f) * (n - 1), i = Math.min(n - 2, Math.floor(x)), u = x - i; return [0, 1, 2, 3].map(c => lerp(q[i * 4 + c], q[(i + 1) * 4 + c], u)); };
  const P = [f0], nq = [...pt(f0)]; for (let k = 1; k < n - 1; k++) { const u = k / (n - 1); if (u > f0 + 1e-4 && u < f1 - 1e-4) { P.push(u); nq.push(...q.slice(k * 4, k * 4 + 4)); } } P.push(f1); nq.push(...pt(f1));
  const re = f => { let j = 0; while (j < P.length - 2 && f > P[j + 1]) j++; return (j + clamp((f - P[j]) / (P[j + 1] - P[j]))) / (P.length - 1); }, inside = at => at >= f0 && (at < f1 || f1 >= 1);
  const keep = new Map([[0, 0], [1, 1]]); d.b.forEach((b, i) => { if (i > 1 && keep.has(b[0]) && (b[0] !== 1 || inside(b[1]))) keep.set(i, keep.size); });
  return { ...d, b: d.b.filter((b, i) => keep.has(i)).map((b, i0) => i0 === 1 ? [b[0], b[1], b[2], b[3], nq, b[5]] : [keep.get(b[0]) ?? -1, b[0] === 1 ? +re(b[1]).toFixed(4) : b[1], b[2], b[3], b[4], b[5]]),
    l: d.l.filter(l => keep.has(l[0]) && (l[0] !== 1 || inside(l[1]))).map(l => [keep.get(l[0]), l[0] === 1 ? re(l[1]) : l[1], l[2], l[3], l[4], l[5]]), mid: pt((f0 + Math.min(f1, 1)) / 2) };
}
function faller(o) {
  const src = o.tree.low[o.k], dir = src.dir, lim = limbOnly(o.data, src.b.i), mk = (par, ord, d) => { const t = new PaperTree(par, d, { T, base, light: zones.out, ord, step: 1e-3 }); t.pose({ age: 1, season: o.season }); t.trunkMesh.m.visible = t.discs.m.visible = false; return t; };
  const F = { o, src, dir, A0: Math.atan2(dir[1], dir[0]), B0: { x: src.b.X, y: src.b.Y }, rest: { x: src.b.X, y: src.b.Y, rot: 0 } }, FR = o.FR, N = FR.length;
  F.L = layer(scene, o.d - .3); F.og = group(F.L, { x: o.x, y: o.y, s: o.s });
  /* on the lawn: the whole limb, then what is left of it each time a section has been carried off */
  F.states = Array.from({ length: N }, (_, k) => { const t = mk(F.og, o.ord, k ? slice(lim, 0, FR[k - 1]) : lim); t.low[0].g.visible = !k; return t; }); F.m = F.states[0].low[0];
  F.pieces = FR.map((f, i) => slice(lim, f, i ? FR[i - 1] : 1));
  /* one sawn section as its own piece: its middle sits at x, y */
  F.copy = (par, ord, i) => { const c = group(par), t = mk(c, ord, F.pieces[i]); return { c, t, m: t.low[0], i, F, mid: F.pieces[i].mid }; };
  F.set = (p, x, y, r, k) => { p.c.position.set(x, y, 0); p.c.rotation.z = r; p.c.scale.set(k, k, 1); p.m.g.position.set(-p.mid[0] / 10, p.mid[1] / 10, 0); p.m.g.rotation.z = 0; };
  F.show = k => F.states.forEach((t, i) => { const g = t.low[0].g; g.visible = i === k; g.position.copy(F.m.g.position); g.rotation.z = F.m.g.rotation.z; });
  return F;
}
/** where the limb is at t: on the tree, breaking, falling onto the lawn, then lying there */
function fallAt(F, t, snap, land, sway) {
  const o = F.o, gone = t >= snap, u = lin(snap, land, t), uu = u * u, bounce = t > land ? Math.sin((t - land) * 26) * Math.exp(-(t - land) * 7) * .05 : 0;
  F.og.rotation.z = sway; const rot = (o.ang - F.A0) * (u < 1 ? ss(0, 1, Math.min(1, u * 1.15)) : 1) + bounce, gx = lerp(F.B0.x, o.rest[0], ss(0, 1, u)), gy = lerp(F.B0.y, o.rest[1], uu);
  const fd = lerp(o.d - .3, o.restD, ss(0, 1, u)), fs = fd * .001; F.L.position.set(-800 * fs, 400 * fs, -fd); F.L.scale.set(fs, -fs, fs); F.L.d = fd;
  F.m.g.rotation.z = rot; F.m.g.position.set(gx, gy, 0); F.rest = { x: gx, y: gy, rot }; return gone;
}
const MAPLE_F = faller({ tree: maple, data: MAPLE, k: ML, d: MD, x: MX, y: MY, s: MS, season: ['a', 'a', 1], ord: ML_.ord + .5, rest: S.fallBase ?? [150, -70], ang: S.fallAngle ?? .05, restD: S.fallDepth ?? 34, FR: S.cutAt ?? [.68, .45, .22, 0] });
const OAK_F = faller({ tree: oak, data: OAK, k: S.oakLimb ?? 0, d: OD, x: OX, y: OY, s: OS, season: OSEA, ord: OL_.ord + .5, rest: S.oakRest ?? [-70, -16], ang: S.oakAngle ?? -Math.PI + .1, restD: S.oakRestDepth ?? 32.6, FR: S.oakCutAt ?? [.5, 0] });
const FALLS = [OAK_F, MAPLE_F], brkM = maple.low[ML], B0 = MAPLE_F.B0;
// the sections in the order they are sawn: the oak's limb first (the crew comes in from that side), then the maple's from its tip back to the trunk
const SEC = [...OAK_F.pieces.map((p, i) => ({ F: OAK_F, i })), ...MAPLE_F.pieces.map((p, i) => ({ F: MAPLE_F, i }))];
const saplingO = group(layer(scene, 30), { x: 1040, y: 602, s: S.treeSize }), sapling = new PaperTree(saplingO, TREE, { T, base, light: zones.out, ord: 10000 - 300, step: 1e-3 }); sapling.pose({ age: .098, season: ['a', 'a', 1] });

const cutFace = new Piece(layer(scene, MD - .35), 'cutface', { s: .55 });

/* ---------- rain, leaves in the wind ---------- */
const rainTex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 1024; const x = c.getContext('2d'); x.lineCap = 'round';
  for (let i = 0; i < 170; i++) { const px = rnd(i * 1.3) * 256, py = rnd(i * 2.7) * 1024, L = 26 + rnd(i * 4.1) * 54; x.strokeStyle = `rgba(214,230,255,${.22 + rnd(i * 9.1) * .35})`; x.lineWidth = 1 + rnd(i * 3.3) * 1.6; x.beginPath(); x.moveTo(px, py); x.lineTo(px - L * .2, py + L); x.stroke(); x.beginPath(); x.moveTo(px, py - 1024); x.lineTo(px - L * .2, py - 1024 + L); x.stroke(); }
  const t = new T.CanvasTexture(c); t.premultiplyAlpha = false; t.wrapS = t.wrapT = T.RepeatWrapping; return t; })();
function rainSheet(d, sp, sc, a) { const g = layer(scene, d), m = mat(rainTex), q = quad.clone(), me = new T.Mesh(q, m); me.position.set(-400, -300, 0); me.scale.set(2400, 1500, 1); me.renderOrder = g.ord; g.add(me); me.sp = sp; me.sc = sc; me.a = a; return me; }
const rains = [rainSheet(13, 2.3, 2.6, .3), rainSheet(19, 1.7, 3.4, .26), rainSheet(25, 1.3, 4.4, .22)];
const drops = (() => { const g = layer(scene, 11.75, 'room'), w = 1190, h = 560;
  const m = cut(z => { for (let i = 0; i < 240; i++) { const x = rnd(i * 1.7) * w, y = rnd(i * 2.9) * h, r = 1.6 + rnd(i * 4.4) * 3.2; z.fillStyle = `rgba(200,220,245,${.35 + rnd(i) * .3})`; z.beginPath(); z.ellipse(x, y, r * .8, r, 0, 0, 7); z.fill(); if (rnd(i * 7.7) < .12) { z.fillRect(x - .8, y, 1.6, 20 + rnd(i * 6.1) * 60); } } }, w, h, 1, { edge: .6, light: 'rgba(255,255,255,.9)', dark: 'rgba(10,20,40,.35)', grain: 0 });
  const p = new Piece(g, 'drops', { rect: [0, 0, w, h], map: m.map, x: 207, y: 93 }); p.mesh.renderOrder = layer(scene, 11.8).ord + .2; return p; })();
const parts = layer(scene, 23), gust = Array.from({ length: 46 }, (_, i) => { const p = new Piece(parts, 'leaf' + i % 2, { sh: [4, 6, 5, .2] }); p.i = i; p.rec(.9, ...(i % 3 ? ['#8e2f1f', '#f2a23a'] : ['#7d2a1c', '#e8673a'])); return p; });
// leaves torn off by the wind: each one flies left to right on its own path and comes round again; a burst when the limb lands
function wind(t, q, strength) { for (const p of gust) { const i = p.i, per = 1.3 + rnd(i * 3.1) * 1.1, ph = rnd(i * 7.3) * per, burst = i < 16, u = burst ? (q - B.land - rnd(i) * .12) / (.9 + rnd(i * 2) * .5) : ((q + ph) % per) / per;
  let on = burst ? u > 0 && u < 1 : strength > .05 && rnd(i * 11.1 + Math.floor((q + ph) / per)) < strength;
  if (on) { const x = burst ? 1000 + (rnd(i * 5) - .2) * 420 * u + 260 * u : lerp(-80, 1720, u), y = burst ? 650 - Math.sin(u * 3.1) * (120 + rnd(i * 9) * 200) + u * 60 : 90 + rnd(i * 13) * 520 + Math.sin(u * 7 + i) * 60 - u * 80;
    p.at(x, y, u * 9 + i); const f = Math.cos(u * 11 + i * 2); p.k(1.15 * (.7 + rnd(i) * .6) * Math.sign(f) * Math.max(.25, Math.abs(f)), 1.15 * (.7 + rnd(i) * .6)); } p.visible = on; } }

/* ---------- the crew ---------- */
const CG = layer(scene, 29.6), feet = [0, 1, 2].map(() => new Piece(CG, 'dot', { rect: [-30, -5, 60, 10], map: blob() }));
function person(par, i, head, size) {
  const g = group(par, { s: size }), arm = () => { const u = new Piece(g, 'c_uarm', { tint: S.crew.sleeve }); u.f = new Piece(u, 'c_farm_' + head, { y: 72 }); return u; }, leg = () => { const h = new Piece(g, 'c_thigh', { y: -8 }); h.s2 = new Piece(h, 'c_shin', { y: 86 }); return h; };
  const P = { g, size }; P.la = arm(); P.saw = new Piece(P.la.f, 'c_saw', { y: 92, rot: Math.PI / 2 }); P.saw.visible = false; P.lb = leg(); P.la2 = leg(); P.head = new Piece(g, 'c_head_' + head, { y: -126, x: 4 }); P.helm = new Piece(P.head, 'c_helmet', { x: 2, y: -60, tint: S.crew.helmet[i] }); P.torso = new Piece(g, 'c_torso', { sh: [4, 5, 6, .35] }); P.ra = arm(); return P;
}
const saw = person(CG, 0, 'a', .5), carry1 = person(CG, 1, 'b', .52), carry2 = person(CG, 2, 'a', .48);
const cones = [1290, 1480].map(x => new Piece(CG, 'cone', { x, y: 616, s: .42, sh: [3, 3, 4, .3] }));
const chips = Array.from({ length: 16 }, (_, i) => Object.assign(new Piece(CG, 'leaf' + i % 2, {}), { i }));
// what is carried away: the leafy tip sections are branches of a little skeleton of their own, the thick ones are logs
SEC.forEach(q => q.cp = q.F.copy(CG, CG.ord + .3, q.i));   /* each sawn section, as the carriers lift it */
const HEAP = [[MAPLE_F, 0], [OAK_F, 0], [MAPLE_F, 1], [OAK_F, 1], [MAPLE_F, 2], [MAPLE_F, 3]].map(([F, i]) => F.copy(pile, lowT - .4, i));   /* the same sections, in the truck */
/** pose a jointed person: y = hips, or with ground = true y is where the lower foot stands. Angles: minus swings forward. Returns where the hands are. */
function setP(P, x, y, f, a, ground) {
  const c = Math.cos, n = Math.sin, z = P.size, ft = (l, k) => [-n(l) * 86 - n(l + k) * 128, -8 + c(l) * 86 + c(l + k) * 128], F = [ft(a.l1 || 0, a.k1 || 0), ft(a.l2 || 0, a.k2 || 0)]; if (ground) y -= Math.max(F[0][1], F[1][1]) * z;
  P.g.position.set(x, y, 0); P.g.scale.set(z * f, z, 1); P.torso.rotation.z = a.t || 0; P.head.rotation.z = a.h || 0; const sx = 126 * n(a.t || 0), sy = -126 * c(a.t || 0); P.head.position.set(sx + 4, sy, 0); for (const q of [P.la, P.ra]) q.position.set(sx, sy + 4, 0);
  P.la.rotation.z = a.la; P.la.f.rotation.z = a.lf || 0; P.ra.rotation.z = a.ra; P.ra.f.rotation.z = a.rf || 0; P.lb.rotation.z = a.l1 || 0; P.lb.s2.rotation.z = a.k1 || 0; P.la2.rotation.z = a.l2 || 0; P.la2.s2.rotation.z = a.k2 || 0;
  const hand = (u, v) => [x + f * z * (sx - n(u) * 72 - n(u + v) * 92), y + z * (sy + 4 + c(u) * 72 + c(u + v) * 92)]; return { l: hand(a.la, a.lf || 0), r: hand(a.ra, a.rf || 0), hip: y, feet: F.map(q => [x + f * z * q[0], y + z * q[1]]) };
}


/* ---------- the room: the nursery ---------- */
const FY = -4.33, gR = layer(scene, 11.64, 'room'), wall = new Piece(gR, 'wall', { ext: 500 }), glass = add(11.8, 'glass', {}, 'room'), frame = new Piece(gR, 'frame', { sh: [8, 10, 12, .45] }), marks = new Piece(gR, 'marks', { x: 330, y: 470 }), snowSill = add(11.9, 'snow_sill', {}, 'out');
glass.mesh.renderOrder = gR.ord - .2; snowSill.mesh.renderOrder = gR.ord - .1;
{ // the window's depth: real side faces of thick card
  const [x0, y0, x1, y1] = [207, 93, 1393, 648], s = .01164, z0 = -11.64, z1 = -12.0, X = x => (x - 800) * s, Y = y => -(y - 400) * s;
  for (const [a, b, sh] of [[[x0, y0], [x0, y1], .82], [[x1, y0], [x1, y1], 1.0], [[x0, y0], [x1, y0], .62], [[x0, y1], [x1, y1], 1.06]]) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([X(a[0]), Y(a[1]), z0, X(b[0]), Y(b[1]), z0, X(b[0]), Y(b[1]), z1, X(a[0]), Y(a[1]), z1], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([.3, .02, .6, .02, .6, .03, .3, .03], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); const m = mat(white(), 'room'); m.uniforms.tint.value.copy(hex('#efe6d2')).multiplyScalar(sh); const q = new T.Mesh(g, m); q.renderOrder = gR.ord - .05; scene.add(q); (out.rev ??= []).push(q); } }
function white() { const c = document.createElement('canvas'); c.width = c.height = 4; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 4, 4); const t = new T.CanvasTexture(c); t.premultiplyAlpha = true; return t; }
function floor(name, ord) { const [x0, y0, w, h] = index[name], nx = 14, ny = 22, p = [], u = [], ix = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const y = y0 + 33 + (h - 33) * j / ny, x = lerp(-420, 2020, i / nx), d = -FY / ((y - 400) * .001); p.push((x - 800) * d * .001, FY, -d); u.push((x - x0) / w, 1 - (y - y0) / h); if (i < nx && j < ny) { const k = j * (nx + 1) + i; ix.push(k, k + 1, k + nx + 2, k, k + nx + 2, k + nx + 1); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(ix); const m = new T.Mesh(g, mat(tex(`tex/${name}.webp`), 'room')); m.renderOrder = ord; scene.add(m); m.op = a => { m.material.uniforms.op.value = a; m.visible = a > .003; }; return m; }
const fDim = floor('floor_dim', 9890), fLit = floor('floor', 9891), bb = blob();
marks.visible = false; snowSill.visible = false;   // The View's height marks and winter sill: not yet, in this film
const PG = layer(scene, 10, 'room'); const foot = (x, y, w) => new Piece(PG, 'dot', { rect: [-w / 2, -11, w, 22], map: bb, x, y });
const cribB = new Piece(layer(scene, 10.5, 'room'), 'crib_back', {}), cribF = new Piece(layer(scene, 10.4, 'room'), 'crib_front', { sh: [6, 8, 10, .35] });
const cribSh = new Piece(layer(scene, 10.55, 'room'), 'dot', { rect: [-230, -16, 460, 32], map: bb, x: 1110, y: 866 }); cribSh.op(.55);
const BL = layer(scene, 10.45, 'room'), baby = new Piece(BL, 'baby', { s: .62 }), bEyes = new Piece(baby, 'babyeyes', { x: -2, y: -76 }), blanket = new Piece(BL, 'blanket', { sh: [3, 4, 5, .35] });
const mobile = new Piece(layer(scene, 10.7, 'room'), 'mobile', { x: 1110, y: -40, s: .9, sh: [8, 12, 10, .25] });
// the couple: built from the same cards as The View, one group per person, each card hinged where a person bends
function couple(par, zone) {
  const A = { root: group(par) }; A.root.zone = zone; const P = (g, n, px, py) => { const r = index[`y_${n}`]; return new Piece(g, `y_${n}`, { rect: [r[0] - px, r[1] - py, r[2], r[3]], x: px, y: py }); };
  A.m = group(A.root, { x: 505, y: 875 }); A.w = group(A.root, { x: 640, y: 875 }); const M = group(A.m, { x: -505, y: -875 }), F = group(A.w, { x: -640, y: -875 }); A.M = M; A.F = F;
  A.shM = new Piece(A.root, 'dot', { rect: [-105, -11, 210, 22], map: bb, x: 505, y: 872 }); A.shW = new Piece(A.root, 'dot', { rect: [-85, -11, 170, 22], map: bb, x: 640, y: 874 });
  A.body = P(M, 'man', 505, 600); A.arm = P(M, 'manarm', 594, 452); A.head = P(M, 'manhead', 510, 418); A.hug = P(M, 'hug', 600, 530);
  A.wbody = P(F, 'woman', 640, 620); A.warm = P(F, 'womanarm', 610, 508); A.whead = P(F, 'womanhead', 620, 486); return A; }
const inC = couple(PG, 'room');
/* ---------- the ending: the lawn is clear again. A path of flat stones crosses it where the limbs lay, and the family comes up it with the baby in a pram ---------- */
const gy = d => 400 + 6330 / d;   /* where the lawn is at depth d, in that layer's own picture units (the crew stand on it at 29.6) */
const PX = d => lerp(S.pathFrom ?? 1160, S.pathTo ?? 975, ss(19, 31.5, d)) + 26 * Math.sin(d * .42);   /* the path's middle at depth d */
const stoneTex = [0, 1, 2, 3].map(v => cut(z => { const n = 11; z.fillStyle = ['#c9bfae', '#bdb4a4', '#d3cab9', '#b7ae9e'][v]; z.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, r = 1 - .16 * rnd(v * 13 + i % n); const x = 60 + Math.cos(a) * 52 * r, y = 30 + Math.sin(a) * 24 * r; i ? z.lineTo(x, y) : z.moveTo(x, y); } z.fill(); z.fillStyle = 'rgba(255,255,255,.18)'; z.beginPath(); z.ellipse(52, 24, 30, 9, -.1, 0, 7); z.fill(); }, 120, 60, 1.5, { edge: 1.4, dark: 'rgba(40,50,30,.5)' }).map);
const stones = []; for (let d = 19.2, i = 0; d < 31.3; d += .62 + d * .012, i++) { const g = layer(scene, d, 'out', 9686 + i * .01), k = 20 / d; stones.push(new Piece(g, 'stone', { rect: [-60, -30, 120, 60], map: stoneTex[i % 4], x: PX(d) + (rnd(i * 3.3) - .5) * 36, y: gy(d) - 2, sx: .9 + rnd(i * 1.7) * .25, sy: .62 * k, rot: (rnd(i * 5.1) - .5) * .3 })); }
// the family: the same couple cards as The View and the nursery, seen from behind; the pram between them, both pushing. Their layer moves back as they walk, so they get smaller as people do
const FAM = layer(scene, 20, 'out', 9760), famG = group(FAM), fam = couple(famG, 'out');
const pram = (() => { const g = group(famG), o = FAM.ord - .02, P = (n, w, h, x, y, draw, sh) => new Piece(g, n, { rect: [-w / 2, -h / 2, w, h], map: cut(draw, w, h, 2, { edge: 1.6 }).map, x, y, ord: o, sh });
  const shade = new Piece(g, 'dot', { rect: [-120, -12, 240, 24], map: bb, x: 0, y: -4, ord: o - .01 }); shade.op(.6);
  const wheel = x => P('pram_wheel', 22, 62, x, -31, z => { z.fillStyle = '#2b2f33'; z.beginPath(); z.ellipse(11, 31, 10, 30, 0, 0, 7); z.fill(); z.fillStyle = '#8d949c'; z.fillRect(8, 26, 6, 10); });
  const axle = P('pram_axle', 170, 10, 0, -34, z => { z.fillStyle = '#9aa1a9'; z.fillRect(0, 2, 170, 6); });
  const w1 = wheel(-78), w2 = wheel(78), body = P('pram_body', 176, 112, 0, -110, z => { z.fillStyle = '#2f5470'; z.beginPath(); z.moveTo(8, 10); z.lineTo(168, 10); z.quadraticCurveTo(170, 96, 120, 108); z.lineTo(56, 108); z.quadraticCurveTo(6, 96, 8, 10); z.fill(); z.fillStyle = '#f2e6cc'; z.fillRect(8, 22, 160, 9); }, [3, 4, 6, .35]);
  const hood = P('pram_hood', 184, 120, 0, -210, z => { z.fillStyle = '#244560'; z.beginPath(); z.moveTo(4, 118); z.bezierCurveTo(4, 10, 180, 10, 180, 118); z.fill(); z.strokeStyle = 'rgba(255,255,255,.22)'; z.lineWidth = 3; for (const k of [.35, .62]) { z.beginPath(); z.moveTo(4 + 88 * (1 - k), 118); z.bezierCurveTo(4 + 88 * (1 - k), 118 - 100 * k, 180 - 88 * (1 - k), 118 - 100 * k, 180 - 88 * (1 - k), 118); z.stroke(); } }, [3, 4, 6, .3]);
  const handle = P('pram_handle', 150, 120, 0, -232, z => { z.strokeStyle = '#c6ccd3'; z.lineWidth = 8; z.lineCap = 'round'; z.beginPath(); z.moveTo(16, 116); z.lineTo(24, 14); z.lineTo(126, 14); z.lineTo(134, 116); z.stroke(); z.strokeStyle = '#3b3f44'; z.lineWidth = 12; z.beginPath(); z.moveTo(44, 14); z.lineTo(106, 14); z.stroke(); });
  return { g, w1, w2, body, hood, handle }; })();


/* ---------- camera: [time, x, y, forward, zoom, tilt] (story seconds) ---------- */
const ex = (TX - 1330) * .04;   // the end card follows the truck wherever it parks
const CAM = [[0, 2.35, -.95, 5.0, 1.12, -7], [.9, 2.2, -.85, 4.6, 1.12, -6.4], [2.5, .3, 0, .6, 1.12, -3.1], [3.3, .3, 0, 1.0, 1.12, -2.9], [6.3, .2, 0, 1.9, 1.12, -2.8], [7.6, -.3, .5, 2.6, 1.12, -3.2],
  [8.25, -1.0, 1.9, 7.6, 1.08, -4.5], [8.75, 9.0, -.1, 12.4, .9, -1], [9.5, 34.0, -.3, 12.8, .86, -1], [10.15, 2.8, -.3, 12.3, .62, -4], [14.9, 2.6, -.3, 12.5, .64, -4],
  [15.6, 2.4, -.5, 11.6, .64, -4.6], [19.0, 2.3, -.55, 12.4, .66, -4.4],
  [19.42, 6.6 + ex * .3, -1.5, 16.6, .9, -1.4], [19.85, 13.6 + ex, -2.6, 22.4, 1.12, .25], [20.25, 19.4 + ex, -4.2, 26.6, 1.12, 0], [20.75, 21.05 + ex, -4.58, 27.6, 1.12, 0], [27, 21.05 + ex, -4.6, 27.85, 1.12, 0], [28.4, 21.05 + ex, -4.58, 28.0, 1.12, 0], [30, 21.0 + ex, -3.6, 30.4, 1.12, -.5]];
const shake = t => { const e = t - B.land; return e > 0 && e < .5 ? Math.sin(e * 70) * .05 * (1 - e / .5) : 0; };
function camera(t) { const g = i => path(t, CAM, i); cam.position.set(g(1) + shake(t), g(2) + shake(t + .3) * .6, -g(3)); cam.fov = 2 * Math.atan(.45 / g(4)) / deg; cam.rotation.set(g(5) * deg, 0, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); }
const dark = new T.Scene(); { const m = new T.Mesh(quad, mat(white(), 'gfx')); m.material.uniforms.tint.value.set(0, 0, 0); m.scale.set(W, H, 1); dark.add(m); }

/* ---------- one moment ---------- */
const LOAD = 20.9, LEAVE = 28.4, v3 = (...a) => new T.Vector3(...a), G = graphics({ over, C, S, signLine, truck, Q, logoAspect: LOGO });
const flashAt = t => Math.max(...[[B.flash1, 1], [B.flash1 + .16, .6], [B.flash2, .45], [B.snap, 1.15], [B.snap + .13, .8]].map(([a, k]) => { const e = t - a; return e >= 0 && e < .5 ? k * Math.exp(-e * 11) : 0; }));
const openLine = opening({ scene, C, flash: flashAt, snap: B.snap, joint: [MX + B0.x * MS, MY + B0.y * MS] });
const NIGHT = { sky: ['#0c1a30', '#3d5888'], far: ['#122338', '#5b7aa6'], mid: ['#101f33', '#4a6a8e'], t2: ['#0b1a29', '#3a5672'], t1: ['#0a1827', '#36526e'], lake: ['#0b1c2c', '#4f78a0'], hb: ['#0d1f26', '#40665e'], hf: ['#0d1f26', '#436c60'], road: ['#132024', '#5c6e6c'], knoll: ['#0d1f18', '#416e56'], rf: ['#132024', '#5c6e6c'], lawn: ['#0d1f18', '#416e56'] };
const DAWN = ['#3e4256', '#f1d6c4'];
function world(t) {
  const q = tw(t), q8 = tw(t, 8), fl = flashAt(t), night = 1 - ss(B.dawn0, B.dawn1, t), dawn = ss(B.dawn0, B.dawn1, t) * (1 - ss(B.sun - .2, B.sun + 1.1, t)), sunny = ss(B.sun - .2, B.sun + 1.1, t), rain = 1 - ss(6.4, 7.4, t);
  const inside = t < 8.62;
  // light: storm night, flashes, a grey dawn, then the sun
  const arr = a => a.isVector3 ? a.toArray() : a, mix3 = (a, b, u) => { a = arr(a); b = arr(b); return v3(...a.map((x, i) => lerp(x, b[i], u))); };
  let L = mix3([.95, .97, 1.02], [1.06, .99, .9], sunny); L = mix3(L, [.36, .4, .6], night); L.add(v3(.6, .65, .8).multiplyScalar(fl)); zones.out.value.copy(L);
  const RN = mix3([.36, .42, .62], [.72, .72, .78], dawn); const RM = mix3(RN, [1.08, 1.0, .88], sunny); zones.room.value.copy(RM.add(v3(.35, .38, .5).multiplyScalar(fl)));
  for (const k in NIGHT) { const p = out[k]; if (!p) continue; const n = night * (1 - fl * .55); if (n > .01) p.rec(n, ...NIGHT[k]); else if (dawn > .01) p.rec(dawn * .45, ...DAWN); else p.rec(0); }
  storm.forEach(c => { const n = night * (1 - fl * .4), away = ss(B.sun - .3, B.sun + 1.3, t); c.rec(n > .01 ? n : dawn * .5, ...(n > .01 ? ['#0e1726', '#46536a'] : ['#6b6f80', '#f4e6dc'])); c.at(c.x0 + q8 * 26 * c.v + c.side * away * 900, c.y0 + Math.sin(q8 * .8 + c.i) * 4 - away * 40); c.op(1 - ss(B.sun + .6, B.sun + 1.4, t)); });
  clouds.forEach((c, i) => { c.at(c.v * q8 * 7, Math.sin(q8 * .7 + i) * 2); c.visible = t > B.sun; });
  sun.at(880, lerp(600, 290, ss(B.sun, B.sun + 1.6, t)), tw(t, 8) * .3); sun.visible = t > B.sun - .1; sun.k(.8);
  birds.forEach((b, i) => { const f = Math.sin(tw(t, 8) * 9 + i * 2) * .35; b.w1.rotation.z = f; b.w2.rotation.z = -f; b.g.visible = t > 8.6; b.g.position.set(b.x + q8 * 26 - (t > 16 ? 300 : 0), b.y - q8 * 5 + Math.sin(q8 + i) * 5, 0); });
  bolt.visible = fl > .25 && t < 4; bolt.at(t < 2 ? 1040 : t < 3 ? 520 : 1210, 30); bolt.op(Math.min(1, fl * 1.2));
  for (const r of rains) { r.visible = rain > .01; r.material.uniforms.op.value = rain * r.a * (1 + fl * .6); const off = (t * r.sp) % 1; r.geometry.attributes.uv.array.set([0, r.sc + off, r.sc * .6, r.sc + off, r.sc * .6, off, 0, off]); r.geometry.attributes.uv.needsUpdate = true; }
  drops.op(inside ? Math.max(.08, 1 - ss(7.2, 9, t)) * (t > 15 ? 0 : 1) : 0);
  wind(t, q8, t < B.snap ? .55 : rain * .35);
  // the old maple in the wind; the limb snaps, falls and lies across the lawn
  { const gale = rain * (1 - ss(5.5, 7.5, t)), sway = Math.sin(q8 * 3.1) * .018 + Math.sin(q8 * 7.7) * .008; mapleO.rotation.z = sway * gale; for (const m of maple.limbs) { m.g.rotation.z = Math.sin(q8 * 2.3 + m.b.i) * .02 * gale; m.g.position.set(m.b.X, m.b.Y, 0); }
    const gone = t >= B.snap + .1; maple.pose({ age: 1, season: ['a', 'a', 1], cut: gone ? { [ML]: 1 } : {} }); brkM.g.visible = !gone; if (!gone) brkM.g.rotation.z += Math.floor(q * 24) % 2 && t > B.snap - .2 ? .02 : 0;   /* before it goes, the limb shakes harder than the rest */
    const oSway = Math.sin(q8 * 2.7 + 1) * .016 * gale; oakO.rotation.z = oSway; for (const m of oak.limbs) { m.g.rotation.z = Math.sin(q8 * 2.1 + m.b.i) * .022 * gale; m.g.position.set(m.b.X, m.b.Y, 0); }
    const oGone = t >= B.snap + .22; oak.pose({ age: 1, season: OSEA, cut: oGone ? { [OAK_F.o.k]: 1 } : {} }); OAK_F.src.g.visible = !oGone;
    fallAt(MAPLE_F, t, B.snap + .1, B.land, mapleO.rotation.z); fallAt(OAK_F, t, B.snap + .22, B.land + .12, oSway);
    /* on the lawn until the carriers have lifted every section */ for (const F of FALLS) { const mine = SEC.map((q, s) => q.F === F ? s : -1).filter(s => s >= 0), lifted = mine.filter(s => q >= B.cuts[s] + .15).length; F.og.visible = (F === MAPLE_F ? gone : oGone) && lifted < mine.length; F.show(Math.min(lifted, mine.length - 1)); }
    cutFace.visible = false; }
  // the little tree by the path: The View's tree, young
  { saplingO.visible = !inside && t < 19.6; saplingO.scale.set(S.treeSize, S.treeSize, 1); saplingO.rotation.z = Math.sin(q8 * 2) * .02; }
  // truck
  { const go = Math.max(0, t - LEAVE), x = 1400 * (1 - ss(B.truck, B.park, q)) + go * go * 800, roll = x / 25; truck.g.position.set(TX + x, TY, 0); truck.g.visible = t > B.truck && x < 1800; truck.wheels.forEach(o => o.rotation.z = roll);
    const run = t < B.park + .1 || t > LEAVE - .15, spring = [B.park, LOAD + .55, LOAD + 2.75].reduce((a, k) => { const e = q - k; return e > 0 && e < 1.4 ? a + Math.sin(e * 15) * Math.exp(-e * 3.6) * 5.5 : a; }, 0);
    truck.body.position.y = spring + (run ? (Math.floor(t * 12) % 2 ? -1.6 : 0) : t > 27 && Math.floor(t * 12) % 2 ? -.5 : 0); truck.body.rotation.z = go ? -.012 * ss(0, .3, go) : spring * .0008; loadUp(t, q, (go > 0 ? x : 0) + TX - 1330); }
  const crewOn = t > 9.0 && t < 15.9; CG.visible = crewOn; if (crewOn) crew(t, q8); else clipX.value = 1e6;
  // room
  for (const o of [wall, frame, glass, fDim, fLit, PG, ...out.rev, cribB, cribF, cribSh, BL, mobile]) o.visible = inside; out.lawn.visible = !inside;
  for (const p of stones) p.visible = !inside && t < 19.6; FAM.visible = t > B.fam && t < 19.6;
  if (inside) nursery(t, q); if (FAM.visible) family(t, q);
}
/** the last branch goes in the box, the truck rocks on its springs, he waves */
function loadUp(t, q, dx) {
  const on = t > 20.2; pile.visible = on; loader.g.visible = on && q < 28.2; if (!on) return; const second = q >= LOAD + 1, e = q - LOAD - (second ? 2.2 : 0), u0 = lin(-.35, .5, e), lift = second ? lin(-1.2, -.5, e) : 1, u = second && e < -.35 ? 1 - lift : u0, busy = q < LOAD + 2.75, st = Math.floor(q * 8) % 2 ? 1 : -1, X = 1212 + dx, x = X - 34, wave = q > 25.2 && (q < 26.4 || q > 27.2);
  setP(loader, x, 476 + 78 * ss(27.8, 28.15, q) - (u0 > 0 && u0 < 1 ? 3 : 0), 1, wave ? { t: -.04, h: .05, la: -2.45, lf: -.1 + st * .3, ra: -.5, rf: -1.3 } : busy ? { t: .1 + .2 * u, h: .08, la: lerp(-2.2, -1.1, u), lf: -.3, ra: lerp(-2.4, -1.2, u), rf: -.25 } : { t: .02, h: .1, la: -.9 - st * .12, lf: -1.5, ra: -.9 + st * .12, rf: -1.5 });
  const lay = (k, x, y, r, v = true) => { const h = HEAP[k]; h.c.visible = v; h.F.set(h, x + dx, y, r - h.F.A0 + (h.F === OAK_F ? Math.PI : 0), S.heapSize ?? .12); }, by = 484 + truck.body.position.y * .5;
  lay(0, 1262, by, -.38); lay(1, 1340, by - 2, -2.72); lay(2, 1284, by, -.62); lay(3, 1326, by + 2, -2.35);
  const k = second ? 5 : 4, sh = e < -.35 && lift === 1 ? st * 1.5 : 0; lay(9 - k, 0, 0, 0, false); lay(k, 1210 + 14 * u * u, lerp(434, 488, u * u) + sh, lerp(-.62, -.12, u), busy && u0 < 1 && lift > 0);
}
/** the crew: one saws the limb into sections from the tip back to the trunk, two carry them off to the truck */
function crew(t, q) {
  const st = Math.floor(q * 8) % 2 ? 1 : -1, sq = Math.sin(q * 14) * .5, WALK = { t: .08, h: 0, la: -sq * .8, lf: -.4, ra: sq * .8, rf: -.4, l1: sq, k1: Math.max(0, sq), l2: -sq, k2: Math.max(0, -sq) }, GY = 614;
  // the cuts are measured along the fallen limb itself and carried onto the crew's ground, so the saw always meets the wood
  const v = new T.Vector3(); CG.updateWorldMatrix(true, false);
  const along = (F, fr) => { const lim = F.m.b; F.m.g.updateWorldMatrix(true, false); const f = clamp(fr) * (lim.n - 1), j = Math.min(lim.n - 2, Math.floor(f)), u = f - j; v.set(lerp(lim.x[j], lim.x[j + 1], u) * lim.gx, lerp(lim.y[j], lim.y[j + 1], u) * lim.g, 0).applyMatrix4(F.m.g.matrixWorld);
    const z = -CG.d, k = (z - cam.position.z) / (v.z - cam.position.z); v.set(lerp(cam.position.x, v.x, k), lerp(cam.position.y, v.y, k), z); CG.worldToLocal(v); return { x: v.x, y: v.y }; };
  const fr = s => SEC[s].F.o.FR[SEC[s].i], CXp = SEC.map((q, s) => along(q.F, fr(s))), CX = CXp.map(p => p.x), MID = SEC.map((q, s) => along(q.F, (fr(s) + (q.i ? SEC[s - 1].F === q.F ? fr(s - 1) : 1 : 1)) / 2)), tipX = along(SEC[0].F, 0).x + 260, n = CX.length, k = B.cuts.filter(c => q >= c).length;   // k sections are off
  const mid = s => MID[s];
  cutFace.visible = false;
  // the sawyer walks in, then at each cut: kneels at the line, saws, steps back
  const walkIn = lin(9.1, 9.95, q), next = Math.min(k, n - 1), cx = CX[next] + 70, prev = k ? CX[k - 1] + 70 : cx, moving = k < n && q > (k ? B.cuts[k - 1] + .15 : 0) && q < B.cuts[next] - .45;
  let sx = lerp(prev, cx, ss(k ? B.cuts[k - 1] + .15 : 9.95, B.cuts[next] - .45, q)); if (walkIn < 1) sx = lerp(1720, cx, walkIn); const done = q > B.cuts[n - 1] + .3, wave = q > B.wave && q < B.back - .2, leave = lin(B.back - .2, B.back + .5, q); if (done) sx = CX[n - 1] + 70 + 700 * leave;
  const sawing = !done && q > B.cuts[next] - .4 && q < B.cuts[next] + .02;
  const sp = walkIn < 1 || moving || leave > 0 ? WALK : wave ? { t: -.05, h: -.15, la: .55, lf: -1.75, ra: -2.8, rf: st * .32, l1: -.12, k1: 0, l2: .12, k2: 0 } : done ? { t: 0, h: -.1, la: -.2, lf: -.4, ra: -.3, rf: -.3, l1: -.1, k1: 0, l2: .1, k2: 0 }
    : { t: .42, h: -.35, la: -.95 - (sawing ? st * .08 : 0), lf: -.55, ra: -1.0, rf: -.6, l1: -1.15, k1: 1.55, l2: .25, k2: 1.25 };
  setP(saw, sx, GY, walkIn < 1 || (leave > 0) ? (leave > 0 ? 1 : -1) : -1, sp, true); saw.saw.visible = !done && walkIn >= 1 && !moving;
  // the carriers: each takes every other section, lifts it, walks it off to the right and comes back
  const EXIT = S.exitX ?? 1760, ppl = [carry1, carry2]; const held = [null, null];
  ppl.forEach((P, j) => { let x = 1720 + j * 60, f = -1, pose = WALK; const inW = lin(9.25 + j * .2, 10.0 + j * .2, q); x = lerp(1720 + j * 120, CX[0] + 120 + j * 90, inW);
    for (let s = j; s < n; s += 2) { const c = B.cuts[s], px = mid(s).x, a = c + .15, b = a + .3, e = b + .7, r = e + .75;
      if (q >= a - .9 && q < a) { x = lerp(s < 2 ? x : EXIT, px + 40, ss(a - .9, a - .05, q)); f = -1; pose = q > a - .1 ? { t: .55, h: -.2, la: -1.1, lf: -.3, ra: -1.2, rf: -.3, l1: -1.2, k1: 1.4, l2: .2, k2: 1.2 } : WALK; }
      if (q >= a && q < b) { x = px + 40; f = -1; const u = lin(a, b, q); pose = { t: lerp(.6, .12, u), h: -.15, la: lerp(-1.1, -1.5, u), lf: -.5, ra: lerp(-1.2, -1.55, u), rf: -.45, l1: lerp(-1.2, -.3, u), k1: lerp(1.4, .3, u), l2: .2, k2: lerp(1.2, .2, u) }; held[j] = s; }
      if (q >= b && q < e) { const u = lin(b, e, q); x = lerp(px + 40, EXIT, u); f = 1; pose = { ...WALK, la: -1.45, lf: -.5, ra: -1.5, rf: -.45, t: .1 }; held[j] = s; }
      if (q >= e && q < r && s + 2 < n) { x = EXIT; f = -1; pose = WALK; }
      if (q >= e && s + 2 >= n) { x = EXIT + 200; } }
    const hands = setP(P, x, GY + 4 + j * 6, f, pose, true); P.hands = hands; });
  // the sections: lying where they were cut until someone lifts them
  const Fw = -cam.position.z;
  for (let s = 0; s < n; s++) { const Q_ = SEC[s], F = Q_.F, c = B.cuts[s], a = c + .15, m = mid(s), j = s % 2, P = ppl[j]; let x = m.x, y = m.y, r = F.rest.rot; const vis = q >= a && q <= c + 1.15;
    if (held[j] === s && P.hands) { const hx = (P.hands.l[0] + P.hands.r[0]) / 2, hy = (P.hands.l[1] + P.hands.r[1]) / 2, u = ss(0, 1, lin(a, a + .3, q)); x = lerp(m.x, hx, u); y = lerp(m.y, hy - 4, u); r += u * (F === OAK_F ? .12 : -.12); }
    const kk = F.o.s * (F.o.restD / (F.o.restD - Fw)) * ((CG.d - Fw) / CG.d); F.set(Q_.cp, x, y, r, kk); Q_.cp.c.visible = vis; }
  // sawdust and leaves at each cut
  for (const p of chips) { const s = p.i % n, e = q - B.cuts[s] + .35 - rnd(p.i) * .3; p.visible = e > 0 && e < .6; if (p.visible) { p.at(CX[s] + (rnd(p.i * 5) - .5) * 60, CXp[s].y - 10 - Math.sin(e * 5) * 50, e * 8 + p.i); p.k(.5); } }
  [saw, carry1, carry2].forEach((P, j) => { const F = P === saw ? null : P.hands; }); feet.forEach(f => f.visible = false);
  cones.forEach(c => c.visible = true);
}
/** inside: the baby asleep in the crib, the crash, the parents come running, she takes the baby up */
function nursery(t, q) {
  const A = inC, k = .5 + .5 * ss(B.sun - .1, B.sun + .6, t); fLit.op(1); fDim.op(0);
  const swing = Math.sin(q * 2.2) * .03 + (t > B.land ? Math.sin((t - B.land) * 6) * Math.exp(-(t - B.land) * 1.2) * .16 : 0); mobile.rotation.z = swing;
  // the baby: asleep, startled awake by the crash, lifted to her shoulder
  const lift = ss(B.lift, B.lift + .5, q), awake = q > B.wake && !(q > 4.6 && q < 4.68) && !(q > 6.9 && q < 6.98);
  const bx = lerp(1105, 0, 0), WX = S.womanX ?? 1065, MXr = S.manX ?? 905, come = ss(B.rush, B.rush + .9, q), wdx = (WX - 640) + 520 * (1 - come), mdx = (MXr - 505) + 640 * (1 - come);
  const hop = Math.abs(Math.sin(come * Math.PI * 3)) * 9 * (come > 0 && come < 1), bend = lin(B.lift - .35, B.lift, q) * (1 - lin(B.lift + .25, B.lift + .6, q));
  A.root.visible = q > B.rush; A.w.position.set(640 + wdx, 875 - hop * .8, 0); A.m.position.set(505 + mdx, 875 - hop, 0); A.w.rotation.z = .16 * bend; A.m.rotation.z = 0;
  const hold = lin(B.hug, B.hug + .25, q) > .5; A.hug.visible = hold; A.arm.visible = !hold; A.warm.visible = q < B.lift + .25; A.head.rotation.z = q > 6.6 && q < 7.4 ? .2 : .06; A.whead.rotation.z = lift > .5 ? -.08 : .1;
  A.shM.at(505 + mdx, 872); A.shW.at(640 + wdx, 874);
  // in the crib she lies on her back, head on the pillow; then she rides up to her mother's shoulder
  const lx = 1080, ly = 684, sx = 702 + wdx, sy = 520 - hop * .8;
  baby.at(lerp(lx, sx, lift), lerp(ly, sy, lift) - Math.sin(lift * Math.PI) * 60, lerp(-1.5, .1, lift) + (lift >= 1 ? Math.sin(q * 6) * .04 : 0) + (q > B.wake && q < B.wake + .3 && lift <= 0 ? Math.sin(q * 60) * .03 : 0)); baby.k(lerp(.6, .74, lift));
  bEyes.visible = awake; blanket.at(lerp(1112, sx - 16, lift), lerp(ly - 4, sy - 17, lift), lerp(-1.45, -.1, lift)); blanket.k(lerp(.66, .62, lift), lerp(.55, .5, lift));
  baby.visible = blanket.visible = q < 15; BL.ord = lift > .2 ? PG.ord + 1 : 10000 - 104.5; baby.mesh.renderOrder = blanket.mesh.renderOrder = 0;
  if (lift > .2) { for (const p of [baby, blanket]) { p.mesh.renderOrder = PG.ord + 2 + (p === blanket ? .01 : 0); if (p.shadow) p.shadow.renderOrder = PG.ord + 1.9; } bEyes.mesh.renderOrder = PG.ord + 2.005; }
  else { for (const p of [baby, blanket]) { p.mesh.renderOrder = BL.ord + (p === blanket ? .01 : 0); if (p.shadow) p.shadow.renderOrder = BL.ord - .01; } bEyes.mesh.renderOrder = BL.ord + .005; }
  if (t > 15) A.root.visible = false;
}
/** the ending: they come up the path pushing the pram, where the limbs lay, and stop by the little tree */
function family(t, q) {
  const A = fam, u = ss(B.fam, B.stop, q), d = lerp(S.famFrom ?? 20.6, S.famTo ?? 29.6, u), fs = d * .001, k = 10 / d, step = u > 0 && u < .97 ? 1 - ss(B.stop - .5, B.stop, q) : 0, ph = q * 9.5;
  FAM.position.set(-800 * fs, 400 * fs, -d); FAM.scale.set(fs, -fs, fs); FAM.d = d;
  const bob = Math.abs(Math.sin(ph)) * 10 * step; famG.scale.set(k, k, 1); famG.position.set(PX(d) - 572 * k, gy(d) - 875 * k, 0);
  A.m.position.set(486, 875 - bob, 0); A.w.position.set(664, 875 - Math.abs(Math.sin(ph + 1.6)) * 8 * step, 0); A.m.rotation.z = Math.sin(ph) * .025 * step; A.w.rotation.z = Math.sin(ph + 1.6) * .025 * step;
  A.hug.visible = false; A.arm.visible = A.warm.visible = true; A.arm.rotation.z = .2; A.warm.rotation.z = -.22; A.head.rotation.z = q > B.stop - .2 ? .16 : .04; A.whead.rotation.z = q > B.stop ? -.14 : -.04;
  A.shM.at(486, 872); A.shW.at(664, 874); pram.g.position.set(575, 866 - bob * .3, 0); pram.g.rotation.z = Math.sin(ph * 2) * .006 * step;
}
/** the exact picture at t seconds */
R.info.autoReset = false; window.stats = () => ({ calls: R.info.render.calls, triangles: R.info.render.triangles, textures: R.info.memory.textures });   // for checking the budgets
window.renderAt = (t, w) => { t = clamp(+t, 0, 30); const s = story(t); camera(s); world(s); openLine(Q.get('graphics') === '0' ? 99 : s); G.at(t, s); R.info.reset(); R.clear(); R.render(scene, cam); if (Q.get('graphics') !== '0') R.render(over, ocam); const f = Math.max(1 - lin(0, .2, t), lin(28.8, 29.8, t)); if (f > 0) { dark.children[0].material.uniforms.op.value = f; R.render(dark, ocam); } };
window.duration = 30; const size = () => { const w = innerWidth, h = innerHeight, k = Math.min(w / 16, h / 9); R.setPixelRatio(+(Q.get('dpr') || window.devicePixelRatio || 1)); R.setSize(Math.round(k * 16), Math.round(k * 9)); };
size(); window.warm = () => warmers(R); window.filmReady = loaded().then(() => { window.renderAt(+(Q.get('t') || 0)); });
await window.filmReady; addEventListener('resize', () => { size(); window.renderAt(window.now || 0); });
if (Q.get('play') !== null) { const a = performance.now(); (function f() { window.now = ((performance.now() - a) / 1000) % 30; window.renderAt(window.now); requestAnimationFrame(f); })(); }
