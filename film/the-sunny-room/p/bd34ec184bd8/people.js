// The family in the window seat, cut from paper: Grandma, the girl at every age (always the red bobbles) and her daughter.
// Every sitter's origin is where they sit; y runs down; an adult is about 280 units from the seat to the top of the head.
import { Piece, group, cut } from './engine.js';
/** draw something in its parent's own units and lay it down as one paper piece */
export const art = (par, x, y, w, h, draw, o = {}) => { const m = cut(z => { z.translate(-x, -y); draw(z); }, w, h, o.res ?? 2.4, { edge: o.edge ?? 1.3, grain: o.grain, dark: o.dark, light: o.lite }); return new Piece(par, 'art', { rect: [x, y, w, h], map: m.map, sh: o.sh === undefined ? [2, 3, 5, .34] : o.sh, x: o.x, y: o.y, s: o.s, rot: o.rot, tint: o.tint, res: o.res ?? 2.4 }); };
const P = (z, col, f) => { z.fillStyle = col; z.beginPath(); f(z); z.closePath(); z.fill(); };
const oval = (z, col, x, y, a, b, r = 0) => { z.fillStyle = col; z.beginPath(); z.ellipse(x, y, a, b, r, 0, 7); z.fill(); };
const line = (z, col, w, f) => { z.strokeStyle = col; z.lineWidth = w; z.lineCap = z.lineJoin = 'round'; z.beginPath(); f(z); z.stroke(); };
export const SKIN = '#eebd97', CHEEK = '#ee9682';

