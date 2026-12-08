// Logo parts kit (the user, 2026-12-08): every logo Claude draws is assembled from these parts, which keeps it consistent,
// while layout x frame x icon x palette x font gives the variety. Rules live in logos/logo-prompt.txt; this file is the kit.
// All fonts are Google Fonts under the SIL Open Font License (free for commercial logos).
// Parts take a palette c = { main, accent, accent2, ink, light } and return SVG markup.

export const FONT_CSS = 'https://fonts.googleapis.com/css2?family=Anton&family=Archivo+Black&family=Bebas+Neue&family=Alfa+Slab+One'
  + '&family=Montserrat:ital,wght@0,800;0,900;1,900&family=Oswald:wght@700&family=Russo+One&family=Bungee&family=Righteous'
  + '&family=Passion+One:wght@700&family=Pacifico&family=Yellowtail&family=Lobster&family=Kaushan+Script&display=block';

// name fonts: heavy, readable across the street. italic: a true italic exists (else the slanted layout skews it)
export const NAME_FONTS = [
  { id: 'anton', f: 'Anton', w: 400, note: 'tall condensed' }, { id: 'archivo', f: 'Archivo Black', w: 400, note: 'wide geometric' },
  { id: 'bebas', f: 'Bebas Neue', w: 400, note: 'tall clean' }, { id: 'alfa', f: 'Alfa Slab One', w: 400, note: 'retro slab' },
  { id: 'montserrat', f: 'Montserrat', w: 900, italic: true, note: 'modern geometric' }, { id: 'oswald', f: 'Oswald', w: 700, note: 'condensed' },
  { id: 'russo', f: 'Russo One', w: 400, note: 'technical' }, { id: 'bungee', f: 'Bungee', w: 400, note: 'signage' },
  { id: 'righteous', f: 'Righteous', w: 400, note: 'rounded retro' }, { id: 'passion', f: 'Passion One', w: 700, note: 'friendly heavy' },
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
];

const X = (s) => String(s ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
let uid = 0; const id = (p) => `${p}${++uid}`;

// ---------- text ----------
let ctx = null;
const measure = (str, font, size, spacing = 0) => {
  if (!ctx && typeof document !== 'undefined') ctx = document.createElement('canvas').getContext('2d');
  if (!ctx) return str.length * size * 0.6;
  ctx.font = `${font.italic ? 'italic ' : ''}${font.w} ${size}px "${font.f}"`;
  return ctx.measureText(str).width + spacing * size * Math.max(0, str.length - 1);
};
// font size that makes str fit maxW, at most max
export const fit = (str, font, maxW, max, spacing = 0) => Math.min(max, maxW / (measure(str, font, 100, spacing) / 100));
// one line of text; o: { font, size, fill, anchor, spacing (em), shadow, stroke, italic, rotate }
export const text = (str, x, y, o) => {
  const f = o.font, sp = o.spacing ? ` letter-spacing="${(o.spacing * o.size).toFixed(1)}"` : '';
  const style = `font-family="${f.f}" font-weight="${f.w}"${o.italic ? ' font-style="italic"' : ''} font-size="${o.size.toFixed(1)}" text-anchor="${o.anchor || 'middle'}"${sp}`;
  const rot = o.rotate ? ` transform="rotate(${o.rotate} ${x} ${y})"` : '';
  const sh = o.shadow ? `<text x="${x + o.size * 0.05}" y="${y + o.size * 0.05}" ${style} fill="${o.shadow}"${rot}>${X(str)}</text>` : '';
  const st = o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.size * 0.08}" paint-order="stroke" stroke-linejoin="round"` : '';
  return `${sh}<text x="${x}" y="${y}" ${style} fill="${o.fill}"${st}${rot}>${X(str)}</text>`;
};
const servicesLine = (s) => s.map((w) => w.toUpperCase()).join(' • ');

