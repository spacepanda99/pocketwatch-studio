// Factory > Quest > quick review (the user, 2026-12-29: "I'm going to need this quick review screen in Quest", Problematic too). One screen a business:
// its logo on the van the way the ad will show it (quest-preview.js), why it was stopped, what the voice will call it, and how it can be reached.
// Approve, Make ad and Reject are the client panel's own (quest-actions.js). Approving spends nothing: it waits in the Cauldron, so Undo can take it back.
// There is no voice to play here, because none is recorded before the ad is made, and a sample would be a paid call.
import { AHEAD, FIRST_LOOK, esc, openShell, seen } from './review-shell.js?v=2';
import { fit, onVan, picture } from './quest-preview.js?v=1';
const CHECKS = 20, BETWEEN = 3000;   // the factory PC sends a logo within seconds; look for it for a minute

// The words the name check worried about, only the ones that are really in the name ("Zachow — uncommon surname" gives Zachow).
export function worriedWords(reason, name) { const has = new Set(String(name || '').toLowerCase().split(/[^\p{L}\p{N}]+/u)); return String(reason || '').split(' — ')[0].split(',').map((w) => w.trim()).filter((w) => w && w.length < 40 && w.toLowerCase().split(/[^\p{L}\p{N}]+/u).some((x) => x && has.has(x))); }
// Why this business needs a look, in words. p: the business, x: its row in the queue.
export function reasons({ p, x, busy, last, why }) {
  const out = [], r = x.item && x.item.reason, words = worriedWords(r, p.business), note = String(r || '').split(' — ')[1] || '';
  if (busy) out.push('The factory is working on this one now.');
  if (x.mode === 'names') out.push(words.length ? `The voice may say ${words.map((w) => `"${w}"`).join(' and ')} wrong${note ? `: ${note.replace(/\.$/, '')}` : ''}.` : `Stopped on its name${r ? `: ${r}` : ''}.`);
  else if (x.mode === 'logo') out.push(`Stopped on its logo: ${(r || 'no usable logo').replace(/^Logo /, '').replace(/^./, (c) => c.toLowerCase())}.`);
  else if (x.mode) out.push(`Stopped earlier: ${r || 'not said'}.`);
  if (x.mode !== 'logo' && !p.canMake) out.push(`The logo isn't approved yet${why ? `: ${why.replace(/^Logo /, '').replace(/^./, (c) => c.toLowerCase())}` : ''}.`);
  if (!busy && last && last.status === 'failed') out.push(`The last try failed: ${String(last.error || 'no reason given').slice(0, 220)}`);
  return out;
}

