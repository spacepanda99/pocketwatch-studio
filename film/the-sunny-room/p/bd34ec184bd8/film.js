// THE SUNNY ROOM, a 30-second paper film for tree services: Grandma's window seat loses its sun to an overgrown tree, and gets it back.
// Every frame is worked out from the time alone: renderAt(t). Times come from the recorded voice (client/client.json).
// room.js is the window seat, people.js the family, gfx.js the words and badges. Everything else lives in this file.

import { T, clamp, lerp, ss, lin, pop, tw, rnd, path, hex, index, setIndex, loaded, zones, Piece, group, layer, quad, mat, cut, letters, measure, tex, getJ, picture, font, warmers } from './engine.js';
import S from './settings.js';
import { graphics } from './gfx.js';
import { PaperTree } from './tree.js';
import { makeRoom, clump, shaft } from './room.js';
import { art, head } from './people.js';
const Q = new URLSearchParams(location.search), W = 1600, H = 900, deg = Math.PI / 180;
const [C, idx, OAK] = await Promise.all([getJ(S.client), getJ('tex/index.json'), getJ(S.oak)]); setIndex(idx);
await Promise.all([font('Lilita', 'lilita-one-latin-400-normal.woff2'), font('NunitoB', 'nunito-latin-900-normal.woff2')]);
// the logo's own shape, read from the picture, so any client's logo keeps its proportions
const LOGO = await picture(S.logoFolder + C.logo).then(im => im.naturalWidth / im.naturalHeight, () => 398 / 327);
const R = new T.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, preserveDrawingBuffer: true }); R.outputColorSpace = T.LinearSRGBColorSpace; R.autoClear = false; R.sortObjects = true;
const scene = new T.Scene(), over = new T.Scene(), cam = new T.PerspectiveCamera(43, 16 / 9, .05, 2000), ocam = new T.OrthographicCamera(0, W, 0, H, -10, 10);
zones.stage = { value: new T.Vector3(1, 1, 1) };
/* ---------- helpers ---------- */
const E = 430, V = S.view, add = (d, name, o = {}, z) => { const g = layer(scene, d, z); return Object.assign(new Piece(g, name, o), { g }); };
function blob(col = 'rgba(4,22,28,1)') { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, col); g.addColorStop(.5, col.replace(/,1\)$/, ',.55)')); g.addColorStop(1, col.replace(/,1\)$/, ',0)')); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new T.CanvasTexture(c); t.premultiplyAlpha = true; return t; }
function white() { const c = document.createElement('canvas'); c.width = c.height = 4; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 4, 4); const t = new T.CanvasTexture(c); t.premultiplyAlpha = true; return t; }
const bb = blob(), base = { transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor };
const RW = [], ROOM = [], v3 = (...a) => new T.Vector3(...a);
const arr = a => a.isVector3 ? a.toArray() : a, mix3 = (a, b, u) => { a = arr(a); b = arr(b); return v3(...a.map((x, i) => lerp(x, b[i], u))); };
const setOrd = (ps, o) => ps.forEach((p, i) => { p.mesh.renderOrder = o + i * .001; if (p.shadow) p.shadow.renderOrder = o - .01; });
// a falling-snow sheet: soft paper dots that drift down and across
const endTex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const x = c.getContext('2d'), o = (r, f) => { x.fillStyle = f; x.beginPath(); x.ellipse(32, 64, 30 * r, 62 * r, 0, 0, 7); x.fill(); };
  o(1, '#4a2f1e'); o(.88, '#e6c08a'); o(.68, '#d0a067'); o(.62, '#e9c794'); o(.42, '#d0a067'); o(.35, '#edcf9f'); o(.12, '#b98650'); return new T.CanvasTexture(c); })(), endGeo = new T.PlaneGeometry(1, 1);
