// OVER THE FENCE - Pocket Watch tree service series. renderAt(seconds) draws exactly that moment; nothing depends on playing in order.
// Story: a dead limb of our oak hangs over the fence above the neighbour's red car. He keeps giving it a funny look, and with every look he does a bit more:
// a tarp over the car, the hammock dragged out from under it, then the car itself pushed out of reach. The crew comes; the climber cuts the limb in sections
// and each one swings back over the fence on a lowering line to our side, where it is lowered and carried off; then he thins out a dead branch.
// The neighbour pushes his car back into its spot, whips the tarp off, brings the hammock back and hands lemonade over the fence.
// Match cut on his wave: the street, the truck pulls up between the two houses, and both families wave. The end card is the side of the truck.
import { T, clamp, lerp, ss, lin, pop, tw, rnd, kf, path, hex, index, setIndex, loaded, zones, Piece, group, layer, quad, mat, cut, letters, measure, tex, getJ, picture, font, warmers } from './engine.js';
import S from './settings.js';
import { graphics } from './gfx.js';
import { opening } from './opening.js';
import { PaperTree } from './tree.js';
const Q = new URLSearchParams(location.search), W = 1600, H = 900, deg = Math.PI / 180;
const [C, idx, OAK] = await Promise.all([getJ(S.client), getJ('tex/index.json'), getJ(S.oak)]); setIndex(idx);
await Promise.all([font('Lilita', 'lilita-one-latin-400-normal.woff2'), font('NunitoB', 'nunito-latin-900-normal.woff2')]);
const LOGO = C.logo ? await picture(S.logoFolder + C.logo).then(im => im.naturalWidth / im.naturalHeight, () => 398 / 327) : 398 / 327;
const R = new T.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, preserveDrawingBuffer: true }); R.outputColorSpace = T.LinearSRGBColorSpace; R.autoClear = false; R.sortObjects = true;
const scene = new T.Scene(), over = new T.Scene(), cam = new T.PerspectiveCamera(43, 16 / 9, .05, 2000), ocam = new T.OrthographicCamera(0, W, 0, H, -10, 10);
window.__film = { cam, R };   // the tall film moves this film's camera through here

/* ---------- time: the story keeps its own clock; the payoff, the end card and the last look stretch to fit the client's pitch ---------- */
const endAt = C.graphics.find(g => g.kind === 'end card').from, lastWord = Math.max(...C.lines.map(l => l.to));
const A0 = Math.min(15.2, endAt - 5.3);
const MAP = [[0, 0], [A0, 15.2], [endAt, 20.5], [clamp(lastWord, endAt + 4, 27.6), 27.2], [30, 30]];
const story = t => { for (let i = 1; i < MAP.length; i++) if (t <= MAP[i][0]) return lerp(MAP[i - 1][1], MAP[i][1], lin(MAP[i - 1][0], MAP[i][0], t)); return 30; };
const L0 = C.lines[0];
// story beats (story seconds). The opening words keep to the announcer's own times; the rest of the story keeps its own clock
const B = { drop: 3.8, bonk: 4.12, tarpOff: 4.55, tarpBack: 5.05, throw: 5.55, drape: 6.05, look: 6.1, ham0: 6.85, ham1: 7.55, back: 7.7, push0: 8.5, push1: 9.2, fence: 9.7,
  crew: 9.15, climb0: 10.0, climb1: 10.8, cuts: [11.2, 12.6, 14.0], thin: 14.75, down0: 15.0, down1: 15.6, leave: 14.95,
  carBack0: 15.75, carBack1: 16.5, whip: 16.6, whip1: 17.05, hamBack0: 17.35, hamBack1: 17.95, toFence: 18.55, hand: 18.75, clink: 19.25, wave: 19.75, cut: 20.5, LEAVE: 28.4 };

/* ---------- where things are ---------- */
const GY = -6.33, gy = d => 400 - GY * 1000 / d;                                   // the ground, in a layer's own picture units at depth d
const px = (wx, d) => 800 + wx / (d * .001), wxOf = (p, d) => (p - 800) * d * .001;
const XF = 4.5, ZN = 9, ZF = 103, FH = 5.0;                                         // the fence: x in the world, nearest and farthest depth, height
// draw order: far things, the ground, the neighbour's side (far to near), the fence, our side (far to near)
const ORD = { sky: 100, far: 200, mid: 300, t2: 400, t1: 500, ground: 1000, gsh: 1100, nb: d => 2000 + (200 - d) * 10, fence: 4500, ours: d => 5000 + (200 - d) * 10, near: 9000 };
const lay = (d, side = 'ours', zone = 'out') => layer(scene, d, zone, side === 'nb' ? ORD.nb(d) : side === 'ours' ? ORD.ours(d) : side);
const moveLayer = (g, d) => { const s = d * .001; g.position.set(-800 * s, 400 * s, -d); g.scale.set(s, -s, s); g.d = d; };
const v3 = (...a) => new T.Vector3(...a);
const yard = new T.Object3D(); scene.add(yard); const street = new T.Object3D(); scene.add(street);   // the two sets; the cut changes which one is shown
const into = (o, set) => { scene.remove(o); set.add(o); return o; };
function white() { const c = document.createElement('canvas'); c.width = c.height = 4; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 4, 4); const t = new T.CanvasTexture(c); t.premultiplyAlpha = true; return t; }
function blob(col = 'rgba(4,22,28,1)') { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, col); g.addColorStop(.5, col.replace(/,1\)$/, ',.55)')); g.addColorStop(1, col.replace(/,1\)$/, ',0)')); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new T.CanvasTexture(c); t.premultiplyAlpha = true; return t; }
const WT = white(), BB = blob();
/** a flat quad in the world (the ground, the fence): four corners, a uv for each */
function wquad(set, P, U, map, ord, zone = 'out') { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P.flat(), 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U.flat(), 2)); g.setIndex([0, 1, 2, 0, 2, 3]); const m = new T.Mesh(g, mat(map, zone)); m.renderOrder = ord; m.frustumCulled = false; set.add(m); return m; }
/** the same point on the screen, moved back or forward along the camera's ray from one layer to another (so a thing can change layers without a jump) */
function reproject(from, p, to) { const v = v3(p[0], p[1], 0); from.updateWorldMatrix(true, false); v.applyMatrix4(from.matrixWorld); to.updateWorldMatrix(true, false); const o = v3(0, 0, 0).applyMatrix4(to.matrixWorld), z = o.z, s = (z - cam.position.z) / (v.z - cam.position.z); v.set(lerp(cam.position.x, v.x, s), lerp(cam.position.y, v.y, s), z); to.worldToLocal(v); return [v.x, v.y]; }

/* ---------- the far view, back to front ---------- */
const V = S.view, E = 430, far = {};
const bg = (set, d, name, ord, o = {}) => { const g = into(layer(scene, d, 'out', ord), set); return Object.assign(new Piece(g, name, { ext: E, ...o }), { g }); };
far.sky = bg(yard, 900, V.sky, ORD.sky); const sun = bg(yard, 860, 'sun', ORD.sky + 1, { ext: 0, x: 1230, y: 130 }); sun.k(.7);
far.far = bg(yard, 260, V.far, ORD.far, { sh: [5, 8, 14, .28] });
const clouds = [['cloud1', 0], ['cloud2', 0], ['cloud3', 0], ['cloud1', 760]].map(([n, dx], i) => Object.assign(bg(yard, 420, n, ORD.far - 10 + i, { ext: 0, sh: [7, 10, 12, .3], x: dx }), { v: [1, -.6, .7, .5][i], dx, i }));
far.mid = bg(yard, 170, V.mid, ORD.mid, { sh: [7, 9, 16, .36] });
far.t2 = bg(yard, 120, V.trees2, ORD.t2, { sh: [4, 5, 10, .3] }); far.t1 = bg(yard, 104, V.trees1, ORD.t1, { sh: [5, 7, 11, .36] });
const birds = [[1010, 122, 1], [1090, 92, .8], [380, 150, .7]].map(([x, y, s], i) => { const g = group(into(layer(scene, 150, 'out', ORD.mid + 5), yard), { x, y, s }); return { g, x, y, w1: new Piece(g, 'birdw1', {}), b: new Piece(g, 'birdb', {}), w2: new Piece(g, 'birdw2', {}) }; });

/* ---------- the ground: our lawn and his, a real plane under the camera ---------- */
const lawnTex = (base, stripe) => { const m = cut(z => { z.fillStyle = base; z.fillRect(0, 0, 256, 256); z.fillStyle = stripe; z.fillRect(0, 0, 256, 128); for (let i = 0; i < 260; i++) { z.fillStyle = `rgba(${rnd(i) > .5 ? '255,255,220' : '20,60,30'},${.05 + rnd(i * 3) * .08})`; z.fillRect(rnd(i * 1.3) * 256, rnd(i * 2.1) * 256, 2, 7 + rnd(i * 5) * 6); } }, 256, 256, 1, { edge: 0 }); m.map.wrapS = m.map.wrapT = T.RepeatWrapping; return m.map; };
const lawnA = lawnTex('#5e9a4a', '#66a352'), lawnB = lawnTex('#6aa24c', '#73aa55');
const ground = (set, x0, x1, z0, z1, map, k, ord = ORD.ground) => wquad(set, [[x0, GY, -z0], [x1, GY, -z0], [x1, GY, -z1], [x0, GY, -z1]], [[x0 / k, z0 / k], [x1 / k, z0 / k], [x1 / k, z1 / k], [x0 / k, z1 / k]], map, ord);
ground(yard, -90, XF, 1, ZF + 1, lawnA, 9); ground(yard, XF, 90, 1, ZF + 1, lawnB, 9);
const shadowStrip = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 4; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 64, 0); g.addColorStop(0, 'rgba(4,22,28,0)'); g.addColorStop(1, 'rgba(4,22,28,1)'); x.fillStyle = g; x.fillRect(0, 0, 64, 4); const t = new T.CanvasTexture(c); t.premultiplyAlpha = true; return t; })();
{ const m = wquad(yard, [[XF - 2.6, GY, -ZN], [XF, GY, -ZN], [XF, GY, -ZF], [XF - 2.6, GY, -ZF]], [[0, 0], [1, 0], [1, 1], [0, 1]], shadowStrip, ORD.gsh); m.material.uniforms.op.value = .36; }
const OD = 34, OX = 540, OS = S.oakSize ?? 1.2;
{ const cx = wxOf(OX, OD) - 1.2, m = wquad(yard, [[cx - 11, GY, -OD + 4.5], [cx + 11, GY, -OD + 4.5], [cx + 11, GY, -OD - 4.5], [cx - 11, GY, -OD - 4.5]], [[0, 0], [1, 0], [1, 1], [0, 1]], BB, ORD.gsh + 1); m.material.uniforms.op.value = .42; }

