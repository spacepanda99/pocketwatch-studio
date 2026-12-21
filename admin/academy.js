import { lightHall } from './hall-light.js?v=1';

// Face centres on academy.webp, in native pixels. The same anchors drive taps,
// the roster portraits and the lights above active workers.
const W = 1024, H = 1536;
const rooms = [
  ['Archives', 250, 325, { pool:[123,552], archive:[278,571], contact:[413,508] }],
  ['Council', 770, 325, { manager:[630,550], opus:[766,536], foreman:[926,546] }],
  ['Observatory', 250, 726, { website:[115,928], laptop:[190,866], logo:[304,874], summary:[367,933] }],
  ['Alchemy', 770, 726, { ready:[650,895], disk:[750,850], stock:[883,864], pipeline:[927,944] }],
  ['Scriptorium', 250, 1092, { copy:[114,1320], fact:[168,1269], name:[291,1333], voice:[356,1266] }],
  ['Forge', 770, 1092, { editor:[610,1293], sound:[663,1231], ship:[750,1370], graphics:[840,1301], account:[929,1215] }]
];
const people = Object.fromEntries(rooms.flatMap(([room,,, members]) =>
  Object.entries(members).map(([id,[x,y]]) => [id, { id, x, y, room }])));
const portrait = ({x,y}) => `<i class="ac-face" style="background-position:${(x-54)/(W-108)*100}% ${(y-54)/(H-108)*100}%"></i>`;
const label = title => title.toLowerCase().replace(/\b\w/g, c => c.toUpperCase()).replace(' - ', ' · ');
const paths = {
  queue:'M5 3h14M5 21h14M7 3v4l5 5-5 5v4M17 3v4l-5 5 5 5v4M9 7h6M9 18h6',
  stock:'M2 9h20v11H2zM2 9V6l3-3h14l3 3v3M6 4v16M18 4v16M10 9h4v5h-4z',
  working:'M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6ZM19 1v5M16.5 3.5h5',
  spent:'M12 2a10 10 0 1 1-.01 0M12 6l4 6-4 6-4-6Z',
  guild:'M12 6C8 3 5 3 2 4v15q5-2 10 1 5-3 10-1V4q-5-1-10 2v14M5 8l4 1M5 12l4 1M15 9l4-1M15 13l4-1',
  fit:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6M12 9l3 3-3 3-3-3Z',
  plus:'M4 12h16M12 4v16', minus:'M4 12h16'
};
const icon = key => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[key]}"/></svg>`;

