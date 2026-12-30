// THE KITE EATER - Pocket Watch tree service film. renderAt(seconds) draws exactly that moment; nothing depends on playing in order.
// Every kite in the neighborhood ends up in the same big shaggy park oak. We ride along with one red kite until the oak swallows it, and pull back
// to find the whole crown hung with kites. A crew comes; the climber goes up and thins the crown, and with every cut a kite comes loose and drifts
// down. The last one is the red kite: we ride it down into the girl's hands. Then the kids fly their kites over the tidy, healthy oak, and the red
// kite skims over the top and away - match cut - across the sky above the truck, which is the end card.
import { T, clamp, lerp, ss, lin, pop, tw, rnd, path, hex, index, setIndex, loaded, zones, Piece, group, layer, quad, mat, cut, letters, measure, tex, getJ, picture, font, warmers } from './engine.js';
import S from './settings.js';
import { graphics } from './gfx.js';
import { PaperTree } from './tree.js';
const Q = new URLSearchParams(location.search), W = 1600, H = 900, deg = Math.PI / 180, TAU = Math.PI * 2;
const [C, idx, OAK, SPRAY] = await Promise.all([getJ(S.client), getJ('tex/index.json'), getJ(S.oak), getJ(S.spray)]); setIndex(idx);
await Promise.all([font('Lilita', 'lilita-one-latin-400-normal.woff2'), font('NunitoB', 'nunito-latin-900-normal.woff2')]);
// the logo's own shape, read from the picture, so any client's logo keeps its proportions
const LOGO = await picture(S.logoFolder + C.logo).then(im => im.naturalWidth / im.naturalHeight, () => 398 / 327);
const R = new T.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, preserveDrawingBuffer: true }); R.outputColorSpace = T.LinearSRGBColorSpace; R.autoClear = false; R.sortObjects = true;
const scene = new T.Scene(), over = new T.Scene(), cam = new T.PerspectiveCamera(43, 16 / 9, .05, 3000), ocam = new T.OrthographicCamera(0, W, 0, H, -10, 10); cam.rotation.order = 'YXZ';
window.__film = { cam, R };

/* ---------- time: the story keeps its own clock. The payoff, the end card and the last look stretch to fit the client's pitch ---------- */
const endAt = C.graphics.find(g => g.kind === 'end card').from, lastWord = Math.max(...C.lines.map(l => l.to));
const A0 = Math.min(15.4, endAt - 3.95);
const MAP = [[0, 0], [A0, A0], [endAt - .3, 19.05], [endAt, 19.35], [clamp(lastWord, endAt + 4, 27.6), 27.4], [30, 30]];
const story = t => { for (let i = 1; i < MAP.length; i++) if (t <= MAP[i][0]) return lerp(MAP[i - 1][1], MAP[i][1], lin(MAP[i - 1][0], MAP[i][0], t)); return 30; };
// story beats (story seconds)
const B = { gust: 1.05, dive: 1.45, hit: 2.12, tug: [4.15, 4.6], leafOn: 4.95, flop: 5.3, crew: 5.6, pop: 7.25, climb0: 8.55, climb1: 10.25,
  cuts: [11.0, 12.0, 13.0, 14.0, 15.0], catch: 16.45, launch: [16.9, 17.25, 17.6, 18.0], skim: 18.85, card: 19.35, leave: 28.4 };

/* ---------- helpers ---------- */
const E = 430, V = S.view, EYE = 3, gy = d => 400 + EYE * 1000 / d;   // the camera's first place stands EYE above the lawn; gy: the lawn in a layer's picture units
const add = (d, name, o = {}, z) => { const g = layer(scene, d, z); return Object.assign(new Piece(g, name, o), { g }); };
const v3 = (...a) => new T.Vector3(...a), wp = (d, px, py) => v3((px - 800) * d * .001, (400 - py) * d * .001, -d);   // a picture point of a layer, in the world
function blob(col = 'rgba(4,22,28,1)') { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, col); g.addColorStop(.5, col.replace(/,1\)$/, ',.55)')); g.addColorStop(1, col.replace(/,1\)$/, ',0)')); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new T.CanvasTexture(c); t.premultiplyAlpha = true; return t; }
function white() { const c = document.createElement('canvas'); c.width = c.height = 4; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 4, 4); const t = new T.CanvasTexture(c); t.premultiplyAlpha = true; return t; }
const bb = blob(), WH = white(), base = { transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor };
const ordAt = z => 10000 + z * 10;   // a free object's draw order from its depth (z is negative), the same rule the layers use

/** a thin cord in the world: from point to point, always about px picture pixels wide, with a little sag */
class Cord {
  constructor(col, px = 1.6, n = 10) { this.n = n; this.px = px; const g = new T.BufferGeometry(), P = new Float32Array((n + 1) * 6), U = new Float32Array((n + 1) * 4), ix = []; for (let i = 0; i <= n; i++) { U.set([.5, .5, .5, .5], i * 4); if (i < n) { const q = i * 2; ix.push(q, q + 1, q + 3, q, q + 3, q + 2); } }
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('uv', new T.BufferAttribute(U, 2)); g.setIndex(ix); this.m = mat(WH, 'out'); this.m.uniforms.tint.value.copy(hex(col)); this.mesh = new T.Mesh(g, this.m); this.mesh.frustumCulled = false; scene.add(this.mesh); this.P = P; this.g = g; }
  set(a, b, sag = 0, ro, op = 1) { this.mesh.visible = op > .01; if (!this.mesh.visible) return; this.m.uniforms.op.value = op; const n = this.n, P = this.P, f = new T.Vector3(); cam.getWorldDirection(f); const pts = [];
    for (let i = 0; i <= n; i++) { const u = i / n; pts.push(v3(lerp(a.x, b.x, u), lerp(a.y, b.y, u) - sag * 4 * u * (1 - u), lerp(a.z, b.z, u))); }
    for (let i = 0; i <= n; i++) { const p = pts[i], q = pts[Math.min(n, i + 1)], o = pts[Math.max(0, i - 1)], d = v3().subVectors(q, o).normalize(), toC = v3().subVectors(p, cam.position), dist = Math.max(.05, toC.dot(f)), w = this.px * .00111 * dist * Math.tan(cam.fov * deg / 2), s = v3().crossVectors(d, toC).normalize().multiplyScalar(w);
      P.set([p.x - s.x, p.y - s.y, p.z - s.z, p.x + s.x, p.y + s.y, p.z + s.z], i * 6); }
    this.g.attributes.position.needsUpdate = true; this.mesh.renderOrder = ro ?? ordAt(Math.max(a.z, b.z)) + .5; }
}

/* ======================= THE PARK ======================= */
const out = {};
const skyTop = (() => { const m = cut(z => { z.fillStyle = '#2b8790'; z.fillRect(0, 0, 8, 8); }, 8, 8, 1, { edge: 0, grain: 0 }); return add(950, 'skytop', { rect: [-3000, -3000, 7600, 3200], map: m.map }); })();
out.sky = add(900, V.sky, { ext: E }); const sun = add(858, 'sun', {});
out.far = add(260, V.far, { ext: E, sh: [5, 8, 14, .28] });
const clouds = [['cloud1', 420, 1], ['cloud2', 420, -.6], ['cloud3', 420, .7]].map(([n, d, v]) => Object.assign(add(d, n, { sh: [7, 10, 12, .3] }), { v }));
// clouds high up, where the kites fly: we pass them close in the opening
const hiClouds = [['cloud1', 150, -80, -90, 1.5], ['cloud3', 175, 820, -180, 1.8], ['cloud2', 210, 160, -330, 1.6], ['cloud1', 240, 1240, -120, 1.4], ['cloud3', 128, 420, -260, 1.3], ['cloud2', 190, -520, -200, 1.7]]
  .map(([n, d, x, y, s], i) => { const r = index[n], cx = r[0] + r[2] / 2, cy = r[1] + r[3] / 2; return Object.assign(add(d, n, { rect: [r[0] - cx, r[1] - cy, r[2], r[3]], x, y, s, sh: [9, 12, 16, .3] }), { x0: x, i }); });
