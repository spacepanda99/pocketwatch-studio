// Factory > Cauldron > Alerts (the user, 2026-12-21): everything that waits for you, with a box to tell the factory manager how to fix it.
// This file is only the cards. The server actions are listAlerts, dismissAlert and removeRule; an answer goes through queueJob with `message`,
// and the manager on the factory PC reads it (ProfilePilot video-editor/ad-factory/owner-message.mjs). It does what you say, saves a rule when
// the same thing could happen to others, and sends the business back here when it can't.
// Each card also has the tools for the problem itself: the script to edit, the logo to swap, and a box for a rule (addRule). "Return to manager"
// sends whatever you changed, in one go. The tool the problem is about is open already; the others are one click away.
const drafts = new Map();        // what you changed on each card { note, script, rule, logo: { b64, url }, open: { script, logo, rule } }, kept while the page refreshes itself
const draft = (x) => { const k = keyOf(x); if (!drafts.has(k)) drafts.set(k, { note: '', script: null, rule: '', logo: null, open: {} }); return drafts.get(k); };
let showAll = false, newRule = '';
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const keyOf = (x) => x.kind + ':' + x.id;
const FIRST = 12;
const linesOf = (t) => String(t || '').split('\n').map((s) => s.trim()).filter(Boolean), wordsIn = (a) => a.join(' ').split(/\s+/).filter(Boolean).length;
const newScript = (x) => { const d = draft(x); if (d.script === null) return null; const a = linesOf(d.script); return a.length && a.join('\n') !== (x.script || []).join('\n') ? a : null; };
const changed = (x) => { const d = draft(x); return !!(d.note.trim() || d.rule.trim() || d.logo || newScript(x)); };
// what a problem is about: the step it stopped at, or the words of the reason. The Spanish script is not the one shown here.
export function about(x) {
  const say = [x.why, x.manager, (x.told || {}).text].join(' ').toLowerCase(), es = /-es$/.test(x.step || '') || /spanish/.test(say);
  return { script: (x.script || []).length > 0 && (['script', 'check', 'voice-en'].includes(x.step) || (!es && /\b(script|sentences?|lines? \d|wording|repeats?)\b/.test(say))), logo: /\blogos?\b/.test(say) };
}

// The finished video, opened at the second the reason names (the user, 2026-12-21). "27.8s: the plate reads ..." gives 27.8.
export const timesIn = (x) => [...new Set([x.why, x.manager].join(' ').match(/\b\d{1,2}(?:\.\d+)?(?=\s?s(?:ec(?:onds?)?)?\b)/g) || [])].map(Number).filter((t) => t > 0 && t < 31).slice(0, 6);
const playerAt = (id, t, record) => `${record ? 'https://profilepilot-e9d73.web.app/admin/timeline/' : new URL('./horizontal/', import.meta.url).href}?embed=1&${record ? 'rec' : 'c'}=${encodeURIComponent(id)}${t ? `&from=${Math.max(0.1, t - 1).toFixed(1)}` : ''}`;
const frame = (x, t) => `<iframe src="${esc(playerAt(x.video, t, x.record))}" title="The video for ${esc(x.business)}" loading="lazy" allow="autoplay; fullscreen" allowfullscreen></iframe>`;
function video(x) {
  if (!x.video) return '';
  const d = draft(x), all = timesIn(x), at = d.at === undefined ? all[0] || 0 : d.at, open = d.open.video === undefined ? x.step === 'look' || all.length > 0 : d.open.video;
  return `<details class="al-tool" data-tool="video"${open ? ' open' : ''}><summary>${all.length ? `Watch the video at ${all[0]}s` : 'Watch the video'}</summary>
    <div class="al-video" data-video>${open ? frame(x, at) : ''}</div>
    ${all.length ? `<div class="al-times">${[...all, 0].map((t) => `<button class="btn ghost" data-do="at" data-at="${t}" aria-pressed="${t === at}">${t ? `${t}s` : 'From the start'}</button>`).join('')}</div><p>It starts one second before the moment the manager named.</p>` : ''}</details>`;
}

// tells a new alert from the ones you have already seen and folded away
export const signature = (al) => [...(al.pc || []).map((p) => p.key), ...al.items.map((x) => `${keyOf(x)}@${x.at}`)].sort().join('|');
export function showCount(el, al) {
  if (!el) return;
  const n = al.error ? 0 : al.items.length + al.pc.length;
  el.hidden = !n; el.textContent = n === 1 ? '1 alert' : `${n} alerts`;
}

