// THE STORM - Pocket Watch tree service series, film 1. renderAt(seconds) draws exactly that moment; nothing depends on playing in order.
// Story: 2 a.m., a storm. A limb of the old maple crashes down outside the nursery window, by the crib. The parents take the baby up.
// Dawn: the crew cuts the limb into sections and carries it away. The sun breaks through, and the couple plants a tiny sapling where it fell:
// the very tree of "The View" (same skeleton, same seed, same spot). The end card is the side of the truck.
import { T, clamp, lerp, ss, lin, pop, tw, rnd, kf, path, hex, index, setIndex, loaded, zones, Piece, group, layer, quad, mat, cut, letters, measure, tex, getJ, picture, font, warmers } from './engine.js';
import S from './settings.js';
import { graphics } from './gfx.js';
import { opening } from './opening.js';
import { PaperTree } from './tree.js';
const Q = new URLSearchParams(location.search), W = 1600, H = 900, deg = Math.PI / 180;
const [C, idx, TREE, CUTT, MAPLE] = await Promise.all([getJ(S.client), getJ('tex/index.json'), getJ(S.tree), getJ(S.cuttings), getJ(S.maple)]); setIndex(idx);
await Promise.all([font('Lilita', 'lilita-one-latin-400-normal.woff2'), font('NunitoB', 'nunito-latin-900-normal.woff2')]);
// the logo's own shape, read from the picture, so any client's logo keeps its proportions
const LOGO = await picture(S.logoFolder + C.logo).then(im => im.naturalWidth / im.naturalHeight, () => 398 / 327);
const R = new T.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, preserveDrawingBuffer: true }); R.outputColorSpace = T.LinearSRGBColorSpace; R.autoClear = false; R.sortObjects = true;
const scene = new T.Scene(), over = new T.Scene(), cam = new T.PerspectiveCamera(43, 16 / 9, .05, 2000), ocam = new T.OrthographicCamera(0, W, 0, H, -10, 10);

/* ---------- time: the story keeps its own clock. The end card, the payoff before it and the last look stretch to fit the client's pitch ---------- */
const lineOf = re => C.lines.find(l => re.test(l.text)) || C.lines[C.lines.length - 1];
const endAt = C.graphics.find(g => g.kind === 'end card').from, lastWord = Math.max(...C.lines.map(l => l.to));
const A0 = Math.min(14.6, endAt - 4);
const MAP = [[0, 0], [A0, A0], [endAt - .5, 19.0], [endAt + .3, 19.8], [clamp(lastWord, endAt + 4, 27.6), 27.4], [30, 30]];
const story = t => { for (let i = 1; i < MAP.length; i++) if (t <= MAP[i][0]) return lerp(MAP[i - 1][1], MAP[i][1], lin(MAP[i - 1][0], MAP[i][0], t)); return 30; };
// story beats (story seconds)
const B = { flash1: 1.15, flash2: 2.45, snap: 3.35, land: 3.92, wake: 4.02, rush: 4.35, lift: 5.35, hug: 6.25, dawn0: 6.6, dawn1: 8.4, out: 8.0, truck: 8.7, park: 9.65,
  cuts: [10.25, 11.05, 11.85, 12.65, 13.45, 14.2], wave: 14.75, back: 15.6, sun: 16.3, pat: 16.7, stand: 17.75, hold: 18.15 };