out.mid = add(205, V.mid, { ext: E, sh: [7, 9, 16, .36] });
out.t2 = add(165, V.trees2, { ext: E, sh: [4, 5, 10, .3], y: 26 }); out.t1 = add(146, V.trees1, { ext: E, sh: [5, 7, 11, .36], y: 30 });
const birds = [[1010, 122, 1], [1090, 92, .8], [380, 60, .7]].map(([x, y, s], i) => { const g = group(layer(scene, 150), { x, y, s }); return { g, x, y, w1: new Piece(g, 'birdw1', {}), b: new Piece(g, 'birdb', {}), w2: new Piece(g, 'birdw2', {}) }; });
// the lawn: one big sheet of mown grass under everything, out to the trees
const lawn = (() => { const m = cut(z => { z.fillStyle = '#62a04e'; z.fillRect(0, 0, 512, 512); for (let i = 0; i < 640; i++) { z.fillStyle = `rgba(${rnd(i) > .5 ? '40,96,44' : '146,192,98'},${.2 + rnd(i * 2) * .3})`; z.fillRect(rnd(i * 3) * 512, rnd(i * 5) * 512, 2.5, 7 + rnd(i * 7) * 7); } z.fillStyle = 'rgba(255,255,230,.06)'; for (let x = 0; x < 512; x += 128) z.fillRect(x, 0, 64, 512); }, 512, 512, 1, { edge: 0 }); m.map.wrapS = m.map.wrapT = T.RepeatWrapping;
  const g = new T.PlaneGeometry(1000, 146, 1, 1), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 110, uv.getY(i) * 16); const me = new T.Mesh(g, mat(m.map, 'out')); me.rotation.x = -Math.PI / 2; me.position.set(0, -EYE, -72); me.renderOrder = ordAt(-147); scene.add(me); return me; })();
const flat = (tx, x, z, w, d, op, o) => { const me = new T.Mesh(new T.PlaneGeometry(w, d), mat(tx, 'out')); me.rotation.x = -Math.PI / 2; me.position.set(x, -EYE + .02, z); me.renderOrder = o; me.material.uniforms.op.value = op; scene.add(me); return me; };
const hedges = [[60, 140], [300, 141], [560, 140], [1100, 139], [1350, 141], [1620, 140], [-260, 141], [1900, 140], [2200, 141]].map(([x, d]) => add(d, 'shrub', { x, y: gy(d) + 6, s: 1.25, sh: [3, 4, 8, .3] }));
// the oak's shade on the lawn, and the sun spots that come through it once it is thinned
const oakShade = flat(blob('rgba(14,52,30,1)'), 0, -100, 150, 46, .55, ordAt(-139));
const dapples = Array.from({ length: 14 }, (_, i) => flat(blob('rgba(250,236,170,1)'), -55 + rnd(i * 3.1) * 110, -100 + (rnd(i * 5.3) - .5) * 34, 5 + rnd(i) * 7, 2.6 + rnd(i * 2) * 3, 0, ordAt(-138.5)));

/* ======================= THE KITE EATER: the oak ======================= */
const OD = 100, oakL = layer(scene, OD), oakG = group(oakL, { x: 800, y: gy(OD), s: S.oakSize }), oak = new PaperTree(oakG, OAK, { T, base, light: zones.out, ord: oakL.ord, step: 1e-4 });
oak.pose({ age: 1, season: ['g', 'g', 1], amount: 1 });
const THIN = [10, 3, 13, 2, 16];   // the crowded inner limbs that come out with the five cuts
const oakPt = (X, Y) => { oakG.updateWorldMatrix(true, true); return v3(X, Y, 0).applyMatrix4(oak.g.matrixWorld); };
// the crown in front: loose leafy sprays at their own depths, so the crown has real depth when the camera climbs through it
const sprayTree = (par, ord, look, amount = 1) => { const t = new PaperTree(par, SPRAY, { T, base, light: zones.out, ord, step: 1e-5, look }); t.pose({ age: 1, season: ['g', 'g', 1], amount }); return t; };
const FRONT = [[95.5, 520, 10, 1.1, -.5], [93.2, 590, 120, .9, -1.7], [92.6, 300, 90, .9, -1.5], [96.5, 560, -120, .9, -.3], [94.4, 930, 150, .9, 1.9], [93.6, 1060, 240, .85, 2.2]]
  .map(([d, x, y, s, r]) => { const L = layer(scene, d), g = group(L, { x, y, s }); g.rotation.z = r; return { L, g, t: sprayTree(g, L.ord, undefined, .62), r, d }; });
// the overgrowth the climber takes out: five heavy leafy branches, each holding a kite. The fifth holds the red kite.
const OD9 = 99, owp = (x, y) => [800 + x / (OD9 * .001), 400 - y / (OD9 * .001)];   // a world point on the overgrowth's layer
const OVER = [[20, 58, .7, 1.9], [21, 47, .7, 2.05], [40, 36, .7, 1.85], [41, 28, .7, 2.15], [47, 20, .72, 1.95]]
  .map(([wx, wy, s, r], i) => { const [x, y] = owp(wx, wy), L = layer(scene, OD9), g = group(L, { x, y, s }); g.rotation.z = r; const t = sprayTree(g, L.ord + .2, { density: 1.4 }); return { L, g, t, x, y, r, s, d: OD9, i }; });

/* ======================= KITES ======================= */
// a diamond kite cut from two papers with its spars glued across, a bow tail, and a cord. 1 art pixel = KS world units.
const KS = .036, kiteArt = (c1, c2, i) => cut(z => { const c = [38, 34], P = [[38, 0], [76, 34], [38, 100], [0, 34]]; const tri = (a, b, col) => { z.fillStyle = col; z.beginPath(); z.moveTo(...c); z.lineTo(...a); z.lineTo(...b); z.closePath(); z.fill(); };
  tri(P[0], P[1], c2); tri(P[1], P[2], c1); tri(P[2], P[3], c2); tri(P[3], P[0], c1); z.strokeStyle = 'rgba(120,84,52,.95)'; z.lineWidth = 2.2; z.beginPath(); z.moveTo(38, 2); z.lineTo(38, 98); z.moveTo(2, 34); z.lineTo(74, 34); z.stroke();
  if (i % 3 === 1) { z.fillStyle = 'rgba(255,255,255,.75)'; z.beginPath(); z.arc(38, 46, 9, 0, TAU); z.fill(); } }, 76, 100, 4, { edge: 1.4 });
