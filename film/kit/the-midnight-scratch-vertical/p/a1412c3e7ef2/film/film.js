// THE MIDNIGHT SCRATCH - Pocket Watch tree service series, film 2. renderAt(seconds) draws exactly that moment; nothing depends on playing in order.
// Six winters after The Storm. The nursery is their daughter's room now. The old maple grew back where its limb broke, and on windy nights its bare
// new branches scratch at her window. Next morning a crew trims them back from the house while she and the dog watch from the window.
// That night a snowstorm blows through; nothing touches the glass, and she sleeps right through it. In the morning the truck is out front.
// One continuous camera: out through the glass, a whip round to the side of the house, in through her window again, out to the truck.
import { T, clamp, lerp, ss, lin, pop, tw, rnd, path, hex, index, setIndex, loaded, zones, Piece, group, layer, quad, mat, cut, letters, measure, tex, getJ, picture, font, warmers } from './engine.js';
import S from './settings.js';
import { graphics } from './gfx.js';
import { PaperTree } from './tree.js';
import { opening } from './opening.js';
const Q = new URLSearchParams(location.search), W = 1600, H = 900, deg = Math.PI / 180;
const [C, idx, TREE, CUTT, MAPLE] = await Promise.all([getJ(S.client), getJ('tex/index.json'), getJ(S.tree), getJ(S.cuttings), getJ(S.maple)]); setIndex(idx);
await Promise.all([font('Lilita', 'lilita-one-latin-400-normal.woff2'), font('NunitoB', 'nunito-latin-900-normal.woff2'), font('Scrawl', 'rock-salt-latin-400-normal.woff2')]);
// the logo's own shape, read from the picture, so any client's logo keeps its proportions
const LOGO = C.logo ? await picture(S.logoFolder + C.logo).then(im => im.naturalWidth / im.naturalHeight, () => 398 / 327) : 398 / 327;
const R = new T.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, preserveDrawingBuffer: true }); R.outputColorSpace = T.LinearSRGBColorSpace; R.autoClear = false; R.sortObjects = true;
const scene = new T.Scene(), over = new T.Scene(), cam = new T.PerspectiveCamera(43, 16 / 9, .05, 2000), ocam = new T.OrthographicCamera(0, W, 0, H, -10, 10);
window.__film = { cam, R };   // the tall film moves this film's camera through here
zones.stage = { value: new T.Vector3(1, 1, 1) };

/* ---------- time: the story keeps its own clock. The payoff, the end card and the last look stretch to fit the client's pitch ---------- */
const endAt = C.graphics.find(g => g.kind === 'end card').from, lastWord = Math.max(...C.lines.map(l => l.to));
const A0 = Math.min(15.0, endAt - 4.4);
const P0 = clamp(C.lines[0].to, 3.12, 5);   // the big gust waits until she has finished the opening line
const MAP = [[0, 0], [P0, 3.12], [9, 9], [A0, A0], [endAt - .5, 19.1], [endAt + .3, 19.9], [clamp(lastWord, endAt + 4, 27.6), 27.4], [30, 30]];
const story = t => { for (let i = 1; i < MAP.length; i++) if (t <= MAP[i][0]) return lerp(MAP[i - 1][1], MAP[i][1], lin(MAP[i - 1][0], MAP[i][0], t)); return 30; };
// story beats (story seconds)
const B = { gust: 3.15, duck: 3.32, torch: 3.72, hide: 3.45, peek1: 4.05, peek2: 5.95, dad: 4.75, look: 5.7, back: 6.25, dawn0: 6.6, dawn1: 8.0, swap: 8.8,
  crew: 9.0, cuts: [10.3, 11.1, 11.9, 12.95, 13.75], wave: 14.25, dusk0: 15.0, dusk1: 15.85, inside: 16.0, out: 19.25 };
const onStage = t => t >= B.swap && t < B.inside;
const inRoom = t => !onStage(t) && -cam.position.z < 11.6 && (t < B.swap || t >= B.inside) && t < 20;   // the room shows while the camera is on this side of her glass

/* ---------- helpers ---------- */
const E = 430, V = S.view, add = (d, name, o = {}, z) => { const g = layer(scene, d, z); return Object.assign(new Piece(g, name, o), { g }); };
function blob(col = 'rgba(4,22,28,1)') { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, col); g.addColorStop(.5, col.replace(/,1\)$/, ',.55)')); g.addColorStop(1, col.replace(/,1\)$/, ',0)')); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new T.CanvasTexture(c); t.premultiplyAlpha = true; return t; }
function white() { const c = document.createElement('canvas'); c.width = c.height = 4; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 4, 4); const t = new T.CanvasTexture(c); t.premultiplyAlpha = true; return t; }
const bb = blob(), base = { transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor };
const RW = [], ROOM = [], v3 = (...a) => new T.Vector3(...a);
const arr = a => a.isVector3 ? a.toArray() : a, mix3 = (a, b, u) => { a = arr(a); b = arr(b); return v3(...a.map((x, i) => lerp(x, b[i], u))); };
const setOrd = (ps, o) => ps.forEach((p, i) => { p.mesh.renderOrder = o + i * .001; if (p.shadow) p.shadow.renderOrder = o - .01; });
// a falling-snow sheet: soft paper dots that drift down and across
const snowTex = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 512; const x = c.getContext('2d');
  for (let i = 0; i < 260; i++) { const px = rnd(i * 1.3) * 512, py = rnd(i * 2.7) * 512, r = 1.4 + rnd(i * 4.1) * 3.4; for (const [ox, oy] of [[0, 0], [512, 0], [0, 512], [-512, 0], [0, -512]]) { x.fillStyle = `rgba(255,255,255,${.5 + rnd(i * 9.1) * .45})`; x.beginPath(); x.ellipse(px + ox, py + oy, r, r * .85, 0, 0, 7); x.fill(); } }
  const t = new T.CanvasTexture(c); t.premultiplyAlpha = false; t.wrapS = t.wrapT = T.RepeatWrapping; return t; })();
function snowSheet(g, sp, sc, a, zone) { const m = mat(snowTex, zone), q = quad.clone(), me = new T.Mesh(q, m); me.position.set(-500, -400, 0); me.scale.set(2600, 1700, 1); me.renderOrder = g.ord; g.add(me); Object.assign(me, { sp, sc, a }); return me; }
function snowing(sheets, t, amt, wind) { for (const r of sheets) { r.visible = amt > .01; r.material.uniforms.op.value = amt * r.a; const oy = (t * r.sp) % 1, ox = (t * r.sp * wind) % 1; r.geometry.attributes.uv.array.set([ox, r.sc + oy, r.sc * 1.5 + ox, r.sc + oy, r.sc * 1.5 + ox, oy, ox, oy]); r.geometry.attributes.uv.needsUpdate = true; } }

/* ---------- the trees: one grown skeleton for the maple, drawn by a main copy and one copy per limb that reaches the house ---------- */
// A limb copy draws only that limb and hides everything right of a screen line, so the pole saw can take it back a section at a time.
// The sawn end: pale wood with growth rings and a dark rim of bark, a slim oval set square across the limb.
const endTex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const x = c.getContext('2d'), o = (r, f) => { x.fillStyle = f; x.beginPath(); x.ellipse(32, 64, 30 * r, 62 * r, 0, 0, 7); x.fill(); };
  o(1, '#4a2f1e'); o(.88, '#e6c08a'); o(.68, '#d0a067'); o(.62, '#e9c794'); o(.42, '#d0a067'); o(.35, '#edcf9f'); o(.12, '#b98650'); return new T.CanvasTexture(c); })(), endGeo = new T.PlaneGeometry(1, 1);