/* ---------- the world, back to front ---------- */
const E = 430, V = S.view, out = {};
const add = (d, name, o = {}, z) => { const g = layer(scene, d, z); return Object.assign(new Piece(g, name, o), { g }); };
out.sky = add(900, V.sky, { ext: E }); const sun = add(860, 'sun', {}); sun.g.ord = 0;
out.far = add(260, V.far, { ext: E, sh: [5, 8, 14, .28] }); 
const clouds = [['cloud1', 420, 1], ['cloud2', 420, -.6], ['cloud3', 420, .7]].map(([n, d, v]) => Object.assign(add(d, n, { sh: [7, 10, 12, .3] }), { v }));
out.mid = add(170, V.mid, { ext: E, sh: [7, 9, 16, .36] });
const birds = [[1010, 122, 1], [1090, 92, .8]].map(([x, y, s], i) => { const g = group(layer(scene, 150), { x, y, s }); return { g, x, y, w1: new Piece(g, 'birdw1', {}), b: new Piece(g, 'birdb', {}), w2: new Piece(g, 'birdw2', {}) }; });
out.t2 = add(120, V.trees2, { ext: E, sh: [4, 5, 10, .3] }); out.t1 = add(104, V.trees1, { ext: E, sh: [5, 7, 11, .36] }); out.lake = add(90, V.water, { ext: E });
const roadFar = add(65.7, 'road_far', {}); roadFar.renderOrder = 0;
out.rf = roadFar; out.hb = add(66, 'hills_back', { ext: E, sh: [3, -5, 12, .3] }); roadFar.mesh.renderOrder = out.hb.mesh.renderOrder + .5;
out.hf = add(50, 'hills_front', { ext: 1000, sh: [3, -6, 12, .32] }); /* wide enough to run on under the parked truck */ out.road = add(40, 'road', { ext: 1000, sh: [2, -7, 14, .34] });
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
  if (!small) { const lw = Math.min(114, 94 * LOGO), lh = lw / LOGO;   /* about two thirds of the door, never stretched */ r.logo = new Piece(q, 'logo', { rect: [0, 0, lw, lh], map: tex(S.logoFolder + C.logo), x: 576, y: 205, sh: [1.6, 2.2, 2.2, .45], res: 3 }); }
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

out.knoll = add(33, 'knoll', { ext: E, sh: [2, -6, 12, .3] });
// the lawn runs on under the camera when it looks down from outside the window
out.lawn = (() => { const m = cut(z => { z.fillStyle = '#5f9a4c'; z.fillRect(0, 0, 400, 200); z.fillStyle = 'rgba(40,90,40,.25)'; for (let i = 0; i < 90; i++) z.fillRect(rnd(i) * 400, rnd(i * 3) * 200, 3, 9); }, 400, 200, 1, { edge: 0 }); const g = layer(scene, 31.5); return Object.assign(new Piece(g, 'lawn', { rect: [-900, 640, 3400, 1200], map: m.map }), { g }); })();
function blob(col = 'rgba(4,22,28,1)') { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, col); g.addColorStop(.5, col.replace(/,1\)$/, ',.55)')); g.addColorStop(1, col.replace(/,1\)$/, ',0)')); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new T.CanvasTexture(c); t.premultiplyAlpha = true; return t; }