const bowArt = col => cut(z => { z.fillStyle = col; z.beginPath(); z.moveTo(11, 7); z.lineTo(0, 0); z.lineTo(1, 14); z.closePath(); z.moveTo(11, 7); z.lineTo(22, 0); z.lineTo(21, 14); z.closePath(); z.fill(); z.beginPath(); z.arc(11, 7, 2.6, 0, TAU); z.fill(); }, 22, 14, 4, { edge: .8 });
const strip = (() => { const m = cut(z => { z.fillStyle = '#efe6d0'; z.fillRect(0, 0, 40, 3); }, 40, 3, 4, { edge: 0, grain: 0 }); return m.map; })();
class Kite {
  constructor(i) { const [c1, c2] = S.kites[i % S.kites.length]; this.i = i; this.g = new T.Object3D(); scene.add(this.g); this.g.scale.set(KS, -KS, KS); const a = kiteArt(c1, c2, i);
    this.body = new Piece(this.g, 'kite' + i, { rect: [-38, -34, 76, 100], map: a.map, sh: [3, 5, 6, .35], res: 4 });
    this.tail = new T.Object3D(); scene.add(this.tail); this.tail.scale.set(KS, -KS, KS); this.n = 5; this.seg = []; this.bows = [];
    const b1 = bowArt(c1).map, b2 = bowArt(c2).map; for (let k = 0; k < this.n; k++) { this.seg.push(new Piece(this.tail, 'ts', { rect: [0, -1, 22, 2], map: strip })); this.bows.push(new Piece(this.tail, 'bow', { rect: [-11, -7, 22, 14], map: k % 2 ? b1 : b2 })); }
    this.cord = new Cord('#f2ead6', 1.3, 12); this.sc = 1; }
  size(s) { this.sc = s; this.g.scale.set(KS * s, -KS * s, KS * s); this.tail.scale.set(KS * s, -KS * s, KS * s); }
  /** p world (the cross of the spars), rot (picture radians, clockwise), tail: the way the tail streams (picture radians), wag {a, p} */
  pose(p, rot, tail, wag, ro, show = true) { this.g.visible = this.tail.visible = show; if (!show) { this.cord.mesh.visible = false; return; } this.g.position.copy(p); this.g.rotation.z = rot;
    // the tail hangs from the bottom of the kite
    const k = KS * this.sc; this.tail.position.set(p.x + Math.sin(rot) * 66 * k, p.y - Math.cos(rot) * 66 * k, p.z + .01);
    if (tail === null) tail = Math.PI / 2 - rot; let x = 0, y = 0; for (let j = 0; j < this.n; j++) { const a = tail + wag.a * Math.sin(wag.p - j * .9) * (.35 + j * .2); this.seg[j].at(x, y, a); x += Math.cos(a) * 22; y += Math.sin(a) * 22; this.bows[j].at(x, y, a + Math.PI / 2 + Math.sin(wag.p * 1.3 - j) * .2); }
    const r0 = ro ?? ordAt(p.z); this.body.mesh.renderOrder = r0 + 2e-6; if (this.body.shadow) this.body.shadow.renderOrder = r0 - 1e-6; this.seg.forEach(s => s.mesh.renderOrder = r0 + 1e-6); this.bows.forEach(s => { s.mesh.renderOrder = r0 + 1.5e-6; if (s.shadow) s.shadow.renderOrder = r0 + .5e-6; }); }
  get at() { return this.g.position; }
}
const kites = S.kites.map((_, i) => new Kite(i)).concat(Array.from({ length: 14 }, (_, i) => new Kite(i + 1)));
kites.slice(S.kites.length).forEach(k => k.size(1.9)); kites.slice(1, 8).forEach(k => k.size(1.6));
const hero = kites[0]; hero.size(1.3);
// the stuck kites: caught all over the crown, between the leaves
const leafNear = (tr, X, Y) => { let best = null, d = 1e9; for (const l of tr.L) { if (!(l.show > 0)) continue; const q = (l.X - X) ** 2 + (l.Y - Y) ** 2; if (q < d) { d = q; best = l; } } return best; };
const STUCK = [[-600, -330, -.4], [-330, -640, .3], [-40, -800, -.15], [300, -700, .5], [610, -380, .2], [-700, -120, -.8], [-200, -260, .7], [-180, -480, .25], [170, -420, -.35], [430, -560, -.1], [-470, -560, .45], [60, -620, .6], [-560, -40, -.3], [-640, -260, .4]]
  .map(([X, Y, r], k) => { const l = leafNear(oak, X, Y); const m = oak.limbs.find(m => m.b.i === l.b.limb) || oak.limbs[0]; return { k: kites[S.kites.length + k], X: l.X, Y: l.Y, r, m, ord: OD9 ? 10000 - OD9 * 10 + .5 + k * 1e-3 : 0 }; });
const OVERK = OVER.map((o, i) => ({ o, k: i === 4 ? hero : kites[i + 1], X: 30 + rnd(i * 7) * 40, Y: -170 - rnd(i * 3) * 40, r: i === 4 ? .35 : (rnd(i * 9) - .5) * 1.2 }));
const overPt = (o, X, Y) => { o.g.updateWorldMatrix(true, true); return v3(X, Y, 0).applyMatrix4(o.t.g.matrixWorld); };

/* ======================= KIDS ======================= */
// the hero: the girl whose red kite it is, seen from the front. Arms up, holding her cord.
const kidFront = (par, x, y, s, body = 'girl') => { const g = group(par, { x, y, s }), sh = new Piece(par, 'dot', { rect: [-80 * s, -8 * s, 160 * s, 16 * s], map: bb, x, y: y + 2 }); sh.op(.5);
  const b = new Piece(g, body, { sh: [3, 4, 6, .35] }), h = group(g, { y: -246 }), f = new Piece(h, 'gface', { sh: [2, 3, 5, .3] }), e = new Piece(h, 'geyes', { y: 2 }), sht = new Piece(h, 'gshut', { y: 2 }), sm = new Piece(h, 'gsmile', { y: 31 }), oh = new Piece(h, 'gooh', { y: 33 });
  return { g, sh, b, h, f, e, sht, sm, oh, x, y, s, hand: k => [g.position.x + s * k * 61, g.position.y - s * 202] }; };
// the others, seen from behind, looking up at the tree
const kidBack = (par, x, y, s, body, head, o = {}) => { const g = group(par, { x, y, s }), sh = new Piece(par, 'dot', { rect: [-80 * s, -8 * s, 160 * s, 16 * s], map: bb, x, y: y + 2 }); sh.op(.5);
  const b = new Piece(g, body, { sh: [3, 4, 6, .35] }), h = new Piece(g, head, { y: -236 }); if (o.dress) b.rec(.9, ...o.dress); if (o.hair) h.rec(.85, ...o.hair); return { g, sh, b, h, x, y, s, hand: k => [g.position.x + s * k * 61, g.position.y - s * 202] }; };
const KD = 34, KL = layer(scene, KD), girl = kidFront(KL, 1080, gy(KD), .3);
const KL2 = layer(scene, 30), kidA = kidBack(KL2, 470, gy(30), .32, 'kid', 'kidhead');
const KL3 = layer(scene, 46), kidB = kidBack(KL3, 1420, gy(46), .27, 'girl', 'girlhead', { dress: ['#7a2f4a', '#f0889e'], hair: ['#1c120c', '#5a3a26'] });
const KL4 = layer(scene, 39), kidC = kidBack(KL4, 1290, gy(39), .29, 'kid', 'girlhead', { dress: ['#2a3f7a', '#8fb0ee'], hair: ['#3a2416', '#a0703c'] });
const kidW = (K, k) => { const [hx, hy] = K.hand(k); return wp(K.g.parent.d, hx, hy); };
const LL = layer(scene, 95), looseLeaves = Array.from({ length: 7 }, (_, i) => Object.assign(new Piece(LL, i % 2 ? 'leaf1' : 'leaf0', { s: .45, sh: [2, 3, 4, .3] }), { i }));
const girlLeaf = new Piece(KL, 'leaf0', { s: .16, sh: [1, 1.5, 2, .3] });

