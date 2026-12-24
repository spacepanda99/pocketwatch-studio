// The sunny room: a window seat, the light that lives in it, and the leaves that slowly take it away.
import { Piece, group, layer, zones, cut, rnd, ss, lin, lerp, clamp, tw, pop, hex } from './engine.js';
import { art, head, sitter, book } from './people.js';
export const WIN = [370, 120, 860, 440];   // the window opening on the wall's layer: x, y, width, height
const RR = (z, x, y, w, h, r) => { z.beginPath(); z.roundRect(x, y, w, h, r); };
const fillR = (z, c, x, y, w, h, r = 0) => { z.fillStyle = c; RR(z, x, y, w, h, r); z.fill(); };

/** a clump of paper leaves; three shapes shared by every clump in the film */
const LEAF = [0, 1, 2].map(k => cut(z => { const G = [['#2f6f3c', '#3f8a46', '#5aa651'], ['#2a6538', '#397d3f', '#4e9a49'], ['#37793d', '#4a9447', '#6db457']][k];
  for (let i = 0; i < 46; i++) { const a = rnd(i * 3.7 + k * 91) * 6.283, r = Math.sqrt(rnd(i * 1.9 + k * 17)) * 96 * (1 - i / 90), x = 150 + Math.cos(a) * r * 1.12, y = 130 + Math.sin(a) * r * .9, s = 25 + rnd(i * 7.1 + k) * 13, t = a + (rnd(i * 2.3) - .5) * 1.3; z.save(); z.translate(x, y); z.rotate(t);
    z.shadowColor = 'rgba(8,34,22,.5)'; z.shadowBlur = 6; z.shadowOffsetX = 2; z.shadowOffsetY = 3; z.fillStyle = G[i % 3]; z.beginPath(); z.moveTo(-s * .55, 0); z.quadraticCurveTo(0, -s * .62, s, 0); z.quadraticCurveTo(0, s * .62, -s * .55, 0); z.fill(); z.shadowColor = 'transparent'; z.strokeStyle = 'rgba(255,255,220,.22)'; z.lineWidth = 1.6; z.beginPath(); z.moveTo(-s * .4, 0); z.lineTo(s * .75, 0); z.stroke(); z.restore(); } }, 300, 260, 1.5, { edge: 1 }));
export const clump = (par, k, x, y, s, rot = 0, sh = [5, 8, 12, .34]) => new Piece(par, 'leaves', { rect: [-150, -130, 300, 260], map: LEAF[k % 3].map, x, y, s, rot, sh, res: 1.5 });
/** a soft slanting shaft of light, w wide at the top and w2 at the foot */
export const shaft = (par, x, y, w, w2, dx, h, a = 1, o = {}) => { const X0 = Math.min(0, dx) - 30, X1 = Math.max(w, dx + w2) + 30; return art(par, X0, 0, X1 - X0, h, z => { const g = z.createLinearGradient(0, 0, 0, h); g.addColorStop(0, `rgba(255,238,178,${.62 * a})`); g.addColorStop(.7, `rgba(255,232,160,${.34 * a})`); g.addColorStop(1, 'rgba(255,230,150,0)'); z.filter = 'blur(7px)'; z.fillStyle = g; z.beginPath(); z.moveTo(0, 0); z.lineTo(w, 0); z.lineTo(dx + w2, h); z.lineTo(dx, h); z.fill(); }, { x, y, res: .5, edge: 0, grain: 0, sh: null, ...o }); };

