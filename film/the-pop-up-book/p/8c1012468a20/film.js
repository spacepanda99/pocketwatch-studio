// THE VIEW - renderAt(seconds) draws exactly that moment. Nothing here depends on playing in order.
import { T, clamp, lerp, ss, lin, pop, tw, rnd, kf, path, hex, index, setIndex, loaded, zones, Piece, group, layer, quad, mat, cut, letters, measure, tex, getJ, picture, font, warmers } from './engine.js';
import S from './settings.js';
import { graphics } from './gfx.js';
import { PaperTree } from './tree.js';
import { opening } from './opening.js';
import { popup, POP, CLOSE } from './popup.js';
const Q = new URLSearchParams(location.search), W = 1600, H = 900, deg = Math.PI / 180;
const [C, idx, TREE, CUTT, LITTLE] = await Promise.all([getJ(S.client), getJ('tex/index.json'), getJ(S.tree), getJ(S.cuttings), getJ(S.little)]); setIndex(idx);
await Promise.all([font('Lilita', 'lilita-one-latin-400-normal.woff2'), font('NunitoB', 'nunito-latin-900-normal.woff2')]);
const R = new T.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, preserveDrawingBuffer: true }); R.outputColorSpace = T.LinearSRGBColorSpace; R.autoClear = false; R.sortObjects = true;
const scene = new T.Scene(), over = new T.Scene(), cam = new T.PerspectiveCamera(43, 16 / 9, .05, 2000), ocam = new T.OrthographicCamera(0, W, 0, H, -10, 10);

for (const l of C.lines) { l.from -= C.lead || 0; l.to -= C.lead || 0; }   // client.json's spoken times count from the start of the book opening
/* ---------- time: the story keeps its own clock; the end card start and the crew stretch to fit the client's pitch ---------- */
const endAt = C.graphics.find(g => g.kind === 'end card').from, lastWord = Math.max(...C.lines.map(l => l.to));
const MAP = [[0, 0], [19.2, 19.2], [endAt - .6, 19.7], [endAt + .2, 20.5], [clamp(lastWord, endAt + 4, 27.3), 27], [30, 30]];
const story = t => { for (let i = 1; i < MAP.length; i++) if (t <= MAP[i][0]) return lerp(MAP[i - 1][1], MAP[i][1], lin(MAP[i - 1][0], MAP[i][0], t)); return 30; };

/* ---------- the world, back to front ---------- */
const E = 430, V = S.view, out = {};
const add = (d, name, o = {}, z) => { const g = layer(scene, d, z); return Object.assign(new Piece(g, name, o), { g }); };
// the view out of the window can be another kind of country (settings region): its own picture for a layer where it has one, else the film's
const SN = S.region.snow, RI = S.region.dir ? await getJ(S.region.dir + 'index.json') : {};
const own = (slot, name, o) => RI[slot] ? [slot, { ...o, rect: RI[slot], map: tex(S.region.dir + slot + '.webp') }] : [name, o];
const vw = (d, slot, name, o = {}) => add(d, ...own(slot, name, o));
out.sky = vw(900, 'sky', V.sky, { ext: E }); const sun = add(860, 'sun', {}); sun.g.ord = 0;
out.far2 = vw(330, 'far', V.far, { ext: E, x: 1600, y: -34, sx: -1, sh: [9, 14, 22, .26] }).rec(.55, '#9dc0d2', '#f3f8fa'); out.far = vw(260, 'far', V.far, { ext: E, sh: [9, 15, 24, .36] }).rec(.22, '#8fb4c8', '#f6fafb'); 
const clouds = [['cloud1', 420, 1], ['cloud2', 420, -.6], ['cloud3', 420, .7]].map(([n, d, v]) => Object.assign(add(d, n, { sh: [11, 16, 16, .36] }), { v }));
out.mid = vw(170, 'mid', V.mid, { ext: E, sh: [12, 16, 26, .46] });
const birds = [[1010, 122, 1], [1090, 92, .8]].map(([x, y, s], i) => { const g = group(layer(scene, 150), { x, y, s }); return { g, x, y, w1: new Piece(g, 'birdw1', {}), b: new Piece(g, 'birdb', {}), w2: new Piece(g, 'birdw2', {}) }; });
out.t3 = vw(134, 'trees2', V.trees2, { ext: E, x: 1600, y: -15, sx: -1, sh: [7, 9, 15, .34] }); out.t2 = vw(120, 'trees2', V.trees2, { ext: E, sh: [8, 10, 16, .4] }); out.t1 = vw(104, 'trees1', V.trees1, { ext: E, sh: [10, 13, 18, .46] }); out.lake = vw(90, 'water', V.water, { ext: E });
const roadFar = add(65.7, 'road_far', {}); roadFar.renderOrder = 0;
out.rf = roadFar; out.hb = vw(66, 'hills_back', 'hills_back', { ext: E, sh: [4, -8, 16, .4] }); roadFar.mesh.renderOrder = out.hb.mesh.renderOrder + .5;
out.hf = vw(50, 'hills_front', 'hills_front', { ext: E, sh: [5, -9, 16, .42] }); out.road = add(40, 'road', { ext: E, sh: [2, -7, 14, .34] });

/* truck: 1 unit = half a picture pixel at distance 40, its wheels at y=440 */
const TX = 1330, TY = 625; let truck;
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
  if (!small) { const lw = 114, lh = lw * 327 / 398; r.logo = new Piece(q, 'logo', { rect: [0, 0, lw, lh], map: tex(S.logoFolder + C.logo), x: 576, y: 205, sh: [1.6, 2.2, 2.2, .45], res: 3 }); }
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
const tG = layer(scene, 40), loader = person(tG, 2, 'b', .25), tidy = [person(tG, 0, 'a', .25), person(tG, 1, 'b', .25)];
truck = makeTruck(tG);