/* ======================= THE CREW ======================= */
/** a jointed person from the crew's cards */
function person(par, i, head, size) {
  const g = group(par, { s: size }), arm = () => { const u = new Piece(g, 'c_uarm', { tint: S.crew.sleeve }); u.f = new Piece(u, 'c_farm_' + head, { y: 72 }); return u; }, leg = () => { const h = new Piece(g, 'c_thigh', { y: -8 }); h.s2 = new Piece(h, 'c_shin', { y: 86 }); return h; };
  const P = { g, size }; P.la = arm(); P.lb = leg(); P.la2 = leg(); P.head = new Piece(g, 'c_head_' + head, { y: -126, x: 4 }); P.helm = new Piece(P.head, 'c_helmet', { x: 2, y: -60, tint: S.crew.helmet[i] }); P.torso = new Piece(g, 'c_torso', { sh: [4, 5, 6, .35] }); P.ra = arm(); return P;
}
/** pose a jointed person: y = hips, or with ground = true y is where the lower foot stands. Angles: minus swings forward. Returns where the hands are. */
function setP(P, x, y, f, a, ground) {
  const c = Math.cos, n = Math.sin, z = P.size, ft = (l, k) => [-n(l) * 86 - n(l + k) * 128, -8 + c(l) * 86 + c(l + k) * 128], F = [ft(a.l1 || 0, a.k1 || 0), ft(a.l2 || 0, a.k2 || 0)]; if (ground) y -= Math.max(F[0][1], F[1][1]) * z;
  P.g.position.set(x, y, 0); P.g.scale.set(z * f, z, 1); P.torso.rotation.z = a.t || 0; P.head.rotation.z = a.h || 0; const sx = 126 * n(a.t || 0), sy = -126 * c(a.t || 0); P.head.position.set(sx + 4, sy, 0); for (const q of [P.la, P.ra]) q.position.set(sx, sy + 4, 0);
  P.la.rotation.z = a.la; P.la.f.rotation.z = a.lf || 0; P.ra.rotation.z = a.ra; P.ra.f.rotation.z = a.rf || 0; P.lb.rotation.z = a.l1 || 0; P.lb.s2.rotation.z = a.k1 || 0; P.la2.rotation.z = a.l2 || 0; P.la2.s2.rotation.z = a.k2 || 0;
  const hand = (u, v) => [x + f * z * (sx - n(u) * 72 - n(u + v) * 92), y + z * (sy + 4 + c(u) * 72 + c(u + v) * 92)]; return { l: hand(a.la, a.lf || 0), r: hand(a.ra, a.rf || 0), hip: y, feet: F.map(q => [x + f * z * q[0], y + z * q[1]]) };
}
const CD = 55, CG = layer(scene, CD), CGY = gy(CD), CS = .42 * 30 / CD;
const spot = person(CG, 1, 'b', CS), coneMan = person(CG, 2, 'a', CS * .97);
const feet = [0, 1].map(() => new Piece(CG, 'dot', { rect: [-34, -6, 68, 12], map: bb, s: CS * 2.2 }));
const cones = [380, 560, 1040, 1180].map(x => new Piece(CG, 'cone', { x, y: CGY + 2, s: CS * 1.05, sh: [3, 3, 4, .3] }));
// the climber, tied in on his rope, and his hand saw
const MD = 98.6, ML = layer(scene, MD), climber = person(ML, 0, 'a', .42 * 30 / MD);
/** move a layer to depth d (it keeps its picture units, so what is on it keeps its place on screen from the first camera) */
const depthOf = (L, d) => { const s = d * .001; L.position.set(-800 * s, 400 * s, -d); L.scale.set(s, -s, s); L.d = d; const o = 10000 - d * 10; L.traverse(m => { if (m.isMesh) { m.rel ??= m.renderOrder - L.ord; m.renderOrder = o + m.rel; } }); L.ord = o; };
const handSaw = (() => { const m = cut(z => { z.fillStyle = '#c9cfd4'; z.beginPath(); z.moveTo(0, 12); z.quadraticCurveTo(40, 2, 86, 6); z.lineTo(88, 14); z.quadraticCurveTo(40, 12, 0, 22); z.closePath(); z.fill(); z.fillStyle = '#8b939a'; for (let x = 8; x < 84; x += 6) { z.beginPath(); z.moveTo(x, 18 - x * .05); z.lineTo(x + 3, 24 - x * .05); z.lineTo(x + 6, 18 - x * .05); z.fill(); } z.fillStyle = '#d9563a'; z.fillRect(-14, 9, 18, 16); }, 104, 28, 3, { edge: .8 }); return new Piece(ML, 'hsaw', { rect: [-10, -14, 104, 28], map: m.map, sh: [2, 3, 3, .3], s: .14 }); })();
const rope = new Cord('#f08a2c', 2.2, 8), ropeTail = new Cord('#f08a2c', 2.0, 8);
const ANCHOR = () => v3(6, 56, -99.9);   // the climber's tie-in point, high on a strong fork near the trunk