// ---------- icons (100 x 100) ----------
const DROP = 'M50 4C50 4 16 44 16 64a34 34 0 0 0 68 0C84 44 50 4 50 4Z';
const FLAME = 'M50 4c8 20 30 32 30 58a30 30 0 0 1-60 0c0-14 8-22 14-28 0 10 4 16 10 18C52 40 40 22 50 4Z';
const snow = (col, w = 8) => [0, 60, 120, 180, 240, 300].map((a) => `<g transform="rotate(${a} 50 50)" stroke="${col}" stroke-width="${w}" stroke-linecap="round" fill="none"><path d="M50 50V10M50 26 39 15M50 26 61 15"/></g>`).join('');
const wrench = (col, rot) => { const m = id('wr'); return `<defs><mask id="${m}"><rect x="-50" y="-50" width="200" height="200" fill="#fff"/><rect x="43" y="-4" width="14" height="22" fill="#000"/><circle cx="50" cy="84" r="4" fill="#000"/></mask></defs>
  <g transform="rotate(${rot} 50 50)" fill="${col}" mask="url(#${m})"><circle cx="50" cy="20" r="18"/><rect x="43" y="28" width="14" height="66" rx="7"/></g>`; };

export const ICONS = {
  drop: { name: 'Water drop', svg: (c) => `<path d="${DROP}" fill="${c.main}"/><path d="M33 62a17 17 0 0 0 11 19" stroke="${c.light}" stroke-width="6" fill="none" stroke-linecap="round"/>` },
  'drop-check': { name: 'Drop + check', svg: (c) => `<path d="${DROP}" fill="${c.main}"/><path d="M33 64l12 12 22-26" stroke="${c.accent}" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` },
  'drop-house': { name: 'Drop + house', svg: (c) => `<path d="${DROP}" fill="${c.main}"/><path d="M50 44 28 62h6v20h32V62h6Z" fill="${c.light}"/><rect x="45" y="68" width="10" height="14" fill="${c.accent}"/>` },
  'drop-double': { name: 'Drop in a drop', svg: (c) => `<path d="${DROP}" fill="${c.main}"/><g transform="translate(29 36) scale(.42)"><path d="${DROP}" fill="${c.light}"/></g><g transform="translate(35 46) scale(.3)"><path d="${DROP}" fill="${c.accent}"/></g>` },
  'drop-ring': { name: 'Drop + splash ring', svg: (c) => `<ellipse cx="50" cy="86" rx="44" ry="10" fill="none" stroke="${c.accent}" stroke-width="5"/><g transform="translate(22 0) scale(.56)"><path d="${DROP}" fill="${c.main}"/></g><path d="M38 40a10 10 0 0 0 6 11" stroke="${c.light}" stroke-width="4" fill="none" stroke-linecap="round"/>` },
  flame: { name: 'Flame', svg: (c) => `<path d="${FLAME}" fill="${c.accent}"/><path d="M50 56c6 8 14 12 14 22a14 14 0 0 1-28 0c0-8 6-12 8-18 2 6 4 8 6 8-2-4-2-8 0-12Z" fill="${c.accent2 === c.light ? '#ffd166' : c.accent2}"/>` },
  snowflake: { name: 'Snowflake', svg: (c) => snow(c.main) },
  'hot-cold': { name: 'Heating + cooling', svg: (c) => `<path d="M48 4a46 46 0 0 0 0 92Z" fill="${c.accent}"/><path d="M52 4a46 46 0 0 1 0 92Z" fill="${c.main}"/><g transform="translate(4 27) scale(.44)"><path d="${FLAME}" fill="${c.light}"/></g><g transform="translate(52 28) scale(.44)">${snow(c.light, 9)}</g>` },
  house: { name: 'House', svg: (c) => `<rect x="66" y="12" width="10" height="22" fill="${c.main}"/><path d="M50 8 6 46h12v46h64V46h12Z" fill="${c.main}"/><rect x="42" y="62" width="16" height="30" fill="${c.accent}"/><rect x="25" y="55" width="12" height="12" fill="${c.light}"/><rect x="63" y="55" width="12" height="12" fill="${c.light}"/>` },
  'house-drop': { name: 'House + drop', svg: (c) => `<path d="M50 6 4 46h12v48h68V46h12Z" fill="${c.main}"/><g transform="translate(31 38) scale(.38)"><path d="${DROP}" fill="${c.light}"/></g><g transform="translate(40 52) scale(.2)"><path d="${DROP}" fill="${c.accent}"/></g>` },
  wrench: { name: 'Wrench', svg: (c) => wrench(c.main, 45) },
  'wrenches': { name: 'Crossed wrenches', svg: (c) => wrench(c.main, 45) + wrench(c.accent, -45) },
  'pipe': { name: 'Pipe elbow', svg: (c) => `<path d="M8 32H48a22 22 0 0 1 22 22V94" stroke="${c.main}" stroke-width="20" fill="none"/><rect x="4" y="18" width="12" height="28" rx="3" fill="${c.accent}"/><rect x="56" y="82" width="28" height="12" rx="3" fill="${c.accent}"/>` },
  faucet: { name: 'Faucet', svg: (c) => `<rect x="12" y="8" width="34" height="9" rx="4.5" fill="${c.main}"/><rect x="24" y="16" width="10" height="14" fill="${c.main}"/><rect x="8" y="30" width="44" height="18" rx="5" fill="${c.main}"/><path d="M48 30h22a18 18 0 0 1 18 18v6H74v-6a4 4 0 0 0-4-4H48Z" fill="${c.main}"/><g transform="translate(70 60) scale(.24)"><path d="${DROP}" fill="${c.accent}"/></g>` },
  shower: { name: 'Shower head', svg: (c) => `<path d="M16 96V32a18 18 0 0 1 18-18h22a10 10 0 0 1 10 10v6" stroke="${c.main}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M46 30h40l-6 14H52Z" fill="${c.main}"/>${[[54, 56], [66, 60], [78, 56], [58, 74], [72, 78], [64, 92]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="${c.accent}"/>`).join('')}` },
  plunger: { name: 'Plunger', svg: (c) => `<rect x="45" y="4" width="10" height="66" rx="5" fill="${c.main}"/><path d="M20 94q0-30 30-30t30 30Z" fill="${c.accent}"/>` },
  'water-heater': { name: 'Water heater', svg: (c) => `<rect x="36" y="2" width="7" height="12" fill="${c.main}"/><rect x="57" y="2" width="7" height="12" fill="${c.main}"/><rect x="24" y="12" width="52" height="80" rx="14" fill="${c.main}"/><circle cx="50" cy="40" r="11" fill="${c.light}"/><path d="M50 40l6-6" stroke="${c.accent}" stroke-width="3" stroke-linecap="round"/><g transform="translate(39 62) scale(.22)"><path d="${FLAME}" fill="${c.accent}"/></g>` },
  gauge: { name: 'Pressure gauge', svg: (c) => `<circle cx="50" cy="52" r="44" fill="${c.main}"/><circle cx="50" cy="52" r="35" fill="${c.light}"/>${[-120, -80, -40, 0, 40, 80, 120].map((a) => `<path d="M50 22v8" transform="rotate(${a} 50 52)" stroke="${c.main}" stroke-width="4" stroke-linecap="round"/>`).join('')}<path d="M50 52 70 34" stroke="${c.accent}" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="52" r="6" fill="${c.ink}"/>` },
  waves: { name: 'Waves', svg: (c) => [[30, c.main], [52, c.accent], [74, c.main]].map(([y, col]) => `<path d="M4 ${y}q12-12 23 0t23 0 23 0 23 0" stroke="${col}" stroke-width="8" fill="none" stroke-linecap="round"/>`).join('') },
  bolt: { name: 'Lightning (electrical)', svg: (c) => `<path d="M58 4 20 56h26l-8 40 42-56H54l10-36Z" fill="${c.accent}"/>` },
  clock: { name: 'Clock (same day / 24-7)', svg: (c) => `<circle cx="50" cy="50" r="44" fill="${c.main}"/><circle cx="50" cy="50" r="35" fill="${c.light}"/><path d="M50 26v24l16 10" stroke="${c.accent}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` },
  shield: { name: 'Shield (guarantee)', svg: (c) => `<path d="M50 4 86 18v28c0 24-16 40-36 50C30 86 14 70 14 46V18Z" fill="${c.main}"/><path d="M34 50l11 11 22-24" stroke="${c.light}" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` },
};
// icons that stay readable small (badge top, geometric mark)
export const SMALL_ICONS = ['drop', 'drop-check', 'flame', 'snowflake', 'house', 'house-drop', 'wrench', 'bolt', 'shield', 'faucet'];
const small = (k) => (SMALL_ICONS.includes(k) ? k : 'drop');
// an icon as its own <svg>, or placed in a box (x, y, size) inside a bigger drawing
export const iconSvg = (k, c, size = 100) => `<svg viewBox="0 0 100 100" width="${size}" height="${size}">${ICONS[k].svg(c)}</svg>`;
const place = (k, c, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s / 100})">${ICONS[k].svg(c)}</g>`;