/* ---------- the trees ---------- */
// all grown by ../tree-system: the old maple by the house, its broken limb, and the sapling, which is The View's tree at the age it has on move-in day
const base = { transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor };
let lowT = 1e9; truck.g.traverse(o => { if (o.isMesh) lowT = Math.min(lowT, o.renderOrder); }); const pile = group(tG), heap = new PaperTree(pile, CUTT, { T, base, light: zones.out, ord: lowT - .4, step: 1e-3 }); heap.pose({ age: 1, season: ['a', 'a', 1], cut: { 0: 1, 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 } }); heap.trunkMesh.m.visible = heap.discs.m.visible = false; heap.low.forEach((m, i) => { m.g.scale.set(.36, .36, 1); m.g.position.z = 0; });
const MX = 385, MY = 632, MD = 27, MS = S.mapleSize ?? 1.1, ML = S.brokenLimb ?? 0;
const ML_ = layer(scene, MD), mapleO = group(ML_, { x: MX, y: MY, s: MS }), maple = new PaperTree(mapleO, MAPLE, { T, base, light: zones.out, ord: ML_.ord, step: 1e-3 });
// the fallen limb is drawn by its own copy of the maple, so the saw can take it away a section at a time without touching the tree
const clipX = { value: 1e6 }, FL = layer(scene, MD - .3), fallO = group(FL, { x: MX, y: MY, s: MS }), fall = new PaperTree(fallO, MAPLE, { T, base, light: zones.out, ord: ML_.ord + .5, step: 1e-3, clip: clipX });
maple.pose({ age: 1, season: ['a', 'a', 1] }); fall.pose({ age: 1, season: ['a', 'a', 1] });
fall.trunkMesh.m.visible = fall.discs.m.visible = false; const brk = fall.low[ML], brkM = maple.low[ML];
for (const m of fall.limbs) if (m !== brk) m.g.visible = false;
const B0 = { x: brk.b.X, y: brk.b.Y }, A_0 = Math.atan2(brk.dir[1], brk.dir[0]);
const saplingO = group(layer(scene, 30), { x: 1040, y: 602, s: S.treeSize }), sapling = new PaperTree(saplingO, TREE, { T, base, light: zones.out, ord: 10000 - 300, step: 1e-3 }); sapling.pose({ age: .098, season: ['a', 'a', 1] });
const mound = new Piece(layer(scene, 30.1), 'dot', { rect: [-46, -9, 92, 18], map: blob('rgba(60,34,20,1)'), x: 1040, y: 604 });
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
const carried = new PaperTree(group(CG), CUTT, { T, base, light: zones.out, ord: CG.ord + .3, step: 1e-3 }); carried.pose({ age: 1, season: ['a', 'a', 1], cut: { 0: 1, 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 } }); carried.trunkMesh.m.visible = carried.discs.m.visible = false;
const logs = ['log_b', 'log_b', 'log_a'].map((n, i) => new Piece(CG, n, { s: .62 + i * .06, sh: [3, 4, 5, .35] }));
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
// outside, at the sapling: the same couple at their true size for that distance, with the baby and a shovel
const OL = layer(scene, 29.2), OK_ = 10 / 29.2, outG = group(OL, { s: OK_ }), outC = couple(outG, 'out');
const oBaby = new Piece(outC.F, 'baby', { s: .62 }), oEyes = new Piece(oBaby, 'babyeyes', { x: -2, y: -76 }), oBlanket = new Piece(outC.F, 'blanket', { sh: [3, 4, 5, .35] });
const shovel = new Piece(outC.M, 'shovel', { s: 1.05, sh: [3, 4, 5, .35] });