const told = (t) => !t || !t.text ? '' : `<div class="al-told"><p><b>You said:</b> ${esc(t.text)}</p>${t.reply ? `<p><b>Manager:</b> ${esc(t.reply)}</p>` : ''}${t.rule ? `<p><b>Rule saved:</b> ${esc(typeof t.rule === 'string' ? t.rule : t.rule.text)}</p>` : ''}</div>`;

function tools(x, k) {
  const d = draft(x), is = about(x), open = (n) => (d.open[n] === undefined ? !!is[n] : d.open[n]) ? ' open' : '', script = x.script || [], pic = d.logo ? d.logo.url : x.logoUrl;
  const words = d.script === null ? script.join('\n') : d.script;
  return `${script.length ? `<details class="al-tool" data-tool="script"${open('script')}><summary>Edit the script</summary>
      <label for="al-s-${k}">One sentence per line</label>
      <textarea id="al-s-${k}" class="al-script" data-f="script" rows="${Math.min(12, script.length + 1)}">${esc(words)}</textarea>
      <p class="al-count" data-count>${count(x)}</p></details>` : ''}
    <details class="al-tool" data-tool="logo"${open('logo')}><summary>${x.logoUrl ? 'Check or swap the logo' : 'Add a logo'}</summary>
      ${pic ? `<div class="al-logo"><figure><img src="${esc(pic)}" alt="${d.logo ? 'New logo' : 'Their logo'} on white" loading="lazy"><figcaption>On white, like the van</figcaption></figure>
        <figure class="dark"><img src="${esc(pic)}" alt="" loading="lazy"><figcaption>On black</figcaption></figure></div>` : '<p>There is no logo to show.</p>'}
      <div class="al-pick"><label class="btn ghost">${d.logo ? 'Choose another picture' : 'Choose a picture'}<input type="file" accept="image/png,image/jpeg,image/webp" data-logo></label>${d.logo ? '<button class="link" data-do="unlogo">Keep the old logo</button>' : ''}
        <span>${d.logo ? 'The new logo is used when you return this to the manager.' : 'Or copy a picture, click the box above and press Ctrl+V.'}</span></div></details>
    <details class="al-tool" data-tool="rule"${open('rule') || (d.rule ? ' open' : '')}><summary>Make a rule for the future</summary>
      <label for="al-r-${k}">Followed for every ad from now on</label>
      <textarea id="al-r-${k}" data-f="rule" rows="2" maxlength="200" placeholder="For example: never say the phone number twice in a row">${esc(d.rule)}</textarea>
      <div class="al-pick"><button class="btn ghost" data-do="rule"${d.rule.trim() ? '' : ' disabled'}>Save the rule</button></div></details>`;
}
const count = (x) => { const a = newScript(x), was = wordsIn(x.script || []); return a ? `${wordsIn(a)} words, was ${was}${a.length > 12 ? '. At most 12 sentences.' : ''}` : `${was} words`; };