/* ---------- the fence: cedar panels on a plane that runs away from us; the gaps between the boards show his yard ---------- */
const fenceTex = tex('tex/fence_panel.webp');
{ const P0 = 8; for (let z = ZN; z < ZF - .1; z += P0) { const z1 = Math.min(ZF, z + P0), y0 = GY, y1 = GY + FH; wquad(yard, [[XF, y0, -z1], [XF, y0, -z], [XF, y1, -z], [XF, y1, -z1]], [[0, 0], [1, 0], [1, 1], [0, 1]], fenceTex, ORD.fence).material.uniforms.tint.value.set(.96, .94, .92); } }
const postL = into(layer(scene, ZN - .05, 'out', ORD.fence + 1), yard); new Piece(postL, 'fence_post', { x: px(XF, ZN) + 4, y: gy(ZN) + 4, s: (FH / ZN * 1000) / 330, sh: [4, 6, 10, .35] });

/* ---------- the oak (ours), grown by ../tree-system; limb 0 is the dead one over the fence, limb 1 the dead branch thinned out at the end ---------- */
const base = { transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor };
const OL = into(lay(OD), yard), OY = gy(OD), oakO = group(OL, { x: OX, y: OY, s: OS }), SEA = ['g', 'g', 1];
const oak = new PaperTree(oakO, OAK, { T, base, light: zones.out, ord: OL.ord, step: 1e-3 }); oak.pose({ age: 1, season: SEA, cut: { 0: 1, 1: 1 } });
const DEAD = oak.low[0], THIN = oak.low[1]; DEAD.g.visible = THIN.g.visible = false;
/** a limb cut out of the oak's own skeleton (as in The Storm): every copy of it, still on the tree, each sawn section, each piece in the truck, is that grown limb with its own twigs */
function limbOnly(d, bi) { const keep = new Map([[0, 0]]); d.b.forEach((b, i) => { if (i === bi || (b[0] > 0 && keep.has(b[0]))) keep.set(i, keep.size); }); const ks = [...keep.keys()];
  return { ...d, b: d.b.filter((b, i) => keep.has(i)).map((b, i0) => [keep.get(b[0]) ?? -1, b[1], b[2], b[3], b[4], ks[i0]]), l: d.l.map((l, i) => [l, i]).filter(([l]) => keep.has(l[0])).map(([l, i]) => [keep.get(l[0]), l[1], l[2], l[3], l[4], i]) }; }
function slice(d, f0, f1) {
  const q = d.b[1][4], n = q.length / 4, pt = f => { const x = clamp(f) * (n - 1), i = Math.min(n - 2, Math.floor(x)), u = x - i; return [0, 1, 2, 3].map(c => lerp(q[i * 4 + c], q[(i + 1) * 4 + c], u)); };
  const P = [f0], nq = [...pt(f0)]; for (let k = 1; k < n - 1; k++) { const u = k / (n - 1); if (u > f0 + 1e-4 && u < f1 - 1e-4) { P.push(u); nq.push(...q.slice(k * 4, k * 4 + 4)); } } P.push(f1); nq.push(...pt(f1));
  const re = f => { let j = 0; while (j < P.length - 2 && f > P[j + 1]) j++; return (j + clamp((f - P[j]) / (P[j + 1] - P[j]))) / (P.length - 1); }, inside = at => at >= f0 && (at < f1 || f1 >= 1);
  const keep = new Map([[0, 0], [1, 1]]); d.b.forEach((b, i) => { if (i > 1 && keep.has(b[0]) && (b[0] !== 1 || inside(b[1]))) keep.set(i, keep.size); });
  return { ...d, b: d.b.filter((b, i) => keep.has(i)).map((b, i0) => i0 === 1 ? [b[0], b[1], b[2], b[3], nq, b[5]] : [keep.get(b[0]) ?? -1, b[0] === 1 ? +re(b[1]).toFixed(4) : b[1], b[2], b[3], b[4], b[5]]),
    l: d.l.filter(l => keep.has(l[0]) && (l[0] !== 1 || inside(l[1]))).map(l => [keep.get(l[0]), l[0] === 1 ? re(l[1]) : l[1], l[2], l[3], l[4], l[5]]), mid: pt((f0 + Math.min(f1, 1)) / 2) };
}
const DEADLOOK = { bark: ['#4f4943', '#bdb4a6'], forkShade: .9 };
const mkT = (par, ord, d) => { const t = new PaperTree(par, d, { T, base, light: zones.out, ord, step: 1e-4, look: DEADLOOK }); t.pose({ age: 1, season: ['b', 'b', 1], snow: 0 }); t.trunkMesh.m.visible = t.discs.m.visible = false; return t; };
/** the dead limb: what is still on the tree after k cuts, and each section as its own piece */
function deadLimb(src, FR, ord) {
  const lim = limbOnly(OAK, src.b.i), N = FR.length, F = { src, FR, N, lim };
  F.states = Array.from({ length: N }, (_, k) => { const g = group(oakO), t = mkT(g, ord, k ? slice(lim, 0, FR[k - 1]) : lim); return { g, t, m: t.low[0] }; });
  F.pieces = FR.map((f, i) => slice(lim, f, i ? FR[i - 1] : 1));
  F.copy = (par, ord, i) => { const c = group(par), t = mkT(c, ord, F.pieces[i]); return { c, t, m: t.low[0], i, mid: F.pieces[i].mid }; };
  F.home = (i, dip = 0) => { const m = F.pieces[i].mid, x = m[0] / 10, y = -m[1] / 10, c = Math.cos(dip), s = Math.sin(dip); return [src.b.X + x * c - y * s, src.b.Y + x * s + y * c]; };   // a section's middle while it is on the tree, in oak units
  F.set = (p, x, y, r, k = 1) => { p.c.position.set(x, y, 0); p.c.rotation.z = r; p.c.scale.set(k, k, 1); p.m.g.position.set(-p.mid[0] / 10, p.mid[1] / 10, 0); p.m.g.rotation.z = 0; };
  F.at = (f, dip = 0) => { const q = lim.b[1][4], n = q.length / 4, u = clamp(f) * (n - 1), i = Math.min(n - 2, Math.floor(u)), e = u - i, x = lerp(q[i * 4], q[i * 4 + 4], e) / 10, y = -lerp(q[i * 4 + 1], q[i * 4 + 5], e) / 10, c = Math.cos(dip), s = Math.sin(dip); return [src.b.X + x * c - y * s, src.b.Y + x * s + y * c]; };
  return F;
}
const LIMB = deadLimb(DEAD, S.cutAt ?? [.66, .34, 0], OL.ord + .4), TWIG = deadLimb(THIN, [0], OL.ord + .45);
/** the dead limb on the tree: k sections already off; dip is how far it bends down under a weight (radians, about its collar) */
function limbOnTree(F, k, dip = 0) { F.states.forEach((s, i) => { s.g.visible = i === k; s.m.g.position.set(F.src.b.X, F.src.b.Y, 0); s.m.g.rotation.z = dip; }); }