/* ======================= THE TRUCK (end card) ======================= */
const TX = S.truckX ?? 2000, TY = gy(40) + 4, ex = (TX - 1330) * .04; let truck;
const nameParts = (() => { const g = C.graphics.find(g => g.kind === 'name plate'); return [g.text, g.small]; })();
function makeTruck(par) {
  const g = group(par, { s: .5 }), b = group(g, { x: -443, y: -440 }), K = S.truck, r = { g, b };
  new Piece(b, 't_under', { sh: [4, 6, 12, .3] }); r.wheels = [190, 706].map(x => new Piece(b, 't_wheel', { x, y: 392 })); r.body = group(b);
  const q = r.body; r.load = group(q); new Piece(q, 't_boxtrim', {}); new Piece(q, 't_box', { tint: K.body, sh: [5, 7, 10, .4] });
  { const m = cut(z => { z.fillStyle = '#8f979c'; z.fillRect(2, 0, 12, 150); z.fillStyle = '#c9cfd4'; z.fillRect(4, 0, 4, 150); z.fillStyle = '#5a6266'; z.fillRect(0, 0, 16, 8); }, 16, 150, 3, { edge: 1 }); r.stack = new Piece(q, 'stack', { rect: [0, 0, 16, 150], map: m.map, x: 528, y: 22, sh: [2, 3, 4, .35] }); }
  new Piece(q, 't_cab', { tint: K.cab, sh: [6, 6, 10, .35] }); new Piece(q, 't_cabtrim', {});
  r.name = signLine(q, nameParts[0], 'Lilita', K.letters, 52, 206, 452, 74); r.small = signLine(q, nameParts[1], 'NunitoB', K.letters, 52, 238, 452, 28);
  r.phone = signLine(q, C.phone, 'Lilita', K.phone, 46, 312, 464, 84, true); r.web = signLine(q, C.website, 'NunitoB', K.letters, 52, 344, 452, 34);
  new Piece(q, 't_door', { tint: K.door, sh: [3, 4, 6, .35] });
  { const lw = Math.min(114, 94 * LOGO), lh = lw / LOGO;   /* about two thirds of the door, never stretched */ r.logo = new Piece(q, 'logo', { rect: [0, 0, lw, lh], map: tex(S.logoFolder + C.logo), x: 576, y: 205, sh: [1.6, 2.2, 2.2, .45], res: 3 }); }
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
const tG = layer(scene, 40); truck = makeTruck(tG);
// the load: two of the thinned branches lying in the box, their leaves over the top edge
const loadT = [[120, 150, .42, -1.25], [330, 146, .4, -1.4], [230, 152, .36, -.9]].map(([x, y, s, r]) => { const g = group(truck.load, { x, y, s }); g.rotation.z = r; return sprayTree(g, tG.ord - .4); });
const loader = person(tG, 2, 'b', .25); loader.g.traverse(m => { if (m.isMesh) m.renderOrder = tG.ord - .3 + (m.renderOrder % 1) * 1e-3; });   // stands in the box, behind its side
const tinyKite = new Kite(3); tinyKite.size(.6);   // the little one the loader finds in the load

/* ---------- camera: [time, x, y, forward, zoom, tilt, roll, pan] (story seconds). One run to the match cut, one locked on the truck ---------- */
const HL = OVER[4];
const CAM1 = [
  // riding with the red kite in the sky
  [0, -6.8, 79.4, 82, 1.0, 13, -4, 0], [.6, -.8, 80.4, 82, 1.0, 13, 3, 0], [1.05, 5.2, 79.4, 82, 1.0, 10, -2, 0], [1.45, 9.0, 78.8, 82, 1.0, 2, 7, 0],
  [1.85, 27.2, 52.6, 82, 1.0, -10, -4, 0], [2.12, 61.1, 13.7, 82.4, 1.02, -5, 0, 0], [2.3, 61.0, 13.6, 82.3, 1.02, -5, 0, 0],
  // the pull back: out of the crown and down to the girl, the whole collection coming into view
  [2.9, 54.0, 11.0, 62.0, 1.0, 1, 0, 0], [3.6, 32.0, 6.0, 32.0, 1.0, 10, 0, 0], [4.3, 7.6, -1.7, 19.0, .92, 19, 0, 0], [5.4, 7.0, -1.8, 19.4, .92, 19.5, 0, 0],
  // the crew walks in past her; then on to the trunk with the climber
  [6.6, 6.8, -1.6, 19.0, .95, 19, 0, 0], [7.6, 6.6, -.8, 24.0, 1.0, 18, 0, 0], [8.1, 5.0, 2.0, 50.0, 1.0, 10, 0, 0], [8.55, 4.6, 9.5, 84.0, 1.0, 4, 0, 0],
  // the climb: straight up the trunk with him, through the leaves
  [9.3, 4.6, 32.6, 85.0, 1.0, 2, 0, 0], [10.25, 5.2, 52.0, 85.0, 1.0, 0, 0, 0],
  // the work: along the crown's edge with him, cut by cut, the sky opening behind each one
  [10.8, 18.5, 58.6, 77.0, 1.1, 0, 0, 0], [11.8, 19.5, 47.8, 77.0, 1.1, 0, 0, 0], [12.8, 38.5, 36.8, 77.0, 1.1, 0, 0, 0], [13.8, 39.5, 28.8, 77.0, 1.1, 0, 0, 0], [14.8, 45.5, 20.9, 77.3, 1.12, 0, 0, 0], [15.05, 46.0, 20.6, 77.4, 1.12, 0, 0, 0],
  // riding the red kite down to her hands
  [16.45, 9.5, -.5, 19.5, 1.0, 2, 0, 0], [16.8, 9.4, -.5, 19.2, 1.0, 3, 0, 0],
  // the payoff: the kids fly their kites over the tidy oak; we look up with the red kite
  [17.15, 13.0, -2.2, 14.5, 1.0, 19, 0, 0], [18.3, 12.4, -2.2, 13.5, 1.0, 20, 0, 0], [18.85, 12.0, -2.1, 13.0, 1.0, 23, 0, 0], [19.3, 11.8, -2.0, 12.8, 1.0, 28, 0, 0]];
// the end card: straight to the whole truck, locked, with the gentlest drift. No push to the front of the truck and back.
const TYw = (400 - TY) * .04 + 8.9, CAM2 = [[19.35, 21.0 + ex, TYw - 4.5, 26.3, 1.12, 0, 0, 0], [27, 21.05 + ex, TYw - 4.6, 26.65, 1.12, 0, 0, 0], [28.4, 21.05 + ex, TYw - 4.58, 26.8, 1.12, 0, 0, 0], [30, 21.0 + ex, TYw - 3.6, 29.0, 1.12, -.5, 0, 0]];
const jolt = t => { const e = t - B.hit; return e > 0 && e < .4 ? Math.sin(e * 70) * .12 * (1 - e / .4) : 0; };
function camera(t) { const K = t < B.card ? CAM1 : CAM2, g = i => path(t, K, i); let c = [g(1) + jolt(t), g(2) + jolt(t) * .6, g(3), g(4), g(5), g(6), g(7)];
  // the red kite's last climb: the camera stays with the kids and leans on the long lens, following it over the top of the oak
  if (t > 18.2 && t < B.card) { const P = heroLaunch(Math.min(t + .12, B.card)), w = ss(18.2, 18.75, t), cp = v3(c[0], c[1], -c[2]), d = P.sub(cp), yaw = -Math.atan2(d.x, -d.z) / deg - 6, pit = Math.atan2(d.y, Math.hypot(d.x, d.z)) / deg - 1.5;
    c[4] = lerp(c[4], pit, w); c[6] = lerp(c[6], yaw, w); c[3] = lerp(c[3], 3.4, ss(18.3, 19.2, t)); }
  // riding the red kite down: the camera hangs just behind it and rocks with it
  if (t > B.cuts[4] && t < 16.8) { const D = descent(Math.min(t, B.catch)), w = ss(B.cuts[4] + .05, B.cuts[4] + .45, t), F = [D.p.x - 1.4, D.p.y + .9 + 1.2 * ss(15.9, 16.45, t), -D.p.z - 11.5 - 2 * ss(15.9, 16.45, t), 1.0, -3 + 5 * ss(15.9, 16.45, t), -D.rot * 10 * (1 - D.u), 0];
    const w2 = 1 - ss(16.45, 16.8, t); for (let i = 0; i < 7; i++) c[i] = lerp(c[i], F[i], w * w2); }
  if (Q.get('cam')) c = Q.get('cam').split(',').map(Number);
  cam.position.set(c[0], c[1], -c[2]); cam.fov = 2 * Math.atan(.45 / c[3]) / deg; cam.rotation.set(c[4] * deg, (c[6] || 0) * deg, (c[5] || 0) * deg); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); }
const dark = new T.Scene(); { const m = new T.Mesh(quad, mat(WH, 'gfx')); m.material.uniforms.tint.value.set(0, 0, 0); m.scale.set(W, H, 1); dark.add(m); }

/* ---------- one moment ---------- */
const G = graphics({ over, C, S, signLine, truck, Q, logoAspect: LOGO });
const cutsBy = t => B.cuts.filter(c => t >= c).length;
// the hero kite's flight in the opening: [time, x, y, rot] in the world
const HF = [[0, -10, 80, -.12], [.6, -4, 81, .1], [1.05, 2, 80, -.05], [1.25, 4, 81.2, -.45], [1.45, 6, 80.2, .4], [1.62, 9, 76, 1.0], [1.85, 24, 52, 1.25]];
/** the red kite's ride down from its branch to her raised hands: where it is and how it rocks (pure, so the camera can ride along) */
function descent(t) { const fr = B.cuts[4], z = -94.2, save = [HL.g.position.x, HL.g.position.y, HL.g.rotation.z]; HL.g.position.set(HL.x, HL.y, 0); HL.g.rotation.z = HL.r; const hold = overPt(HL, OVERK[4].X, OVERK[4].Y); HL.g.position.set(save[0], save[1], 0); HL.g.rotation.z = save[2]; HL.g.updateWorldMatrix(true, true);
  const s = girl.s, gx = 1080, gyy = gy(KD), mid = wp(KD, gx + s * 61 + 34, gyy - s * 202 - 46), u = clamp((t - fr - .12) / (B.catch - fr - .12)), e = ss(0, 1, u), sw = Math.sin(u * 9.5) * (1 - u * .8);
  return { p: v3(lerp(hold.x, mid.x, e) + sw * 3.2, lerp(hold.y, mid.y, Math.pow(u, 1.15)), lerp(z, mid.z, ss(.15, 1, u))), rot: Math.cos(u * 9.5) * .5 * (1 - u * .7), u, hold: v3(hold.x, hold.y, z), mid }; }
/** the red kite's last flight: up from her hand, over the very top of the oak, and away (pure, for the camera) */
function heroLaunch(t) { const L0 = B.launch[3], u = clamp((t - L0) / (B.card + .05 - L0)), mid = descent(B.catch).mid, P = [[0, mid.x, mid.y, mid.z], [.4, -4, 38, -82], [.74, -3, 76.6, -97], [.87, 6, 78.4, -97], [1, 21, 83.5, -97]];
  return v3(path(u, P, 1), path(u, P, 2) + Math.sin(t * 5) * .25, path(u, P, 3)); }
