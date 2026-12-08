// Logo parts kit (the user, 2026-12-08): every logo Claude draws is assembled from these parts, which keeps it consistent,
// while layout x frame x icon x palette x font x name shape gives the variety. Rules live in each collection's prompt (logos/collections.json); this file is the kit.
// All fonts are Google Fonts under the SIL Open Font License (free for commercial logos).
// Parts take a palette c = { main, accent, accent2, ink, light } and return SVG markup.
// 2026-12-08 polish pass (the user: "make them look like a professional graphic designer made them"): every icon redrawn on one
// 100 grid with the same visual weight, a two-tone light-from-the-upper-left shade and one highlight; ribbons got folds and
// stitching; badges got an even inset keyline; four new plumber layouts (7-10); name shapes (fit to frame, arch, bulge...).

export const FONT_CSS = 'https://fonts.googleapis.com/css2?family=Anton&family=Archivo+Black&family=Bebas+Neue&family=Alfa+Slab+One'
  + '&family=Montserrat:ital,wght@0,300;0,600;0,800;0,900;1,900&family=Oswald:wght@700&family=Russo+One&family=Bungee&family=Righteous'
  + '&family=Passion+One:wght@700&family=Pacifico&family=Yellowtail&family=Lobster&family=Kaushan+Script'
  + '&family=Poppins:wght@300;700&family=Outfit:wght@300;700&family=Sora:wght@300;700&display=block';

// name fonts: heavy, readable across the street. italic: a true italic exists (else the slanted layout skews it)
export const NAME_FONTS = [
  { id: 'anton', f: 'Anton', w: 400, note: 'tall condensed' }, { id: 'archivo', f: 'Archivo Black', w: 400, note: 'wide geometric' },
  { id: 'bebas', f: 'Bebas Neue', w: 400, note: 'tall clean' }, { id: 'alfa', f: 'Alfa Slab One', w: 400, note: 'retro slab' },
  { id: 'montserrat', f: 'Montserrat', w: 900, italic: true, note: 'modern geometric' }, { id: 'oswald', f: 'Oswald', w: 700, note: 'condensed' },
  { id: 'russo', f: 'Russo One', w: 400, note: 'technical' }, { id: 'bungee', f: 'Bungee', w: 400, note: 'signage' },
  { id: 'righteous', f: 'Righteous', w: 400, note: 'rounded retro' }, { id: 'passion', f: 'Passion One', w: 700, note: 'friendly heavy' },
  // modern collection (2026-12-08): clean geometric sans with real lower case
  { id: 'poppins', f: 'Poppins', w: 700, note: 'modern geometric, round' }, { id: 'outfit', f: 'Outfit', w: 700, note: 'modern clean' },
  { id: 'sora', f: 'Sora', w: 700, note: 'modern tech' },
];
export const SCRIPT_FONTS = [
  { id: 'pacifico', f: 'Pacifico', w: 400 }, { id: 'yellowtail', f: 'Yellowtail', w: 400 },
  { id: 'lobster', f: 'Lobster', w: 400 }, { id: 'kaushan', f: 'Kaushan Script', w: 400 },
];
const SERVICE = { f: 'Montserrat', w: 800 };

// palettes taken from the favorites (which logo each came from in brackets)
export const PALETTES = [
  { id: 'patriot', name: 'Red + navy (Brothers, Continental)', main: '#1b2f6b', accent: '#d62828', accent2: '#ffffff', ink: '#0d1736', light: '#ffffff' },
  { id: 'ocean-sun', name: 'Blue + orange (Blair\'s, The Plumber)', main: '#0b5fa5', accent: '#f28c28', accent2: '#7cc6f2', ink: '#06315a', light: '#ffffff' },
  { id: 'navy-gold', name: 'Navy + gold (Capital)', main: '#13294b', accent: '#f2b632', accent2: '#f2b632', ink: '#0a1830', light: '#ffffff' },
  { id: 'teal-coral', name: 'Teal + coral (Hi-Tech)', main: '#0f6e7a', accent: '#ef3b2d', accent2: '#ffd166', ink: '#083c43', light: '#ffffff' },
  { id: 'green-navy', name: 'Navy + green (Done Right Today)', main: '#1e3a6e', accent: '#7cbf3a', accent2: '#7cbf3a', ink: '#10213f', light: '#ffffff' },
  { id: 'black-orange', name: 'Black + orange (Jerry\'s)', main: '#1a1a1a', accent: '#f7931e', accent2: '#ffd23f', ink: '#000000', light: '#ffffff' },
  { id: 'retro', name: 'Brown + red + cream (Elkhorn)', main: '#5a3a22', accent: '#d7322c', accent2: '#f6ead2', ink: '#33200f', light: '#f6ead2' },
  { id: 'royal-sky', name: 'Royal + sky blue (Beacon, Same Day)', main: '#233e99', accent: '#29a8e0', accent2: '#ffffff', ink: '#13225a', light: '#ffffff' },
  { id: 'bronze', name: 'Charcoal + bronze (Precision)', main: '#2b2b2b', accent: '#b07a3c', accent2: '#e8c48f', ink: '#151515', light: '#fbf6ee' },
  { id: 'neon', name: 'Night + pink + ice (Current Flow)', main: '#1c1440', accent: '#ff4f9a', accent2: '#7fdcff', ink: '#0d0922', light: '#ffffff' },
  // modern collection (2026-12-08): one clean brand colour + one bright accent
  { id: 'cobalt-mint', name: 'Cobalt + mint (modern)', main: '#1f4fd8', accent: '#2ed3a3', accent2: '#2ed3a3', ink: '#0e1b3d', light: '#ffffff' },
  { id: 'slate-coral', name: 'Slate + coral (modern)', main: '#1e2a38', accent: '#ff6b4a', accent2: '#ff6b4a', ink: '#111a24', light: '#ffffff' },
  { id: 'teal-sun', name: 'Deep teal + sun (modern)', main: '#0b6e6e', accent: '#ffb627', accent2: '#ffb627', ink: '#06383a', light: '#ffffff' },
  { id: 'indigo-sky', name: 'Indigo + sky (modern)', main: '#3a2fb8', accent: '#38bdf8', accent2: '#38bdf8', ink: '#1b1660', light: '#ffffff' },
  // Plumber Modern 2 (2026-12-08): dark disc + bright background + a tan second tone + a cream highlight
  { id: 'm2-amber', name: 'Navy + orange + tan (modern 2)', main: '#16223f', accent: '#f08a24', accent2: '#e8c98f', ink: '#0b1226', light: '#fff4dc' },
  { id: 'm2-teal', name: 'Deep teal + coral + sage (modern 2)', main: '#0f3b46', accent: '#ff7a45', accent2: '#cfe8d5', ink: '#071d23', light: '#fff8e8' },
  { id: 'm2-royal', name: 'Royal + gold + sky (modern 2)', main: '#1c2f78', accent: '#ffc233', accent2: '#9fd3f2', ink: '#0a1440', light: '#ffffff' },
  { id: 'm2-plum', name: 'Plum + red + peach (modern 2)', main: '#2a1b3d', accent: '#ff5a4f', accent2: '#f4c9a0', ink: '#150d20', light: '#fff3e6' },
  { id: 'm2-forest', name: 'Forest + amber + leaf (modern 2)', main: '#14352b', accent: '#f6b23c', accent2: '#cbe3b0', ink: '#0a1d17', light: '#fffaec' },
  // Plumber Modern 3 (2026-12-08): two-tone house of four tiles; main = dark tiles + bold name, accent = light tiles + light-weight name
  { id: 'm3-navy', name: 'Navy + blue (modern 3)', main: '#16285a', accent: '#3f84d6', accent2: '#9cc3f0', ink: '#0c1836', light: '#ffffff' },
  { id: 'm3-teal', name: 'Deep teal + aqua (modern 3)', main: '#0c3d47', accent: '#1fa7a3', accent2: '#8fdcd6', ink: '#06222a', light: '#ffffff' },
  { id: 'm3-red', name: 'Navy + red (modern 3)', main: '#1b2a4d', accent: '#dd4b3e', accent2: '#f4a39a', ink: '#0d1630', light: '#ffffff' },
  { id: 'm3-forest', name: 'Forest + green (modern 3)', main: '#133b2d', accent: '#34a36f', accent2: '#a4dcc0', ink: '#0a2018', light: '#ffffff' },
  { id: 'm3-slate', name: 'Slate + orange (modern 3)', main: '#27303f', accent: '#ee8a2b', accent2: '#f7c48f', ink: '#151b25', light: '#ffffff' },
  { id: 'm3-violet', name: 'Indigo + violet (modern 3)', main: '#2a2266', accent: '#7064e6', accent2: '#bcb5f5', ink: '#150f3a', light: '#ffffff' },
];

