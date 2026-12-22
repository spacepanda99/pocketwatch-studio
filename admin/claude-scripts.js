// Factory > Cauldron > Claude scripts (the user, 2026-12-21): Claude writes the 30 second scripts for many plumbers in one go, on the factory PC's
// Claude plan. This file is only the card. The work is ProfilePilot video-editor/ad-factory/claude-scripts.mjs; the server actions are
// claudeScripts, startClaudeScripts, stopClaudeScripts and getClaudeScript.
const FEW = 5;   // how many lines a list shows before you ask for more (the user, 2026-12-21)
const S = { amount: '', model: 'sonnet', q: '', show: 'todo', open: false, more: FEW, list: null, listAt: 0, run: {}, pc: {} };   // kept while the page refreshes itself
const n0 = (n) => Number(n || 0).toLocaleString('en-US');
const big = (n) => n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? Math.round(n / 1e3) + 'k' : String(n || 0);
const span = (ms) => { const m = Math.max(1, Math.round(ms / 60000)); return m < 60 ? `${m} min` : m < 2880 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${Math.round(m / 1440)} days`; };
const clock = (t) => new Date(t).toLocaleString('en-US', { weekday: 'short', hour: 'numeric', minute: '2-digit' });
const active = (r) => ['wanted', 'running', 'waiting'].includes(r.state);
const NAME = { sonnet: 'Claude Sonnet', opus: 'Claude Opus' };

const head = (esc) => { const c = S.run.list || {};
  if (!c.at) return '<p class="caul-empty">The factory PC is still making the list. It shows up here by itself.</p>';
  const left = c.ready - c.written;
  return `<div class="cs-count"><b>${n0(c.ready)}</b><span>plumbers with a website and an email or contact form, checked and ready for a script</span></div>
    <div class="cs-facts"><span><b>${n0(left)}</b> need a script</span><span><b>${n0(c.written)}</b> written</span><span><b>${n0(c.emails)}</b> have an email</span><span><b>${n0(c.formOnly)}</b> only a form</span></div>
    ${c.contactable ? `<p class="cs-note">The lead database has ${n0(c.contactable)} plumbers with a website and an email or form. The rest are not on this list because they haven't passed the factory's checks. The leads run keeps adding more.</p>` : ''}`; };
function progress(esc) {
  const r = S.run, on = active(r), quiet = on && Date.now() - Math.max(r.beat || 0, r.startedAt || 0) > 180000;
  if (!r.startedAt) return '';
  const tries = (r.done || 0) + (r.failed || 0), pct = Math.min(100, Math.round(tries / Math.max(1, r.amount) * 100));
  const says = r.stop && on ? 'Stopping. It finishes the script it is on.' : quiet ? 'The factory PC has gone quiet. Is it on? It carries on by itself.' : r.state === 'wanted' ? 'Asked. The factory PC starts in a moment.' : r.state === 'running' ? 'Claude is writing'
    : r.state === 'waiting' ? `Resting: ${r.why}. ${r.until ? `Carries on by itself ${clock(r.until)}.` : 'Carries on by itself.'}` : r.state === 'done' ? `Finished ${clock(r.finishedAt)}. ${r.why || ''}` : r.state === 'failed' ? `Stopped: ${r.why}` : `Stopped ${clock(r.finishedAt)}. ${r.why || ''}`;
  // pace from the scripts themselves, two are written side by side at most
  const each = r.done ? r.secs / r.done : 0, side = Math.max(1, (r.current || []).length), leftMs = each && on ? (r.amount - tries) * each * 1000 / side : 0;
  const lim = r.limits || {}, meter = (k, t) => lim[k] ? `<span title="Starts again ${esc(clock(lim[k].resetsAt))}"><b>${lim[k].resetsAt > Date.now() ? lim[k].used + '%' : '0%'}</b> of the ${t} allowance used, starts again ${esc(clock(lim[k].resetsAt))}</span>` : '';
  return `<div class="cs-run ${esc(quiet ? 'waiting' : r.state)}"><div class="caul-top"><strong>${esc(NAME[r.model] || r.model || '')}</strong><span class="caul-count">${n0(r.done)} of ${n0(r.amount)} written${r.failed ? ` · ${n0(r.failed)} failed` : ''}</span></div>
    <div class="cs-bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Scripts written"><i style="width:${pct}%"></i></div>
    <p class="cs-says" aria-live="polite">${esc(says)}</p>
    ${on && (r.current || []).length ? `<p class="cs-now">Now: ${r.current.map((c) => `${esc(c.name)} (${span(Date.now() - c.since)})`).join(' and ')}</p>` : ''}
    <div class="cs-facts">${each ? `<span><b>${each < 90 ? Math.round(each) + ' s' : (each / 60).toFixed(1) + ' min'}</b> per script</span>` : ''}${r.done ? `<span><b>${big(Math.round(r.tokens / r.done))}</b> tokens per script</span><span><b>${big(r.tokens)}</b> tokens in all</span>` : ''}${leftMs && r.state === 'running' ? `<span>about <b>${span(leftMs)}</b> to go</span>` : ''}</div>
    <div class="cs-facts">${meter('five_hour', '5 hour')}${meter('seven_day', 'weekly')}</div>
    ${(r.recent || []).length ? `<details class="cs-more" data-cskeep="recent"${S.recent ? ' open' : ''}><summary>Latest scripts</summary>${r.recent.slice(0, FEW).map((x) => `<button class="cs-line" data-csread="${esc(x.site)}"><span>${esc(x.name)}</span><em>${x.words} words · ${x.secs} s</em></button>`).join('')}</details>` : ''}
    ${(r.fails || []).length ? `<details class="cs-more" data-cskeep="fails"${S.fails ? ' open' : ''}><summary>What failed (${r.fails.length})</summary>${r.fails.map((x) => `<p class="cs-line"><span>${esc(x.name)}</span><em>${esc(x.why)}</em></p>`).join('')}</details>` : ''}</div>`;
}
function rowsHtml(esc) {
  if (!S.list) return '<p class="caul-empty">Loading the list…</p>';
  const q = S.q.trim().toLowerCase(), hit = S.list.items.filter((i) => (S.show === 'all' || (S.show === 'done') === !!i.writer) && (!q || `${i.name} ${i.city} ${i.state} ${i.site}`.toLowerCase().includes(q)));
  return `<p class="cs-note">${n0(hit.length)} ${hit.length === 1 ? 'plumber' : 'plumbers'}, most reviews first. That is the order Claude writes them in.</p>${hit.slice(0, S.more).map((i) => `<${i.writer ? `button data-csread="${esc(i.site)}"` : 'div'} class="cs-line"><span>${esc(i.name)}<small>${esc([i.city, i.state].filter(Boolean).join(', '))} · ${n0(i.reviews)} reviews · ${i.email ? 'email' : ''}${i.email && i.form ? ' and ' : ''}${i.form ? 'form' : ''}</small></span><em>${i.writer ? 'Read the script' : 'No script yet'}</em></${i.writer ? 'button' : 'div'}>`).join('')}
    ${hit.length > S.more ? `<button class="btn ghost" data-csmore>Show 25 more</button>` : ''}`;
}
export function scriptsCard(d, esc) {
  S.run = d.run || {}; S.pc = d.pc || {};
  const on = active(S.run), left = S.run.list ? S.run.list.ready - S.run.list.written : 0;
  return `<div class="caul" id="cs-card"><div class="caul-head"><span class="caul-title">Claude scripts</span></div>
    <div id="cs-head">${head(esc)}</div>
    <div class="cs-ask"><label>How many<input id="cs-amount" type="number" inputmode="numeric" min="1" max="5000" step="1" placeholder="100" value="${esc(S.amount)}"></label>
      <label>Written by<select id="cs-model">${Object.entries(NAME).map(([v, t]) => `<option value="${v}"${S.model === v ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
      <div class="cs-quick">${[10, 100, 500].map((n) => `<button class="btn ghost" data-csn="${n}">${n}</button>`).join('')}${left > 0 ? `<button class="btn ghost" data-csn="${Math.min(5000, left)}">All ${n0(Math.min(5000, left))}</button>` : ''}</div></div>
    <div id="cs-buttons">${buttons(on)}</div>
    <div id="cs-progress">${progress(esc)}</div>
    <details class="cs-more" data-cskeep="open"${S.open ? ' open' : ''}><summary>See the list</summary>
      <div class="cs-find"><input id="cs-q" type="search" placeholder="name, city or website" aria-label="Search the list" value="${esc(S.q)}">
        <select id="cs-show" aria-label="Which ones">${[['todo', 'No script yet'], ['done', 'Script written'], ['all', 'All']].map(([v, t]) => `<option value="${v}"${S.show === v ? ' selected' : ''}>${t}</option>`).join('')}</select></div>
      <div id="cs-list">${S.open ? rowsHtml(esc) : ''}</div></details>
    <p class="cs-note">Uses the factory PC's Claude plan, never paid usage. It rests at 95% of the allowance and carries on by itself after the reset. Every script writer looks for a saved script before it writes one.</p></div>`;
}
const buttons = (on) => `<button class="caul-go cs-go" id="cs-go"${on ? ' disabled' : ''}>${on ? 'Claude is on it' : 'Have Claude write scripts'}</button>${on ? `<button class="btn ghost" id="cs-stop"${S.run.stop ? ' disabled' : ''}>${S.run.stop ? 'Stopping' : 'Stop'}</button>` : ''}`;

// loadList(): the rows from Storage. openText(html): shows a script in the page's side panel.
export function wireScripts(el, { api, act, esc, toast, loadList, openText }) {
  const card = el.querySelector('#cs-card'); if (!card) return;
  const $ = (s) => card.querySelector(s), paintList = () => { if (S.open) $('#cs-list').innerHTML = rowsHtml(esc); };
  const getList = async (force) => {
    if (S.list && !force) return;
    try { S.list = await loadList(); S.listAt = S.list.at; } catch (e) { if (card.isConnected && S.open) $('#cs-list').innerHTML = '<p class="caul-empty">The list could not be loaded. Close and open it to try again.</p>'; return; }
    if (card.isConnected) paintList();
  };
  const paint = () => {
    $('#cs-head').innerHTML = head(esc); $('#cs-progress').innerHTML = progress(esc);
    const was = card.dataset.on, on = String(active(S.run)) + !!S.run.stop; if (was !== on) { card.dataset.on = on; $('#cs-buttons').innerHTML = buttons(active(S.run)); }
    if (S.open && S.list && S.run.list && S.run.list.at > S.listAt) getList(true);
  };
  const look = async () => { const d = await api('claudeScripts'); S.run = d.run || {}; S.pc = d.pc || {}; if (card.isConnected) paint(); };
  // a dropped connection: look whether the run started, and only ask again when it didn't (the server allows one run at a time anyway)
  const start = async (ask) => {
    for (let i = 0; ; i++) {
      try { return await api('startClaudeScripts', ask); }
      catch (e) {
        if (!e.dropped) throw e;
        await look(); if (active(S.run)) return;
        if (i >= 2) throw new Error('The connection keeps dropping, so nothing was started. Try again in a moment.');
      }
    }
  };
  card.dataset.on = String(active(S.run)) + !!S.run.stop;
  card.addEventListener('input', (e) => { if (e.target.id === 'cs-amount') S.amount = e.target.value; if (e.target.id === 'cs-q') { S.q = e.target.value; S.more = FEW; paintList(); } });
  card.addEventListener('change', (e) => { if (e.target.id === 'cs-model') S.model = e.target.value; if (e.target.id === 'cs-show') { S.show = e.target.value; S.more = FEW; paintList(); } });
  card.addEventListener('toggle', (e) => { const k = e.target.dataset && e.target.dataset.cskeep; if (!k) return; S[k] = e.target.open; if (k === 'open' && e.target.open) { paintList(); getList(!!(S.run.list && S.run.list.at > S.listAt)); } }, true);
  card.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.csn) { S.amount = b.dataset.csn; $('#cs-amount').value = S.amount; return; }
    if ('csmore' in b.dataset) { S.more += 25; paintList(); return; }
    if (b.id === 'cs-go') {
      const n = Math.round(Number($('#cs-amount').value));
      if (!(n >= 1 && n <= 5000)) { toast('Enter how many scripts, from 1 to 5,000.'); $('#cs-amount').focus(); return; }
      await act(b, async () => { await start({ model: $('#cs-model').value, amount: n }); await look(); return true; }, `Claude will write ${n0(n)} ${n === 1 ? 'script' : 'scripts'}.`); return;
    }
    if (b.id === 'cs-stop') { await act(b, async () => { await api('stopClaudeScripts'); await look(); return true; }, 'Stopping after the script it is on.'); return; }
    if (b.dataset.csread) await act(b, async () => { const d = await api('getClaudeScript', { id: b.dataset.csread });
      openText(`<div class="dhead"><div><h1>${esc(d.business)}</h1><span class="small soft">${esc([d.city, d.state].filter(Boolean).join(', '))}</span></div><button class="btn ghost" data-close>Close</button></div>
        <div class="card cs-script">${d.sentences.map((s) => `<p>${esc(s)}</p>`).join('')}</div><p class="small soft">${esc(d.writer)} · ${d.words} words${d.seconds ? ` · about ${Math.round(d.seconds)} seconds to say` : ''} · ${esc(clock(d.at))}</p>`); return true; }, '');
  });
  if (S.open) getList(!!(S.run.list && S.run.list.at > S.listAt));
  // quicker than the page's own refresh, and only this card changes
  const t = setInterval(() => { if (!card.isConnected) return clearInterval(t); if (!document.hidden && (active(S.run) || !(S.run.list || {}).at)) look().catch(() => {}); }, 5000);
}