const out = {};
out.sky = add(900, V.sky, { ext: E }); const moon = (() => { const g = layer(scene, 860), m = cut(z => { z.fillStyle = '#f4f1e2'; z.beginPath(); z.arc(60, 60, 54, 0, 7); z.fill(); z.globalCompositeOperation = 'destination-out'; z.beginPath(); z.arc(88, 44, 50, 0, 7); z.fill(); }, 120, 120, 3, { edge: 2 }); return Object.assign(new Piece(g, 'moon', { rect: [-60, -60, 120, 120], map: m.map, sh: [3, 4, 8, .25] }), { g }); })(); const sun = add(858, 'sun', {});
out.far = add(260, V.far, { ext: E, sh: [5, 8, 14, .28] });
const clouds = [['cloud1', 420, 1], ['cloud2', 420, -.6], ['cloud3', 420, .7]].map(([n, d, v]) => Object.assign(add(d, n, { sh: [7, 10, 12, .3] }), { v }));
out.mid = add(170, V.mid, { ext: E, sh: [7, 9, 16, .36] });
const birds = [[1010, 122, 1], [1090, 92, .8]].map(([x, y, s], i) => { const g = group(layer(scene, 150), { x, y, s }); RW.push(g.parent); return { g, x, y, w1: new Piece(g, 'birdw1', {}), b: new Piece(g, 'birdb', {}), w2: new Piece(g, 'birdw2', {}) }; });
out.t2 = add(120, V.trees2, { ext: E, sh: [4, 5, 10, .3] }); out.t1 = add(104, V.trees1, { ext: E, sh: [5, 7, 11, .36] }); out.lake = add(90, V.water, { ext: E });
const roadFar = add(65.7, 'road_far', {}); out.rf = roadFar; out.hb = add(66, 'hills_back', { ext: 1000, sh: [3, -5, 12, .3] }); roadFar.mesh.renderOrder = out.hb.mesh.renderOrder + .5;
/* wide enough to run on under the parked truck */ out.hf = add(50, 'hills_front', { ext: 1000, sh: [3, -6, 12, .32] }); out.road = add(40, 'road', { ext: 1000, sh: [2, -7, 14, .34] });
// night clouds: the same paper clouds, bigger and dyed with the night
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
out.knoll = add(33, 'knoll', { ext: E, sh: [2, -6, 12, .3] });
// the lawn runs on under the camera when it looks down from outside the window
out.lawn = (() => { const m = cut(z => { z.fillStyle = '#5f9a4c'; z.fillRect(0, 0, 400, 200); z.fillStyle = 'rgba(40,90,40,.25)'; for (let i = 0; i < 90; i++) z.fillRect(rnd(i) * 400, rnd(i * 3) * 200, 3, 9); }, 400, 200, 1, { edge: 0 }); const g = layer(scene, 31.5); return Object.assign(new Piece(g, 'lawn', { rect: [-900, 640, 3400, 1200], map: m.map }), { g }); })();
for (const p of [out.sky, moon, sun, out.far, out.mid, out.t2, out.t1, out.lake, roadFar, out.hb, out.hf, out.road, out.knoll, out.lawn, ...clouds]) RW.push(p.g || p.parent);
const ordAt = z => 10000 + z * 10, WH = white();
/* the oak as she sees it from the window seat: it grows up with the family */
const oakRL = layer(scene, 27); RW.push(oakRL); const oakRO = group(oakRL, { x: 548, y: 640, s: .6 }), oakR = new PaperTree(oakRO, OAK, { T, base, light: zones.out, ord: oakRL.ord, step: 1e-4 });
const room = makeRoom(scene, blob); ROOM.push(...room.all);
const sunIn = add(500, 'dot', { rect: [-130, -130, 260, 260], map: blob('rgba(255,244,196,1)'), x: 520, y: 170 }); RW.push(sunIn.g);

/* ======================= THE SIDE OF THE HOUSE: where the work is done ======================= */

// a stage of its own, off to the side. Its cards are laid out for a camera at the stage's own origin, like every other layer.
const SX = -20, stage = new T.Object3D(); stage.position.x = SX; scene.add(stage);
const layerS = (d, z = 'stage') => { const g = layer(scene, d, z); scene.remove(g); stage.add(g); return g; }, addS = (d, n, o = {}) => { const g = layerS(d); return Object.assign(new Piece(g, n, o), { g }); };
const gy = d => 400 + 4600 / d;    // where the ground is, in a layer's picture units (the stage camera stands 4.6 above the lawn)
const st = {};
st.sky = addS(300, V.sky, { ext: E }); st.t2 = addS(120, V.trees2, { ext: E, sh: [4, 5, 10, .3] }); st.t1 = addS(100, V.trees1, { ext: E, sh: [5, 7, 11, .36], y: 30 });
st.clouds = [['cloud2', 280, 240, 70, 1.6], ['cloud1', 270, 620, 40, 1.4], ['cloud3', 260, 1350, 30, 1.3]].map(([n, d, x, y, s]) => { const r = index[n], cx = r[0] + r[2] / 2, cy = r[1] + r[3] / 2; return Object.assign(addS(d, n, { rect: [r[0] - cx, r[1] - cy, r[2], r[3]], x, y, s, sh: [7, 10, 12, .3] }), { x0: x }); });
st.ground = (() => { const m = cut(z => { z.fillStyle = '#5e9a4d'; z.fillRect(0, 0, 512, 512); for (let i = 0; i < 520; i++) { z.fillStyle = `rgba(${rnd(i) > .5 ? '40,92,44' : '138,186,96'},${.22 + rnd(i * 2) * .3})`; z.fillRect(rnd(i * 3) * 512, rnd(i * 5) * 512, 2.5, 7 + rnd(i * 7) * 7); } }, 512, 512, 1, { edge: 0 }); m.map.wrapS = m.map.wrapT = T.RepeatWrapping;
  const g = new T.PlaneGeometry(160, 84, 1, 1), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 30, uv.getY(i) * 15); const me = new T.Mesh(g, mat(m.map, 'stage')); me.rotation.x = -Math.PI / 2; me.position.set(0, -4.6, -46); me.renderOrder = 10000 - 99 * 10; stage.add(me); return me; })();