// items: [{ id, name, item?, mode?, add? }] in order. item, mode and add are there when it was turned down (see openQueue in admin.js).
export function openQuest({ api, actions, toast, errText, toPng, plainName, cleanSay, web, why, cue, details, items, title, closed }) {
  const queue = [...items], done = [], waits = new Set(), cards = new Map(); let turned = null, now = null, over = false, n = { made: 0, no: 0, skip: 0 }, waiting = null;
  const { root, $, deck, foot, big, undoFor } = openShell({ label: title, gone: leave, escape: () => { if (big.hidden && !root.querySelector('.pwq-pic.big')) return false; shut(); return true; } });
  root.classList.add('quest');

  // ---- one business
  function build(x) {
    if (cards.has(x.id)) return cards.get(x.id);
    const el = document.createElement('section'), c = { x, el, p: null, seenAt: 0, logo: 'wait', fit: null, blob: null, png: null, bad: '' }; cards.set(x.id, c); el.className = 'pwq-card'; el.inert = true;
    el.innerHTML = `<div class="pwq-name"><h2>${esc(x.name || x.id)}</h2><p><a href="https://${esc(x.id)}" target="_blank" rel="noopener noreferrer">${esc(x.id)}</a> <i class="ab"></i></p><button class="pwo-btn" data-q="details">Details</button></div><div class="pwq-notes" role="status"></div>
      <div class="pwq-pics q"><button class="pwq-pic end" data-pic="end" aria-label="The last card of the ad, larger"><span class="fr"></span><span class="wait">Loading the logo</span></button><button class="pwq-pic plate" data-pic="plate" aria-label="The logo, larger"><span class="fr"></span></button><dl class="pwq-facts"></dl></div>
      <div class="pwq-call"><label>Voice says<input data-in="friendly" maxlength="120" autocomplete="off"></label><label>Said like<input data-in="say" maxlength="300" autocomplete="off" placeholder="Only if it's unusual"></label></div>`;
    deck.append(el); c.ready = load(c); return c;
  }
  async function load(c) {
    const { x } = c;
    try {
      if (x.item && !x.item.added) { await api('addProspects', { items: [x.add] }); x.item.added = true; }
      const d = await api('getProspect', { id: x.id }); c.p = d.prospect; c.last = d.jobs[0]; c.busy = d.jobs.find((j) => j.status === 'queued' || j.status === 'running');
      c.friendly = x.friendly ?? (c.p.friendlyName || plainName(c.p.business)); c.say = x.say ?? (c.p.say || (x.mode === 'names' ? worriedWords(x.item.reason, c.p.business).map((w) => w + ' = ').join(', ') : ''));
      $('[data-in="friendly"]', c.el).value = c.friendly; $('[data-in="say"]', c.el).value = c.say; facts(c); if (now === c) paint();
      await loadLogo(c);
    } catch (e) { c.bad = errText(e); c.logo = 'bad'; } finally { c.settled = true; if (now === c) paint(); }
  }
  async function loadLogo(c) {
    if (c.x.png) return useLogo(c, c.x.png, true);   // pasted here, then skipped or taken back
    for (let i = 0; !web(c.p.logoUrl) && c.p.logoWanted && i < CHECKS; i++) { await new Promise((r) => setTimeout(r, BETWEEN)); if (over || !cards.has(c.x.id)) return; if (c.png) return; c.p = { ...c.p, ...pick((await api('getProspect', { id: c.x.id })).prospect) }; }
    if (!web(c.p.logoUrl)) { c.logo = c.p.logoWanted ? 'late' : 'none'; return; }
    try { const r = await fetch(c.p.logoUrl); if (!r.ok) throw new Error('logo ' + r.status); let blob = await r.blob(); if (/svg/.test(blob.type) || /\.svg\?/i.test(c.p.logoUrl)) blob = await flat(blob); c.blob = blob; } catch { return plain(c); }
    // a logo the factory turned down is only used if you say so: then it goes in like a pasted one, and is shown as it would go in
    if (c.p.canMake) return useLogo(c, { url: URL.createObjectURL(c.blob) }, false);
    return useLogo(c, await toPng(c.blob), false);
  }
  const pick = ({ logoUrl, logoWanted, logoMissing, canMake, logoColors }) => ({ logoUrl: logoUrl || '', logoWanted: !!logoWanted, logoMissing: !!logoMissing, canMake: !!canMake, logoColors });
  // a drawing (SVG) becomes a picture, so it can be drawn on the van and pasted
  async function flat(blob) { const im = await picture(URL.createObjectURL(blob.type ? blob : new Blob([blob], { type: 'image/svg+xml' }))), w = im.naturalWidth || 900, h = im.naturalHeight || 375, k = 900 / Math.max(w, h), c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return new Promise((ok) => c.toBlob(ok, 'image/png')); }
  // the picture can be shown but not read: show it as it is
  async function plain(c) { try { const im = await picture(c.p.logoUrl); im.alt = ''; put(c, 'plate', im); im.className = 'raw'; $('[data-pic="end"]', c.el).hidden = true; $('[data-pic="plate"]', c.el).classList.add('on'); c.logo = c.p.canMake ? 'ok' : 'unread'; } catch { c.logo = 'bad'; } }
  const put = (c, k, node) => { const b = $(`[data-pic="${k}"]`, c.el); $('.fr', b).replaceChildren(node); b.classList.add('on'); };
  // logo: { url, b64? }. mine: you gave it, so it is saved with Approve
  async function useLogo(c, logo, mine) {
    c.fit = fit(await picture(logo.url)); c.png = logo.b64 ? logo : null; c.mine = mine; if (mine) c.x.png = logo;
    await draw(c); c.logo = 'ok';
  }
  async function draw(c) {
    if (!c.fit) return; const plate = $('[data-pic="plate"]', c.el), own = document.createElement('canvas'); own.width = c.fit.c.width; own.height = c.fit.c.height; own.getContext('2d').drawImage(c.fit.c, 0, 0); put(c, 'plate', own); $('.fr', plate).style.background = c.fit.plate;
    const van = /plumb/.test(c.p.category || ''); $('[data-pic="end"]', c.el).hidden = !van; if (van) put(c, 'end', await onVan(c.fit, { name: c.p.business, phone: c.p.phone, website: c.p.domain || c.x.id }));
  }
  function facts(c) {
    const p = c.p, how = p.email ? ['Email', p.email] : web(p.contactForm) ? ['Form', 'Form on their site'] : ['No contact', 'No email or form yet']; c.reach = how[0];
    $('.ab', c.el).textContent = how[0]; $('.ab', c.el).className = 'ab' + (p.email ? ' mail' : web(p.contactForm) ? ' form' : ' none'); $('h2', c.el).textContent = p.business || c.x.id;
    $('.pwq-facts', c.el).innerHTML = [['Number', p.phone || 'None on file'], ['Where', [p.city, p.state].filter(Boolean).join(', ')], [p.email ? 'Email' : 'Contact', how[1]], ['Reviews', p.reviews ? `${p.reviews}${p.rating ? `, ${p.rating} stars` : ''}` : '']].filter(([, v]) => v).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');
  }
  const drop = (c) => { if (c) { cards.delete(c.x.id); c.el.remove(); } };

  // ---- what is on the screen
  function paint() {
    $('[data-count]').textContent = now ? `${queue.length.toLocaleString()} to go${waiting ? ` · ${waiting.queued} in the Cauldron` : ''}` : ''; const l = done.at(-1); undoFor(l && `${l.what} ${l.x.name}`);
    if (!now) return; const c = now, p = c.p, notes = c.bad ? [c.bad] : p ? reasons({ p, x: c.x, busy: c.busy, last: c.last, why: why(c.x) }) : [];
    if (p && c.reach === 'No contact') notes.push('No email or form yet, so the ad couldn\'t be sent.');
    if (c.logo === 'late') notes.push('The factory PC hasn\'t sent the logo. Is it on?'); if (c.logo === 'none') notes.push('There is no logo on file. Add one under Fix.'); if (c.logo === 'bad' && !c.bad) notes.push('The logo didn\'t load. Look under Details.'); if (c.logo === 'unread') notes.push('This logo can\'t be used as it is. Add one under Fix.');
    if (c.fit && Math.max(c.fit.w0, c.fit.h0) < 160) notes.push(`The logo is a small picture, ${c.fit.w0} by ${c.fit.h0}, so it may look soft.`);
    $('.pwq-notes', c.el).innerHTML = notes.map((t) => `<p class="pwo-warn">${esc(t)}</p>`).join('') || (p ? '<p class="pwo-ok">The name and logo passed the checks</p>' : '<p class="soft">Loading</p>');
    const wait = $('.pwq-pic.end .wait', c.el); wait.textContent = c.logo === 'wait' ? (p ? 'Waiting for the logo' : 'Loading') : 'No logo to show';
    const ok = p && !c.busy && c.logo === 'ok'; if (foot.dataset.mode === 'busy') return;
    foot.innerHTML = `${whyHtml()}<div class="pwq-acts q"><button class="pwo-btn no" data-q="reject"${p && !c.busy ? '' : ' disabled'}>Reject</button><button class="pwo-btn" data-q="fix"${p ? '' : ' disabled'}>Fix</button><button class="pwo-btn" data-q="skip">Skip</button><button class="pwo-btn go" data-q="yes"${ok ? '' : ' disabled'}>${ok ? (!p.canMake ? 'Use this logo' : p.composite ? 'Remake ad' : c.x.item ? 'Approve' : 'Make ad') : c.busy ? 'Being made' : c.logo === 'wait' ? 'Loading' : 'Needs a logo'}</button></div>`;
  }
  function show() {
    shut(); const x = queue[0]; for (const c of [...cards.values()]) if (!queue.slice(0, AHEAD + 2).includes(c.x)) drop(c);
    if (!x) { now = null; return end(); }
    now = build(x); for (const c of cards.values()) { c.el.classList.toggle('now', c === now); c.el.inert = c !== now; } seen(now); paint(); for (const y of queue.slice(1, AHEAD + 2)) build(y);
  }
  function end() {
    paint(); foot.innerHTML = whyHtml(); deck.innerHTML = `<section class="pwq-card now pwq-end"><h2>That's the whole queue</h2><p>${n.made} approved, ${n.no} rejected${n.skip ? `, ${n.skip} skipped` : ''}.${waiting ? ` ${waiting.queued} wait in the Cauldron. ${waiting.queued >= waiting.size ? 'Abracadabra is ready.' : `Abracadabra lights up at ${waiting.size}.`}` : ''}</p><button class="pwo-btn go" data-q="close">Back to the Quest</button></section>`;
  }

  // ---- why you turned one down: one tap if you like, above the buttons so they stay where they are. It goes when you decide the next one.
  const WHYS = ['The logo', 'The name', 'Not our kind of business', 'Something else'];
  const whyHtml = () => (turned ? `<div class="pwq-why"><p>Why not ${esc(turned.x.name)}?</p><div class="pwq-fix">${WHYS.map((t) => `<button class="pwo-chip" data-q="because">${t}</button>`).join('')}</div></div>` : '');
  const because = (b) => { const r = turned; if (!r) return; turned = null; b.closest('.pwq-why').remove(); r.saved.then(() => done.includes(r) && noted(r, 'reject', [b.textContent])); };
  // kept with your other answers (noteQuest), one after the other so the last one stands; it never holds up or undoes the answer itself
  const noted = (r, answer, reasons = []) => { const p = r.note = (r.note || Promise.resolve()).then(() => api('noteQuest', { id: r.x.id, answer, reasons })).catch(() => {}).finally(() => waits.delete(p)); waits.add(p); };

  // ---- deciding. The next one shows at once and the answer is saved behind it. If saving fails, this one comes back to the front.
  let tapAt = 0;   // when the finger went down, not when a slow phone got to it
  const fresh = () => tapAt - now.seenAt < FIRST_LOOK;
  const again = (x) => { if (over || queue.includes(x)) return; queue.unshift(x); drop(cards.get(x.id)); if (!now) deck.innerHTML = ''; show(); };
  function decide(what, key, work, back) {
    const c = now, { x } = c, rec = { x, what }; queue.shift(); done.push(rec); n[key]++; turned = key === 'no' ? rec : null;
    const p = work(c).then((r) => { rec.was = r; noted(rec, key === 'no' ? 'reject' : 'approve'); if (r && r.size) { waiting = r; now ? paint() : end(); } }).catch((e) => { const i = done.indexOf(rec); if (i >= 0) done.splice(i, 1); if (turned === rec) turned = null; n[key]--; toast(`${x.name}: ${errText(e)}`, true); again(x); }).finally(() => waits.delete(p));
    waits.add(p); rec.saved = p; rec.back = async () => { await back(c, rec.was); n[key]--; }; show();
  }
  const typed = (c) => { const friendly = $('[data-in="friendly"]', c.el).value.trim(), say = cleanSay($('[data-in="say"]', c.el).value); return { friendly: [plainName(c.p.business), c.p.business].includes(friendly) ? '' : friendly, say }; };
  function yes() {
    const c = now; if (!c || !c.p || c.busy || c.logo !== 'ok' || fresh()) return; const { p, x } = c, t = typed(c), id = x.id, was = { stage: p.stage, status: x.item && x.item.status, noted: x.mode === 'names' && !!t.say && t.say !== (p.say || '') };
    const patch = t.friendly === (p.friendlyName || '') ? {} : { friendlyName: t.friendly }, png = c.png && (c.mine || !p.canMake) ? c.png.b64 : null, saveSay = async () => { if (t.say !== (p.say || '')) await api('savePronunciation', { id, say: t.say }); return t.say; };
    cue('approve'); decide('approving', 'made', () => (x.item ? actions.approve({ id, p, item: x.item, mode: x.mode, patch, saveSay, png }) : actions.make({ id, p, patch, saveSay, png })), () => actions.unqueue({ id, p, item: x.item, was }));
  }
  function no() {
    const c = now; if (!c || !c.p || c.busy || fresh()) return; const { p, x } = c, id = x.id, { say } = typed(c); cue('reject');
    decide('rejecting', 'no', () => (x.item ? actions.reject({ id, p, item: x.item, mode: x.mode, say }) : actions.drop({ id })), (_, was) => (x.item ? actions.unreject({ id, item: x.item, was }) : actions.undrop({ id, p })));
  }
  let undoing = false;
  async function undo() {
    const r = done.at(-1); if (!r || undoing) return; undoing = true;
    try { await r.saved; if (!done.includes(r)) return; await r.back(); noted(r, 'undone'); if (turned === r) turned = null; done.splice(done.indexOf(r), 1); if (waiting && r.what === 'approving') waiting.queued--; again(r.x); } catch (e) { toast(errText(e), true); } finally { undoing = false; }
  }

  // ---- fixing: what is wrong on file, or another logo
  const FIELDS = [['business', 'Name on the ad', 120], ['phone', 'Number', 30], ['email', 'Email', 120], ['contactForm', 'Contact form address', 300], ['specialInstructions', 'Special instructions for the factory', 1000]];
  function fix() {
    const c = now; big.hidden = false; big.innerHTML = `<form class="pwq-sheet"><h2>${esc(c.p.business)}</h2><div class="pwo-row"><button type="button" class="pwo-btn" data-q="paste">Paste a logo</button><label class="pwo-btn">Choose a picture<input type="file" accept="image/*" hidden data-file></label></div>
      ${FIELDS.map(([k, label, max]) => `<label>${label}${k === 'specialInstructions' ? `<textarea name="${k}" maxlength="${max}" rows="3">${esc(c.p[k])}</textarea>` : `<input name="${k}" maxlength="${max}" autocomplete="off"${k === 'phone' ? ' inputmode="tel"' : k === 'email' ? ' inputmode="email"' : ''} value="${esc(c.p[k])}">`}</label>`).join('')}</form><div class="pwq-acts"><button class="pwo-btn" data-q="shut">Never mind</button><button class="pwo-btn go" data-q="save">Save</button></div>`;
    $('[data-file]', big).onchange = (e) => e.target.files[0] && newLogo(e.target.files[0]); $('form', big).onsubmit = (e) => { e.preventDefault(); save($('[data-q="save"]', big)); };
  }
  async function save(b) {
    const c = now, f = $('form', big), patch = {}; for (const [k] of FIELDS) { const v = f.elements[k].value.trim(); if (v !== String(c.p[k] || '').trim()) patch[k] = v; }
    if (Object.keys(patch).length) { b.disabled = true; try { await api('saveProspect', { id: c.x.id, patch }); } catch (e) { b.disabled = false; return toast(errText(e), true); } const own = $('[data-in="friendly"]', c.el), follows = own.value.trim() === plainName(c.p.business); Object.assign(c.p, patch); if (follows) own.value = plainName(c.p.business); c.x.name = c.p.business; facts(c); await draw(c).catch(() => {}); toast('Saved.'); }
    shut(); if (now) paint();
  }
  async function newLogo(blob) { const c = now; if (!c || !c.p) return; try { const logo = await toPng(blob); await useLogo(c, logo, true); shut(); paint(); toast('This logo is used when you approve.'); } catch { toast('That picture could not be read. Try another one.', true); } }
  async function paste() { try { for (const it of await navigator.clipboard.read()) { const t = it.types.find((y) => y.startsWith('image/')); if (t) return newLogo(await it.getType(t)); } toast('There is no picture on the clipboard. Copy the logo first.', true); } catch { toast('The browser would not read the clipboard. Use Choose a picture instead.', true); } }
  function shut() { for (const p of root.querySelectorAll('.pwq-pic.big')) p.classList.remove('big'); big.hidden = true; big.innerHTML = ''; }

  const DO = { close: () => history.back(), undo, reject: no, yes, skip: () => { if (fresh()) return; const x = queue.shift(), c = now; if (c.p) { x.friendly = $('[data-in="friendly"]', c.el).value; x.say = $('[data-in="say"]', c.el).value; } n.skip++; turned = null; cue('next'); show(); }, fix, save, shut, paste, because, details: () => { const rest = queue.map((x) => x.id); after = () => details(rest); history.back(); } };
  let after = null;
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-q],[data-pic]'); if (!b || b.disabled) return;
    if (b.dataset.pic) { const on = b.classList.contains('big'); shut(); if (!on && b.classList.contains('on')) b.classList.add('big'); return; }
    tapAt = e.timeStamp; DO[b.dataset.q](b);
  });
  const pasted = (e) => { const f = [...(e.clipboardData?.files || [])].find((y) => y.type.startsWith('image/')); if (f && now) { e.preventDefault(); newLogo(f); } }; document.addEventListener('paste', pasted);
  async function leave() { over = true; document.removeEventListener('paste', pasted); await Promise.all([...waits]); after ? after() : closed({ ...n }); }
  show();
}