const X = (s) => String(s ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
let uid = 0; const id = (p) => `${p}${++uid}`;
const r1 = (v) => Number(v.toFixed(1));

// darken (-) or lighten (+) a #rrggbb colour (anything else comes back as it is)
// FLAT (modern layouts, 2026-12-08): while one is drawn every shade is the colour itself, so icons and shapes come out flat
let FLAT = false;
export const shade = (hex, p) => {
  if (FLAT || !/^#[0-9a-f]{6}$/i.test(hex || '')) return hex;
  const n = parseInt(hex.slice(1), 16), ch = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(p < 0 ? v * (1 + p) : v + (255 - v) * p));
  return `#${ch.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
};
// the second accent when the palette has a real one, else a warm yellow (flames, stars)
const near = (a, b) => { if (!/^#[0-9a-f]{6}$/i.test(a || '') || !/^#[0-9a-f]{6}$/i.test(b || '')) return false; const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]) < 90; };
const inner = (c) => (near(warm(c), c.accent) ? shade(c.accent, 0.55) : warm(c));
const warm = (c) => (c.accent2 && c.accent2 !== c.light && c.accent2 !== c.accent ? c.accent2 : '#ffc23a');

// ---------- text ----------
let ctx = null;
const measure = (str, font, size, spacing = 0) => {
  if (!ctx && typeof document !== 'undefined') ctx = document.createElement('canvas').getContext('2d');
  if (!ctx) return str.length * size * 0.6;
  ctx.font = `${font.italic ? 'italic ' : ''}${font.w} ${size}px "${font.f}"`;
  return ctx.measureText(str).width + spacing * size * Math.max(0, str.length - 1);
};
// height of the letters (above the baseline) as the browser draws them
const ascent = (str, font, size) => { measure(str, font, size); const a = ctx ? ctx.measureText(str).actualBoundingBoxAscent : 0; return a > 0 ? a : size * 0.72; };
// font size that makes str fit maxW, at most max
export const fit = (str, font, maxW, max, spacing = 0) => Math.min(max, maxW / (measure(str, font, 100, spacing) / 100));
// one line of text; o: { font, size, fill, anchor, spacing (em), shadow, stroke, italic, rotate }
export const text = (str, x, y, o) => {
  const f = o.font, sp = o.spacing ? ` letter-spacing="${(o.spacing * o.size).toFixed(1)}"` : '';
  const style = `font-family="${f.f}" font-weight="${f.w}"${o.italic ? ' font-style="italic"' : ''} font-size="${o.size.toFixed(1)}" text-anchor="${o.anchor || 'middle'}"${sp}`;
  const rot = o.rotate ? ` transform="rotate(${o.rotate} ${x} ${y})"` : '';
  const sh = o.shadow ? `<text x="${r1(x + o.size * 0.05)}" y="${r1(y + o.size * 0.05)}" ${style} fill="${o.shadow}"${rot}>${X(str)}</text>` : '';
  const st = o.stroke ? ` stroke="${o.stroke}" stroke-width="${(o.size * 0.08).toFixed(1)}" paint-order="stroke" stroke-linejoin="round"` : '';
  return `${sh}<text x="${r1(x)}" y="${r1(y)}" ${style} fill="${o.fill}"${st}${rot}>${X(str)}</text>`;
};
// text along a circle: top = reads over the top (letters stand outward on radius r), bottom = reads under the bottom (letters hang inward from r)
const arcText = (str, cx, cy, r, bottom, o) => {
  const p = id('arc'), d = bottom ? `M${cx - r} ${cy}A${r} ${r} 0 0 0 ${cx + r} ${cy}` : `M${cx - r} ${cy}A${r} ${r} 0 0 1 ${cx + r} ${cy}`;
  const f = o.font, sp = o.spacing ? ` letter-spacing="${(o.spacing * o.size).toFixed(1)}"` : '';
  return `<path id="${p}" d="${d}" fill="none"/><text font-family="${f.f}" font-weight="${f.w}" font-size="${o.size.toFixed(1)}" fill="${o.fill}" text-anchor="middle"${sp}${bottom ? ' dominant-baseline="hanging"' : ''}><textPath href="#${p}" startOffset="50%">${X(str)}</textPath></text>`;
};
const servicesLine = (s) => s.map((w) => w.toUpperCase()).join(' • ');

// ---------- name shapes (the user, 2026-12-08) ----------
// Envelope warp: the name (letters standing on baseline `base`, their tops at base - cap) is cut into thin vertical slices and each
// slice is stretched so its letter tops land on top(x) and its baseline on bot(x). That bends real font letters like a designer's
// envelope distort, and it survives the PNG export (it is only clip paths and <use>).
// slices about 1 unit wide (steps on the letter tops stay invisible); geometricPrecision stops the browser snapping each slice's
// glyphs differently, which showed as fine stripes at small sizes
// inner may be a list of layers (shadow first): each layer is warped in its own full pass, so a slice's shadow never lands on
// the neighbouring slice's fill (that showed as dark stripes through badge names)
const warp = (inner, x0, x1, base, cap, top, bot, n = Math.min(480, Math.max(120, Math.round(x1 - x0)))) => {
  const L = Array.isArray(inner) ? inner : [inner], gs = L.map(() => id('wp')), dx = (x1 - x0) / n, cps = [], tf = [];
  let s = `<defs>${L.map((l, j) => `<g id="${gs[j]}" text-rendering="geometricPrecision">${l}</g>`).join('')}`;
  for (let i = 0; i < n; i++) {
    const xa = x0 + i * dx, xm = xa + dx / 2, t = top(xm), b = bot(xm), k = Math.max(0.3, (b - t) / cap), cp = id('ws');
    s += `<clipPath id="${cp}"><rect x="${(xa - dx * 0.6).toFixed(2)}" y="-4000" width="${(dx * 2.2).toFixed(2)}" height="8000"/></clipPath>`;
    cps.push(cp); tf.push(`translate(0 ${b.toFixed(2)}) scale(1 ${k.toFixed(4)}) translate(0 ${(-base).toFixed(2)})`);
  }
  s += '</defs>';
  gs.forEach((g) => { for (let i = 0; i < n; i++) s += `<use href="#${g}" clip-path="url(#${cps[i]})" transform="${tf[i]}"/>`; });
  return s;
};
const ellU = (u) => Math.sqrt(Math.max(0, 1 - u * u));
// the options. fit = the letter tops follow the frame's top edge (badge, roofline); elsewhere it falls back to arch.
// The others keep the name's full height in the middle and shrink toward the ends, so the logo's size never changes.
export const NAME_SHAPES = {
  none: { name: 'Straight' },
  fit: { name: 'Fit to frame (tops follow the shape above)' },
  arch: { name: 'Arch (top curves up)', env: (t, base, cap) => { const h = cap * (0.6 + 0.4 * ellU(2 * t - 1)); return [base - h, base]; } },
  bulge: { name: 'Bulge (fisheye)', env: (t, base, cap) => { const h = cap * (0.58 + 0.42 * ellU(2 * t - 1)), m = base - cap / 2; return [m - h / 2, m + h / 2]; } },
  valley: { name: 'Valley (top dips in)', env: (t, base, cap) => { const h = cap * (1 - 0.34 * ellU(2 * t - 1)); return [base - h, base]; } },
  flag: { name: 'Flag (wave)', env: (t, base, cap) => { const o = 0.13 * cap * Math.sin(2 * Math.PI * t); return [base - cap + o, base + o]; } },
  rise: { name: 'Rise (grows to the right)', env: (t, base, cap) => { const h = cap * (0.58 + 0.42 * t); return [base - h, base]; } },
};
// a name line drawn with a shape; xa..xb = where its letters are
const shaped = (inner, shape, xa, xb, base, cap, frameTop) => {
  // never stretched past 1.6x: past that the letters stop reading as the font
  if (shape === 'fit' && frameTop) return warp(inner, xa - 20, xb + 20, base, cap, (x) => Math.max(frameTop(x), base - cap * 1.6), () => base);
  const S = NAME_SHAPES[shape === 'fit' ? 'arch' : shape];
  if (!S || !S.env) return Array.isArray(inner) ? inner.join('') : inner;
  const T = (x) => Math.min(1, Math.max(0, (x - xa) / Math.max(1, xb - xa)));
  return warp(inner, xa - 20, xb + 20, base, cap, (x) => S.env(T(x), base, cap)[0], (x) => S.env(T(x), base, cap)[1]);
};
// a smoothed edge to lay letter tops under: edge(x) gives y; win = smoothing window (share of the width); never closer than `min`
const envelope = (edge, x0, x1, gap, win, min) => {
  const N = 240, xs = Array.from({ length: N + 1 }, (_, i) => x0 + (i / N) * (x1 - x0)), raw = xs.map((x) => edge(x));
  const r = Math.round(win * N), sm = raw.map((_, i) => { let s = 0, n = 0; for (let j = i - r; j <= i + r; j++) if (j >= 0 && j <= N) { s += raw[j]; n++; } return Math.max(s / n + gap, raw[i] + min); });
  return (x) => { const t = Math.min(N, Math.max(0, ((x - x0) / (x1 - x0)) * N)), i = Math.floor(t), f = t - i; return i >= N ? sm[N] : sm[i] * (1 - f) + sm[i + 1] * f; };
};
const polyAt = (pts, u) => { // y of a point list (x rising 0..1) at u
  for (let i = 1; i < pts.length; i++) if (u <= pts[i][0]) { const [xa, ya] = pts[i - 1], [xb, yb] = pts[i]; return xb === xa ? yb : ya + ((u - xa) / (xb - xa)) * (yb - ya); }
  return pts[pts.length - 1][1];
};

// ---------- icons (100 x 100) ----------
// One drawing system: shapes fill about 90 of the 100, light comes from the upper left, so each icon is its colour with a darker
// band along its right and bottom edges (the shape shifted up-left and clipped) and at most one highlight.
const DROP = 'M50 5C57 19 82 40 82 63A32 32 0 0 1 18 63C18 40 43 19 50 5Z';
const FLAME = 'M52 4C56 22 76 32 80 56C84 80 68 96 50 96C30 96 18 82 18 64C18 50 26 40 34 34C34 44 38 50 44 52C40 36 44 18 52 4Z';
const FLAME_IN = 'M51 44C54 56 66 62 66 76C66 87 59 94 50 94C41 94 34 87 34 78C34 70 38 66 42 62C42 68 45 72 48 72C46 62 47 52 51 44Z';
const FLAME_CORE = 'M50 70C53 76 58 79 58 85A8 8 0 0 1 42 85C42 80 46 76 50 70Z';
const SHIELD = 'M50 5 85 17V44C85 69 70 86 50 95 30 86 15 69 15 44V17Z';
const HOUSE = 'M50 10 92 47 86 54 82 50V92H18V50L14 54 8 47Z';
const clip = (d, inner) => { const k = id('ic'); return `<clipPath id="${k}"><path d="${d}"/></clipPath><g clip-path="url(#${k})">${inner}</g>`; };
// a filled shape with the darker right/bottom band
const solid = (d, col, dark, dx = -5, dy = -6) => `<path d="${d}" fill="${dark}"/>` + clip(d, `<path d="${d}" transform="translate(${dx} ${dy})" fill="${col}"/>`);
const dropArt = (col, dark, hl) => solid(DROP, col, dark) + (hl && !FLAT ?`<path d="M29 65c0-9 4-17 9-23" stroke="${hl}" stroke-width="5.5" fill="none" stroke-linecap="round"/><circle cx="31.5" cy="76.5" r="3.3" fill="${hl}"/>` : '');
const about = (cx, cy, k, inner) => `<g transform="translate(${cx} ${cy}) scale(${k}) translate(${-cx} ${-cy})">${inner}</g>`;
const at = (x, y, k, inner) => `<g transform="translate(${x} ${y}) scale(${k})">${inner}</g>`;
const snow = (col, w = 7) => [0, 60, 120, 180, 240, 300].map((a) => `<g transform="rotate(${a} 50 50)" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M50 50V8M50 22 40 13M50 22 60 13M50 36 42 29M50 36 58 29"/></g>`).join('')
  + `<path d="M50 39 59.5 44.5V55.5L50 61 40.5 55.5V44.5Z" fill="${col}"/>`;
// an open-end wrench standing up, then turned; the right half is the darker side
const wrench = (col, dark, rot, outline) => {
  const m = id('wr'), h = id('wh');
  const body = (fill, extra = '') => `<g fill="${fill}"${extra}><circle cx="50" cy="20" r="17"/><path d="M44.5 30h11l-1 52h-9Z"/><circle cx="50" cy="84" r="12"/></g>`;
  return `<defs><mask id="${m}"><rect x="-60" y="-60" width="220" height="220" fill="#fff"/><path d="M42.5 -4h15l-1.5 16a6 6 0 0 1-12 0Z" fill="#000"/><path d="M50 77.5 55.6 80.7V87.3L50 90.5 44.4 87.3V80.7Z" fill="#000"/></mask>
    <clipPath id="${h}"><rect x="50" y="-60" width="80" height="220"/></clipPath></defs>
    <g transform="rotate(${rot} 50 50)" mask="url(#${m})">${outline ? body(outline, ` stroke="${outline}" stroke-width="9" stroke-linejoin="round"`) : ''}${body(col)}<g clip-path="url(#${h})">${body(dark)}</g></g>`;
};
// clock arrow (24/7): an arc around the face ending in an arrowhead
const ARROW = (() => {
  const r = 44, a0 = (25 * Math.PI) / 180, a1 = (318 * Math.PI) / 180, P = (a) => [50 + r * Math.sin(a), 50 - r * Math.cos(a)];
  const [sx, sy] = P(a0), [ex, ey] = P(a1), dir = [Math.cos(a1), Math.sin(a1)], nrm = [Math.sin(a1), -Math.cos(a1)];
  const tip = [ex + dir[0] * 9, ey + dir[1] * 9], b1 = [ex + nrm[0] * 8, ey + nrm[1] * 8], b2 = [ex - nrm[0] * 8, ey - nrm[1] * 8];
  return { arc: `M${r1(sx)} ${r1(sy)}A${r} ${r} 0 1 1 ${r1(ex)} ${r1(ey)}`, head: `M${r1(tip[0])} ${r1(tip[1])}L${r1(b1[0])} ${r1(b1[1])}L${r1(b2[0])} ${r1(b2[1])}Z` };
})();
const ticks = (cx, cy, r0, r1_, angles, col, w) => angles.map((a) => { const s = Math.sin((a * Math.PI) / 180), co = Math.cos((a * Math.PI) / 180); return `<path d="M${r1(cx + r0 * s)} ${r1(cy - r0 * co)}L${r1(cx + r1_ * s)} ${r1(cy - r1_ * co)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`; }).join('');
const arcPath = (cx, cy, r, a0, a1) => { const P = (a) => [r1(cx + r * Math.sin((a * Math.PI) / 180)), r1(cy - r * Math.cos((a * Math.PI) / 180))], [sx, sy] = P(a0), [ex, ey] = P(a1); return `M${sx} ${sy}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${ex} ${ey}`; };

const D = (c, p = -0.3) => shade(c.main, p), DA = (c, p = -0.22) => shade(c.accent, p);
export const ICONS = {
  drop: { name: 'Water drop', svg: (c) => dropArt(c.main, D(c), c.light) },
  'drop-check': { name: 'Drop + check', svg: (c) => dropArt(c.main, D(c), c.light) + `<circle cx="69" cy="73" r="18" fill="${c.accent}" stroke="${c.light}" stroke-width="4"/><path d="M60.5 73.5 66.5 79.5 77.5 67.5" stroke="${c.light}" stroke-width="5.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` },
  'drop-house': { name: 'Drop + house', svg: (c) => dropArt(c.main, D(c)) + `<path d="M50 42 26.5 62.5l3.4 3.9 3.1-2.7V84h34V63.7l3.1 2.7 3.4-3.9Z" fill="${c.light}"/><rect x="44" y="69" width="12" height="15" rx="1.5" fill="${c.accent}"/>` },
  'drop-double': { name: 'Drop in a drop', svg: (c) => dropArt(c.main, D(c)) + about(50, 66, 0.56, `<path d="${DROP}" fill="${c.light}"/>`) + about(50, 70, 0.3, solid(DROP, c.accent, DA(c))) },
  'drop-ring': { name: 'Drop + splash ring', svg: (c) => `<ellipse cx="50" cy="85" rx="42" ry="9" fill="none" stroke="${c.accent}" stroke-width="4.5"/><ellipse cx="50" cy="85" rx="22" ry="4.5" fill="none" stroke="${c.accent}" stroke-width="4"/>`
    + `<circle cx="16" cy="70" r="3.5" fill="${c.accent}"/><circle cx="84" cy="70" r="3.5" fill="${c.accent}"/><circle cx="24" cy="60" r="2.5" fill="${c.accent}"/><circle cx="76" cy="60" r="2.5" fill="${c.accent}"/>`
    + at(20, 6, 0.6, dropArt(c.main, D(c), c.light)) },
  flame: { name: 'Flame', svg: (c) => solid(FLAME, c.accent, DA(c), -4, -3) + `<path d="${FLAME_IN}" fill="${inner(c)}"/><path d="${FLAME_CORE}" fill="${c.light}"/>` },
  snowflake: { name: 'Snowflake', svg: (c) => snow(c.main) },
  'hot-cold': { name: 'Heating + cooling', svg: (c) => clip('M50 4a46 46 0 1 1 0 92a46 46 0 1 1 0-92Z', `<rect x="0" y="0" width="48.5" height="100" fill="${c.accent}"/><rect x="51.5" y="0" width="50" height="100" fill="${c.main}"/>`)
    + at(8, 29, 0.42, `<path d="${FLAME}" fill="${c.light}"/><path d="${FLAME_IN}" fill="${c.accent}"/>`) + at(53, 32, 0.36, snow(c.light, 9)) },
  house: { name: 'House', svg: (c) => `<rect x="66" y="14" width="11" height="24" rx="1.5" fill="${DA(c)}"/><path d="M18 48 50 20 82 48V92H18Z" fill="${c.main}"/><path d="M50 20 82 48V92H70V50Z" fill="${D(c)}" opacity=".55"/>`
    + `<path d="M50 6 96 46 89 54 50 20 11 54 4 46Z" fill="${c.accent}"/><path d="M50 20 89 54 96 46 50 6Z" fill="${DA(c)}"/>`
    + `<rect x="42" y="62" width="16" height="30" rx="2" fill="${c.light}"/><circle cx="54" cy="78" r="1.8" fill="${c.main}"/>`
    + `<rect x="24" y="56" width="13" height="13" rx="1.5" fill="${c.light}"/><rect x="63" y="56" width="13" height="13" rx="1.5" fill="${c.light}"/><path d="M30.5 56v13M24 62.5h13M69.5 56v13M63 62.5h13" stroke="${c.main}" stroke-width="2"/>` },
  'house-drop': { name: 'House + drop', svg: (c) => solid(HOUSE, c.main, D(c), -4, -4) + about(50, 66, 0.46, dropArt(c.light, shade(c.light, -0.14))) + about(50, 74, 0.18, `<path d="${DROP}" fill="${c.accent}"/>`) },
  wrench: { name: 'Wrench', svg: (c) => wrench(c.main, D(c), 45) },
  wrenches: { name: 'Crossed wrenches', svg: (c) => wrench(c.main, D(c), 45) + wrench(c.accent, DA(c), -45, c.light) },
  pipe: { name: 'Pipe elbow', svg: (c) => `<path d="M10 32H46a26 26 0 0 1 26 26V90" stroke="${c.main}" stroke-width="22" fill="none"/>`
    + `<path d="M10 40H46a18 18 0 0 1 18 18V90" stroke="${D(c)}" stroke-width="6" fill="none"/><path d="M10 25H46a33 33 0 0 1 33 33V90" stroke="${c.light}" stroke-width="3" fill="none" opacity=".35"/>`
    + `<rect x="4" y="15" width="14" height="34" rx="3" fill="${c.accent}"/><rect x="13" y="15" width="5" height="34" rx="1" fill="${DA(c)}"/>`
    + `<rect x="55" y="82" width="34" height="14" rx="3" fill="${c.accent}"/><rect x="55" y="91" width="34" height="5" rx="1" fill="${DA(c)}"/>`
    + at(26, 50, 0.2, `<path d="${DROP}" fill="${c.accent}"/>`) },
  faucet: { name: 'Faucet', svg: (c) => `<rect x="2" y="27" width="10" height="20" rx="2.5" fill="${D(c)}"/><rect x="30" y="16" width="9" height="12" fill="${D(c)}"/>`
    + `<rect x="18" y="8" width="33" height="9" rx="4.5" fill="${c.accent}"/><rect x="35" y="8" width="16" height="9" rx="4.5" fill="${DA(c)}"/>`
    + `<path d="M12 26h40v4h18a22 22 0 0 1 22 22v8H76v-8a6 6 0 0 0-6-6H52v4H12Z" fill="${c.main}"/><path d="M12 42h40v8H12Z" fill="${D(c)}"/><path d="M76 52h16v8H76Z" fill="${D(c)}"/>`
    + `<rect x="73" y="58" width="22" height="6" rx="2" fill="${D(c)}"/>` + at(73, 66, 0.2, solid(DROP, c.accent, DA(c))) + at(78.5, 88, 0.1, `<path d="${DROP}" fill="${c.accent}"/>`) },
  shower: { name: 'Shower head', svg: (c) => `<path d="M18 96V36a22 22 0 0 1 22-22h16a10 10 0 0 1 10 10v5" stroke="${c.main}" stroke-width="8" fill="none" stroke-linecap="round"/>`
    + `<path d="M46 29h40l-6 15H52Z" fill="${c.main}"/><path d="M66 29h20l-6 15H66Z" fill="${D(c)}"/><rect x="48" y="43" width="36" height="5" rx="2.5" fill="${D(c)}"/>`
    + [[54, 46], [62, 59], [70, 73], [78, 86]].map(([x1, x2]) => `<path d="M${x1} 56L${x2} 94" stroke="${c.accent}" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="7 8"/>`).join('') },
  plunger: { name: 'Plunger', svg: (c) => `<rect x="44" y="4" width="12" height="56" rx="6" fill="${c.main}"/><rect x="50" y="4" width="6" height="56" rx="3" fill="${D(c)}"/>`
    + `<rect x="41" y="54" width="18" height="10" rx="2.5" fill="${D(c, -0.45)}"/>`
    + `<path d="M20 90C20 72 33 60 50 60S80 72 80 90Z" fill="${c.accent}"/><path d="M50 60C67 60 80 72 80 90H62C62 74 58 64 50 60Z" fill="${DA(c)}"/>`
    + `<rect x="14" y="87" width="72" height="9" rx="4.5" fill="${DA(c, -0.4)}"/><path d="M30 82c1-8 5-13 11-16" stroke="${c.light}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>` },
  'water-heater': { name: 'Water heater', svg: (c) => `<rect x="33" y="2" width="8" height="14" fill="${c.accent}"/><rect x="59" y="2" width="8" height="14" fill="${D(c)}"/>`
    + solid('M38 12H62A14 14 0 0 1 76 26V84H24V26A14 14 0 0 1 38 12Z', c.main, D(c), -6, 0)
    + `<rect x="30" y="22" width="3.5" height="58" rx="1.75" fill="${c.light}" opacity=".3"/><rect x="20" y="84" width="60" height="8" rx="3" fill="${D(c, -0.45)}"/><rect x="26" y="92" width="7" height="5" fill="${D(c, -0.45)}"/><rect x="67" y="92" width="7" height="5" fill="${D(c, -0.45)}"/>`
    + `<circle cx="50" cy="36" r="10" fill="${c.light}"/><path d="M50 36 56 30" stroke="${c.accent}" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="36" r="2.4" fill="${c.main}"/>`
    + `<rect x="37" y="56" width="26" height="22" rx="5" fill="${D(c, -0.5)}"/>` + at(41.5, 58, 0.18, `<path d="${FLAME}" fill="${c.accent}"/><path d="${FLAME_IN}" fill="${warm(c)}"/>`) },
  gauge: { name: 'Pressure gauge', svg: (c) => `<rect x="43" y="82" width="14" height="10" fill="${D(c)}"/><rect x="38" y="89" width="24" height="8" rx="2" fill="${c.accent}"/>`
    + `<circle cx="50" cy="46" r="42" fill="${c.main}"/><path d="M50 4a42 42 0 0 1 0 84Z" fill="${D(c)}" opacity=".5"/><circle cx="50" cy="46" r="33" fill="${c.light}"/>`
    + `<path d="${arcPath(50, 46, 26, 60, 132)}" stroke="${c.accent}" stroke-width="6" fill="none"/>`
    + ticks(50, 46, 24, 31, [-132, -66, 0, 66, 132], c.main, 3.5) + ticks(50, 46, 28, 31, [-99, -33, 33, 99], c.main, 2.5)
    + `<path d="M50 46 70 30" stroke="${c.accent}" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="46" r="6.5" fill="${c.main}"/><circle cx="50" cy="46" r="2.4" fill="${c.light}"/>` },
  waves: { name: 'Waves', svg: (c) => [[28, c.main], [50, c.accent], [72, c.main]].map(([y, col]) => `<path d="M6 ${y}c7-8 15-8 22 0s15 8 22 0 15-8 22 0 15-8 22 0" stroke="${col}" stroke-width="9" fill="none" stroke-linecap="round"/>`).join('') },
  bolt: { name: 'Lightning (electrical)', svg: (c) => { const d = 'M60 3 20 57H46L38 97 82 39H56L68 3Z'; return `<path d="${d}" fill="${c.accent}"/>` + clip(d, `<path d="M52 -5H110V105H40Z" fill="${DA(c)}"/>`) + `<path d="M57 9 30 46" stroke="${c.light}" stroke-width="3" stroke-linecap="round" opacity=".45"/>`; } },
  clock: { name: 'Clock (same day / 24-7)', svg: (c) => `<path d="${ARROW.arc}" stroke="${c.accent}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="${ARROW.head}" fill="${c.accent}" stroke="${c.accent}" stroke-width="2" stroke-linejoin="round"/>`
    + `<circle cx="50" cy="50" r="35" fill="${c.main}"/><path d="M50 15a35 35 0 0 1 0 70Z" fill="${D(c)}" opacity=".5"/><circle cx="50" cy="50" r="28" fill="${c.light}"/>`
    + ticks(50, 50, 21, 26, [0, 90, 180, 270], c.main, 4) + ticks(50, 50, 23, 26, [30, 60, 120, 150, 210, 240, 300, 330], c.main, 2)
    + `<path d="M50 50V32M50 50 61 57" stroke="${c.main}" stroke-width="5" stroke-linecap="round"/><path d="M50 50 39 68" stroke="${c.accent}" stroke-width="2.5" stroke-linecap="round"/><circle cx="50" cy="50" r="4" fill="${c.accent}"/>` },
  shield: { name: 'Shield (guarantee)', svg: (c) => `<path d="${SHIELD}" fill="${c.main}"/>` + clip(SHIELD, `<rect x="50" y="0" width="50" height="100" fill="${D(c)}"/>`)
    + about(50, 48, 0.84, `<path d="${SHIELD}" fill="none" stroke="${c.light}" stroke-width="3" opacity=".9"/>`)
    + `<path d="M33 49 45 61 68 36" stroke="${c.light}" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` },
};
// icons that stay readable small (badge top, geometric mark)
export const SMALL_ICONS = ['drop', 'drop-check', 'flame', 'snowflake', 'house', 'house-drop', 'wrench', 'bolt', 'shield', 'faucet'];
const small = (k) => (SMALL_ICONS.includes(k) ? k : 'drop');
// an icon as its own <svg>, or placed in a box (x, y, size) inside a bigger drawing
export const iconSvg = (k, c, size = 100) => `<svg viewBox="0 0 100 100" width="${size}" height="${size}">${ICONS[k].svg(c)}</svg>`;
// the real drawn box of an icon (it often does not fill its 100 box); measured in the browser, the whole box when there is none
const glyphBox = (k) => {
  const whole = { x: 0, y: 0, width: 100, height: 100 };
  if (typeof document === 'undefined') return whole;
  try {
    const sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.setAttribute('viewBox', '0 0 100 100'); sv.style.cssText = 'position:absolute;left:-9999px;top:0;width:100px;height:100px';
    sv.innerHTML = ICONS[k].svg({ main: '#000000', accent: '#000000', accent2: '#000000', ink: '#000000', light: '#ffffff' }); document.body.appendChild(sv);
    const b = sv.getBBox(); sv.remove(); return b.width > 1 && b.height > 1 ? { x: b.x, y: b.y, width: b.width, height: b.height } : whole;
  } catch { return whole; }
};
const place = (k, c, x, y, s) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${s / 100})">${ICONS[k].svg(c)}</g>`;
// an icon centred on (cx, cy), its real drawing scaled to fit a box of size
const placeFit = (k, c, cx, cy, size) => { const g = glyphBox(k), s = size / Math.max(g.width, g.height); return `<g transform="translate(${r1(cx)} ${r1(cy)}) scale(${s.toFixed(4)}) translate(${r1(-(g.x + g.width / 2))} ${r1(-(g.y + g.height / 2))})">${ICONS[k].svg(c)}</g>`; };
const star = (cx, cy, r, fill) => `<path d="M${Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5, q = i % 2 ? r * 0.45 : r; return `${r1(cx + q * Math.sin(a))} ${r1(cy - q * Math.cos(a))}`; }).join('L')}Z" fill="${fill}"/>`;

// ---------- badge shapes ----------
// A badge is a top edge + a bottom edge (point lists: x 0..1 across, y 0..1 = how far the edge dips, 0 = highest) and is SIZED TO ITS NAME
// (the user, 2026-12-08): the name is stretched to fill the badge's width, and the badge gets taller or shorter around it.
const sample = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
const ell = (u) => Math.sqrt(Math.max(0, 1 - u * u));
const merlons = (() => { const m = 0.14, g = 0.075, p = []; for (let k = 0; k < 5; k++) { const x = k * (m + g); p.push([x, 0], [x + m, 0]); if (k < 4) p.push([x + m, 1], [x + m + g, 1]); } return p; })();
// shaped: the top has a peak or curve, so the name's tops follow it by default (name shape "fit"); smooth = how much the letters round it off
export const TOPS = {
  flat: { name: 'Flat', h: 0, pts: [[0, 0], [1, 0]] },
  notch: { name: 'Cut corners', h: 18, pts: [[0, 1], [0.07, 0], [0.93, 0], [1, 1]] },
  dome: { name: 'Dome', h: 60, shaped: true, smooth: 0.02, pts: sample(24, (x) => [x, 1 - ell(2 * x - 1)]) },
  gable: { name: 'Roof peak', h: 54, shaped: true, smooth: 0.035, pts: [[0, 1], [0.5, 0], [1, 1]] },
  mountain: { name: 'Mountain range, snowy summit', h: 86, cap: true, shaped: true, smooth: 0.11, pts: [[0, 1], [0.13, 0.6], [0.22, 0.68], [0.36, 0.3], [0.43, 0.4], [0.5, 0], [0.58, 0.34], [0.66, 0.26], [0.82, 0.64], [0.9, 0.56], [1, 1]] },
  waves: { name: 'Waves', h: 30, pts: sample(48, (x) => [x, 0.5 + 0.5 * Math.sin(Math.PI * 6 * x)]) },
  castle: { name: 'Castle wall', h: 24, pts: merlons },
};
export const BOTTOMS = {
  flat: { name: 'Flat', h: 0, pts: [[0, 0], [1, 0]] },
  point: { name: 'Shield point', h: 58, pts: [[0, 0], [0.5, 1], [1, 0]] },
  round: { name: 'Round', h: 50, pts: sample(24, (x) => [x, ell(2 * x - 1)]) },
  notch: { name: 'Cut corners', h: 16, pts: [[0, 0], [0.07, 1], [0.93, 1], [1, 0]] },
  waves: { name: 'Waves', h: 26, pts: sample(48, (x) => [x, 0.5 - 0.5 * Math.sin(Math.PI * 6 * x)]) },
};
// presets: a named favourite = a top + a bottom (+ extras). A spec can still set top / bottom / topPoints itself
export const FRAMES = {
  shield: { name: 'Hex shield (Same Day)', top: 'notch', bottom: 'point' },
  oval: { name: 'Oval (Continental)', top: 'dome', bottom: 'round', waves: true },
  notched: { name: 'Notched sign (Morrison)', top: 'notch', bottom: 'notch' },
  sign: { name: 'Retro sign (Bucky Holland)', top: 'flat', bottom: 'flat', script: true },
  arch: { name: 'Arched badge (Elkhorn)', top: 'dome', bottom: 'point' },
  ticket: { name: 'Ticket frame (Precision)', top: 'flat', bottom: 'notch', invert: true },
  capsule: { name: 'Capsule (Advanced)', top: 'notch', bottom: 'round' },
  mountain: { name: 'Mountain top (Summit)', top: 'mountain', bottom: 'flat' },
  roof: { name: 'Roof top (home services)', top: 'gable', bottom: 'notch' },
  castle: { name: 'Castle top (Keystone, Fortress)', top: 'castle', bottom: 'point' },
  tide: { name: 'Wave top and bottom (Harbor)', top: 'waves', bottom: 'waves', script: true },
};
// services ribbon with folded tails and stitching, centred on cx, y = its middle
export const ribbon = (cx, y, w, h, c, label) => {
  const l = cx - w / 2, r = cx + w / 2, t = y - h / 2, b = y + h / 2, off = h * 0.3, tail = h * 0.85, fold = h * 0.3;
  const size = label ? fit(label, SERVICE, w - 36, h * 0.42, 0.08) : 0, cap = label ? ascent(label, SERVICE, size) : 0;
  const tl = shade(c.accent, -0.28), fd = shade(c.accent, -0.5);
  return `<path d="M${l + fold} ${t + off}H${l - tail}l${r1(h * 0.32)} ${h / 2}-${r1(h * 0.32)} ${h / 2}H${l + fold}Z" fill="${tl}"/>`
    + `<path d="M${r - fold} ${t + off}H${r + tail}l-${r1(h * 0.32)} ${h / 2} ${r1(h * 0.32)} ${h / 2}H${r - fold}Z" fill="${tl}"/>`
    + `<path d="M${l} ${b}H${l + fold}V${b + off}Z" fill="${fd}"/><path d="M${r} ${b}H${r - fold}V${b + off}Z" fill="${fd}"/>`
    + `<rect x="${l}" y="${t}" width="${w}" height="${h}" fill="${c.accent}"/>`
    + `<path d="M${l + 6} ${t + 4.5}H${r - 6}M${l + 6} ${b - 4.5}H${r - 6}" stroke="${c.light}" stroke-width="1.3" stroke-dasharray="4 3" opacity=".55"/>`
    + (label ? text(label, cx, y + cap / 2, { font: SERVICE, size, fill: c.light, spacing: 0.08 }) : '');
};

// ---------- extras ----------
export const EXTRAS = {
  ribbon: { name: 'Folded ribbon', svg: (c) => `<svg viewBox="0 0 400 80">${ribbon(200, 36, 300, 46, c, 'PLUMBING • HEATING • DRAINS')}</svg>` },
  band: { name: 'Slanted band (Alert)', svg: (c) => { const l = 'PLUMBING • LEAK DETECT • DRAINS', z = fit(l, SERVICE, 290, 18, 0.06); return `<svg viewBox="0 0 400 80"><path d="M46 24H386L366 64H26Z" fill="${shade(c.accent, -0.35)}"/><path d="M40 18H380L360 58H20Z" fill="${c.accent}"/>${text(l, 200, 38 + ascent(l, SERVICE, z) / 2, { font: SERVICE, size: z, fill: c.light, spacing: 0.06 })}</svg>`; } },
  swoosh: { name: 'Swoosh underline', svg: (c) => `<svg viewBox="0 0 400 80"><path d="M20 58C120 20 260 14 380 26C260 26 130 36 20 68Z" fill="${c.accent}"/><path d="M60 64C150 44 250 38 340 38C250 44 160 54 60 70Z" fill="${c.main}"/></svg>` },
  speed: { name: 'Speed lines', svg: (c) => `<svg viewBox="0 0 400 80">${[0, 1, 2].map((i) => `<path d="M${40 + i * 22} ${16 + i * 18}H${300 - i * 50}a6 6 0 0 1 0 12H${34 + i * 22}Z" fill="${i % 2 ? c.main : c.accent}"/>`).join('')}</svg>` },
  waves: { name: 'Water strip (Continental)', svg: (c) => `<svg viewBox="0 0 400 80"><path d="M10 34q24-16 48 0t48 0 48 0 48 0 48 0 48 0 48 0 48 0V78H10Z" fill="${shade(c.main, 0.35)}"/><path d="M10 46q24-16 48 0t48 0 48 0 48 0 48 0 48 0 48 0 48 0V78H10Z" fill="${c.main}"/></svg>` },
  sunburst: { name: 'Sunburst (Jerry\'s)', svg: (c) => `<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="96" fill="${c.accent}"/>${sunburst(100, 100, 92, shade(c.accent, 0.3))}<circle cx="100" cy="100" r="88" fill="none" stroke="${c.light}" stroke-width="2" opacity=".6"/></svg>` },
  divider: { name: 'Dot divider + slogan', svg: (c) => `<svg viewBox="0 0 400 80"><path d="M20 28H185M215 28H380" stroke="${c.main}" stroke-width="2.5"/><circle cx="200" cy="28" r="5" fill="${c.accent}"/>${text('LOCAL. RELIABLE. PROFESSIONAL.', 200, 62, { font: SERVICE, size: 15, fill: c.main, spacing: 0.22 })}</svg>` },
  est: { name: 'Established stamp', svg: (c) => `<svg viewBox="0 0 400 80"><path d="M70 40H140M260 40H330" stroke="${c.main}" stroke-width="2.5"/>${star(152, 40, 6, c.accent)}${star(248, 40, 6, c.accent)}${text('EST. 1998', 200, 48, { font: SERVICE, size: 22, fill: c.main, spacing: 0.2 })}</svg>` },
};
const sunburst = (cx, cy, r, col) => Array.from({ length: 18 }, (_, i) => {
  const a = (i / 18) * Math.PI * 2, b = a + Math.PI / 18;
  return `<path d="M${cx} ${cy}L${r1(cx + r * Math.cos(a))} ${r1(cy + r * Math.sin(a))}L${r1(cx + r * Math.cos(b))} ${r1(cy + r * Math.sin(b))}Z" fill="${col}" opacity=".6"/>`;
}).join('');

// ---------- modern helpers (2026-12-08) ----------
// the user: "modern looking, kind of the opposite of retro". One brand colour + one accent, flat, a quiet spaced services line
const QUIET = { f: 'Montserrat', w: 600 };
const descent = (str, font, size) => { measure(str, font, size); const d = ctx ? ctx.measureText(str).actualBoundingBoxDescent : 0; return d > 0 ? d : 0; };
const nameCase = (o) => (o.case === 'upper' ? o.name.toUpperCase() : o.case === 'lower' ? o.name.toLowerCase() : o.name);
const quietLine = (s) => (s || []).filter(Boolean).map((w) => w.toUpperCase()).join('  ·  ');
// one line, or two balanced lines when one line would come out smaller than min; every line the same size
const nameLines = (name, font, maxW, max, min) => {
  const one = fit(name, font, maxW, max), words = name.split(/\s+/).filter(Boolean);
  if (one >= min || words.length < 2) return { lines: [name], size: one };
  let best = 1, gap = 1e9;
  for (let i = 1; i < words.length; i++) { const d = Math.abs(measure(words.slice(0, i).join(' '), font, 100) - measure(words.slice(i).join(' '), font, 100)); if (d < gap) { gap = d; best = i; } }
  const lines = [words.slice(0, best).join(' '), words.slice(best).join(' ')];
  return { lines, size: Math.min(...lines.map((l) => fit(l, font, maxW, max))) };
};
// the name lines and the quiet services line as one measured block; draw(x, top, anchor) places it
const nameBlock = (o, lines, size, extraW = 0) => {
  const f = o.font, c = o.c, lw = lines.map((l) => measure(l, f, size)), wN = Math.max(...lw.map((w, i) => w + (i === lines.length - 1 ? extraW : 0)));
  const a0 = ascent(lines[0], f, size), lh = size * 1.04, lastBase = a0 + (lines.length - 1) * lh, nameBot = lastBase + descent(lines[lines.length - 1], f, size);
  const sl = quietLine(o.services), ss = sl ? Math.min(17, fit(sl, QUIET, Math.max(wN, 200), 17, 0.2)) : 0;
  const sBase = sl ? nameBot + Math.max(14, size * 0.24) + ascent(sl, QUIET, ss) : 0, h = sl ? sBase + 2 : nameBot;
  const w = Math.max(wN, sl ? measure(sl, QUIET, ss, 0.2) : 0);
  const draw = (x, top, anchor) => lines.map((l, i) => text(l, x, top + a0 + i * lh, { font: f, size, fill: o.nameColor || c.main, anchor })).join('')
    + (sl ? text(sl, x, top + sBase, { font: QUIET, size: ss, fill: c.ink, anchor, spacing: 0.2 }).replace('<text ', '<text opacity=".7" ') : '');
  return { w, h, lastBase, draw };
};
// the mark: the icon, flat, alone or reversed out of a rounded square or a circle in the brand colour
const mark = (o, cx, cy, S) => {
  const c = o.c, k = o.icon && ICONS[o.icon] ? o.icon : null, tile = o.tile || (o.ring ? 'square' : 'none');
  if (!k) return '';
  if (tile === 'none') return placeFit(k, c, cx, cy, S);
  const bg = tile === 'circle' ? `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(S / 2)}" fill="${c.main}"/>`
    : `<rect x="${r1(cx - S / 2)}" y="${r1(cy - S / 2)}" width="${r1(S)}" height="${r1(S)}" rx="${r1(S * 0.24)}" fill="${c.main}"/>`;
  return bg + placeFit(k, { ...c, main: c.light, ink: c.light, light: c.main }, cx, cy, S * (tile === 'circle' ? 0.56 : 0.6));
};

// the name shape a spec asked for; shaped tops default to fitting the frame (spec.warp false, from before the options, = straight)
const shapeOf = (o, dflt) => (NAME_SHAPES[o.nameShape] ? o.nameShape : o.warp === false ? 'none' : dflt);

// ---------- layouts ----------
// o: { name (the big word), script (optional small script word), services: [3], slogan, est, c, icon, font, scriptFont, frame, nameShape }
export const LAYOUTS = {
  badge: { name: '1. Badge / emblem', draw: (o) => {
    const c = o.c, F = FRAMES[o.frame || 'shield'] || FRAMES.shield, inv = F.invert, font = o.font, W = 380, R = 36;
    const custom = o.top === 'custom' && o.topPoints, T = custom ? { h: 60, shaped: true, smooth: 0.08, pts: o.topPoints } : TOPS[o.top] || TOPS[F.top];
    const bKey = BOTTOMS[o.bottom] ? o.bottom : F.bottom, B = BOTTOMS[bKey];
    const at = o.iconAt || (o.icon ? 'top' : 'none'), hasIcon = !!(o.icon && ICONS[o.icon]) && at !== 'none';
    const side = o.icon && ICONS[o.icon] && ['left', 'right'].includes(o.iconAt), PAD = side ? 54 : 32;   // a side icon takes a little of the name's width
    const body = inv ? c.light : c.main, nameFill = o.nameColor || (inv ? c.main : c.light);
    // the name: one line, or two when it is long; each line is stretched to fill the width and all lines get the same height
    const words = o.name.toUpperCase().split(/\s+/).filter(Boolean), full = words.join(' '); let lines = [full];
    if (words.length > 1 && fit(full, font, W - 2 * PAD, 400) < 52) {
      let best = 1, gap = 1e9;
      for (let i = 1; i < words.length; i++) { const d = Math.abs(words.slice(0, i).join(' ').length - words.slice(i).join(' ').length); if (d < gap) { gap = d; best = i; } }
      lines = [words.slice(0, best).join(' '), words.slice(best).join(' ')];
    }
    const sizes = lines.map((l) => fit(l, font, W - 2 * PAD, 400)), caps = sizes.map((z, i) => ascent(lines[i], font, z));
    const Hi = Math.max(58, Math.min(140, (caps.reduce((a, b) => a + b, 0) / caps.length) * 1.35));
    const withScript = !!(o.script && F.script), shape = shapeOf(o, T.shaped && !withScript ? 'fit' : 'none');
    // the badge is built down from its name: top zone, name lines, services ribbon, est., bottom zone
    const TH = T.h; let y = Math.max(TH + 22, hasIcon && at === 'top' ? R * 0.6 + 14 : 0), content = '', frameTop = null;
    if (shape === 'fit' && T.shaped && !withScript) {
      // FIT TO FRAME: the first line moves up into the shaped top and its letter tops follow the edge (kept clear of the snow cap
      // and of an icon riding the top), its ends standing at their normal height
      const edge = (x) => {
        let e = polyAt(T.pts, x / W) * TH;
        if (T.cap && x > 0.4 * W && x < 0.6 * W) e = Math.max(e, (0.45 - Math.abs(x / W - 0.5) * 0.9) * TH + 6);
        if (hasIcon && at === 'top' && Math.abs(x - W / 2) < R + 12) e = Math.max(e, -R * 0.4 + Math.sqrt((R + 12) ** 2 - (x - W / 2) ** 2) - 18);
        return e;
      };
      // (the user, 2026-12-08) the letter tops make ONE smooth peak in the middle (the top's own profile: dome, roof, or a bell for a
      // mountain), never following each jag or dipping around the icon: the peak is just as high as fits under the edge everywhere
      const e = envelope(edge, 0, W, 24, 0.012, 16);
      const tw = measure(lines[0], font, sizes[0]), xa = W / 2 - tw / 2, xb = W / 2 + tw / 2;
      let lo = 0; for (let k = 0; k <= 60; k++) lo = Math.max(lo, e(xa + ((xb - xa) * k) / 60));
      y = lo;
      const q = Math.sqrt(1.006), prof = o.top === 'dome' ? (t) => 1 - t * t : o.top === 'gable' ? (t) => (q - Math.sqrt(t * t + 0.006)) / (q - Math.sqrt(0.006)) : (t) => (1 - t * t) ** 2;
      const tOf = (x) => Math.min(1, Math.abs((x - W / 2) / ((xb - xa) / 2)));
      let h = 1e9; for (let k = 0; k <= 120; k++) { const x = xa + ((xb - xa) * k) / 120, p = prof(tOf(x)); if (tOf(x) < 0.92) h = Math.min(h, (lo - e(x)) / p); }
      h = Math.max(0, Math.min(h, caps[0] * 0.6 * (Hi / caps[0])));
      frameTop = (x) => lo - h * prof(tOf(x));   // the line's normal top sits on the lowest point of the edge over its letters, so nothing gets shorter
    }
    if (withScript) { const ss = fit(o.script, o.scriptFont, 190, 50); content += text(o.script, W / 2, y + 34, { font: o.scriptFont, size: ss, fill: c.accent2 === c.light ? c.accent : c.accent2, stroke: c.ink, rotate: -6 }); y += 46; }
    const nameTop = y;
    lines.forEach((l, i) => {
      const k = Hi / caps[i], g = (t) => `<g transform="translate(${W / 2} ${r1(y + Hi)}) scale(1 ${k.toFixed(3)})">${t}</g>`, so = sizes[i] * 0.05;
      const lay = [g(text(l, so, so, { font, size: sizes[i], fill: inv ? (c.accent2 === c.light ? shade(c.main, 0.6) : c.accent2) : c.ink })), g(text(l, 0, 0, { font, size: sizes[i], fill: nameFill }))], line = lay.join('');
      const tw = measure(l, font, sizes[i]);
      content += i === 0 ? shaped(lay, shape, W / 2 - tw / 2, W / 2 + tw / 2, y + Hi, Hi, frameTop) : line;
      y += Hi + 8;
    });
    const nameEnd = y - 8, ribY = nameEnd + 41; content += ribbon(W / 2, ribY, W - 20, 42, c, servicesLine(o.services));
    let endY = ribY + 21 + 8, BH = B.h; const estFill = inv ? c.main : c.light, estLow = !!o.est && ['point', 'round'].includes(bKey) && !(hasIcon && at === 'bottom');
    if (o.est && !estLow) { content += text(`EST. ${o.est}`, W / 2, endY + 22, { font: SERVICE, size: 14, fill: estFill, spacing: 0.25 }); endY += 32; }
    if (estLow) BH = Math.max(BH, 58);
    const shoulder = endY + 18, H = shoulder + BH;
    if (estLow) content += text(`EST. ${o.est}`, W / 2, shoulder + 26, { font: SERVICE, size: 14, fill: estFill, spacing: 0.25 });
    const pts = [...T.pts.map(([x, y2]) => [x * W, y2 * TH]), ...B.pts.map(([x, y2]) => [x * W, shoulder + y2 * BH]).reverse()];
    const d = 'M' + pts.map(([x, y2]) => `${x.toFixed(1)} ${y2.toFixed(1)}`).join('L') + 'Z', cl = id('cl');
    // outer ink edge, the body, a light sheen on its top half, and an inset keyline the same distance from every edge
    let s = `<path d="${d}" fill="${c.ink}" stroke="${c.ink}" stroke-width="16" stroke-linejoin="round"/>`
      + `<path d="${d}" fill="${body}" stroke="${inv ? c.accent : c.light}" stroke-width="5" stroke-linejoin="round"/>`
      + `<clipPath id="${cl}"><path d="${d}"/></clipPath>`
      + `<g clip-path="url(#${cl})"><path d="${d}" fill="none" stroke="${inv ? c.main : shade(c.main, 0.3)}" stroke-width="25" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${body}" stroke-width="20" stroke-linejoin="round"/>`
      + `<ellipse cx="${W / 2}" cy="${-H * 0.2}" rx="${W * 0.85}" ry="${H * 0.55}" fill="#fff" opacity="${inv ? 0 : 0.06}"/></g>`;
    if (T.cap) s += `<path clip-path="url(#${cl})" d="M${0.4 * W} -6H${0.6 * W}V${0.42 * TH}L${0.545 * W} ${0.27 * TH}L${0.5 * W} ${0.45 * TH}L${0.455 * W} ${0.27 * TH}L${0.4 * W} ${0.42 * TH}Z" fill="${c.light}"/>`;
    if (F.waves) s += `<path clip-path="url(#${cl})" d="M-10 ${ribY + 34}${'q25-16 50 0t50 0 '.repeat(5)}${'t50 0 '.repeat(4)}V${H + 10}H-10Z" fill="${c.accent2 === c.light ? shade(c.main, 0.3) : c.accent2}"/>`;
    s += content;
    // the icon rides over an edge of the badge (top centre by default), on a medallion with its own keyline
    const spot = { top: [W / 2, -R * 0.4], bottom: [W / 2, H + R * 0.4], left: [-R * 0.35, (nameTop + nameEnd) / 2], right: [W + R * 0.35, (nameTop + nameEnd) / 2] }[at];
    if (hasIcon && spot) s += `<circle cx="${spot[0]}" cy="${spot[1]}" r="${R}" fill="${body}" stroke="${c.ink}" stroke-width="6"/><circle cx="${spot[0]}" cy="${spot[1]}" r="${R - 6}" fill="none" stroke="${inv ? c.main : shade(c.main, 0.3)}" stroke-width="1.6"/>`
      + placeFit(o.icon, inv ? c : { ...c, main: c.light, light: c.main }, spot[0], spot[1], 46);
    const ex = (k) => (hasIcon && at === k ? 40 : 0), mT = hasIcon && at === 'top' ? 56 : 14, mB = hasIcon && at === 'bottom' ? 62 : 14;
    return { vb: `${-26 - ex('left')} ${-mT} ${W + 52 + ex('left') + ex('right')} ${r1(H + mT + mB)}`, s };
  } },
  side: { name: '2. Icon + wordmark', draw: (o) => {
    // Rebuilt 2026-12-08 (the user): the geometry comes from the real sizes, so nothing floats. The ring is fitted to the icon's
    // actual drawing, which is centred in it; the text lines are measured and stacked tight as one group; the group is centred
    // on the ring's centre line; the whole logo is cropped to an even margin.
    const c = o.c, M = 12, D2 = 176, R = D2 / 2, CY = 100, GAP = 26;
    const name = o.name.toUpperCase(), size = fit(name, o.font, 330, 96), wN = measure(name, o.font, size);
    const sl = servicesLine(o.services), ss = fit(sl, SERVICE, wN, 22, 0.1), wS = measure(sl, SERVICE, ss, 0.1);
    const sg = o.slogan ? o.slogan.toUpperCase() : '', gs = sg ? Math.min(15, fit(sg, SERVICE, wN, 15, 0.2)) : 0, wG = sg ? measure(sg, SERVICE, gs, 0.2) : 0;
    const tw = Math.max(wN, wS, wG), tx = M + D2 + GAP;
    // stack the lines by their real letter heights, then centre the stack on CY
    const aN = ascent(name, o.font, size), aS = ascent(sl, SERVICE, ss), aG = sg ? ascent(sg, SERVICE, gs) : 0;
    const gN = Math.max(8, size * 0.16), gR = Math.max(7, ss * 0.45);
    const yS = aN + gN + aS, yR = yS + gR, yG = yR + gR + aG, H = sg ? yG : yS, top = CY - H / 2;
    let s = '', cx = M + R;
    if (o.icon && ICONS[o.icon]) {
      const g = glyphBox(o.icon), diag = Math.hypot(g.width, g.height) / 2, k = Math.min((o.ring ? 0.9 * (R - 12) : R) / diag, (o.ring ? 1.3 * R : 2 * R) / Math.max(g.width, g.height));
      const at = `translate(${cx} ${CY}) scale(${k}) translate(${-(g.x + g.width / 2)} ${-(g.y + g.height / 2)})`;
      if (o.ring) s += `<circle cx="${cx}" cy="${CY}" r="${R}" fill="${c.main}"/><path d="M${cx} ${CY - R}a${R} ${R} 0 0 1 0 ${2 * R}Z" fill="${shade(c.main, -0.2)}" opacity=".5"/><circle cx="${cx}" cy="${CY}" r="${R - 9}" fill="none" stroke="${c.light}" stroke-width="3"/><g transform="${at}">${ICONS[o.icon].svg({ ...c, main: c.light, light: c.main })}</g>`;
      else s += `<g transform="${at}">${ICONS[o.icon].svg(c)}</g>`;
    }
    s += shaped(text(name, tx, top + aN, { font: o.font, size, fill: o.nameColor || c.main, anchor: 'start' }), shapeOf(o, 'none'), tx, tx + wN, top + aN, aN);
    s += text(sl, tx, top + yS, { font: SERVICE, size: ss, fill: c.accent, anchor: 'start', spacing: 0.1 });
    if (sg) s += `<path d="M${tx} ${r1(top + yR)}H${r1(tx + tw)}" stroke="${c.main}" stroke-width="2"/>` + text(sg, tx, top + yG, { font: SERVICE, size: gs, fill: c.main, anchor: 'start', spacing: 0.2 });
    return { vb: `0 0 ${(tx + tw + M).toFixed(1)} 200`, s };
  } },
  slant: { name: '3. Bold slanted wordmark', draw: (o) => {
    const c = o.c, name = o.name.toUpperCase(), f = o.font, size = fit(name, f, 460, 120), cap = ascent(name, f, size), base = 110;
    let s = [0, 1, 2].map((i) => `<path d="M${14 + i * 14} ${40 + i * 22}H${118 - i * 22}a5 5 0 0 1 0 10H${8 + i * 14}Z" fill="${i === 1 ? c.main : c.accent}"/>`).join('');
    const w = measure(name, f, size), nm = [text(name, 290 + size * 0.05, base + size * 0.05, { font: f, size, fill: c.main, italic: f.italic }), text(name, 290, base, { font: f, size, fill: o.nameColor || c.accent, italic: f.italic, stroke: c.light })];
    s += `<g transform="skewX(${f.italic ? 0 : -12}) translate(${f.italic ? 0 : 22} 0)">${shaped(nm, shapeOf(o, 'none'), 290 - w / 2, 290 + w / 2, base, cap)}</g>`;
    const sl = servicesLine(o.services), ss = fit(sl, SERVICE, 400, 22, 0.06);
    s += `<path d="M76 138H546L526 182H56Z" fill="${shade(c.main, -0.35)}"/><path d="M70 132H540L520 176H50Z" fill="${c.main}"/>` + text(sl, 295, 154 + ascent(sl, SERVICE, ss) / 2, { font: SERVICE, size: ss, fill: c.light, spacing: 0.06 });
    return { vb: '0 0 560 192', s };
  } },
  script: { name: '4. Script over block', draw: (o) => {
    const c = o.c, name = o.name.toUpperCase(), sw = o.script || 'The';
    const ss = fit(sw, o.scriptFont, 220, 80); let s = text(sw, 150, 70, { font: o.scriptFont, size: ss, fill: c.accent, rotate: -6 });
    if (o.icon) s += place(small(o.icon), c, 150 + measure(sw, o.scriptFont, ss) / 2 + 16, 14, 64);
    const size = fit(name, o.font, 440, 120), base = 80 + size * 0.78, w = measure(name, o.font, size);
    s += shaped(text(name, 240, base, { font: o.font, size, fill: o.nameColor || c.main }), shapeOf(o, 'none'), 240 - w / 2, 240 + w / 2, base, ascent(name, o.font, size));
    const sl = servicesLine(o.services), sz = fit(sl, SERVICE, 420, 26, 0.04), y = base + sz * 1.25 + 4;
    s += text(sl, 240, y, { font: SERVICE, size: sz, fill: c.accent, spacing: 0.04 });
    if (o.slogan) s += `<path d="M40 ${r1(y + 14)}H440" stroke="${c.main}" stroke-width="2"/>` + text(o.slogan.toUpperCase(), 240, y + 38, { font: SERVICE, size: 14, fill: c.main, spacing: 0.25 });
    return { vb: `0 0 480 ${r1(y + 50)}`, s };
  } },
  geo: { name: '5. Geometric mark', draw: (o) => {
    const c = o.c, name = o.name.toUpperCase(), size = fit(name, o.font, 360, 100), cap = ascent(name, o.font, size), base = 124 + size * 0.75, w = measure(name, o.font, size);
    let s = `<path d="M200 8 280 110H120Z" fill="${c.accent}" stroke="${c.accent}" stroke-width="8" stroke-linejoin="round"/><path d="M200 8 280 110H200Z" fill="${shade(c.accent, -0.2)}" stroke="${shade(c.accent, -0.2)}" stroke-width="8" stroke-linejoin="round"/>`;
    if (o.icon) s += placeFit(small(o.icon), { ...c, main: c.light, accent: c.main, light: c.accent }, 200, 80, 42);
    s += shaped(text(name, 200, base, { font: o.font, size, fill: o.nameColor || c.main }), shapeOf(o, 'none'), 200 - w / 2, 200 + w / 2, base, cap);
    const y = base + 26, sl = servicesLine(o.services), ss = fit(sl, SERVICE, 340, 24, 0.12);
    s += text(sl, 200, y, { font: SERVICE, size: ss, fill: c.main, spacing: 0.12 });
    s += `<path d="M110 ${r1(y + 18)}H290L340 ${r1(y + 90)}H60Z" fill="${c.accent}"/><path d="M200 ${r1(y + 18)}H290L340 ${r1(y + 90)}H200Z" fill="${shade(c.accent, -0.2)}"/>`;
    return { vb: `0 0 400 ${r1(y + 98)}`, s };
  } },
  seal: { name: '6. Mascot seal', draw: (o) => {
    const c = o.c, name = o.name.toUpperCase();
    let s = `<circle cx="180" cy="150" r="140" fill="${c.ink}"/><circle cx="180" cy="150" r="128" fill="${c.accent}"/>` + sunburst(180, 150, 124, c.accent2 === c.light ? shade(c.accent, 0.4) : c.accent2)
      + `<circle cx="180" cy="150" r="120" fill="none" stroke="${c.light}" stroke-width="2" opacity=".6"/>`;
    s += placeFit(o.icon || 'wrenches', { ...c, main: c.ink, accent: c.main }, 180, 138, 158);
    s += `<rect x="40" y="250" width="280" height="116" rx="16" fill="${c.ink}"/><rect x="48" y="258" width="264" height="100" rx="11" fill="none" stroke="${c.accent}" stroke-width="2"/>`;
    const size = fit(name, o.font, 240, 66), cap = ascent(name, o.font, size), w = measure(name, o.font, size);
    s += shaped(text(name, 180, 302 + size * 0.2, { font: o.font, size, fill: o.nameColor || c.light }), shapeOf(o, 'none'), 180 - w / 2, 180 + w / 2, 302 + size * 0.2, cap);
    const sl = o.services.slice(0, 2).map((x) => x.toUpperCase()).join(' & '), ss = fit(sl, SERVICE, 230, 22, 0.05);
    s += text(sl, 180, 344, { font: SERVICE, size: ss, fill: c.accent, spacing: 0.05 });
    return { vb: '0 0 360 380', s };
  } },
  // ----- new foundations for plumbers (2026-12-08) -----
  emblem: { name: '7. Round emblem (name around the top)', draw: (o) => {
    // the classic round company seal: the name set around the top of a ring, the services around the bottom, stars at 3 and 9,
    // a big icon in the middle, and EST. on a small ribbon when there is a year
    const c = o.c, C = 200, name = o.name.toUpperCase(), font = o.font;
    const ns = Math.min(46, fit(name, font, 300, 46, 0.06)), sl = servicesLine(o.services), ss = Math.min(19, fit(sl, SERVICE, 250, 19, 0.12));
    let s = `<circle cx="${C}" cy="${C}" r="194" fill="${c.ink}"/><circle cx="${C}" cy="${C}" r="186" fill="${c.main}"/>`
      + `<path d="M${C} 14a186 186 0 0 1 0 372Z" fill="${shade(c.main, -0.18)}" opacity=".45"/>`
      + `<circle cx="${C}" cy="${C}" r="178" fill="none" stroke="${c.light}" stroke-width="2.5"/><circle cx="${C}" cy="${C}" r="130" fill="${c.light}" stroke="${c.accent}" stroke-width="5"/>`;
    s += arcText(name, C, C, 142, false, { font, size: ns, fill: o.nameColor || c.light, spacing: 0.06 });
    s += arcText(sl, C, C, 160, true, { font: SERVICE, size: ss, fill: c.light, spacing: 0.12 });
    s += star(C - 155, C, 10, c.accent) + star(C + 155, C, 10, c.accent);
    if (o.icon && ICONS[o.icon]) s += placeFit(o.icon, c, C, o.est ? C - 22 : C, o.est ? 118 : 150);
    if (o.est) s += ribbon(C, C + 72, 160, 30, c, `EST. ${o.est}`);
    return { vb: '0 0 400 400', s };
  } },
  pipeframe: { name: '8. Pipe frame (name boxed by a pipe run)', draw: (o) => {
    // the name boxed in by a run of copper-style pipe: a valve wheel on top, couplings at the sides, a drip underneath
    const c = o.c, W = 520, name = o.name.toUpperCase(), size = fit(name, o.font, 392, 112), cap = ascent(name, o.font, size), wN = measure(name, o.font, size);
    const sl = servicesLine(o.services), ss = fit(sl, SERVICE, 380, 20, 0.14), sCap = ascent(sl, SERVICE, ss);
    const T = 70, base = T + 40 + cap, slY = base + 22 + sCap, Bt = slY + 36, L = 26, R = W - 26, rad = 34, mid = (T + Bt) / 2, dk = shade(c.main, -0.3), da = shade(c.accent, -0.3);
    const box = (k, stroke, w, extra = '') => `<rect x="${L - k}" y="${T - k}" width="${R - L + 2 * k}" height="${r1(Bt - T + 2 * k)}" rx="${rad + k}" fill="none" stroke="${stroke}" stroke-width="${w}"${extra}/>`;
    let s = box(0, c.main, 18) + box(-5.5, dk, 5, ' opacity=".7"') + box(5, c.light, 2.5, ' opacity=".35"');
    s += `<rect x="${W / 2 - 6}" y="${T - 30}" width="12" height="24" fill="${dk}"/><circle cx="${W / 2}" cy="${T - 36}" r="22" fill="none" stroke="${c.accent}" stroke-width="7"/>`
      + [0, 45, 90, 135].map((a) => `<path d="M${W / 2} ${T - 54}V${T - 18}" transform="rotate(${a} ${W / 2} ${T - 36})" stroke="${c.accent}" stroke-width="5" stroke-linecap="round"/>`).join('')
      + `<circle cx="${W / 2}" cy="${T - 36}" r="7" fill="${da}"/>`;
    s += [L, R].map((x) => `<rect x="${x - 15}" y="${r1(mid - 22)}" width="30" height="44" rx="5" fill="${c.accent}"/><path d="M${x - 15} ${r1(mid - 8)}H${x + 15}M${x - 15} ${r1(mid + 8)}H${x + 15}" stroke="${da}" stroke-width="3"/>`).join('');
    s += `<rect x="${W / 2 - 18}" y="${r1(Bt - 13)}" width="36" height="26" rx="4" fill="${c.accent}"/>` + at(W / 2 - 10, Bt + 18, 0.2, solid(DROP, c.accent, da));
    s += shaped(text(name, W / 2, base, { font: o.font, size, fill: o.nameColor || c.main }), shapeOf(o, 'none'), W / 2 - wN / 2, W / 2 + wN / 2, base, cap);
    s += text(sl, W / 2, slY, { font: SERVICE, size: ss, fill: c.accent, spacing: 0.14 });
    return { vb: `0 ${T - 70} ${W} ${r1(Bt + 48 - (T - 70))}`, s };
  } },
  monogram: { name: '9. Monogram (first letter in a drop, flame, shield or house)', draw: (o) => {
    // a big first letter set inside a solid shape (drop by default; flame, shield or house when that is the icon), the name and
    // services stacked under it
    const c = o.c, W = 400, name = o.name.toUpperCase(), L = name.replace(/[^A-Z0-9]/g, '')[0] || 'P';
    const k = o.icon || 'drop', SH = /flame|hot/.test(k) ? { d: FLAME, cx: 50, cy: 70, r: 22, col: c.accent, dk: shade(c.accent, -0.25) }
      : /shield/.test(k) ? { d: SHIELD, cx: 50, cy: 50, r: 28, col: c.main, dk: shade(c.main, -0.3) }
      : /house/.test(k) ? { d: HOUSE, cx: 50, cy: 66, r: 24, col: c.main, dk: shade(c.main, -0.3) }
      : { d: DROP, cx: 50, cy: 64, r: 26, col: c.main, dk: shade(c.main, -0.3) };
    const S = 2.1, ox = W / 2 - 50 * S, oy = 8;
    let s = at(ox, oy, S, solid(SH.d, SH.col, SH.dk));
    const ls = fit(L, o.font, SH.r * 2 * S, 400), lc = ascent(L, o.font, ls), lsz = ls * Math.min(1, (SH.r * 1.7 * S) / lc), lcap = ascent(L, o.font, lsz);
    s += text(L, W / 2, oy + SH.cy * S + lcap / 2, { font: o.font, size: lsz, fill: c.light, shadow: shade(SH.col, -0.45) });
    const size = fit(name, o.font, 360, 82), cap = ascent(name, o.font, size), wN = measure(name, o.font, size), base = oy + 97 * S + 18 + cap;
    s += shaped(text(name, W / 2, base, { font: o.font, size, fill: o.nameColor || c.main }), shapeOf(o, 'none'), W / 2 - wN / 2, W / 2 + wN / 2, base, cap);
    const sl = servicesLine(o.services), ss = fit(sl, SERVICE, 290, 17, 0.14), sw = measure(sl, SERVICE, ss, 0.14), sy = base + 16 + ascent(sl, SERVICE, ss);
    s += text(sl, W / 2, sy, { font: SERVICE, size: ss, fill: c.accent, spacing: 0.14 })
      + `<path d="M${r1(W / 2 - sw / 2 - 40)} ${r1(sy - ss * 0.35)}h28M${r1(W / 2 + sw / 2 + 12)} ${r1(sy - ss * 0.35)}h28" stroke="${c.accent}" stroke-width="2.5" stroke-linecap="round"/>`;
    let end = sy + 12;
    if (o.est) { s += text(`EST. ${o.est}`, W / 2, end + 18, { font: SERVICE, size: 13, fill: c.main, spacing: 0.3 }); end += 26; }
    return { vb: `0 0 ${W} ${r1(end + 8)}`, s };
  } },
  roofline: { name: '10. Roofline (name fitted under a roof)', draw: (o) => {
    // an open roof line with a chimney over the name; the name's tops are fitted up into the roof (name shape fit by default),
    // a water line and the services under it
    const c = o.c, W = 440, name = o.name.toUpperCase(), font = o.font, size = fit(name, font, 330, 150), cap = ascent(name, font, size), wN = measure(name, font, size);
    const xa = W / 2 - wN / 2, xb = W / 2 + wN / 2, shape = shapeOf(o, 'fit'), eave = 160, l = 22, r = W - 22;
    // the roof's pitch is set by the name: the peak comes down until the tallest middle letters (1.6x) sit just under it
    let peak = 40, roofY, top, base;
    for (let k = 0; k < 5; k++) {
      if (k) peak = Math.min(eave - 40, Math.max(40, base - cap * (shape === 'fit' ? 1.6 : 1) - 62));
      roofY = (x) => peak + (eave - peak) * Math.min(1, Math.abs(x - W / 2) / (W / 2 - l));
      top = envelope(roofY, 0, W, 34, 0.035, 26); base = (shape === 'fit' ? Math.max(top(xa), top(xb)) : eave + 26) + cap;
    }
    const cx = W / 2 + 0.55 * (W / 2 - l), cyRoof = roofY(cx), y0 = Math.min(peak - 16, cyRoof - 58);
    let s = `<rect x="${r1(cx - 13)}" y="${r1(cyRoof - 46)}" width="26" height="46" fill="${c.main}"/><rect x="${r1(cx - 17)}" y="${r1(cyRoof - 52)}" width="34" height="9" rx="2" fill="${shade(c.main, -0.3)}"/>`
      + `<path d="M${l} ${eave}L${W / 2} ${peak}L${r} ${eave}" stroke="${c.accent}" stroke-width="20" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
      + `<path d="M${l + 10} ${eave + 16}L${W / 2} ${peak + 30}L${r - 10} ${eave + 16}" stroke="${c.main}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += shaped(text(name, W / 2, base, { font, size, fill: o.nameColor || c.main }), shape, xa, xb, base, cap, (x) => top(x) + 14);
    const wy = base + 20;
    s += `<path d="M${l + 20} ${r1(wy)}${'q12.5-9 25 0t25 0 '.repeat(7)}" stroke="${c.accent}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    const sl = servicesLine(o.services), ss = fit(sl, SERVICE, 380, 20, 0.14), sy = wy + 18 + ascent(sl, SERVICE, ss);
    s += text(sl, W / 2, sy, { font: SERVICE, size: ss, fill: c.main, spacing: 0.14 });
    let end = sy + 10;
    if (o.slogan) { s += text(o.slogan.toUpperCase(), W / 2, end + 20, { font: SERVICE, size: 13, fill: c.accent, spacing: 0.28 }); end += 28; }
    return { vb: `0 ${r1(y0)} ${W} ${r1(end + 10 - y0)}`, s };
  } },
  // ----- modern collection (2026-12-08): flat colour, a geometric sans with real lower case, a simple mark, lots of space -----
  modern: { name: 'M1. Mark + name (modern)', flat: true, draw: (o) => {
    const c = o.c, f = o.font, S = 150, M = 16, GAP = 34, name = nameCase(o);
    const { lines, size } = nameLines(name, f, 440, 96, 56), b = nameBlock(o, lines, size), tx = M + (o.icon ? S + GAP : 0);
    const H = Math.max(S, b.h), CY = M + H / 2, top = CY - b.h / 2;
    const s = (o.icon ? mark(o, M + S / 2, CY, S) : '') + b.draw(tx, top, 'start');
    return { vb: `0 0 ${r1(tx + b.w + M)} ${r1(H + 2 * M)}`, s };
  } },
  stacked: { name: 'M2. Mark over name (modern)', flat: true, draw: (o) => {
    const c = o.c, f = o.font, S = 140, M = 18, name = nameCase(o);
    const { lines, size } = nameLines(name, f, 420, 88, 50), b = nameBlock(o, lines, size), W = Math.max(b.w, S) + 2 * M;
    const gap = o.icon ? Math.max(22, size * 0.32) : 0, my = M + (o.icon ? S : 0) + gap;
    const s = (o.icon ? mark(o, W / 2, M + S / 2, S) : '') + b.draw(W / 2, my, 'middle');
    return { vb: `0 0 ${r1(W)} ${r1(my + b.h + M)}`, s };
  } },
  wordmark: { name: 'M3. Wordmark with a mark for a full stop (modern)', flat: true, draw: (o) => {
    // the name alone, big, with the icon as a small solid accent-coloured "full stop" after it
    const c = o.c, f = o.font, M = 16, name = nameCase(o);
    const { lines, size } = nameLines(name, f, 500, 130, 64), last = lines[lines.length - 1], cap = ascent(last, f, size), d = cap * 0.62;
    const b = nameBlock(o, lines, size, o.icon ? d * 1.25 : 0);
    let s = b.draw(M, M, 'start');
    if (o.icon && ICONS[o.icon]) {
      const solidC = { main: c.accent, accent: c.accent, accent2: c.accent, ink: c.accent, light: c.accent };
      s += placeFit(o.icon, solidC, M + measure(last, f, size) + d * 0.2 + d / 2, M + b.lastBase - d / 2, d);
    }
    return { vb: `0 0 ${r1(b.w + 2 * M)} ${r1(b.h + 2 * M)}`, s };
  } },
};
// ---------- Plumber Modern 2 (2026-12-08): illustrated round sticker, from a beer-decal reference ----------
// icons here are "sticker art": thick dark outlines, flat fills with a darker side, white gloss dots (art:true keeps them out of the other collections)
const m2 = (d, fill, c, w = 5) => `<path d="${d}" fill="${fill}" stroke="${c.ink}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const WATER = '#52bff0', WATER_D = '#2b8fd1';
const gloss = (x, y, rx, ry, rot = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity=".9" transform="rotate(${rot} ${x} ${y})"/>`;
// a glossy water drop: tip at (cx, top), h tall, w wide
const m2drop = (cx, top, w, h, c) => {
  const r = w / 2, cy = top + h - r, f = (n) => +n.toFixed(1);
  return m2(`M${cx} ${top}C${f(cx + r * 0.3)} ${f(top + h * 0.28)} ${f(cx + r)} ${f(cy - r * 0.35)} ${f(cx + r)} ${f(cy)}A${r} ${r} 0 0 1 ${f(cx - r)} ${f(cy)}C${f(cx - r)} ${f(cy - r * 0.35)} ${f(cx - r * 0.3)} ${f(top + h * 0.28)} ${cx} ${top}Z`, WATER, c)
    + `<path d="M${f(cx + r * 0.6)} ${f(cy - r * 0.15)}A${f(r * 0.68)} ${f(r * 0.68)} 0 0 1 ${cx} ${f(cy + r * 0.7)}" fill="none" stroke="${WATER_D}" stroke-width="${f(r * 0.26)}" stroke-linecap="round"/>`
    + gloss(f(cx - r * 0.38), f(cy - r * 0.2), f(r * 0.17), f(r * 0.34), 18) + gloss(f(cx - r * 0.12), f(cy + r * 0.5), f(r * 0.09), f(r * 0.09));
};
const m2wrench = (rot, fill, c) => `<g transform="rotate(${rot} 50 50)">${m2('M37 15Q37 3 46 3L46 16 54 16 54 3Q63 3 63 15Q63 25 55 29L55 84Q55 91 50 91Q45 91 45 84L45 29Q37 25 37 15Z', fill, c)}<circle cx="50" cy="80" r="2.6" fill="${c.ink}"/>${gloss(48, 52, 1.8, 12)}</g>`;
ICONS['m2-faucet'] = { name: 'Art: faucet + drop', art: true, svg: (c) =>
  m2('M2 36H10V66H2Z', c.accent2, c)
  + m2('M10 40H56Q80 40 80 62V70H62V62Q62 58 56 58H10Z', c.main, c)
  + m2('M56 70H86V79H56Z', c.accent2, c)
  + m2('M34 40V28H42V40', c.light, c) + m2('M16 28Q16 17 38 17Q60 17 60 28Z', c.accent, c)
  + `<path d="M16 47H52" stroke="${c.light}" stroke-width="3" stroke-linecap="round" opacity=".55"/>` + gloss(28, 22, 7, 2.2)
  + m2drop(71, 82, 15, 17, c) + `<circle cx="88" cy="90" r="2.6" fill="${WATER}" stroke="${c.ink}" stroke-width="2"/><circle cx="54" cy="92" r="2.6" fill="${WATER}" stroke="${c.ink}" stroke-width="2"/>` };
ICONS['m2-wrenches'] = { name: 'Art: crossed wrenches + drop', art: true, svg: (c) =>
  m2wrench(-44, c.accent2, c) + m2wrench(44, c.light, c) + m2drop(50, 14, 40, 56, c) };
ICONS['m2-splash'] = { name: 'Art: drop in a splash', art: true, svg: (c) =>
  m2('M6 78Q50 56 94 78Q50 98 6 78Z', WATER_D, c) + `<path d="M20 78Q50 66 80 78" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>`
  + m2drop(50, 4, 44, 66, c)
  + [[14, 52, 5], [86, 50, 5], [26, 34, 4], [74, 30, 4.5], [8, 66, 3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${WATER}" stroke="${c.ink}" stroke-width="3"/>`).join('') };
ICONS['m2-valve'] = { name: 'Art: pipe valve wheel', art: true, svg: (c) =>
  m2('M2 70H98V90H2Z', c.main, c) + `<path d="M10 76H90" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".35"/>`
  + m2('M2 64H13V96H2Z', c.accent2, c) + m2('M87 64H98V96H87Z', c.accent2, c)
  + m2('M24 74Q24 58 50 58Q76 58 76 74V94H24Z', c.accent2, c) + m2('M40 50H60V60H40Z', c.light, c) + m2('M45 36H55V52H45Z', c.main, c)
  + `<path d="M32 70V88" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>`
  + `<circle cx="50" cy="26" r="20" fill="none" stroke="${c.ink}" stroke-width="15"/><path d="M50 6V46M30 26H70" stroke="${c.ink}" stroke-width="11" stroke-linecap="round"/>`
  + `<circle cx="50" cy="26" r="20" fill="none" stroke="${c.light}" stroke-width="7"/><path d="M50 7V45M31 26H69" stroke="${c.light}" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="26" r="8" fill="${c.accent2}" stroke="${c.ink}" stroke-width="3.5"/>`
  + `<path d="M34 14A21 21 0 0 1 46 8" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".9"/>` + gloss(80, 80, 4, 1.6) };
ICONS['m2-house'] = { name: 'Art: house with a drop', art: true, svg: (c) =>
  m2('M70 14H82V38H70Z', c.main, c)
  + m2('M16 44H84V92H16Z', c.light, c) + `<path d="M70 48V88H80V48Z" fill="${c.accent2}" opacity=".55"/>`
  + m2('M4 50L50 8 96 50Z', c.accent, c) + `<path d="M16 46 50 17" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".55"/>`
  + m2drop(46, 46, 28, 38, c) + `<rect x="8" y="49" width="84" height="6" rx="3" fill="${c.ink}"/>` };

LAYOUTS.roundel = { name: '11. Illustrated roundel (Modern 2)', art: true, draw: (o) => {
  // a round decal: dark outer disc, a navy band with a tan crescent, the name arched over the top, the services under the bottom, and a ray-hatched
  // bright disc behind a big sticker-art icon
  const c = o.c, C = 200, name = o.name.toUpperCase(), font = o.font, sl = servicesLine(o.services).toUpperCase();
  const ns = Math.min(46, fit(name, font, 300, 46, 0.06)), ss = Math.min(21, fit(sl, SERVICE, 215, 21, 0.1)), dk = shade(c.accent, -0.16);
  let s = `<circle cx="${C}" cy="${C}" r="197" fill="${c.ink}"/><circle cx="${C}" cy="${C}" r="190" fill="${c.main}"/>`
    + `<clipPath id="m2c"><circle cx="${C}" cy="${C}" r="190"/></clipPath><g clip-path="url(#m2c)"><circle cx="${C}" cy="${C}" r="190" fill="${c.accent2}"/><circle cx="${C}" cy="${C - 86}" r="190" fill="${c.main}"/></g>`
    + `<circle cx="${C}" cy="${C}" r="190" fill="none" stroke="${c.ink}" stroke-width="4"/><circle cx="${C}" cy="${C}" r="181" fill="none" stroke="${c.light}" stroke-width="2" stroke-dasharray="2 6" stroke-linecap="round" opacity=".7"/>`
    + `<circle cx="${C}" cy="${C}" r="128" fill="${c.ink}"/><clipPath id="m2d"><circle cx="${C}" cy="${C}" r="120"/></clipPath><circle cx="${C}" cy="${C}" r="120" fill="${c.accent}"/><g clip-path="url(#m2d)">`
    + Array.from({ length: 24 }, (_, i) => { const a = (i * 15 * Math.PI) / 180, b = ((i * 15 + 7.5) * Math.PI) / 180, R = 130, p = (t) => `${r1(C + R * Math.cos(t))} ${r1(C + R * Math.sin(t))}`; return `<path d="M${C} ${C}L${p(a)}L${p(b)}Z" fill="${dk}"/>`; }).join('')
    + `</g><circle cx="${C}" cy="${C}" r="120" fill="none" stroke="${c.light}" stroke-width="3"/>`;
  s += arcText(name, C, C, 134, false, { font, size: ns, fill: o.nameColor || c.light, spacing: 0.06 });
  s += arcText(sl, C, C, 150, true, { font: SERVICE, size: ss, fill: c.ink, spacing: 0.12 });
  s += star(C - 157, C - 4, 9, c.accent) + star(C + 157, C - 4, 9, c.accent);
  if (o.icon && ICONS[o.icon]) s += placeFit(o.icon, c, C, C + 2, 168);
  return { vb: '0 0 400 400', s };
} };

// ---------- Plumber Modern 3 (the user, 2026-12-08): a house split into four tiles ----------
// Two roof tiles (with eaves) over two square tiles, each holding one white glyph, then a two-weight name (bold + light) and a
// spaced-caps tagline. Everything hangs off one centre line and one tile size s; the name width sets s, and the tagline is
// letter-spaced to exactly the name's width, so the mark, name and tagline share the same left and right edges.
// Glyphs are drawn in a 100 box, centred, in colour k; b is the tile colour (used for the cut-outs).
export const GLYPHS = {
  // v2 (the user: in the original the glyphs fill most of the tile and run into its edges): each glyph is drawn to the edges of its
  // 100 box, and the mark clips every tile, so handles, pipes and bases run off the tile edge instead of floating in it
  plunger: { name: 'Plunger', svg: (k, b) => `<rect x="43" y="-10" width="14" height="74" fill="${k}"/><path d="M10 104C10 76 28 56 50 56C72 56 90 76 90 104Z" fill="${k}"/><path d="M28 96C28 80 36 70 46 65" stroke="${b}" stroke-width="4.5" fill="none" stroke-linecap="round"/><rect x="2" y="88" width="96" height="3.5" fill="${b}"/>` },
  pipewrench: { name: 'Pipe wrench', svg: (k, b) => `<g transform="translate(50 50) rotate(40) scale(1.12) translate(-50 -50)"><path d="M26 14Q26 4 36 4H68Q73 4 73 9V20H49V34H73V42Q73 48 68 48H36Q26 48 26 38Z" fill="${k}"/><rect x="40" y="44" width="20" height="80" fill="${k}"/><rect x="32" y="54" width="36" height="10" rx="3" fill="${k}"/><circle cx="50" cy="94" r="3.6" fill="${b}"/></g>` },
  wrench: { name: 'Wrench', svg: (k, b) => `<g transform="translate(50 50) rotate(-40) scale(1.12) translate(-50 -50)"><rect x="42" y="30" width="16" height="90" fill="${k}"/><circle cx="50" cy="22" r="20" fill="${k}"/><rect x="40" y="0" width="20" height="24" fill="${b}"/></g>` },
  faucet: { name: 'Faucet + drop', svg: (k, b) => `<rect x="26" y="4" width="36" height="12" rx="6" fill="${k}"/><rect x="40" y="14" width="8" height="18" fill="${k}"/><rect x="-10" y="30" width="78" height="26" rx="4" fill="${k}"/><path d="M60 43H78Q90 43 90 55V66" stroke="${k}" stroke-width="20" fill="none"/><rect x="78" y="64" width="24" height="9" rx="3" fill="${k}"/><path d="M90 80C90 80 99 90 99 96A9 9 0 0 1 81 96C81 90 90 80 90 80Z" fill="${k}"/>` },
  drop: { name: 'Big drop', svg: (k, b) => `<path d="M50 2C50 2 90 44 90 68A40 40 0 0 1 10 68C10 44 50 2 50 2Z" fill="${k}"/><path d="M30 72Q28 56 40 44" stroke="${b}" stroke-width="6" fill="none" stroke-linecap="round"/>` },
  flame: { name: 'Flame (heating)', svg: (k, b) => `<path d="M50 0C58 26 92 40 92 72C92 96 74 108 50 108C26 108 8 96 8 72C8 54 22 44 30 28C34 38 40 40 44 40C48 28 44 12 50 0Z" fill="${k}"/><path d="M50 56C56 68 68 74 68 88A18 18 0 0 1 32 88C32 76 44 70 50 56Z" fill="${b}"/>` },
  shower: { name: 'Shower head', svg: (k, b) => `<path d="M50 30V8H108" stroke="${k}" stroke-width="9" fill="none"/><path d="M4 58A46 36 0 0 1 96 58Z" fill="${k}"/><g stroke="${k}" stroke-width="6" stroke-linecap="round"><path d="M16 70L13 84M34 72V88M50 72V90M66 72V88M84 70L87 84M24 94V100M42 96V102M58 96V102M76 94V100"/></g>` },
  pipe: { name: 'Pipe elbow', svg: (k, b) => `<path d="M-10 42H38Q62 42 62 66V110" stroke="${k}" stroke-width="28" fill="none"/><rect x="-2" y="22" width="14" height="40" rx="2" fill="${k}"/><rect x="42" y="84" width="40" height="14" rx="2" fill="${k}"/><path d="M20 42H36" stroke="${b}" stroke-width="3"/>` },
};
// the roof tiles are triangles, so only these read well in them (the others are wide or diagonal and belong in the squares)
export const ROOF_GLYPHS = ['plunger', 'pipewrench', 'drop', 'flame', 'shower'];
const M3_DEFAULT_CELLS = ['plunger', 'pipewrench', 'wrench', 'faucet'];
// the mark: centre line cx, top y T, tile size s. p = { fills: [TL, TR, BL, BR], glyph: colour of the glyphs }
const m3mark = (cx, T, s, o, p) => {
  const g = s * 0.1, hf = g / 2, ov = s * 0.26, R = s + ov, h = s * 0.95, y2 = T + h + g, f = p.fills;
  const cells = [0, 1, 2, 3].map((i) => (o.cells && GLYPHS[o.cells[i]] ? o.cells[i] : M3_DEFAULT_CELLS[i]));
  const glyph = (i, x, y, gs, bg, clip) => `<g${clip ? ` clip-path="url(#${clip})"` : ''}><g transform="translate(${r1(x - gs / 2)} ${r1(y - gs / 2)}) scale(${(gs / 100).toFixed(4)})">${GLYPHS[cells[i]].svg(p.glyph, bg)}</g></g>`;
  const k = [id('cq'), id('cq'), id('cq'), id('cq')], gr = s * 0.72;
  const lx = cx - hf, rx = cx + hf, sl = h / R;
  const cxo = 0.6 * R, cw = s * 0.2, ct = T + cxo * sl - h * 0.3, cb = T + (cxo + cw) * sl + 1;
  return { w: 2 * R + g, h: h + g + s, s:
    `<defs><clipPath id="${k[0]}"><path d="M${r1(lx)} ${r1(T)}V${r1(T + h)}H${r1(lx - R)}Z"/></clipPath><clipPath id="${k[1]}"><path d="M${r1(rx)} ${r1(T)}V${r1(T + h)}H${r1(rx + R)}Z"/></clipPath>`
    + `<clipPath id="${k[2]}"><rect x="${r1(lx - s)}" y="${r1(y2)}" width="${r1(s)}" height="${r1(s)}"/></clipPath><clipPath id="${k[3]}"><rect x="${r1(rx)}" y="${r1(y2)}" width="${r1(s)}" height="${r1(s)}"/></clipPath></defs>`
    +     `<path d="M${r1(lx)} ${r1(T)}V${r1(T + h)}H${r1(lx - R)}Z" fill="${f[0]}"/>`
    + `<path d="M${r1(rx)} ${r1(T)}V${r1(T + h)}H${r1(rx + R)}Z" fill="${f[1]}"/><rect x="${r1(rx + cxo)}" y="${r1(ct)}" width="${r1(cw)}" height="${r1(cb - ct)}" fill="${f[1]}"/>`
    + `<rect x="${r1(lx - s)}" y="${r1(y2)}" width="${r1(s)}" height="${r1(s)}" fill="${f[2]}"/><rect x="${r1(rx)}" y="${r1(y2)}" width="${r1(s)}" height="${r1(s)}" fill="${f[3]}"/>`
    + glyph(0, lx - gr / 2 * 0.96, T + h - gr / 2, gr, f[0], k[0]) + glyph(1, rx + gr / 2 * 0.96, T + h - gr / 2, gr, f[1], k[1])
    + glyph(2, lx - s / 2, y2 + s / 2, s, f[2], k[2]) + glyph(3, rx + s / 2, y2 + s / 2, s, f[3], k[3]) };
};
// the two-weight name: bold + light, one line. Returns its size, width, letter height and a drawer.
const m3text = (o, maxW, maxSize) => {
  const f = o.font, lf = { f: f.f, w: 300 }, cs = (t) => (o.case === 'upper' ? t.toUpperCase() : o.case === 'lower' ? t.toLowerCase() : t);
  const a = cs(o.name || ''), b = cs(o.name2 === undefined ? ((o.services && o.services[0]) || 'Plumbing') : (o.name2 || '')), gap = b ? 0.04 : 0;
  const size = Math.min(maxSize, maxW / ((measure(a, f, 100) + (b ? measure(b, lf, 100) : 0)) / 100 + gap));
  const w1 = measure(a, f, size), w = w1 + (b ? measure(b, lf, size) + gap * size : 0);
  return { size, w, cap: ascent(a, f, size), draw: (x, base, ca, cb) => text(a, x, base, { font: f, size, fill: ca, anchor: 'start' })
    + (b ? text(b, x + w1 + gap * size, base, { font: lf, size, fill: cb, anchor: 'start' }) : '') };
};
// the tagline, letter-spaced to exactly width W and drawn from x (left edge) on baseline y
const m3tag = (o, W, size, x, y, fill) => {
  const t = (o.slogan || servicesLine(o.services || [])).toUpperCase();
  if (!t) return { svg: '', cap: 0 };
  let sz = size; const nat = measure(t, QUIET, sz); if (nat > W) sz = Math.max(9, (sz * W) / nat);
  const sp = Math.min(0.55, Math.max(0, (W - measure(t, QUIET, sz)) / ((t.length - 1) * sz))), w = measure(t, QUIET, sz, sp);
  return { cap: ascent(t, QUIET, sz), svg: text(t, x + (W - w) / 2, y, { font: QUIET, size: sz, fill, anchor: 'start', spacing: sp }) };
};
const m3pal = (o, plate) => {
  const c = o.c, a = o.swap ? [c.accent, c.main] : [c.main, c.accent];
  return plate ? { fills: [c.light, c.accent, c.accent, c.light], glyph: c.main, n1: c.light, n2: c.accent2, tag: c.accent2 }
    : { fills: [a[0], a[1], a[1], a[0]], glyph: c.light, n1: c.main, n2: c.accent, tag: c.main };
};
// mark over name over tagline, all on the centre line
const m3stack = (o, plate) => {
  const p = m3pal(o, plate), M = plate ? 34 : 22, nt = m3text(o, 320, 66), s = Math.max(54, Math.min(112, nt.w / 2.62));
  const mark = m3mark(0, 0, s, o, p), W = Math.max(mark.w, nt.w), tagSz = Math.max(11, nt.size * 0.22);
  const top = M, nBase = top + mark.h + nt.size * 0.4 + nt.cap, tag = m3tag(o, nt.w, tagSz, M + (W - nt.w) / 2, nBase + nt.size * 0.36 + tagSz * 0.72, p.tag);
  const H = nBase + nt.size * 0.36 + tagSz * 0.72 + M, TW = W + 2 * M, bg = plate ? `<rect width="${r1(TW)}" height="${r1(H)}" rx="${r1(M * 0.9)}" fill="${o.c.main}"/>` : '';
  return { vb: `0 0 ${r1(TW)} ${r1(H)}`, s: bg + `<g transform="translate(${r1(TW / 2)} ${r1(top)})">${mark.s}</g>` + nt.draw(M + (W - nt.w) / 2, nBase, p.n1, p.n2) + tag.svg };
};
// mark on the left, name + tagline on the right, the text block centred on the mark's middle
const m3side = (o) => {
  const p = m3pal(o, false), M = 20, s = 82, mark = m3mark(0, 0, s, o, p), nt = m3text(o, 330, 46), tagSz = Math.max(10, nt.size * 0.26);
  const tx = M + mark.w + s * 0.34, blockH = nt.cap + nt.size * 0.3 + tagSz * 0.72, H = mark.h + 2 * M, y0 = M + (mark.h - blockH) / 2, nBase = y0 + nt.cap;
  const tag = m3tag(o, nt.w, tagSz, tx, nBase + nt.size * 0.3 + tagSz * 0.72, p.tag);
  return { vb: `0 0 ${r1(tx + nt.w + M)} ${r1(H)}`, s: `<g transform="translate(${r1(M + mark.w / 2)} ${r1(M)})">${mark.s}</g>` + nt.draw(tx, nBase, p.n1, p.n2) + tag.svg };
};

LAYOUTS.quadstack = { name: 'Q1. House over name (modern 3)', flat: true, quad: true, draw: (o) => m3stack(o, false) };
LAYOUTS.quadside = { name: 'Q2. House beside name (modern 3)', flat: true, quad: true, draw: (o) => m3side(o) };
LAYOUTS.quadplate = { name: 'Q3. House on a dark plate (modern 3)', flat: true, quad: true, draw: (o) => m3stack(o, true) };

export const drawLogo = (layout, o) => {
  FLAT = !!LAYOUTS[layout].flat;
  try { const r = LAYOUTS[layout].draw(o); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${r.vb}">${r.s}</svg>`; } finally { FLAT = false; }
};

// ---------- a random mix, for seeing the variety ----------
const SAMPLE = [
  { name: 'Riverside', script: 'The', services: ['Plumbing', 'Heating', 'Drains'], slogan: 'Local. Reliable. Honest.', est: 1987 },
  { name: 'Summit', script: 'Go', services: ['Plumbing', 'Water heaters', 'Sewer'], slogan: 'Fixed right the first time', est: 2004 },
  { name: 'Keystone', script: 'The', services: ['Plumbing', 'Heating', 'Cooling'], slogan: 'Since 1972', est: 1972 },
  { name: 'Bluewater', script: 'Hello', services: ['Plumbing', 'Drains', 'Leak detect'], slogan: 'Your water. Our job.', est: 2011 },
  { name: 'Ironside', script: 'Big', services: ['Plumbing', 'Gas lines', 'Remodels'], slogan: 'Built to last', est: 1995 },
  { name: 'Harbor', script: 'Hi', services: ['Plumbing', 'Heating', 'Electric'], slogan: 'Same day service', est: 1999 },
  { name: 'Northstar', script: 'Go', services: ['Plumbing', 'Drains', 'Rooter'], slogan: 'Open 24/7', est: 2008 },
  { name: 'Redline', script: 'Fast', services: ['Plumbing', 'Water heaters', 'Drains'], slogan: 'On time or it\'s free', est: 2015 },
];
const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const randomLogo = () => {
  const layout = pick(Object.keys(LAYOUTS)), base = pick(SAMPLE);
  const o = { ...base, c: pick(PALETTES), font: pick(NAME_FONTS), scriptFont: pick(SCRIPT_FONTS), frame: pick(Object.keys(FRAMES)),
    icon: pick(Object.keys(ICONS)), ring: Math.random() < 0.5 };
  if (Math.random() < 0.5) o.est = null;
  if (Math.random() < 0.25) o.nameShape = pick(['arch', 'bulge', 'flag', 'rise', 'valley']);
  return { layout, o, svg: drawLogo(layout, o) };
};

// load the fonts once, before measuring any text
let fontsReady = null;
export const loadFonts = () => fontsReady || (fontsReady = (async () => {
  if (!document.querySelector('link[data-logo-fonts]')) {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = FONT_CSS; l.dataset.logoFonts = '1'; document.head.appendChild(l);
    await new Promise((res) => { l.onload = res; l.onerror = res; });
  }
  await Promise.all([...NAME_FONTS, ...SCRIPT_FONTS, SERVICE, QUIET, { f: 'Montserrat', w: 900, italic: true },
    ...['Poppins', 'Outfit', 'Sora', 'Montserrat'].map((f) => ({ f, w: 300 }))].map((f) =>
    document.fonts.load(`${f.italic ? 'italic ' : ''}${f.w} 40px "${f.f}"`).catch(() => null)));
})());