st.hedge = addS(60, 'shrub', { x: 150, y: gy(60) + 4, s: 1.6, sh: [3, 4, 8, .3] }); st.hedge2 = addS(58, 'shrub', { x: 520, y: gy(58) + 4, s: 1.3, sh: [3, 4, 8, .3] });
const OD = 32, oakL = layerS(OD), OX = 592, oakSh = new Piece(layerS(OD + .1), 'dot', { rect: [-260, -16, 520, 32], map: bb, x: OX + 20, y: gy(OD) + 3 }), oakG = group(oakL, { x: OX, y: gy(OD), s: S.oakSize }), oak = new PaperTree(oakG, OAK, { T, base, light: zones.stage, ord: oakL.ord, step: 1e-4 });
oak.pose({ age: 1, season: ['g', 'g', 1], amount: 1 });
// warm light that reaches the siding and the grass, one patch for each branch that comes out
const lightL = layerS(33.9), patches = [[1010, 300, 1.0], [1120, 236, 1.1], [1230, 330, 1.2], [1090, 430, 1.1], [1190, 372, 1.5]].map(([x, y, s]) => new Piece(lightL, 'dot', { rect: [-130, -90, 260, 180], map: blob('rgba(255,226,150,1)'), x, y, s }));
const shL = layerS(31.2), shafts = [[560, .7], [690, .9], [820, 1], [930, 1], [1010, 1.1]].map(([x, a]) => shaft(shL, x, -60, 70, 120, 200, 620, a));
// five overgrown branches that crowd the window: [base x, base y, angle, length, second cut?]
const BR = [[835, 226, .16, 400], [850, 380, -.08, 400], [800, 150, .4, 440], [864, 330, .05, 440], [828, 282, 0, 480]], CUTS = [11.5, 12.25, 13.0, 13.75, 14.5], brL = layerS(31.8);
const branches = BR.map(([x, y, r, len], i) => {
  const h = 15 - i, stub = group(brL, { x, y }); const wood = (z, a, b, wa, wb) => { z.fillStyle = '#6e4a30'; z.beginPath(); z.moveTo(a, -wa); z.quadraticCurveTo((a + b) / 2, -wa * .8 - 12, b, -wb); z.lineTo(b, wb); z.quadraticCurveTo((a + b) / 2, wa * .8 - 10, a, wa); z.fill(); z.strokeStyle = 'rgba(255,220,170,.22)'; z.lineWidth = 2; z.beginPath(); z.moveTo(a, -wa * .3); z.quadraticCurveTo((a + b) / 2, -14, b, 0); z.stroke(); };
  // the limb itself grows out of the trunk's fork, so the cut end is never a loose log
  const fx = 606 - x, fy = 336 + (y - 280) * .3 - y, cx = -110 * Math.cos(r), cy = -110 * Math.sin(r), top = Math.min(0, fy, cy) - 40, bot = Math.max(0, fy, cy) + 40;
  art(stub, fx - 20, top, -fx + 24, bot - top, z => { const P = u => [(1 - u) ** 2 * fx + 2 * u * (1 - u) * cx, (1 - u) ** 2 * fy + 2 * u * (1 - u) * cy], a = [], b = []; for (let k = 0; k <= 16; k++) { const u = k / 16, [px, py] = P(u), [qx, qy] = P(Math.min(1, u + .02)), [ox, oy] = P(Math.max(0, u - .02)), l = Math.hypot(qx - ox, qy - oy) || 1, w = lerp(h * 2.1, h, u ** .6); a.push([px - (qy - oy) / l * w, py + (qx - ox) / l * w]); b.unshift([px + (qy - oy) / l * w, py - (qx - ox) / l * w]); }
    z.fillStyle = '#6e4a30'; z.beginPath(); [...a, ...b].forEach(([X, Y]) => z.lineTo(X, Y)); z.fill(); z.strokeStyle = 'rgba(255,220,170,.2)'; z.lineWidth = 2; for (const v of [-.35, .3]) { z.beginPath(); for (let k = 0; k <= 16; k++) { const [px, py] = P(k / 16); z.lineTo(px, py + v * lerp(h * 2, h, k / 16)); } z.stroke(); } }, { res: 1.6 });
  for (let k = 0; k < 2; k++) clump(stub, k + i, fx * (.78 - k * .3), fy * .6 + (k ? 26 : -26), .4, k * 2 + i);
  const endG = group(stub); endG.rotation.z = r; const endS = art(endG, -12, -h - 2, 24, h * 2 + 4, z => { for (const [k, c] of [[1, '#4a2f1e'], [.86, '#e6c08a'], [.6, '#d0a067'], [.5, '#edcf9f']]) { z.fillStyle = c; z.beginPath(); z.ellipse(0, 0, 8 * k, h * k, 0, 0, 7); z.fill(); } }, { res: 3, sh: null });
  const g = group(brL, { x, y }); art(g, -4, -50, len, 100, z => wood(z, 0, len - 20, h, 3), { res: 1.6 });
  const end2 = art(g, -12, -h - 2, 24, h * 2 + 4, z => { for (const [k, c] of [[1, '#4a2f1e'], [.86, '#e6c08a'], [.6, '#d0a067'], [.5, '#edcf9f']]) { z.fillStyle = c; z.beginPath(); z.ellipse(0, 0, 8 * k, h * k, 0, 0, 7); z.fill(); } }, { res: 3, sh: null });
  const lv = []; for (let k = 0; k < 16; k++) { const u = .24 + .8 * k / 15; lv.push(clump(g, k + i, len * u + (rnd(k + i * 9) - .5) * 40, (rnd(k * 3 + i) - .5) * 130 * (1.1 - u * .5) - 8, .4 + rnd(k * 5 + i) * .24, rnd(k * 7 + i) * 6)); }
  if (i === 4) for (let k = 0; k < 9; k++) clump(brL, k, 604 + (k % 3) * 34 - 20, 262 + Math.floor(k / 3) * 56 + (k % 2) * 16, .44 + rnd(k) * .1, k * 1.9);   // leaves where the limbs leave the trunk
  return { g, stub, endS, end2, lv, x, y, r, len, c: CUTS[i] }; });