function card(x, { stepFile, when, pageUrl }) {
  const k = esc(keyOf(x)), d = draft(x), step = x.step && ((stepFile && [...stepFile.steps, ...(stepFile.recordSteps || [])].find((s) => s.key === x.step)) || {}).label;
  const pr = x.progress || {}, has = pr.voiceUrl || pr.cuts || (x.script || []).length;
  const says = x.manager && !x.why.includes(x.manager) && !x.manager.includes(x.why) ? `<p class="al-mgr"><b>Manager:</b> ${esc(x.manager)}</p>` : '';
  const place = [x.city, x.state].filter(Boolean).join(', ');
  const name = x.kind === 'job' ? `<strong>${esc(x.business)}</strong>` : `<button class="link" data-open="${esc(x.id)}">${esc(x.business)}</button>`;
  return `<article class="al" data-al="${k}">
    <header>${name}${place ? `<span>${esc(place)}</span>` : ''}<time>${esc(when(x.at))}</time></header>
    <p class="al-why">${step ? `<b>Stopped at: ${esc(step)}.</b> ` : x.kind === 'note' ? '<b>From your note.</b> ' : ''}${esc(x.why)}</p>${says}${told(x.told)}${video(x)}
    ${x.kind === 'job' ? '' : `<label for="al-${k}">Tell the manager how to fix it</label>
    <textarea id="al-${k}" data-f="note" rows="2" maxlength="1000" placeholder="For example: put a black box behind the logo">${esc(d.note)}</textarea>${tools(x, k)}`}
    <div class="al-do">${x.kind === 'job' ? (x.order ? '<a class="btn" href="#orders">Open Orders</a>' : '') : `<button class="btn" data-do="send"${changed(x) ? '' : ' disabled'}>Return to manager</button>`}
      ${x.kind === 'stopped' ? `<button class="btn ghost" data-do="again"${changed(x) ? ' disabled' : ''}>Try again</button><button class="btn ghost" data-do="anyway">Use it anyway</button>${has ? '<button class="btn ghost" data-do="look">Listen to the voice</button>' : ''}` : ''}
      ${x.kind === 'note' && x.slug ? `<a class="btn ghost" href="${esc(pageUrl(x.slug))}" target="_blank" rel="noopener">See the page</a>` : ''}
      <span class="al-end"><button class="link" data-do="dismiss">Dismiss</button>${x.kind === 'stopped' ? '<button class="link bad" data-do="reject">Reject business</button>' : ''}</span></div></article>`;
}

export function alertsHtml(al, ctx) {
  const pc = al.pc.map((p) => `<article class="al pc"><p class="al-why"><b>Factory PC.</b> ${esc(p.text)}</p></article>`).join('');
  if (!pc && !al.items.length) return '<p class="caul-empty">Nothing needs you.</p>';
  const list = showAll ? al.items : al.items.slice(0, FIRST);
  return `${pc}${al.items.length ? `<p class="al-lead">Fix it here or tell the manager what to do, then press Return to manager. It saves a rule when the same thing could happen again. If it can't fix it, the business comes back here with the reason. Recording a line again costs about a cent.</p>` : ''}
    ${list.map((x) => card(x, ctx)).join('')}${list.length < al.items.length ? `<button class="btn ghost" data-al-all>Show all ${al.items.length}</button>` : ''}`;
}

export function rulesHtml(al, { when }) {
  const row = (list) => (r) => `<li><p>${esc(r.text)}</p><small>${r.said ? `You said: “${esc(r.said)}” · ` : ''}${r.from ? esc(r.from) + ' · ' : ''}${esc(when(r.at))}</small>
    <button class="link" data-rule="${list}" data-id="${esc(r.id || '')}" data-at="${Number(r.at) || 0}">Remove</button></li>`;
  const rules = al.rules || [], wanted = al.wanted || [];
  return `<div class="card al-rules"><h3>Rules it follows</h3>${rules.length ? `<ul>${rules.map(row('rules')).join('')}</ul>` : '<p class="empty">None yet. Add one below, or answer an alert and the manager saves one when the same thing could happen to others.</p>'}
    <label for="al-new-rule">Add a rule</label>
    <textarea id="al-new-rule" rows="2" maxlength="200" placeholder="For example: never say the phone number twice in a row">${esc(newRule)}</textarea>
    <div class="al-pick"><button class="btn ghost" data-add-rule${newRule.trim() ? '' : ' disabled'}>Save the rule</button></div>
    <h3>What it can't do yet</h3>${wanted.length ? `<ul>${wanted.map(row('wanted')).join('')}</ul>` : '<p class="empty">Nothing. When you ask for something the factory has no tool for, it is listed here to be built.</p>'}</div>`;
}

const RULED = 'Rule saved. Every ad from now on follows it.';
export function wireRules(el, { api, act, on, redraw }) {
  const box = el && el.querySelector('#al-new-rule'), b = el && el.querySelector('[data-add-rule]');
  if (!box) return;
  box.addEventListener('input', () => { newRule = box.value; b.disabled = !newRule.trim(); });
  on(el, '[data-add-rule]', () => act(b, () => api('addRule', { text: newRule.trim() }), RULED).then((r) => { if (r) { newRule = ''; redraw(); } }));
}