/** a head, its chin near y = 0 and its crown near y = -100 */
export function head(par, o) {
  const g = group(par, { x: o.x || 0, y: o.y || 0, s: o.s || 1 }), h = { g }, hair = o.hair, dk = o.hairDark, kid = o.kid ? 1 : 0;
  if (o.style === 'bun') { art(g, -34, -152, 68, 62, z => { oval(z, hair, 0, -122, 27, 25); line(z, dk, 2.6, z => { z.arc(0, -120, 15, .4, 4.4); }); line(z, dk, 2.2, z => { z.arc(1, -119, 7, 0, 4); }); });
    art(g, -60, -116, 120, 104, z => { oval(z, dk, 0, -62, 55, 50); }); }
  if (o.style === 'tails') { for (const f of [-1, 1]) { const t = art(g, -26, -8, 52, 104, z => { P(z, hair, z => { z.moveTo(-9, 0); z.quadraticCurveTo(26, 14, 20, 52); z.quadraticCurveTo(15, 80, -4, 92); z.quadraticCurveTo(2, 58, -14, 34); z.quadraticCurveTo(-22, 14, -9, 0); }); line(z, dk, 2, z => { z.moveTo(-2, 10); z.quadraticCurveTo(14, 40, 4, 74); }); }, { x: f * 53, y: -58 }); t.scale.x = f; (h.tails ??= []).push(t); art(g, -10, -10, 20, 20, z => oval(z, '#d5402f', 0, 0, 8.5, 8.5), { x: f * 53, y: -58 }); }
    art(g, -60, -116, 120, 104, z => oval(z, dk, 0, -60, 54, 50)); }
  if (o.style === 'long') { art(g, -66, -118, 132, 150, z => { P(z, dk, z => { z.moveTo(-54, -60); z.quadraticCurveTo(-52, -112, 0, -114); z.quadraticCurveTo(52, -112, 54, -60); z.quadraticCurveTo(60, -10, 52, 26); z.quadraticCurveTo(40, 30, 33, 22); z.quadraticCurveTo(38, -8, 30, -34); z.lineTo(-30, -34); z.quadraticCurveTo(-38, -8, -33, 22); z.quadraticCurveTo(-40, 30, -52, 26); z.quadraticCurveTo(-60, -10, -54, -60); }); });
    for (const f of [-1, 1]) { const t = art(g, -20, -6, 40, 96, z => { P(z, hair, z => { z.moveTo(-11, 0); z.quadraticCurveTo(18, 6, 15, 44); z.quadraticCurveTo(13, 72, 0, 86); z.quadraticCurveTo(-14, 70, -14, 40); z.quadraticCurveTo(-17, 14, -11, 0); }); for (const y of [18, 36, 54]) line(z, dk, 2, z => { z.moveTo(-10, y); z.quadraticCurveTo(0, y + 9, 11, y); }); }, { x: f * 44, y: 4 }); t.scale.x = f; art(g, -10, -10, 20, 20, z => oval(z, '#d5402f', 0, 0, 8, 8), { x: f * 44, y: 4 }); } }
  if (o.style === 'buns') { for (const f of [-1, 1]) { art(g, -22, -22, 44, 44, z => { oval(z, hair, 0, 0, 19, 18); line(z, dk, 2, z => z.arc(0, 0, 9, .5, 4.6)); }, { x: f * 40, y: -104 }); art(g, -9, -9, 18, 18, z => oval(z, '#f0b93c', 0, 0, 7, 7), { x: f * 33, y: -92 }); } art(g, -60, -116, 120, 104, z => oval(z, dk, 0, -60, 54, 49)); }
  // ears, face, cheeks, nose
  for (const f of [-1, 1]) art(g, -10, -12, 20, 24, z => oval(z, '#e3a880', 0, 0, 7.5, 10), { x: f * 46, y: -46 });
  art(g, -52, -104, 104, 108, z => { P(z, SKIN, z => { z.moveTo(-46, -58); z.quadraticCurveTo(-46, -100, 0, -100); z.quadraticCurveTo(46, -100, 46, -58); z.quadraticCurveTo(46, -14, 18, -2); z.quadraticCurveTo(0, 4, -18, -2); z.quadraticCurveTo(-46, -14, -46, -58); }); z.globalAlpha = .55; oval(z, CHEEK, -27, -29, 10.5, 7.5); oval(z, CHEEK, 27, -29, 10.5, 7.5); z.globalAlpha = 1; if (o.old) { for (const f of [-1, 1]) { line(z, 'rgba(170,100,70,.5)', 1.6, z => { z.moveTo(f * 19, -24); z.quadraticCurveTo(f * 24, -16, f * 19, -9); }); } } });
  art(g, -7, -44, 14, 14, z => oval(z, '#dd9b74', 0, -37, 5, 4.4), { sh: [1, 1.5, 2, .3] });
  const ink = '#3a231b', ex = 19, ey = -47;
  h.open = art(g, -34, ey - 12, 68, 24, z => { for (const f of [-1, 1]) { oval(z, ink, f * ex, ey, 5.6, 7); oval(z, '#fff', f * ex + 1.8, ey - 2.6, 1.9, 2.2); } }, { sh: null, edge: 0 });
  h.down = art(g, -36, ey - 8, 72, 22, z => { for (const f of [-1, 1]) { line(z, ink, 3, z => { z.moveTo(f * ex - 9, ey); z.quadraticCurveTo(f * ex, ey + 9, f * ex + 9, ey); }); line(z, ink, 2, z => { z.moveTo(f * (ex + 8), ey + 2); z.lineTo(f * (ex + 12), ey + 5); }); } }, { sh: null, edge: 0 });
  h.shut = art(g, -36, ey - 10, 72, 20, z => { for (const f of [-1, 1]) line(z, ink, 3.2, z => { z.moveTo(f * ex - 9, ey + 4); z.quadraticCurveTo(f * ex, ey - 8, f * ex + 9, ey + 4); }); }, { sh: null, edge: 0 });
  h.squint = art(g, -36, ey - 10, 72, 20, z => { for (const f of [-1, 1]) line(z, ink, 3, z => { z.moveTo(f * ex - 8, ey + 1); z.lineTo(f * ex + 8, ey + 1); }); for (const f of [-1, 1]) line(z, ink, 2.4, z => { z.moveTo(f * 8, ey - 5); z.lineTo(f * 14, ey - 8); }); }, { sh: null, edge: 0 });
  h.smile = art(g, -20, -26, 40, 20, z => line(z, '#a8402f', 3.2, z => { z.moveTo(-12, -22); z.quadraticCurveTo(0, -10, 12, -22); }), { sh: null, edge: 0 });
  h.laugh = art(g, -20, -28, 40, 24, z => { P(z, '#8c2f28', z => { z.moveTo(-14, -24); z.quadraticCurveTo(0, -21, 14, -24); z.quadraticCurveTo(10, -7, 0, -7); z.quadraticCurveTo(-10, -7, -14, -24); }); oval(z, '#e8837a', 0, -11, 6, 3.4); }, { sh: null, edge: 0 });
  h.flat = art(g, -16, -24, 32, 14, z => line(z, '#a8402f', 3, z => { z.moveTo(-7, -17); z.quadraticCurveTo(0, -20, 7, -17); }), { sh: null, edge: 0 });
  // hair over the forehead
  if (o.style === 'bun') art(g, -56, -114, 112, 70, z => P(z, hair, z => { z.moveTo(-50, -52); z.quadraticCurveTo(-54, -110, 0, -111); z.quadraticCurveTo(54, -110, 50, -52); z.quadraticCurveTo(44, -80, 4, -90); z.quadraticCurveTo(-40, -84, -50, -52); }));
  else art(g, -56, -116, 112, 74, z => { P(z, hair, z => { z.moveTo(-51, -50); z.quadraticCurveTo(-56, -112, 0, -113); z.quadraticCurveTo(56, -112, 51, -50); z.quadraticCurveTo(46, -66, 38, -72); z.quadraticCurveTo(28, -60, 15, -71); z.quadraticCurveTo(2, -58, -12, -71); z.quadraticCurveTo(-26, -60, -38, -72); z.quadraticCurveTo(-46, -66, -51, -50); }); line(z, dk, 2, z => { z.moveTo(0, -111); z.lineTo(0, -92); }); });
  if (o.glasses) art(g, -42, -64, 84, 36, z => { for (const f of [-1, 1]) { z.fillStyle = 'rgba(255,255,255,.18)'; z.beginPath(); z.arc(f * ex, ey, 14, 0, 7); z.fill(); line(z, '#8a4a2c', 2.8, z => z.arc(f * ex, ey, 14, 0, 7)); } line(z, '#8a4a2c', 2.6, z => { z.moveTo(-5, ey - 1); z.quadraticCurveTo(0, ey - 6, 5, ey - 1); }); }, { edge: .5, sh: [1, 2, 2, .3] });
  h.look = (e, m = 'smile') => { for (const k of ['open', 'down', 'shut', 'squint']) h[k].visible = k === e; for (const k of ['smile', 'laugh', 'flat']) h[k].visible = k === m; return h; };
  return h.look('down');
}

