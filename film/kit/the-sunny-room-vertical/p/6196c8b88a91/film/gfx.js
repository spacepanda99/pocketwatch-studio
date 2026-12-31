// The words and badges, cut from card like the rest. Every word and time comes from client/client.json; colours from settings.js.
import { T, clamp, lerp, ss, lin, pop, tw, rnd, Piece, group, cut, measure, tex } from './engine.js';
const TAU = Math.PI * 2;
// hand-cut card: straight edges that are never quite straight, softly rounded corners
function plate(z, w, h, r, n = 1) { const j = i => (rnd(n * 17 + i) - .5) * 3, P = [[2 + j(1), 2 + j(2)], [w - 2 + j(3), 2 + j(4)], [w - 2 + j(5), h - 2 + j(6)], [2 + j(7), h - 2 + j(8)]]; z.beginPath(); for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (!i) z.moveTo(...m); z.arcTo(...b, ...P[(i + 2) % 4], r); } z.closePath(); }
const ICON = {
  cloud: (z, a, b) => { z.fillStyle = a; z.beginPath(); z.arc(-16, -4, 20, Math.PI * .5, Math.PI * 1.5); z.arc(4, -14, 24, Math.PI * 1.05, Math.PI * 1.9); z.arc(24, 0, 16, Math.PI * 1.4, Math.PI * .5); z.closePath(); z.fill(); z.strokeStyle = a; z.lineWidth = 6; z.lineCap = 'round'; z.beginPath(); for (const x of [-18, 0, 18]) { z.moveTo(x + 3, 22); z.lineTo(x - 4, 38); } z.stroke(); },
  truck: (z, a, b) => { z.fillStyle = a; z.fillRect(-38, -20, 44, 30); z.beginPath(); z.moveTo(8, -8); z.lineTo(26, -8); z.lineTo(38, 4); z.lineTo(38, 10); z.lineTo(8, 10); z.closePath(); z.fill(); for (const x of [-24, 24]) { z.beginPath(); z.arc(x, 14, 9, 0, TAU); z.fill(); z.fillStyle = b; z.beginPath(); z.arc(x, 14, 3.5, 0, TAU); z.fill(); z.fillStyle = a; } },
  leaf: (z, a, b) => { z.fillStyle = a; z.beginPath(); z.moveTo(0, -40); z.bezierCurveTo(34, -22, 34, 16, 0, 36); z.bezierCurveTo(-34, 16, -34, -22, 0, -40); z.fill(); z.strokeStyle = b; z.lineWidth = 4.5; z.lineCap = 'round'; z.beginPath(); z.moveTo(0, -22); z.lineTo(0, 44); for (const y of [-8, 8]) { z.moveTo(0, y + 8); z.lineTo(14, y - 5); z.moveTo(0, y + 8); z.lineTo(-14, y - 5); } z.stroke(); },
  pin: (z, a, b) => { z.fillStyle = a; z.beginPath(); z.arc(0, -10, 27, Math.PI * .86, Math.PI * .14); z.lineTo(0, 42); z.closePath(); z.fill(); z.fillStyle = b; z.beginPath(); z.arc(0, -10, 11, 0, TAU); z.fill(); },
  shield: (z, a, b) => { z.fillStyle = a; z.beginPath(); z.moveTo(0, -40); z.quadraticCurveTo(18, -27, 33, -28); z.bezierCurveTo(35, 8, 22, 28, 0, 40); z.bezierCurveTo(-22, 28, -35, 8, -33, -28); z.quadraticCurveTo(-18, -27, 0, -40); z.fill(); z.strokeStyle = b; z.lineWidth = 9; z.lineCap = z.lineJoin = 'round'; z.beginPath(); z.moveTo(-14, 0); z.lineTo(-3, 12); z.lineTo(16, -13); z.stroke(); },
  tag: (z, a, b) => { z.rotate(-.35); z.fillStyle = a; z.beginPath(); z.moveTo(-38, 0); z.lineTo(-18, -24); z.lineTo(38, -24); z.lineTo(38, 24); z.lineTo(-18, 24); z.closePath(); z.fill(); z.fillStyle = b; z.beginPath(); z.arc(-19, 0, 6, 0, TAU); z.fill(); z.lineWidth = 7; z.strokeStyle = b; z.lineCap = z.lineJoin = 'round'; z.beginPath(); z.moveTo(0, 1); z.lineTo(8, 10); z.lineTo(24, -9); z.stroke(); },
};
const iconFor = s => /storm|tormenta/i.test(s) ? 'cloud' : /debris|haul|escombro/i.test(s) ? 'truck' : /arborist|árbol|arbor|tree|prun|poda|thin|crown/i.test(s) ? 'leaf' : /local|area|crew|cuadrilla/i.test(s) ? 'pin' : /licen|insur|bond|asegur/i.test(s) ? 'shield' : 'tag';