export function wireAlerts(el, al, { api, act, on, redraw, openDrawer, toPng, toast }) {
  if (!el) return;
  // everything you changed goes in one press: the rule and the logo first, so this very job already uses them
  const make = (x, extra, done) => (b) => act(b, async () => {
    const d = draft(x), sentences = newScript(x), message = d.note.trim();
    if (sentences && sentences.length > 12) throw new Error('A script is at most 12 sentences. Join or remove some lines.');
    if (sentences && sentences.some((s) => s.length > 300)) throw new Error('One of the lines is too long. Put each sentence on its own line.');
    if (d.rule.trim()) { await api('addRule', { text: d.rule.trim(), id: x.id }); d.rule = ''; }
    const swapped = !!d.logo;
    if (d.logo) { await api('pasteLogo', { id: x.id, png: d.logo.b64 }); x.logoUrl = d.logo.url; d.logo = null; d.sentLogo = true; }
    const r = await api('queueJob', { type: 'produce', id: x.id, paid: true, confirmPaid: true, redo: swapped || d.sentLogo ? ['video'] : [], ...(sentences ? { sentences } : {}), ...(message ? { message } : {}), ...extra });
    return r || { ok: true };
  }, done).then((r) => { if (r) { drafts.delete(keyOf(x)); redraw(); } });
  for (const box of el.querySelectorAll('[data-al]')) {
    const x = al.items.find((y) => keyOf(y) === box.dataset.al), q = (s) => box.querySelector(s);
    if (!x) continue;
    if (x.kind !== 'job') {
      const d = draft(x), fresh = () => { q('[data-do="send"]').disabled = !changed(x); if (q('[data-do="again"]')) q('[data-do="again"]').disabled = changed(x); };
      for (const t of box.querySelectorAll('textarea')) t.addEventListener('input', () => {
        d[t.dataset.f] = t.value; fresh();
        if (t.dataset.f === 'script') q('[data-count]').textContent = count(x);
        if (t.dataset.f === 'rule') q('[data-do="rule"]').disabled = !t.value.trim();
      });
      for (const t of box.querySelectorAll('.al-tool')) t.addEventListener('toggle', () => {
        d.open[t.dataset.tool] = t.open;
        // the player is only there while its section is open, so a closed one never keeps talking
        if (t.dataset.tool === 'video') { const v = q('[data-video]'); if (!t.open) v.innerHTML = ''; else if (!v.firstElementChild) v.innerHTML = frame(x, d.at === undefined ? timesIn(x)[0] || 0 : d.at); }
      });
      const take = async (file) => { try { d.logo = await toPng(file); d.open.logo = true; redraw(); } catch { toast('That picture could not be read. Try a PNG or JPG.', true); } };
      q('[data-logo]').addEventListener('change', (e) => { if (e.target.files[0]) take(e.target.files[0]); });
      box.addEventListener('paste', (e) => { const f = [...((e.clipboardData || {}).files || [])].find((y) => y.type.startsWith('image/')); if (f) { e.preventDefault(); e.stopPropagation(); take(f); } });
    }
    const run = {
      send: make(x, {}, 'Returned to the manager. It starts when this business is next in line.'),
      again: make(x, {}, 'Trying again. It carries on where it stopped.'),
      anyway: make(x, { skipManager: true }, 'Carrying on with it as it is.'),
      rule: (b) => act(b, () => api('addRule', { text: draft(x).rule.trim(), id: x.id }), RULED).then((r) => { if (r) { draft(x).rule = ''; redraw(); } }),
      unlogo: () => { draft(x).logo = null; redraw(); },
      at: (b) => { const d = draft(x); d.at = Number(b.dataset.at) || 0; q('[data-video]').innerHTML = frame(x, d.at); for (const o of box.querySelectorAll('[data-do="at"]')) o.setAttribute('aria-pressed', String(o === b)); },
      look: () => openDrawer(x),
      dismiss: (b) => act(b, () => api('dismissAlert', { kind: x.kind, id: x.id }), 'Put away.').then((r) => { if (r) redraw(); }),
      reject: (b) => { if (confirm(`Reject ${x.business}? It leaves the list.`)) act(b, () => api('saveProspect', { id: x.id, patch: { stage: 'gone' } }), 'Rejected.').then((r) => { if (r) redraw(); }); },
    };
    on(box, '[data-do]', (b) => run[b.dataset.do](b));
  }
  on(el, '[data-al-all]', () => { showAll = true; redraw(); });
}