function mapleSet(par, ord, light) {
  const main = new PaperTree(par, MAPLE, { T, base, light, ord, step: 1e-3 }); main.pose({ age: 1, season: SEASON, snow: 0 });
  const copies = S.houseLimbs.map((id, k) => { const g = group(par.parent, { x: par.position.x, y: par.position.y }); g.scale.copy(par.scale); const clip = { value: OFF }, tr = new PaperTree(g, MAPLE, { T, base, light, ord: ord + .3 + k * .1, step: 1e-3, clip }); tr.pose({ age: 1, season: SEASON, snow: 0 });
    tr.trunkMesh.m.visible = tr.discs.m.visible = false; const L = tr.low[id]; for (const m of tr.limbs) m.g.visible = m === L; main.low[id].g.visible = false;
    const end = new T.Mesh(endGeo, mat(endTex, light === zones.stage ? 'stage' : 'out')); end.renderOrder = ord + .3 + k * .1 + .09; end.visible = false; L.g.add(end); return { id, g, tr, L, clip, end, left: 1 }; });
  return { main, copies, par };
}
const SEASON = S.season ?? ['a', 'b', .55], bare = tr => tr;   // late autumn: the tree maker's own leaves, half of them already down
const pv = new T.Vector3(), OFF = new T.Vector3(0, 0, 1e6);
/** the point a share u along a limb, in world space */
function limbPoint(L, u) { const b = L.b, f = clamp(u) * (b.n - 1), j = Math.min(b.n - 2, Math.floor(f)), k = f - j; L.g.updateWorldMatrix(true, false); return new T.Vector3(lerp(b.x[j], b.x[j + 1], k) * b.gx, lerp(b.y[j], b.y[j + 1], k) * b.g, 0).applyMatrix4(L.g.matrixWorld); }
/** that point carried along the camera's ray onto a layer of cards, in the layer's own picture units */
function onLayer(w, Lg) { const z = -Lg.d, k = (z - cam.position.z) / (w.z - cam.position.z), p = v3(lerp(cam.position.x, w.x, k), lerp(cam.position.y, w.y, k), z); Lg.updateWorldMatrix(true, false); return Lg.worldToLocal(p); }
function onScreen(w) { pv.copy(w).project(cam); const bw = R.getDrawingBufferSize(new T.Vector2()); return [(pv.x + 1) / 2 * bw.x, (pv.y + 1) / 2 * bw.y]; }
/** keep the part of a limb up to share u: cut square across the limb at that point, and show the pale sawn end */
function trimTo(cp, u) { cp.left = u; cp.end.visible = u < .999; if (u >= .999) { cp.clip.value = OFF; return; }
  const a = onScreen(limbPoint(cp.L, u - .03)), p = onScreen(limbPoint(cp.L, u)), l = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1, nx = (p[0] - a[0]) / l, ny = (p[1] - a[1]) / l; cp.clip.value = new T.Vector3(nx, ny, nx * p[0] + ny * p[1]);
  const b = cp.L.b, at = v => { const f = clamp(v) * (b.n - 1), j = Math.min(b.n - 2, Math.floor(f)), k = f - j; return [lerp(b.x[j], b.x[j + 1], k) * b.gx, lerp(b.y[j], b.y[j + 1], k) * b.g, lerp(b.r[j], b.r[j + 1], k)]; }, q = at(u), q0 = at(u - .03), r = q[2] * (b.w ?? 1);
  cp.end.position.set(q[0], q[1], 0); cp.end.rotation.z = Math.atan2(q[1] - q0[1], q[0] - q0[0]); cp.end.scale.set(r * .9, r * 2.05, 1); }
function poseSet(M, sway, snow) {
  const P = { age: 1, season: SEASON, snow: +snow.toFixed(2) }; bare(M.main.pose(P)); M.par.rotation.z = sway.root; for (const m of M.main.limbs) { m.g.rotation.z = sway.limb(m.b.i); m.g.position.set(m.b.X, m.b.Y, 0); }
  for (const c of M.copies) { bare(c.tr.pose(P)); c.g.rotation.z = M.par.rotation.z; c.g.position.copy(M.par.position); for (const m of c.tr.limbs) { m.g.rotation.z = sway.limb(m.b.i); m.g.position.set(m.b.X, m.b.Y, 0); } }
}

/* ======================= THE REGULAR WORLD: the yard and the view from her window ======================= */
const out = {};
// the view out of the window can be another kind of country (settings region): its own picture for a layer where it has one, else the film's
const SN = S.region.snow, RI = S.region.dir ? await getJ(S.region.dir + 'index.json') : {};
const own = (slot, name, o) => RI[slot] ? [slot, { ...o, rect: RI[slot], map: tex(S.region.dir + slot + '.webp') }] : [name, o];
const vw = (d, slot, name, o = {}) => add(d, ...own(slot, name, o));
out.sky = vw(900, 'sky', V.sky, { ext: E }); const moon = (() => { const g = layer(scene, 860), m = cut(z => { z.fillStyle = '#f4f1e2'; z.beginPath(); z.arc(60, 60, 54, 0, 7); z.fill(); z.globalCompositeOperation = 'destination-out'; z.beginPath(); z.arc(88, 44, 50, 0, 7); z.fill(); }, 120, 120, 3, { edge: 2 }); return Object.assign(new Piece(g, 'moon', { rect: [-60, -60, 120, 120], map: m.map, sh: [3, 4, 8, .25] }), { g }); })(); const sun = add(858, 'sun', {});
out.far = vw(260, 'far', V.far, { ext: E, sh: [5, 8, 14, .28] });
const clouds = [['cloud1', 420, 1], ['cloud2', 420, -.6], ['cloud3', 420, .7]].map(([n, d, v]) => Object.assign(add(d, n, { sh: [7, 10, 12, .3] }), { v }));
out.mid = vw(170, 'mid', V.mid, { ext: E, sh: [7, 9, 16, .36] });
const birds = [[1010, 122, 1], [1090, 92, .8]].map(([x, y, s], i) => { const g = group(layer(scene, 150), { x, y, s }); RW.push(g.parent); return { g, x, y, w1: new Piece(g, 'birdw1', {}), b: new Piece(g, 'birdb', {}), w2: new Piece(g, 'birdw2', {}) }; });
out.t2 = vw(120, 'trees2', V.trees2, { ext: E, sh: [4, 5, 10, .3] }); out.t1 = vw(104, 'trees1', V.trees1, { ext: E, sh: [5, 7, 11, .36] }); out.lake = vw(90, 'water', V.water, { ext: E });
const roadFar = add(65.7, 'road_far', {}); out.rf = roadFar; out.hb = vw(66, 'hills_back', 'hills_back', { ext: 1000, sh: [3, -5, 12, .3] }); roadFar.mesh.renderOrder = out.hb.mesh.renderOrder + .5;
/* wide enough to run on under the parked truck */ out.hf = vw(50, 'hills_front', 'hills_front', { ext: 1000, sh: [3, -6, 12, .32] }); out.road = add(40, 'road', { ext: 1000, sh: [2, -7, 14, .34] });
// night clouds: the same paper clouds, bigger and dyed with the night
const storm = [['cloud1', 380, 1.0, 420, 70, 2.4, -1], ['cloud2', 360, .8, 1180, 40, 2.6, 1], ['cloud3', 340, 1.1, 820, 120, 2.2, -1], ['cloud1', 320, .9, 160, 150, 2.0, -1], ['cloud2', 300, 1.2, 1450, 160, 2.1, 1], ['cloud3', 290, .7, 640, 30, 2.8, 1]]
  .map(([n, d, v, x, y, s, side], i) => { const g = layer(scene, d); const r = index[n], cx = r[0] + r[2] / 2, cy = r[1] + r[3] / 2; const p = new Piece(g, n, { rect: [r[0] - cx, r[1] - cy, r[2], r[3]], x, y, s, sh: [9, 12, 16, .32] }); RW.push(g); return Object.assign(p, { g, v, x0: x, y0: y, side, i }); });