export function makeRoom(scene, blob) {
  const L = d => { const g = layer(scene, d, 'room'); all.push(g); return g; }, all = [], [wx, wy, ww, wh] = WIN, r = { all };
  // ---- the leaves outside the glass
  const lay = [14.6, 13.9, 13.2].map(d => { const g = layer(scene, d, 'out'); all.push(g); return g; });
  r.leaves = []; for (let j = 0; j < 6; j++) for (let i = 0; i < 8; i++) { const n = j * 8 + i, x = wx - 30 + (i + .5 + (rnd(n * 3.1) - .5) * .7) * (ww + 60) / 8, y = wy - 20 + (j + .5 + (rnd(n * 5.3) - .5) * .7) * (wh + 30) / 6, k = n % 3, d = [14.6, 13.9, 13.2][k], f = d / 12;
    const cx = Math.abs(i - 3.5) / 3.5, top = 1 - j / 5, p = clamp(1 - (cx * .55 + top * .6) + rnd(n) * .16, 0, 1), c = clump(lay[k], n, 800 + (x - 800) / f * 1.02, 400 + (y - 400) / f * 1.02, 1e-4, rnd(n * 2.2) * 6); r.leaves.push(Object.assign(c, { p, n, size: .5 + rnd(n * 8.1) * .2, keep: j === 0 && (i < 2 || i > 5) || (j === 1 && (i === 0 || i === 7)) })); }
  // ---- wall and window
  const gW = L(12), wall = art(gW, -500, -400, 2600, 1700, z => { z.fillStyle = '#f1cd7e'; z.fillRect(-500, -400, 2600, 1700); for (let x = -500; x < 2100; x += 64) { z.fillStyle = 'rgba(255,240,196,.5)'; z.fillRect(x, -400, 24, 1700); }
    for (let i = 0; i < 42; i++) for (let j = 0; j < 26; j++) { const x = -456 + i * 64, y = -380 + j * 64 + (i % 2) * 32; z.fillStyle = '#e08a5a'; for (let a = 0; a < 5; a++) { z.beginPath(); z.arc(x + Math.cos(a * 1.257) * 4, y + Math.sin(a * 1.257) * 4, 2.8, 0, 7); z.fill(); } z.fillStyle = '#fff3cf'; z.beginPath(); z.arc(x, y, 2.4, 0, 7); z.fill(); }
    z.clearRect(wx, wy, ww, wh); }, { res: .95, edge: 0, sh: [6, 9, 16, .45] });
  const gF = L(11.97); r.frame = art(gF, wx - 34, wy - 40, ww + 68, wh + 74, z => { z.fillStyle = '#fbf3df'; z.beginPath(); z.rect(wx - 26, wy - 30, ww + 52, wh + 52); z.rect(wx, wy, ww, wh); z.fill('evenodd'); for (const k of [1, 2]) z.fillRect(wx + ww * k / 3 - 8, wy, 16, wh); z.fillRect(wx, wy + 132, ww, 10); z.fillStyle = '#efe2c4'; z.fillRect(wx - 34, wy - 40, ww + 68, 14); z.fillStyle = 'rgba(120,90,50,.16)'; for (const k of [1, 2]) z.fillRect(wx + ww * k / 3 + 5, wy, 3, wh); }, { res: 1.6, sh: [4, 6, 9, .42] });
  const gS = L(11.94); art(gS, wx - 60, 556, ww + 120, 26, z => fillR(z, '#fdf6e4', wx - 54, 560, ww + 108, 17, 4), { res: 1.6, sh: [2, 6, 9, .4] });
  // ---- curtains, tied back
  for (const f of [-1, 1]) { const g = L(11.9); art(g, -90, 70, 180, 540, z => { const e = z => { z.beginPath(); z.moveTo(-64, 84); z.lineTo(66, 84); z.quadraticCurveTo(52, 300, -14, 400); z.quadraticCurveTo(-4, 500, 10, 592); z.lineTo(-64, 592); z.quadraticCurveTo(-58, 300, -64, 84); z.closePath(); }; z.fillStyle = '#e9785a'; e(z); z.fill(); z.save(); e(z); z.clip(); z.lineWidth = 7; for (let i = 0; i < 7; i++) { z.strokeStyle = i % 2 ? 'rgba(255,214,180,.42)' : 'rgba(140,44,34,.2)'; z.beginPath(); z.moveTo(-54 + i * 20, 80); z.quadraticCurveTo(-52 + i * 15, 300, -46 + i * 5, 400); z.lineTo(-54 + i * 10, 600); z.stroke(); } z.restore(); fillR(z, '#fbe3a8', -66, 392, 58, 15, 6); }, { x: f < 0 ? wx - 22 : wx + ww + 22, res: 1.5, sh: [5, 7, 10, .36] }).scale.x = f < 0 ? 1 : -1;
    art(g, -80, 58, 160, 30, z => { fillR(z, '#8a5a36', -72, 66, 144, 11, 5); }, { x: f < 0 ? wx - 14 : wx + ww + 14, res: 1.5 }); }
  // ---- things on the wall: the clock, two pictures
  const gC = L(11.92); art(gC, -62, -62, 124, 124, z => { z.fillStyle = '#8a4f30'; z.beginPath(); z.arc(0, 0, 57, 0, 7); z.fill(); z.fillStyle = '#fff6e0'; z.beginPath(); z.arc(0, 0, 47, 0, 7); z.fill(); z.fillStyle = '#5a3423'; for (let i = 0; i < 12; i++) { z.beginPath(); z.arc(Math.sin(i * Math.PI / 6) * 39, -Math.cos(i * Math.PI / 6) * 39, i % 3 ? 2 : 4, 0, 7); z.fill(); } }, { x: 236, y: 232, sh: [5, 8, 10, .4] });
  const hand = (len, w, c) => art(gC, -8, -len - 4, 16, len + 14, z => { fillR(z, c, -w / 2, -len, w, len + 7, w / 2); }, { x: 236, y: 232, sh: [2, 3, 3, .35] }); r.hh = hand(24, 6, '#3f2418'); r.mh = hand(37, 4.4, '#3f2418'); art(gC, -6, -6, 12, 12, z => { z.fillStyle = '#d5402f'; z.beginPath(); z.arc(0, 0, 4.4, 0, 7); z.fill(); }, { x: 236, y: 232 });
  const pic = (x, y, w, h, f) => art(gC, x - 8, y - 8, w + 16, h + 16, z => { fillR(z, '#b0713f', x, y, w, h, 3); z.fillStyle = '#fdf3da'; z.fillRect(x + 8, y + 8, w - 16, h - 16); z.save(); z.beginPath(); z.rect(x + 13, y + 13, w - 26, h - 26); z.clip(); f(z, x, y); z.restore(); }, { res: 1.8, sh: [4, 6, 8, .38] });
  pic(170, 340, 128, 100, (z, x, y) => { z.fillStyle = '#a9d5da'; z.fillRect(x, y, 200, 200); z.fillStyle = '#5b8fa0'; z.beginPath(); z.moveTo(x, y + 80); z.lineTo(x + 45, y + 32); z.lineTo(x + 78, y + 66); z.lineTo(x + 100, y + 44); z.lineTo(x + 140, y + 90); z.fill(); z.fillStyle = '#5d9a53'; z.fillRect(x, y + 72, 200, 60); });
  pic(1352, 160, 92, 112, (z, x, y) => { z.fillStyle = '#f6d9a0'; z.fillRect(x, y, 200, 200); z.fillStyle = '#d5402f'; for (let a = 0; a < 6; a++) { z.beginPath(); z.ellipse(x + 46 + Math.cos(a * 1.05) * 12, y + 44 + Math.sin(a * 1.05) * 12, 8, 8, 0, 0, 7); z.fill(); } z.fillStyle = '#4a8a48'; z.fillRect(x + 44, y + 56, 4, 50); z.fillStyle = '#f7cf58'; z.beginPath(); z.arc(x + 46, y + 44, 7, 0, 7); z.fill(); });
  // ---- the window seat
  const gB = L(11.8); art(gB, -400, 630, 2400, 420, z => { z.fillStyle = '#2c5f5c'; z.fillRect(-400, 640, 2400, 410); z.fillStyle = '#3b7571'; z.fillRect(-400, 640, 2400, 16); for (let i = -3; i < 12; i++) { const x = 95 + i * 157; z.strokeStyle = 'rgba(8,30,32,.4)'; z.lineWidth = 5; z.strokeRect(x, 688, 124, 152); z.strokeStyle = 'rgba(190,226,214,.24)'; z.lineWidth = 2; z.strokeRect(x + 5, 693, 114, 142); } z.fillStyle = '#24504e'; z.fillRect(-400, 862, 2400, 200); }, { res: 1.1, sh: [0, -5, 12, .3] });
  const gU = L(11.76); art(gU, 330, 580, 940, 78, z => { fillR(z, '#7fb4bb', 342, 590, 916, 58, 20); z.strokeStyle = '#d9efee'; z.lineWidth = 3; z.beginPath(); z.moveTo(356, 628); z.lineTo(1244, 628); z.stroke(); for (let x = 420; x < 1240; x += 94) { z.fillStyle = '#5a949d'; z.beginPath(); z.arc(x, 609, 4, 0, 7); z.fill(); } }, { res: 1.8, sh: [3, 7, 9, .42] });
  r.patch = art(gU, -190, 588, 380, 62, z => { z.filter = 'blur(3px)'; z.fillStyle = 'rgba(255,238,170,.78)'; for (const x of [-170, -48, 74]) { z.beginPath(); z.moveTo(x, 592); z.lineTo(x + 98, 592); z.lineTo(x + 112, 645); z.lineTo(x + 6, 645); z.fill(); } }, { res: 1, edge: 0, grain: 0, sh: null });
  const gP = L(11.72), pillow = (x, y, s, c, d, rot) => art(gP, -62, -62, 124, 124, z => { z.fillStyle = c; z.beginPath(); z.moveTo(-54, -54); z.quadraticCurveTo(0, -42, 54, -54); z.quadraticCurveTo(43, 0, 54, 54); z.quadraticCurveTo(0, 44, -54, 54); z.quadraticCurveTo(-43, 0, -54, -54); z.fill(); z.fillStyle = d; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { z.beginPath(); z.arc(i * 25, j * 25, 5.5, 0, 7); z.fill(); } }, { x, y, s, rot, sh: [4, 6, 8, .4] });
  pillow(438, 548, 1.04, '#f0b440', '#fff0c4', -.16); pillow(520, 562, .82, '#fdf3dc', '#e9785a', .14); pillow(1168, 552, 1, '#e9785a', '#ffe1c0', .12);
  // ---- Grandma's photograph, on the seat's far end by the glass
  r.photo = group(gP, { x: 1066, y: 540 }); r.photo.rotation.z = .05; art(r.photo, -46, -56, 92, 112, z => { fillR(z, '#b98a3e', -41, -51, 82, 102, 5); z.fillStyle = '#e8f0e4'; z.fillRect(-31, -41, 62, 82); z.fillStyle = '#b79ac8'; z.beginPath(); z.ellipse(0, 44, 28, 20, 0, Math.PI, 0); z.fill(); }, { sh: [5, 7, 8, .42] });
  const G0 = { style: 'bun', hair: '#c9ccd1', hairDark: '#a4a9b2', glasses: true, old: true }; head(r.photo, { ...G0, s: .47, y: 22 }).look('shut');
  r.photoGlow = new Piece(r.photo, 'dot', { rect: [-110, -110, 220, 220], map: blob('rgba(255,226,140,1)') });
  // ---- the family, one group for each time of their lives
  const gK = L(11.6), D = { style: 'tails', hair: '#6b3b26', hairDark: '#4f2a1b' }, W = { ...D, style: 'long' }, K = { style: 'buns', hair: '#8a4e2c', hairDark: '#6c3a20' }, cast = () => { const g = group(gK); g.at = r.casts.length; r.casts.push(g); return g; }; r.casts = [];
  const gran = (par, o = {}) => sitter(par, { x: 736, y: 612, top: '#a884bd', trim: '#8a67a2', blouse: '#fff1da', skirt: '#4c7f8c', shoe: '#6b3d2b', sock: '#e9d9c4', head: G0, ...o });
  { const g = cast(), a = r.gran1 = gran(g), b = r.girl1 = sitter(g, { x: 872, y: 616, s: .68, top: '#f7f0dd', trim: '#3f8f9b', stripe: 1, skirt: '#3f8f9b', shoe: '#d5402f', sock: '#fff7e6', head: D }); r.book1 = book(g, 810, 548, .92, .03); a.reach(0, -30, -34); a.reach(1, 12, -58, .4); r.point = b.reach(0, -26, -92, .5); b.reach(1, 40, -46); }
  { const g = cast(), a = r.gran2 = gran(g, { x: 724, top: '#8fa6c4', trim: '#6f88aa', skirt: '#7a5a86' }), b = r.girl2 = sitter(g, { x: 866, y: 614, s: .86, top: '#e9a13c', trim: '#c47c20', skirt: '#4a6fa0', shoe: '#5a3423', sock: '#4a6fa0', head: D }); a.reach(0, -24, -36); a.reach(1, 22, -36); r.book2 = book(g, 868, 552, .86); b.reach(0, -62, -70); b.reach(1, 64, -70); }
  const woman = (g, x = 800) => sitter(g, { x, y: 612, s: .98, top: '#3f8a7c', trim: '#2f6d62', skirt: '#33507a', shoe: '#7a4630', sock: '#33507a', head: W });
  { const g = cast(), a = r.wom1 = woman(g); r.book3 = book(g, 800, 552, .88); a.reach(0, -56, -62); a.reach(1, 56, -62); }
  const kid = (g, x, y) => sitter(g, { x, y, s: .6, top: '#f4c84e', trim: '#dba62c', skirt: '#e0704f', shoe: '#4c86a8', sock: '#fff7e6', head: K });
  { const g = cast(), a = r.wom2 = woman(g, 748), b = r.kid1 = kid(g, 852, 612); r.book4 = book(g, 852, 586, .84); a.reach(0, 40, -36); a.reach(1, 66, -52); b.reach(0, -44, -56); b.reach(1, 44, -56); }
  { const g = cast(), a = r.wom3 = woman(g, 748), b = r.kid2 = kid(g, 852, 612); r.book5 = book(g, 716, 590, .8, -.12); a.reach(0, -76, -28); a.reach(1, 34, -34); b.reach(0, -44, -40); r.reachArm = b.reach(1, 104, -232, .2); }
  // ---- the lamp
  const gM = L(11.5); r.lampG = new Piece(gM, 'dot', { rect: [-420, -420, 840, 840], map: blob('rgba(255,206,120,1)'), x: 1344, y: 330 }); art(gM, 1290, 330, 110, 560, z => { z.fillStyle = '#8a5a36'; z.fillRect(1340, 340, 8, 520); fillR(z, '#8a5a36', 1306, 852, 76, 14, 6); z.fillStyle = '#d9b36a'; z.beginPath(); z.arc(1344, 346, 8, 0, 7); z.fill(); }, { res: 1.4, sh: [5, 6, 8, .35] });
  const shade = c => art(gM, 1270, 216, 148, 130, z => { z.fillStyle = c; z.beginPath(); z.moveTo(1312, 226); z.lineTo(1376, 226); z.lineTo(1410, 336); z.lineTo(1278, 336); z.fill(); z.fillStyle = 'rgba(200,120,60,.35)'; z.fillRect(1270, 326, 148, 10); }, { res: 1.8, sh: [5, 6, 8, .35] }); shade('#e8d9bb'); r.shadeOn = shade('#fff0b8'); r.shadeOn.shadow.visible = false;
  // ---- the light itself: shafts from the panes, and dust turning in them
  const gL = L(11.1); r.beams = [[372, 250, .95], [652, 260, 1], [930, 240, .8]].map(([x, w, a], i) => shaft(gL, x, 128, w * .86, w * 1.25, 330, 760, a));
  const mt = blob('rgba(255,248,214,1)'), gT = [L(10.6), L(9.6), L(8.6)]; r.motes = Array.from({ length: 54 }, (_, i) => Object.assign(new Piece(gT[i % 3], 'dot', { rect: [-6, -6, 12, 12], map: mt }), { i, u: rnd(i * 3.3), v: rnd(i * 5.9), s: .35 + rnd(i * 7.7) * .8 }));

  /** o: { t, sun 0-1, lamp 0-1, cast, grow 0-1 leaves, thin (payoff), hour [minute turns, hour angle], patchX, reach 0-1 } */
  r.at = o => { const { t, sun } = o, q = tw(t), two = Math.floor(t * 12), lamp = o.lamp;
    const c = [lerp(.42, 1.05, sun), lerp(.48, 1.0, sun), lerp(.58, .9, sun)]; zones.room.value.set(c[0] + lamp * .2 * (1 - sun), c[1] + lamp * .11 * (1 - sun), c[2] - lamp * .02);
    r.casts.forEach((g, i) => { g.visible = i === o.cast; g.scale.set(1, 1, 1); });
    r.leaves.forEach(l => { let u; if (o.thin) u = l.keep ? .8 : 0; else u = pop(lin(l.p * .82, l.p * .82 + .16, o.grow)); l.k(l.size * u); l.visible = u > .01; l.rotation.z = l.o.rot + Math.sin(q * 1.6 + l.n) * .025; l.tint(o.thin ? '#ffffff' : '#c4d2c6', o.thin ? 1.1 : 1); });
    r.mh.rotation.z = o.hour * Math.PI * 2; r.hh.rotation.z = o.hour * Math.PI * 2 / 12; r.photo.visible = o.photo; r.photoGlow.op(o.glow || 0);
    r.lampG.op(lamp * .85); r.shadeOn.op(lamp);
    r.beams.forEach((b, i) => { b.op(clamp(sun * 1.25 - .2, 0, 1) * (.62 + .06 * Math.sin(t * .9 + i * 2))); b.position.x = [372, 652, 930][i] + (o.patchX || 0) * .4; }); r.patch.op(clamp(sun * 1.3 - .3, 0, 1)); r.patch.position.x = 830 + (o.patchX || 0);
    r.motes.forEach(m => { const v = (m.v + t * .012 * (1 + m.s)) % 1, x = 420 + v * 330 + m.u * 620 + Math.sin(t * .5 + m.i) * 14, y = 150 + v * 520 + Math.sin(t * .37 + m.i * 2) * 16; m.at(x, y); m.k(m.s); m.op(clamp(sun * 1.4 - .5, 0, 1) * Math.sin(v * Math.PI) * (.45 + .3 * Math.sin(t * 1.1 + m.i * 1.7))); });
    // the people breathe on twos
    const br = Math.sin(two / 12 * 2.1) * .006; for (const s of [r.gran1, r.girl1, r.gran2, r.girl2, r.wom1, r.wom2, r.kid1, r.wom3, r.kid2]) s.body.scale.y = 1 + br;
  };
  return r;
}