function heroKite(t, q) {
  const z = -94.2, wagF = { a: .35, p: q * 9 };
  if (t < 1.85) { const p = v3(path(t, HF, 1), path(t, HF, 2) + Math.sin(q * 5) * .25, z), r = path(t, HF, 3) + Math.sin(q * 7) * .06; hero.pose(p, r, t > 1.2 ? null : Math.PI / 2 + .9 + r * .5, wagF);
    hero.cord.set(hero.at, kidW(girl, 1), 3, ordAt(z) - .1, 1); return; }
  const hold = overPt(HL, OVERK[4].X, OVERK[4].Y), land = v3(hold.x, hold.y, z), fr = B.cuts[4];
  if (t < B.hit) { const u = ss(1.85, B.hit, t), p = v3(lerp(24, land.x, u), lerp(52, land.y, u), z); hero.pose(p, lerp(1.25, OVERK[4].r, u), null, wagF); hero.cord.set(hero.at, kidW(girl, 1), 2, ordAt(z) - .1, 1); return; }
  if (t < fr + .12) { const shake = t - B.hit < .5 ? Math.sin((t - B.hit) * 50) * .1 * (1 - (t - B.hit) / .5) : 0; hero.pose(land, OVERK[4].r + shake, Math.PI / 2 + .15, { a: .12, p: q * 3 }, HL.L.ord + .3);
    const tug = B.tug.reduce((a, k) => a + Math.max(0, 1 - Math.abs(t - k) / .18), 0);
    hero.cord.set(hero.at, kidW(girl, 1), t > B.flop ? 1.5 + 2 * ss(B.flop, B.flop + .4, t) : Math.max(0, .5 - tug * .5), ordAt(-36), 1); return; }
  // freed: rocking down like a leaf to her raised hands
  const D = descent(t), u = D.u, mid = D.mid;
  if (t < B.catch) { const p = D.p; hero.pose(p, D.rot, -Math.PI / 2 + Math.sin(u * 9.5) * .5, { a: .4, p: q * 6 }, ordAt(p.z) + .3);
    hero.cord.set(hero.at, v3(p.x + 1, p.y + 6, p.z), 1, undefined, (1 - u) * .8); return; }
  // caught, and then launched over the tidy oak, skimming its top and away to the right
  const L0 = B.launch[3], sk = B.skim;
  if (t < L0) { hero.pose(mid, -.18 + Math.sin(q * 4) * .03, Math.PI / 2 - .2, { a: .2, p: q * 4 }, ordAt(mid.z) + .3); hero.cord.mesh.visible = false; return; }
  if (t >= B.card) { // across the sky above the truck, carrying on the way it was going, and away
    const u = (t - B.card) / .95, cx = 21 + ex, cy = TYw - 4.5, p = v3(cx - 25 + u * 24, cy + 6 + u * 9 + Math.sin(q * 5) * .2, -58); hero.pose(p, -.35 + Math.sin(q * 6) * .1, null, { a: .4, p: q * 9 }, undefined, u < 1.3); hero.cord.set(hero.at, v3(cx - 70, cy - 30, -58), 6, ordAt(-58), u < 1.3 ? 1 : 0); return; }
  const p = heroLaunch(t); hero.pose(p, -.3 + Math.sin(q * 6) * .1, null, { a: .4, p: q * 9 }); hero.cord.set(hero.at, kidW(girl, 1), 4, ordAt(-40), 1);
}
function world(t) {
  const q = tw(t, 12), q8 = tw(t, 8), k = cutsBy(t), atCard = t >= B.card;
  zones.out.value.set(1.0, .99, .96);
  clouds.forEach((c, i) => c.at(c.v * q8 * 7, Math.sin(q8 * .7 + i) * 2));
  hiClouds.forEach(c => c.at(c.x0 + q8 * 14 * (c.i % 2 ? 1 : .6), c.position.y));
  sun.at(1290, 150); sun.k(.75);
  birds.forEach((b, i) => { const f = Math.sin(tw(t, 8) * 9 + i * 2) * .35; b.w1.rotation.z = f; b.w2.rotation.z = -f; b.g.position.set(b.x + q8 * 26, b.y - q8 * 5 + Math.sin(q8 + i) * 5, 0); });
  // the oak: shaggy and heavy until the climber thins it; each cut lets a little more light through
  const thin = k / 5;
  const gone = {}; THIN.forEach((id, i) => { if (k > i) gone[id] = 1; }); oak.pose({ age: 1, season: ['g', 'g', 1], amount: +(1 - thin * .4).toFixed(2), cut: gone });
  for (const m of oak.low) m.g.visible = !gone[m.id];
  const hitShake = t > B.hit && t < B.hit + .6 ? Math.sin((t - B.hit) * 40) * .02 * (1 - (t - B.hit) / .6) : 0;
  for (const m of oak.limbs) { m.g.rotation.z = Math.sin(q8 * 2.1 + m.b.i) * .006 + (m.b.X < 0 ? hitShake : 0); }
  FRONT.forEach((f, i) => { f.g.rotation.z = f.r + Math.sin(q8 * 2.4 + i) * .02 + (i === 0 || i === 6 ? hitShake * 3 : 0); });
  dapples.forEach((d, i) => d.material.uniforms.op.value = thin * (.3 + .25 * rnd(i)));
  oakShade.material.uniforms.op.value = .55 - .15 * thin;
  // the overgrowth: each heavy branch is sawn off, swings down and drops clear of everyone
  OVER.forEach((o, i) => { const c = B.cuts[i], e = t - c; if (e < 0) { o.g.position.set(o.x, o.y, 0); o.g.rotation.z = o.r + Math.sin(q8 * 2 + i) * .015 + (i === 4 ? hitShake * 4 : 0); o.g.visible = true; return; }
    const dir = Math.sign(o.r), fall = e * e * 900; o.g.visible = e < 1.4; o.g.rotation.z = o.r + dir * ss(0, .5, e) * .8; o.g.position.set(o.x + dir * e * 60, o.y + fall, 0); });
  // the stuck kites, tails stirring; the overgrowth kites come loose and drift down
  STUCK.forEach((s, j) => { const p0 = oakPt(s.X, s.Y), rel = B.cuts[j % 5] + .25 + (j / 5 | 0) * .3 + rnd(j) * .2, e = t - rel;
    if (e < 0) { const w = { a: .12, p: q8 * 3 + s.k.i }; s.k.pose(p0, s.r + Math.sin(q8 * 2 + s.k.i) * .03 + (s.X < 0 ? hitShake * 5 : 0), Math.PI / 2 + .1, w, s.ord); s.k.cord.set(v3(p0.x, p0.y, p0.z + .02), v3(p0.x + (rnd(s.k.i) - .5) * 4, p0.y - 5 - rnd(s.k.i * 2) * 5, p0.z + .02), .4, s.ord + 1e-6, .9); return; }
    const sw = Math.sin(e * 2.4 + j), p = v3(p0.x + sw * 2.6 + e * (j % 2 ? .7 : -.7), p0.y - e * 3.6, p0.z + 1.5), down = p.y < -EYE + 1.6; if (down || t > 16.6) { s.k.pose(p, 0, 0, { a: 0, p: 0 }, 0, false); return; }
    s.k.pose(p, Math.cos(e * 2.4 + j) * .45, -Math.PI / 2 + Math.cos(e * 2.4 + j) * .6, { a: .3, p: q * 5 + j }, ordAt(p.z) + .2); s.k.cord.set(p, v3(p.x, p.y + 5, p.z), 0, undefined, .6); });
  OVERK.forEach((h, i) => { if (i === 4) return; const o = h.o, c = B.cuts[i], e = t - c - .1;
    if (e < 0) { const p = overPt(o, h.X, h.Y); h.k.pose(p, h.r + Math.sin(q8 * 2 + i) * .03, Math.PI / 2, { a: .12, p: q8 * 3 + i }, o.L.ord + .3); h.k.cord.set(p, v3(p.x + 1, p.y - 4, p.z), .3, o.L.ord + .29, .9); return; }
    const save = [o.g.position.x, o.g.position.y, o.g.rotation.z]; o.g.position.set(o.x, o.y, 0); o.g.rotation.z = o.r; const st = overPt(o, h.X, h.Y); o.g.position.set(save[0], save[1], 0); o.g.rotation.z = save[2]; o.g.updateWorldMatrix(true, true);
    const sw = Math.sin(e * 2.6 + i), p = v3(st.x + sw * 2.4 + e * .6 * (i % 2 ? 1 : -1), st.y - e * 3.4, st.z + 1.2); if (p.y < -EYE + 1.6 || t > 16.6) { h.k.pose(p, 0, 0, { a: 0, p: 0 }, 0, false); return; } h.k.pose(p, Math.cos(e * 2.6 + i) * .45, -Math.PI / 2 + Math.cos(e * 2.6 + i) * .6, { a: .3, p: q * 5 + i }, ordAt(p.z) + .2); h.k.cord.set(p, v3(p.x, p.y + 4, p.z), 0, undefined, .7); });
  looseLeaves.forEach(l => { const e = t - B.hit - rnd(l.i) * .15; l.visible = e > 0 && e < 1.6 && t < 4; if (!l.visible) return; const hp = overPt(HL, 40, -170), p = v3(hp.x + (l.i - 3) * 2.2 + Math.sin(e * 4 + l.i) * 1.2, hp.y + 2 - e * 7, 0); l.at(p.x / .095 + 800, 400 - p.y / .095, Math.sin(e * 6 + l.i) * .8); });
  kidsAt(t, q, q8, k);
  heroKite(t, q);
  crewAt(t, q, q8, k);
  FRONT.forEach(f => f.g.visible = !atCard); loadT.forEach(l => l.g.parent.visible = atCard);
  // the end card: the truck idles; the loader finds a little kite in the load and waves it to the kids
  { const go = Math.max(0, t - B.leave), x = go * go * 800, roll = x / 25; truck.g.position.set(TX + x, TY, 0); truck.g.visible = atCard && x < 1800; truck.wheels.forEach(o => o.rotation.z = roll);
    truck.body.position.y = (Math.floor(t * 12) % 2 ? -.8 : 0) + (go > 0 ? (Math.floor(t * 12) % 2 ? -1.2 : 0) : 0); truck.body.rotation.z = go ? -.012 * ss(0, .3, go) : 0;
    loaderAt(t, q, x); farKites(t, q); }
}
function kidsAt(t, q, q8, k) {
  // the girl: tugs at her cord, gets a leaf on the head, flops on the grass; pops up when the crew comes; catches her kite; flies it
  const flop = t > B.flop && t < B.pop + .3 ? ss(B.flop, B.flop + .35, q) * (1 - ss(B.pop, B.pop + .3, q)) : 0, tug = B.tug.reduce((a, c) => a + (q > c && q < c + .3 ? Math.sin((q - c) / .3 * Math.PI) : 0), 0);
  const run = t > B.launch[3] ? ss(B.launch[3], B.launch[3] + 1.2, q) : 0, bob = run > 0 && run < 1 ? Math.abs(Math.sin(q * 14)) * 6 : 0;
  girl.g.position.set(1080 + run * 120, gy(KD) - tug * 4 - bob, 0); girl.g.rotation.z = flop * 1.5 + tug * .06; girl.sh.op(.5 * (1 - flop * .4)); girl.sh.at(girl.g.position.x + flop * 60, gy(KD) + 2);
  const caught = t > B.catch, joy = caught || (t > B.pop && t < B.pop + 1), look = t > B.cuts[4] && t < B.catch;
  girl.e.visible = !(flop > .5); girl.sht.visible = flop > .5; girl.sm.visible = joy || t < B.tug[0]; girl.oh.visible = !girl.sm.visible && (look || (t > B.tug[1] && t < B.flop + .1));
  girl.h.rotation.z = flop > .5 ? -.2 : look ? -.08 : 0; girl.e.position.y = look || t < B.tug[1] + .5 ? -1 : 2;
  const lf = t - B.leafOn + .5; girlLeaf.visible = lf > 0 && t < B.pop; if (girlLeaf.visible) { const u = clamp(lf / .5); girlLeaf.at(girl.g.position.x - 6 + Math.sin(lf * 9) * 14 * (1 - u), girl.g.position.y - 318 * girl.s - (1 - u) * 160, Math.sin(lf * 7) * .5 * (1 - u) + .4); if (flop > .1) girlLeaf.at(girl.g.position.x + 300 * girl.s * flop, girl.g.position.y - 40 * (1 - flop) - 6, .4); }
  // the others: look up; then fly their kites over the tidy oak
  const kk = [[kidA, 1, B.launch[0], -1], [kidB, 2, B.launch[1], 1], [kidC, 3, B.launch[2], 1]];
  for (const [K, ki, L, side] of kk) { const hop = (t > B.launch[0] - .4 ? Math.abs(Math.sin(q * 10 + ki)) * 3 : 0) * (t < L + 1 ? 1 : 0), nod = Math.sin(q8 * 1.5 + ki) * .03; K.g.position.y = gy(K.g.parent.d) - hop; K.h.rotation.z = nod; K.g.rotation.z = t > L ? -.04 * side : 0;
    const kt = kites[ki + 4], fly = t > L - .3 && t > 16; if (!fly) { kt.pose(v3(), 0, 0, { a: 0, p: 0 }, 0, false); continue; }
    const u = clamp((t - L + .3) / 1.6), hd = kidW(K, side), goal = [[-38, 82], [-16, 88], [30, 84]][ki - 1], p = v3(lerp(hd.x, goal[0], ss(0, 1, u)) + Math.sin(q * 3 + ki) * .6 * u, lerp(hd.y + 1, goal[1], Math.pow(u, .7)) + Math.sin(q * 4 + ki) * .5 * u, lerp(hd.z, -106, ss(0, 1, u)));
    kt.pose(p, (side * .3) * u + Math.sin(q * 6 + ki) * .1, Math.PI / 2 + side * .7 * u, { a: .4, p: q * 9 + ki }); kt.cord.set(p, hd, 3 * u, ordAt(Math.max(p.z, hd.z)) - .2, 1); }
}
function crewAt(t, q, q8, k) {
  const st8 = Math.floor(q * 8) % 2, sq = Math.sin(q * 14) * .5, WALK = { t: .08, h: 0, la: -sq * .8, lf: -.4, ra: sq * .8, rf: -.4, l1: sq, k1: Math.max(0, sq), l2: -sq, k2: Math.max(0, -sq) }, STAND = { t: 0, h: -.1, la: -.2, lf: -.3, ra: .2, rf: -.3, l1: -.08, k1: 0, l2: .08, k2: 0 };
  const onGround = t > B.crew - .2 && t < 16.4;
  // the spotter: walks in, then stands clear at the cones watching the climber
  { const u = lin(B.crew, B.crew + 1.8, q), x = lerp(2100, 1160, u); spot.g.visible = onGround; const lookUp = t > B.climb0 ? { ...STAND, h: -.45, la: -1.2, lf: -1.9, ra: -1.1, rf: -1.8 } : u >= 1 ? { ...STAND, h: -.3 } : WALK; setP(spot, x, CGY, -1, lookUp, true); feet[0].at(x, CGY + 2); feet[0].visible = onGround; }
  // the cone man: walks in and sets the cones round the drop zone
  { const u = lin(B.crew + .3, B.crew + 2.0, q), x = lerp(2200, 1010, u); coneMan.g.visible = onGround; setP(coneMan, x, CGY, -1, u < 1 ? WALK : { ...STAND, h: -.35 }, true); feet[1].at(x, CGY + 2); feet[1].visible = onGround;
    cones.forEach((c, i) => c.visible = onGround && q > B.crew + 1.2 + i * .25); }
  // the climber
  const on = t > B.crew && t < 16.2; climber.g.visible = on; handSaw.visible = false;
  if (!on) { rope.mesh.visible = ropeTail.mesh.visible = false; return; }
  const walkD = lerp(CD - 4, MD, ss(B.crew + 1.0, B.climb0 - .6, q)), D = t < B.climb0 - .5 ? walkD : MD; depthOf(ML, D); depthOf(handSaw.parent, D); climber.size = .42 * 30 / D;
  const gyM = gy(D), A = ANCHOR(), toPx = p => [p.x / (D * .001) + 800, 400 - p.y / (D * .001)];
  let x, y, pose, f = -1;
  if (t < B.climb0 - .5) { const u = lin(B.crew + .1, B.climb0 - .6, q), wx = lerp(70, 3, ss(0, 1, u)); x = 800 + wx / (D * .001); y = gyM; pose = u < 1 ? WALK : { ...STAND, h: -.5, ra: -2.6, rf: -.2 }; if (u >= 1) f = 1; setP(climber, x, y, f, pose, true); }
  else if (t < B.climb1) { const u = ss(B.climb0 - .5, B.climb1, q), [ax, ay] = toPx(A), y1 = ay + 40; x = 830; y = lerp(gyM - 60, y1, u); const s = st8 ? 1 : -1;
    pose = { t: -.15, h: -.25, la: -2.9 + s * .18, lf: -.15, ra: -2.75 - s * .18, rf: -.2, l1: -1.1 + s * .4, k1: 1.4, l2: -.7 - s * .4, k2: 1.2 }; setP(climber, x, y, 1, pose, false); }
  else { // in the crown, tied in: he moves to each heavy branch, saws it off from beside it, and moves on
    const n = cutsBy(t), next = Math.min(n, 4), c = B.cuts[next], prev = n ? B.cuts[n - 1] : B.climb1, [ax, ay] = toPx(A);
    const P = i => { const o = OVER[i], p = toPx(overPt(o, 0, 0)); return [p[0] - Math.sign(o.r) * 70, p[1] - 24]; };
    const from = n ? P(n - 1) : [830, ay + 40], to = P(next), u = ss(prev + .05, c - .5, q); x = lerp(from[0], to[0], u); y = lerp(from[1], to[1], u); f = Math.sign(OVER[next].r) > 0 ? 1 : -1;
    const sawing = q > c - .45 && q < c && n < 5, done = n >= 5, s = st8 ? 1 : -1;
    pose = sawing ? { t: .1, h: .1, la: -1.4, lf: -.5, ra: -1.25 + s * .22, rf: -.6 - s * .22, l1: -.6, k1: .9, l2: .3, k2: .6 } : done ? { ...STAND, h: .25, ra: -2.7, rf: st8 * .3 - .1, l1: -.5, k1: .7 } : { t: .05, h: -.1, la: -2.6, lf: -.2, ra: -1.0, rf: -.8, l1: -.7, k1: 1.0, l2: .2, k2: .7 };
    const hands = setP(climber, x, y, f, pose, false); if (sawing) { handSaw.visible = true; handSaw.at(hands.r[0], hands.r[1], f > 0 ? -.35 + s * .05 : Math.PI + .35 + s * .05); handSaw.scale.set(.14, .14 * (f > 0 ? 1 : -1), 1); } }
  // his rope: from the tie-in point down to his harness, and the tail down to the lawn
  const hip = wp(D, climber.g.position.x, climber.g.position.y); hip.z += .05;
  rope.set(A, hip, .2, ordAt(-D) + .001, t > B.climb0 - .6 ? 1 : 0); ropeTail.set(hip, v3(hip.x + 1.5, -EYE, -D + .2), .3, ordAt(-D) + .001, t > B.climb0 - .6 ? 1 : 0);
}
function farKites(t, q) { if (t < B.card) return; const cx = 21 + ex, cy = TYw - 4.5; [[5, -46, 27, -125], [6, -20, 31, -130], [7, 6, 25, -120]].forEach(([i, dx, dy, z], j) => { const k = kites[i], p = v3(cx + dx + Math.sin(q * 1.7 + j) * .8, cy + dy + Math.sin(q * 2.3 + j) * .6, z);
  k.pose(p, -.2 + Math.sin(q * 3 + j) * .08, null, { a: .35, p: q * 8 + j }); k.cord.set(p, v3(cx - 80 + j * 10, cy - 30, z + 20), 6, ordAt(z) - .1, 1); }); }
