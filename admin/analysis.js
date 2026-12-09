// Research > Analysis (the user, 2026-12-07): one page that says where the business is stuck and what is ready to sell.
// Built to the dataviz skill's rules: colour by job (fixed categorical order, one-hue blue ramp for amounts, status
// colours only for good / warning / critical and always with an icon and a word), thin marks with 4px rounded data ends
// and 2px gaps, a tooltip on every mark, a legend for 2+ series, a table under every chart, no dual axes.
// Data (no new Firestore reads beyond what other tabs already make):
//   leadStats (pwWorker/leads)                 the lead worker's live numbers per trade
//   Storage exports/pocketwatch/lead-history.json  21 days of run outcomes + one snapshot a day (maps-leads/auto-leads.mjs)
//   Storage exports/pocketwatch/pool.json.gz   every business in the Database
//   listProcessed                              the latest 60 ad runs with their step times
//   overview, listPages                        sales stages, page views, revenue, Gemini budget
//   Storage exports/factory/costs.json         paid calls by day and step

const C = { blue: '#257de0', orange: '#f47230', aqua: '#00b894', yellow: '#f2a600', magenta: '#ee7fac', green: '#008a17', violet: '#6a4ce2' };
// the ramp and the greys are CSS variables so dark mode can swap them (more = stronger against the page in both themes)
const SEQ_LIGHT = ['#cce3fd', '#9dc8f7', '#84b9f3', '#6aabf1', '#338ced', '#257de0', '#2370cd', '#1757ac', '#0e3d7e'];
const SEQ_DARK = ['#163256', '#1a4275', '#1e5497', '#2569bb', '#2f82dc', '#52a0ee', '#7bb8f4', '#a3cef8', '#cce3fd'];
const SEQ = SEQ_LIGHT.map((_, i) => `var(--an-q${i})`);
const S = { good: ['#0aac23', '✓'], warning: ['#fbb315', '⚠'], critical: ['#dc3c3d', '✕'] };
const IDLE = 'var(--an-idle)', NEUTRAL = 'var(--an-neutral)';
// --an-tN: label on ramp step N (state map); --an-iN: icon on ramp step N (heat squares)
const vars = (ramp, t, i) => ramp.map((c, k) => `--an-q${k}:${c}; --an-t${k}:${t(k)}; --an-i${k}:${i(k)};`).join(' ');
const THEME_CSS = `
:root { ${vars(SEQ_LIGHT, (k) => (k >= 5 ? '#fff' : 'var(--ink)'), () => '#fff')} --an-idle:#e4e4e8; --an-neutral:#b9b9c2; --an-empty:#f3f3f5; --an-grid:#ececf0; }
html[data-theme="dark"] { ${vars(SEQ_DARK, (k) => (k >= 4 ? '#0b0b0b' : 'var(--ink)'), (k) => (k >= 4 ? '#0b0b0b' : '#fff'))} --an-idle:#34343d; --an-neutral:#6d6d79; --an-empty:#26262c; --an-grid:#2c2c33; }`;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const n = (v) => Number(v || 0).toLocaleString('en-US');
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0) + '%';
const usd = (v) => '$' + Number(v || 0).toFixed(v && v < 1 ? 3 : 2);
const dur = (s) => (s == null ? '–' : s < 90 ? Math.round(s) + 's' : s < 5400 ? Math.round(s / 60) + ' min' : (s / 3600).toFixed(1) + ' h');
const median = (a) => { if (!a.length) return null; const b = [...a].sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
const dayKey = (t) => new Date(t).toLocaleDateString('en-CA');
const dayShort = (k) => new Date(k + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const trade = (t) => { const s = String(t || 'other').replace(/^winter:/, '').replace(/-/g, ' '); return s.charAt(0).toUpperCase() + s.slice(1); };
const base = (c) => String(c || '').replace(/^winter:/, '');
const tip = (s) => esc(s).replace(/\n/g, '&#10;');
const step = (f) => Math.max(0, Math.min(SEQ.length - 1, Math.round(f * (SEQ.length - 1))));
const seq = (f) => SEQ[step(f)];
function niceMax(v) {
  if (!(v > 0)) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v))), f = v / p;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p;
}
const short = (v) => (v >= 1e6 ? (v / 1e6).toFixed(1) + 'M' : v >= 1e4 ? Math.round(v / 1e3) + 'K' : v >= 1e3 ? (v / 1e3).toFixed(1) + 'K' : String(Math.round(v * 100) / 100));
const badge = (k, word) => `<span class="an-badge an-${k}"><i aria-hidden="true">${S[k][1]}</i>${esc(word)}</span>`;

// ---------------------------------------------------------------- the lead worker's steps (fixed colour per step)
const STEPS = [['website', 'Website reading', 'notRead'], ['logo', 'Logo check', 'waitingLogo'], ['name', 'Name check', 'waitingName'],
  ['summary', 'Website summaries', 'waitingSummary'], ['ready', 'Final check', 'waitingReady'], ['contact', 'Contact search', 'waitingContact']];
const RUN_STAGES = [['website', 'Website reading'], ['logo', 'Logo check'], ['name', 'Name check'], ['summary', 'Summaries'], ['ready', 'Final check'],
  ['contact', 'Contact search'], ['laptop', 'Laptop batches'], ['archive', 'Logo archive']];
// the factory's ad steps, from one tick to the next (pw-worker.mjs runAd)
const AD_SEGS = [['started', 'Waiting in the queue', NEUTRAL], ['script', 'Script written', C.blue], ['checked', 'Script checked', C.orange], ['made', 'Voice and video', C.aqua], ['live', 'Client page', C.yellow]];
const SALES = [['picked', 'Picked'], ['scripted', 'Scripted'], ['ready', 'Commercial ready'], ['contacted', 'Contacted'], ['replied', 'Replied'], ['won', 'Won']];
// US tile map (row, column)
const TILES = { AK: [0, 0], ME: [0, 10], VT: [1, 9], NH: [1, 10], WA: [2, 0], ID: [2, 1], MT: [2, 2], ND: [2, 3], MN: [2, 4], IL: [2, 5], WI: [2, 6], MI: [2, 7], NY: [2, 8], RI: [2, 9], MA: [2, 10],
  OR: [3, 0], NV: [3, 1], WY: [3, 2], SD: [3, 3], IA: [3, 4], IN: [3, 5], OH: [3, 6], PA: [3, 7], NJ: [3, 8], CT: [3, 9], CA: [4, 0], UT: [4, 1], CO: [4, 2], NE: [4, 3], MO: [4, 4], KY: [4, 5],
  WV: [4, 6], VA: [4, 7], MD: [4, 8], DE: [4, 9], AZ: [5, 1], NM: [5, 2], KS: [5, 3], AR: [5, 4], TN: [5, 5], NC: [5, 6], SC: [5, 7], DC: [5, 8], OK: [6, 3], LA: [6, 4], MS: [6, 5], AL: [6, 6],
  GA: [6, 7], HI: [7, 0], TX: [7, 3], FL: [7, 8] };