out.knoll = add(33, 'knoll', { ext: E, sh: [4, -9, 16, .4] }); const crawl = add(30.2, 'dot', { rect: [-160, -7, 320, 14], map: blob() });
const stump = add(27, 'stump', { x: 385, y: 632, s: .8 });
function blob() { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(4,22,28,1)'); g.addColorStop(.5, 'rgba(4,22,28,.55)'); g.addColorStop(1, 'rgba(4,22,28,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new T.CanvasTexture(c); t.premultiplyAlpha = true; return t; }

/* ---------- the tree ---------- */
// grown by ../tree-system: one skeleton, one seed, from the sapling of the first shot to the tree that hides the view
const base = { transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor };
const TR = layer(scene, 30), treeO = group(TR, { x: 1040, y: 602, s: S.treeSize }), tree = new PaperTree(treeO, TREE, { T, base, light: zones.out, ord: TR.ord, step: 1e-3 });
// slow and even, so the view goes bit by bit and is only gone at the end of the shot
const GROW = [[0, .098], [1.9, .104], [2.6, .14], [3.4, .205], [4.2, .285], [5.0, .375], [5.8, .485], [6.6, .62], [7.3, .77], [7.8, .9], [8.15, 1]];
// cut branches for the truck: every limb of this little skeleton is a branch of its own. 0-3 lie on the load, 4 and 5 are handed up
let lowT = 1e9; truck.g.traverse(o => { if (o.isMesh) lowT = Math.min(lowT, o.renderOrder); }); const pile = group(tG), heap = new PaperTree(pile, CUTT, { T, base, light: zones.out, ord: lowT - .4, step: 1e-3 }); heap.pose({ age: 1, cut: { 0: 1, 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 } }); heap.trunkMesh.m.visible = heap.discs.m.visible = false; heap.low.forEach((m, i) => { m.g.scale.set(.36, .36, 1); m.g.position.z = 0; });
const young2 = new PaperTree(group(layer(scene, 27), { x: 318, y: 618, s: .3 }), LITTLE, { T, base, light: zones.out, ord: stump.mesh.renderOrder + .2, step: 1e-3 }); young2.pose({ age: 1 });
// seasons: g green, a autumn, b bare, p blossom
const SEAS = [[0, 'g'], [3.55, 'a'], [4.3, 'b'], [5.0, 'p'], [5.6, 'g'], [6.15, 'a'], [6.65, 'b'], [7.05, 'p'], [7.4, 'g']];
const winter = t => Math.max(ss(4.35, 4.6, t) * (1 - ss(5.0, 5.3, t)), ss(6.7, 6.88, t) * (1 - ss(7.05, 7.25, t)));
const autumn = t => Math.max(ss(3.6, 3.85, t) * (1 - ss(4.4, 4.6, t)), ss(6.2, 6.35, t) * (1 - ss(6.7, 6.85, t)));
// the limbs the crew takes down: numbers count up the trunk
tree.pose({ age: 1 }); const CUTS = {}, limbs = {}, sideOf = k => tree.low[+k].dir[0] < 0 ? -1 : 1, cutT = S.limbs.map(String).sort((a, b) => sideOf(b) - sideOf(a) || a - b), nR = cutT.filter(k => sideOf(k) > 0).length, nL = cutT.length - nR; /* one side first, then the other: the climber changes sides once, when the last limb there is down */ cutT.forEach((k, i) => { CUTS[k] = i < nR ? 10.2 + .85 * i : lerp(nR ? 10.2 + .85 * nR + .1 : 10.2, 14.2, (i - nR) / Math.max(1, nL - 1)); const m = tree.low[+k]; limbs[k] = { m, side: m.dir[0] < 0 ? -1 : 1, px: 1040 + m.b.X * S.treeSize, py: 602 + m.b.Y * S.treeSize, x: 0, y: 0, rot: 0 }; });

/* ---------- things that drift: leaves, cotton snow, petals, chips ---------- */
const parts = layer(scene, 24), mk = (n, tx, f) => Array.from({ length: n }, (_, i) => { const p = new Piece(parts, f(i), { sh: [4, 6, 5, .2] }); p.i = i; return p; });
const leaves = mk(34, 0, i => 'leaf' + i % 2), flakes = mk(44, 0, i => 'flake' + i % 2), petals = mk(26, 0, i => 'petal');
leaves.forEach((p, i) => p.rec(.9, ...(i % 3 ? ['#a63c1c', '#f8b23a'] : ['#8e2f1f', '#ea6a34'])));
function drift(list, t, spans, y0, y1, sway, size) {
  const q = tw(t); for (const p of list) { let on = false; for (const [a, b] of spans) { const r = rnd(p.i * 3 + a), d = (b - a), u = (q - a - r * d * .55) / (d * .6); if (u > 0 && u < 1) { on = true; const x = 250 + rnd(p.i * 7 + b) * 1150; p.at(x + Math.sin(u * 6 + p.i) * sway, lerp(y0, y1, u), u * 5 + p.i); const f = Math.cos(u * 9 + p.i * 2); p.k(size * (.7 + rnd(p.i) * .6) * (sway > 30 ? Math.sign(f) * Math.max(.25, Math.abs(f)) : 1), size * (.7 + rnd(p.i) * .6)); } } p.visible = on; }
}

/* ---------- the crew ---------- */
const CG = layer(scene, 29), feet = [0, 1, 2, 3].map(() => new Piece(CG, 'dot', { rect: [-30, -5, 60, 10], map: blob() }));
function person(par, i, head, size) {
  const g = group(par, { s: size }), arm = () => { const u = new Piece(g, 'c_uarm', { tint: S.crew.sleeve }); u.f = new Piece(u, 'c_farm_' + head, { y: 72 }); return u; }, leg = () => { const h = new Piece(g, 'c_thigh', { y: -8 }); h.s2 = new Piece(h, 'c_shin', { y: 86 }); return h; };
  const P = { g, size }; P.la = arm(); P.saw = new Piece(P.la.f, 'c_saw', { y: 92, rot: Math.PI / 2 }); P.saw.visible = false; P.lb = leg(); P.la2 = leg(); P.head = new Piece(g, 'c_head_' + head, { y: -126, x: 4 }); P.helm = new Piece(P.head, 'c_helmet', { x: 2, y: -60, tint: S.crew.helmet[i] }); P.torso = new Piece(g, 'c_torso', { sh: [4, 5, 6, .35] }); P.ra = arm(); return P;
}
const ropeTex = tex('tex/rope.webp'); ropeTex.wrapT = T.RepeatWrapping;
function rope(par, w = 5) { const m = mat(ropeTex), g = quad.clone(), me = new T.Mesh(g, m); me.renderOrder = par.ord + .002; par.add(me); me.go = (x0, y0, x1, y1) => { const L = Math.hypot(x1 - x0, y1 - y0); me.position.set(x0, y0, 0); me.rotation.z = Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2; me.scale.set(w, L, 1); const r = L / (w * 4); g.attributes.uv.array.set([0, 0, 1, 0, 1, r, 0, r]); g.attributes.uv.needsUpdate = true; me.visible = L > 1; }; return me; }
const ropes = [4, 4, 4, 5, 4].map(w => rope(CG, w)), g1 = person(CG, 1, 'b', .5), climber = person(CG, 0, 'a', .46), g2 = person(CG, 2, 'a', .56);
const cones = [1140, 1392].map(x => new Piece(CG, 'cone', { x, y: 640, s: .42, sh: [3, 3, 4, .3] }));
const dust = Array.from({ length: 18 }, (_, i) => Object.assign(new Piece(CG, 'leaf' + i % 2, {}), { i }));
/** pose a jointed person: y = hips, or with ground = true y is where the lower foot stands. Angles: minus swings forward. Returns where the hands are. */
function setP(P, x, y, f, a, ground) {
  const c = Math.cos, n = Math.sin, z = P.size, ft = (l, k) => [-n(l) * 86 - n(l + k) * 128, -8 + c(l) * 86 + c(l + k) * 128], F = [ft(a.l1 || 0, a.k1 || 0), ft(a.l2 || 0, a.k2 || 0)]; if (ground) y -= Math.max(F[0][1], F[1][1]) * z;
  P.g.position.set(x, y, 0); P.g.scale.set(z * f, z, 1); P.torso.rotation.z = a.t || 0; P.head.rotation.z = a.h || 0; const sx = 126 * n(a.t || 0), sy = -126 * c(a.t || 0); P.head.position.set(sx + 4, sy, 0); for (const q of [P.la, P.ra]) q.position.set(sx, sy + 4, 0);
  P.la.rotation.z = a.la; P.la.f.rotation.z = a.lf || 0; P.ra.rotation.z = a.ra; P.ra.f.rotation.z = a.rf || 0; P.lb.rotation.z = a.l1 || 0; P.lb.s2.rotation.z = a.k1 || 0; P.la2.rotation.z = a.l2 || 0; P.la2.s2.rotation.z = a.k2 || 0;
  const hand = (u, v) => [x + f * z * (sx - n(u) * 72 - n(u + v) * 92), y + z * (sy + 4 + c(u) * 72 + c(u + v) * 92)]; return P.hands = { l: hand(a.la, a.lf || 0), r: hand(a.ra, a.rf || 0), hip: y, feet: F.map(q => [x + f * z * q[0], y + z * q[1]]) };
}

/* ---------- the room ---------- */
const FY = -4.33, gR = layer(scene, 11.64, 'room'), wall = new Piece(gR, 'wall', { ext: 500 }), glass = add(11.8, 'glass', {}, 'room'), frame = new Piece(gR, 'frame', { sh: [8, 10, 12, .45] }), marks = new Piece(gR, 'marks', { x: 330, y: 470 }), snowSill = add(11.9, 'snow_sill', {}, 'out');
glass.mesh.renderOrder = gR.ord - .2; snowSill.mesh.renderOrder = gR.ord - .1;
{ // the window's depth: real side faces of thick card
  const [x0, y0, x1, y1] = [207, 93, 1393, 648], s = .01164, z0 = -11.64, z1 = -12.0, X = x => (x - 800) * s, Y = y => -(y - 400) * s;
  for (const [a, b, sh] of [[[x0, y0], [x0, y1], .82], [[x1, y0], [x1, y1], 1.0], [[x0, y0], [x1, y0], .62], [[x0, y1], [x1, y1], 1.06]]) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([X(a[0]), Y(a[1]), z0, X(b[0]), Y(b[1]), z0, X(b[0]), Y(b[1]), z1, X(a[0]), Y(a[1]), z1], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([.3, .02, .6, .02, .6, .03, .3, .03], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); const m = mat(white(), 'room'); m.uniforms.tint.value.copy(hex('#efe6d2')).multiplyScalar(sh); const q = new T.Mesh(g, m); q.renderOrder = gR.ord - .05; scene.add(q); (out.rev ??= []).push(q); } }
/* The room's side walls: a paper wing hinged on each end of the window wall and running towards us past the edge of the picture, so the room is closed at the sides from every camera position. Same boards, skirting and cut top edge. */
for (const k of [-1, 1]) {
  const s = .01164, x0 = k * 697 * s, y0 = 354 * s, y1 = FY - .076, x1 = x0 + k * 1.75, z0 = -11.64, z1 = -3.4, len = Math.hypot(x1 - x0, z1 - z0) / s, g = new T.BufferGeometry(), a = 46 / 778.57;
  g.setAttribute('position', new T.Float32BufferAttribute([x0, y0, z0, x1, y0, z1, x1, y1, z1, x0, y1, z0], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 1 - a, len, 1 - a, len, 0, 0, 0], 2)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const m = mat(tex('tex/wall.webp'), 'room'); m.fragmentShader = m.fragmentShader.replace('vec4 c=texture2D(map,u,lod-.35);', `float w=u.x/136.8; vec4 c=textureGrad(map,vec2((1422.5+136.8*fract(w))/1600.,u.y),vec2(dFdx(u.x)/1600.,dFdx(u.y)),vec2(dFdy(u.x)/1600.,dFdy(u.y)));`)
    .replace('gl_FragColor=', `p*=${k < 0 ? '.80' : '1.10'}*(1.-.42*exp(-u.x/34.))*(1.-.25*smoothstep(60.,700.,u.x)); float cd=(1.-u.y)*778.57-46.+sin(u.x*.053)*.7; p=mix(p,vec3(.95,.91,.82),1.-smoothstep(3.2,4.4,cd)); gl_FragColor=`);
  const q = new T.Mesh(g, m); q.renderOrder = 9891.5; q.userData.at = 11.9; scene.add(q); out.rev.push(q);
}
function white() { const c = document.createElement('canvas'); c.width = c.height = 4; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 4, 4); const t = new T.CanvasTexture(c); t.premultiplyAlpha = true; return t; }
function floor(name, ord) { const [x0, y0, w, h] = index[name], nx = 14, ny = 22, p = [], u = [], ix = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const y = y0 + 33 + (h - 33) * j / ny, x = lerp(-420, 2020, i / nx), d = -FY / ((y - 400) * .001); p.push((x - 800) * d * .001, FY, -d); u.push((x - x0) / w, 1 - (y - y0) / h); if (i < nx && j < ny) { const k = j * (nx + 1) + i; ix.push(k, k + 1, k + nx + 2, k, k + nx + 2, k + nx + 1); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(ix); const m = new T.Mesh(g, mat(tex(`tex/${name}.webp`), 'room')); m.renderOrder = ord; scene.add(m); m.op = a => { m.material.uniforms.op.value = a; m.visible = a > .003; }; return m; }
const fDim = floor('floor_dim', 9890), fLit = floor('floor', 9891), bb = blob();
{ // pop-up version: the wall is trimmed to a sheet just bigger than the window, with a cut paper edge; the sheets that cross the spine keep their fold
  const px = (p, n, cut) => { const [x, y, w, h] = n, m = p.material || p.m; m.fragmentShader = m.fragmentShader.replace('if(c.a<.004) discard;', `vec2 q=vec2(${x.toFixed(2)}+u.x*${w.toFixed(2)},${y.toFixed(2)}+(1.-u.y)*${h.toFixed(2)}); float rim=0., crn=1.; ${cut ? 'q+=vec2(sin(q.y*.061)*.7+sin(q.y*.17)*.35,sin(q.x*.053)*.7); float side=700.-abs(q.x-800.); c*=smoothstep(0.,1.2,side); crn=1.-.34*exp(-max(side,0.)/26.); float cd=q.y-46.; c*=smoothstep(0.,1.2,cd); rim=1.-smoothstep(3.2,4.4,cd);' : ''} if(c.a<.004) discard;`).replace('gl_FragColor=', 'p=mix(p*crn,vec3(.95,.91,.82),rim); float fd=q.x-800.; p*=1.-.20*exp(-fd*fd/5.)+.07*exp(-(fd-5.)*(fd-5.)/14.); gl_FragColor='); m.needsUpdate = true; };
  px(wall, index.wall, 1); px(frame, index.frame, 0); for (const [f, n] of [[fDim, 'floor_dim'], [fLit, 'floor']]) px(f, index[n], 0); }

const bx = (n, d, sh) => { const g = layer(scene, d, 'room'), r = index[n], cx = r[0] + r[2] / 2, by = r[1] + r[3]; const s = new Piece(g, 'dot', { rect: [-r[2] * .62, -14, r[2] * 1.3, 34], map: bb, x: cx, y: by - 6 }), p = new Piece(g, n, { rect: [r[0] - cx, r[1] - by, r[2], r[3]], x: cx, y: by }); return { p, s, cx, by }; };
const boxes = { blank: bx('box_blank', 10.6), kitchen: bx('box_kitchen', 9.9), books: bx('box_books', 9.89), living: bx('box_living', 9.7), fragile: bx('box_fragile', 9.75) };
const PG = layer(scene, 10, 'room'), sit = {}; const foot = (x, y, w, o = .5) => new Piece(PG, 'dot', { rect: [-w / 2, -11, w, 22], map: bb, x, y });
const shM = foot(505, 872, 210), shW = foot(640, 874, 170), shK = foot(0, 0, 130), shD = foot(0, 0, 140);
const baby = new Piece(PG, 'baby', { x: 690, y: 532, s: .68 }), bEyes = new Piece(baby, 'babyeyes', { x: -2, y: -76 });
const cake = new Piece(layer(scene, 11.4, 'room'), 'cake', { x: 1006, y: 672, s: .82, sh: [4, 4, 6, .35] }), flames = [-26, 0, 26].map(x => new Piece(cake, 'flame', { x, y: -86 }));
function childP(n, head) { const g = group(PG), b = new Piece(g, n, {}), h = new Piece(g, head, { y: -224 }); return { g, b, h }; }
const dog = (() => { const g = group(PG), tail = new Piece(g, 'dogtail', { x: 44, y: -24 }), b = new Piece(g, 'dogbody', {}), h = new Piece(g, 'doghead', { y: -178 }); return { g, tail, b, h }; })();
const girl = childP('girl', 'girlhead'), hat = new Piece(girl.h, 'hat', { y: -84, s: .8 }), kid = childP('kid', 'kidhead');
const teen = group(PG), teenP = new Piece(teen, 'teen', { s: .98 }), bag = new Piece(teen, 'suitcase', { x: 88, y: 2, s: .72 });
function couple(a) { const m = group(PG), w = group(PG), A = { m, w }, M = group(m, { x: -505, y: -875 }), F = group(w, { x: -640, y: -875 }); const P = (g, n, px, py) => { const r = index[`${a}_${n}`]; return new Piece(g, `${a}_${n}`, { rect: [r[0] - px, r[1] - py, r[2], r[3]], x: px, y: py }); };
  A.body = P(M, 'man', 505, 600); if (a === 'o') A.bodyS = P(M, 'mansit', 505, 600); A.arm = P(M, 'manarm', 594, 452); A.head = P(M, 'manhead', 510, 418);
  A.wbody = P(F, 'woman', 640, 620); if (a === 'o') A.wbodyS = P(F, 'womansit', 640, 620); A.warm = P(F, 'womanarm', 610, 508); A.hugG = group(PG, { x: -505, y: -875 }); A.hug = P(A.hugG, 'hug', 600, 530); if (a === 'o') A.hold = P(A.hugG, 'hold', 610, 600); A.whead = P(group(w, { x: -640, y: -875 }), 'womanhead', 620, 486); return A; }
const young = couple('y'), blanket = new Piece(PG, 'blanket', { x: 676, y: 500, s: 1, sh: [3, 4, 5, .35] }), old = couple('o');
const chairs = [478, 672].map(x => ({ s: foot(x, 884, 230), p: new Piece(PG, 'chair', { x, y: 886, s: 1.08, sh: [5, 5, 8, .35] }), x }));

for (const o of [...truck.name, ...truck.small, ...truck.phone, ...truck.web, truck.logo]) o.userData.pop = 'sign'; for (const o of [pile, loader.g]) o.userData.pop = 'load'; out.road.userData.pop = 'road';   // sheets of their own when the book closes

/* ---------- camera: [time, x, y, forward, zoom, tilt] ---------- */
const CAM = [[0, 0, 0, -.75, 1.12, -2.5], [POP, 0, 0, -.75, 1.12, -2.5], [2.5, -.95, .03, -.35, 1.12, -2.55], [4.1, .95, .06, .7, 1.12, -2.75], [5.8, .1, .08, 1.6, 1.12, -2.6], [7.9, .35, .1, 2.5, 1.12, -2.4], [8.5, 1.6, .1, 6.5, 1.1, -2], [9.0, 4.2, 0, 11.7, 1.0, -1], [9.9, 9.2, -.5, 12.2, .8, 1.5], [11.6, 9.45, -.4, 12, .8, 6.2], [13.4, 9.5, -.4, 11.9, .8, 5.6], [14.9, 9.3, -.4, 12, .82, 1.5], [15.5, 8.6, -.4, 12.3, .84, -.4],
  [16.05, 4.3, -.2, 11.8, .95, -1.6], [16.35, 2.2, 0, 7.5, 1.05, -2.6], [16.85, .1, 0, 1.2, 1.12, -2.97], [17.4, -.45, 0, .2, 1.12, -2.97], [19.6, -.45, 0, .95, 1.12, -2.9], [19.92, 1.7, .5, 7.5, 1.12, -1.4], [20.1, 4.6, .6, 13, 1.12, .8], [20.45, 13.6, -2.6, 22.4, 1.12, .25], [20.85, 19.4, -4.2, 26.6, 1.12, 0], [21.35, 21.05, -4.58, 27.6, 1.12, 0], [27, 21.05, -4.6, 27.85, 1.12, 0], [28.4, 21.05, -4.58, 28.0, 1.12, 0], [30, 21.0, -3.6, 30.4, 1.12, -.5]];
function camera(t) { const g = i => path(t, CAM, i); cam.position.set(g(1), g(2), -g(3)); cam.fov = 2 * Math.atan(.45 / g(4)) / deg; cam.rotation.set(g(5) * deg, Math.atan(g(1) * .62 / 12) * (1 - ss(4.6, 7, t)), 0, 'YXZ'); cam.updateProjectionMatrix(); }
/* The first shot keeps the pop-up book's depth: hills, lake and trees stand nearer than in the rest of the film, spread between the window and the far mountains, so they slide past
   each other as the camera drifts. Each layer is scaled about the first camera position, so the first frame looks exactly the same. They ease back while the tree hides the view. */
const NEARER = [[33, 33], [40, 37], [50, 42], [66, 50], [90, 59], [104, 67], [120, 76], [134, 86], [150, 104], [170, 128], [260, 240], [330, 320], [420, 420], [900, 900]], lays = scene.children.filter(g => g.d > 33 && g.d < 420); let bookDepth = 0;
function spread(t) { const w = bookDepth * (1 - ss(5.8, 7.8, t)); for (const g of lays) { const D = lerp(g.d, kf(g.d, NEARER), w), k = (D + .75) / (g.d + .75), s = g.d * .001 * k; g.position.set(-800 * s, 400 * s, -D); g.scale.set(s, -s, s); } }

const dark = new T.Scene(); { const m = new T.Mesh(quad, mat(white(), 'gfx')); m.material.uniforms.tint.value.set(0, 0, 0); m.scale.set(W, H, 1); dark.add(m); }
/* ---------- one moment ---------- */
const LOAD = 21.75, LEAVE = 28.4, v3 = (...a) => new T.Vector3(...a), G = graphics({ over, C, S, signLine, truck, Q }), openLine = opening({ scene, C, winter: SN ? winter : () => 0 });
function world(t) {
  const q = tw(t), q8 = tw(t, 8), w = winter(q), au = autumn(q), room = t < 14 ? t < 9.05 : t > 15.85 && t < 20.1, inside = room;
  // light: a whole day passes while the crew works, and stops at golden hour
  const day = lin(9.6, 16, t), mix3 = (a, b, u) => v3(...a.map((x, i) => lerp(x, b[i], u))), N = [1, 1, 1], AM = [1.05, .97, .88], PM = [1.08, .97, .82];
  let L = t < 9 ? mix3(N, AM, ss(8.4, 9.6, t)) : t < 20.5 ? (day < .35 ? mix3(AM, [1.03, 1.02, 1], day / .35) : mix3([1.03, 1.02, 1], PM, ss(.45, 1, day))) : mix3(PM, [1.05, 1, .92], ss(20.4, 21, t));
  L.multiply(mix3(N, [.94, .99, 1.05], w * (SN ? 1 : .35) * (1 - ss(8, 9, t)))).multiply(mix3(N, [1.05, .98, .9], au)); zones.out.value.copy(L);
  const shade = ss(4.5, 8, t) * (t < 16 ? 1 : 0); zones.room.value.copy(t < 12 ? mix3(N, [.60, .68, .70], shade * (1 - .5 * w)) : mix3([1.05, .97, .87], [1.12, .995, .84], ss(16.6, 18.4, t)));
  sun.at(lerp(560, 1230, day), 400 - Math.sin(lerp(.28, 2.62, day) ) * 520, tw(t, 8) * .3); sun.visible = t > 9 && t < 17; sun.k(.8);
  // snow and autumn on the land
  for (const [k, a] of [['knoll', 1], ['hf', .95], ['hb', .8], ['road', .9], ['t1', .45], ['t2', .3], ['t3', .25]]) w > 0 ? (SN ? out[k].rec(w * a, '#8fb3c4', '#fcfdfb') : out[k].rec(w * a * .55, '#5f553f', '#c9bc93')) : au > 0 ? out[k].rec(au * .5 * a, '#6d5a2c', '#e0b04c') : k === 't3' ? out[k].rec(.38, '#5d979c', '#cfe5e2') : out[k].rec(0);
  clouds.forEach((c, i) => c.at(c.v * (q8 * 7 + ss(9.6, 16, t) * 160), Math.sin(q8 * .7 + i) * 2)); birds.forEach((b, i) => { const f = Math.sin(tw(t, 8) * 9 + i * 2) * .35; b.w1.rotation.z = f; b.w2.rotation.z = -f; b.g.position.set(b.x + q8 * 26 - (t > 9 ? 480 : 0), b.y - q8 * 5 + Math.sin(q8 + i) * 5 + (t > 9 ? 90 : 0), 0); });
  // sapling -> tree
  { let k = 0; for (let i = 0; i < SEAS.length; i++) if (q >= SEAS[i][0]) k = i; const season = k ? [SEAS[k - 1][1], SEAS[k][1], lin(0, .42, q - SEAS[k][0] + .08)] : ['g', 'g', 1], cut = {}; for (const c of cutT) if (q8 >= CUTS[c]) cut[c] = 1;
    tree.pose({ age: tw(kf(q8, GROW), 200), season, cut, snow: SN ? undefined : 0 }); treeO.rotation.z = Math.sin(q8 * 2.4) * .03 * (1 - ss(3, 4.4, t)); }
  const crewOn = t > 8.72 && t < 16.5;
  const still = t > 17.6 && t < 20 ? 0 : 1, relief = pop(lin(14.2, 14.9, q8)); for (const m of tree.limbs) { m.g.rotation.z = Math.sin(q8 * 1.7 + m.b.i) * .006 * still; m.g.visible = true; m.g.position.set(m.b.X, m.b.Y, 0); if (S.spring && S.spring[m.id]) m.g.rotation.z += S.spring[m.id] * relief; } // with the weight below gone, a limb lifts a little
  for (const c of cutT) { const l = limbs[c], g = l.m.g, u = q8 - CUTS[c], d = l.side; if (u < -.3) continue; let r = g.rotation.z, x = l.px, y = l.py; if (u >= -.3 && u < 0) r += Math.floor(q * 24) % 2 ? .008 : -.008;
    if (u >= 0 && d > 0) { const v = lin(.2, .74, u); r += .16 * pop(lin(0, .22, u)) + 1.0 * v; x = lerp(l.px, 1040 + 120, ss(0, 1, v)); y = l.py + 16 * pop(lin(0, .2, u)) + 900 * v * v; g.visible = u < .85; } // right side: let go quickly, so the name on the truck is never covered for long
    else if (u >= 0) { r += d * (.34 * pop(lin(0, .3, u)) + .5 * ss(.3, 1.05, u)) + Math.sin(u * 9) * .05 * lin(.2, .4, u); const k = ss(.32, 1.1, u); x = lerp(l.px, 1040 + d * 90, k); y = lerp(l.py + 14 * pop(lin(0, .2, u)), 540, k); y += ss(1.0, 1.7, u) * 460; g.visible = u < 1.95; }
    l.x = x; l.y = y; l.rot = r; g.rotation.z = r; g.position.set((x - 1040) / S.treeSize, (y - 602) / S.treeSize, 0); }
  drift(leaves, t, [[4.0, 4.9], [6.4, 7.0]], 120, 640, 46, 1.1); drift(flakes, t, SN ? [[4.4, 5.3], [6.7, 7.3]] : [], 60, 650, 12, .62); drift(petals, t, [[5.35, 6.1], [7.25, 7.9]], 120, 640, 50, 1);
  crawl.visible = t > 9; crawl.at(1040 + Math.cos(lerp(.25, 2.9, day)) * -120, 606, Math.cos(lerp(.25, 2.9, day)) * -.05); crawl.k(1, 1.6); crawl.op(.6); stump.visible = t > 5.4; young2.g.visible = stump.visible; if (stump.visible) young2.pose({ age: 1, season: winter(q) > .5 && t < 9 ? ['b', 'b', 1] : ['g', 'g', 1], snow: SN ? undefined : 0 }); stump.rec(w, '#8fb3c4', '#fcfdfb');
  // truck
  { const go = Math.max(0, t - LEAVE), x = 1150 * (1 - ss(8.65, 9.75, q)) + go * go * 800, roll = x / 25; truck.g.position.set(TX + x, TY, 0); truck.g.visible = t > 9 && x < 1800; truck.wheels.forEach(o => o.rotation.z = roll); const run = t < 9.6 || t > LEAVE - .15, spring = [9.75, LOAD + .55, LOAD + 2.75].reduce((a, k) => { const e = q - k; return e > 0 && e < 1.4 ? a + Math.sin(e * 15) * Math.exp(-e * 3.6) * 5.5 : a; }, 0); truck.body.position.y = spring + (run ? (Math.floor(t * 12) % 2 ? -1.6 : 0) : t > 27 && Math.floor(t * 12) % 2 ? -.5 : 0) /* engine idling */; truck.body.rotation.z = go ? -.012 * ss(0, .3, go) : spring * .0008;
    loadUp(t, q, go > 0 || t < 20.6 ? x : 0);
    }
  // crew
  CG.visible = crewOn; if (crewOn) crew(t, q8);
  // room
  glass.visible = false; for (const o of [wall, frame, fDim, fLit, PG, marks, ...out.rev, ...Object.values(boxes).flatMap(b => [b.p, b.s])]) o.visible = inside; cake.visible = false; snowSill.visible = SN && inside && w > .02; snowSill.op(w);
  if (inside) family(t, q);
}
/** the last branch goes in the box, the truck rocks on its springs, he waves */
function loadUp(t, q, dx) {
  const on = t > 16.1; pile.visible = on; loader.g.visible = on && q < 28.2; tidyUp(t, q); if (!on) return; const second = q >= LOAD + 1, e = q - LOAD - (second ? 2.2 : 0), u0 = lin(-.35, .5, e), lift = second ? lin(-1.2, -.5, e) : 1, u = second && e < -.35 ? 1 - lift : u0, busy = q < LOAD + 2.75, st = Math.floor(q * 8) % 2 ? 1 : -1, X = 1212 + dx, x = X - 34, up = ss(19.95, 20.3, q), rise = (a, b) => 70 * (1 - pop(lin(a, b, q))), wave = q > 25.2 && (q < 26.4 || q > 27.2);
  setP(loader, x, 476 + 78 * ss(27.8, 28.15, q) - (u0 > 0 && u0 < 1 ? 3 : 0), 1, wave ? { t: -.04, h: .05, la: -2.45, lf: -.1 + st * .3, ra: -.5, rf: -1.3 } : q < 20.3 ? { t: lerp(.2 + st * .04, .1, up), h: lerp(.2, .08, up), la: lerp(-1 + st * .16, -2.2, up), lf: lerp(-.8, -.3, up), ra: lerp(-1.1 - st * .16, -2.4, up), rf: lerp(-.7, -.25, up) } : busy ? { t: .1 + .2 * u, h: .08, la: lerp(-2.2, -1.1, u), lf: -.3, ra: lerp(-2.4, -1.2, u), rf: -.25 } : { t: .02, h: .1, la: -.9 - st * .12, lf: -1.5, ra: -.9 + st * .12, rf: -1.5 });
  const lay = (k, x, y, r, v = true) => { const g = heap.low[k].g; g.visible = v; g.position.set(x + dx, y, 0); g.rotation.z = r; }, by = 484 + truck.body.position.y * .5;
  lay(0, 1262, by + rise(16.6, 17), -.38, q > 16.6); lay(1, 1340, by - 2 + rise(17.5, 17.9), -2.72, q > 17.5); lay(2, 1284, by + rise(18.5, 18.9), -.62, q > 18.5);
  { const a = tidy[0].hands, v = ss(19.45, 19.95, q), hx = q < 18.15 || !a ? 772 : a.l[0], hy = q < 18.15 || !a ? 612 : a.l[1]; lay(3, lerp(hx, 1326, v), lerp(hy, by + 2, v) - 60 * Math.sin(v * Math.PI), lerp(-3.0, -2.35, v)); } // the last one is dragged over from the tree
  const k = second ? 5 : 4, sh = e < -.35 && lift === 1 ? st * 1.5 : 0; lay(9 - k, 0, 0, 0, false); lay(k, 1210 + 14 * u * u, lerp(434, 488, u * u) + sh + 80 * (1 - up), lerp(-.62, -.12, u), q > 19.95 && busy && u0 < 1 && lift > 0);
}
/** seen through the window while the family sits down: one rakes, one drags the last branch over, then both go round the back of the truck */
const rake = [rope(tG, 3.2), rope(tG, 5)], litter = Array.from({ length: 12 }, (_, i) => Object.assign(new Piece(tG, 'leaf' + i % 2, {}), { i }));
function tidyUp(t, q) {
  const on = t > 16.3 && t < 20.3, [A, B] = tidy; for (const o of [A.g, B.g, ...rake, ...litter]) o.visible = on; if (!on) return;
  const st = Math.sin(q * 5.2), G0 = 622, HID = 1200, step = (f, back) => { const s = Math.sin(q * 13) * .46; return { t: back ? .2 : .08, h: 0, la: back ? .75 : -s * .8, lf: back ? -.1 : -.4, ra: s * .8, rf: -.4, l1: s, k1: Math.max(0, s), l2: -s, k2: Math.max(0, -s) }; };
  const go = (P, x, f, a) => { setP(P, x, G0 - 26 * lin(1120, 1190, x), f, a, true); P.g.visible = x < HID - 2; };
  // the climber: out from behind the truck, picks up the branch, drags it back
  if (q < 17.6) go(A, lerp(HID, 786, lin(16.4, 17.6, q)), -1, step()); else if (q < 18.15) go(A, 786, -1, { t: .75 * pop(lin(17.6, 17.85, q)), h: -.2, la: -.6, lf: -.1, ra: -.7, rf: -.1, l1: -.35, k1: .5, l2: .25, k2: .35 }); else go(A, lerp(790, HID, lin(18.15, 19.9, q)), 1, step(1, q < 19.5));
  // the raker
  let h = null; if (q < 17.3) go(B, lerp(HID, 850, lin(16.3, 17.3, q)), -1, step()); else if (q < 19.05) { go(B, 850, -1, { t: .22 + st * .06, h: .1, la: -.95 - st * .16, lf: -.35, ra: -.35 - st * .2, rf: -.9, l1: -.28, k1: .1, l2: .24, k2: .1 }); h = B.hands; } else go(B, lerp(850, HID, lin(19.05, 20.05, q)), 1, step());
  const g = B.hands, tx = h ? h.l[0] - 26 - st * 7 : 0; if (h) { rake[0].go(h.r[0] + 5, h.r[1] - 8, tx, G0); rake[1].go(tx - 8, G0 + 1, tx + 8, G0 + 1); } else { rake[0].go(g.r[0] - 34, g.r[1] - 12, g.r[0] + 34, g.r[1] + 4); rake[1].go(g.r[0] - 35, g.r[1] - 19, g.r[0] - 33, g.r[1] - 5); rake.forEach(o => { o.visible = B.g.visible; }); }
  const u = ss(17.3, 19.0, q); for (const p of litter) { p.at(lerp(760 + rnd(p.i * 3) * 120, 806 + (rnd(p.i * 5) - .5) * 26, u), G0 + 2 - u * rnd(p.i * 7) * 9 + (rnd(p.i * 9) - .5) * 5, p.i * 1.3); p.k(.26); }
}
function crew(t, q) {
  const n = cutT.length, at = k => limbs[k].py + 98; const gap = i => i < n - 1 && CUTS[cutT[i + 1]] - CUTS[cutT[i]] < .6, tail = i => gap(i) ? .04 : .22; let i = 0; while (i < n && q > CUTS[cutT[i]] + tail(i)) i++; const k = Math.min(i, n - 1), tgt = limbs[cutT[k]], from = i ? at(cutT[i - 1]) : 535, a = i ? CUTS[cutT[i - 1]] + tail(i - 1) : 9.4, b = CUTS[cutT[k]] - (i && gap(i - 1) ? .24 : .36), u = i >= n ? 0 : lin(a, b, q), sPrev = i ? limbs[cutT[i - 1]].side : tgt.side, side = u < .8 ? sPrev : tgt.side, sw = u >= 1 && i < n, y = i >= n ? from + ss(CUTS[cutT[n - 1]] + .4, 15.7, q) * 230 : lerp(from, at(cutT[k]), u);
  const st = Math.floor(q * 8) % 2 ? 1 : -1, cx = 1040 - lerp(sPrev, tgt.side, ss(.62, .98, u)) * 62, f = side, inn = 1 - ss(8.75, 9.55, q), sq = Math.sin(q * 14) * .5, WALK = { t: .08, h: 0, la: -sq * .8, lf: -.4, ra: sq * .8, rf: -.4, l1: sq, k1: Math.max(0, sq), l2: -sq, k2: Math.max(0, -sq) }, wi = 1 - ss(8.75, 9.4, q); const off = lin(15.7, 16.42, q); if (q < 9.4) setP(climber, cx + 520 * wi, 622, -1, WALK, true); else if (off > 0) setP(climber, cx + 560 * off, 626, 1, WALK, true); else setP(climber, cx, y, f, sw ? { t: .1, h: -.22, la: -2.0, lf: -.14 + st * .03, ra: -1.75, rf: -.5, l1: -1.0, k1: .8, l2: -.6, k2: .5 } : { t: .06, h: -.2, la: i ? -2.3 - st * .28 : -2.5 - st * .3, lf: -.4, ra: -2.3 + st * .3, rf: -.5, l1: -.95 + st * .25, k1: .95, l2: -.65 - st * .25, k2: .8 });
  climber.saw.visible = sw;
  { const hd = off > 0 ? climber.hands : null, cxn = cx + 560 * off; cones.forEach((c, j) => { const at = [1140, 1392][j]; if (hd && cxn > at - 14) c.at(hd[j ? 'l' : 'r'][0], hd[j ? 'l' : 'r'][1] + 22); else c.at(at, 640); }); } // he picks the cones up on his way to the truck
  const up = lin(15.6, 15.95, q), g1off = lin(15.3, 15.8, q), g2off = lin(15.15, 15.65, q); ropes[0].go(cx - f * 6, -200, cx + f * 1, lerp(y - 14, -190, up)); /* his line is pulled up as he walks off */ ropes[3].go(cx + f * 6, y - 10, 1040 + f * 34, y - 26); if (off > 0) ropes[3].go(-900, -900, -901, -901);
  let low = null; for (const c of cutT) { const e = q - CUTS[c]; if (e >= 0 && e < (limbs[c].side > 0 ? .8 : 1.6)) low = limbs[c]; } const pull = low ? 1 : 0;
  const h1 = setP(g1, 1540 + 540 * inn + 600 * g1off, 640, g1off > 0 ? 1 : -1, inn > 0 || g1off > 0 ? WALK : { t: (pull ? -.34 : -.12) + st * .04 * pull, h: -.2, la: -1.5 - st * .22 * pull, lf: -.45, ra: -1.15 + st * .22 * pull, rf: -.75, l1: -.55, k1: .12, l2: .16, k2: .3 }, true);
  for (const j of [0, 2, 3, 4]) ropes[j].visible = q >= 9.55 && (j === 3 || (j ? !g1off : up < 1)); if (q >= 9.55) ropes[2].go(1062, 0, ...h1.l); if (q >= 9.55) ropes[4].go(...h1.r, h1.r[0] + 26, 640); if (low) { const L = low, r = L.rot; ropes[1].go(L.side < 0 ? 858 : 1048, 0, L.x + L.side * 100 * Math.cos(r), L.y + L.side * 100 * Math.sin(r) - 6); } else ropes[1].visible = false;
  // the third one: sets out the cone, watches, waves at the house
  const gx = 1650 + 560 * inn + 600 * g2off; let p;
  if (inn > 0 || g2off > 0) p = WALK; else if (q < 10.35) p = { t: .62, h: -.1, la: -.75, lf: -.35 + st * .08, ra: -.55, rf: -.3 + st * .08, l1: -1.45, k1: 1.5, l2: .12, k2: 1.35 };   else if (q > 14.7) p = { t: -.05, h: -.12, la: .55, lf: -1.75, ra: -2.8, rf: st * .32, l1: -.12, k1: 0, l2: .12, k2: 0 }; else p = { t: -.07, h: -.32, la: .6, lf: -1.8, ra: q > 12.9 ? -2.0 : .5, rf: q > 12.9 ? -1.35 : -1.75, l1: -.14, k1: 0, l2: .14, k2: 0 };
  const h2 = setP(g2, gx, 664, g2off > 0 ? 1 : -1, p, true);
  [...h1.feet, ...h2.feet].forEach((o, j) => { feet[j].at(o[0] + (j < 2 ? -6 : -7), Math.min(o[1] + 2, j < 2 ? 641 : 665)); feet[j].op(.75 * (1 - lin(4, 40, (j < 2 ? 640 : 664) - o[1]))); }); cones[1].visible = true;
  for (const p of dust) { const c = cutT[p.i % n], e = q - CUTS[c] - rnd(p.i) * .3, L = limbs[c]; p.visible = e > 0 && e < 1; if (p.visible) { p.at(L.px + L.side * (30 + rnd(p.i * 5) * 240) + Math.sin(e * 7 + p.i) * 20, L.py + e * e * 330 + 30, e * 6 + p.i); p.k(.7); } }
}
function family(t, q) {
  const yng = t < 9, moving = q < 3.2, late = t > 12; fLit.op(late ? 1 : 1 - .92 * ss(4, 7.6, t)); fLit.material.uniforms.tint.value.set(1, 1, 1);
  if (late) fLit.material.uniforms.tint.value.set(1.06, 1, .9);
  // boxes: set down, then unpacked one by one
  const gone = { fragile: 2.3, books: 2.42, living: 2.55, kitchen: 2.68, blank: 2.8 };
  for (const k in boxes) { const b = boxes[k], u = pop(1 - lin(gone[k], gone[k] + .3, q)), vis = !late && q < gone[k] + .3; b.p.visible = b.s.visible = vis; b.p.k(1, u); b.p.at(b.cx, b.by, 0); b.s.op(.6 * u); }
  boxes.fragile.s.position.x = boxes.fragile.cx + 60 * (1 - lin(.15, .8, q));
  if (q < 1.2) { const u = lin(0, .55, q), y = -120 * (1 - ss(0, 1, u)); boxes.books.p.at(boxes.books.cx + 36 * (1 - u), boxes.books.by + y, -.10 * (1 - u)); boxes.books.p.k(1, q > .5 && q < .68 ? .94 : 1); const v = lin(.15, .8, q); boxes.fragile.p.at(boxes.fragile.cx + 60 * (1 - v), boxes.fragile.by, .05 * Math.sin(v * 12) * (1 - v)); }
  marks.visible = t > 5.4;
  // couple
  const turn = lin(6.75, 7.05, q), ry = turn < .5 ? turn * Math.PI : (turn - 1) * Math.PI, isOld = turn >= .5; young.m.visible = young.w.visible = young.hugG.visible = !isOld; old.m.visible = old.w.visible = old.hugG.visible = isOld; const A = isOld ? old : young;
  const come = ss(.75, 1.5, q), hug = late ? 1 - lin(17.55, 17.7, q) : lin(1.5, 1.75, q), hop = Math.abs(Math.sin(come * Math.PI * 3)) * 7 * (come > 0 && come < 1), breathe = t > 17.5 ? 0 : Math.sin(q * 2.2) * .003, sd = late ? ss(17.7, 18.25, q) : 0, rest = late ? ss(18.55, 18.95, q) : 0, dx = -70 * (1 - come);
  const wdx = 95 * (1 - come); A.m.position.set(505 + dx - 27 * sd, 875 - hop + 140 * sd, 0); A.w.position.set(640 + wdx + 32 * sd, 875 - hop * .8 + 128 * sd, 0); A.m.rotation.y = A.w.rotation.y = ry; A.hugG.rotation.y = 0; A.m.scale.set(1, 1 + breathe, 1); A.w.scale.set(1, 1 + breathe, 1);
  const bend = q < .6 ? (1 - lin(.35, .6, q)) : 0; A.m.rotation.z = -.10 * bend; A.w.rotation.z = q < .9 ? .05 * (1 - lin(.6, .9, q)) : -.045 * rest;
  const near = late ? 1 : lin(1.75, 2.1, q); A.head.rotation.z = lerp(0, .05, near) + (q < .7 ? -.2 : 0) + (q > 6.9 && q < 7.5 ? .22 : 0); A.whead.rotation.z = lerp(.14, 0, near) + (q > 6.9 && q < 7.5 ? .25 : 0) - .30 * rest; A.whead.position.set(620 - 26 * rest, 486 + 9 * rest, 0); if (late) A.head.rotation.z = lerp(.05, .13, ss(18.75, 19.05, q));
  A.hug.op(hug > .5 && Math.abs(ry) < .3 ? 1 : 0); A.hug.k(lerp(.8, 1, lin(.5, 1, hug)), 1); A.arm.visible = A.warm.visible = hug <= .5 && sd === 0; A.arm.rotation.z = -.15 * bend; const op0 = sd > .3; if (isOld) { A.bodyS.visible = A.wbodyS.visible = op0; A.body.visible = A.wbody.visible = !op0; A.hold.op(sd >= 1 && q > 18.35 ? 1 : 0); A.hold.position.set(613, 758, 0); if (op0 && q <= 18.35) A.arm.visible = A.warm.visible = true; }
  shM.at(505 + dx, 872); shW.at(640 + wdx, 874); shM.op(sd ? 0 : .7); shW.op(sd ? 0 : .7); for (const c of chairs) c.p.visible = c.s.visible = late;
  // flashes of the years
  { const up = pop(lin(3.3, 3.55, q)) * (1 - lin(4.75, 4.95, q)); baby.visible = blanket.visible = q > 3.3 && q < 4.95; baby.at(702, 520 + 84 * (1 - up), .12 + Math.sin(q * 6) * .05); baby.k(.74); blanket.at(686, 503, -.1); blanket.k(.62, .5 * clamp(up, .02, 1.1)); bEyes.visible = !(q > 3.95 && q < 4.07); }
  const gr = kf(q, [[4.25, .42], [5.2, .72], [6, .95]]), dv = (q > 4.1 && q < 7.55); dog.g.visible = shD.visible = dv || late; if (late) { dog.g.position.set(1010, 868, 0); dog.g.scale.set(.86, .86, 1); } else { const e = lin(4.1, 4.5, q), xo = q > 7.0 ? 600 * ss(7.0, 7.55, q) : 0; dog.g.position.set(lerp(1500, 1105, e) + xo, 866 - Math.abs(Math.sin(q * 11)) * 26 * (e < 1 ? 1 : q < 4.9 ? .6 : xo ? .8 : 0), 0); dog.g.scale.set(gr, gr, 1); } dog.tail.rotation.z = Math.sin(q * 16) * .3 * (t > 18.4 ? .3 : 1); dog.h.rotation.z = q > 5 ? .1 * Math.sin(q * 3) : 0; shD.at(dog.g.position.x, 868); shD.op(.55);
  const gv = q > 5.05 && q < 6.75, g = girl; g.g.visible = gv; const gs = kf(q, [[5.05, .72], [6.0, .80], [6.2, .98], [6.7, 1.05]]); hat.visible = q < 6.1; if (gv) { const j = q > 5.6 && q < 6 ? Math.abs(Math.sin((q - 5.6) * 16)) * 22 : 0, a = pop(lin(5.05, 5.3, q)); g.g.position.set(940, 866 - j, 0); g.g.scale.set(gs * a, gs * a, 1); g.h.rotation.z = q < 5.6 ? 0 : .1 * Math.sin(q * 9); }
  cake.visible = q > 5.0 && q < 6.2; cake.k(.82, .82 * pop(lin(5.0, 5.25, q)) * (1 - lin(6.05, 6.2, q))); flames.forEach((f, i) => { f.visible = q < 5.62; f.k(1, 1 + .2 * Math.sin(q * 30 + i * 2)); });
  shK.visible = gv || late; shK.at(late ? 880 : 940, 868); shK.op(.55);
  const tv = !late && q > 6.6 && q < 7.75; teen.visible = tv; if (tv) { const x = kf(q, [[6.6, 860], [6.85, 860], [7.0, 960], [7.2, 960], [7.7, 1750]]), mv = q > 7.2 || (q > 6.85 && q < 7); teen.position.set(x, 872 - (mv ? Math.abs(Math.sin(q * 14)) * 12 : 0), 0); teen.rotation.z = mv ? Math.sin(q * 14) * .03 : 0; const a = pop(lin(6.6, 6.8, q)); teen.scale.set(a, a, 1); }
  kid.g.visible = late; if (late) { const j = q > 16.6 && q < 17.5 ? Math.abs(Math.sin((q - 16.6) * 10)) * 20 : 0; kid.g.position.set(880, 866 - j, 0); kid.g.scale.set(1, 1, 1); kid.h.rotation.z = t < 17.8 ? .08 * Math.sin(q * 6) : -.10; }
}
/** the exact picture at t seconds */
window.renderAt = (t, w) => { t = clamp(+t, 0, 30); const s = story(t); camera(s); spread(s); world(s); openLine(Q.get('graphics') === '0' ? 99 : t); G.at(t, s); R.clear(); R.render(scene, cam); if (Q.get('graphics') !== '0') R.render(over, ocam); const f = lin(28.8, 29.8, t); if (f > 0) { dark.children[0].material.uniforms.op.value = f; R.render(dark, ocam); } };
window.duration = 30; const size = () => { const w = innerWidth, h = innerHeight, k = Math.min(w / 16, h / 9); R.setPixelRatio(+(Q.get('dpr') || window.devicePixelRatio || 1)); R.setSize(Math.round(k * 16), Math.round(k * 9)); };
size(); window.warm = () => warmers(R); const filmAt = window.renderAt, SHUT = 27.75; let P;   // SHUT: the book starts to close here, with the truck and its phone number still on the page
/* The film's clock runs from the very start: the music plays while the book opens, and the voice and falling words begin at POP, when it is fully open. */
 window.renderAt = t => { t = +t; if (P && t < POP) P.draw(t); else if (P && t >= SHUT) P.close(t - SHUT); else filmAt(clamp(t, 0, SHUT)); }; window.duration = 30;
window.filmReady = Promise.all([loaded(), ...['book_leather_c', 'book_leather_n', 'book_leather_o', 'book_spine_c', 'book_spine_n', 'book_spine_o'].map(async n => [n, await picture(`tex/${n}.webp`)])]).then(([, ...a]) => { openLine.off = true; filmAt(POP); P = popup({ R, scene, cam, art: Object.fromEntries(a) }); openLine.off = false; filmAt(SHUT); P.last(); P.close(.5); bookDepth = 1; window.renderAt(+(Q.get('t') || 0)); });
await window.filmReady; addEventListener('resize', () => { size(); window.renderAt(window.now || 0); });
if (Q.get('sheet')) { const [tt, cw, cols] = [Q.get('sheet').split('_').map(Number), +(Q.get('w') || 480), +(Q.get('cols') || 3)], ch = cw * 9 / 16, c = document.createElement('canvas'); c.width = cw * Math.min(cols, tt.length); c.height = ch * Math.ceil(tt.length / cols); const x = c.getContext('2d'); R.setPixelRatio(1); R.setSize(cw, ch);
  tt.forEach((t, i) => { window.renderAt(t); x.drawImage(R.domElement, (i % cols) * cw, Math.floor(i / cols) * ch, cw, ch); x.font = '15px sans-serif'; x.fillStyle = '#fff'; x.strokeText(t, (i % cols) * cw + 6, Math.floor(i / cols) * ch + 17); x.fillText(t, (i % cols) * cw + 6, Math.floor(i / cols) * ch + 17); }); await fetch('/save', { method: 'POST', body: c.toDataURL('image/jpeg', .86) }); }
else if (Q.get('play') !== null) { const a = performance.now(); (function f() { window.now = ((performance.now() - a) / 1000) % window.duration; window.renderAt(window.now); requestAnimationFrame(f); })(); }
