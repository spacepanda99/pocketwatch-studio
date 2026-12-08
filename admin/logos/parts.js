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
// height of the letters (above the baseline) as the browser draws them
const ascent = (str, font, size) => { measure(str, font, size); const a = ctx ? ctx.measureText(str).actualBoundingBoxAscent : 0; return a > 0 ? a : size * 0.72; };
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
// the real drawn box of an icon (it often does not fill its 100 box); measured in the browser, the whole box when there is none
const glyphBox = (k) => {
  const whole = { x: 0, y: 0, width: 100, height: 100 };
  if (typeof document === 'undefined') return whole;
  try {
    const sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.setAttribute('viewBox', '0 0 100 100'); sv.style.cssText = 'position:absolute;left:-9999px;top:0;width:100px;height:100px';
    sv.innerHTML = ICONS[k].svg({ main: '#000', accent: '#000', accent2: '#000', ink: '#000', light: '#fff' }); document.body.appendChild(sv);
    const b = sv.getBBox(); sv.remove(); return b.width > 1 && b.height > 1 ? { x: b.x, y: b.y, width: b.width, height: b.height } : whole;
  } catch { return whole; }
};
const place = (k, c, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s / 100})">${ICONS[k].svg(c)}</g>`;

// ---------- badge shapes ----------
// A badge is a top edge + a bottom edge (point lists: x 0..1 across, y 0..1 = how far the edge dips, 0 = highest) and is SIZED TO ITS NAME
// (the user, 2026-12-08): the name is stretched to fill the badge's width, and the badge gets taller or shorter around it.
const sample = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
const ell = (u) => Math.sqrt(Math.max(0, 1 - u * u));
const merlons = (() => { const m = 0.14, g = 0.075, p = []; for (let k = 0; k < 5; k++) { const x = k * (m + g); p.push([x, 0], [x + m, 0]); if (k < 4) p.push([x + m, 1], [x + m + g, 1]); } return p; })();
export const TOPS = {
  flat: { name: 'Flat', h: 0, pts: [[0, 0], [1, 0]] },
  notch: { name: 'Cut corners', h: 18, pts: [[0, 1], [0.07, 0], [0.93, 0], [1, 1]] },
  dome: { name: 'Dome', h: 60, pts: sample(24, (x) => [x, 1 - ell(2 * x - 1)]) },
  gable: { name: 'Roof peak', h: 54, pts: [[0, 1], [0.5, 0], [1, 1]] },
  mountain: { name: 'Mountain range, snowy summit', h: 86, cap: true, pts: [[0, 1], [0.13, 0.6], [0.22, 0.68], [0.36, 0.3], [0.43, 0.4], [0.5, 0], [0.58, 0.34], [0.66, 0.26], [0.82, 0.64], [0.9, 0.56], [1, 1]] },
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
    const c = o.c, F = FRAMES[o.frame || 'shield'] || FRAMES.shield, inv = F.invert, font = o.font, W = 380, R = 36;
    const T = o.top === 'custom' && o.topPoints ? { h: 60, pts: o.topPoints } : TOPS[o.top] || TOPS[F.top];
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
    // the badge is built down from its name: top zone, name lines, services ribbon, est., bottom zone
    const TH = T.h; let y = Math.max(TH + 22, hasIcon && at === 'top' ? R * 0.6 + 14 : 0), content = '';
    if (o.script && F.script) { const ss = fit(o.script, o.scriptFont, 190, 50); content += text(o.script, W / 2, y + 34, { font: o.scriptFont, size: ss, fill: c.accent2 === c.light ? c.accent : c.accent2, stroke: c.ink, rotate: -6 }); y += 46; }
    const nameTop = y;
    lines.forEach((l, i) => { content += `<g transform="translate(${W / 2} ${(y + Hi).toFixed(1)}) scale(1 ${(Hi / caps[i]).toFixed(3)})">${text(l, 0, 0, { font, size: sizes[i], fill: nameFill, shadow: inv ? (c.accent2 === c.light ? shade(c.main, 0.6) : c.accent2) : c.ink })}</g>`; y += Hi + 8; });
    const nameEnd = y - 8, ribY = nameEnd + 41; content += ribbon(W / 2, ribY, W - 20, 42, c, servicesLine(o.services));
    let endY = ribY + 21, BH = B.h; const estFill = inv ? c.main : c.light, estLow = !!o.est && ['point', 'round'].includes(bKey) && !(hasIcon && at === 'bottom');
    if (o.est && !estLow) { content += text(`EST. ${o.est}`, W / 2, endY + 24, { font: SERVICE, size: 14, fill: estFill, spacing: 0.25 }); endY += 34; }
    if (estLow) BH = Math.max(BH, 58);
    const shoulder = endY + 18, H = shoulder + BH;
    if (estLow) content += text(`EST. ${o.est}`, W / 2, shoulder + 26, { font: SERVICE, size: 14, fill: estFill, spacing: 0.25 });
    const pts = [...T.pts.map(([x, y2]) => [x * W, y2 * TH]), ...B.pts.map(([x, y2]) => [x * W, shoulder + y2 * BH]).reverse()];
    const d = 'M' + pts.map(([x, y2]) => `${x.toFixed(1)} ${y2.toFixed(1)}`).join('L') + 'Z', cl = id('cl');
    let s = `<path d="${d}" fill="${c.ink}" stroke="${c.ink}" stroke-width="16" stroke-linejoin="round"/>`
      + `<path d="${d}" fill="${body}" stroke="${inv ? c.accent : c.light}" stroke-width="5" stroke-linejoin="round"/>`
      + `<path d="${d}" transform="translate(${W / 2} ${H / 2}) scale(.94) translate(${-W / 2} ${-H / 2})" fill="none" stroke="${inv ? c.main : shade(c.main, 0.25)}" stroke-width="2" stroke-linejoin="round"/>`
      + `<clipPath id="${cl}"><path d="${d}"/></clipPath>`;
    if (T.cap) s += `<path clip-path="url(#${cl})" d="M${0.4 * W} -6H${0.6 * W}V${0.42 * TH}L${0.545 * W} ${0.27 * TH}L${0.5 * W} ${0.45 * TH}L${0.455 * W} ${0.27 * TH}L${0.4 * W} ${0.42 * TH}Z" fill="${c.light}"/>`;
    if (F.waves) s += `<path clip-path="url(#${cl})" d="M-10 ${ribY + 34}${'q25-16 50 0t50 0 '.repeat(5)}${'t50 0 '.repeat(4)}V${H + 10}H-10Z" fill="${c.accent2 === c.light ? shade(c.main, 0.3) : c.accent2}"/>`;
    s += content;
    // the icon rides over an edge of the badge (top centre by default)
    const spot = { top: [W / 2, -R * 0.4], bottom: [W / 2, H + R * 0.4], left: [-R * 0.35, (nameTop + nameEnd) / 2], right: [W + R * 0.35, (nameTop + nameEnd) / 2] }[at];
    if (hasIcon && spot) s += `<circle cx="${spot[0]}" cy="${spot[1]}" r="${R}" fill="${body}" stroke="${c.ink}" stroke-width="6"/>` + place(o.icon, inv ? c : { ...c, main: c.light, light: c.main }, spot[0] - 28, spot[1] - 28, 56);
    const ex = (k) => (hasIcon && at === k ? 40 : 0), mT = hasIcon && at === 'top' ? 56 : 14, mB = hasIcon && at === 'bottom' ? 62 : 14;
    return { vb: `${-26 - ex('left')} ${-mT} ${W + 52 + ex('left') + ex('right')} ${H + mT + mB}`, s };
  } },
  side: { name: '2. Icon + wordmark', draw: (o) => {
    // Rebuilt 2026-12-08 (the user): the geometry comes from the real sizes, so nothing floats. The ring is fitted to the icon's
    // actual drawing, which is centred in it; the text lines are measured and stacked tight as one group; the group is centred
    // on the ring's centre line; the whole logo is cropped to an even margin.
    const c = o.c, M = 12, D = 176, R = D / 2, CY = 100, GAP = 26;
    const name = o.name.toUpperCase(), size = fit(name, o.font, 330, 96), wN = measure(name, o.font, size);
    const sl = servicesLine(o.services), ss = fit(sl, SERVICE, wN, 22, 0.1), wS = measure(sl, SERVICE, ss, 0.1);
    const sg = o.slogan ? o.slogan.toUpperCase() : '', gs = sg ? Math.min(15, fit(sg, SERVICE, wN, 15, 0.2)) : 0, wG = sg ? measure(sg, SERVICE, gs, 0.2) : 0;
    const tw = Math.max(wN, wS, wG), tx = M + D + GAP;
    // stack the lines by their real letter heights, then centre the stack on CY
    const aN = ascent(name, o.font, size), aS = ascent(sl, SERVICE, ss), aG = sg ? ascent(sg, SERVICE, gs) : 0;
    const gN = Math.max(8, size * 0.16), gR = Math.max(7, ss * 0.45);
    const yS = aN + gN + aS, yR = yS + gR, yG = yR + gR + aG, H = sg ? yG : yS, top = CY - H / 2;
    let s = '', cx = M + R;
    if (o.icon && ICONS[o.icon]) {
      const g = glyphBox(o.icon), diag = Math.hypot(g.width, g.height) / 2, k = Math.min((o.ring ? 0.9 * (R - 10) : R) / diag, (o.ring ? 1.3 * R : 2 * R) / Math.max(g.width, g.height));
      const at = `translate(${cx} ${CY}) scale(${k}) translate(${-(g.x + g.width / 2)} ${-(g.y + g.height / 2)})`;
      if (o.ring) s += `<circle cx="${cx}" cy="${CY}" r="${R}" fill="${c.main}"/><circle cx="${cx}" cy="${CY}" r="${R - 10}" fill="none" stroke="${c.light}" stroke-width="3"/><g transform="${at}">${ICONS[o.icon].svg({ ...c, main: c.light, light: c.main })}</g>`;
      else s += `<g transform="${at}">${ICONS[o.icon].svg(c)}</g>`;
    }
    s += text(name, tx, top + aN, { font: o.font, size, fill: o.nameColor || c.main, anchor: 'start' });
    s += text(sl, tx, top + yS, { font: SERVICE, size: ss, fill: c.accent, anchor: 'start', spacing: 0.1 });
    if (sg) s += `<path d="M${tx} ${top + yR}H${tx + tw}" stroke="${c.main}" stroke-width="2"/>` + text(sg, tx, top + yG, { font: SERVICE, size: gs, fill: c.main, anchor: 'start', spacing: 0.2 });
    return { vb: `0 0 ${(tx + tw + M).toFixed(1)} 200`, s };
  } },
  slant: { name: '3. Bold slanted wordmark', draw: (o) => {
    const c = o.c, name = o.name.toUpperCase(), f = o.font, size = fit(name, f, 460, 120);
    let s = [0, 1, 2].map((i) => `<path d="M${10 + i * 16} ${40 + i * 22}H${110 - i * 22}l-6 12H${4 + i * 16}Z" fill="${i === 1 ? c.main : c.accent}"/>`).join('');
    s += `<g transform="skewX(${f.italic ? 0 : -12}) translate(${f.italic ? 0 : 22} 0)">${text(name, 290, 110, { font: f, size, fill: o.nameColor || c.accent, shadow: c.main, italic: f.italic, stroke: c.light })}</g>`;
    const sl = servicesLine(o.services), ss = fit(sl, SERVICE, 400, 22, 0.06);
    s += `<path d="M70 132H540L520 176H50Z" fill="${c.main}"/>` + text(sl, 295, 162, { font: SERVICE, size: ss, fill: c.light, spacing: 0.06 });
    return { vb: '0 0 560 190', s };
  } },
  script: { name: '4. Script over block', draw: (o) => {
    const c = o.c, name = o.name.toUpperCase(), sw = o.script || 'The';
    const ss = fit(sw, o.scriptFont, 220, 80); let s = text(sw, 150, 70, { font: o.scriptFont, size: ss, fill: c.accent, rotate: -6 });
    if (o.icon) s += place(small(o.icon), c, 150 + measure(sw, o.scriptFont, ss) / 2 + 16, 14, 64);
    const size = fit(name, o.font, 440, 120); s += text(name, 240, 80 + size * 0.78, { font: o.font, size, fill: o.nameColor || c.main });
    const sl = servicesLine(o.services), sz = fit(sl, SERVICE, 420, 26, 0.04), y = 80 + size * 0.78 + sz * 1.25 + 4;
    s += text(sl, 240, y, { font: SERVICE, size: sz, fill: c.accent, spacing: 0.04 });
    if (o.slogan) s += `<path d="M40 ${y + 14}H440" stroke="${c.main}" stroke-width="2"/>` + text(o.slogan.toUpperCase(), 240, y + 38, { font: SERVICE, size: 14, fill: c.main, spacing: 0.25 });
    return { vb: `0 0 480 ${y + 50}`, s };
  } },
  geo: { name: '5. Geometric mark', draw: (o) => {
    const c = o.c, name = o.name.toUpperCase(), size = fit(name, o.font, 360, 100);
    let s = `<path d="M200 8 280 110H120Z" fill="${c.accent}"/>`;
    if (o.icon) s += place(small(o.icon), { ...c, main: c.light, accent: c.accent, light: c.accent }, 178, 56, 44);
    s += text(name, 200, 124 + size * 0.75, { font: o.font, size, fill: o.nameColor || c.main });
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
    const size = fit(name, o.font, 250, 66); s += text(name, 180, 302 + size * 0.2, { font: o.font, size, fill: o.nameColor || c.light });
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