const STATE_NAMES = { AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California', CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware', DC: 'District of Columbia', FL: 'Florida', GA: 'Georgia',
  HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa', KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland', MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota',
  MS: 'Mississippi', MO: 'Missouri', MT: 'Montana', NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey', NM: 'New Mexico', NY: 'New York', NC: 'North Carolina', ND: 'North Dakota',
  OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont', VA: 'Virginia',
  WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming' };
// the Database keeps full state names ("Texas"); older rows may hold the code
const CODE_OF = Object.fromEntries(Object.entries(STATE_NAMES).flatMap(([c, nm]) => [[nm.toLowerCase(), c], [c.toLowerCase(), c]]));
const stateCode = (s) => CODE_OF[String(s || '').trim().toLowerCase()] || '';

// ---------------------------------------------------------------- building blocks (HTML strings)
// A figure: title, one line on how to read it, the chart, and the same numbers as a table.
function fig(title, sub, chart, table, extra = '') {
  return `<div class="card an-fig"><div class="an-head"><h2>${title}</h2>${extra}</div>${sub ? `<p class="small soft an-sub">${sub}</p>` : ''}${chart}
    ${table ? `<details class="an-tbl"><summary>Show as a table</summary>${table}</details>` : ''}</div>`;
}
const tableOf = (head, rows) => `<div class="scroll"><table><thead><tr>${head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const legend = (items) => `<div class="an-legend">${items.map(([label, color, icon]) => `<span><i style="background:${color}">${icon || ''}</i>${esc(label)}</span>`).join('')}</div>`;

// horizontal bars: rows [{label, v, tip, color, note, href}]
function hbars(rows, { color = C.blue, max, fmt = n } = {}) {
  const top = max || Math.max(1, ...rows.map((r) => r.v || 0));
  return `<div class="an-hb">${rows.map((r, i) => `<div class="an-hb-row"${r.href ? ` data-href="${esc(r.href)}"` : ''}>
    <span class="an-hb-l">${esc(r.label)}</span>
    <span class="an-hb-t"><span class="an-bar" tabindex="0" style="--i:${i};width:${Math.max(r.v ? 0.6 : 0, ((r.v || 0) / top) * 100)}%;background:${r.color || color}" data-tip="${tip(r.tip || `${r.label}: ${fmt(r.v)}`)}"></span></span>
    <span class="an-hb-v">${fmt(r.v)}${r.note ? ` <em>${r.note}</em>` : ''}</span></div>`).join('')}</div>`;
}
// one bar cut into parts: parts [{label, v, color}]
function segbar(parts, { fmt = n, total } = {}) {
  const sum = total || parts.reduce((a, p) => a + (p.v || 0), 0) || 1;
  return `<div class="an-seg">${parts.filter((p) => p.v > 0).map((p, i) => `<span class="an-seg-p" tabindex="0" style="--i:${i};flex:${p.v} 0 0;background:${p.color}" data-tip="${tip(`${p.label}\n${fmt(p.v)} (${pct(p.v, sum)})`)}"></span>`).join('')}</div>
    ${legend(parts.map((p) => [`${p.label} · ${fmt(p.v)} (${pct(p.v, sum)})`, p.color]))}`;
}
// a meter: value against a limit, with optional marks along it
function meter(v, limit, { color = C.blue, marks = [], fmt = n } = {}) {
  const top = Math.max(limit, v, ...marks.map((m) => m.v)) || 1;
  return `<div class="an-meter"><span class="an-meter-f" style="width:${(v / top) * 100}%;background:${color}"></span>
    ${marks.map((m) => `<span class="an-mark" style="left:${(m.v / top) * 100}%" tabindex="0" data-tip="${tip(m.tip || `${m.label}: ${fmt(m.v)}`)}"><b>${esc(m.label)}</b></span>`).join('')}</div>`;
}
// rounded-top column path (anchored to the baseline)
function colPath(x, y, w, h) {
  const r = Math.min(4, w / 2, h);
  return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
}
// columns over time: pts [{label, v, tip}]
function columns(pts, { h = 150, color = C.blue, fmt = n } = {}) {
  const W = 640, L = 44, R = 8, T = 10, B = 22, iw = W - L - R, ih = h - T - B;
  const top = niceMax(Math.max(0, ...pts.map((p) => p.v || 0))), slot = iw / Math.max(1, pts.length), bw = Math.max(2, Math.min(28, slot - 2));
  const every = Math.ceil(pts.length / 7);
  let g = '';
  for (const f of [0, 0.5, 1]) { const y = T + ih - f * ih; g += `<line x1="${L}" x2="${W - R}" y1="${y}" y2="${y}" class="an-grid"/><text x="${L - 6}" y="${y + 4}" class="an-ax" text-anchor="end">${short(top * f)}</text>`; }
  pts.forEach((p, i) => {
    const x = L + i * slot + (slot - bw) / 2, bh = ((p.v || 0) / top) * ih;
    if (bh > 0) g += `<path class="an-col" tabindex="0" style="--i:${i}" d="${colPath(x, T + ih - bh, bw, bh)}" fill="${p.color || color}" data-tip="${tip(p.tip || `${p.label}: ${fmt(p.v)}`)}"/>`;
    g += `<rect x="${L + i * slot}" y="${T}" width="${slot}" height="${ih}" fill="transparent" data-tip="${tip(p.tip || `${p.label}: ${fmt(p.v)}`)}"/>`;
    if (i % every === 0 || i === pts.length - 1) g += `<text x="${L + i * slot + slot / 2}" y="${h - 6}" class="an-ax" text-anchor="middle">${esc(p.label)}</text>`;
  });
  return `<svg class="an-svg" viewBox="0 0 ${W} ${h}" role="img" aria-label="column chart">${g}</svg>`;
}
// lines over time (same unit only): series [{name, color, pts:[[t, v]]}]; hover shows a crosshair
const lines = new Map();
let lineId = 0;
function lineChart(series, { h = 170, fmt = n } = {}) {
  const W = 640, L = 48, R = 12, T = 10, B = 22, iw = W - L - R, ih = h - T - B;
  const all = series.flatMap((s) => s.pts);
  if (all.length < 2) return '<p class="empty small">Not enough points yet. This fills in as the worker runs.</p>';
  const t0 = Math.min(...all.map((p) => p[0])), t1 = Math.max(...all.map((p) => p[0])), top = niceMax(Math.max(...all.map((p) => p[1])));
  const X = (t) => L + ((t - t0) / Math.max(1, t1 - t0)) * iw, Y = (v) => T + ih - (v / top) * ih;
  let g = '';
  for (const f of [0, 0.5, 1]) g += `<line x1="${L}" x2="${W - R}" y1="${Y(top * f)}" y2="${Y(top * f)}" class="an-grid"/><text x="${L - 6}" y="${Y(top * f) + 4}" class="an-ax" text-anchor="end">${short(top * f)}</text>`;
  for (const f of [0, 0.5, 1]) { const t = t0 + f * (t1 - t0); g += `<text x="${X(t)}" y="${h - 6}" class="an-ax" text-anchor="${f === 0 ? 'start' : f === 1 ? 'end' : 'middle'}">${esc(dayShort(dayKey(t)))}</text>`; }
  for (const s of series) {
    const p = [...s.pts].sort((a, b) => a[0] - b[0]);
    g += `<path class="an-line" d="${p.map((q, i) => `${i ? 'L' : 'M'}${X(q[0]).toFixed(1)},${Y(q[1]).toFixed(1)}`).join('')}" stroke="${s.color}"/>`;
    const last = p[p.length - 1];
    g += `<circle cx="${X(last[0])}" cy="${Y(last[1])}" r="4" fill="${s.color}" stroke="#fff" stroke-width="2"/>`;
  }
  const id = 'l' + (++lineId);
  lines.set(id, { series: series.map((s) => ({ ...s, pts: [...s.pts].sort((a, b) => a[0] - b[0]) })), X, Y, L, iw, t0, t1, fmt });
  g += `<g class="an-cross" hidden><line y1="${T}" y2="${T + ih}"/>${series.map((s) => `<circle r="5" fill="${s.color}" stroke="#fff" stroke-width="2"/>`).join('')}</g>
    <rect class="an-hit" x="${L}" y="${T}" width="${iw}" height="${ih}" fill="transparent"/>`;
  return `<svg class="an-svg" data-line="${id}" viewBox="0 0 ${W} ${h}" role="img" aria-label="line chart">${g}</svg>${series.length > 1 ? legend(series.map((s) => [s.name, s.color])) : ''}`;
}

// ---------------------------------------------------------------- the page
let styled = false;
function addStyle() {
  if (styled) return; styled = true;
  const st = document.createElement('style');
  st.textContent = THEME_CSS + `
.an-top { display:flex; flex-wrap:wrap; gap:10px; align-items:end; margin-bottom:14px; }
.an-top label { font-size:13px; color:var(--soft); display:flex; flex-direction:column; gap:4px; }
.an-top select { width:auto; padding:7px 10px; }
.an-range { display:flex; flex-wrap:wrap; gap:4px; background:var(--card); border:1px solid var(--line); border-radius:999px; padding:3px; }
.an-range button { font:inherit; font-size:13px; border:0; background:none; padding:6px 12px; border-radius:999px; cursor:pointer; color:var(--soft); }
.an-range button.on { background:var(--ink); color:var(--card); }
.an-sec { font-size:13px; letter-spacing:.08em; text-transform:uppercase; color:var(--soft); margin:26px 0 10px; display:flex; flex-wrap:wrap; align-items:center; gap:10px; }
.an-sec::after { content:''; flex:1; height:1px; background:var(--line); }
.an-kpis { display:grid; gap:12px; grid-template-columns:repeat(auto-fit,minmax(170px,1fr)); margin-bottom:16px; }
.an-kpi { background:var(--card); border:1px solid var(--line); border-radius:14px; padding:14px 16px; position:relative; overflow:hidden; text-decoration:none; color:inherit; transition:transform .25s cubic-bezier(.3,1.6,.5,1), box-shadow .25s; }
.an-kpi:hover { transform:translateY(-3px); box-shadow:0 8px 20px rgba(25,25,28,.08); }
.an-kpi b { display:block; font-size:30px; line-height:1.15; font-variant-numeric:tabular-nums; }
.an-kpi span { color:var(--soft); font-size:13px; display:block; }
.an-kpi .an-badge { display:inline-flex; margin-top:6px; color:var(--ink); }
.an-kpi::before { content:''; position:absolute; left:0; top:0; bottom:0; width:4px; background:var(--k, var(--line)); }
.an-say { list-style:none; padding:0; margin:0; display:grid; gap:8px; }
.an-say li { display:flex; gap:10px; align-items:flex-start; font-size:14px; }
.an-say li i { font-style:normal; flex:0 0 24px; height:24px; border-radius:50%; display:grid; place-items:center; font-size:13px; font-weight:700; color:#fff; }
.an-badge { display:inline-flex; align-items:center; gap:5px; font-size:12px; font-weight:600; padding:2px 9px 2px 3px; border-radius:99px; background:var(--bg); white-space:nowrap; }
.an-badge i { font-style:normal; width:17px; height:17px; border-radius:50%; display:grid; place-items:center; font-size:10px; color:#fff; }
.an-good i { background:#0aac23; } .an-warning i { background:#fbb315; color:#0b0b0b; } .an-critical i { background:#dc3c3d; }
.an-fig { overflow:hidden; }
.an-head { display:flex; flex-wrap:wrap; gap:8px; align-items:center; justify-content:space-between; }
.an-head h2 { margin:0; }
.an-sub { margin:4px 0 14px; }
.an-cols { display:grid; gap:16px; grid-template-columns:repeat(auto-fit,minmax(320px,1fr)); }
.an-cols > .card { margin-bottom:0; }
.an-tbl { margin-top:12px; } .an-tbl summary { font-size:13px; color:var(--soft); cursor:pointer; }
.an-legend { display:flex; flex-wrap:wrap; gap:6px 16px; margin-top:10px; font-size:13px; color:var(--soft); }
.an-legend span { display:inline-flex; align-items:center; gap:6px; }
.an-legend i { width:12px; height:12px; border-radius:3px; display:inline-grid; place-items:center; font-style:normal; font-size:9px; color:#fff; }
.an-hb { display:grid; gap:6px; }
.an-hb-row { display:grid; grid-template-columns:minmax(90px,30%) 1fr auto; gap:10px; align-items:center; font-size:14px; border-radius:6px; }
.an-hb-row[data-href] { cursor:pointer; } .an-hb-row[data-href]:hover { background:var(--bg); }
.an-hb-l { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.an-hb-t { height:14px; }
.an-hb-v { font-variant-numeric:tabular-nums; text-align:right; white-space:nowrap; } .an-hb-v em { font-style:normal; color:var(--soft); font-size:12px; }
.an-bar { display:block; height:100%; border-radius:0 4px 4px 0; transform-origin:left center; animation:an-grow-x .7s cubic-bezier(.25,1.35,.5,1) both; animation-delay:calc(var(--i) * 35ms); }
.an-seg { display:flex; gap:2px; height:22px; }
.an-seg-p { border-radius:2px; min-width:3px; transform-origin:left center; animation:an-grow-x .7s cubic-bezier(.25,1.35,.5,1) both; animation-delay:calc(var(--i) * 60ms); }
.an-seg-p:first-child { border-radius:4px 2px 2px 4px; } .an-seg-p:last-child { border-radius:2px 4px 4px 2px; }
.an-meter { position:relative; height:14px; background:var(--bg); border-radius:99px; margin:28px 0 8px; }
.an-meter-f { position:absolute; left:0; top:0; bottom:0; border-radius:99px; transform-origin:left center; animation:an-grow-x .9s cubic-bezier(.25,1.35,.5,1) both; }
.an-mark { position:absolute; top:-6px; bottom:-6px; width:2px; background:var(--ink); }
.an-mark b { position:absolute; bottom:100%; left:50%; transform:translateX(-50%); font-size:11px; font-weight:600; white-space:nowrap; color:var(--soft); margin-bottom:2px; }
.an-svg { width:100%; height:auto; display:block; overflow:visible; }
.an-grid { stroke:var(--an-grid); stroke-width:1; } .an-ax { fill:var(--soft); font-size:11px; }
.an-col { transform-box:fill-box; transform-origin:center bottom; animation:an-grow-y .7s cubic-bezier(.25,1.35,.5,1) both; animation-delay:calc(var(--i) * 18ms); }
.an-line { fill:none; stroke-width:2; stroke-linejoin:round; stroke-linecap:round; stroke-dasharray:3000; stroke-dashoffset:3000; animation:an-draw 1.4s ease-out forwards; }
.an-svg circle { stroke:var(--card); }
.an-cross line { stroke:var(--soft); stroke-width:1; stroke-dasharray:3 3; }
.an-hover [data-tip]:not(.an-hot) { opacity:.35; transition:opacity .15s; }
.an-heat { display:grid; gap:2px; font-size:12px; }
.an-heat .an-hl { color:var(--soft); white-space:nowrap; padding-right:8px; display:flex; align-items:center; }
.an-cell { aspect-ratio:1; min-height:14px; border-radius:3px; display:grid; place-items:center; font-size:10px; font-weight:700; color:#fff; transition:transform .15s; }
.an-cell:hover { transform:scale(1.35); position:relative; z-index:1; box-shadow:0 2px 8px rgba(0,0,0,.2); }
.an-cell.none { background:var(--card); outline:1px dashed var(--line); outline-offset:-1px; }
.an-heat .an-dl { color:var(--soft); font-size:10px; text-align:center; white-space:nowrap; overflow:visible; }
.an-map { display:grid; grid-template-columns:repeat(11,1fr); gap:3px; max-width:560px; }
.an-st { aspect-ratio:1; border-radius:6px; display:grid; place-items:center; font-size:11px; font-weight:700; cursor:pointer; transition:transform .2s cubic-bezier(.3,1.6,.5,1); }
.an-st:hover { transform:scale(1.18); z-index:1; box-shadow:0 4px 12px rgba(0,0,0,.18); }
.an-ramp { display:flex; align-items:center; gap:6px; font-size:12px; color:var(--soft); margin-top:10px; }
.an-ramp span { display:flex; gap:2px; } .an-ramp i { width:18px; height:10px; border-radius:2px; }
.an-runs { display:grid; gap:5px; }
.an-run { display:grid; grid-template-columns:minmax(110px,26%) 1fr 64px; gap:10px; align-items:center; font-size:13px; }
.an-run .an-seg { height:14px; }
.an-run-n { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.an-run-t { text-align:right; font-variant-numeric:tabular-nums; color:var(--soft); }
.an-bn { display:grid; gap:10px; }
.an-bn-row { display:grid; grid-template-columns:minmax(120px,22%) 1fr minmax(120px,auto); gap:12px; align-items:center; padding:10px 12px; border:1px solid var(--line); border-radius:10px; }
.an-bn-row.worst { border-color:var(--ink); box-shadow:inset 4px 0 0 var(--ink); }
.an-bn-row small { display:block; color:var(--soft); font-size:12px; }
.an-bn-mid { display:grid; gap:4px; font-size:12px; color:var(--soft); }
.an-bn-mid .an-meter { margin:0; height:8px; }
#an-tip { position:fixed; z-index:1000; pointer-events:none; background:var(--ink); color:var(--card); font-size:12.5px; line-height:1.45; padding:7px 10px; border-radius:8px; white-space:pre-line; max-width:280px; box-shadow:0 6px 18px rgba(0,0,0,.25); opacity:0; transform:translateY(4px); transition:opacity .12s, transform .12s; }
#an-tip.on { opacity:1; transform:none; }
@keyframes an-grow-x { from { transform:scaleX(0); } }
@keyframes an-grow-y { from { transform:scaleY(0); } }
@keyframes an-draw { to { stroke-dashoffset:0; } }
@media (prefers-reduced-motion: reduce) { .an-bar, .an-seg-p, .an-meter-f, .an-col, .an-line { animation:none; stroke-dashoffset:0; } }
@media (max-width:640px) { .an-bn-row { grid-template-columns:1fr; } .an-run { grid-template-columns:90px 1fr 52px; } }`;
  document.head.appendChild(st);
}

// one tooltip for the whole page; marks are focusable so the keyboard gets it too
function wireTips(root) {
  let t = document.getElementById('an-tip');
  if (!t) { t = document.createElement('div'); t.id = 'an-tip'; t.setAttribute('role', 'tooltip'); document.body.appendChild(t); }
  const place = (x, y) => { const w = t.offsetWidth, h = t.offsetHeight; t.style.left = Math.min(innerWidth - w - 8, x + 14) + 'px'; t.style.top = (y - h - 12 < 4 ? y + 18 : y - h - 12) + 'px'; };
  let hot = null;
  const clear = () => { t.classList.remove('on'); if (hot) { hot.classList.remove('an-hot'); hot.closest('.an-fig')?.classList.remove('an-hover'); hot = null; } };
  const show = (el, x, y) => {
    if (hot !== el) { clear(); hot = el; el.classList.add('an-hot'); if (el.matches('.an-bar,.an-col,.an-seg-p,.an-cell')) el.closest('.an-fig')?.classList.add('an-hover'); }
    t.textContent = el.getAttribute('data-tip'); t.classList.add('on'); place(x, y);
  };
  root.addEventListener('mousemove', (e) => {
    const svg = e.target.closest && e.target.closest('svg[data-line]');
    if (svg) { crosshair(svg, e, t, place); return; }
    const el = e.target.closest && e.target.closest('[data-tip]');
    if (el) show(el, e.clientX, e.clientY); else clear();
  });
  root.addEventListener('mouseleave', () => { clear(); for (const g of root.querySelectorAll('.an-cross')) g.hidden = true; });
  root.addEventListener('focusin', (e) => { const el = e.target.closest('[data-tip]'); if (el) { const r = el.getBoundingClientRect(); show(el, r.left + r.width / 2, r.top); } });
  root.addEventListener('focusout', clear);
  root.addEventListener('click', (e) => { const r = e.target.closest('[data-href]'); if (r) r.dispatchEvent(new CustomEvent('an-open', { bubbles: true, detail: r.dataset.href })); });
}
function crosshair(svg, e, t, place) {
  const d = lines.get(svg.dataset.line); if (!d) return;
  const box = svg.getBoundingClientRect(), x = ((e.clientX - box.left) / box.width) * 640;
  const tm = d.t0 + ((x - d.L) / d.iw) * (d.t1 - d.t0);
  const g = svg.querySelector('.an-cross'); g.hidden = false;
  const rows = [], dots = g.querySelectorAll('circle');
  let at = null;
  d.series.forEach((s, i) => {
    let best = s.pts[0];
    for (const p of s.pts) if (Math.abs(p[0] - tm) < Math.abs(best[0] - tm)) best = p;
    at = at ?? best[0];
    dots[i].setAttribute('cx', d.X(best[0])); dots[i].setAttribute('cy', d.Y(best[1]));
    rows.push(`${s.name}: ${d.fmt(best[1])}`);
  });
  const ln = g.querySelector('line'); ln.setAttribute('x1', d.X(at)); ln.setAttribute('x2', d.X(at));
  t.textContent = new Date(at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + '\n' + rows.join('\n');
  t.classList.add('on'); place(e.clientX, e.clientY);
}
function countUp(root) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (const el of root.querySelectorAll('[data-count]')) {
    const to = Number(el.dataset.count), suf = el.dataset.suf || '', t0 = performance.now();
    if (!(to > 0)) continue;
    const step = (now) => { const f = Math.min(1, (now - t0) / 900), e = 1 - Math.pow(1 - f, 3); el.textContent = n(Math.round(to * e)) + suf; if (f < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
}

// ---------------------------------------------------------------- mount
// opts: api, json(path) -> parsed Storage JSON, getPool() -> {items, rejected}, openDb({state, cat}), whyLabel(why)
export async function mountAnalysis(el, opts) {
  addStyle(); lines.clear();
  const pick = (p) => p.then((v) => v, (e) => ({ error: String((e && e.message) || e) }));
  const [lead, hist, pool, runs, ov, costs, pages] = await Promise.all([
    pick(opts.api('leadStats').then((r) => r.leads)), pick(opts.json('exports/pocketwatch/lead-history.json')), pick(opts.getPool()),
    pick(opts.api('listProcessed').then((r) => r.items)), pick(opts.api('overview')), pick(opts.json('exports/factory/costs.json')), pick(opts.api('listPages').then((r) => r.pages))]);
  const ok = (x) => x && !x.error;
  const st = { cat: '', days: 14 };
  const cats = ok(lead) ? [...new Set(lead.trades.map((t) => base(t.trade)))] : [];

  const paint = () => {
    lines.clear();
    const parts = [];
    const trades = ok(lead) ? lead.trades.filter((t) => !st.cat || base(t.trade) === st.cat) : [];
    const sum = (k) => trades.reduce((a, t) => a + Number(t[k] || 0), 0);
    const items = ok(pool) ? pool.items.filter((i) => !st.cat || base(i.category) === st.cat) : [];
    const stoppedList = ok(pool) && pool.rejected ? pool.rejected.filter((i) => !st.cat || base(i.category) === st.cat) : [];
    const contact = (i) => (i.email ? 'email' : /^https?:\/\//i.test(String(i.contactForm || '')) ? (i.hasForm === 0 ? 'page' : 'form') : 'none');
    const usable = items.filter((i) => i.canMake && !i.hardName), pitchNow = usable.filter((i) => contact(i) === 'email');

    // ---- where things stand: the worker's stages, worst first
    const caps = ok(lead) ? lead.caps || {} : {}, free = ok(lead) ? lead.freeMB : null, today = ok(lead) ? lead.today || {} : {};
    const stageRows = STEPS.map(([k, label, wk]) => {
      const waiting = sum(wk), cap = caps[k] || {}, done = Number(today[k] || 0), need = cap.minFreeMB || 0;
      const disk = free != null && free < need, limit = cap.day && done >= cap.day;
      const status = waiting === 0 ? ['good', 'Caught up'] : disk ? ['critical', 'Disk too full'] : limit ? ['warning', "Today's limit hit"] : ['good', 'Moving'];
      return { k, label, waiting, done, cap, need, disk, limit, status, days: cap.day ? waiting / cap.day : 0, last: ((ok(lead) && lead.stages) || {})[k] };
    });
    const worst = [...stageRows].filter((r) => r.waiting).sort((a, b) => (b.disk - a.disk) || (b.days - a.days))[0];

    // ---- run history from the log
    const now = Date.now(), since = now - st.days * 864e5;
    const hr = ok(hist) ? hist.runs.filter((r) => r[0] >= since) : [];
    const dayKeys = []; for (let i = st.days - 1; i >= 0; i--) dayKeys.push(dayKey(now - i * 864e5));
    const blockedRuns = hr.filter((r) => r[2] === 'disk').length, errRuns = hr.filter((r) => r[2] === 'error').length;

    // ---- ad runs
    const adRuns = ok(runs) ? runs.filter((x) => x.progress && typeof x.progress.queued === 'number') : [];
    const segsOf = (pr) => { let prev = pr.queued; return AD_SEGS.map(([k]) => { const v = typeof pr[k] === 'number' ? pr[k] : null; if (v == null) return null; const s = Math.max(0, (v - prev) / 1000); prev = v; return s; }); };
    const live = adRuns.filter((x) => typeof x.progress.live === 'number'), failed = adRuns.filter((x) => x.progress.failed);
    const totals = live.map((x) => (x.progress.live - x.progress.queued) / 1000), making = live.filter((x) => x.progress.started).map((x) => (x.progress.live - x.progress.started) / 1000);
    const success = live.length + failed.length ? live.length / (live.length + failed.length) : null;
    const spend = ok(ov) && ov.worker && ov.worker.spend ? ov.worker.spend : null;

    // ================= the page
    parts.push(`<h1>Analysis</h1>
      <div class="an-top">
        <label>Trade<select id="an-cat"><option value="">Every trade</option>${cats.map((c) => `<option value="${esc(c)}"${c === st.cat ? ' selected' : ''}>${esc(trade(c))}</option>`).join('')}</select></label>
        <div><span class="small soft" style="display:block;margin-bottom:4px">History</span><div class="an-range">${[7, 14, 21].map((d) => `<button data-days="${d}" class="${d === st.days ? 'on' : ''}">${d} days</button>`).join('')}</div></div>
        <button class="btn ghost" id="an-reload">Refresh</button>
        <span class="small soft">${ok(lead) ? `Worker numbers from ${new Date(lead.at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}` : ''}${ok(pool) ? ` · Database built ${new Date(pool.at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}` : ''}</span>
      </div>`);

    // headline numbers
    const kpi = (v, label, color, extra = '', href = '', suf = '') => `<${href ? `a href="${href}"` : 'div'} class="an-kpi" style="--k:${color}"><b data-count="${typeof v === 'number' ? v : ''}" data-suf="${suf}">${typeof v === 'number' ? n(v) + suf : esc(v)}</b><span>${label}</span>${extra}</${href ? 'a' : 'div'}>`;
    const diskK = free == null ? null : free < 250 ? 'critical' : free < 1500 ? 'warning' : 'good';
    parts.push(`<div class="an-kpis">
      ${ok(pool) ? kpi(pitchNow.length, `${st.cat ? esc(trade(st.cat)) : 'every trade'}: logo, sayable name and email<br>(Database file, ${new Date(pool.at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })})`, C.blue, '', '#find') : ''}
      ${ok(lead) ? kpi(lead.readyStock || 0, `passed the last ad check, every trade (room for ${n(lead.stockMax)})`, C.aqua, '', '#leads') : ''}
      ${free == null ? '' : kpi(free, 'MB free on the factory PC', S[diskK][0], badge(diskK, diskK === 'good' ? 'Room to work' : diskK === 'warning' ? 'Some steps stopped' : 'Most steps stopped'), '', '')}
      ${kpi(totals.length ? dur(median(totals)) : '–', `typical time from queued to a live page${totals.length ? ` (${totals.length} ads)` : ''}`, C.orange)}
      ${success == null ? '' : kpi(Math.round(success * 100), 'of ad runs finished', success >= 0.9 ? S.good[0] : success >= 0.7 ? S.warning[0] : S.critical[0], badge(success >= 0.9 ? 'good' : success >= 0.7 ? 'warning' : 'critical', `${failed.length} failed`), '#completed', '%')}
      ${spend ? kpi('$' + Number(spend.usd).toFixed(2), `of the $${spend.cap} Gemini budget`, Number(spend.usd) / spend.cap > 0.85 ? S.critical[0] : C.violet, badge(Number(spend.usd) / spend.cap > 0.85 ? 'critical' : 'good', pct(Number(spend.usd), spend.cap) + ' used'), '#costs') : ''}
    </div>`);

    // what needs attention, in words
    const say = [];
    const blockedSteps = stageRows.filter((r) => r.disk && r.waiting);
    if (blockedSteps.length) say.push(['critical', `The factory PC has ${n(free)} MB free, so ${blockedSteps.map((r) => r.label.toLowerCase()).join(', ')} ${blockedSteps.length === 1 ? 'is' : 'are'} stopped (${blockedSteps.map((r) => `${r.label.toLowerCase()} needs ${n(r.need)} MB`).join(', ')}). ${n(blockedSteps.reduce((a, r) => a + r.waiting, 0))} businesses are waiting behind them.`]);
    if (worst && !worst.disk) say.push(['warning', `The slowest step is ${worst.label.toLowerCase()}: ${n(worst.waiting)} waiting at up to ${n(worst.cap.day)} a day, about ${worst.days < 1 ? 'less than a day' : Math.ceil(worst.days) + ' days'} to clear.`]);
    if (blockedRuns) say.push(['warning', `${n(blockedRuns)} worker runs in the last ${st.days} days stopped to wait for disk space.`]);
    if (errRuns) say.push(['warning', `${n(errRuns)} worker runs in the last ${st.days} days stopped early on an error (often the free model pool not answering).`]);
    if (failed.length) say.push([success >= 0.9 ? 'good' : 'warning', `${failed.length} of the last ${live.length + failed.length} finished ad runs failed. Most common reason: ${esc(topReason(failed))}.`]);
    if (pitchNow.length) say.push(['good', `${n(pitchNow.length)} businesses can be pitched by email today, and ${n(usable.length - pitchNow.length)} more only have a contact form or page.`]);
    if (spend && Number(spend.usd) / spend.cap > 0.7) say.push(['warning', `The Gemini budget is ${pct(Number(spend.usd), spend.cap)} used ($${Number(spend.usd).toFixed(2)} of $${spend.cap}).`]);
    if (say.length) parts.push(`<div class="card"><h2>What needs attention</h2><ul class="an-say">${say.map(([k, s]) => `<li><i style="background:${S[k][0]}${k === 'warning' ? ';color:#0b0b0b' : ''}" aria-label="${k}">${S[k][1]}</i><span>${s}</span></li>`).join('')}</ul></div>`);

    // ================= 1. scraping bottlenecks
    if (ok(lead)) {
      parts.push(`<h3 class="an-sec">Lead worker: where it is stuck</h3>`);
      const sorted = [...stageRows].sort((a, b) => (b.disk && b.waiting ? 1 : 0) - (a.disk && a.waiting ? 1 : 0) || b.days - a.days);
      const maxDays = Math.max(1, ...sorted.map((r) => r.days));
      parts.push(fig('Every step, slowest first', 'Waiting = businesses this step still has to do. The bar is how many days that takes at the daily limit. Hover a bar for the last run.',
        `<div class="an-bn">${sorted.map((r, i) => `<div class="an-bn-row${r === worst ? ' worst' : ''}">
          <div><b>${esc(r.label)}</b><small>${n(r.waiting)} waiting${r === worst ? ' · the bottleneck' : ''}</small></div>
          <div class="an-bn-mid"><span>${r.days ? `about ${r.days < 1 ? '<1' : Math.ceil(r.days)} day${Math.ceil(r.days) === 1 ? '' : 's'} to clear at ${n(r.cap.day)}/day` : 'nothing waiting'}</span>
            <span class="an-hb-t"><span class="an-bar" tabindex="0" style="--i:${i};width:${Math.max(r.days ? 1 : 0, (r.days / maxDays) * 100)}%;background:${r.disk && r.waiting ? S.critical[0] : C.blue}" data-tip="${tip(`${r.label}\n${n(r.waiting)} waiting, ${n(r.done)} of ${n(r.cap.day)} done today\nNeeds ${n(r.need)} MB free\nLast run: ${r.last ? r.last.text : 'not run yet'}`)}"></span></span>
            <span>Today ${n(r.done)} / ${n(r.cap.day)}</span><span class="an-meter" style="margin:0"><span class="an-meter-f" style="width:${Math.min(100, (r.done / (r.cap.day || 1)) * 100)}%;background:${C.aqua}"></span></span></div>
          <div>${badge(...r.status)}</div></div>`).join('')}</div>`,
        tableOf(['Step', 'Waiting', 'Done today', 'Daily limit', 'Days to clear', 'Disk needed (MB)', 'State'], sorted.map((r) => [esc(r.label), n(r.waiting), n(r.done), n(r.cap.day), r.days ? r.days.toFixed(1) : '0', n(r.need), esc(r.status[1])]))));

      // disk gauge
      const needs = Object.entries(caps).filter(([, c]) => c.minFreeMB).map(([k, c]) => ({ k, v: c.minFreeMB }));
      const byNeed = {}; for (const x of needs) (byNeed[x.v] = byNeed[x.v] || []).push((RUN_STAGES.find((s) => s[0] === x.k) || [0, x.k])[1]);
      parts.push(`<div class="an-cols">${fig('Disk space on the factory PC', `Each line is the free space a step needs before it will run. Everything to the right of the ${diskK === 'good' ? 'blue' : 'coloured'} bar is stopped.`,
        meter(free, 2000, { color: S[diskK][0], marks: Object.entries(byNeed).map(([v, names]) => ({ v: +v, label: n(v) + ' MB', tip: `${names.join(', ')} need ${n(v)} MB free` })) }) +
        `<p class="small" style="margin:10px 0 0">${badge(diskK, `${n(free)} MB free`)} ${Object.entries(byNeed).filter(([v]) => free < +v).map(([, names]) => names.join(', ')).join(', ') ? 'Stopped: ' + esc(Object.entries(byNeed).filter(([v]) => free < +v).flatMap(([, names]) => names).join(', ')) : 'Every step has room.'}</p>`,
        tableOf(['Needs (MB)', 'Steps', 'Runs now?'], Object.entries(byNeed).map(([v, names]) => [n(v), esc(names.join(', ')), free >= +v ? 'yes' : 'no'])))}
        ${fig('Plumbers fully checked, waiting for an ad', 'Plumbers that passed every check and are queued for an ad, counted after every run.', lineChart([{ name: 'In stock', color: C.aqua, pts: hr.filter((r) => r[1] === 'stock').map((r) => [r[0], r[3]]) }]),
          tableOf(['When', 'In stock'], hr.filter((r) => r[1] === 'stock').slice(-30).reverse().map((r) => [new Date(r[0]).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric' }), n(r[3])])))}</div>`);

      // heatmap: stage x day
      if (ok(hist)) {
        const cell = {}; for (const r of hr) { const key = r[1] + '|' + dayKey(r[0]); const c = cell[key] = cell[key] || { done: 0, n: 0, idle: 0, disk: 0, limit: 0, error: 0, runs: 0 }; c.runs++; if (r[2] === 'done') { c.done++; c.n += r[3]; } else if (r[2] in c) c[r[2]]++; }
        const rowsHtml = RUN_STAGES.map(([k, label]) => {
          const max = Math.max(1, ...dayKeys.map((d) => (cell[k + '|' + d] || {}).n || 0));
          return `<span class="an-hl">${esc(label)}</span>` + dayKeys.map((d) => {
            const c = cell[k + '|' + d];
            if (!c) return `<span class="an-cell none" data-tip="${tip(`${label}, ${dayShort(d)}\nno runs`)}"></span>`;
            const lines2 = [`${label}, ${dayShort(d)}`, `${c.runs} run${c.runs === 1 ? '' : 's'}`, c.done ? `${n(c.n)} done in ${c.done}` : '', c.idle ? `${c.idle} with nothing waiting` : '', c.disk ? `${c.disk} stopped for disk space` : '', c.limit ? `${c.limit} at the daily limit` : '', c.error ? `${c.error} stopped on an error` : ''].filter(Boolean).join('\n');
            const [bg, icon] = c.error && !c.done ? [S.critical[0], '✕'] : c.disk && !c.done ? [S.warning[0], '⚠'] : c.done ? [seq(0.15 + 0.85 * (c.n / max)), c.disk ? '⚠' : c.error ? '!' : ''] : c.limit ? [C.violet, '='] : [IDLE, ''];
            const ink = c.done && !(c.error && !c.done) ? `var(--an-i${step(0.15 + 0.85 * (c.n / max))})` : '';
            return `<span class="an-cell" tabindex="0" style="background:${bg}${bg === S.warning[0] ? ';color:#0b0b0b' : ink ? ';color:' + ink : ''}" data-tip="${tip(lines2)}">${icon}</span>`;
          }).join('');
        }).join('');
        const every = Math.ceil(dayKeys.length / 7);
        parts.push(fig('What every run did, day by day', 'Blue = work got done (stronger = more). Grey = nothing was waiting. ⚠ = stopped for disk space. ✕ = stopped on an error. Hover any square.',
          `<div class="scroll"><div class="an-heat" style="grid-template-columns:auto repeat(${dayKeys.length},minmax(14px,1fr));min-width:${120 + dayKeys.length * 18}px">${rowsHtml}<span></span>${dayKeys.map((d, i) => `<span class="an-dl">${i % every === 0 || i === dayKeys.length - 1 ? esc(dayShort(d)) : ''}</span>`).join('')}</div></div>
          ${legend([['Work done (faint = a little, strong = a lot)', SEQ[5]], ['Nothing waiting', IDLE], ['Daily limit reached', C.violet, '='], ['Waiting for disk space', S.warning[0], '⚠'], ['Stopped on an error', S.critical[0], '✕']])}`,
          tableOf(['Step', ...dayKeys.map(dayShort)], RUN_STAGES.map(([k, label]) => [esc(label), ...dayKeys.map((d) => { const c = cell[k + '|' + d]; return c ? `${n(c.n)}${c.disk ? ' ⚠' : ''}${c.error ? ' ✕' : ''}` : ''; })]))));

        // throughput small multiples
        const sm = RUN_STAGES.filter(([k]) => k !== 'archive').map(([k, label]) => {
          const pts = dayKeys.map((d) => ({ label: dayShort(d), v: (cell[k + '|' + d] || {}).n || 0 }));
          const tot = pts.reduce((a, p) => a + p.v, 0);
          return `<div class="card an-fig" style="margin:0"><div class="an-head"><h2 style="font-size:14px">${esc(label)}</h2><span class="small soft">${n(tot)} in ${st.days} days · ${n(Math.round(tot / st.days))}/day</span></div>${columns(pts, { h: 110 })}</div>`;
        }).join('');
        parts.push(`<div class="card"><h2>Businesses done per day, by step</h2><p class="small soft an-sub">Each chart has its own scale. A gap is a day the step was stopped or had nothing to do.</p><div class="an-cols" style="grid-template-columns:repeat(auto-fit,minmax(280px,1fr))">${sm}</div></div>`);

        // growth from the daily snapshots
        const snaps = (hist.days || []).filter((d) => d.totals);
        parts.push(fig('Database growth', snaps.length < 2 ? 'One snapshot a day, starting today. The line appears from tomorrow.' : 'One snapshot a day (all trades).',
          lineChart([{ name: 'Summarised, good logo and name', color: C.blue, pts: snaps.map((d) => [d.at, d.totals.summarisedGood]) }, { name: 'Good name and an email', color: C.orange, pts: snaps.map((d) => [d.at, d.totals.best]) }]),
          tableOf(['Day', 'Found', 'Summarised (good)', 'Good name + email', 'In stock', 'Disk free (MB)'], snaps.slice().reverse().map((d) => [esc(d.day), n(d.totals.total), n(d.totals.summarisedGood), n(d.totals.best), n(d.stock), n(d.freeMB)]))));
      } else parts.push(`<p class="warn">Run history is not published yet: ${esc(hist.error || '')}. It appears after the lead worker's next run.</p>`);
    }

    // ================= 2. prospects
    if (ok(lead) || ok(pool)) parts.push(`<h3 class="an-sec">Prospects: what we can sell to</h3>`);
    if (ok(lead)) {
      const steps = [['Businesses found', sum('total')], ['Website read', sum('total') - sum('notRead')], ['Website loaded, with text', sum('total') - sum('notRead') - sum('unreachable') - sum('noText')],
        ['Logo works', sum('ready')], ['Name fine to say', sum('goodName')], ['And an email address', sum('best')]];
      const why = ['', `${n(sum('notRead'))} not read yet`, `${n(sum('unreachable'))} did not load, ${n(sum('noText'))} had almost no text`, 'no usable logo, or not checked yet', `${n(sum('riskyName'))} risky, ${n(sum('waitingName'))} not checked`, 'no email (form or nothing)'];
      parts.push(fig('From found to pitchable', 'Each bar is a share of the businesses found. Hover for what was lost at each step.',
        hbars(steps.map(([label, v], i) => ({ label, v, color: seq(0.95 - i * 0.12), note: i ? pct(v, steps[0][1]) : '', tip: `${label}: ${n(v)} (${pct(v, steps[0][1])} of found)${i ? `\nLost here: ${n(steps[i - 1][1] - v)}, ${why[i]}` : ''}` })), { max: steps[0][1] }),
        tableOf(['Step', 'Businesses', 'Of found', 'Lost at this step'], steps.map(([label, v], i) => [esc(label), n(v), pct(v, steps[0][1]), i ? n(steps[i - 1][1] - v) : '']))));
      // by trade
      const tr = trades.map((t) => ({ t, total: +t.total || 0, sum: +t.summarisedGood || 0, best: +t.best || 0 })).sort((a, b) => b.total - a.total);
      parts.push(fig('By trade', 'Each bar is every business found in that trade, split by how far it has got. Click a trade to filter this page.',
        `<div class="an-runs">${tr.map((x) => { const rest = Math.max(0, x.total - x.sum); return `<div class="an-run" style="cursor:pointer" data-cat="${esc(base(x.t.trade))}"><span class="an-run-n">${esc(trade(x.t.trade))}</span><div class="an-seg">${[[x.best, C.blue, 'Good name and an email'], [Math.max(0, x.sum - x.best), C.orange, 'Summarised, no email or name not checked'], [rest, IDLE, 'Not there yet']].filter(([v]) => v > 0).map(([v, c, l], i) => `<span class="an-seg-p" tabindex="0" style="--i:${i};flex:${v} 0 0;background:${c}" data-tip="${tip(`${trade(x.t.trade)}: ${l}\n${n(v)} of ${n(x.total)} (${pct(v, x.total)})`)}"></span>`).join('')}</div><span class="an-run-t">${n(x.total)}</span></div>`; }).join('')}</div>
        ${legend([['Good name and an email', C.blue], ['Summarised, no email or name not checked', C.orange], ['Not there yet', IDLE]])}`,
        tableOf(['Trade', 'Found', 'Summarised (good)', 'Good name + email', 'Website not read'], tr.map((x) => [esc(trade(x.t.trade)), n(x.total), n(x.sum), n(x.best), n(x.t.notRead)]))));
    }
    if (ok(pool)) {
      const mix = { email: 0, form: 0, page: 0, none: 0 }; for (const i of usable) mix[contact(i)]++;
      const whyCount = {}; for (const i of [...stoppedList, ...items.filter((x) => !x.canMake)]) { const w = opts.whyLabel(i.why || 'no logo'); whyCount[w] = (whyCount[w] || 0) + 1; }
      for (const i of items.filter((x) => x.canMake && x.hardName)) whyCount['name flagged'] = (whyCount['name flagged'] || 0) + 1;
      const whyRows = Object.entries(whyCount).sort((a, b) => b[1] - a[1]).slice(0, 10);
      parts.push(`<div class="an-cols">${fig('How we can reach them', `The ${n(usable.length)} businesses in the Database with a working logo and a sayable name.`,
        segbar([{ label: 'Email', v: mix.email, color: C.blue }, { label: 'Contact form', v: mix.form, color: C.orange }, { label: 'Contact page only', v: mix.page, color: C.aqua }, { label: 'No way in', v: mix.none, color: NEUTRAL }]),
        tableOf(['Contact', 'Businesses'], [['Email', n(mix.email)], ['Contact form', n(mix.form)], ['Contact page only', n(mix.page)], ['No way in', n(mix.none)]]))}
      ${fig('Why businesses drop out', 'Businesses we found but cannot make an ad for, by the first reason.', hbars(whyRows.map(([label, v]) => ({ label, v, color: C.violet }))),
        tableOf(['Reason', 'Businesses'], whyRows.map(([l, v]) => [esc(l), n(v)])))}</div>`);
      // state map
      const byState = {}, allByState = {}; let other = 0;
      for (const i of usable) { const s = stateCode(i.state); if (!TILES[s]) continue; allByState[s] = (allByState[s] || 0) + 1; if (contact(i) === 'email') byState[s] = (byState[s] || 0) + 1; }
      for (const i of pitchNow) if (!TILES[stateCode(i.state)]) other++;
      const mx = Math.max(1, ...Object.values(byState));
      const ranked = Object.entries(byState).sort((a, b) => b[1] - a[1]);
      parts.push(fig('Ready to pitch by email, by state', `A stronger blue = more businesses ready to pitch. Click a state to open it in the Database.${other ? ` ${n(other)} more are outside the US.` : ''}`,
        `<div class="an-map">${Object.entries(TILES).map(([s, [r, c]]) => { const v = byState[s] || 0, f = v / mx; return `<span class="an-st" tabindex="0" data-href="state:${s}" style="grid-row:${r + 1};grid-column:${c + 1};background:${v ? seq(0.1 + 0.9 * Math.sqrt(f)) : 'var(--an-empty)'};color:${v ? `var(--an-t${step(0.1 + 0.9 * Math.sqrt(f))})` : 'var(--ink)'}" data-tip="${tip(`${STATE_NAMES[s] || s}: ${n(v)} ready to pitch by email\n${n(allByState[s] || 0)} with a working logo and name`)}">${s}</span>`; }).join('')}</div>
        <div class="an-ramp">0<span>${SEQ.map((c) => `<i style="background:${c}"></i>`).join('')}</span>${n(mx)}</div>
        ${ranked.length ? `<p class="small soft" style="margin:10px 0 0">Top states: ${ranked.slice(0, 5).map(([s, v]) => `<b>${STATE_NAMES[s]}</b> ${n(v)}`).join(' · ')}</p>` : ''}`,
        tableOf(['State', 'Ready to pitch by email', 'Working logo and name'], ranked.map(([s, v]) => [STATE_NAMES[s], n(v), n(allByState[s])]))));
    } else if (pool && pool.error) parts.push(`<p class="warn">The Database file could not be read: ${esc(pool.error)}</p>`);

    // ================= 3. ad making
    if (adRuns.length) {
      parts.push(`<h3 class="an-sec">Ad making: how long it takes</h3>`);
      const shown = [...adRuns].sort((a, b) => b.progress.queued - a.progress.queued).slice(0, 25);
      const maxT = Math.max(1, ...shown.map((x) => { const p = x.progress, end = typeof p.live === 'number' ? p.live : Math.max(...AD_SEGS.map(([k]) => (typeof p[k] === 'number' ? p[k] : 0)), p.queued); return (end - p.queued) / 1000; }));
      parts.push(fig('The latest ad runs, step by step', 'Each row is one business, newest first. Bar length = time from queued to its last step. Hover a piece for its step.',
        `<div class="an-runs">${shown.map((x) => {
          const sg = segsOf(x.progress), tot = sg.reduce((a, s) => a + (s || 0), 0);
          const state = x.progress.live ? '' : x.progress.failed ? ` <span title="failed" style="color:${S.critical[0]}">✕</span>` : ' <span class="soft" title="in progress">…</span>';
          return `<div class="an-run"><span class="an-run-n" title="${esc(x.business)}">${esc(x.business)}${state}</span><div style="width:${Math.max(2, (tot / maxT) * 100)}%">
            <div class="an-seg">${sg.map((s, i) => (s ? `<span class="an-seg-p" tabindex="0" style="--i:${i};flex:${s} 0 0;background:${AD_SEGS[i][2]}" data-tip="${tip(`${x.business}\n${AD_SEGS[i][1]}: ${dur(s)}`)}"></span>` : '')).join('')}${x.progress.failed ? `<span class="an-seg-p" tabindex="0" style="flex:0 0 14px;background:${S.critical[0]};color:#fff;font-size:10px;display:grid;place-items:center" data-tip="${tip(`Failed: ${x.progress.failed}`)}">✕</span>` : ''}</div></div>
            <span class="an-run-t">${dur(tot)}</span></div>`;
        }).join('')}</div>${legend([...AD_SEGS.map(([, l, c]) => [l, c]), ['Failed', S.critical[0], '✕']])}`,
        tableOf(['Business', ...AD_SEGS.map((s) => s[1]), 'Total', 'Result'], shown.map((x) => { const sg = segsOf(x.progress); return [esc(x.business), ...sg.map((s) => (s == null ? '' : dur(s))), dur(sg.reduce((a, s) => a + (s || 0), 0)), x.progress.live ? 'live' : x.progress.failed ? 'failed: ' + esc(x.progress.failed) : 'in progress']; }))));
      const per = AD_SEGS.map((_, i) => adRuns.map((x) => segsOf(x.progress)[i]).filter((s) => s != null));
      const reasons = {}; for (const x of failed) { const r = String(x.progress.failed).slice(0, 70); reasons[r] = (reasons[r] || 0) + 1; }
      parts.push(`<div class="an-cols">${fig('Typical time per step', `Median over the latest ${adRuns.length} runs. Making an ad (after it leaves the queue) typically takes ${dur(median(making))}.`,
        hbars(AD_SEGS.map(([, l, c], i) => ({ label: l, v: median(per[i]) || 0, color: c, tip: `${l}\nmedian ${dur(median(per[i]))}, slowest ${dur(per[i].length ? Math.max(...per[i]) : null)}\nover ${per[i].length} runs` })), { fmt: dur }),
        tableOf(['Step', 'Runs', 'Median', 'Slowest'], AD_SEGS.map(([, l], i) => [esc(l), per[i].length, dur(median(per[i])), dur(per[i].length ? Math.max(...per[i]) : null)])))}
        ${fig('Why ad runs failed', failed.length ? `${failed.length} of the latest ${adRuns.length} runs.` : 'No failures in the latest runs.', failed.length ? hbars(Object.entries(reasons).sort((a, b) => b[1] - a[1]).map(([l, v]) => ({ label: l, v, color: S.critical[0] }))) : `<p>${badge('good', 'Every finished run went live')}</p>`,
          failed.length ? tableOf(['Reason', 'Runs'], Object.entries(reasons).map(([l, v]) => [esc(l), v])) : '')}</div>`);
    }

    // ================= 4. money and sales
    if (ok(ov) || ok(costs)) parts.push(`<h3 class="an-sec">Sales and spend</h3>`);
    const cols = [];
    if (ok(ov)) {
      const sales = SALES.map(([k, l]) => ({ label: l, v: Number(ov.counts[k] || 0) }));
      cols.push(fig('Sales pipeline', `Businesses at each stage now. ${n(ov.counts.lost || 0)} lost. Sales so far: <b>$${(Number(ov.revenue || 0) / 100).toFixed(2)}</b> from ${n(ov.orders)} order${ov.orders === 1 ? '' : 's'}.`,
        hbars(sales.map((s, i) => ({ ...s, color: seq(0.9 - i * 0.12), href: s.label === 'Commercial ready' ? '#outreach' : '#ready' }))), tableOf(['Stage', 'Businesses'], sales.map((s) => [esc(s.label), n(s.v)]))));
    }
    if (ok(pages) && pages.length) {
      const viewed = pages.filter((p) => p.views > 0), sold = pages.filter((p) => p.sold > 0), tv = pages.reduce((a, p) => a + (p.views || 0), 0);
      const top = [...pages].sort((a, b) => b.views - a.views).slice(0, 8).filter((p) => p.views);
      cols.push(fig('Client pages', `${n(pages.length)} pages · ${n(viewed.length)} opened at least once (${pct(viewed.length, pages.length)}) · ${n(tv)} visits · ${n(sold.length)} sold.`,
        segbar([{ label: 'Bought', v: sold.length, color: C.green }, { label: 'Opened, not bought', v: viewed.length - sold.filter((p) => p.views > 0).length, color: C.blue }, { label: 'Never opened', v: pages.length - viewed.length - sold.filter((p) => !p.views).length, color: NEUTRAL }])
        + (top.length ? `<h3 style="font-size:14px;margin:16px 0 8px">Most visited</h3>${hbars(top.map((p) => ({ label: p.business || p.slug, v: p.views, color: p.sold ? C.green : C.blue })))}` : ''),
        tableOf(['Page', 'Visits', 'Sold'], [...pages].sort((a, b) => b.views - a.views).map((p) => [esc(p.business || p.slug), n(p.views), p.sold ? 'yes' : '']))));
    }
    if (ok(costs)) {
      const days = (costs.days || []).slice(-30), done = (costs.ads || []).filter((a) => a.voice > 0 && a.script > 0), avg = done.length ? done.reduce((s, a) => s + a.total, 0) / done.length : null;
      cols.push(fig('Paid AI spend per day', `${usd(costs.total)} in ${n(costs.calls)} calls${avg == null ? '' : ` · about ${usd(avg)} per finished ad`}.`,
        columns(days.map(([d, v]) => ({ label: dayShort(d), v, tip: `${dayShort(d)}: ${usd(v)}` })), { color: C.violet, fmt: usd })
        + (spend ? `<p class="small" style="margin:14px 0 0">Gemini budget</p>${meter(Number(spend.usd), spend.cap, { color: Number(spend.usd) / spend.cap > 0.85 ? S.critical[0] : C.violet, marks: [{ v: spend.cap, label: '$' + spend.cap + ' cap' }], fmt: (v) => '$' + v })}` : '')
        + `<h3 style="font-size:14px;margin:16px 0 8px">By step</h3>${hbars(Object.entries(costs.steps || {}).sort((a, b) => b[1].usd - a[1].usd).map(([k, s]) => ({ label: k, v: s.usd, color: C.violet, tip: `${k}: ${usd(s.usd)} in ${n(s.calls)} calls` })), { fmt: usd })}`,
        tableOf(['Day', 'Spend'], days.slice().reverse().map(([d, v]) => [esc(d), usd(v)]))));
    }
    if (cols.length) parts.push(`<div class="an-cols">${cols.join('')}</div>`);

    const errs = [['Lead worker numbers', lead], ['Ad runs', runs], ['Overview', ov]].filter(([, x]) => x && x.error);
    if (errs.length) parts.push(`<p class="small soft">Not loaded: ${errs.map(([l, x]) => `${l} (${esc(x.error)})`).join('; ')}</p>`);

    el.innerHTML = parts.join('');
    el.querySelector('#an-cat').onchange = (e) => { st.cat = e.target.value; paint(); };
    for (const b of el.querySelectorAll('[data-days]')) b.onclick = () => { st.days = +b.dataset.days; paint(); };
    el.querySelector('#an-reload').onclick = () => opts.reload();
    for (const r of el.querySelectorAll('[data-cat]')) r.onclick = () => { st.cat = st.cat === r.dataset.cat ? '' : r.dataset.cat; paint(); };
    countUp(el);
  };
  function topReason(list) { const c = {}; for (const x of list) { const r = String(x.progress.failed).slice(0, 60); c[r] = (c[r] || 0) + 1; } return Object.entries(c).sort((a, b) => b[1] - a[1])[0][0]; }

  wireTips(el);
  el.addEventListener('an-open', (e) => { const h = e.detail; if (h.startsWith('state:')) opts.openDb({ state: STATE_NAMES[h.slice(6)] || h.slice(6), cat: st.cat }); else location.hash = h; });
  paint();
}