// mother and daughter at the glass
const KL = layerS(34.45), mum = group(KL, { x: 1140, y: 412, s: .62 }), kidW = group(KL, { x: 1226, y: 416, s: .5 });
const mumH = head(mum, { style: 'long', hair: '#6b3b26', hairDark: '#4f2a1b' }), kidH = head(kidW, { style: 'buns', hair: '#8a4e2c', hairDark: '#6c3a20' });

st.inside = addS(34.6, 'ext_inside'); st.wall = addS(34, 'ext_wall', { sh: [3, 4, 10, .3] }); st.trim = addS(33.95, 'ext_trim', { sh: [4, 6, 8, .4] }); st.eave = addS(33.9, 'ext_eave', { sh: [5, 8, 12, .4] }); st.found = addS(33.92, 'ext_found');
st.shrubs = [[870, 33.4, .9], [1520, 33.3, 1.0]].map(([x, d, s]) => addS(d, 'shrub', { x, y: gy(d) + 6, s, sh: [3, 4, 8, .35] }));
st.glow = addS(34.55, 'dot', { rect: [-300, -130, 600, 260], map: blob('rgba(255,196,120,1)'), x: 1180, y: 360 });
st.glass = (() => { const g = layerS(34.2), m = cut(z => { z.fillStyle = 'rgba(210,232,240,.16)'; z.fillRect(0, 0, 500, 200); z.fillStyle = 'rgba(255,255,255,.22)'; for (const [x, w] of [[70, 40], [130, 14], [330, 56], [400, 18]]) { z.beginPath(); z.moveTo(x, 0); z.lineTo(x + w, 0); z.lineTo(x + w - 120, 200); z.lineTo(x - 120, 200); z.closePath(); z.fill(); } }, 500, 200, 1, { edge: 0, grain: 0 }); return new Piece(g, 'eglass', { rect: [930, 252, 500, 200], map: m.map }); })();
const CD = 30, CG = layerS(CD), GY = gy(CD), feet = [0, 1, 2].map(() => new Piece(CG, 'dot', { rect: [-34, -6, 68, 12], map: bb }));
const cones = [745, 1530].map(x => new Piece(CG, 'cone', { x, y: GY + 4, s: .42, sh: [3, 3, 4, .3] }));
const spotter = person(CG, 0, 'b', .48), CLD = 31.4, CLL = layerS(CLD), climber = person(CLL, 1, 'a', .42);