/* truck: 1 unit = half a picture pixel at distance 40, its wheels at y=440. It parks off to the right, out of the window's sight */
const TX = S.truckX ?? 1640, TY = 625; let truck;
const nameParts = (() => { const g = C.graphics.find(g => g.kind === 'name plate'); return [g.text, g.small]; })();
function makeTruck(par) {
  const g = group(par, { s: .5 }), b = group(g, { x: -443, y: -440 }), K = S.truck, r = { g, b };
  new Piece(b, 't_under', { sh: [4, 6, 12, .3] }); r.wheels = [190, 706].map(x => new Piece(b, 't_wheel', { x, y: 392 })); r.body = group(b);
  const q = r.body; new Piece(q, 't_boxtrim', {}); new Piece(q, 't_box', { tint: K.body, sh: [5, 7, 10, .4] }); new Piece(q, 't_boxtrim', { rect: index.t_boxtrim }).visible = false;
  { const m = cut(z => { z.fillStyle = '#8f979c'; z.fillRect(2, 0, 12, 150); z.fillStyle = '#c9cfd4'; z.fillRect(4, 0, 4, 150); z.fillStyle = '#5a6266'; z.fillRect(0, 0, 16, 8); }, 16, 150, 3, { edge: 1 }); r.stack = new Piece(q, 'stack', { rect: [0, 0, 16, 150], map: m.map, x: 528, y: 22, sh: [2, 3, 4, .35] }); }
  new Piece(q, 't_cab', { tint: K.cab, sh: [6, 6, 10, .35] }); new Piece(q, 't_cabtrim', {});
  r.name = signLine(q, nameParts[0], 'Lilita', K.letters, 52, 206, 452, 74); r.small = signLine(q, nameParts[1], 'NunitoB', K.letters, 52, 238, 452, 28);
  r.phone = signLine(q, C.phone, 'Lilita', K.phone, 46, 312, 464, 84, true); r.web = signLine(q, C.website, 'NunitoB', K.letters, 52, 344, 452, 34);
  new Piece(q, 't_door', { tint: K.door, sh: [3, 4, 6, .35] });
  { const lw = Math.min(114, 94 * LOGO), lh = lw / LOGO;   /* about two thirds of the door, never stretched */ if (C.logo) r.logo = new Piece(q, 'logo', { rect: [0, 0, lw, lh], map: tex(S.logoFolder + C.logo), x: 576, y: 205, sh: [1.6, 2.2, 2.2, .45], res: 3 }); }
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
const tG = layer(scene, 40); RW.push(tG);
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
const loader = person(tG, 2, 'b', .25); truck = makeTruck(tG);
// exhaust in the cold morning air
const puffs = Array.from({ length: 6 }, (_, i) => Object.assign(new Piece(tG, 'dot', { rect: [-30, -30, 60, 60], map: blob('rgba(236,240,246,1)') }), { i }));

out.knoll = add(33, 'knoll', { ext: E, sh: [2, -6, 12, .3] });
// the lawn runs on under the camera when it looks down from outside the window
out.lawn = (() => { const m = cut(z => { z.fillStyle = '#5f9a4c'; z.fillRect(0, 0, 400, 200); z.fillStyle = 'rgba(40,90,40,.25)'; for (let i = 0; i < 90; i++) z.fillRect(rnd(i) * 400, rnd(i * 3) * 200, 3, 9); }, 400, 200, 1, { edge: 0 }); const g = layer(scene, 31.5); return Object.assign(new Piece(g, 'lawn', { rect: [-900, 640, 3400, 1200], map: m.map }), { g }); })();
const MX = 385, MY = 632, MD = 27, MS = S.mapleSize ?? .5;
const rwML = layer(scene, MD); RW.push(rwML); const rwMO = group(rwML, { x: MX, y: MY, s: MS }), rwM = mapleSet(rwMO, rwML.ord, zones.out);
const SAP = layer(scene, 30); RW.push(SAP); const saplingO = group(SAP, { x: 1040, y: 602, s: S.treeSize }), sapling = new PaperTree(saplingO, TREE, { T, base, light: zones.out, ord: 10000 - 300, step: 1e-3 });
const rwSnow = [snowSheet(layer(scene, 14), .30, 2.4, .5, 'out'), snowSheet(layer(scene, 21), .22, 3.2, .42, 'out'), snowSheet(layer(scene, 29), .16, 4.2, .36, 'out')]; rwSnow.forEach(s => RW.push(s.parent));
for (const p of [out.sky, moon, sun, out.far, out.mid, out.t2, out.t1, out.lake, roadFar, out.hb, out.hf, out.road, out.knoll, out.lawn, ...clouds]) RW.push(p.g || p.parent);

/* ======================= THE ROOM: her bedroom, the old nursery ======================= */
const FY = -4.33, gR = layer(scene, 11.64, 'room'), wall = new Piece(gR, 'wall', { ext: 500 }), glass = add(11.8, 'glass', {}, 'room'), frame = new Piece(gR, 'frame', { sh: [8, 10, 12, .45] }), snowSill = add(11.9, 'snow_sill', {}, 'out');
glass.mesh.renderOrder = gR.ord - .2; snowSill.mesh.renderOrder = gR.ord - .1; const winDepth = [];
{ // the window's depth: real side faces of thick card
  const [x0, y0, x1, y1] = [207, 93, 1393, 648], s = .01164, z0 = -11.64, z1 = -12.0, X = x => (x - 800) * s, Y = y => -(y - 400) * s;
  for (const [a, b, sh] of [[[x0, y0], [x0, y1], .82], [[x1, y0], [x1, y1], 1.0], [[x0, y0], [x1, y0], .62], [[x0, y1], [x1, y1], 1.06]]) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([X(a[0]), Y(a[1]), z0, X(b[0]), Y(b[1]), z0, X(b[0]), Y(b[1]), z1, X(a[0]), Y(a[1]), z1], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([.3, .02, .6, .02, .6, .03, .3, .03], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); const m = mat(white(), 'room'); m.uniforms.tint.value.copy(hex('#efe6d2')).multiplyScalar(sh); const q = new T.Mesh(g, m); q.renderOrder = gR.ord - .05; scene.add(q); winDepth.push(q); } }
function floor(name, ord) { const [x0, y0, w, h] = index[name], nx = 14, ny = 22, p = [], u = [], ix = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const y = y0 + 33 + (h - 33) * j / ny, x = lerp(-420, 2020, i / nx), d = -FY / ((y - 400) * .001); p.push((x - 800) * d * .001, FY, -d); u.push((x - x0) / w, 1 - (y - y0) / h); if (i < nx && j < ny) { const k = j * (nx + 1) + i; ix.push(k, k + 1, k + nx + 2, k, k + nx + 2, k + nx + 1); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(ix); const m = new T.Mesh(g, mat(tex(`tex/${name}.webp`), 'room')); m.renderOrder = ord; scene.add(m); return m; }
const fLit = floor('floor', 9891);
// pencil height marks on the wall by the window: two, three, four, five, six
const marks = (() => { const g = layer(scene, 11.62, 'room'), m = cut(z => { z.strokeStyle = '#3d5b5c'; z.fillStyle = '#3d5b5c'; z.lineWidth = 2.4; z.font = '20px NunitoB'; [[2, 150], [3, 118], [4, 90], [5, 64], [6, 40]].forEach(([n, y]) => { z.beginPath(); z.moveTo(6, y); z.lineTo(46, y - 1); z.stroke(); z.fillText(n, 52, y + 7); }); }, 80, 170, 2, { edge: 0, grain: 0 }); return new Piece(g, 'marks6', { rect: [0, 0, 80, 170], map: m.map, x: 1452, y: 560 }); })();
// the little bed, where the crib stood
const bedB = new Piece(layer(scene, 10.5, 'room'), 'bed_back', {}), bedF = new Piece(layer(scene, 10.38, 'room'), 'bed_front', { sh: [6, 8, 10, .35] });
const bedSh = new Piece(layer(scene, 10.55, 'room'), 'dot', { rect: [-230, -16, 460, 32], map: bb, x: 1090, y: 866 }); bedSh.op(.55);
const HL = layer(scene, 10.46, 'room'), girl = group(HL, { x: 1192, y: 684, s: .78 }), gFace = new Piece(girl, 'gface', {}), gEyes = new Piece(girl, 'geyes', { y: 2 }), gShut = new Piece(girl, 'gshut', { y: 2 }), gSmile = new Piece(girl, 'gsmile', { y: 31 });
const quilt = new Piece(layer(scene, 10.43, 'room'), 'quilt', { sh: [3, 4, 8, .35] });
const quiltUp = (() => { const r = index.quilt_up, cx = 1170, cy = 724; return new Piece(layer(scene, 10.428, 'room'), 'quilt_up', { rect: [r[0] - cx, r[1] - cy, r[2], r[3]], x: cx, y: cy, sh: [3, 4, 8, .35] }); })();
// the flashlight under the quilt: its glow through the patchwork, and the beam she points at the window
const torchGlow = new Piece(layer(scene, 10.42, 'room'), 'dot', { rect: [-160, -70, 320, 140], map: blob('rgba(255,214,140,1)'), x: 1150, y: 730 });
const beam = (() => { const g = layer(scene, 10.4, 'room'), m = cut(z => { const gr = z.createLinearGradient(0, 0, 700, 0); gr.addColorStop(0, 'rgba(255,236,180,.85)'); gr.addColorStop(1, 'rgba(255,236,180,0)'); z.fillStyle = gr; z.beginPath(); z.moveTo(0, 90); z.lineTo(700, 0); z.lineTo(700, 180); z.closePath(); z.fill(); }, 700, 180, 1, { edge: 0, grain: 0 }); return new Piece(g, 'beam', { rect: [0, -90, 700, 180], map: m.map, x: 1150, y: 690, rot: Math.PI + .5 }); })();
const torch = (() => { const g = layer(scene, 10.42, 'room'), m = cut(z => { z.fillStyle = '#d9563a'; z.fillRect(4, 8, 52, 16); z.fillStyle = '#f0b63c'; z.fillRect(52, 4, 14, 24); z.fillStyle = '#fff4c8'; z.fillRect(64, 8, 4, 16); }, 72, 32, 3, { edge: 1.2 }); return new Piece(g, 'torch', { rect: [-36, -16, 72, 32], map: m.map, x: 1090, y: 688, s: .9, rot: -.1, sh: [2, 3, 4, .35] }); })();
// the dog: on the rug facing the glass (seen from behind), under the bed with its tail out, and asleep curled up
const DGL = layer(scene, 10.2, 'room'), dog = group(DGL, { x: 640, y: 868, s: .72 }), dTail = new Piece(dog, 'dogtail', { x: 46, y: -20, rot: -.6 }), dBody = new Piece(dog, 'dogbody', { sh: [4, 6, 8, .35] }), dHead = new Piece(dog, 'doghead', { y: -196 });
const dogSh = new Piece(DGL, 'dot', { rect: [-90, -12, 180, 24], map: bb, x: 640, y: 866 }), dogParts = [dTail, dBody, dHead], dogOrd = dogParts.map(p => p.mesh.renderOrder);
const curl = new Piece(layer(scene, 10.25, 'room'), 'dogcurl', { x: 560, y: 878, s: .78, sh: [3, 5, 8, .4] });
// Dad, from behind: The Storm's own card of him
const PG = layer(scene, 10, 'room'), dad = (() => { const A = { root: group(PG) }; const P = (g, n, px, py) => { const r = index[`y_${n}`]; return new Piece(g, `y_${n}`, { rect: [r[0] - px, r[1] - py, r[2], r[3]], x: px, y: py }); };
  A.m = group(A.root, { x: 505, y: 875 }); const M = group(A.m, { x: -505, y: -875 }); A.sh = new Piece(A.root, 'dot', { rect: [-105, -11, 210, 22], map: bb, x: 505, y: 872 }); A.body = P(M, 'man', 505, 600); A.arm = P(M, 'manarm', 594, 452); A.head = P(M, 'manhead', 510, 418); return A; })();
// the night light, for the second night
const nightL = (() => { const g = layer(scene, 11.6, 'room'), m = cut(z => { z.fillStyle = '#f3e3b8'; z.beginPath(); z.arc(30, 30, 26, Math.PI, 0); z.closePath(); z.fill(); z.fillStyle = '#e9b44a'; z.fillRect(8, 30, 44, 10); }, 60, 44, 3, { edge: 1.4 }); const p = new Piece(g, 'nlamp', { rect: [-30, -30, 60, 44], map: m.map, x: 1500, y: 750, sh: [2, 3, 4, .4] }); p.glow = new Piece(layer(scene, 11.55, 'room'), 'dot', { rect: [-170, -150, 340, 300], map: blob('rgba(255,200,120,1)'), x: 1500, y: 742 }); return p; })();
// moonlight through the window, with the shadow of the twigs crawling over the bed
const moonPatch = new Piece(layer(scene, 10.34, 'room'), 'dot', { rect: [-330, -120, 660, 240], map: blob('rgba(190,214,255,1)'), x: 1060, y: 720 });
// the twig spray at her glass: the very end of the regrown limb (a little grown branch of its own), and its moon shadow
const CLW = layer(scene, 12.25), clawO = group(CLW, { x: 430, y: -50, s: 2.5 }), clawL = { value: new T.Vector3(.3, .32, .42) }, claw = new PaperTree(clawO, CUTT, { T, base, light: clawL, ord: CLW.ord, step: 1e-3 }); bare(claw.pose({ age: 1, season: SEASON, snow: 0 }));
const SHL = layer(scene, 10.33, 'room'), shO = group(SHL, { x: 860, y: 520, s: 1.0 }), dark0 = { value: new T.Vector3(0, 0, 0) }, clawSh = new PaperTree(shO, CUTT, { T, base, light: dark0, ord: SHL.ord, step: 1e-3 }); clawSh.pose({ age: 1, season: ['b', 'b', 1], snow: 0 }); for (const m of clawSh.limbs) for (const F of [m.back, m.front]) F.m.visible = false;
// fine scratches the twigs leave on the glass
const scratches = (() => { const g = layer(scene, 11.85, 'room'), m = cut(z => { z.strokeStyle = 'rgba(235,245,255,.75)'; z.lineCap = 'round'; for (let i = 0; i < 14; i++) { z.lineWidth = .8 + rnd(i * 3) * 1.4; z.beginPath(); const x = 40 + rnd(i) * 320, y = 40 + rnd(i * 7) * 220; z.moveTo(x, y); z.bezierCurveTo(x + 30, y + 10, x + 60, y + 30, x + 90 + rnd(i * 5) * 60, y + 34 + rnd(i * 2) * 30); z.stroke(); } }, 520, 330, 1.5, { edge: 0, grain: 0 }); return new Piece(g, 'scr', { rect: [0, 0, 520, 330], map: m.map, x: 230, y: 110 }); })();
const openLine = opening({ scene, C, under: gR.ord - .2 });
const GUST = (() => { let a = 0, b = 30; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (story(m) < B.gust) a = m; else b = m; } return b; })();   // the moment of the big scrape, on the film's clock
ROOM.push(quiltUp.parent, gR, glass.g, snowSill.g, ...winDepth, fLit, marks.parent, bedB.parent, bedF.parent, bedSh.parent, HL, quilt.parent, torchGlow.parent, beam.parent, torch.parent, DGL, curl.parent, PG, nightL.parent, nightL.glow.parent, moonPatch.parent, CLW, SHL, scratches.parent);

/* ======================= THE SIDE OF THE HOUSE: where the work is done ======================= */
// a stage of its own, off to the side. Its cards are laid out for a camera at the stage's own origin, like every other layer.
const SX = -20, stage = new T.Object3D(); stage.position.x = SX; scene.add(stage);
const layerS = (d, z = 'stage') => { const g = layer(scene, d, z); scene.remove(g); stage.add(g); return g; }, addS = (d, n, o = {}) => { const g = layerS(d); return Object.assign(new Piece(g, n, o), { g }); };
const gy = d => 400 + 4600 / d;    // where the ground is, in a layer's picture units (the stage camera stands 4.6 above the lawn)
const st = {};
const vwS = (d, slot, name, o = {}) => addS(d, ...own(slot, name, o));
st.sky = vwS(300, 'sky', V.sky, { ext: E }); st.t2 = vwS(120, 'trees2', V.trees2, { ext: E, sh: [4, 5, 10, .3] }); st.t1 = vwS(100, 'trees1', V.trees1, { ext: E, sh: [5, 7, 11, .36], y: 30 });
st.clouds = [['cloud2', 280, 240, 70, 1.6], ['cloud1', 270, 620, 40, 1.4], ['cloud3', 260, 1350, 30, 1.3]].map(([n, d, x, y, s]) => { const r = index[n], cx = r[0] + r[2] / 2, cy = r[1] + r[3] / 2; return Object.assign(addS(d, n, { rect: [r[0] - cx, r[1] - cy, r[2], r[3]], x, y, s, sh: [7, 10, 12, .3] }), { x0: x }); });
st.ground = (() => { const m = cut(z => { z.fillStyle = '#5e9a4d'; z.fillRect(0, 0, 512, 512); for (let i = 0; i < 520; i++) { z.fillStyle = `rgba(${rnd(i) > .5 ? '40,92,44' : '138,186,96'},${.22 + rnd(i * 2) * .3})`; z.fillRect(rnd(i * 3) * 512, rnd(i * 5) * 512, 2.5, 7 + rnd(i * 7) * 7); } }, 512, 512, 1, { edge: 0 }); m.map.wrapS = m.map.wrapT = T.RepeatWrapping;
  const g = new T.PlaneGeometry(160, 84, 1, 1), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 30, uv.getY(i) * 15); const me = new T.Mesh(g, mat(m.map, 'stage')); me.rotation.x = -Math.PI / 2; me.position.set(0, -4.6, -46); me.renderOrder = 10000 - 99 * 10; stage.add(me); return me; })();