/** somebody sitting, seen from the front. o: head options, top/trim/skirt/shoe colours; hands: [[x,y],[x,y]] where each hand is */
export function sitter(par, o) {
  const g = group(par, { x: o.x || 0, y: o.y || 0, s: o.s || 1 }), s = { g };
  // lower legs and shoes hang over the edge of the seat
  for (const f of [-1, 1]) { art(g, -18, 0, 36, 132, z => { z.fillStyle = o.sock || SKIN; z.fillRect(-12, 0, 24, 118); }, { x: f * 27, y: 18 }); art(g, -22, -16, 44, 32, z => { P(z, o.shoe, z => { z.moveTo(-17, 10); z.quadraticCurveTo(-19, -12, 0, -13); z.quadraticCurveTo(19, -12, 17, 10); }); }, { x: f * 29, y: 142 }); }
  s.body = group(g);
  art(s.body, -14, -186, 28, 34, z => { z.fillStyle = '#e0a67e'; z.fillRect(-11, -182, 22, 30); });
  art(s.body, -66, -174, 132, 178, z => { P(z, o.top, z => { z.moveTo(-24, -170); z.quadraticCurveTo(-52, -166, -55, -140); z.lineTo(-58, 0); z.lineTo(58, 0); z.lineTo(55, -140); z.quadraticCurveTo(52, -166, 24, -170); z.quadraticCurveTo(0, -152, -24, -170); });
    if (o.blouse) { P(z, o.blouse, z => { z.moveTo(-22, -170); z.quadraticCurveTo(0, -150, 22, -170); z.lineTo(9, -70); z.lineTo(-9, -70); }); line(z, o.trim, 4, z => { z.moveTo(-24, -169); z.lineTo(-9, -68); z.lineTo(-9, 0); }); line(z, o.trim, 4, z => { z.moveTo(24, -169); z.lineTo(9, -68); z.lineTo(9, 0); }); for (const y of [-54, -30]) oval(z, '#fff3d6', 3, y, 3.6, 3.6); }
    else if (o.stripe) for (let y = -140; y < 0; y += 24) { z.save(); z.globalCompositeOperation = 'source-atop'; z.fillStyle = o.trim; z.fillRect(-60, y, 120, 8); z.restore(); }
    else { line(z, o.trim, 5, z => { z.moveTo(-23, -168); z.quadraticCurveTo(0, -150, 23, -168); }); } });
  s.head = head(s.body, { ...o.head, y: -178 });
  art(g, -78, -44, 156, 100, z => { P(z, o.skirt, z => { z.moveTo(-58, -34); z.quadraticCurveTo(-72, -8, -66, 44); z.quadraticCurveTo(-34, 52, 0, 45); z.quadraticCurveTo(34, 52, 66, 44); z.quadraticCurveTo(72, -8, 58, -34); z.quadraticCurveTo(0, -46, -58, -34); }); line(z, 'rgba(0,0,0,.14)', 2.4, z => { z.moveTo(0, -20); z.quadraticCurveTo(-4, 10, 0, 40); }); });
  s.arms = []; s.front = group(g);
  s.reach = (i, hx, hy, bend = 1) => { const f = i ? 1 : -1, a = art(s.front, -150, -230, 300, 260, z => { const sx = f * 44, sy = -146, mx = (sx + hx) / 2 + f * 26 * bend, my = (sy + hy) / 2 + 16 * bend; line(z, o.top, 27, z => { z.moveTo(sx, sy); z.quadraticCurveTo(mx, my, hx + (mx - hx) * .16, hy + (my - hy) * .16); }); const cx = hx + (mx - hx) * .17, cy = hy + (my - hy) * .17; oval(z, o.trim, cx, cy, 14.5, 14.5); oval(z, SKIN, hx, hy, 11.5, 11.5); }, { res: 1.8 }); a.i = i; s.arms.push(a); return a; };
  return s;
}