/** a thin cord in the world: from point to point, always about px picture pixels wide, with a little sag */
class Cord {
  constructor(col, px = 1.6, n = 10) { this.n = n; this.px = px; const g = new T.BufferGeometry(), P = new Float32Array((n + 1) * 6), U = new Float32Array((n + 1) * 4), ix = []; for (let i = 0; i <= n; i++) { U.set([.5, .5, .5, .5], i * 4); if (i < n) { const q = i * 2; ix.push(q, q + 1, q + 3, q, q + 3, q + 2); } }
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('uv', new T.BufferAttribute(U, 2)); g.setIndex(ix); this.m = mat(WH, 'stage'); this.m.uniforms.tint.value.copy(hex(col)); this.mesh = new T.Mesh(g, this.m); this.mesh.frustumCulled = false; scene.add(this.mesh); this.P = P; this.g = g; }
  set(a, b, sag = 0, ro, op = 1) { this.mesh.visible = op > .01; if (!this.mesh.visible) return; this.m.uniforms.op.value = op; const n = this.n, P = this.P, f = new T.Vector3(); cam.getWorldDirection(f); const pts = [];
    for (let i = 0; i <= n; i++) { const u = i / n; pts.push(v3(lerp(a.x, b.x, u), lerp(a.y, b.y, u) - sag * 4 * u * (1 - u), lerp(a.z, b.z, u))); }
    for (let i = 0; i <= n; i++) { const p = pts[i], q = pts[Math.min(n, i + 1)], o = pts[Math.max(0, i - 1)], d = v3().subVectors(q, o).normalize(), toC = v3().subVectors(p, cam.position), dist = Math.max(.05, toC.dot(f)), w = this.px * .00111 * dist * Math.tan(cam.fov * deg / 2), s = v3().crossVectors(d, toC).normalize().multiplyScalar(w);
      P.set([p.x - s.x, p.y - s.y, p.z - s.z, p.x + s.x, p.y + s.y, p.z + s.z], i * 6); }
    this.g.attributes.position.needsUpdate = true; this.mesh.renderOrder = ro ?? ordAt(Math.max(a.z, b.z)) + .5; }
}
const handSaw = (() => { const m = cut(z => { z.fillStyle = '#c9cfd4'; z.beginPath(); z.moveTo(0, 12); z.quadraticCurveTo(40, 2, 86, 6); z.lineTo(88, 14); z.quadraticCurveTo(40, 12, 0, 22); z.closePath(); z.fill(); z.fillStyle = '#8b939a'; for (let x = 8; x < 84; x += 6) { z.beginPath(); z.moveTo(x, 18 - x * .05); z.lineTo(x + 3, 24 - x * .05); z.lineTo(x + 6, 18 - x * .05); z.fill(); } z.fillStyle = '#d9563a'; z.fillRect(-14, 9, 18, 16); }, 104, 28, 3, { edge: .8 }); return new Piece(CLL, 'hsaw', { rect: [-10, -14, 104, 28], map: m.map, sh: [2, 3, 3, .3], s: .42 }); })();
const rope1 = new Cord('#f4ead2', 2.2), rope2 = new Cord('#e9643e', 2.2);
const inS = (x, y, d) => v3(SX + (x - 800) * d * .001, (400 - y) * d * .001, -d);

/* ======================= THE CAMERA ======================= */
const ex = (TX - 1330) * .04, WINX = (1180 - 800) * .0345, WINY = -(352 - 400) * .0345, IN = 9.62, OUTT = 16.74, END = 20.40, LEAVE = 28.4;
// time, x, y, how far forward, zoom, tilt
const KR = [[0, -1.5, 1.5, 5.4, 1.1, 0], [2.3, .12, -1.02, 5.0, 1.1, 0], [3.1, .12, -1.0, 4.9, 1.1, 0], [4.4, 0, -.3, 1.7, 1.1, 0], [8.6, 0, -.24, 2.3, 1.1, 0], [10, 0, .5, 5.2, 1.1, 0]];
const KS = [[9.4, SX - .6, .2, 7.0, 1, 0], [11.0, SX + 2.2, .5, 9.6, 1, 0], [14.6, SX + 4.0, .6, 12.4, 1, 0], [15.75, SX + 5.4, .7, 14.2, 1, 0], [16.9, SX + WINX, WINY, 32.4, 1.12, 0]];
const KP = [[16.6, 0, .1, 4.4, 1.1, 0], [19.0, 0, -.3, 1.9, 1.1, 0], [20.6, 0, -.3, 1.7, 1.1, 0]];
const KT = [[20.3, 21.05 + ex, -4.58, 27.6, 1.12, 0], [28.4, 21.05 + ex, -4.58, 28.0, 1.12, 0], [30, 21.0 + ex, -3.6, 30.4, 1.12, -.5]];
const where = t => t < IN ? 'room' : t < OUTT ? 'side' : t < END ? 'sunny' : 'truck';
function camera(t) { const K = { room: KR, side: KS, sunny: KP, truck: KT }[where(t)], g = i => path(clamp(t, K[0][0], K.at(-1)[0]), K, i); cam.position.set(g(1), g(2), -g(3)); cam.fov = 2 * Math.atan(.45 / g(4)) / deg; cam.rotation.set(g(5) * deg, 0, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); }