st.hedge = addS(60, 'shrub', { x: 150, y: gy(60) + 4, s: 1.6, sh: [3, 4, 8, .3] }); st.hedge2 = addS(58, 'shrub', { x: 520, y: gy(58) + 4, s: 1.3, sh: [3, 4, 8, .3] });
const SM = S.stage, stML = layerS(SM.mapleDepth), stMO = group(stML, { x: SM.mapleX, y: gy(SM.mapleDepth), s: SM.mapleSize }), stM = mapleSet(stMO, stML.ord, zones.stage);
const trunkSh = new Piece(layerS(SM.mapleDepth + .1), 'dot', { rect: [-120, -14, 240, 28], map: bb, x: SM.mapleX + 20, y: gy(SM.mapleDepth) }); trunkSh.op(.5);
st.inside = addS(34.6, 'ext_inside'); st.wall = addS(34, 'ext_wall', { sh: [3, 4, 10, .3] }); st.trim = addS(33.95, 'ext_trim', { sh: [4, 6, 8, .4] }); st.eave = addS(33.9, 'ext_eave', { sh: [5, 8, 12, .4] }); st.found = addS(33.92, 'ext_found');
st.shrubs = [[870, 33.4, .9], [1520, 33.3, 1.0]].map(([x, d, s]) => addS(d, 'shrub', { x, y: gy(d) + 6, s, sh: [3, 4, 8, .35] }));
st.glow = addS(34.55, 'dot', { rect: [-300, -130, 600, 260], map: blob('rgba(255,196,120,1)'), x: 1180, y: 360 });
// her and the dog at the glass, watching
const KL = layerS(34.45), kid = group(KL, { x: 1130, y: 406, s: .31 }); const kPJ = new Piece(kid, 'gpj', { y: 52 }), kFace = new Piece(kid, 'gface', {}), kEyes = new Piece(kid, 'geyes', { y: 2 }), kSmile = new Piece(kid, 'gsmile', { y: 31 });
const pup = group(KL, { x: 1262, y: 426, s: .3 }), pFace = new Piece(pup, 'dogface', {}), pPaws = new Piece(KL, 'dogpaws', { x: 1262, y: 446, s: .3 });
st.glass = (() => { const g = layerS(34.2), m = cut(z => { z.fillStyle = 'rgba(210,232,240,.16)'; z.fillRect(0, 0, 500, 200); z.fillStyle = 'rgba(255,255,255,.22)'; for (const [x, w] of [[70, 40], [130, 14], [330, 56], [400, 18]]) { z.beginPath(); z.moveTo(x, 0); z.lineTo(x + w, 0); z.lineTo(x + w - 120, 200); z.lineTo(x - 120, 200); z.closePath(); z.fill(); } }, 500, 200, 1, { edge: 0, grain: 0 }); return new Piece(g, 'eglass', { rect: [930, 252, 500, 200], map: m.map }); })();
// the crew
const CD = 30, CG = layerS(CD), GY = gy(CD), feet = [0, 1, 2].map(() => new Piece(CG, 'dot', { rect: [-34, -6, 68, 12], map: bb }));
const poler = person(CG, 0, 'a', .5), carry1 = person(CG, 1, 'b', .52), carry2 = person(CG, 2, 'a', .48);
const cones = [1440, 1580].map(x => new Piece(CG, 'cone', { x, y: GY + 4, s: .42, sh: [3, 3, 4, .3] }));
// the pole saw: a long fibreglass pole and a curved pruning saw on its tip
const pole = (() => { const m = cut(z => { z.fillStyle = '#e9b44a'; z.fillRect(0, 2, 400, 6); z.fillStyle = '#d9563a'; for (let x = 20; x < 400; x += 90) z.fillRect(x, 2, 12, 6); z.fillStyle = '#2a2a2a'; z.fillRect(0, 1, 50, 8); }, 400, 10, 2, { edge: .6 }); return new Piece(CG, 'pole', { rect: [0, -5, 400, 10], map: m.map, sh: [2, 3, 3, .3] }); })();
const sawHead = (() => { const m = cut(z => { z.fillStyle = '#c9cfd4'; z.beginPath(); z.moveTo(0, 12); z.quadraticCurveTo(40, 2, 86, 6); z.lineTo(88, 14); z.quadraticCurveTo(40, 12, 0, 22); z.closePath(); z.fill(); z.fillStyle = '#8b939a'; for (let x = 8; x < 84; x += 6) { z.beginPath(); z.moveTo(x, 18 - x * .05); z.lineTo(x + 3, 24 - x * .05); z.lineTo(x + 6, 18 - x * .05); z.fill(); } z.fillStyle = '#2a2a2a'; z.fillRect(-6, 10, 12, 14); }, 92, 28, 3, { edge: .8 }); return new Piece(CG, 'sawh', { rect: [-4, -16, 92, 28], map: m.map, sh: [2, 3, 3, .3] }); })();
// the sections that come off: little bare branches of their own, grown by the tree system
const SEC = new PaperTree(group(CG), CUTT, { T, base, light: zones.stage, ord: CG.ord + .3, step: 1e-3 }); bare(SEC.pose({ age: 1, season: SEASON, snow: 0, cut: { 0: 1, 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 } })); SEC.trunkMesh.m.visible = SEC.discs.m.visible = false;
const chips = Array.from({ length: 14 }, (_, i) => Object.assign(new Piece(CG, 'dot', { rect: [-3, -3, 6, 6], map: blob('rgba(222,196,150,1)') }), { i }));
const stSnow = [snowSheet(layerS(20), .30, 2.6, .55, 'stage'), snowSheet(layerS(28), .22, 3.4, .45, 'stage')];