/* ---------- people: the crew's jointed cards, and the neighbour built the same way ---------- */
function person(par, i, head, size, parts = 'c') {
  const g = group(par, { s: size }), n = k => parts === 'nb' ? 'nb_' + k : k === 'farm' ? 'c_farm_' + head : 'c_' + k;
  const arm = () => { const u = new Piece(g, n('uarm'), parts === 'c' ? { tint: S.crew.sleeve } : {}); u.f = new Piece(u, n('farm'), { y: 72 }); return u; }, leg = () => { const h = new Piece(g, n('thigh'), { y: -8 }); h.s2 = new Piece(h, n('shin'), { y: 86 }); return h; };
  const P = { g, size }; P.la = arm(); P.lb = leg(); P.la2 = leg();
  if (parts === 'c') { P.head = new Piece(g, 'c_head_' + head, { y: -126, x: 4 }); P.helm = new Piece(P.head, 'c_helmet', { x: 2, y: -60, tint: S.crew.helmet[i] }); }
  else { P.head = new Piece(g, 'nb_head', { y: -126, x: 4 }); P.eyeW = new Piece(P.head, 'nb_pupil', { x: 21, y: -54 }); P.brow = new Piece(P.head, 'nb_brow', { x: 20, y: -70 }); }
  P.torso = new Piece(g, n('torso'), { sh: [4, 5, 6, .35] }); P.ra = arm(); return P;
}
/** pose a jointed person: y = hips, or with ground = true y is where the lower foot stands. Angles: minus swings forward. Returns where the hands are. */
function setP(P, x, y, f, a, ground) {
  const c = Math.cos, n = Math.sin, z = P.size, ft = (l, k) => [-n(l) * 86 - n(l + k) * 128, -8 + c(l) * 86 + c(l + k) * 128], F = [ft(a.l1 || 0, a.k1 || 0), ft(a.l2 || 0, a.k2 || 0)]; if (ground) y -= Math.max(F[0][1], F[1][1]) * z;
  P.g.position.set(x, y, 0); P.g.scale.set(z * f, z, 1); P.g.rotation.z = (a.lean || 0) * f; P.torso.rotation.z = a.t || 0; P.head.rotation.z = a.h || 0; const sx = 126 * n(a.t || 0), sy = -126 * c(a.t || 0); P.head.position.set(sx + 4, sy, 0); for (const q of [P.la, P.ra]) q.position.set(sx, sy + 4, 0);
  P.la.rotation.z = a.la; P.la.f.rotation.z = a.lf || 0; P.ra.rotation.z = a.ra; P.ra.f.rotation.z = a.rf || 0; P.lb.rotation.z = a.l1 || 0; P.lb.s2.rotation.z = a.k1 || 0; P.la2.rotation.z = a.l2 || 0; P.la2.s2.rotation.z = a.k2 || 0;
  P.g.updateMatrixWorld(true); const w = (o, yy) => { const v = v3(0, yy, 0).applyMatrix4(o.matrixWorld); P.g.parent.worldToLocal(v); return [v.x, v.y]; };
  return { l: w(P.la.f, 100), r: w(P.ra.f, 100), hip: y, feet: [w(P.lb.s2, 128), w(P.la2.s2, 128)] };
}
const sizeAt = d => .5 * 29.6 / d;
const walk = (q, sp = 14, k = 1) => { const s = Math.sin(q * sp) * .5 * k; return { t: .08, h: 0, la: -s * .8, lf: -.4, ra: s * .8, rf: -.4, l1: s, k1: Math.max(0, s), l2: -s, k2: Math.max(0, -s) }; };
const STAND = { t: .02, h: 0, la: -.1, lf: -.3, ra: .1, rf: -.3, l1: -.06, k1: 0, l2: .08, k2: 0 };
const mixPose = (a, b, u) => { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = lerp(a[k] || 0, b[k] || 0, u); return o; };
/** a rope: a strip of card along a list of points, in its layer's picture units */
class Strand { constructor(par, n, w, col, o = {}) { this.n = n; this.w = w; const g = new T.BufferGeometry(); this.P = new Float32Array(n * 2 * 3); g.setAttribute('position', new T.BufferAttribute(this.P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Array(n * 4).fill(.5), 2)); const ix = []; for (let i = 0; i + 1 < n; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2); g.setIndex(ix);
    this.mesh = new T.Mesh(g, mat(WT, o.zone || par.zone || 'out')); this.mesh.material.uniforms.tint.value.copy(hex(col)); this.mesh.frustumCulled = false; this.mesh.renderOrder = o.ord ?? (par.ord ?? 0) + .3; par.add(this.mesh);
    if (o.shade !== false) { const sg = new T.BufferGeometry(); this.shP = new Float32Array(n * 2 * 3); sg.setAttribute('position', new T.BufferAttribute(this.shP, 3)); sg.setAttribute('uv', g.getAttribute('uv')); sg.setIndex(ix); this.sh = new T.Mesh(sg, mat(WT, o.zone || par.zone || 'out')); this.sh.material.uniforms.tint.value.set(.02, .07, .09); this.sh.material.uniforms.op.value = .28; this.sh.frustumCulled = false; this.sh.renderOrder = this.mesh.renderOrder - .001; par.add(this.sh); } }
  set(pts, vis = true) { this.mesh.visible = vis && pts.length > 1; if (this.sh) this.sh.visible = this.mesh.visible; if (!this.mesh.visible) return; const n = this.n, at = u => { const x = u * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(x)), e = x - i; return [lerp(pts[i][0], pts[i + 1][0], e), lerp(pts[i][1], pts[i + 1][1], e)]; };
    for (let i = 0; i < n; i++) { const u = i / (n - 1), p = at(u), a = at(Math.max(0, u - .01)), b = at(Math.min(1, u + .01)); let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; const w = this.w / 2;
      for (const s of [0, 1]) { const k = (i * 2 + s) * 3, sg = s ? 1 : -1; this.P[k] = p[0] - dy * w * sg; this.P[k + 1] = p[1] + dx * w * sg; this.P[k + 2] = 0; if (this.sh) { this.shP[k] = this.P[k] + this.w * .8; this.shP[k + 1] = this.P[k + 1] + this.w * 1.2; this.shP[k + 2] = 0; } } }
    this.mesh.geometry.attributes.position.needsUpdate = true; if (this.sh) this.sh.geometry.attributes.position.needsUpdate = true; } }
/** a bendable sheet (the tarp, the hammock cloth): a grid of nx by ny points, set every moment */
class Sheet { constructor(par, name, nx, ny, o = {}) { this.nx = nx; this.ny = ny; const g = new T.BufferGeometry(), N = nx * ny; this.P = new Float32Array(N * 3); g.setAttribute('position', new T.BufferAttribute(this.P, 3)); const U = [], ix = []; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { U.push(i / (nx - 1), 1 - j / (ny - 1)); if (i < nx - 1 && j < ny - 1) { const k = j * nx + i; ix.push(k, k + 1, k + nx + 1, k, k + nx + 1, k + nx); } }
    g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(ix); this.mesh = new T.Mesh(g, mat(tex(`tex/${name}.webp`), o.zone || par.zone || 'out')); this.mesh.frustumCulled = false; this.mesh.renderOrder = o.ord ?? (par.ord ?? 0) + .2; par.add(this.mesh);
    this.sh = new T.Mesh(g, mat(tex(`tex/${name}.webp`))); this.sh.material.uniforms.tint.value.set(.02, .05, .07); this.sh.material.uniforms.op.value = .3; this.sh.position.set(o.shx ?? 5, o.shy ?? 8, 0); this.sh.frustumCulled = false; this.sh.renderOrder = this.mesh.renderOrder - .01; par.add(this.sh); }
  set(fn, vis = true) { this.mesh.visible = this.sh.visible = vis; if (!vis) return; for (let j = 0; j < this.ny; j++) for (let i = 0; i < this.nx; i++) { const [x, y] = fn(i / (this.nx - 1), j / (this.ny - 1)), k = (j * this.nx + i) * 3; this.P[k] = x; this.P[k + 1] = y; this.P[k + 2] = 0; } this.mesh.geometry.attributes.position.needsUpdate = true; } }