/* ======================= ACTION ======================= */
const STAND = { t: 0, h: -.1, la: -.2, lf: -.3, ra: .2, rf: -.3, l1: -.08, k1: 0, l2: .08, k2: 0 }, LOOKUP = { ...STAND, h: -.45, la: -1.2, lf: -1.9, ra: -1.1, rf: -1.8 };
const THIN = [10, 3, 13, 2, 16];
function crewOnTruck(t, dx, x) { const st = Math.floor(t * 8) % 2 ? 1 : -1, wave = t > 23.6 && t < 24.9 || t > 26.6 && t < 27.5; loader.g.visible = t < 28.2; setP(loader, 1212 + dx - 34, 476 + 78 * ss(27.8, 28.15, t), 1, wave ? { t: -.04, h: .05, la: -2.45, lf: -.1 + st * .3, ra: -.5, rf: -1.3 } : { t: .02, h: .1, la: -.4, lf: -.5, ra: -.35, rf: -.4 }); }
// where the climber stands for each cut, a step in from the branch's saw line
const POST = BR.map(([x, y]) => [x - 74, y + 66]), START = [662, GY - 10];
function climb(t) { const s8 = Math.floor(t * 8) % 2 ? 1 : -1, up = s => ({ t: -.15, h: -.25, la: -2.9 + s * .18, lf: -.15, ra: -2.75 - s * .18, rf: -.2, l1: -1.1 + s * .4, k1: 1.4, l2: -.7 - s * .4, k2: 1.2 });
  const c0 = CUTS[0] - .5; if (t < c0) { const u = ss(9.6, c0, tw(t)); return { x: lerp(START[0], POST[0][0], u), y: lerp(START[1] - 70, POST[0][1], u), f: 1, p: up(s8) }; }
  let k = 0; while (k < 4 && t > CUTS[k] + .06) k++; const c = CUTS[k], from = k ? POST[k - 1] : POST[0], u = k ? ss(c - .74, c - .42, tw(t, 24)) : 1, x = lerp(from[0], POST[k][0], u), y = lerp(from[1], POST[k][1], u) - Math.sin(u * Math.PI) * 14;
  if (t > CUTS[4] + .12) return { x: POST[4][0], y: POST[4][1], f: 1, p: { ...STAND, h: .25, ra: -2.7, rf: s8 * .3 - .1, l1: -.5, k1: .7 } };
  if (u < 1) return { x, y, f: 1, p: { t: .05, h: -.1, la: -2.6, lf: -.2, ra: -1.0, rf: -.8, l1: -.7, k1: 1.0, l2: .2, k2: .7 } };
  const s = Math.floor(t * 12) % 2 ? 1 : -1; return { x, y, f: 1, saw: s, p: { t: .1, h: .1, la: -1.4, lf: -.5, ra: -1.25 + s * .22, rf: -.6 - s * .22, l1: -.6, k1: .9, l2: .3, k2: .6 } }; }