function loaderAt(t, q, x) {
  const on = t >= B.card; loader.g.visible = on && q < 28.2; tinyKite.pose(v3(), 0, 0, { a: 0, p: 0 }, 0, false); if (!on) return; const st = Math.floor(q * 8) % 2 ? 1 : -1, X = 1178 + (TX - 1330) + x;
  // lifts the little kite out of the load, looks at it, then waves it to the kids (off to the left)
  const wave = q > 21.6 && q < 23.2, down = ss(27.8, 28.15, q);
  const pose = q < 20.3 ? { t: .5, h: .3, la: -1.0, lf: -.4, ra: -1.1, rf: -.3 } : wave ? { t: -.04, h: .05, la: -.4, lf: -.5, ra: -2.6, rf: -.1 + st * .3 } : { t: .02, h: .12, la: -.4, lf: -.5, ra: -2.1, rf: -.6 };
  const h = setP(loader, X, 476 + (TY - 625) + 78 * down, -1, pose);
  if (q > 20.35 && q < 27.8) { tinyKite.pose(wp(40, h.r[0] + 6, h.r[1] - 16), (wave ? st * .15 : -.1), Math.PI / 2 + .5, { a: .3, p: q * 6 }, tG.ord + .5); tinyKite.cord.mesh.visible = false; }
}
/** the exact picture at t seconds */
R.info.autoReset = false; window.stats = () => ({ calls: R.info.render.calls, triangles: R.info.render.triangles, textures: R.info.memory.textures });   // for checking the budgets
window.renderAt = (t, w) => { t = clamp(+t, 0, 30); const s = story(t); camera(s); world(s); G.at(t, s); R.info.reset(); R.clear(); R.render(scene, cam); if (Q.get('graphics') !== '0') R.render(over, ocam);
  const f = Q.get('nofade') !== null ? 0 : Math.max(1 - lin(0, .2, t), lin(28.8, 29.8, t));
  if (f > 0) { dark.children[0].material.uniforms.op.value = f; R.render(dark, ocam); } };
window.duration = 30; const size = () => { const w = innerWidth, h = innerHeight, k = Math.min(w / 16, h / 9); R.setPixelRatio(+(Q.get('dpr') || window.devicePixelRatio || 1)); R.setSize(Math.round(k * 16), Math.round(k * 9)); };
size(); window.warm = () => warmers(R); window.filmReady = loaded().then(() => { window.renderAt(+(Q.get('t') || 0)); });
await window.filmReady; addEventListener('resize', () => { size(); window.renderAt(window.now || 0); });
if (Q.get('play') !== null) { const a = performance.now(); (function f() { window.now = ((performance.now() - a) / 1000) % 30; window.renderAt(window.now); requestAnimationFrame(f); })(); }