// ---------- badge frames (400 x 300 box) ----------
// each: path; nameY/nameW where the name sits; ribbonY for the services ribbon; iconY for a small icon on top (or null)
export const FRAMES = {
  shield: { name: 'Hex shield (Same Day)', d: 'M200 12 372 66V184L200 290 28 184V66Z', nameTop: 102, nameW: 270, ribbonY: 196, iconY: 32, estY: 244 },
  oval: { name: 'Oval (Continental)', d: 'M200 30A186 120 0 1 1 199.9 30Z', nameTop: 70, nameW: 300, ribbonY: 182, iconY: null, estY: 216, waves: true },
  notched: { name: 'Notched sign (Morrison)', d: 'M44 42Q200 8 356 42L382 92V196L200 288 18 196V92Z', nameTop: 62, nameW: 300, ribbonY: 190, iconY: null, estY: 240 },
  sign: { name: 'Retro sign (Bucky Holland)', d: 'M28 84Q28 54 58 52Q200 14 342 52Q372 54 372 84V206Q372 236 342 238Q200 270 58 238Q28 236 28 206Z', nameTop: 66, nameW: 300, ribbonY: 196, iconY: null, estY: 230, script: true },
  arch: { name: 'Arched badge (Elkhorn)', d: 'M36 132A164 110 0 0 1 364 132V206L200 290 36 206Z', nameTop: 104, nameW: 290, ribbonY: 206, iconY: 34, estY: 250 },
  ticket: { name: 'Ticket frame (Precision)', d: 'M72 50H328A22 22 0 0 0 350 72V228A22 22 0 0 0 328 250H72A22 22 0 0 0 50 228V72A22 22 0 0 0 72 50Z', nameTop: 80, nameW: 270, ribbonY: 196, iconY: 6, estY: 234, invert: true },
  tilted: { name: 'Tilted panel (Current Flow)', d: 'M52 62 346 32Q370 30 368 54L358 232Q356 254 334 254L64 264Q42 264 42 242L32 86Q30 64 52 62Z', nameTop: 62, nameW: 280, ribbonY: 204, iconY: null, estY: 240, script: true },
  capsule: { name: 'Capsule (Advanced)', d: 'M90 80H310A70 70 0 0 1 310 220H90A70 70 0 0 1 90 80Z', nameTop: 98, nameW: 300, ribbonY: 232, iconY: 6, estY: null },
};
// services ribbon with folded ends, centred on cx, y = its middle
export const ribbon = (cx, y, w, h, c, label) => {
  const l = cx - w / 2, r = cx + w / 2, t = y - h / 2, b = y + h / 2, tail = h * 0.55;
  const size = fit(label, SERVICE, w - 40, h * 0.42, 0.08);
  return `<path d="M${l + 14} ${t + 10}H${l - tail}l${tail * 0.5} ${h / 2}-${tail * 0.5} ${h / 2}H${l + 14}Z M${r - 14} ${t + 10}H${r + tail}l-${tail * 0.5} ${h / 2} ${tail * 0.5} ${h / 2}H${r - 14}Z" fill="${shade(c.accent, -0.3)}"/>
    <path d="M${l} ${t}H${r}V${b}H${l}Z" fill="${c.accent}"/>
    ${label ? text(label, cx, y + size * 0.36, { font: SERVICE, size, fill: c.light, spacing: 0.08 }) : ''}`;
};
// darken (-) or lighten (+) a #rrggbb colour
export const shade = (hex, p) => {
  const n = parseInt(hex.slice(1), 16), ch = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(p < 0 ? v * (1 + p) : v + (255 - v) * p));
  return `#${ch.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
};

// ---------- extras ----------
export const EXTRAS = {
  ribbon: { name: 'Folded ribbon', svg: (c) => `<svg viewBox="0 0 400 80">${ribbon(200, 40, 300, 46, c, 'PLUMBING • HEATING • DRAINS')}</svg>` },
  band: { name: 'Slanted band (Alert)', svg: (c) => `<svg viewBox="0 0 400 80"><path d="M40 20H380L360 62H20Z" fill="${c.accent}"/>${text('PLUMBING • LEAK DETECT • DRAINS', 200, 48, { font: SERVICE, size: fit('PLUMBING • LEAK DETECT • DRAINS', SERVICE, 290, 18, 0.06), fill: c.light, spacing: 0.06 })}</svg>` },
  swoosh: { name: 'Swoosh underline', svg: (c) => `<svg viewBox="0 0 400 80"><path d="M20 56Q200 10 380 30Q200 30 20 66Z" fill="${c.accent}"/></svg>` },
  speed: { name: 'Speed lines', svg: (c) => `<svg viewBox="0 0 400 80">${[0, 1, 2].map((i) => `<path d="M${30 + i * 18} ${18 + i * 16}H${220 - i * 40}l-6 10H${24 + i * 18}Z" fill="${i % 2 ? c.main : c.accent}"/>`).join('')}</svg>` },
  waves: { name: 'Water strip (Continental)', svg: (c) => `<svg viewBox="0 0 400 80"><path d="M10 40q24-18 48 0t48 0 48 0 48 0 48 0 48 0 48 0 48 0V78H10Z" fill="${c.main}"/></svg>` },
  sunburst: { name: 'Sunburst (Jerry\'s)', svg: (c) => `<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="96" fill="${c.accent}"/>${sunburst(100, 100, 92, c.accent2 === c.light ? shade(c.accent, 0.35) : c.accent2)}</svg>` },
  divider: { name: 'Dot divider + slogan', svg: (c) => `<svg viewBox="0 0 400 80"><path d="M20 28H380" stroke="${c.main}" stroke-width="3"/>${text('LOCAL. RELIABLE. PROFESSIONAL.', 200, 58, { font: SERVICE, size: 16, fill: c.main, spacing: 0.2 })}</svg>` },
  est: { name: 'Established stamp', svg: (c) => `<svg viewBox="0 0 400 80"><path d="M60 40H140M260 40H340" stroke="${c.main}" stroke-width="3"/>${text('EST. 1998', 200, 48, { font: SERVICE, size: 22, fill: c.main, spacing: 0.2 })}</svg>` },
};
const sunburst = (cx, cy, r, col) => Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * Math.PI * 2, b = a + Math.PI / 16;
  return `<path d="M${cx} ${cy}L${cx + r * Math.cos(a)} ${cy + r * Math.sin(a)}L${cx + r * Math.cos(b)} ${cy + r * Math.sin(b)}Z" fill="${col}" opacity=".55"/>`;
}).join('');

// ---------- layouts ----------
// o: { name (the big word), script (optional small script word), services: [3], slogan, est, c, icon, font, scriptFont, frame }
const inset = (d, k, fill, stroke, sw) => `<path d="${d}" transform="translate(200 150) scale(${k}) translate(-200 -150)" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
export const LAYOUTS = {
  badge: { name: '1. Badge / emblem', draw: (o) => {
    const c = o.c, F = FRAMES[o.frame || 'shield'], inv = F.invert;
    const body = inv ? c.light : c.main, nameFill = inv ? c.main : c.light;
    let s = `<path d="${F.d}" fill="${c.ink}" stroke="${c.ink}" stroke-width="16" stroke-linejoin="round"/>`
      + inset(F.d, 1, body, inv ? c.accent : c.light, 5) + inset(F.d, 0.9, 'none', inv ? c.main : shade(c.main, 0.25), 2);
    if (F.waves) { const cl = id('cl'); s += `<clipPath id="${cl}"><path d="${F.d}"/></clipPath><path clip-path="url(#${cl})" d="M0 222q25-16 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0V300H0Z" fill="${c.accent2 === c.light ? shade(c.main, 0.3) : c.accent2}"/>`; }
    if (F.iconY != null && o.icon) s += `<circle cx="200" cy="${F.iconY + 30}" r="34" fill="${body}" stroke="${c.ink}" stroke-width="6"/>` + place(small(o.icon), inv ? c : { ...c, main: c.light, light: c.main }, 174, F.iconY + 4, 52);
    // the name's baseline sits just above the ribbon; its cap height (~0.8 em at most) must clear nameTop (and the script word)
    let top = F.nameTop; const base = F.ribbonY - 30;
    if (o.script && F.script) { const ss = fit(o.script, o.scriptFont, 180, 50); s += text(o.script, 200, top + 30, { font: o.scriptFont, size: ss, fill: c.accent2 === c.light ? c.accent : c.accent2, stroke: c.ink, rotate: -6 }); top += 44; }
    const size = Math.min(fit(o.name.toUpperCase(), o.font, F.nameW, 96), (base - top) / 0.8);
    s += text(o.name.toUpperCase(), 200, base, { font: o.font, size, fill: nameFill, shadow: inv ? c.accent2 === c.light ? shade(c.main, 0.6) : c.accent2 : c.ink });
    s += ribbon(200, F.ribbonY, 290, 42, c, servicesLine(o.services));
    if (o.est && F.estY) s += text(`EST. ${o.est}`, 200, F.estY, { font: SERVICE, size: 14, fill: inv ? c.main : c.light, spacing: 0.25 });
    return { vb: '-30 -10 460 320', s };
  } },
  side: { name: '2. Icon + wordmark', draw: (o) => {
    const c = o.c; let s = '';
    if (o.ring) s += `<circle cx="100" cy="100" r="88" fill="${c.main}"/><circle cx="100" cy="100" r="78" fill="none" stroke="${c.light}" stroke-width="3"/>` + place(o.icon, { ...c, main: c.light, light: c.main }, 50, 50, 100);
    else s += place(o.icon, c, 16, 16, 168);
    const name = o.name.toUpperCase(), size = fit(name, o.font, 330, 96);
    s += text(name, 214, 98, { font: o.font, size, fill: c.main, anchor: 'start' });
    const sl = servicesLine(o.services), ss = fit(sl, SERVICE, 330, 22, 0.1);
    s += text(sl, 214, 136, { font: SERVICE, size: ss, fill: c.accent, anchor: 'start', spacing: 0.1 });
    if (o.slogan) s += `<path d="M214 154H544" stroke="${c.main}" stroke-width="2"/>` + text(o.slogan.toUpperCase(), 214, 178, { font: SERVICE, size: Math.min(15, fit(o.slogan.toUpperCase(), SERVICE, 330, 15, 0.2)), fill: c.main, anchor: 'start', spacing: 0.2 });
    return { vb: '0 0 560 200', s };
  } },
  slant: { name: '3. Bold slanted wordmark', draw: (o) => {
    const c = o.c, name = o.name.toUpperCase(), f = o.font, size = fit(name, f, 460, 120);
    let s = [0, 1, 2].map((i) => `<path d="M${10 + i * 16} ${40 + i * 22}H${110 - i * 22}l-6 12H${4 + i * 16}Z" fill="${i === 1 ? c.main : c.accent}"/>`).join('');
    s += `<g transform="skewX(${f.italic ? 0 : -12}) translate(${f.italic ? 0 : 22} 0)">${text(name, 290, 110, { font: f, size, fill: c.accent, shadow: c.main, italic: f.italic, stroke: c.light })}</g>`;
    const sl = servicesLine(o.services), ss = fit(sl, SERVICE, 400, 22, 0.06);
    s += `<path d="M70 132H540L520 176H50Z" fill="${c.main}"/>` + text(sl, 295, 162, { font: SERVICE, size: ss, fill: c.light, spacing: 0.06 });
    return { vb: '0 0 560 190', s };
  } },
  script: { name: '4. Script over block', draw: (o) => {
    const c = o.c, name = o.name.toUpperCase(), sw = o.script || 'The';
    const ss = fit(sw, o.scriptFont, 220, 80); let s = text(sw, 150, 70, { font: o.scriptFont, size: ss, fill: c.accent, rotate: -6 });
    if (o.icon) s += place(small(o.icon), c, 150 + measure(sw, o.scriptFont, ss) / 2 + 16, 14, 64);
    const size = fit(name, o.font, 440, 120); s += text(name, 240, 80 + size * 0.78, { font: o.font, size, fill: c.main });
    const sl = servicesLine(o.services), sz = fit(sl, SERVICE, 420, 26, 0.04), y = 80 + size * 0.78 + sz * 1.25 + 4;
    s += text(sl, 240, y, { font: SERVICE, size: sz, fill: c.accent, spacing: 0.04 });
    if (o.slogan) s += `<path d="M40 ${y + 14}H440" stroke="${c.main}" stroke-width="2"/>` + text(o.slogan.toUpperCase(), 240, y + 38, { font: SERVICE, size: 14, fill: c.main, spacing: 0.25 });
    return { vb: `0 0 480 ${y + 50}`, s };
  } },
  geo: { name: '5. Geometric mark', draw: (o) => {
    const c = o.c, name = o.name.toUpperCase(), size = fit(name, o.font, 360, 100);
    let s = `<path d="M200 8 280 110H120Z" fill="${c.accent}"/>`;
    if (o.icon) s += place(small(o.icon), { ...c, main: c.light, accent: c.accent, light: c.accent }, 178, 56, 44);
    s += text(name, 200, 124 + size * 0.75, { font: o.font, size, fill: c.main });
    const y = 150 + size * 0.75, sl = servicesLine(o.services), ss = fit(sl, SERVICE, 340, 24, 0.12);
    s += text(sl, 200, y, { font: SERVICE, size: ss, fill: c.main, spacing: 0.12 });
    s += `<path d="M110 ${y + 18}H290L340 ${y + 90}H60Z" fill="${c.accent}"/>`;
    return { vb: `0 0 400 ${y + 98}`, s };
  } },
  seal: { name: '6. Mascot seal', draw: (o) => {
    const c = o.c, name = o.name.toUpperCase();
    let s = `<circle cx="180" cy="150" r="140" fill="${c.ink}"/><circle cx="180" cy="150" r="128" fill="${c.accent}"/>` + sunburst(180, 150, 124, c.accent2 === c.light ? shade(c.accent, 0.4) : c.accent2);
    s += place(o.icon || 'wrenches', { ...c, main: c.ink, accent: c.main }, 96, 58, 168);
    s += `<rect x="40" y="250" width="280" height="116" rx="16" fill="${c.ink}"/>`;
    const size = fit(name, o.font, 250, 66); s += text(name, 180, 302 + size * 0.2, { font: o.font, size, fill: c.light });
    const sl = o.services.slice(0, 2).map((w) => w.toUpperCase()).join(' & '), ss = fit(sl, SERVICE, 240, 22, 0.05);
    s += text(sl, 180, 350, { font: SERVICE, size: ss, fill: c.accent, spacing: 0.05 });
    return { vb: '0 0 360 380', s };
  } },
};
export const drawLogo = (layout, o) => { const r = LAYOUTS[layout].draw(o); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${r.vb}">${r.s}</svg>`; };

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
  return { layout, o, svg: drawLogo(layout, o) };
};

// load the fonts once, before measuring any text
let fontsReady = null;
export const loadFonts = () => fontsReady || (fontsReady = (async () => {
  if (!document.querySelector('link[data-logo-fonts]')) {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = FONT_CSS; l.dataset.logoFonts = '1'; document.head.appendChild(l);
    await new Promise((res) => { l.onload = res; l.onerror = res; });
  }
  await Promise.all([...NAME_FONTS, ...SCRIPT_FONTS, SERVICE, { f: 'Montserrat', w: 900, italic: true }].map((f) =>
    document.fonts.load(`${f.italic ? 'italic ' : ''}${f.w} 40px "${f.f}"`).catch(() => null)));
})());