export function mountHall(host, { titles, descriptions, tags, touched }) {
  host.className = 'academy';
  host.innerHTML = `
    <div class="ac-stage">
      <div class="ac-world">
        <img src="./academy.webp" width="1024" height="1536" alt="Moonlit academy with six workshops. Tap a character or choose a role in the guild roster.">
      </div>
      <canvas aria-hidden="true"></canvas>
      ${rooms.map(([room]) => `<button class="ac-sign" data-room="${room}"><span>${room}</span></button>`).join('')}
    </div>
    <aside class="ac-console">
      <div class="ac-heading"><span>The Watchtower</span></div>
      <div class="ac-bar">
        <button class="ac-overview" data-role="opus" aria-label="Factory overview">
          ${portrait(people.opus)}<span><b>Connecting…</b><small><i></i><span>Connecting…</span></small></span>
        </button>
        <div class="ac-zoom">${[['out','Zoom out','minus'],['fit','Fit castle','fit'],['in','Zoom in','plus']].map(([z,t,k]) =>
          `<button data-z="${z}" aria-label="${t}" title="${t}">${icon(k)}</button>`).join('')}</div>
      </div>
      <div class="ac-stats">
        ${['queue','stock','working','spent'].map(key => `<div>${icon(key)}<b data-stat="${key}">–</b><small>${key}</small></div>`).join('')}
        <button class="ac-guild">${icon('guild')}Guild</button>
      </div>
      <div class="ac-feed"><span></span><small></small></div>
      <div class="ac-directory"></div>
    </aside>
    <dialog class="ac-book"><header><h2></h2><button aria-label="Close">×</button></header>
      <article></article>
    </dialog>`;
  const $ = sel => host.querySelector(sel);
  const stage = $('.ac-stage'), world = $('.ac-world'), canvas = $('canvas');
  const book = $('dialog'), page = $('article'), pill = $('.ac-overview small span'), dot = $('.ac-overview small i');
  const signs = [...host.querySelectorAll('.ac-sign')];
  const lighting = lightHall(canvas);
  let state, openId, active = [];
  const roster = filter => rooms.filter(([room]) => !filter || room === filter).map(([room,,, members]) =>
    `<section><h3>${room}</h3>${Object.keys(members).map(id =>
      `<button class="ac-worker" data-role="${id}">${portrait(people[id])}${label(titles[id])}<small></small></button>`).join('')}</section>`).join('');
  $('.ac-directory').innerHTML = roster();
  function refreshRoster() {
    for (const row of host.querySelectorAll('.ac-worker')) {
      const on = active.includes(people[row.dataset.role]);
      row.classList.toggle('lit', on);
      row.querySelector('small').textContent = on ? 'Working' : !state?.ok ? '…' : state.up ? 'Idle' : 'Offline';
    }
  }
  function open(title) {
    $('h2').textContent = title;
    if (!book.open) book.showModal();
    page.scrollTop = 0;
  }
  function guild(room) {
    openId = null;
    page.innerHTML = `<p class="ac-legend">Tap a character for details. A green crystal marks someone working. Pinch or double-tap to zoom.</p>
      <p class="ac-report"></p>${roster(room)}`;
    refreshRoster();
    report();
    open(room || 'Guild roster');
  }
  function report() {
    const summary = $('.ac-report');
    if (summary) summary.textContent = [state?.headline, state?.ticker, pill.textContent].filter(Boolean).join(' · ');
  }
  function detail() {
    const id = openId, job = state?.st[id], on = active.includes(people[id]);
    $('.ac-status').textContent = !state?.ok ? 'Connecting…' : !state.up ? 'PC offline' :
      on ? tags[id] : 'Idle';
    $('.ac-status').classList.toggle('lit', on && state.up);
    const lines = job?.full.length ? job.full : job?.rows.map(r => r.t) || [];
    const extra = id === 'voice' ? state?.ticker : id === 'manager' && state?.stamp ?
      state.stamp.what + ': ' + state.stamp.v : '';
    $('pre').textContent = [extra, ...lines].filter(Boolean).join('\n') || 'Nothing yet.';
  }
  function show(id) {
    if (!Object.hasOwn(people, id)) return;
    openId = id;
    page.innerHTML = `<div class="ac-bio">${portrait(people[id])}<div><strong>${people[id].room}</strong>
      <div class="ac-status"></div></div></div><p>${descriptions[id]}</p><pre></pre>
      <button class="ac-back">${icon('guild')} Guild roster</button>`;
    detail();
    open(label(titles[id]));
  }
  function update(s) {
    state = s;
    active = Object.values(people).filter(({id}) => s.up &&
      (s.st[id].on || (id === 'stock' || id === 'disk') && s.running));
    lighting.workers(active);
    signs.forEach(btn => btn.classList.toggle('lit', active.some(p => p.room === btn.dataset.room)));
    $('.ac-overview b').textContent = s.headline.replace(/^[^:]+/, text => text.toLowerCase().replace(/^pc /, 'PC '));
    for (const [key,value] of Object.entries({ queue:s.queued, stock:s.stock, working:active.length,
      spent:s.spend ? '$' + Number(s.spend.usd).toFixed(0) : '–' })) {
      $('[data-stat="'+key+'"]').textContent = value.toLocaleString('en-US');
    }
    $('.ac-feed span').textContent = s.ticker === 'OFF AIR' ? 'Tap a character · Pinch to zoom' : s.ticker;
    $('.ac-feed small').textContent = s.freeMB == null ? '' : (s.freeMB / 1024).toFixed(1) + ' GB free';
    refreshRoster();
    if (openId) detail();
    else report();
  }
  book.onclose = () => { openId = null; };
  book.onclick = e => { if (e.target === book || e.target.closest('header button')) book.close(); };
  host.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    touched();
    if (b.dataset.role) show(b.dataset.role);
    else if (b.dataset.z === 'fit') fit();
    else if (b.dataset.z) zoomAt(zoom * (b.dataset.z === 'in' ? 1.55 : 1/1.55), cw/2, ch/2);
    else if (b.matches('.ac-sign,.ac-guild,.ac-back')) guild(b.dataset.room);
  });
  $('img').onerror = () => { stage.classList.add('missing'); stage.setAttribute('aria-label','Illustration unavailable. Open Guild for live details.'); };

  // One camera for the painting, room plaques, lighting and hit testing.
  let cw = 1, ch = 1, zoom = 1, camX = 0, camY = 0, fitted = true;
  const minZoom = () => Math.min(cw/W, ch/H), maxZoom = 5;
  function clampCam() {
    const vw = cw / zoom, vh = ch / zoom;
    camX = vw >= W ? (W - vw) / 2 : Math.max(0, Math.min(W - vw, camX));
    camY = vh >= H ? (H - vh) / 2 : Math.max(0, Math.min(H - vh, camY));
    const x = -camX * zoom, y = -camY * zoom;
    world.style.transform = `translate(${x}px,${y}px) scale(${zoom})`;
    signs.forEach((b,i) => {
      const [,sx,sy] = rooms[i];
      b.style.transform = `translate(${x+sx*zoom}px,${y+sy*zoom}px) translate(-50%,-50%)`;
      b.hidden = zoom * W < 218;
    });
    lighting.camera(x,y,zoom);
    fitted = zoom === minZoom();
  }
  function fit() { zoom = minZoom(); clampCam(); }
  function zoomAt(z, px, py) {
    z = Math.max(minZoom(), Math.min(maxZoom, z));
    const wx = camX + px / zoom, wy = camY + py / zoom;
    zoom = z; camX = wx - px / zoom; camY = wy - py / zoom; clampCam();
  }
  function hitTest(x,y) {
    // The floating activity crystal can be closer to a neighbouring face.
    const marker = active.find(p => Math.hypot((p.x-x)*zoom, (p.y-40-y)*zoom-5) < 10);
    if (marker) return show(marker.id);
    let near, distance = 94;
    for (const p of Object.values(people)) {
      const d = Math.hypot(p.x-x, (p.y+17-y)*.86);
      if (d < distance) { near = p; distance = d; }
    }
    if (near) show(near.id);
  }
  const nav = document.querySelector('.navwrap');
  const ro = new ResizeObserver(() => {
    host.style.top = Math.max(0, nav?.getBoundingClientRect().bottom || 0) + 'px';
    cw = stage.clientWidth; ch = stage.clientHeight;
    if (!cw || !ch) return;
    lighting.resize(cw,ch);
    if (fitted || zoom < minZoom()) fit();
    else clampCam();
  });
  ro.observe(stage);
  if (nav) ro.observe(nav);
  const pts = new Map();
  let gest = null, tap = null, lastTap = null, tapTimer = 0;
  const pos = (e) => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  function begin() {
    const p = [...pts.values()];
    if (p.length === 1) gest = { mode: 'pan', x: p[0].x, y: p[0].y, cx: camX, cy: camY };
    else if (p.length >= 2) {
      const mx = (p[0].x + p[1].x) / 2, my = (p[0].y + p[1].y) / 2;
      gest = { mode: 'pinch', d: Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) || 1, z: zoom, wx: camX + mx / zoom, wy: camY + my / zoom };
    } else gest = null;
  }
  canvas.addEventListener('pointerdown', (e) => {
    clearTimeout(tapTimer);
    if (pts.size) lastTap = null;
    touched(); canvas.setPointerCapture(e.pointerId);
    const p = pos(e); pts.set(e.pointerId, p);
    tap = pts.size === 1 ? { x: p.x, y: p.y, t: performance.now() } : null;
    begin();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId)) return;
    const p = pos(e); pts.set(e.pointerId, p);
    if (tap && Math.hypot(p.x - tap.x, p.y - tap.y) > 8) tap = null;
    if (!gest) return;
    if (gest.mode === 'pan' && pts.size === 1) { camX = gest.cx - (p.x - gest.x) / zoom; camY = gest.cy - (p.y - gest.y) / zoom; clampCam(); }
    else if (gest.mode === 'pinch' && pts.size >= 2) {
      const q = [...pts.values()], mx = (q[0].x + q[1].x) / 2, my = (q[0].y + q[1].y) / 2;
      zoom = Math.max(minZoom(), Math.min(maxZoom, gest.z * (Math.hypot(q[0].x - q[1].x, q[0].y - q[1].y) / gest.d)));
      camX = gest.wx - mx / zoom; camY = gest.wy - my / zoom; clampCam();
    }
  });
  const end = (e) => {
    if (!pts.has(e.pointerId)) return;
    pts.delete(e.pointerId);
    if (tap && e.type === 'pointerup' && performance.now() - tap.t < 400) {
      const t0 = tap, nowT = performance.now();
      if (lastTap && nowT - lastTap.t < 320 && Math.hypot(t0.x - lastTap.x, t0.y - lastTap.y) < 30) {
        clearTimeout(tapTimer); lastTap = null;
        if (zoom < minZoom() * 4) zoomAt(zoom * 2.2, t0.x, t0.y); else fit();
      } else {
        lastTap = { x: t0.x, y: t0.y, t: nowT };
        tapTimer = setTimeout(() => {
          lastTap = null;
          const wx = camX + t0.x / zoom, wy = camY + t0.y / zoom;
          hitTest(wx, wy);
        }, 330);
      }
    }
    tap = null; begin();
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); touched(); const p = pos(e); zoomAt(zoom * Math.exp(-e.deltaY * 0.0015), p.x, p.y); }, { passive: false });
  return {
    update, show, pill, dot,
    pop(id,txt) { if (people[id]) lighting.pop(people[id], txt); },
    setView(z,x,y) { camX=x; camY=y; zoom=z; clampCam(); },
    stop() { ro.disconnect(); clearTimeout(tapTimer); lighting.stop(); if (book.open) book.close(); }
  };
}