let lastAge = -1, lastCut = -1;
function world(t) {
  const w = where(t), inside = w === 'room' || w === 'sunny', side = w === 'side', q8 = tw(t, 8), q = tw(t);
  for (const o of RW) o.visible = !side; stage.visible = side; for (const o of ROOM) o.visible = inside; out.lawn.visible = w === 'truck'; oakRL.visible = inside; tG.visible = w === 'truck'; sunIn.visible = inside;
  for (const c of [rope1, rope2]) c.mesh.visible = side;
  clouds.forEach((c, i) => c.at(c.v * q8 * 7, Math.sin(q8 * .5 + i) * 2)); moon.op(0); for (const b of birds) { const f = Math.sin(q * 9 + b.x); b.w1.rotation.z = f * .4; b.w2.rotation.z = -f * .4; b.g.position.set(b.x + q8 * 26, b.y - q8 * 5, 0); }
  sun.op(w === 'truck' ? 1 : 0); sun.at(512, 104); sun.k(.8);
  if (w === 'room') { // the years go by: 4.5 to 8.8
    const y = lin(4.45, 8.3, t), dim = ss(5.0, 8.6, t), sunK = lerp(1, .1, dim), swaps = [4.95, 5.9, 6.75], n = swaps.filter(c => t >= c).length, near = Math.min(...swaps.map(c => Math.abs(t - c))), dip = 1 - .3 * (1 - ss(0, .24, near));
    zones.out.value.set(lerp(1.05, .62, dim), lerp(1.0, .7, dim), lerp(.92, .72, dim));
    room.at({ t, sun: sunK, lamp: ss(8.0, 8.35, t), cast: n, grow: ss(4.7, 8.5, t), photo: t > 5.9, glow: 0, hour: t < 4.45 ? 10.1 / 1 : t > 7.6 ? 12 : 10.1 + (12 + 12 * 1 - 10.1) * ss(4.45, 7.6, tw(t, 24)), patchX: Math.sin(y * Math.PI * 4) * 210 * (1 - dim) });
    zones.room.value.multiplyScalar(dip); const c = room.casts[n], a = t - (swaps[n - 1] ?? -9), sq = a < .3 ? 1 + .05 * Math.sin(a / .3 * Math.PI * 2) * (1 - a / .3) : 1; c.scale.set(1 / sq, sq, 1); c.position.set(800 * (1 - 1 / sq), 640 * (1 - sq), 0);
    sunIn.op(1 - dim);
    room.book1.turn(lin(1.5, 1.95, q)); room.book2.turn(lin(5.2, 5.6, q)); room.book3.turn(lin(6.15, 6.55, q)); room.book4.turn(lin(7.3, 7.8, q));
    const look = (h, e, m) => h.look(e, m); look(room.gran1.head, t > 2.9 && t < 4.0 ? 'shut' : 'down'); look(room.girl1.head, t > 2.7 && t < 4.1 ? 'shut' : 'down', t > 2.7 && t < 4.1 ? 'laugh' : 'smile'); look(room.gran2.head, 'shut'); look(room.girl2.head, 'down');
    look(room.wom1.head, t > 6.5 ? 'open' : 'down'); look(room.wom2.head, t > 8.0 && t < 8.6 ? 'squint' : 'down', t > 7.8 ? 'flat' : 'smile'); look(room.kid1.head, t > 7.7 ? 'squint' : 'down', t > 7.7 ? 'flat' : 'smile');
    const gi = t > 2.7 && t < 4.1 ? Math.sin(q * 16) * .035 : 0; room.girl1.body.rotation.z = -.05 + gi; room.gran1.body.rotation.z = .035; room.girl2.body.rotation.z = -.04; room.gran2.body.rotation.z = .05; room.gran1.head.g.rotation.z = .1; room.girl1.head.g.rotation.z = -.12; room.gran2.head.g.rotation.z = .14; room.wom1.head.g.rotation.z = t > 6.5 ? .14 : .03; room.wom2.head.g.rotation.z = .1; room.kid1.head.g.rotation.z = -.05;
    const age = +lerp(.34, 1, ss(4.45, 8.4, tw(t, 12))).toFixed(3); if (age !== lastAge) { oakR.pose({ age, season: ['g', 'g', 1], amount: 1 }); lastAge = age; } }
  if (w === 'sunny') { const k = 1 - ss(OUTT, 17.3, t); zones.out.value.set(1.06, 1.02, .94); room.at({ t, sun: 1, lamp: 0, cast: 4, thin: 1, grow: 1, photo: true, glow: ss(17.2, 18.4, t) * (.42 + .1 * Math.sin(t * 2.2)), hour: 10.1, patchX: 0 }); sunIn.op(1);
    const r = ss(17.3, 18.1, q); { const A = room.reachArm, p0 = A.p0 ||= [A.position.x, A.position.y], w = (1 - r) * 2.0 + Math.sin(q * 5) * .035 * r, c = Math.cos(w), n = Math.sin(w), lx = 44 - p0[0], ly = -146 - p0[1]; A.at(44 - (lx * c - ly * n), -146 - (lx * n + ly * c), w); }   // turns at the shoulder room.kid2.head.look(t > 18.9 ? 'shut' : 'open', r > .4 ? 'laugh' : 'smile'); room.kid2.head.g.rotation.z = .16 * r; room.wom3.head.look(t > 18.3 ? 'shut' : 'open'); room.wom3.head.g.rotation.z = .13 * ss(17.0, 17.8, q);
    if (lastAge !== 2) { oakR.pose({ age: 1, season: ['g', 'g', 1], amount: .34 }); lastAge = 2; } }
  if (side) { const done = CUTS.filter(c => t >= c).length, lv = CUTS.reduce((a, c) => a + ss(c, c + .45, t), 0) / 5; zones.stage.value.set(lerp(.6, 1.06, lv), lerp(.7, 1.0, lv), lerp(.76, .92, lv));
    if (done !== lastCut) { const gone = {}; THIN.slice(0, done).forEach(i => gone[i] = 1); oak.pose({ age: 1, season: ['g', 'g', 1], amount: +(1 - done / 5 * .38).toFixed(2), cut: gone }); for (const m of oak.low) m.g.visible = !gone[m.id]; lastCut = done; }
    patches.forEach((p, i) => p.op(ss(CUTS[i], CUTS[i] + .5, t) * .5)); shafts.forEach((p, i) => p.op(ss(CUTS[i], CUTS[i] + .5, t) * (.62 + .06 * Math.sin(t * 1.3 + i))));
    branches.forEach((b, i) => { const e = t - b.c, f = Math.max(0, e), fq = tw(f, 24), up = e < 0; b.g.visible = e < 1.25; b.endS.visible = !up; b.end2.visible = !up; const shake = up && t > b.c - .42 ? (Math.floor(t * 12) % 2 ? .012 : -.012) : Math.sin(q8 * 2.1 + i) * .008; b.g.rotation.z = b.r + (up ? shake : ss(0, .7, fq) * .5); b.g.position.set(b.x + fq * 46, b.y + fq * fq * 620, 0); b.stub.rotation.z = Math.sin(q8 * 2.1 + i) * .003; });
    const c = climb(t), h = setP(climber, c.x, c.y, c.f, c.p); handSaw.visible = c.saw !== undefined; if (c.saw !== undefined) { handSaw.at(h.r[0], h.r[1], -.3 + c.saw * .05); }
    const s8 = Math.floor(t * 8) % 2 ? 1 : -1; setP(spotter, 446, GY, 1, t > 14.9 ? { ...STAND, h: -.35, la: -2.7, lf: s8 * .3, ra: -.3, rf: -.4 } : { ...LOOKUP, rf: -1.8 + s8 * .05 }, true); feet[0].at(446, GY); feet[1].op(0); feet[2].op(0);
    const an = inS(OX + 90, -40, CLD), hp = inS(c.x, c.y, CLD), bt = inS(c.x - 60, GY, CLD); rope1.set(an, hp, .1, ordAt(-CLD) + .6); rope2.set(hp, bt, .5, ordAt(-CLD) - .4);
    const lit = ss(14.5, 15.0, t); st.glow.op(.25 + .5 * lit); mumH.look(t > 15.4 ? 'shut' : 'open', t > 12.8 ? 'smile' : 'flat'); kidH.look('open', t > 14.2 ? 'laugh' : t > 12.8 ? 'smile' : 'flat'); kidW.position.y = 416 - (t > 14.2 ? Math.abs(Math.sin(q * 7)) * 7 : 0); }
  if (w === 'truck') { zones.out.value.set(1.04, 1.0, .95); const go = Math.max(0, t - LEAVE), x = go * go * 800; truck.g.position.set(TX + x, TY, 0); truck.wheels.forEach(o => o.rotation.z = x / 25); truck.body.position.y = go ? (Math.floor(t * 12) % 2 ? -1.6 : 0) : Math.floor(t * 12) % 2 ? -.6 : 0; truck.body.rotation.z = go ? -.012 * ss(0, .3, go) : 0; crewOnTruck(t, x + TX - 1330, x); }
}