/* ---------- his side: the red car, the hammock on its stand, the tarp, and him ---------- */
const CD = 38, CAR_S = .57 * 29.6 / CD, CAR_X = 1150;                               // the car's middle, in its layer, when it is parked
const CL = into(lay(CD, 'nb'), yard), carG = group(CL), carIn = group(carG, { x: -512, y: -406 });
const carSh = new Piece(carG, 'dot', { rect: [-470, -18, 940, 36], map: BB, y: 2 }); carSh.op(.55);
new Piece(carIn, 'car_back', {}); const carBody = new Piece(carIn, 'car_body', { sh: [6, 9, 12, .38] }); new Piece(carIn, 'car_chrome', {}); new Piece(carIn, 'car_glass', {});
const wheels = [230, 770].map(x => new Piece(carIn, 'car_wheel', { x, y: 350 }));
const tarp = new Sheet(carIn, 'tarp', 30, 8, { ord: CL.ord + .5 });
const ROOF = [[40, 330], [56, 280], [90, 252], [258, 230], [300, 172], [360, 142], [420, 132], [642, 132], [710, 148], [782, 222], [902, 238], [950, 252], [968, 290], [972, 332]];
const roofTop = x => { const K = ROOF; if (x <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (x <= K[i][0]) return lerp(K[i - 1][1], K[i][1], (x - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return K[K.length - 1][1]; };
const HD = 30.5, HAM_S = sizeAt(HD) * 1.0, HAM_X = 1320;                            // the hammock on its stand
const HL = into(lay(HD, 'nb'), yard), hamG = group(HL);
const standMap = cut(z => { z.strokeStyle = '#2e5a50'; z.lineWidth = 16; z.lineCap = 'round'; z.beginPath(); z.moveTo(30, 40); z.quadraticCurveTo(70, 232, 280, 236); z.quadraticCurveTo(490, 232, 530, 40); z.stroke(); z.fillStyle = '#2e5a50'; z.fillRect(130, 232, 300, 18); z.fillRect(110, 242, 44, 14); z.fillRect(406, 242, 44, 14); z.lineWidth = 7; z.strokeStyle = '#c9d0d2'; for (const x of [30, 530]) { z.beginPath(); z.arc(x, 30, 9, 0, 7); z.stroke(); } }, 560, 262, 2, { edge: 2 }).map;
const hamSh = new Piece(hamG, 'dot', { rect: [-300, -14, 600, 28], map: BB, y: 2 }); hamSh.op(.5);
const stand = new Piece(hamG, 'stand', { rect: [-280, -256, 560, 262], map: standMap, sh: [5, 7, 9, .35] });
const cloth = new Sheet(hamG, 'hammock', 18, 2, { ord: HL.ord + .3, shx: 4, shy: 10 }), hamRopes = [0, 1, 2, 3].map(() => new Strand(hamG, 2, 3, '#e8d2a0', { shade: false }));
const bars = [new Piece(hamG, 'hm_bar', {}), new Piece(hamG, 'hm_bar', {})];
// him: walks at depth ND in his yard
const ND = 33.2, NL = into(lay(ND, 'nb'), yard), nb = person(NL, 0, 'a', sizeAt(ND), 'nb'); const nbFoot = new Piece(NL, 'dot', { rect: [-50, -9, 100, 18], map: BB }); nbFoot.op(.5);
const rag = new Piece(nb.ra.f, 'rag', { rect: [-26, -14, 52, 34], map: cut(z => { z.fillStyle = '#f3d04a'; z.beginPath(); z.moveTo(4, 8); z.lineTo(46, 4); z.lineTo(50, 28); z.lineTo(8, 32); z.closePath(); z.fill(); }, 54, 36, 2).map, y: 104, sh: [2, 3, 4, .3] });

/* ---------- the crew: the climber, the one on the lowering lines, the one who carries ---------- */
const GD = 32.4, GL = into(lay(GD), yard), ground1 = person(GL, 1, 'b', sizeAt(GD)), carrier = person(GL, 2, 'a', sizeAt(GD) * .97);
const gFeet = [0, 1].map(() => { const p = new Piece(GL, 'dot', { rect: [-50, -9, 100, 18], map: BB }); p.op(.5); return p; });
const cones = [[440, .44], [780, .44]].map(([x, s]) => new Piece(GL, 'cone', { x, y: gy(GD) - 2, s, sh: [3, 3, 4, .3] }));
const KD = OD - .5, KL = into(lay(KD), yard), climber = person(KL, 0, 'a', sizeAt(KD));
// his pole saw: a long pole held in both hands, a curved blade at its end, so he cuts from beside the limb, never on it
const POLE = 210, poleSaw = new Piece(KL, 'polesaw', { rect: [-8, -9, POLE + 34, 26], map: cut(z => { z.fillStyle = '#f0a13c'; z.fillRect(0, 7, POLE, 8); z.fillStyle = '#39424c'; z.fillRect(0, 6, 26, 10); z.fillRect(POLE - 6, 4, 12, 14); z.fillStyle = '#c9d0d2'; z.beginPath(); z.moveTo(POLE + 2, 6); z.quadraticCurveTo(POLE + 22, 2, POLE + 32, 18); z.lineTo(POLE + 28, 22); z.quadraticCurveTo(POLE + 18, 12, POLE + 2, 16); z.closePath(); z.fill(); }, POLE + 42, 26, 2).map, sh: [2, 3, 4, .3] });
const handSaw = poleSaw;
const saddle = new Piece(climber.g, 'saddle', { rect: [-46, -10, 92, 26], map: cut(z => { z.fillStyle = '#39424c'; z.fillRect(4, 4, 84, 14); z.fillStyle = '#f08a2c'; z.fillRect(36, 2, 18, 22); }, 92, 26, 2).map, y: -4 });
// ropes, in the oak's own units: the climber's line, two lowering lines over high forks, both running down the trunk to the one on the ground
const TRUNK = OAK.b[0][4], trunkAt = f => { const n = TRUNK.length / 4, u = clamp(f) * (n - 1), i = Math.min(n - 2, Math.floor(u)), e = u - i; return [lerp(TRUNK[i * 4], TRUNK[i * 4 + 4], e) / 10, -lerp(TRUNK[i * 4 + 1], TRUNK[i * 4 + 5], e) / 10]; };
const RIGS = [trunkAt(.8), trunkAt(.74)].map((p, i) => [p[0] + 10 + i * 6, p[1]]), ANCH = (() => { const p = trunkAt(.93); return [p[0] - 4, p[1]]; })();
const climbLine = new Strand(oakO, 24, 2.4, '#f3d04a'), rigLines = RIGS.map(() => new Strand(oakO, 24, 2.8, '#e8cf9c')), lowLines = RIGS.map(() => new Strand(oakO, 3, 2.8, '#e8cf9c'));
const pulleys = RIGS.map(([x, y]) => new Piece(oakO, 'pulley', { rect: [-7, -7, 14, 14], map: cut(z => { z.fillStyle = '#9aa4a8'; z.beginPath(); z.arc(7, 7, 6, 0, 7); z.fill(); z.fillStyle = '#39424c'; z.beginPath(); z.arc(7, 7, 2.4, 0, 7); z.fill(); }, 14, 14, 3).map, x, y, ord: OL.ord + .6 }));
// the sections as their own pieces, in the oak's group: they swing back on a lowering line to our side and are lowered; the thinned branch drops
const SECS = LIMB.FR.map((f, i) => LIMB.copy(oakO, OL.ord + .42, i)), TWIGP = TWIG.copy(oakO, OL.ord + .43, 0);
const glassN = new Piece(NL, 'lem_glass', { s: .6, sh: [2, 3, 4, .3] }), glassN2 = new Piece(NL, 'lem_glass', { s: .6, sh: [2, 3, 4, .3] }), glassG = new Piece(GL, 'lem_glass', { s: .6, sh: [2, 3, 4, .3] });

/* ---------- the street, for the end card: both houses, the truck pulling up between them, both families on their porches ---------- */
const sbg = (d, name, ord, o = {}) => new Piece(into(layer(scene, d, 'out', ord), street), name, { ext: E, ...o });
sbg(900, V.sky, 100); sbg(260, V.far, 200, { sh: [5, 8, 14, .28] }); sbg(170, V.mid, 300, { sh: [7, 9, 16, .36] }); sbg(120, V.trees2, 400, { sh: [4, 5, 10, .3] });
const sClouds = [['cloud1', 0], ['cloud2', 120], ['cloud3', -150]].map(([n, dx]) => sbg(420, n, 250, { ext: 0, x: dx, sh: [7, 10, 12, .3] }));
ground(street, -150, 150, 1, 130, lawnA, 9, 900);
// the street seen from across the road: our house on the left, his on the right, the truck parking in front, in between
const RD = [24.6, 47];                                                                // the road, nearest and farthest depth
{ const asphalt = (() => { const m = cut(z => { z.fillStyle = '#6b7270'; z.fillRect(0, 0, 128, 128); for (let i = 0; i < 160; i++) { z.fillStyle = `rgba(${rnd(i) > .5 ? '255,255,255' : '0,0,0'},${.05 + rnd(i * 3) * .06})`; z.fillRect(rnd(i * 1.3) * 128, rnd(i * 2.1) * 128, 3, 3); } }, 128, 128, 1, { edge: 0 }); m.map.wrapS = m.map.wrapT = T.RepeatWrapping; return m.map; })();
  wquad(street, [[-150, GY + .005, -RD[0]], [150, GY + .005, -RD[0]], [150, GY + .005, -RD[1]], [-150, GY + .005, -RD[1]]], [[-15, 0], [15, 0], [15, 2], [-15, 2]], asphalt, 905);
  wquad(street, [[-150, GY + .01, -RD[1]], [150, GY + .01, -RD[1]], [150, GY + .01, -RD[1] - 2.2], [-150, GY + .01, -RD[1] - 2.2]], [[0, 0], [1, 0], [1, 1], [0, 1]], WT, 906).material.uniforms.tint.value.set(.86, .84, .8); }
const HSD = 56, HSL = into(layer(scene, HSD, 'out', 950), street), HK = .52, HY = gy(HSD) - 730 * HK, HXO = px(-20, HSD) - 450 * HK, HXN = px(20, HSD) - 450 * HK;
const hOurs = new Piece(HSL, 'house_ours', { x: HXO, y: HY, s: HK, sh: [6, 8, 14, .35] }), hNb = new Piece(HSL, 'house_nb', { x: HXN, y: HY, s: HK, sh: [6, 8, 14, .35] });
const porchY = HY + 690 * HK;                                                         // the porch floor, in the houses' layer
const FAML = into(layer(scene, HSD - .4, 'out', 960), street), hx = (H0, c) => H0 + c * HK;
const famPorch = (x, s, who) => { const g = group(FAML, { x, y: porchY - 16 * HK, s }); const arm = new Piece(g, 'fr_' + who + '_arm', { x: 50, y: -176 }), body = new Piece(g, 'fr_' + who, {}), head = new Piece(g, 'fr_' + who + '_head', { y: -184 }); return { g, body, head, arm }; };
const dad = famPorch(474, .19, 'dad'), mom = famPorch(382, .18, 'mom');
const girl = (() => { const g = group(FAML, { x: 428, y: porchY + 2, s: .2 }); new Piece(g, 'girl', {}); const h = group(g, { y: -246 }); new Piece(h, 'gface', {}); new Piece(h, 'geyes', { y: 2 }); new Piece(h, 'gsmile', { y: 31 }); return g; })();
const NB2L = into(layer(scene, HSD - .4, 'out', 961), street), nb2 = person(NB2L, 0, 'a', .27, 'nb'), glass2 = new Piece(NB2L, 'lem_glass', { s: .27 * 1.2 });
const RAILL = into(layer(scene, HSD - .8, 'out', 970), street); new Piece(RAILL, 'house_ours_rail', { x: HXO, y: HY, s: HK }); new Piece(RAILL, 'house_nb_rail', { x: HXN, y: HY, s: HK });
// the truck, as in The Storm; its box carries the very sections that came off the oak
const TD = 40, TL = into(layer(scene, TD, 'out', 1000), street), TX = 808, TY = gy(TD) + 1;
const nameParts = (() => { const g = C.graphics.find(g => g.kind === 'name plate'); return [g.text, g.small]; })();
function signLine(par, str, font, fill, x, base, width, px_, each = true, res = 4) {
  const w0 = measure(str, 100, font) / 100; px_ = Math.min(px_, width / w0); let cx = x + (width - w0 * px_) / 2; const L = [];
  for (let i = 0; i < str.length; i++) { const ch = str[i], a = measure(str.slice(0, i + 1), px_, font) - measure(ch, px_, font); if (ch === ' ') continue; const l = letters(ch, px_, font, fill, res);
    const p = new Piece(par, ch, { rect: [-l.w / 2, -px_ * .94, l.w, l.h], map: l.map, x: cx + a - px_ * .08 + l.w / 2, y: base, sh: [px_ * .03, px_ * .045, px_ * .05, .5], res }); p.bx = p.position.x; p.by = base; p.ch = ch; p.px = px_; L.push(p); }
  return L;
}
const truckSh = new Piece(TL, 'dot', { rect: [-250, -14, 500, 28], map: BB }); truckSh.op(.55);
function makeTruck(par) {
  const g = group(par, { s: .5 }), b = group(g, { x: -443, y: -440 }), K = S.truck, r = { g, b };
  new Piece(b, 't_under', { sh: [4, 6, 12, .3] }); r.wheels = [190, 706].map(x => new Piece(b, 't_wheel', { x, y: 392 })); r.body = group(b);
  const q = r.body; r.heap = group(q); new Piece(q, 't_boxtrim', {}); new Piece(q, 't_box', { tint: K.body, sh: [5, 7, 10, .4] });
  new Piece(q, 't_cab', { tint: K.cab, sh: [6, 6, 10, .35] }); new Piece(q, 't_cabtrim', {});
  r.name = signLine(q, nameParts[0], 'Lilita', K.letters, 52, 206, 452, 74); r.small = signLine(q, nameParts[1], 'NunitoB', K.letters, 52, 238, 452, 28);
  r.phone = signLine(q, C.phone, 'Lilita', K.phone, 46, 312, 464, 84, true); r.web = signLine(q, C.website, 'NunitoB', K.letters, 52, 344, 452, 34);
  new Piece(q, 't_door', { tint: K.door, sh: [3, 4, 6, .35] });
  const lw = Math.min(114, 94 * LOGO), lh = lw / LOGO; if (C.logo) r.logo = new Piece(q, 'logo', { rect: [0, 0, lw, lh], map: tex(S.logoFolder + C.logo), x: 576, y: 205, sh: [1.6, 2.2, 2.2, .45], res: 3 });
  new Piece(q, 't_mirror', { sh: [3, 4, 5, .35] }); return r;
}
const loader = person(TL, 2, 'b', .25), truck = makeTruck(TL);
const HEAP = [[0, 330, 104, -.1, .78], [1, 250, 106, .12, .8], [2, 190, 110, -.06, .76]].map(([i, x, y, r, k]) => { const p = LIMB.copy(truck.heap, 0, i); p.at = [x, y, r, k]; return p; });
{ let o = 0; truck.heap.traverse(m => { if (m.isMesh) m.renderOrder = TL.ord - .5 + (o++) * 1e-5; }); }

/* ---------- camera: [time, x, y, forward, zoom, tilt] (story seconds) ---------- */
const CAM = [
  [0, -1.4, 2.4, 0, 3.0, 0], [.7, -.9, 2.5, .1, 3.0, 0], [1.75, 4.2, 3.1, .2, 3.0, 0], [2.55, 13.0, 3.6, .3, 2.85, 0], [3.4, 5.6, 2.3, .3, 1.8, -.3], [3.85, 5.5, 2.0, .3, 1.76, -.4], [4.6, 4.2, .6, .3, 1.5, -1.1],
  [4.9, 3.4, .5, 2.2, 1.4, -1.2], [B.ham1, 3.0, .5, 1.6, 1.34, -1.0], [B.push1, 2.8, .55, 1.4, 1.32, -.8], [B.crew + .35, 1.4, .6, 1.6, 1.3, -.4],
  [B.climb0, -.6, 1.4, 2.4, 1.34, 3.0], [B.climb1, 1.4, 2.4, 3.2, 1.36, 4.2], [B.cuts[1], 2.2, 2.5, 3.6, 1.42, 3.8], [B.cuts[2], 1.6, 2.3, 3.8, 1.44, 3.4], [B.thin + .2, .2, 2.8, 4.2, 1.46, 4.4],
  [B.down1 + .1, 1.6, .7, 1.6, 1.22, .6], [B.whip + .2, 1.9, 1.3, .6, 1.0, 3.4], [B.hamBack1, 2.6, 1.2, 1.2, 1.14, 1.2], [B.hand, 2.6, .7, 3.0, 1.4, -.4], [B.cut - .001, 2.8, .6, 4.4, 1.55, -.3]];
const CAM2 = [[B.cut, 0, -.5, 20.2, 1.05, 0], [23, 0, -.52, 20.5, 1.05, 0], [27, 0, -.54, 20.8, 1.05, 0], [30, 0, -.5, 21.4, 1.05, -.3]];
function camera(t) { const K = t < B.cut ? CAM : CAM2, g = i => path(t, K, i); cam.position.set(g(1), g(2), -g(3)); cam.fov = 2 * Math.atan(.45 / g(4)) / deg; cam.rotation.set(g(5) * deg, 0, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); }
const dark = new T.Scene(); { const m = new T.Mesh(quad, mat(WT, 'gfx')); m.material.uniforms.tint.value.set(0, 0, 0); m.scale.set(W, H, 1); dark.add(m); }

/* ---------- one moment ---------- */
const G = graphics({ over, C, S, signLine, truck, Q, logoAspect: LOGO });
const oakPx = ([x, y]) => [OX + x * OS, OY + y * OS];                               // oak units to the picture units of the oak's layer
const carTopAt = x => { /* the car's roof line in the car's layer, for the falling letters */ const cx = carXAt(0); return gy(CD) + (roofTop((x - cx) / CAR_S + 512) - 406) * CAR_S; };
const op = opening({ yard, into: o => into(o, yard), C, limb: LIMB, oakPx, OD, OS, lay, B });
let nbEye = null;
function world(t) {
  const q = t, q8 = t, inYard = t < B.cut; yard.visible = inYard; street.visible = !inYard;
  zones.out.value.set(1.02, 1.0, .96);
  // twice: some parts read where another part's hands are, so the second pass makes every frame the same whatever order frames are drawn in
  if (inYard) { yardAt(t, q, q8); yardAt(t, q, q8); } else streetAt(t, q, q8);
}
function yardAt(t, q, q8) {
  clouds.forEach(c => c.at(c.dx + c.v * q8 * 9, Math.sin(q8 * .7 + c.i) * 2)); birds.forEach((b, i) => { const f = Math.sin(t * 9 + i * 2) * .35; b.w1.rotation.z = f; b.w2.rotation.z = -f; b.g.position.set(b.x + q8 * 22 * (i === 2 ? -1 : 1), b.y - q8 * 4 + Math.sin(q8 + i) * 5, 0); });
  // the oak breathes a little in the breeze
  oakO.rotation.z = Math.sin(q8 * 1.3) * .003; for (const m of oak.limbs) { if (m === DEAD || m === THIN) continue; m.g.rotation.z = Math.sin(q8 * 1.7 + m.b.i) * .006; m.g.position.set(m.b.X, m.b.Y, 0); }
  // the dead limb: the opening words' weight, a creak at each of his looks, then one section after another comes off
  const k = B.cuts.filter(c => q >= c).length, dip = op.dip(q) + creak(q);
  oak.discs.m.visible = k >= LIMB.N; limbOnTree(LIMB, Math.min(k, LIMB.N - 1), dip); if (k >= LIMB.N) LIMB.states.forEach(s => s.g.visible = false);
  limbOnTree(TWIG, 0, 0); TWIG.states[0].g.visible = q < B.thin;
  sections(t, q, k); crew(t, q, q8); neighbour(t, q, q8); carAt(t, q, q8); hammockAt(t, q, q8);
}
const creak = q => [B.look + .05, B.ham0 - .35, B.back + .15].reduce((s, k) => { const u = q - k; return s + (u > 0 && u < .9 ? Math.sin(u * 22) * Math.exp(-u * 5) * .014 : 0); }, 0);

/** the sections: tied to a lowering line, cut, swing back over the fence to our side, lowered, untied, carried off */
const SW = .8;                                                                       // how long a section swings before it is lowered
const PICK = [B.cuts[0] + 1.75, B.cuts[1] + 1.75, B.cuts[2] + 1.75, 17.05];        // when the carrier lifts each piece (the 4th is the thinned branch)
const CARRY = .85, RET = .5;
function hang(i, q) { /* a section on its line: [x, y, rot] in oak units, or null before its cut */ const c = B.cuts[i]; if (q < c) return null; const [rx, ry] = RIGS[i % 2], [hx, hy] = LIMB.home(i), L0 = Math.hypot(hx - rx, hy - ry), a0 = Math.atan2(hx - rx, hy - ry), e = q - c;
  const sw = Math.exp(-e * 2.4) * Math.cos(e * 3.9), ang = a0 * sw - .1 * ss(0, SW, e) * (1 - ss(SW, SW + .8, e)), drop = ss(SW * .5, SW + .75, e), Lg = -ry - 16 - (i % 2) * 6, L = lerp(L0, Math.max(L0, Lg), drop);
  return [rx + Math.sin(ang) * L, ry + Math.cos(ang) * L, -ang * .3 * (1 - drop) + (i % 2 ? -.05 : .07) * drop]; }
function carried(i, q, from) { const a = PICK[i]; if (q < a) return null; const u = lin(a, a + CARRY, q), lift = ss(0, .2, u), x = lerp(from[0], -760, ss(.15, 1, u)), y = from[1] - lift * 44 + Math.sin(u * 46) * 2 * lift; return { p: [x, y, from[2] * (1 - lift) + (i % 2 ? .05 : -.05) * lift], gone: u >= 1 }; }
function sections(t, q, k) {
  SECS.forEach((p, i) => { const h = hang(i, q); if (!h) { p.c.visible = false; return; } const c = carried(i, q, hang(i, PICK[i] - 1e-4) || h); const P = c ? c.p : h; p.c.visible = !(c && c.gone); LIMB.set(p, P[0], P[1], P[2], 1); });
  // the two lowering lines: line j runs out from its pulley to the section it holds; after the carrier unties it, it is pulled back up
  rigLines.forEach((line, j) => { let end = null; for (let i = j; i < 3; i += 2) { const c = B.cuts[i], tie = lin(c - .8, c - .4, q), [hx, hy] = LIMB.home(i, 0), [rx, ry] = RIGS[j];
      if (q > c - .8 && q < c) end = [lerp(rx, hx, ss(0, 1, tie)), lerp(ry, hy, ss(0, 1, tie))];
      else if (q >= c && q < PICK[i]) { const h = hang(i, q); end = [h[0], h[1]]; }
      else if (q >= PICK[i] && q < PICK[i] + .5) { const h = hang(i, PICK[i] - 1e-4), u = ss(0, 1, lin(PICK[i], PICK[i] + .5, q)); end = [lerp(h[0], rx, u), lerp(h[1], ry, u)]; } }
    const [rx, ry] = RIGS[j]; line.set(end ? sag([rx, ry], end, 3) : [], !!end); const work = q > B.climb1 - .2 && q < PICK[2] + .6; pulleys[j].visible = q > B.climb1 - .3 && q < B.down1;
    const hand = window.__gHand; lowLines[j].set(hand ? [[rx, ry], [trunkAt(.05)[0] + 7, trunkAt(.05)[1]], hand] : [], work && !!hand); });
  // the dead branch the climber thins out: sawn at its collar, it drops onto our lawn and lies there until it is carried off with the rest
  { const e = q - B.thin, [hx, hy] = TWIG.home(0); if (e < 0) TWIGP.c.visible = false; else { const u = clamp(e / .55), lie = [hx - 30, -6, .42], y = lerp(hy, lie[1], u * u), r = lerp(0, lie[2], u) + (u >= 1 ? Math.sin((e - .55) * 30) * Math.exp(-(e - .55) * 8) * .05 : 0);
      const c = carried(3, q, lie); if (c) TWIG.set(TWIGP, c.p[0], c.p[1], c.p[2]); else TWIG.set(TWIGP, lerp(hx, lie[0], u), y, r); TWIGP.c.visible = !(c && c.gone); } }
}
const sag = (a, b, k) => { const n = 12, P = []; for (let i = 0; i < n; i++) { const u = i / (n - 1); P.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * k]); } return P; };

/** the crew: they walk in from the left; the climber goes up his line and cuts; one works the lowering lines by the trunk; one carries the pieces away */
const toOak = (L, p) => reproject(L, p, oakO), fromOak = (p, L) => reproject(oakO, p, L);
function crew(t, q, q8) {
  const on = t > B.crew; ground1.g.visible = carrier.g.visible = climber.g.visible = on; gFeet.forEach(f => f.visible = on); cones.forEach((c, i) => c.visible = on && q > B.crew + .95 + i * .25);
  if (!on) { climbLine.set([], false); handSaw.visible = saddle.visible = false; window.__gHand = null; return; }
  const st = Math.sin(q * 8 * Math.PI), gyG = gy(GD), trunkG = fromOak(trunkAt(0), GL)[0];
  // cones: carried in by the one on the ground and set down either side of the drop zone (they slide in with him, then stay)
  cones.forEach((c, i) => { const set = B.crew + .95 + i * .25, u = lin(set - .3, set, q); c.position.x = lerp([440, 780][i] - 60, [440, 780][i], ss(0, 1, u)); });
  // the one on the lowering lines: walks in, stands by the trunk feeding the rope, looks up; later takes the lemonade over the fence
  { const Gx = trunkG + 120, u = lin(B.crew, B.crew + 1.1, q), fx = px(XF - 3.0, GD); let x = lerp(-140, Gx, ss(0, 1, u)), pose = u < 1 ? walk(q) : { ...STAND, h: -.5, la: -1.9, lf: -.5, ra: -1.7, rf: -.6 }, f = 1;
    if (u >= 1 && q > B.cuts[0] - .2 && q < PICK[2] + .5) { const pay = Math.sin(q * 9) * .12; pose = { ...STAND, la: -1.6 + pay, lf: -.5, ra: -1.45 - pay, rf: -.5, t: .14, h: -.45, l1: -.25, k1: .2, l2: .3, k2: .1 }; }
    if (q > PICK[2] + .5) { const v = lin(PICK[2] + .5, B.toFence - .1, q); x = lerp(Gx, fx, ss(0, 1, v)); pose = v < 1 ? walk(q) : STAND; }
    if (q > B.hand - .35) { const g = lin(B.hand - .35, B.hand, q), r = lin(B.hand, B.hand + .3, q), c = ss(B.clink - .3, B.clink, q) * (1 - ss(B.clink + .15, B.clink + .45, q));
      pose = { ...STAND, h: -.15 + .1 * r, ra: lerp(.1, -1.75, ss(0, 1, g)) * (1 - .35 * r) - .45 * c, rf: lerp(-.3, -.7, g) + .4 * r, la: -.15 }; }
    const h = setP(ground1, x, gyG, f, pose, true); window.__gHand = toOak(GL, h.r); window.__gH = h; gFeet[0].at(x, gyG + 2); }
  // the carrier: waits clear of the drop zone, then takes each piece off to the left and comes back for the next
  { const W0x = trunkG - 230; let x = W0x, pose = STAND, f = 1; const u = lin(B.crew + .25, B.crew + 1.2, q); if (u < 1) { x = lerp(-150, W0x, ss(0, 1, u)); pose = walk(q); }
    for (let i = 0; i < 4; i++) { const a = PICK[i], from = i < 3 ? hang(i, a - 1e-4) : [TWIG.home(0)[0] - 30, -6], pick = fromOak(from, GL)[0] + 40, go = lin(a - .6, a, q);
      if (q >= a - .6 && q < a) { x = lerp(W0x, pick, ss(0, 1, go)); pose = go < .8 ? walk(q) : { ...STAND, t: .5, h: -.2, la: -1.2, lf: -.3, ra: -1.3, rf: -.3, l1: -1.0, k1: 1.2, l2: .2, k2: 1.0 }; f = -1; }
      if (q >= a && q < a + CARRY) { const v = lin(a, a + CARRY, q), c = carried(i, q, from), cx = fromOak([c.p[0], c.p[1]], GL)[0]; x = cx + 40; pose = { ...walk(q), la: -1.5, lf: -.45, ra: -1.55, rf: -.4, t: .12 }; f = -1; }
      if (q >= a + CARRY && q < a + CARRY + RET) { x = lerp(-320, W0x, ss(0, 1, lin(a + CARRY, a + CARRY + RET, q))); pose = walk(q); f = 1; if (i === 3) x = -400; } }
    if (q > PICK[3] + CARRY) x = -400;
    setP(carrier, x, gyG + 3, f, pose, true); gFeet[1].at(x, gyG + 4); }
  // the climber: up his line, at each cut beside (never on or under) the section he cuts, then down again
  { const toK = p => fromOak(p, KL), A = ANCH; let wx, wy, pose, f = 1, saw = false;
    const work = i => { const p = i < 3 ? LIMB.at(Math.max(.08, LIMB.FR[i])) : TWIG.at(.1); return i < 3 ? [Math.max(trunkAt(.6)[0] + 44, p[0] - 105), p[1] - 112] : [p[0] + 40, p[1] - 70]; };
    const foot = [trunkAt(0)[0] + 26, 0], up = lin(B.climb0, B.climb1, q), down = lin(B.down0, B.down1, q), W0 = work(0);
    const CLIMB0 = 0, CLIMB = { t: -.15, h: -.3, la: -2.9 + st * .18, lf: -.15, ra: -2.75 - st * .18, rf: -.2, l1: -1.1 + st * .4, k1: 1.4, l2: -.7 - st * .4, k2: 1.2 }, SIT = { t: .1, h: .25, la: -1.3, lf: -.35, ra: -1.1, rf: -.4, l1: -.9, k1: 1.3, l2: -.3, k2: .9 };
    if (q < B.climb0) { const u = lin(B.crew + .1, B.climb0 - .15, q), gp = toOak(GL, [lerp(-60, fromOak(foot, GL)[0], ss(0, 1, u)), gyG]); wx = gp[0]; wy = 0; pose = u < 1 ? walk(q) : { ...STAND, h: -.5, ra: -2.6, rf: -.2 }; }
    else if (q < B.climb1) { const s = ss(0, 1, up); wx = lerp(foot[0], W0[0], ss(.62, 1, s)); wy = lerp(-74, W0[1], ss(0, .85, s)); pose = CLIMB; }
    else if (q < B.down0) { const at = [B.climb1, ...B.cuts, B.thin], cutT = [...B.cuts, B.thin], i = Math.min(3, cutT.filter(c => q >= c + .25).length), a = i ? cutT[i - 1] + .25 : B.climb1, b = cutT[i] - .9, s = ss(a, b, q), Wa = work(Math.max(0, i - 1)), Wb = work(i);
      wx = lerp(Wa[0], Wb[0], s); wy = lerp(Wa[1], Wb[1], s) - Math.sin(s * Math.PI) * 12;
      const sawing = q > cutT[i] - .5 && q < cutT[i] + .02, tying = q > cutT[i] - .85 && q < cutT[i] - .5 && i < 3; saw = q > cutT[i] - .55 && q < cutT[i] + .2;
      pose = sawing ? { t: .25, h: .35, la: -1.25 + st * .08, lf: -.35, ra: -1.05 + st * .08, rf: -.4, l1: -.9, k1: 1.3, l2: -.3, k2: .9 } : tying ? { t: .2, h: .3, la: -1.5, lf: -.5 + st * .2, ra: -1.4, rf: -.5, l1: -.9, k1: 1.3, l2: -.3, k2: .9 } : SIT;
      if (i === 3) f = -1; }
    else { const s = ss(0, 1, down), Wt = work(3); wx = lerp(Wt[0], foot[0], s); wy = lerp(Wt[1], -74, s); pose = mixPose({ ...SIT, la: -2.6, ra: -2.5 }, CLIMB, Math.min(1, s * 3)); if (q > B.down1) { wx = foot[0] + 30 * ss(B.down1, B.down1 + .6, q); wy = 0; pose = q < B.down1 + .6 ? walk(q) : { ...STAND, h: -.2, la: -.9, lf: -1.6, ra: -.9, rf: -1.6 }; } }
    const onGround = wy >= -1, k = toK([wx, wy]); const h = setP(climber, k[0], k[1], f, pose, onGround);
    const harness = toOak(KL, [h.hip !== undefined ? k[0] : k[0], k[1] - 8]);
    // his climbing line: thrown up over the anchor before he climbs, pulled down after him (it travels, it never appears)
    { const low = toOak(KL, [(h.l[0] + h.r[0]) / 2 * .2 + k[0] * .8, k[1] - 6 * climber.size]), e1 = ss(B.climb0 - .3, B.climb0 - .05, q), e2 = ss(B.down1 + .05, B.down1 + .45, q), top = [lerp(lerp(low[0], A[0], e1), low[0], e2), lerp(lerp(low[1], A[1], e1), low[1], e2)], on = q > B.climb0 - .3 && q < B.down1 + .45;
      climbLine.set(on ? sag(top, low, q < B.climb0 ? 2 : 6) : [], on); }
    const cutI = Math.min(3, [...B.cuts, B.thin].filter(c => q >= c + .25).length), target = cutI < 3 ? LIMB.at(LIMB.FR[cutI]) : TWIG.at(.1), tk = toK([target[0], target[1] - 4]), hp = [(h.l[0] + h.r[0]) / 2, (h.l[1] + h.r[1]) / 2], dd = Math.hypot(tk[0] - hp[0], tk[1] - hp[1]);
    const stroke = saw && q > [...B.cuts, B.thin][cutI] - .5 && q < [...B.cuts, B.thin][cutI] + .02 ? Math.sin(q * 34) * 4 : 0; // the pole saw: slung on his back, closed up, until he reaches his first cut; then he swings it round and lets it out to the cut, and stows it again for the way down
    { const zs = climber.size, use = ss(B.climb1 - .45, B.climb1 - .05, q) * (1 - ss(B.down0 - .15, B.down0 + .25, q)), back = [k[0] - 26 * zs * f, k[1] - 60 * zs], bA = f > 0 ? -1.2 : Math.PI + 1.2;
      const uA = Math.atan2(tk[1] - hp[1], tk[0] - hp[0]), uP = [hp[0] - 40 * (tk[0] - hp[0]) / dd, hp[1] - 40 * (tk[1] - hp[1]) / dd];
      let dA = uA - bA; while (dA > Math.PI) dA -= 2 * Math.PI; while (dA < -Math.PI) dA += 2 * Math.PI;
      poleSaw.at(lerp(back[0], uP[0], use), lerp(back[1], uP[1], use), bA + dA * use); poleSaw.k(lerp(.5, (dd + 40 + stroke) / (POLE + 26), use), 1); }
    poleSaw.visible = true; saddle.visible = true; }
}

/** him: polishing the car, looking up; the tarp; the hammock; the car pushed out of reach; watching at the fence; the car back, the tarp off, the hammock back, lemonade, the wave */
const FDX = XF + 2.3, FX = px(FDX, ND);                                             // where he stands to watch over the fence
function neighbour(t, q, q8) {
  const P = nb, st = Math.sin(q * 8 * Math.PI), cx = carXAt(q), CW = 200;      // the car's half length in his layer, roughly
  let x = cx - 40, f = 1, pose = STAND, look = 0, brow = 0, hold = null;
  const lookUp = (u = 1) => ({ ...STAND, t: -.06 * u, h: -.5 * u, la: -.3, lf: -.3, ra: .25, rf: -.4 });
  const POLISH = { ...STAND, t: .18, h: .1, la: -.5, lf: -.6, ra: -1.25, rf: -.6 };
  const la = lin(L0.from + (L0.to - L0.from) * .7, L0.to - .05, q);
  const seg = (a, b) => q >= a && q < b, u = (a, b) => ss(0, 1, lin(a, b, q));
  if (q < B.drop) { const pol = Math.sin(q * 11) * .32; pose = la <= 0 ? { ...POLISH, ra: POLISH.ra + pol, rf: POLISH.rf + pol * .5 } : mixPose(POLISH, lookUp(1), ss(0, 1, la)); look = ss(0, 1, la); brow = look; hold = 'rag'; }
  else if (q < B.tarpOff) { const e = q - B.bonk; pose = e < 0 ? lookUp() : e < .22 ? { ...lookUp(), lean: -.06, la: -2.3, lf: -.4, ra: -2.1, rf: -.4, h: -.15, l1: -.25, k1: .2, l2: .25, k2: .2 } : mixPose({ ...lookUp(), la: -2.3, ra: -2.1 }, lookUp(), ss(.22, .5, e)); look = 1; brow = 1; hold = 'rag'; }
  else if (q < B.tarpBack) { x = lerp(cx - 40, 1700, u(B.tarpOff, B.tarpBack - .05)); pose = walk(q, 18, 1.3); hold = 'rag'; }
  else if (q < B.throw) { x = lerp(1700, cx + 40, u(B.tarpBack, B.throw - .05)); f = -1; pose = { ...walk(q, 18, 1.3), la: -1.3, lf: -.8, ra: -1.2, rf: -.8 }; hold = 'tarp'; }
  else if (q < B.look) { const e = u(B.throw, B.throw + .3); x = cx + 40; f = -1; pose = mixPose({ ...STAND, la: -1.3, lf: -.8, ra: -1.2, rf: -.8, t: .1 }, { ...STAND, la: -2.9, lf: -.2, ra: -2.8, rf: -.2, t: -.15, h: -.2 }, e); hold = e < .4 ? 'tarp' : null; }
  else if (q < B.ham0) { const hx = hamXAt(q); x = lerp(cx + 40, hx + 150, u(B.look + .35, B.ham0 - .05)); f = q < B.look + .35 ? -1 : 1; pose = q < B.look + .35 ? lookUp(u(B.look, B.look + .2)) : walk(q); look = q < B.look + .35 ? 1 : 0; brow = 1; }
  else if (q < B.ham1 + .1) { x = hamXAt(q) + 150; f = 1; pose = { ...walk(q, 12, 1.1), t: .25, la: .95, lf: -.3, ra: .85, rf: -.3 }; }
  else if (q < B.push0) { x = lerp(1560, cx - CW - 36, u(B.back, B.push0 - .05)); f = -1; pose = q < B.back ? STAND : walk(q, 15); if (q < B.back) x = 1560; }
  else if (q < B.push1 + .1) { x = cx - CW - 36; f = 1; const s = Math.sin(q * 10) * .4; pose = { t: .55, h: -.4, la: -1.5, lf: -.15, ra: -1.4, rf: -.2, l1: -.45 + s, k1: .5 + Math.max(0, s), l2: .55 - s, k2: .3, lean: .22 }; }
  else if (q < B.fence) { x = cx - CW - 36; f = 1; pose = { ...STAND, h: -.45, la: .45, lf: -1.9, ra: -.45, rf: -1.9 }; look = 1; brow = 1; }
  else if (q < B.leave) { const v = lin(B.fence, B.fence + .6, q); x = lerp(cx - CW - 36, FX, ss(0, 1, v)); f = -1; pose = v < 1 ? walk(q) : { ...STAND, h: watchHead(q), la: .4, lf: -1.8, ra: -.4, rf: -1.8, t: .04 }; look = v < 1 ? 0 : 1; brow = q > B.cuts[2] + .5 ? .1 : .6; }
  else if (q < B.carBack0 + .1) { x = lerp(FX, 1720, u(B.leave, B.carBack0)); f = 1; pose = walk(q, 15); }
  else if (q < B.carBack1 + .05) { x = cx + CW + 34; f = -1; const s = Math.sin(q * 10) * .4; pose = { t: .55, h: -.35, la: -1.5, lf: -.15, ra: -1.4, rf: -.2, l1: -.45 + s, k1: .5 + Math.max(0, s), l2: .55 - s, k2: .3, lean: .22 }; }
  else if (q < B.whip1) { x = cx + CW + 20; f = 1; const e = u(B.whip, B.whip + .25); pose = q < B.whip ? STAND : mixPose({ ...STAND, la: -1.2, lf: -.4, ra: -1.1, rf: -.4, t: -.05 }, { ...STAND, la: -2.8, lf: -.1, ra: -2.7, rf: -.1, t: -.2, h: -.15, l1: -.3, l2: .3 }, e); hold = e < .5 ? 'tarpEdge' : null; }
  else if (q < B.hamBack0) { x = lerp(cx + CW + 20, 1700, u(B.whip1, B.hamBack0 - .05)); pose = walk(q, 16); }
  else if (q < B.hamBack1 + .05) { x = hamXAt(q) + 150; f = -1; pose = { ...walk(q, 12, 1.1), t: .12, la: .95, lf: -.3, ra: -1.15, rf: -.75 }; hold = 'one'; }
  else { const v = lin(B.hamBack1 + .05, B.toFence, q), give = u(B.hand - .3, B.hand + .1), c = ss(B.clink - .3, B.clink, q) * (1 - ss(B.clink + .15, B.clink + .45, q)), wave = q > B.wave - .1;
    x = lerp(hamXAt(q) + 150, FX, ss(0, 1, v)); f = -1; hold = 'two';
    pose = v < 1 ? { ...walk(q), la: -1.15, lf: -.75, ra: -1.1, rf: -.75 } : wave ? { ...STAND, h: .05, la: -1.2 - .45 * c, lf: -.6, ra: -2.75, rf: -.2 + st * .4 } : { ...STAND, h: -.1, la: -1.2 - .5 * c, lf: -.7, ra: -1.15 - 1.05 * give, rf: -.75 + .35 * give }; brow = .2; }
  moveLayer(NL, ND); P.size = sizeAt(ND);
  const h = setP(P, x, gy(ND), f, pose, true); nbFoot.at(x, gy(ND) + 2); nbEye = { L: NL, h, f };
  P.eyeW.at(21 + (look ? -1.6 : 1.2), -54 - 3.4 * look); P.brow.at(20, -70 - 5 * brow, -.14 * brow * (look ? 1 : 0));
  rag.visible = hold === 'rag'; window.__nbHands = { L: NL, h, f, hold };
  // the lemonade: two glasses in his left hand, then one handed over the fence top to the one on the ground
  const hand = lin(B.hand - .1, B.hand + .25, q), gh = window.__gH;
  glassN.visible = glassN2.visible = hold === 'one' || hold === 'two'; glassG.visible = false;
  if (glassN.visible) { glassN2.at(h.l[0] + 8 * f, h.l[1] - 16, 0); glassN.at(h.l[0] - 6 * f, h.l[1] - 18, 0);
    if (hold === 'two' && q > B.hand - .3) { const mine = h.r, toG = gh ? reproject(GL, [gh.r[0], gh.r[1] - 16], NL) : mine, e = ss(0, 1, hand), p = [lerp(mine[0] - 6 * f, toG[0], e), lerp(mine[1] - 18, toG[1], e)];
      if (q < B.hand - .1) glassN.at(lerp(h.l[0] - 6 * f, mine[0] - 6 * f, ss(B.hand - .3, B.hand - .1, q)), lerp(h.l[1] - 18, mine[1] - 18, ss(B.hand - .3, B.hand - .1, q)));
      else if (e < .5) glassN.at(p[0], p[1]); else { glassN.visible = false; glassG.visible = true; const g = e < 1 ? reproject(NL, p, GL) : [gh.r[0], gh.r[1] - 16]; glassG.at(g[0], g[1]); } } }
}
const watchHead = q => { let h = -.35; SECS.forEach((p, i) => { const e = q - B.cuts[i]; if (e > 0 && e < 1.6) h -= Math.sin(e * 3.9) * Math.exp(-e * 2.2) * .4; }); return h; };
/** the car: parked; pushed a few metres out from under the limb with its tarp on; pushed back in, the tarp whipped off */
const carXAt = q => kf(q, [[B.push0, CAR_X], [B.push1, CAR_X + 330], [B.carBack0, CAR_X + 330], [B.carBack1, CAR_X]]);
function carAt(t, q, q8) {
  const x = carXAt(q), dx = x - CAR_X, moving = (q > B.push0 && q < B.push1) || (q > B.carBack0 && q < B.carBack1);
  carG.position.set(x, gy(CD), 0); carG.scale.set(CAR_S, CAR_S, 1); carSh.at(0, 2);
  wheels.forEach(w => w.rotation.z = dx / 56 / CAR_S * CAR_S); carIn.position.y = -406 + (q > B.push1 && q < B.push1 + 1 ? Math.sin((q - B.push1) * 14) * Math.exp(-(q - B.push1) * 4) * 4 : 0) + (q > B.carBack1 && q < B.carBack1 + 1 ? Math.sin((q - B.carBack1) * 14) * Math.exp(-(q - B.carBack1) * 4) * 4 : 0);
  // the tarp: a bundle in his arms, thrown, draped over the car, flapping a little as the car is pushed; whipped off and away to the right
  const hands = window.__nbHands; let hx = 600, hy = 200;
  if (hands && (hands.hold === 'tarp' || hands.hold === 'tarpEdge')) { const hp = [(hands.h.l[0] + hands.h.r[0]) / 2, (hands.h.l[1] + hands.h.r[1]) / 2], c = reproject(hands.L, hp, CL); const v = v3(c[0], c[1], 0); CL.localToWorld(v); carIn.updateWorldMatrix(true, false); carIn.worldToLocal(v); hx = v.x; hy = v.y; }
  const bundle = (cx, cy) => (u, v) => [cx - 48 + 96 * u + Math.sin(v * 9 + u * 3) * 3, cy - 30 + 50 * v + Math.sin(u * 7) * 3];
  const draped = (u, v, wind = 0) => { const X = lerp(26, 994, u), top = roofTop(X) - 12, hem = 302 + Math.sin(u * 23) * 5, y = lerp(top, hem, Math.pow(v, 1.05)); const lift = wind * Math.pow(u, 2) * v * (50 + Math.sin(q * 26 + u * 9) * 22); return [X + wind * u * v * 14, y - lift]; };
  let fn = null;
  if (q >= B.tarpBack + .02 && q < B.throw) fn = bundle(hx, hy);
  else if (q >= B.throw && q < B.drape) { const e = lin(B.throw, B.drape, q), b = bundle(hx, hy), open = (u, v) => { const X = lerp(110, 910, u) + Math.sin(v * 2.6 + u * 4 + q * 9) * 18, r = Math.sin(u * 7 + q * 18) * 18 * v + Math.sin(u * 13 - q * 11) * 8, arc = Math.sin(u * Math.PI); return [X, lerp(-40, 150, v) - arc * (70 + 40 * (1 - v)) + r + (u - .5) * 36 + v * v * 30 * (1 - arc)]; };
    fn = (u, v) => { if (e < .45) { const k = ss(0, .45, e), a = b(u, v), o = open(u, v); return [lerp(a[0], o[0], k), lerp(a[1], o[1], k) - Math.sin(k * Math.PI) * 60]; } const k = ss(.45, 1, e), o = open(u, v), c = draped(u, v); return [lerp(o[0], c[0], k), lerp(o[1], c[1], k * k)]; }; }
  else if (q >= B.drape && q < B.whip) fn = (u, v) => draped(u, v, moving ? .45 + .25 * Math.sin(q * 9) : .04 * Math.sin(q * 3));
  else if (q >= B.whip && q < B.whip1 + 1.6) { const e = lin(B.whip + .1, B.whip1 + .5, q), hx2 = hx, k = ss(0, 1, e), on = Math.max(0, q - B.whip1 - .5); fn = (u, v) => { const c = draped(u, v), fl = Math.sin(u * 6 + q * 22) * 30 * k; return [c[0] + k * (900 + u * 500) + (1 - u) * k * 200 + on * (900 + on * 700), c[1] - k * (260 + (1 - v) * 120) * Math.sin(Math.min(1, e * 1.3) * Math.PI * .9) + fl * v + k * k * 300 + on * 160]; }; }   // it keeps sailing off to the right until it is well out of any frame
  tarp.set(fn || (() => [0, 0]), !!fn);
}
/** the hammock on its stand: under the limb, dragged off to the right, back again */
const hamXAt = q => kf(q, [[B.ham0, HAM_X], [B.ham1, HAM_X + 520], [B.hamBack0, HAM_X + 520], [B.hamBack1, HAM_X]]);
function hammockAt(t, q, q8) {
  const x = hamXAt(q), moving = (q > B.ham0 && q < B.ham1) || (q > B.hamBack0 && q < B.hamBack1), sway = Math.sin(q * 5) * (moving ? 10 : 2);
  hamG.position.set(x, gy(HD), 0); hamG.scale.set(HAM_S, HAM_S, 1); hamG.rotation.z = moving ? Math.sin(q * 18) * .008 + (q < B.ham1 ? .02 : -.02) : 0;
  const A = [-250, -226], Bp = [250, -226];
  cloth.set((u, v) => { const X = lerp(A[0] + 40, Bp[0] - 40, u), s = Math.sin(u * Math.PI); return [X + sway * s, lerp(-152, -108, v) + s * 74]; });
  bars[0].at(A[0] + 40, -130, Math.PI / 2); bars[1].at(Bp[0] - 40, -130, Math.PI / 2); bars.forEach(b => b.k(.32, .9));
  hamRopes[0].set([A, [A[0] + 40, -152]]); hamRopes[1].set([A, [A[0] + 40, -108]]); hamRopes[2].set([Bp, [Bp[0] - 40, -152]]); hamRopes[3].set([Bp, [Bp[0] - 40, -108]]);
}

/* ---------- the street ---------- */
function streetAt(t, q, q8) {
  sClouds.forEach((c, i) => c.at([0, 120, -150][i] + q8 * 6 * (i - 1), 0));
  // the truck pulls up its last few feet and stops on its springs; drives off at the end
  const arrive = 1 - ss(B.cut - .3, B.cut + .6, q), go = Math.max(0, t - B.LEAVE), x = -130 * arrive * arrive + go * go * 800, roll = x / 25;
  truck.g.position.set(TX + x, TY, 0); truck.wheels.forEach(o => o.rotation.z = roll); truckSh.at(TX + x - 12, TY + 2);
  const spring = [B.cut + .6, 22.1].reduce((a, k) => { const e = q - k; return e > 0 && e < 1.4 ? a + Math.sin(e * 15) * Math.exp(-e * 3.6) * 5.5 : a; }, 0), run = t < B.cut + .65 || t > B.LEAVE - .15;
  truck.body.position.y = spring + (run ? -.8 + Math.sin(t * 44) * .8 : t > 27 ? -.25 + Math.sin(t * 44) * .25 : 0); truck.body.rotation.z = go ? -.012 * ss(0, .3, go) : spring * .0008;
  HEAP.forEach(p => { const [x0, y0, r, k] = p.at; LIMB.set(p, x0, y0, r, k); });
  // the loader on the box: settles the last section, then waves to both porches, and sits down as the truck leaves
  const st = Math.sin(q * 8 * Math.PI), wave = q > 23.4 && q < 27.6, push = lin(21.6, 22.1, q); loader.g.visible = q < 28.2;
  setP(loader, TX + x - 118, TY - 149 + truck.body.position.y * .5 + 78 * ss(27.8, 28.15, q), 1, wave ? { t: -.04, h: .05, la: -2.45, lf: -.1 + st * .3, ra: -.5, rf: -1.3 } : q < 22.2 ? { t: .1 + .2 * push, h: .08, la: lerp(-2.2, -1.1, push), lf: -.3, ra: lerp(-2.4, -1.2, push), rf: -.25 } : { t: .02, h: .1, la: -.9 - st * .12, lf: -1.5, ra: -.9 + st * .12, rf: -1.5 });
  // both families wave from their porches; he raises his glass
  const wv = ph => Math.sin(q * 9 + ph) * .3;
  for (const [p, ph, k0] of [[dad, 0, 20.9], [mom, 1.3, 21.25]]) { const up = ss(k0, k0 + .3, q); p.arm.rotation.z = -lerp(0, 2.7, up) - wv(ph) * up; }
  girl.rotation.z = Math.sin(q * 6) * .03; girl.position.y = porchY + 2 - Math.abs(Math.sin(q * 7)) * 6 * ss(21.0, 21.3, q);
  const st2 = Math.sin(q * 8 * Math.PI), raise = ss(21.1, 21.4, q), h = setP(nb2, 1172, porchY, -1, { ...STAND, la: -1.2 - raise * .9, lf: -.7, ra: q > 21.5 ? -2.7 : -.2, rf: q > 21.5 ? -.2 + st2 * .35 : -.4, h: .05 }, true);
  glass2.at(h.l[0] + 6, h.l[1] - 10);
}

R.info.autoReset = false; window.stats = () => ({ calls: R.info.render.calls, triangles: R.info.render.triangles, textures: R.info.memory.textures });
window.renderAt = (t, w) => { t = clamp(+t, 0, 30); const s = story(t); camera(s); world(s); op.at(Q.get('graphics') === '0' ? 99 : s); G.at(t, s); R.info.reset(); R.clear(); R.render(scene, cam); if (Q.get('graphics') !== '0') R.render(over, ocam); const f = Math.max(1 - lin(0, .2, t), lin(28.8, 29.8, t)); if (f > 0) { dark.children[0].material.uniforms.op.value = f; R.render(dark, ocam); } };
window.duration = 30; const size = () => { const w = innerWidth, h = innerHeight, k = Math.min(w / 16, h / 9); R.setPixelRatio(+(Q.get('dpr') || window.devicePixelRatio || 1)); R.setSize(Math.round(k * 16), Math.round(k * 9)); };
size(); window.warm = () => warmers(R); window.filmReady = loaded().then(() => { window.renderAt(+(Q.get('t') || 0)); });
await window.filmReady; addEventListener('resize', () => { size(); window.renderAt(window.now || 0); });
if (Q.get('play') !== null) { const a = performance.now(); (function f() { window.now = ((performance.now() - a) / 1000) % 30; window.renderAt(window.now); requestAnimationFrame(f); })(); }