/* ---------- camera: [time, x, y, forward, zoom, tilt] (story seconds). Two runs: up to the dark glass, and from her sleeping face on ---------- */
const ex = (TX - 1330) * .04;   // the end card follows the truck wherever it parks
const WINX = (1180 - 800) * .0345, WINY = -(352 - 400) * .0345;   // her window, from outside
const CAM1 = [[0, 2.2, -1.25, 3.6, 1.12, -4.4], [.8, 2.05, -1.2, 3.3, 1.12, -4.4], [2.6, 1.5, -1.0, 2.0, 1.12, -4.4], [3.12, 1.55, -1.05, 2.2, 1.12, -4.4],
  /* the scrape, and she hides: the camera leans in on the quilt */ [3.45, 3.15, -1.8, 4.6, 1.35, -11], [4.55, 3.2, -1.85, 4.9, 1.35, -11], [5.3, 1.3, -.85, 2.4, 1.12, -3.8], [6.3, .4, -.1, 2.5, 1.12, -3.0], [7.4, -.1, .45, 4.4, 1.12, -3.4],
  [8.2, -.6, 1.2, 9.6, 1.08, -3.2], [8.55, -2.6, .4, 13.2, 1.0, -1.5], [8.8, -12, .2, 13.6, 1, -1], [9.15, SX + 2.1, -.2, 3.2, 1, 0], [10.2, SX + 2.4, -.35, 4.2, 1, 0], [13.9, SX + 2.8, -.3, 5.8, 1, 0],
  [15.0, SX + 3.8, .8, 12, 1.04, 0], [15.95, SX + WINX, WINY, 30.6, 1.12, 0]];
const CAM2 = [[16.0, 3.85, -2.3, 6.9, 1.12, -6.2], [16.6, 3.75, -2.2, 6.6, 1.12, -6], [18.2, 2.1, -1.35, 3.8, 1.12, -4.9], [18.95, 1.9, -1.35, 3.5, 1.12, -4.9],
  /* straight out through the glass, never through the wall beside it */ [19.25, .1, .6, 7.6, 1.12, -1.6], [19.45, .9, .6, 12.4, 1.12, .8], [19.85, 13.6 + ex, -2.6, 22.4, 1.12, .25], [20.25, 19.4 + ex, -4.2, 26.6, 1.12, 0], [20.75, 21.05 + ex, -4.58, 27.6, 1.12, 0], [27, 21.05 + ex, -4.6, 27.85, 1.12, 0], [28.4, 21.05 + ex, -4.58, 28.0, 1.12, 0], [30, 21.0 + ex, -3.6, 30.4, 1.12, -.5]];
const jolt = t => { const e = t - B.gust; return e > 0 && e < .45 ? Math.sin(e * 60) * .02 * (1 - e / .45) : 0; };
function camera(t) { const K = t < B.inside ? CAM1 : CAM2, g = i => path(t, K, i); cam.position.set(g(1) + jolt(t), g(2), -g(3)); cam.fov = 2 * Math.atan(.45 / g(4)) / deg; cam.rotation.set(g(5) * deg, 0, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); }
const dark = new T.Scene(); { const m = new T.Mesh(quad, mat(white(), 'gfx')); m.material.uniforms.tint.value.set(0, 0, 0); m.scale.set(W, H, 1); dark.add(m); }

