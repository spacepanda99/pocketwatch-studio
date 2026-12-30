// Factory > Owl Tower. Finished commercials wait here until you have watched them. Looks good lets the business be written to: by its contact form
// (the Pocket Watch Forms app on the phone) or by the regular emails. Quick review does the same one screen at a time (tower-review.js). The rules and the contact record are on the server (functions/pw-forms.js).
import { showLearned } from './learned.js?v=1';
const APP = 'studio.pocketwatch.forms';
const S = { open: '', remake: '', all: {} };   // stays while you look at other tabs

export async function mountTower(el, { esc, toast, act, api, on, when, pageUrl, openBusiness, errText }) {
  const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`, phone = /Android/i.test(navigator.userAgent), typed = new Map();   // typed: notes changed but not saved
  let d = await api('listTower');
  // On the phone their website opens in the forms app, with a pass for this one business. The page itself opens if the app isn't there.
  const siteLink = (x) => (phone && x.pass ? `intent://open?d=${encodeURIComponent(x.id)}&t=${encodeURIComponent(x.pass)}#Intent;scheme=pwforms;package=${APP};S.browser_fallback_url=${encodeURIComponent(x.site)};end` : x.site);
  const outside = phone ? '' : ' target="_blank" rel="noopener noreferrer"';
  const row = (x, side, inside) => `<article><button data-open="${esc(x.id)}" aria-expanded="${S.open === x.id}"><span><b>${esc(x.business)}</b><span class="soft small">${esc([x.city, x.id].filter(Boolean).join(' · '))}</span></span><span class="n">${side}</span></button>${S.open === x.id ? `<div class="in">${inside(x)}</div>` : ''}</article>`;
  const list = (key, items, side, inside, none) => {
    const shown = S.all[key] ? items : items.slice(0, 12);
    return items.length ? `<div class="pwo-mails">${shown.map((x) => row(x, side(x), inside)).join('')}</div>${items.length > shown.length ? `<button class="pwo-btn" data-all="${key}">Show all ${items.length}</button>` : ''}` : `<p class="soft">${none}</p>`;
  };
  const check = (x) => `${x.trouble ? `<p class="pwo-warn">The last remake stopped: ${esc(x.trouble)} These are the earlier commercials.</p>` : ''}
    <iframe src="${esc(pageUrl(x.slug))}" title="${esc(x.business)}: their page" allow="autoplay; fullscreen" allowfullscreen></iframe>
    ${S.remake === x.id ? `<label>What should change?<textarea data-say rows="3" maxlength="600" placeholder="The logo is too small at the end"></textarea></label>
      <p class="soft small">Making it again costs a few cents.</p><div class="pwo-row"><button class="pwo-btn go" data-do="remake">Send to the factory</button><button class="pwo-btn" data-do="keep">Never mind</button></div>`
    : `<div class="pwo-row"><button class="pwo-btn go" data-do="good">Looks good</button><button class="pwo-btn" data-do="ask">Remake</button><button class="pwo-link away" data-do="details">Details</button></div>`}`;
  const ready = (x) => { const form = x.how === 'form'; return `
    <div class="pwo-row"><a class="pwo-btn go" href="${esc(siteLink(x))}"${outside}>${phone ? 'Open their website in Forms' : 'Open their website'}</a>${form && x.form && !phone ? `<a class="pwo-btn" href="${esc(x.form)}" target="_blank" rel="noopener noreferrer">Open their form</a>` : ''}
      ${form ? (x.email ? '<button class="pwo-btn" data-do="email">Email instead</button>' : '') : '<button class="pwo-btn" data-do="write">Write the email</button><button class="pwo-btn" data-do="form">Use their form</button>'}</div>
    <p class="soft small">${phone ? 'In the app, go to their contact form and press Fill. That records the pitch.' : 'The forms app is on your phone. From here, copy the note into their form, then press I sent the form.'} ${form ? (x.email ? 'One follow-up email goes 3 days later.' : 'There is no email address, so there is no follow-up.') : 'If you do nothing here, the regular emails write to them.'}</p>
    <label>Note for the form${x.ownNote ? ', changed for this business' : ''}<textarea data-note>${esc(typed.has(x.id) ? typed.get(x.id) : x.note)}</textarea></label>
    <div class="pwo-row"><button class="pwo-btn" data-do="note"${typed.has(x.id) ? '' : ' disabled'}>Save the note</button>${x.ownNote ? '<button class="pwo-btn" data-do="standard">Use the standard note</button>' : ''}${phone ? '' : '<button class="pwo-btn" data-do="copy">Copy</button><button class="pwo-btn" data-do="sent">I sent the form</button>'}</div>
    <div class="pwo-row"><button class="pwo-link" data-do="again">Watch the commercials again</button><button class="pwo-link" data-do="stop">They asked us to stop</button><button class="pwo-link away" data-do="details">Details</button></div>`; };
  const sent = (x) => `<p>${x.followUp ? `The follow-up email is due ${esc(when(x.followUp))}.` : 'No follow-up is planned.'}</p><div class="pwo-row">${x.canUndo ? '<button class="pwo-btn" data-do="undo">Undo, it wasn\'t sent</button>' : '<span class="soft small">This can\'t be undone any more, because something has happened since.</span>'}<button class="pwo-link" data-do="stop">They asked us to stop</button><button class="pwo-link away" data-do="details">Details</button></div>`;

  function paint() {
    const y = scrollY, quick = d.check.filter((x) => x.ads), all = [...d.check, ...d.ready, ...d.sent], byForm = d.ready.filter((x) => x.how === 'form').length;
    el.innerHTML = `<section class="pwo pwo-tower"><h1>The Owl Tower</h1><div data-learned></div>
      <div class="pwo-card pwo-pace"><b>${d.check.length ? `${plural(d.check.length, 'business', 'businesses')} to look at` : 'Nothing to look at'}</b><p>${d.ready.length ? `${plural(d.ready.length, 'business', 'businesses')} ready to pitch, ${byForm} by contact form.` : 'Nobody is ready to pitch yet.'}${d.making ? ` ${plural(d.making, 'more is', 'more are')} in the factory.` : ''} Nobody is written to before you press Looks good.</p>${quick.length ? `<button class="pwo-btn go" data-review>Quick review</button>` : ''}</div>
      ${d.missing.length ? `<p class="pwo-warn">Your ${esc(new Intl.ListFormat('en').format(d.missing))} ${d.missing.length === 1 ? 'is' : 'are'} not filled in yet, so forms that ask for ${d.missing.length === 1 ? 'it' : 'them'} stay partly empty. <a href="#settings">Add in Settings</a>.</p>` : ''}
      <h2>Watch the commercials</h2>${list('check', d.check, (x) => plural(x.videos, 'video'), check, 'Businesses land here when the factory finishes their commercials.')}
      <h2 data-ready>Ready to pitch</h2>${list('ready', d.ready, (x) => (x.how === 'form' ? '<i class="ab form">Form</i>' : 'Email'), ready, 'Businesses move here when you press Looks good.')}
      <h2>Pitched by form</h2>${list('sent', d.sent, (x) => esc(when(x.at)), sent, 'Forms you filled in the last 14 days show here, with Undo.')}
      ${d.full ? '<p class="soft small">Only the first 400 of each kind are shown.</p>' : ''}</section>`;
    showLearned(el.querySelector('[data-learned]'), { api, toast, errText });
    on(el, '[data-review]', (b) => review(b, quick));
    const at = (b) => all.find((x) => x.id === b.closest('article').querySelector('[data-open]').dataset.open);
    on(el, '[data-open]', (b) => { S.open = S.open === b.dataset.open ? '' : b.dataset.open; S.remake = ''; paint(); });
    on(el, '[data-all]', (b) => { S.all[b.dataset.all] = true; paint(); });
    on(el, '[data-note]', (t) => { typed.set(at(t).id, t.value); el.querySelector('[data-do="note"]').disabled = false; }, 'input');
    const run = (b, x, action, data, done, next) => act(b, () => api(action, { id: x.id, ...data }), done).then((r) => { if (r) { if (next !== undefined) S.open = next; return reload(); } });
    const after = (x, items) => (items[items.indexOf(x) + 1] || {}).id || '';   // open the next one, so a row of them goes quickly
    const DO = {
      good: (b, x) => run(b, x, 'approveVideos', { live: x.live }, 'Ready to pitch.', after(x, d.check)),
      ask: (b, x) => { S.remake = x.id; paint(); }, keep: () => { S.remake = ''; paint(); },
      remake: (b, x) => { const message = el.querySelector('[data-say]').value.trim(); if (!message) return toast('Say what should change first.', true); return run(b, x, 'queueJob', { type: 'produce', paid: true, confirmPaid: true, redo: [], message, watched: true }, 'Sent to the factory. It comes back here when it is finished.', after(x, d.check)); },
      email: (b, x) => run(b, x, 'setTowerWay', { how: 'email' }, 'The regular emails will write to them.'), form: (b, x) => run(b, x, 'setTowerWay', { how: 'form' }, 'Their form goes first.'),
      note: (b, x) => run(b, x, 'saveFormNote', { note: typed.has(x.id) ? typed.get(x.id) : x.note }, 'Note saved.').then(() => typed.delete(x.id)).then(paint),
      standard: (b, x) => { typed.delete(x.id); return run(b, x, 'saveFormNote', { note: '' }, 'Back to the standard note.'); },
      copy: (b, x) => navigator.clipboard.writeText(typed.has(x.id) ? typed.get(x.id) : x.note).then(() => toast('Copied.'), () => toast('Couldn\'t copy.', true)),
      sent: (b, x) => confirm(`Record that you sent ${x.business} the form?`) && run(b, x, 'pitchForm', {}, 'Recorded.', after(x, d.ready)),
      again: (b, x) => run(b, x, 'unapproveVideos', {}, 'Back with the ones to look at.', x.id), undo: (b, x) => run(b, x, 'undoPitch', {}, 'Undone. They are ready to pitch again.', x.id),
      stop: (b, x) => confirm(`Never write to ${x.business} again, by email or by form?`) && run(b, x, 'stopContact', {}, 'They won\'t be written to again.', ''),
      details: (b, x) => openBusiness(x.id), write: (b, x) => openBusiness(x.id)
    };
    on(el, '[data-do]', (b) => DO[b.dataset.do](b, at(b)));
    scrollTo(0, y);
  }
  // Quick review: one screen a business (tower-review.js). The sound is unlocked inside this tap.
  async function review(b, items) {
    b.disabled = true; const R = await import('./tower-review.js?v=3').catch(() => null); b.disabled = false; if (!R) return toast('Quick review didn\'t load. Try again.', true);
    R.unlock(); R.openReview({ api, toast, errText, pageUrl, items, closed: async ({ approved }) => { S.open = ''; await reload(); if (approved && mine()) el.querySelector('[data-ready]').scrollIntoView(); } });
  }
  async function reload() { const fresh = await api('listTower').catch(() => null); if (fresh && mine()) { d = fresh; paint(); } }
  const token = {}; el._tower = token; const mine = () => el.isConnected && el._tower === token && location.hash.startsWith('#tower');
  // back from the forms app: show what it recorded, unless a note is being typed
  const back = () => { if (!mine()) return document.removeEventListener('visibilitychange', back); if (!document.hidden && !typed.size && !S.remake && !el.querySelector('iframe') && !document.querySelector('.pwq')) reload(); };
  document.addEventListener('visibilitychange', back);
  paint();
}
