// Communication > Email Results (the user, 2026-12-28): who we emailed, who clicked which email, and which commercials they watched.
// One call (pw-admin.js listEmailResults); the filters below work on what is already here.
const DAY = (ms) => ms ? new Date(ms).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '';
const secs = (s) => s >= 60 ? `${Math.floor(s / 60)}m ${Math.round(s % 60)}s` : `${Math.round(s)}s`;
const pct = (n, of) => of ? Math.round(n / of * 100) + '%' : '0%';
const FILTERS = [
  ['all', 'Everyone', () => true],
  ['quiet', 'Emailed, no visit', (b) => b.mailed && !b.clicked && !b.visits],
  ['clicked', 'Clicked an email', (b) => b.clicked],
  ['looked', 'Visited, not watched', (b) => (b.clicked || b.visits) && !b.watched],
  ['watched', 'Watched', (b) => b.watched],
  ['bought', 'Bought', (b) => b.bought]
];
let filter = 'all', words = '';   // kept while going to a business and back

export async function mountEmailResults(el, { api, esc, wireRows }) {
  const d = await api('listEmailResults');
  // a note sent through a form or by hand carries the same link, so everything but a phone call counts as an email
  const all = d.businesses.map((b) => {
    const sent = b.touches.filter((t) => t.how !== 'phone');
    return { ...b, sent, mailed: sent.length > 0, clicked: Object.keys(b.watch.clicks).length > 0, watched: b.watch.watched > 0 };
  }).sort((a, b) => (b.lastAt || 0) - (a.lastAt || 0) || a.business.localeCompare(b.business));
  const mailed = all.filter((b) => b.mailed), count = (list, f) => list.filter(f).length;
  const bar = (n, of, tip) => `<div class="er-track" title="${esc(tip)}"><i style="width:${of ? Math.max(n ? 1.5 : 0, n / of * 100) : 0}%"></i></div>`;
  const bars = (list) => `<div class="er-bars">${list.map(([label, n, of, note]) => `<span class="er-name">${esc(label)}</span>${bar(n, of, `${label}: ${n} of ${of}`)}<span class="er-n"><b>${n}</b>${note ? ` <span class="soft">${esc(note)}</span>` : ''}</span>`).join('')}</div>`;

  const steps = [
    ['Emailed', mailed.length, mailed.length, ''],
    ['Clicked', count(mailed, (b) => b.clicked), mailed.length],
    ['Watched', count(mailed, (b) => b.watched), mailed.length],
    ['Bought', count(mailed, (b) => b.bought), mailed.length]
  ].map(([l, n, of, note]) => [l, n, of, note ?? pct(n, of)]);
  const perEmail = [1, 2, 3, 4].map((n) => {
    const got = all.filter((b) => b.sent.some((t) => t.n === n - 1)), hit = count(got, (b) => b.watch.clicks[n]);
    return [`Email ${n}`, hit, got.length, got.length ? `of ${got.length} (${pct(hit, got.length)})` : 'none sent yet'];
  });
  // subject A against B, for the first email of each campaign
  const ab = d.campaigns.map((c) => ({ c, v: ['A', 'B'].map((v) => {
    const got = all.filter((b) => b.pitch && b.pitch.campaignId === c.id && b.pitch.variant === v && b.sent.some((t) => t.n === 0));
    return { v, sent: got.length, clicked: count(got, (b) => b.watch.clicks[1]), watched: count(got, (b) => b.watched) };
  }) })).filter((x) => x.v.some((v) => v.sent));
  const ads = new Map();
  for (const b of all) for (const v of b.watch.videos) if (v.watched) { const k = v.title || 'Untitled', a = ads.get(k) || { n: 0, p: 0 }; a.n++; a.p += v.percent; ads.set(k, a); }
  const top = [...ads].sort((a, b) => b[1].n - a[1].n).slice(0, 8), most = top.length ? top[0][1].n : 0;

  const clicks = (b) => b.sent.length || b.clicked ? [1, 2, 3, 4].filter((n) => b.watch.clicks[n] || b.sent.some((t) => t.n === n - 1)).map((n) => {
    const c = b.watch.clicks[n], t = b.sent.find((x) => x.n === n - 1);
    return `<div class="er-mail"><span class="${c ? 'er-yes' : 'soft'}">${c ? '✓' : '–'} Email ${n}</span> <span class="soft">${c ? `clicked ${DAY(c.firstAt)}${c.n > 1 ? `, ${c.n} times` : ''}` : `sent ${DAY(t.at)}`}${t && t.version === 'watched' ? ', watched version' : ''}</span></div>`;
  }).join('') : '<span class="soft">Not emailed</span>';
  const videos = (b) => !b.watch.videos.length ? `<span class="soft">${b.visits ? 'Visited, played nothing' : 'None'}</span>`
    : `<details><summary><b>${b.watch.watched}</b> of ${b.watch.of} watched</summary>${b.watch.videos.map((v) => `<div class="er-ad"><span>${esc(v.title || 'Untitled')}${v.shape === 'tall' ? ' <span class="soft">vertical</span>' : ''}</span>${bar(v.percent, 100, `Got ${v.percent}% of the way through`)}<span class="soft">${v.percent}%, ${secs(v.secs)}${v.plays > 1 ? `, ${v.plays} plays` : ''}</span></div>`).join('')}</details>`;
  const status = (b) => b.bought ? '<span class="tag won">Bought</span>' : b.unsubscribed ? '<span class="tag unsubscribed">Unsubscribed</span>'
    : b.next ? `Email ${b.next.n + 1}, ${DAY(b.next.at)}<br><span class="soft">${b.next.version === 'watched' ? 'watched version' : 'not-watched version'}</span>` : `<span class="soft">${esc(b.stage === 'contacted' ? 'All sent' : b.stage)}</span>`;

  el.innerHTML = `<div class="head-row"><h1>Email Results</h1><button class="btn ghost" data-reload>Refresh</button></div>
    ${d.full ? '<p class="small soft">Showing the newest 500 businesses.</p>' : ''}
    <div class="er-two">
      <div class="card"><h2>Emailed businesses</h2>${bars(steps)}</div>
      <div class="card"><h2>Clicks by email</h2>${bars(perEmail)}</div>
      ${top.length ? `<div class="card"><h2>Most watched commercials</h2>${bars(top.map(([t, a]) => [t, a.n, most, `${a.n === 1 ? 'business' : 'businesses'}, ${Math.round(a.p / a.n)}% through`]))}</div>` : ''}
      ${ab.length ? `<div class="card"><h2>Subject A or B</h2><div class="scroll"><table><thead><tr><th>Subject</th><th>Sent</th><th>Clicked</th><th>Watched</th></tr></thead><tbody>${ab.map(({ c, v }) => v.map((x) => `<tr><td><b>${x.v}</b> ${esc(c.subjects[x.v])}<br><span class="small soft">${esc(c.name)}</span></td><td>${x.sent}</td><td>${x.clicked} <span class="soft">${pct(x.clicked, x.sent)}</span></td><td>${x.watched} <span class="soft">${pct(x.watched, x.sent)}</span></td></tr>`).join('')).join('')}</tbody></table></div></div>` : ''}
    </div>
    <div class="card"><h2>Businesses</h2>
      <div class="chips">${FILTERS.map(([k, t, f]) => `<button class="chip" data-filter="${k}">${t} (${count(all, f)})</button>`).join('')}</div>
      <input type="search" data-search placeholder="Find a business" aria-label="Find a business" value="${esc(words)}" style="max-width:320px">
      <div data-list></div>
      <p class="small soft">Watched means at least 10 seconds really played. Skipping ahead doesn't count. Percent is the furthest point they reached.</p></div>`;

  const show = () => {
    const f = FILTERS.find((x) => x[0] === filter)[2], q = words.trim().toLowerCase(), list = all.filter((b) => f(b) && (!q || b.business.toLowerCase().includes(q) || b.id.includes(q)));
    for (const c of el.querySelectorAll('[data-filter]')) { c.classList.toggle('on', c.dataset.filter === filter); c.setAttribute('aria-pressed', c.dataset.filter === filter); }
    const box = el.querySelector('[data-list]');
    box.innerHTML = !all.length ? '<p class="empty">Nobody has been emailed yet, and nobody has watched a commercial since tracking began.</p>' : !list.length ? '<p class="empty">No businesses match.</p>'
      : `<div class="scroll"><table class="er-table"><thead><tr><th>Business</th><th>Emails</th><th>Commercials watched</th><th>Visits</th><th>Last seen</th><th>Next</th></tr></thead><tbody>${list.map((b) => `<tr><td><button class="link" data-open="${esc(b.id)}">${esc(b.business)}</button></td><td>${clicks(b)}</td><td>${videos(b)}</td><td>${b.visits}</td><td>${DAY(b.lastAt) || '<span class="soft">Never</span>'}</td><td>${status(b)}</td></tr>`).join('')}</tbody></table></div>`;
    wireRows(box);
  };
  for (const c of el.querySelectorAll('[data-filter]')) c.onclick = () => { filter = c.dataset.filter; show(); };
  el.querySelector('[data-search]').oninput = (e) => { words = e.target.value; show(); };
  show();
}