/* ---------- one moment ---------- */
const LEAVE = 28.4, G = graphics({ over, C, S, signLine, truck, Q, logoAspect: LOGO });
const NIGHT = { sky: ['#0c1a30', '#3d5888'], far: ['#122338', '#5b7aa6'], mid: ['#101f33', '#4a6a8e'], t2: ['#0b1a29', '#3a5672'], t1: ['#0a1827', '#36526e'], lake: ['#0b1c2c', '#4f78a0'], hb: ['#0d1f26', '#40665e'], hf: ['#0d1f26', '#436c60'], road: ['#132024', '#5c6e6c'], knoll: ['#0d1f18', '#416e56'], rf: ['#132024', '#5c6e6c'], lawn: ['#0d1f18', '#416e56'] };
const SNOWY = { hb: ['#7f97ab', '#f4f8fc'], hf: ['#7e96aa', '#f6f9fc'], road: ['#6f7e86', '#e8edf0'], knoll: ['#7a93a8', '#f8fbfd'], rf: ['#6f7e86', '#e8edf0'], lawn: ['#8aa2b6', '#f8fbfd'] };
const SNOWN = ['#16233a', '#7f98ba'], BROWN = ['#5f553f', '#c9bc93'],   // where the region has no snow, winter turns the ground brown
   mixHex = (a, b, u) => '#' + [1, 3, 5].map(i => Math.round(lerp(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), u)).toString(16).padStart(2, '0')).join('');