/** the red picture book, open and held up: we see its covers. Returns the page that turns. */
export function book(par, x, y, s = 1, rot = 0) {
  const g = group(par, { x, y, s }); g.rotation.z = rot;
  art(g, -64, -48, 128, 84, z => { P(z, '#fff4d8', z => { z.moveTo(-57, -40); z.quadraticCurveTo(-26, -46, 0, -36); z.quadraticCurveTo(26, -46, 57, -40); z.lineTo(57, 20); z.lineTo(-57, 20); }); });
  const page = art(g, -56, -14, 56, 28, z => P(z, '#fffaf0', z => { z.moveTo(0, 10); z.quadraticCurveTo(-26, -10, -52, -2); z.lineTo(-52, 6); z.quadraticCurveTo(-26, 2, 0, 12); }), { y: -36 });
  art(g, -68, -44, 136, 88, z => { for (const f of [-1, 1]) { P(z, f < 0 ? '#cf3b2d' : '#d9493a', z => { z.moveTo(0, -28); z.lineTo(f * 62, -36); z.lineTo(f * 62, 32); z.lineTo(0, 38); }); } z.fillStyle = '#a92b20'; z.fillRect(-4, -29, 8, 67);
    const star = (cx, cy, r) => P(z, '#f7cf58', z => { for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, k = i % 2 ? r * .55 : r; z.lineTo(cx + Math.cos(a) * k, cy + Math.sin(a) * k); } }); star(32, -2, 17); oval(z, '#fbe08c', 32, -2, 7, 7); z.fillStyle = '#f7cf58'; z.fillRect(-52, -16, 36, 5); z.fillRect(-48, -4, 28, 4); });
  return { g, page, turn(u) { page.visible = u > 0 && u < 1; page.k(Math.cos(u * Math.PI), 1); page.position.y = -36 - Math.sin(u * Math.PI) * 14; page.rotation.z = Math.sin(u * Math.PI * 2) * .12; } };
}