/* ======================= THE LEAVES THAT CLOSE OVER, AND THE WARM LIGHT ======================= */
const leafS = new T.Scene(), leafR = new T.Object3D(); leafS.add(leafR); leafR.ord = 0; leafR.zone = 'leaf'; zones.leaf = { value: v3(.5, .6, .55) };
const curtain = Array.from({ length: 62 }, (_, i) => { const c = i % 9, r = Math.floor(i / 9), x = -20 + c * 205 + (r % 2) * 90, y = -30 + r * 158, d = Math.hypot(x - 800, (y - 450) * 1.3) / 1000; return Object.assign(clump(leafR, i, x, y, 1e-3, rnd(i * 3.1) * 6, [8, 12, 16, .5]), { px: x, py: y, d, i, r0: rnd(i * 3.1) * 6 }); });
const under = new T.Mesh(quad, mat(white(), 'gfx')); under.material.uniforms.tint.value.set(.07, .17, .12); under.scale.set(W, H, 1); under.renderOrder = -50; leafS.add(under);
function leaves(t) { const on = t > 8.75 && t < 10.7; if (!on) return false; under.material.uniforms.op.value = ss(9.3, 9.52, t) * (1 - ss(9.66, 9.86, t));
  for (const c of curtain) { const a = lin(8.78 + (1 - Math.min(1, c.d)) * .42, 9.16 + (1 - Math.min(1, c.d)) * .42, tw(t, 24)), b = lin(9.7 + c.d * .3, 10.1 + c.d * .5, tw(t, 24)), u = pop(a) * (1 - b * b), dx = c.px - 800, dy = c.py - 450; c.visible = u > .01; c.k(1.5 * u); c.at(c.px + dx * b * b * .9, c.py + dy * b * b * .9, c.r0 + Math.sin(tw(t, 8) * 3 + c.i) * .04 + b); } return true; }
const bloomS = new T.Scene(), bloom = new T.Mesh(quad, mat(white(), 'gfx')); bloom.material.uniforms.tint.value.set(1, .955, .8); bloom.scale.set(W, H, 1); bloomS.add(bloom);

const dark = new T.Scene(); { const m = new T.Mesh(quad, mat(white(), 'gfx')); m.material.uniforms.tint.value.set(0, 0, 0); m.scale.set(W, H, 1); dark.add(m); }
const G = graphics({ over, C, S, signLine, truck, Q, logoAspect: LOGO });
R.info.autoReset = false; window.stats = () => ({ calls: R.info.render.calls, triangles: R.info.render.triangles, textures: R.info.memory.textures });
window.renderAt = (t, w) => { t = clamp(+t, 0, 30); camera(t); world(t); G.at(t, t); R.info.reset(); R.clear(); R.render(scene, cam); if (leaves(t)) R.render(leafS, ocam);
  const bl = .95 * ss(16.15, 16.7, t) * (1 - ss(16.78, 17.6, t)); if (bl > .004) { bloom.material.uniforms.op.value = bl; R.render(bloomS, ocam); } if (Q.get('graphics') !== '0') R.render(over, ocam);
  const f = Math.max(1 - lin(0, .2, t), lin(28.8, 29.8, t)); if (f > 0) { dark.children[0].material.uniforms.op.value = f; R.render(dark, ocam); } };

window.duration = 30; const size = () => { const w = innerWidth, h = innerHeight, k = Math.min(w / 16, h / 9); R.setPixelRatio(+(Q.get('dpr') || window.devicePixelRatio || 1)); R.setSize(Math.round(k * 16), Math.round(k * 9)); };
size(); window.warm = () => warmers(R); window.filmReady = loaded().then(() => { window.renderAt(+(Q.get('t') || 0)); });
await window.filmReady; addEventListener('resize', () => { size(); window.renderAt(window.now || 0); });
if (Q.get('play') !== null) { const a = performance.now(); (function f() { window.now = ((performance.now() - a) / 1000) % 30; window.renderAt(window.now); requestAnimationFrame(f); })(); }