// how dark it is: the first night, a clear winter day, dusk and the snowstorm, a bright snowy morning
const nightAt = t => t < 12 ? 1 - ss(B.dawn0, B.dawn1, t) : ss(B.dusk0, B.dusk1, t) * (1 - ss(19.0, 19.45, t));
const snowAt = t => ss(15.1, 16.2, t) * (1 - ss(19.0, 19.4, t)), groundSnow = t => ss(15.4, 16.6, t);
function world(t) {
  const q = tw(t, 12), q8 = tw(t, 8), night = nightAt(t), room = inRoom(t), stg = onStage(t), snow = groundSnow(t), falling = snowAt(t);
  const second = t >= B.dusk0, windy = t < B.dawn0 ? 1 : second ? .8 * falling : 0;
  for (const o of RW) o.visible = !stg; stage.visible = stg; for (const o of ROOM) o.visible = room; out.lawn.visible = !room && !stg; out.knoll.position.y = out.lawn.position.y = 420 * ss(19.68, 19.82, t);   /* her yard sinks out of the way once it has left the frame, so its end never shows beside the truck */
  // light
  let L = mix3([1.0, .99, .97], [.44, .48, .68], night); if (t > 19) L = mix3(L, [1.08, 1.04, 1.0], ss(19.0, 19.5, t)); zones.out.value.copy(L); zones.stage.value.copy(L);
  const RM = mix3([.82, .84, .9], [.47, .52, .72], night); zones.room.value.copy(second ? RM.add(v3(.12, .06, -.02).multiplyScalar(night)) : RM);
  if (!stg) {
    for (const k in NIGHT) { const p = out[k]; if (!p) continue; const sn = SNOWY[k] && snow > .01; if (sn) SN ? p.rec(Math.max(.85 * snow, night), mixHex(SNOWY[k][0], SNOWN[0], night), mixHex(SNOWY[k][1], SNOWN[1], night)) : p.rec(Math.max(.55 * snow, night), mixHex(BROWN[0], NIGHT[k][0], night), mixHex(BROWN[1], NIGHT[k][1], night)); else if (night > .01) p.rec(night, ...NIGHT[k]); else p.rec(0); }
    storm.forEach(c => { const n = night * (second ? 1 : .55); c.rec(n, '#0e1726', '#46536a'); c.at(c.x0 + q8 * (second ? 40 : 18) * c.v, c.y0 + Math.sin(q8 * .8 + c.i) * 4); c.op(n > .02 ? n : 0); });
    clouds.forEach((c, i) => { c.at(c.v * q8 * 7, Math.sin(q8 * .7 + i) * 2); c.visible = night < .3; });
    moon.at(1150, 175, -.3); moon.k(.85); moon.op(t < B.dawn1 ? 1 - ss(B.dawn0, B.dawn1 - .4, t) : 0); sun.at(1180, 260); sun.k(.8); sun.op(night < .5 && !(second && t < 19.1) ? 1 - night * 2 : 0);
    birds.forEach((b, i) => { const f = Math.sin(tw(t, 8) * 9 + i * 2) * .35; b.w1.rotation.z = f; b.w2.rotation.z = -f; b.g.visible = night < .2; b.g.position.set(b.x + q8 * 26, b.y - q8 * 5 + Math.sin(q8 + i) * 5, 0); });
    snowing(rwSnow, t, SN ? falling : 0, -.25);
    // the maple in the wind: the house limbs reach the window on the first night; after the work they stop short of it
    const gale = windy, sway = { root: (Math.sin(q8 * 3.1) * .014 + Math.sin(q8 * 7.7) * .006) * gale, limb: i => Math.sin(q8 * 2.3 + i) * .02 * gale };
    poseSet(rwM, sway, SN ? snow * .9 : 0);
    const trimmed = t > 12; for (const c of rwM.copies) trimTo(c, trimmed ? Math.min(...S.cuts.filter(k => k[0] === c.id).map(k => k[1])) : 1);
    bare(sapling.pose({ age: S.saplingAge ?? .27, season: SEASON, snow: SN ? +(snow * .9).toFixed(2) : 0 })); saplingO.rotation.z = Math.sin(q8 * 2) * .02 * gale;
    // truck: it pulls up in the snowy morning, idles, and drives away
    { const go = Math.max(0, t - LEAVE), x = 1400 * (1 - ss(19.3, 20.15, q)) + go * go * 800, roll = x / 25; truck.g.position.set(TX + x, TY, 0); truck.g.visible = t > 19.2 && x < 1800; truck.wheels.forEach(o => o.rotation.z = roll);
      const run = t < 20.2 || t > LEAVE - .15, spring = [20.15, 23.4].reduce((a, k) => { const e = q - k; return e > 0 && e < 1.4 ? a + Math.sin(e * 15) * Math.exp(-e * 3.6) * 4.5 : a; }, 0);
      truck.body.position.y = spring + (run ? (Math.floor(t * 12) % 2 ? -1.6 : 0) : Math.floor(t * 12) % 2 ? -.6 : 0); truck.body.rotation.z = go ? -.012 * ss(0, .3, go) : spring * .0008;
      crewOnTruck(t, q, (go > 0 ? x : 0) + TX - 1330, x); }
  }
  if (room) bedroom(t, q, q8, night, second, falling);
  if (stg) sideOfHouse(t, q, q8, night, falling);
}
/** at the end: one of the crew stands on the box, waves towards the house and climbs down; the cold engine puffs */
function crewOnTruck(t, q, dx, x) {
  const on = t > 20.2; loader.g.visible = on && q < 28.2; if (on) { const st = Math.floor(q * 8) % 2 ? 1 : -1, wave = (q > 23.6 && q < 24.9) || (q > 26.6 && q < 27.5), X = 1212 + dx - 34;
    setP(loader, X, 476 + 78 * ss(27.8, 28.15, q), 1, wave ? { t: -.04, h: .05, la: -2.45, lf: -.1 + st * .3, ra: -.5, rf: -1.3 } : { t: .02, h: .1, la: -.4, lf: -.5, ra: -.35, rf: -.4 }); }
  puffs.forEach(p => { const per = 1.1, ph = p.i * per / puffs.length, u = ((q + ph) % per) / per, run = t > 19.6 && t < 29.4; p.visible = run; if (!run) return; p.at(TX + 47 + x - u * 70 * (t > LEAVE ? 2.4 : 1) + Math.sin(u * 4 + p.i) * 6, 428 - u * 80 + truck.body.position.y * .5); p.k(.3 + u * .8); p.op((1 - u) * .75); p.tint("#dfe4ea"); });
}
/** her room: the first night (the scratching, the flashlight, the dog under the bed, Dad at the window) and the second (asleep through the storm) */
function bedroom(t, q, q8, night, second, falling) {
  // the girl's face
  const awake = !second, up = awake ? ss(B.duck, B.duck + .16, q) : 0, pk = t => ss(t, t + .14, q) * (1 - ss(t + .5, t + .64, q)), peek = awake ? Math.max(pk(B.peek1), pk(B.peek2)) : 0, d = up * .3;
  const shake = up > .5 && peek < .2 ? (Math.floor(q * 12) % 2 ? 1 : -1) * (q < B.duck + 1.1 ? .022 : .01) : 0;
  quiltUp.visible = up > .01; quiltUp.at(1170 + 6 * shake * 40, 724 + 34 * (1 - up) + 30 * peek, shake); quiltUp.k(1 + shake * .6, Math.max(.05, up) * (1 - .1 * peek));
  girl.position.set(1192 - 8 * d, 684 + 62 * d - (second ? 6 : 0), 0); girl.rotation.z = -.32 + d * .1; girl.visible = d < .99;
  const look = awake ? (q < 1.0 ? 1 : q > 2.2 ? -1 : lerp(1, -1, ss(1.0, 2.2, q))) : 0, blink = awake && q > 1.9 && q < 1.96;
  gEyes.visible = awake && !blink; gShut.visible = !awake || blink; gEyes.position.x = look * 1.5; gSmile.visible = second;
  // the flashlight: on under the quilt from the gust until the morning, off and lying on the quilt in the second night
  const torchOn = awake && q > B.torch && q < B.dawn1 - .2, fl = torchOn ? .78 + Math.sin(q * 30) * .04 : 0; torchGlow.op(fl * .7); torchGlow.at(1176, 676 + 30 * peek); beam.op(fl * (up > .5 && peek < .3 ? 0 : .8)); beam.rotation.z = Math.PI + .46 + Math.sin(q8 * 5) * .04 - (q > 5.9 ? .15 : 0);
  torch.visible = second; torch.at(1086, 690, -.12);
  // the dog: brave on the rug, then under the bed with its tail out; asleep curled up on the second night
  if (!second) { const h = ss(B.hide, B.hide + .7, q), out2 = q > B.dawn0 + .5 ? ss(B.dawn0 + .5, B.dawn0 + 1.2, q) : 0, hd = h * (1 - out2), wag = Math.floor(q * 8) % 2;
    dog.visible = true; curl.visible = false; dog.position.set(lerp(640, 985, hd), lerp(868, 905, hd), 0); dog.scale.set(.72 * (hd > .5 ? -1 : 1), .72, 1); dogSh.at(dog.position.x, 866); dogSh.op(.5 * (1 - hd));
    dHead.rotation.z = (q > 1 && q < 3 ? -.12 : .04) + (q > B.gust && q < B.gust + .3 ? .1 : 0); dTail.rotation.z = hd > .5 ? -.25 + (wag ? .08 : -.08) : -.85 - (q > 2.3 ? .12 : 0);
    if (hd > .1) setOrd(dogParts, bedB.mesh.renderOrder + .3); else dogParts.forEach((p, i) => { p.mesh.renderOrder = dogOrd[i]; if (p.shadow) p.shadow.renderOrder = dogOrd[i] - .01; }); }
  else { dog.visible = false; dogSh.op(0); curl.visible = true; curl.k(.78 * (1 + Math.sin(q8 * 3) * .012), .78); }
  // Dad comes to the window on the first night
  const dIn = ss(B.dad, B.dad + .9, q), dx = 360 + 560 * (1 - dIn), hop = Math.abs(Math.sin(dIn * Math.PI * 3)) * 7 * (dIn > 0 && dIn < 1);
  dad.root.visible = awake && q > B.dad; dad.m.position.set(505 + dx, 875 - hop, 0); dad.sh.at(505 + dx, 872); dad.head.rotation.z = q > B.look && q < B.back ? -.12 : q >= B.back ? .16 : .04; dad.arm.rotation.z = q > B.look + .2 && q < B.back ? -.12 : 0;
  // moonlight and the twigs at the glass
  const gust = awake ? ss(B.gust - .1, B.gust + .15, q) * (1 - ss(B.gust + .5, B.gust + 1.1, q)) : 0, wind = Math.sin(q8 * 2.6) * .05 + Math.sin(q8 * 6.1) * .02 + gust * .22;
  const clawsOn = awake && t < 8.6; clawO.visible = clawsOn; clawO.rotation.z = 2.3 + wind; clawO.position.set(430 + gust * 70, -50 + gust * 34, 0); clawL.value.copy(mix3([.3, .32, .42], [.7, .7, .72], 1 - night));
  shO.visible = clawsOn && night > .3; shO.rotation.z = 1.5 + wind * 1.6; shO.position.set(960 + gust * 60 + wind * 140, 700, 0); shO.scale.set(1.5, .55, 1);
  for (const m of [clawSh.bm, clawSh.leafM, clawSh.dm]) m.uniforms.op.value = .16 * night;
  moonPatch.op(night * (second ? .1 : .16)); scratches.op(awake ? ss(B.gust, B.gust + .3, q) * .8 * night : 0);
  nightL.visible = second; nightL.glow.op(second ? .32 + Math.sin(q * 2) * .01 : 0);
  snowSill.visible = SN && second; const sn = ss(16, 18.5, t); snowSill.k(1, Math.max(.02, sn)); snowSill.position.y = (index.snow_sill[1] + index.snow_sill[3]) * (1 - sn);
}
/** the side of the house: the pole saw takes the limbs back, cut by cut; two of the crew carry the sections off; she and the dog watch */
function sideOfHouse(t, q, q8, night, falling) {
  const gale = falling * .8, sway = { root: (Math.sin(q8 * 3.1) * .012 + Math.sin(q8 * 7.7) * .005) * gale, limb: i => Math.sin(q8 * 2.3 + i) * .02 * gale + Math.sin(q8 * 1.3 + i * 2) * .004 };
  poseSet(stM, sway, SN ? groundSnow(t) * .8 : 0);
  { const U = st.ground.material.uniforms, gs = groundSnow(t); U.rec.value = (SN ? .85 : .55) * gs; U.rd.value.copy(hex(SN ? '#7f97ab' : BROWN[0])); U.rl.value.copy(hex(SN ? '#f6f9fc' : BROWN[1])); }
  for (const p of [st.sky, st.t2, st.t1, ...st.clouds, st.hedge, st.hedge2]) { if (night > .01) p.rec(night, ...(p === st.sky ? NIGHT.sky : p === st.t2 ? NIGHT.t2 : NIGHT.t1)); else p.rec(0); }
  st.clouds.forEach((c, i) => c.at(c.x0 + q8 * 6 * (i % 2 ? 1 : -.7), c.position.y));
  st.inside.tint(mix3([1, 1, 1], [.55, .5, .55], night)); st.glow.op(night * .55);
  snowing(stSnow, t, SN ? falling : 0, -.3);
  // which share of each house limb is left
  const n = S.cuts.length, k = B.cuts.filter(c => q >= c).length, left = {}; for (const c of stM.copies) left[c.id] = 1; for (let i = 0; i < k; i++) left[S.cuts[i][0]] = S.cuts[i][1];
  for (const c of stM.copies) trimTo(c, left[c.id]);
  // where each cut is, and the section it drops: from the cut out to the previous cut (or the tip)
  const prevOf = i => { for (let j = i - 1; j >= 0; j--) if (S.cuts[j][0] === S.cuts[i][0]) return S.cuts[j][1]; return 1; };
  const cpOf = id => stM.copies.find(c => c.id === id);
  const cutAt = i => onLayer(limbPoint(cpOf(S.cuts[i][0]).L, S.cuts[i][1]), CG), farAt = i => onLayer(limbPoint(cpOf(S.cuts[i][0]).L, prevOf(i)), CG);
  // the pole saw: he stands clear to the side of each cut, reaches up, saws on twos
  const st8 = Math.floor(q * 8) % 2, walkIn = lin(B.crew, B.crew + .9, q), next = Math.min(k, n - 1), aim = cutAt(next), prevAim = k ? cutAt(k - 1) : aim;
  const sawing = k < n && q > B.cuts[next] - .55 && q < B.cuts[next], done = q > B.cuts[n - 1] + .2, ax = aim.x - 250, px0 = (k ? prevAim.x : aim.x) - 250;
  let X = lerp(px0, ax, ss(k ? B.cuts[k - 1] + .1 : B.crew + .9, B.cuts[next] - .6, q)); if (walkIn < 1) X = lerp(1700, ax, walkIn); if (done) X = prevAim.x - 250;
  const sq = Math.sin(q * 14) * .5, WALK = { t: .08, h: 0, la: -sq * .8, lf: -.4, ra: sq * .8, rf: -.4, l1: sq, k1: Math.max(0, sq), l2: -sq, k2: Math.max(0, -sq) }, walking = walkIn < 1 || (!done && k > 0 && Math.abs(ax - px0) > 30 && q > B.cuts[k - 1] + .1 && q < B.cuts[next] - .6);
  const wave = q > B.wave && q < B.wave + .8, reach = { t: -.1, h: -.35, la: -2.55 + (sawing ? st8 * .07 : 0), lf: -.15, ra: -2.35 + (sawing ? st8 * .07 : 0), rf: -.35, l1: .2, k1: 0, l2: -.22, k2: .1 };
  const pose = walking ? WALK : wave ? { t: -.05, h: -.2, la: .2, lf: -.3, ra: -2.8, rf: st8 * .32 - .1, l1: -.12, k1: 0, l2: .12, k2: 0 } : done ? { t: 0, h: -.1, la: -.25, lf: -.4, ra: -.2, rf: -.3, l1: -.1, k1: 0, l2: .1, k2: 0 } : reach;
  const hands = setP(poler, X, GY, walkIn < 1 ? -1 : 1, pose, true);
  // the pole runs from his hands to the cut (the saw on its tip rides back and forth while he saws); otherwise he carries it upright
  const holding = !walking && !wave && !done, hx = (hands.l[0] + hands.r[0]) / 2, hy = (hands.l[1] + hands.r[1]) / 2;
  let tipx = aim.x + (sawing ? (st8 ? 6 : -6) : 0), tipy = aim.y + 4; if (!holding) { const hh = wave || done ? hands.l : [hx, hy]; tipx = hh[0] + 50 * (walkIn < 1 ? -1 : 1); tipy = hh[1] - 330; }
  const ang = Math.atan2(tipy - hy, tipx - hx), len = Math.hypot(tipx - hx, tipy - hy) + 30; pole.at(hx - Math.cos(ang) * 30, hy - Math.sin(ang) * 30, ang); pole.k(len / 400, 1); sawHead.at(tipx, tipy, ang + .5);
  // the sections: they drop from the limb to the lawn, lie there, and are carried off
  const EXIT = 1760, ppl = [carry1, carry2], held = [null, null];
  const lie = s => { const a = cutAt(s), b = farAt(s); return { x: (a.x + b.x) / 2 + 30, y: GY - 8 }; };
  ppl.forEach((P, j) => { const home = 1500 + j * 90, inW = lin(B.crew + .25 + j * .2, B.crew + 1.2 + j * .2, q); let x = lerp(1720 + j * 120, home, inW), f = -1, ps = inW < 1 ? WALK : { t: 0, h: 0, la: -.2, lf: -.3, ra: .2, rf: -.3, l1: -.08, k1: 0, l2: .08, k2: 0 };
    for (let s = j; s < n; s += 2) { const c = B.cuts[s], lay = lie(s), a = c + .75, b = a + .35, e = b + .85, r = e + .75;
      if (q >= c + .1 && q < a) { x = lerp(s < 2 ? home : EXIT, lay.x + 60, ss(c + .1, a - .05, q)); f = -1; ps = q > a - .12 ? { t: .55, h: -.2, la: -1.1, lf: -.3, ra: -1.2, rf: -.3, l1: -1.2, k1: 1.4, l2: .2, k2: 1.2 } : WALK; }
      if (q >= a && q < b) { x = lay.x + 60; f = -1; const u = lin(a, b, q); ps = { t: lerp(.6, .12, u), h: -.15, la: lerp(-1.1, -1.5, u), lf: -.5, ra: lerp(-1.2, -1.55, u), rf: -.45, l1: lerp(-1.2, -.3, u), k1: lerp(1.4, .3, u), l2: .2, k2: lerp(1.2, .2, u) }; held[j] = s; }
      if (q >= b && q < e) { const u = lin(b, e, q); x = lerp(lay.x + 60, EXIT, u); f = 1; ps = { ...WALK, la: -1.45, lf: -.5, ra: -1.5, rf: -.45, t: .1 }; held[j] = s; }
      if (q >= e && q < r && s + 2 < n) { x = EXIT; f = -1; ps = WALK; }
      if (q >= e && s + 2 >= n) { const u = lin(e, e + .8, q); x = lerp(EXIT, home, u); f = -1; if (u < 1) ps = WALK; } }
    if (q > B.wave + .1 && held[j] === null) ps = { ...ps, ra: -2.6, rf: Math.floor(q * 8) % 2 * .3 - .1 };
    P.hands = setP(P, x, GY + 4 + j * 6, f, ps, true); });
  for (let s = 0; s < 5; s++) { const g = SEC.low[s].g, c = B.cuts[s]; if (s >= n || q < c) { g.visible = false; continue; } const a = cutAt(s), b = farAt(s), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, lay = lie(s), ang0 = Math.atan2(b.y - a.y, b.x - a.x), u = ss(c, c + .42, q);
    let x = lerp(mx, lay.x, u), y = lerp(my, lay.y, u * u), r = lerp(ang0, s % 2 ? .08 : -.1, u) + (q > c + .42 ? Math.sin((q - c - .42) * 26) * Math.exp(-(q - c - .42) * 7) * .06 : 0); const j = s % 2, P = ppl[j];
    if (held[j] === s && P.hands) { x = (P.hands.l[0] + P.hands.r[0]) / 2; y = (P.hands.l[1] + P.hands.r[1]) / 2 - 4; r = -.15; }
    const gone = q > c + 1.9; g.visible = !gone; const L0 = Math.max(60, Math.hypot(b.x - a.x, b.y - a.y)); g.position.set(x - Math.cos(r) * L0 * .5, y - Math.sin(r) * L0 * .5, 0); g.rotation.z = r; g.scale.set(L0 / 105, L0 / 105 * .9, 1); }
  chips.forEach(p => { const s = p.i % n, e = q - B.cuts[s] + .4 - rnd(p.i) * .3; p.visible = e > 0 && e < .7; if (p.visible) { const a = cutAt(s); p.at(a.x + (rnd(p.i * 5) - .5) * 30 + e * 20, a.y + e * e * 520); p.k(.9); } });
  feet.forEach((f, i) => { const P = [poler, carry1, carry2][i]; f.at(P.g.position.x, GY + 2 + (i ? 4 + (i - 1) * 6 : 0)); f.op(.45); });
  cones.forEach((c, i) => { c.visible = q > B.crew + .9 + i * .25; });
  // she and the dog at the glass; she waves when the last branch comes off
  const watch = q < B.dusk0 + .3, kw = q > B.wave && q < B.wave + 1.2, wv = Math.floor(q * 8) % 2;
  kid.visible = pup.visible = pPaws.visible = watch; kid.position.set(1130, 406 + (k > 0 && q - B.cuts[k - 1] < .35 ? -6 * Math.sin((q - B.cuts[k - 1]) * 9) : 0), 0); kid.rotation.z = kw ? (wv ? .06 : -.06) : 0;
  kEyes.position.x = clamp((poler.g.position.x - 1130) / 200, -1, 1) * 3; pup.rotation.z = Math.sin(q8 * 4) * .05; pup.position.y = 426 + (wv && q > B.cuts[0] ? -2 : 0);
}
window.limbDebug = () => stM.copies.map(c => [0, .2, .4, .5, .6, .7, .8, .9, 1].map(u => { const p = onLayer(limbPoint(c.L, u), CG); return [u, Math.round(p.x), Math.round(p.y)]; }));
/** the exact picture at t seconds */
R.info.autoReset = false; window.stats = () => ({ calls: R.info.render.calls, triangles: R.info.render.triangles, textures: R.info.memory.textures });   // for checking the budgets
window.renderAt = (t, w) => { t = clamp(+t, 0, 30); const s = story(t); camera(s); world(s); G.at(t, s); openLine(t, s, GUST); R.info.reset(); R.clear(); R.render(scene, cam); if (Q.get('graphics') !== '0') R.render(over, ocam);
  const dip = s > 15.7 && s < 16.35 ? ss(15.7, 15.98, s) * (1 - ss(16.0, 16.35, s)) * .9 : 0, f = Math.max(1 - lin(0, .2, t), lin(28.8, 29.8, t), dip);
  if (f > 0) { dark.children[0].material.uniforms.op.value = f; R.render(dark, ocam); } };
window.duration = 30; const size = () => { const w = innerWidth, h = innerHeight, k = Math.min(w / 16, h / 9); R.setPixelRatio(+(Q.get('dpr') || window.devicePixelRatio || 1)); R.setSize(Math.round(k * 16), Math.round(k * 9)); };
size(); window.warm = () => warmers(R); window.filmReady = loaded().then(() => { window.renderAt(+(Q.get('t') || 0)); });
await window.filmReady; addEventListener('resize', () => { size(); window.renderAt(window.now || 0); });
if (Q.get('play') !== null) { const a = performance.now(); (function f() { window.now = ((performance.now() - a) / 1000) % 30; window.renderAt(window.now); requestAnimationFrame(f); })(); }