export function graphics({ over, C, S, signLine, truck, logoAspect = 398 / 327 }) {
  const K = S.plate, root = new T.Object3D(); over.add(root); root.ord = 0; root.zone = 'gfx'; let n = 0;
  const shape = (par, w, h, col, draw, o = {}) => { const m = cut(z => { z.fillStyle = col; draw(z); }, w, h, 1.6, { edge: o.edge ?? 2.2 }); return new Piece(par, 'card', { rect: [-w / 2, -h / 2, w, h], map: m.map, res: 1.6, sh: o.sh || [5, 8, 12, .42], x: o.x, y: o.y, rot: o.rot }); };
  const card = (par, w, h, col, o = {}) => { const i = ++n; return shape(par, w, h, col, z => { plate(z, w, h, o.r ?? 15, i); z.fill(); }, o); };
  const star = (par, col, r) => shape(par, r * 2, r * 2, col, z => { z.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 - Math.PI / 2, q = i % 2 ? r * .3 : r * .95; z.lineTo(r + Math.cos(a) * q, r + Math.sin(a) * q); } z.closePath(); z.fill(); }, { sh: [1.5, 2, 3, .35], edge: r * .05 });
  const line = (par, s, font, col, x, y, w, px) => signLine(par, s, font, col, x, y, w, px, true, 2), get = k => C.graphics.filter(g => g.kind === k), items = [];
  // the look options (window.filmLook, set by the player from the admin's Details): a sign set to 'off' is not drawn, phoneFx / webFx 'none' stop the hopping
  const tag = (g, k) => { g.tag = k; return g; }, look = k => (window.filmLook || {})[k];
  // slides in from the left like a drawer, leaves the same way
  const slide = (g, a, b, x, y, off, t) => { const q = tw(t, 24), u = lin(a, a + .5, q), v = lin(b - .3, b, q); g.visible = t >= a && t < b; g.position.set(x + off * ((1 - pop(u)) + v * v), y, 0); g.rotation.z = -.05 * (1 - u) * Math.sign(-off); };
  const hop = (p, u, h, turn = 0) => { const k = u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0; p.position.y = p.by - h * k; p.rotation.z = turn * k; p.k(1 + .16 * k); };

  { // the opening line: cream paper words in the light at the foot of the room; "sunniest" comes up like a little sun
    const L = C.lines[0], g = group(root); g.position.set(800, 0, 0);
    const shadeM = cut(z => { const a = z.createLinearGradient(0, 0, 0, 340); a.addColorStop(0, 'rgba(12,44,46,0)'); a.addColorStop(.55, 'rgba(12,44,46,.55)'); a.addColorStop(1, 'rgba(12,44,46,.8)'); z.fillStyle = a; z.fillRect(0, 0, 1700, 340); }, 1700, 340, .5, { edge: 0, grain: 0 }), shade = new Piece(g, 'shade', { rect: [-850, 560, 1700, 340], map: shadeM.map });
    // read left to right: "Grandma always said this was the" / a rising sun that says "sunniest" / "room in the house."
    const a1 = 'Grandma always', b1 = 'said this was the', a2 = 'sunniest', a3 = 'room in', b3 = 'the house.', big = 66, mid = 78, W1 = Math.max(measure(a1, big, 'Lilita'), measure(b1, big, 'Lilita')), w2 = measure(a2, mid, 'Lilita'), D = w2 + 50, sx = 40, gap = D * .5 + 78;
    const sun = group(g, { x: sx, y: 812 }), rays = group(sun), ray = (n, r0, r1, w, col) => shape(rays, 520, 520, col, z => { z.translate(260, 260); for (let i = 0; i < n; i++) { z.rotate(TAU / n); z.beginPath(); z.moveTo(-w, -r0); z.lineTo(0, -r1); z.lineTo(w, -r0); z.fill(); } }, { sh: [2, 3, 6, .28], edge: 1.4 });
    const r1 = ray(16, D * .44, D * .68, 17, '#f6a92f'), r2 = ray(16, D * .44, D * .6, 12, '#ffe08a'); r2.rotation.z = TAU / 32; shape(sun, D + 4, D + 4, '#fbcb52', z => { z.beginPath(); z.arc(D / 2 + 2, D / 2 + 2, D / 2, 0, TAU); z.fill(); }, { sh: [3, 5, 8, .3] });
    const m = (x, f = 'Lilita') => measure(x, big, f), l1 = [...line(g, a1, 'Lilita', '#fff3d6', sx - gap - m(a1), 768, m(a1), big), ...line(g, b1, 'Lilita', '#fff3d6', sx - gap - m(b1), 844, m(b1), big)], l2 = line(g, a2, 'Lilita', '#7a3412', sx - w2 / 2, 838, w2, mid), l3 = [...line(g, a3, 'Lilita', '#fff3d6', sx + gap, 768, m(a3), big), ...line(g, b3, 'Lilita', '#fff3d6', sx + gap, 844, m(b3), big)];
    const when = (ls, str, times) => { const wd = str.split(' '); let i = 0; return wd.flatMap((w, k) => [...w].map((c, j) => times[k] + j * .018)); }, T1 = when(l1, a1 + ' ' + b1, [.35, .85, 1.3, 1.75, 2.0, 2.2]), T2 = when(l2, a2, [2.72]), T3 = when(l3, a3 + ' ' + b3, [3.3, 3.6, 3.74, 3.86]), OUT = 4.95;
    items.push(t => { g.visible = t < OUT; if (!g.visible) return; const q = tw(t, 24), v = lin(OUT - .35, OUT, q); g.position.y = 330 * v * v; shade.op(ss(0, .3, t) * (1 - v));
      const u = pop(lin(2.66, 3.02, q)); sun.visible = u > 0; sun.scale.set(u || 1e-4, u || 1e-4, 1); r1.rotation.z = tw(t, 12) * .22; r2.rotation.z = TAU / 32 + tw(t, 12) * .22; const br = 1 + .035 * Math.sin(tw(t, 12) * 5); rays.scale.set(br, br, 1);
      for (const [ls, at] of [[l1, T1], [l2, T2], [l3, T3]]) ls.forEach((p, j) => { const e = pop(lin(at[j], at[j] + .22, q)); p.visible = e > 0; p.k(e); p.position.y = p.by + 22 * (1 - e); }); });
  }
  for (const G of get('name plate')) {
    const g = tag(group(root), 'nameSign'); card(g, 676, 150, K.band, { rot: -.012, x: 3, y: 4 }); card(g, 664, 138, K.base, { sh: [3, 4, 7, .4] }); const a = line(g, G.text, 'Lilita', K.paper, -302, 14, 604, 82), b = G.small ? line(g, G.small, 'NunitoB', K.band, -302, 52, 604, 35) : [];
    items.push(t => { slide(g, G.from, G.to, 416, 772, -820, t); a.forEach((p, i) => hop(p, (t - G.from - .45 - i * .03) / .3, 9)); b.forEach(p => p.position.y = p.by); });
  }
  for (const G of get('contact bar')) {
    const g = tag(group(root), 'contactSign'); card(g, 676, 150, K.base, { rot: .01, x: 3, y: 4 }); card(g, 664, 138, K.paper, { sh: [3, 4, 7, .4] }); const a = line(g, C.phone, 'Lilita', K.base, -302, 16, 604, 98), b = line(g, C.website, 'NunitoB', K.accent, -302, 54, 604, 37);
    items.push(t => { slide(g, G.from, G.to, 416, 772, -820, t); a.forEach((p, i) => hop(p, Math.max((t - G.from - .5 - i * .07) / .34, 0) % (4.2 / .34), 20, (i % 2 ? .08 : -.08))); b.forEach((p, i) => hop(p, (t - G.from - 1.7 - i * .03) / .3, 7)); });
  }
  for (const G of get('logo')) {
    const g = tag(group(root), 'logoSign'); card(g, 262, 176, K.base, { rot: -.02, x: 3, y: 4 }); card(g, 252, 166, K.paper, { sh: [3, 4, 7, .4] }); const fit = Math.min(138, 214 / logoAspect), h = fit, w = h * logoAspect; /* the logo keeps its own shape and fits inside the card */ if (!C.logo) { const P = C.graphics.find(g => g.kind === 'name plate'); line(g, P.text, 'Lilita', K.ink, -108, 8, 216, 46); line(g, P.small, 'NunitoB', K.accent, -108, 44, 216, 22); } else new Piece(g, 'logo', { rect: [-w / 2, -h / 2, w, h], map: tex(S.logoFolder + C.logo), y: 1, sh: [1.6, 2.2, 2.4, .4], res: 2 });
    items.push(t => { slide(g, G.from + .15, G.to, 1430, 780, 420, t); });
  }
  for (const G of get('badge')) {
    const g = tag(group(root), 'badges'), ws = G.text.split(' '); let best = [G.text]; if (measure(G.text, 40, 'Lilita') > 250) { let m = 1e9; for (let i = 1; i < ws.length; i++) { const l = [ws.slice(0, i).join(' '), ws.slice(i).join(' ')], w = Math.max(...l.map(x => measure(x, 40, 'Lilita'))); if (w < m) { m = w; best = l; } } }
    const px = Math.min(best.length > 1 ? 47 : 56, ...best.map(x => 40 * 290 / measure(x, 40, 'Lilita'))), tw_ = Math.max(...best.map(x => measure(x, px, 'Lilita'))), w = tw_ + 134, h = 128; const dx = 236 - w / 2; // keeps to the right edge
    card(g, w + 10, h + 10, K.band, { x: dx + 3, y: 4, rot: .012 }); card(g, w, h, K.base, { x: dx, sh: [3, 4, 7, .4] }); const mx = dx - w / 2 + 26, m = group(g, { x: mx, y: 0 });
    const scal = (r, k) => z => { z.beginPath(); for (let i = 0; i <= 160; i++) { const a = i / 160 * TAU, q = r + k * Math.cos(a * 16); z.lineTo(90 + Math.cos(a) * q, 90 + Math.sin(a) * q); } z.fill(); };
    const a = shape(m, 180, 180, K.accent, scal(74, 4.5)); shape(m, 180, 180, K.paper, scal(59, 0), { sh: [2, 3, 5, .4] }); const ic = shape(m, 180, 180, K.base, z => { z.translate(90, 90); z.scale(1.06, 1.06); ICON[iconFor(G.text)](z, K.base, K.paper); }, { sh: [1.5, 2.2, 3, .35], edge: 1.4 });
    const x0 = dx - w / 2 + 116; best.forEach((s, i) => line(g, s, 'Lilita', K.paper, x0, best.length > 1 ? -7 + i * px * 1.05 : px * .33, tw_ + 1, px));
    items.push(t => { const q = tw(t, 24), u = lin(G.from, G.from + .42, q), v = lin(G.to - .28, G.to, q); g.visible = t >= G.from && t < G.to; g.position.set(1322, 112 - 190 * v * v, 0); g.scale.setScalar(Math.max(.001, .25 + .75 * pop(u))); g.rotation.z = (1 - u) * -.35 + Math.sin(clamp((t - G.from - .3) / .6) * 9) * .03 * (1 - clamp((t - G.from - .3) / .6)); m.rotation.z = -.5 * (1 - pop(lin(G.from + .1, G.from + .6, q))); });
  }
  // the end card is the truck itself: digits hop and a wave runs along the website as they are said
  const e = C.lines[C.lines.length - 1], d = e.to - e.from, pt = e.phone || [e.from + .135 * d, e.from + .617 * d], wt = e.website || [e.from + .675 * d, e.from + .97 * d], hops = truck.phone.filter(p => /\d/.test(p.ch)); // no stars or sparkles on the phone or website: the user's rule for every ad
  return { at(t) { root.position.set(0, 0, 0); for (const f of items) f(t); for (const g of root.children) if (g.tag && look(g.tag) === 'off') g.visible = false; const q = tw(t, 24);
    hops.forEach((p, i) => hop(p, look('phoneFx') === 'none' ? 0 : (q - lerp(pt[0], pt[1] - .3, i / (hops.length - 1))) / .4, 15, i % 2 ? .07 : -.07)); truck.web.forEach((p, i) => hop(p, look('webFx') === 'none' ? 0 : (q - lerp(wt[0], wt[1] - .5, i / truck.web.length)) / .4, 8)); } };
}