/* ---------- camera: [time, x, y, forward, zoom, tilt] (story seconds) ---------- */
const ex = (TX - 1330) * .04;   // the end card follows the truck wherever it parks
const CAM = [[0, 2.35, -.95, 5.0, 1.12, -7], [.9, 2.2, -.85, 4.6, 1.12, -6.4], [2.5, .3, 0, .6, 1.12, -3.1], [3.3, .3, 0, 1.0, 1.12, -2.9], [6.3, .2, 0, 1.9, 1.12, -2.8], [7.6, -.3, .5, 2.6, 1.12, -3.2],
  [8.25, -1.0, 1.9, 7.6, 1.08, -4.5], [8.75, 9.0, -.1, 12.4, .9, -1], [9.5, 34.0, -.3, 12.8, .86, -1], [10.15, 2.8, -.3, 12.3, .62, -4], [14.9, 2.6, -.3, 12.5, .64, -4],
  [15.35, 1.0, -.2, 12.0, .8, -3], [15.85, -1.4, 0, 7.2, 1.06, -2.6], [16.3, -.5, 1.3, 2.0, 1.12, -6.8], [19.0, -.45, 1.3, 2.7, 1.12, -6.6],
  [19.32, 1.7, .5, 7.5, 1.12, -1.4], [19.5, 4.6 + ex * .3, .6, 13, 1.12, .8], [19.85, 13.6 + ex, -2.6, 22.4, 1.12, .25], [20.25, 19.4 + ex, -4.2, 26.6, 1.12, 0], [20.75, 21.05 + ex, -4.58, 27.6, 1.12, 0], [27, 21.05 + ex, -4.6, 27.85, 1.12, 0], [28.4, 21.05 + ex, -4.58, 28.0, 1.12, 0], [30, 21.0 + ex, -3.6, 30.4, 1.12, -.5]];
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
  const inside = t < 8.62 || (t > 15.72 && t < 19.42);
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
    const gone = t >= B.snap + .1; maple.pose({ age: 1, season: ['a', 'a', 1], cut: gone ? { [ML]: 1 } : {} }); brkM.g.visible = !gone;
    // before it goes, the limb shakes harder than the rest
    fallO.visible = gone && t < B.cuts[B.cuts.length - 1] + .02; /* the last section is the butt end: once it is lifted the lawn is clear */ fallO.rotation.z = mapleO.rotation.z; const g = brk.g; g.visible = gone; const u = lin(B.snap + .1, B.land, t), uu = u * u, bounce = t > B.land ? Math.sin((t - B.land) * 26) * Math.exp(-(t - B.land) * 7) * .05 : 0;
    const AF = S.fallAngle ?? .05, rot = (AF - A_0) * (u < 1 ? ss(0, 1, Math.min(1, u * 1.15)) : 1) + bounce, gx = lerp(B0.x, (S.fallBase ?? [150, -70])[0], ss(0, 1, u)), gy = lerp(B0.y, (S.fallBase ?? [150, -70])[1], uu);
    const fd = lerp(MD - .3, S.fallDepth ?? 34, ss(0, 1, u)), fs = fd * .001; FL.position.set(-800 * fs, 400 * fs, -fd); FL.scale.set(fs, -fs, fs);   // it falls away from the trunk, onto the lawn beyond the window
    g.rotation.z = rot; g.position.set(gx, gy, 0); brk.rest = { x: gx, y: gy, rot }; if (!gone) brkM.g.rotation.z += Math.floor(q * 24) % 2 && t > B.snap - .2 ? .02 : 0;
    cutFace.visible = false; }
  // the sapling, planted where the limb fell
  { const up = pop(lin(B.pat - .1, B.pat + .35, q8)); saplingO.visible = mound.visible = t > B.pat - .1 && t < 19.6; saplingO.scale.set(S.treeSize, S.treeSize * Math.max(.02, up), 1); saplingO.rotation.z = Math.sin(q8 * 2) * .02; }
  // truck
  { const go = Math.max(0, t - LEAVE), x = 1400 * (1 - ss(B.truck, B.park, q)) + go * go * 800, roll = x / 25; truck.g.position.set(TX + x, TY, 0); truck.g.visible = t > B.truck && x < 1800; truck.wheels.forEach(o => o.rotation.z = roll);
    const run = t < B.park + .1 || t > LEAVE - .15, spring = [B.park, LOAD + .55, LOAD + 2.75].reduce((a, k) => { const e = q - k; return e > 0 && e < 1.4 ? a + Math.sin(e * 15) * Math.exp(-e * 3.6) * 5.5 : a; }, 0);
    truck.body.position.y = spring + (run ? (Math.floor(t * 12) % 2 ? -1.6 : 0) : t > 27 && Math.floor(t * 12) % 2 ? -.5 : 0); truck.body.rotation.z = go ? -.012 * ss(0, .3, go) : spring * .0008; loadUp(t, q, (go > 0 ? x : 0) + TX - 1330); }
  const crewOn = t > 9.0 && t < 15.9; CG.visible = crewOn; if (crewOn) crew(t, q8); else clipX.value = 1e6;
  // room
  for (const o of [wall, frame, glass, fDim, fLit, PG, ...out.rev, cribB, cribF, cribSh, BL, mobile]) o.visible = inside; out.lawn.visible = !inside;
  outG.visible = t > 15.5 && t < 19.6;
  if (inside) nursery(t, q); if (outG.visible) planting(t, q);
}
/** the last branch goes in the box, the truck rocks on its springs, he waves */
function loadUp(t, q, dx) {
  const on = t > 20.2; pile.visible = on; loader.g.visible = on && q < 28.2; if (!on) return; const second = q >= LOAD + 1, e = q - LOAD - (second ? 2.2 : 0), u0 = lin(-.35, .5, e), lift = second ? lin(-1.2, -.5, e) : 1, u = second && e < -.35 ? 1 - lift : u0, busy = q < LOAD + 2.75, st = Math.floor(q * 8) % 2 ? 1 : -1, X = 1212 + dx, x = X - 34, wave = q > 25.2 && (q < 26.4 || q > 27.2);
  setP(loader, x, 476 + 78 * ss(27.8, 28.15, q) - (u0 > 0 && u0 < 1 ? 3 : 0), 1, wave ? { t: -.04, h: .05, la: -2.45, lf: -.1 + st * .3, ra: -.5, rf: -1.3 } : busy ? { t: .1 + .2 * u, h: .08, la: lerp(-2.2, -1.1, u), lf: -.3, ra: lerp(-2.4, -1.2, u), rf: -.25 } : { t: .02, h: .1, la: -.9 - st * .12, lf: -1.5, ra: -.9 + st * .12, rf: -1.5 });
  const lay = (k, x, y, r, v = true) => { const g = heap.low[k].g; g.visible = v; g.position.set(x + dx, y, 0); g.rotation.z = r; }, by = 484 + truck.body.position.y * .5;
  lay(0, 1262, by, -.38); lay(1, 1340, by - 2, -2.72); lay(2, 1284, by, -.62); lay(3, 1326, by + 2, -2.35);
  const k = second ? 5 : 4, sh = e < -.35 && lift === 1 ? st * 1.5 : 0; lay(9 - k, 0, 0, 0, false); lay(k, 1210 + 14 * u * u, lerp(434, 488, u * u) + sh, lerp(-.62, -.12, u), busy && u0 < 1 && lift > 0);
}
/** the crew: one saws the limb into sections from the tip back to the trunk, two carry them off to the truck */
function crew(t, q) {
  const st = Math.floor(q * 8) % 2 ? 1 : -1, sq = Math.sin(q * 14) * .5, WALK = { t: .08, h: 0, la: -sq * .8, lf: -.4, ra: sq * .8, rf: -.4, l1: sq, k1: Math.max(0, sq), l2: -sq, k2: Math.max(0, -sq) }, GY = 614;
  // the cuts are measured along the fallen limb itself and carried onto the crew's ground, so the saw always meets the wood
  const lim = brk.b, v = new T.Vector3(); brk.g.updateWorldMatrix(true, false); CG.updateWorldMatrix(true, false);
  const along = fr => { const f = clamp(fr) * (lim.n - 1), j = Math.min(lim.n - 2, Math.floor(f)), u = f - j; v.set(lerp(lim.x[j], lim.x[j + 1], u) * lim.gx, lerp(lim.y[j], lim.y[j + 1], u) * lim.g, 0).applyMatrix4(brk.g.matrixWorld);
    const z = -CG.d, k = (z - cam.position.z) / (v.z - cam.position.z); v.set(lerp(cam.position.x, v.x, k), lerp(cam.position.y, v.y, k), z); CG.worldToLocal(v); return { x: v.x, y: v.y }; };
  const FR = S.cutAt ?? [.86, .72, .58, .44, .3, 0], CXp = FR.map(along), CX = CXp.map(p => p.x), tip = along(1), tipX = tip.x, n = CX.length, k = B.cuts.filter(c => q >= c).length;   // k sections are off
  const mid = s => along((FR[s] + (s ? FR[s - 1] : 1)) / 2);
  // where the cut is on screen: everything of the limb to its right is gone
  const at = k ? CX[k - 1] : tipX + 400; { v.set(at, GY - 20, 0).applyMatrix4(CG.matrixWorld).project(cam); const bw = R.getDrawingBufferSize(new T.Vector2()); clipX.value = k ? (v.x + 1) / 2 * bw.x : 1e6; }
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
  for (let s = 0; s < n; s++) { const leafy = s < 3, gp = leafy ? carried.low[s].g : logs[s - 3]; const c = B.cuts[s], m = mid(s), px = m.x; let vis = q >= c, x = px, y = m.y + (leafy ? -6 : 4), r = leafy ? -.1 : 0;
    const j = s % 2, P = ppl[j]; if (held[j] === s && P.hands) { const hx = (P.hands.l[0] + P.hands.r[0]) / 2, hy = (P.hands.l[1] + P.hands.r[1]) / 2; x = hx; y = hy + (leafy ? -6 : 0); r = leafy ? -.25 : .05; }
    if (q > c + 1.15) vis = false; if (leafy) { gp.visible = vis; gp.position.set(x, y, 0); gp.rotation.z = r + Math.PI * .0; gp.scale.set(.62, .62, 1); } else { gp.visible = vis; gp.at(x, y, r); } }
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
/** outside, at the payoff: he pats down the soil, they stand together by the little tree and look at the view */
function planting(t, q) {
  const A = outC, pat = q > B.pat && q < B.stand, st = Math.floor(q * 8) % 2, X0 = S.coupleX ?? 915, lean = pat ? 1 : 1 - lin(B.stand, B.stand + .3, q);
  const walk = 1 - ss(B.back + .2, B.pat - .05, q), bob = walk > 0 && walk < 1 ? Math.abs(Math.sin(q * 13)) * 12 : 0;
  outG.position.set(X0 - 505 * OK_ - 330 * walk, 605 - 875 * OK_, 0); A.m.position.set(505, 875 - bob, 0); A.w.position.set(640, 875 - bob * .8, 0); A.m.rotation.z = -.06 * lean;
  // the shovel: its blade pressing the soil down beside the sapling, then he leans on it
  const tipX = 505 + (1040 - 22 - X0) / OK_; shovel.at(tipX, 872 + (pat && st ? -14 : 0), -.95 + .12 * (1 - lean)); A.arm.rotation.z = -.5 * lean - (pat && st ? .08 : 0);
  const hold = q > B.hold; A.hug.visible = hold; A.arm.visible = !hold; A.warm.visible = false; A.head.rotation.z = hold ? .12 : .05 + .1 * lean; A.whead.rotation.z = hold ? -.2 : .06;
  oBaby.at(702, 520, .1 + Math.sin(q * 6) * .04); oBaby.k(.74); oEyes.visible = true; oBlanket.at(686, 503, -.1); oBlanket.k(.62, .5); A.shM.at(505, 872); A.shW.at(640, 874);
}
/** the exact picture at t seconds */
R.info.autoReset = false; window.stats = () => ({ calls: R.info.render.calls, triangles: R.info.render.triangles, textures: R.info.memory.textures });   // for checking the budgets
window.renderAt = (t, w) => { t = clamp(+t, 0, 30); const s = story(t); camera(s); world(s); openLine(Q.get('graphics') === '0' ? 99 : s); G.at(t, s); R.info.reset(); R.clear(); R.render(scene, cam); if (Q.get('graphics') !== '0') R.render(over, ocam); const f = Math.max(1 - lin(0, .2, t), lin(28.8, 29.8, t)); if (f > 0) { dark.children[0].material.uniforms.op.value = f; R.render(dark, ocam); } };
window.duration = 30; const size = () => { const w = innerWidth, h = innerHeight, k = Math.min(w / 16, h / 9); R.setPixelRatio(+(Q.get('dpr') || window.devicePixelRatio || 1)); R.setSize(Math.round(k * 16), Math.round(k * 9)); };
size(); window.warm = () => warmers(R); window.filmReady = loaded().then(() => { window.renderAt(+(Q.get('t') || 0)); });
await window.filmReady; addEventListener('resize', () => { size(); window.renderAt(window.now || 0); });
if (Q.get('play') !== null) { const a = performance.now(); (function f() { window.now = ((performance.now() - a) / 1000) % 30; window.renderAt(window.now); requestAnimationFrame(f); })(); }
