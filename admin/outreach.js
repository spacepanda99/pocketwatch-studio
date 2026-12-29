// Communication > Today, Campaigns, Replies, Health (the user, 2026-12-29): the email campaigns, all through the admin-only pwOutreach function
// (ProfilePilot functions/pw-outreach.js, rules in pw-outreach-core.js). TEST MODE: the only email this can send is a test to the user's own address.
const el$ = (s, e) => e.querySelector(s), all$ = (s, e) => [...e.querySelectorAll(s)];
const S = { open: '', all: false, to: '', look: '', emails: '', camp: '', words: '', more: 25, scene: 'good', reply: '', drafts: {} };   // kept while going between the screens
const DAY = (ms) => (ms ? new Date(ms).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '');
const ZONE = { 'America/New_York': 'Eastern', 'America/Chicago': 'Central', 'America/Denver': 'Mountain', 'America/Phoenix': 'Arizona', 'America/Los_Angeles': 'Pacific', 'America/Anchorage': 'Alaska', 'Pacific/Honolulu': 'Hawaii' };
const cents = (usd) => (usd < 0.01 && usd > 0 ? 'under 1 cent' : usd < 1 ? `${Math.round(usd * 100)} cents` : '$' + usd.toFixed(2));
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;

export async function mountOutreach(el, name, { call, esc, toast, act, openBusiness, editCampaign, runCampaign }) {
  el.classList.add('pwo');
  const on = (sel, fn, type = 'click') => all$(sel, el).forEach((x) => x.addEventListener(type, (e) => fn(x, e)));
  const checks = (list) => `<ul class="pwo-chk">${list.map((c) => `<li class="${c.ok ? '' : 'no'}">${esc(c.text)}</li>`).join('')}</ul>`;
  const paras = (parts) => { const out = []; for (const p of parts) (out[p.para] = out[p.para] || []).push(p.link ? `<u>${esc(p.text)}</u>` : esc(p.text)); return out.filter(Boolean).map((x) => `<p>${x.join('<br>')}</p>`).join(''); };
  const paper = (m) => `<div class="pwo-paper"><p class="sj">${esc(m.subject)}</p>${paras(m.parts)}<p class="ft">Pocket Watch Studio, your mailing address. Don't want these? <u>Unsubscribe</u></p></div>`;
  // The four emails of a campaign, one at a time: chips for 1 to 4, and for 2 to 4 the version for people who have watched. now: the one that goes out next.
  const DAYS = ['First day', '3 days later', '7 days later', '13 days later'], EMAILS = [0, 1, 2, 3];
  const picker = (n, watched) => `<div class="pwo-row pwo-chips" role="group" aria-label="Which email">${EMAILS.map((i) => `<button type="button" class="pwo-chip${i === n ? ' on' : ''}" data-n="${i}">Email ${i + 1}</button>`).join('')}</div>${n ? `<div class="pwo-row pwo-chips" role="group" aria-label="Which version"><button type="button" class="pwo-chip${watched ? '' : ' on'}" data-w="">Hasn't watched</button><button type="button" class="pwo-chip${watched ? ' on' : ''}" data-w="1">Watched</button></div>` : ''}`;
  // both versions side by side. link: true when this one goes out as saved, false when it goes out without the link
  const both = (e, link, mine) => { const a = link || e.watched ? e.full : e.text, b = link || e.watched ? e.text : e.full, same = e.text.text === e.full.text; return `<div class="pwo-two"><div><p class="which">${e.watched && !link ? 'With the link, because they already have it' : link ? 'Goes out as saved, with the link' : 'Goes out like this, text only'}</p>${paper(mine || a)}${a.checks.some((c) => !c.ok) ? checks(a.checks.filter((c) => !c.ok)) : '<p class="pwo-ok">Passes every wording check</p>'}</div>${same || e.watched ? '' : `<div><p class="which">${link ? 'Text only' : 'As saved, once links are on'}</p>${paper(b)}</div>`}</div>`; };
  const plate = (title, text, bad) => `<section class="pwo-plate${bad ? ' bad' : ''}"><img src="items/owl-familiar.webp" alt=""><div><b>${esc(title)}</b><span>${esc(text)}</span></div></section>`;
  const ab = (v) => `<i class="ab ${v}">${v}</i>`;
  const toPick = (list) => `<select data-to aria-label="Send the test to">${list.map((a) => `<option${a === S.to ? ' selected' : ''}>${esc(a)}</option>`).join('')}</select>`;
  const pace = (f) => {   // can the factory feed the ramp?
    if (!f.madeWeek) return `The factory finished no businesses in the last 7 days. Full speed needs about ${f.needWeek} a week.`;
    return `The factory finished ${plural(f.madeWeek, 'business', 'businesses')} in the last 7 days, about ${f.minutes} minutes each. Running nonstop it could make ${f.mostDay} a day. Full speed needs about ${f.needWeek} a week.`;
  };

  // Drawn again in place, with the keyboard still on the same button
  async function keep(draw) {
    const a = el.contains(document.activeElement) && document.activeElement, k = a && Object.keys(a.dataset)[0], v = k && a.dataset[k];
    await draw();
    if (k) all$(`[data-${k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())}]`, el).find((x) => x.dataset[k] === v)?.focus({ preventScroll: true });
  }
  const redraw = () => keep(show).catch((e) => toast(String(e.message || e), true));

  // ---------------------------------------------------------------- Today
  async function today() {
    const d = await call('getToday'), series = {}; let look = null;   // look: another email of the open business
    const fetchSeries = (id) => (id && !series[id] ? call('getSeries', { id }).then((x) => { series[id] = x; if (S.open === id) paint(); }, (e) => toast(e.message, true)) : null);
    const paint = () => keep(async () => {
    const list = [...d.asked, ...d.emails], go = d.emails.filter((m) => !m.skipped), shown = S.all ? list : list.slice(0, 8);
    if (!d.tests.includes(S.to)) S.to = d.tests[0] || '';
    const need = [!d.ready.address && 'your mailing address (Settings, Pitch email)', !d.ready.from && 'the Pocket Watch address (Settings, Pocket Watch email)'].filter(Boolean);
    const left = Object.entries(d.plan.left).sort((a, b) => b[1] - a[1]);
    el.innerHTML = `<h1>Today</h1>
      ${plate(list.length ? `${plural(go.length + d.asked.length, 'email')} lined up` : 'Nobody to write to yet', d.emails.length ? `Test mode: no business is written to. This is what day one of the ramp would send, ${plural(d.plan.followUps, 'follow-up')} and ${plural(d.plan.newOnes, 'new business', 'new businesses')}.` : 'Test mode: no business is written to. Businesses show up here once their commercials are finished and they have an email address.')}
      ${need.length ? `<p class="pwo-warn">Tests need ${esc(need.join(' and '))} first.</p>` : ''}
      <div class="pwo-card pwo-pace"><b>${d.factory.enough ? 'The factory keeps up' : 'The factory sets the pace'}</b><p>${esc(pace(d.factory))} ${plural(d.factory.waiting, 'finished business', 'finished businesses')} waiting now${d.factory.days != null ? `, ${d.factory.days < 1 ? 'less than a day' : 'about ' + plural(d.factory.days, 'day')} at full speed` : ''}.${d.factory.inTower ? ` ${plural(d.factory.inTower, 'more is', 'more are')} in <a href="#tower">the Owl Tower</a>, to be looked at or pitched by form.` : ''}</p></div>
      ${!d.running ? '<p class="pwo-warn">No campaign is running, so nobody new is lined up. <a href="#campaigns">Start one in Campaigns</a>.</p>' : d.noCampaign.map((x) => `<p class="pwo-warn">${esc(x.name)}: ${plural(x.n, 'finished business', 'finished businesses')} waiting, but no campaign is running for ${x.industry === 'other' ? 'them' : 'that industry'}. <a href="#campaigns">Add one</a>.</p>`).join('')}
      <form class="pwo-row" data-asked><label class="grow">They asked for it: website of someone who said yes on the phone<input name="site" placeholder="hallsplumbing.com" autocapitalize="off" autocomplete="off" spellcheck="false" required></label><button class="pwo-btn">Add</button></form>
      ${d.askedNot.map((x) => `<p class="pwo-warn">${esc(x.business)} asked for it, but can't be sent yet: ${esc(x.why)}. <button class="pwo-link" data-unask="${esc(x.id)}">Remove</button></p>`).join('')}
      <h2>The emails</h2>
      <p class="soft small">${d.links ? 'Links are on: emails go out as you saved them.' : 'Text only for now: the link in your campaign becomes a line asking them to reply for it. Turn links on in Health.'}</p>
      ${list.length ? `<div class="pwo-row"><label class="grow">Tests go to${toPick(d.tests)}</label><span class="soft small">${d.testsUsed} of ${d.testsMax} tests used today. AI rewording: ${d.ai.on ? `${cents(d.ai.usd) === '0 cents' ? 'nothing' : cents(d.ai.usd)} spent today, stops at ${cents(d.ai.cap)}` : 'off'}.</span></div>` : ''}
      <div class="pwo-mails">${shown.map((m) => { const o = S.open === m.id, x = o && series[m.id], n = x && look ? look.n : m.n, w = x && look ? look.w : m.watched, e = x && x.emails.find((y) => y.n === n && y.watched === (n > 0 && w)), due = n === m.n && (!n || w === m.watched), link = m.link; return `<article class="${m.skipped ? 'skip' : ''}"><button data-open="${esc(m.id)}" aria-expanded="${o}"><span><b>${esc(m.business)}</b><span class="soft small">${esc([m.city, m.industry, plural(m.ads, 'commercial')].filter(Boolean).join(' · '))}</span><span class="small">${m.campaign && !m.n ? ab(m.campaign.variant) : ''}${esc(m.subject)}</span></span><span class="n">${m.skipped ? 'Skipped' : m.lane === 'asked' ? 'Asked for it' : `${esc(m.label)}${m.watched ? '<small>watched</small>' : ''}`}</span></button>
        ${o ? `<div class="in">${m.campaign ? `<p class="small">Campaign <b>${esc(m.campaign.name)}</b>, in subject group ${ab(m.campaign.variant)} for all four emails</p>` : ''}${e ? picker(n, w) : ''}
          <p class="soft small">${due ? (m.lane === 'asked' ? `Next. It goes from the Pocket Watch address with the link, because they asked.` : `Next. It would go out between ${d.hours[0]} AM and ${d.hours[1] - 12} PM ${esc(ZONE[m.zone] || '')} time.`) : n < m.n ? 'This one is already out.' : `${DAYS[n]}, if they haven't answered or bought.`}${due && m.ai ? ' Reworded by AI from your campaign.' : ''}</p>${e ? both(e, link, due ? m : null) : paper(m)}
          <div class="pwo-row"><button class="pwo-btn go" data-test="${esc(m.id)}">Send me this one</button>${due && d.ai.on ? `<button class="pwo-btn" data-ai="${esc(m.id)}">${m.ai ? 'Reword again' : 'Reword with AI'}</button>` : ''}${due && m.ai ? `<button class="pwo-btn" data-mine="${esc(m.id)}">Use my words</button>` : ''}${m.lane === 'asked' ? `<button class="pwo-btn" data-unask="${esc(m.id)}">Remove</button>` : `<button class="pwo-btn" data-skip="${esc(m.id)}" data-now="${m.skipped ? 1 : ''}">${m.skipped ? 'Put back' : 'Skip today'}</button>`}<button class="pwo-link" data-biz="${esc(m.id)}">Open business</button></div></div>` : ''}</article>`; }).join('')}</div>
      ${list.length > 8 ? `<button class="pwo-btn" data-all>${S.all ? 'Show fewer' : `Show all ${list.length}`}</button>` : ''}
      ${left.length ? `<details class="pwo-card"><summary>Not on the list</summary><ul class="pwo-left">${left.map(([why, n]) => `<li><b>${n}</b> ${esc(why)}</li>`).join('')}</ul></details>` : ''}`;
    const put = (id, m) => { const i = d.emails.findIndex((x) => x.id === id), k = d.asked.findIndex((x) => x.id === id), row = i >= 0 ? d.emails : d.asked, j = i >= 0 ? i : k; row[j] = { ...row[j], ...m }; };
    on('[data-open]', (b) => { S.open = S.open === b.dataset.open ? '' : b.dataset.open; look = null; paint(); fetchSeries(S.open); });
    const cur = list.find((m) => m.id === S.open), at = () => look || { n: cur.n, w: cur.watched };
    on('[data-n]', (b) => { look = { n: Number(b.dataset.n), w: Number(b.dataset.n) === cur.n ? cur.watched : at().w }; paint(); }); on('[data-w]', (b) => { look = { n: at().n, w: !!b.dataset.w }; paint(); });
    on('[data-all]', () => { S.all = !S.all; paint(); });
    on('[data-to]', (x) => { S.to = x.value; }, 'change');
    on('[data-test]', (b) => act(b, () => call('sendTest', { id: b.dataset.test, n: at().n, watched: at().n > 0 && at().w, link: cur.link || (at().n > 0 && at().w), to: S.to })).then((r) => { if (r) { d.testsUsed++; toast(`Sent to ${r.to}. Reply to it, then look in Replies.`); } }));
    const change = (b, id, ai) => act(b, () => call('change', { id, ai })).then((r) => { if (!r) return; put(id, r); d.ai.usd += r.usd || 0; paint(); if (r.kept) toast(`Kept your own words: ${r.kept}.`); });
    on('[data-ai]', (b) => change(b, b.dataset.ai, true)); on('[data-mine]', (b) => change(b, b.dataset.mine, false));
    on('[data-skip]', (b) => act(b, () => call('skip', { id: b.dataset.skip, skip: !b.dataset.now })).then((r) => { if (r) { put(b.dataset.skip, { skipped: !b.dataset.now }); paint(); } }));
    on('[data-unask]', (b) => act(b, () => call('asked', { id: b.dataset.unask, undo: true })).then((r) => r && redraw()));
    on('[data-biz]', (b) => openBusiness(b.dataset.biz));
    el$('[data-asked]', el).onsubmit = (e) => { e.preventDefault(); act(el$('[data-asked] button', el), () => call('asked', { id: e.target.site.value })).then((r) => { if (r) { toast(`${r.business} is at the top of the list.`); redraw(); } }); };
    });
    await paint(); if ([...d.asked, ...d.emails].some((m) => m.id === S.open)) fetchSeries(S.open);
  }

  // ---------------------------------------------------------------- Campaigns
  const FORM = '<i class="ab form">Form</i>', STATUS = { waiting: 'Not emailed yet', sent: 'Emailed', replied: 'Replied', yes: 'Said yes', bought: 'Bought' };
  async function campaigns() {
    const shown4 = {}; let at4 = { n: 0, w: false };
    const d = await call('getCampaigns'), on1 = d.campaigns.filter((c) => c.running), ind = (id) => (d.industries.find((x) => x.id === id) || { name: 'Every industry' }).name, pc = (n, of) => (of ? ` <span class="soft">${(n / of * 100).toFixed(n && n / of < 0.1 ? 1 : 0)}%</span>` : '');
    if (S.camp && !d.campaigns.some((c) => c.id === S.camp)) S.camp = '';
    S.emails = '';
    const paint = () => keep(async () => {
      const q = S.words.trim().toLowerCase(), list = d.businesses.filter((b) => (!S.camp || b.campaignId === S.camp) && (!q || `${b.business} ${b.id} ${b.subject}`.toLowerCase().includes(q))), shown = list.slice(0, S.more);
      el.innerHTML = `<h1>Campaigns</h1>
        ${plate(on1.length ? `${plural(on1.length, 'campaign')} running` : 'No campaign running', on1.length ? 'Each new business gets a campaign for its industry by itself. It sends that campaign\'s four emails in order. Only email 1 has two subjects, and businesses take turns: A, B, A, B.' : 'New businesses wait until a campaign is running for their industry.')}
        <div class="pwo-row"><button class="pwo-btn go" data-new>New campaign</button></div>
        ${d.campaigns.map((c) => `<div class="pwo-card pwo-camp${c.running ? '' : ' off'}"><div class="pwo-row"><div class="grow"><b>${esc(c.name)}</b><span class="soft small">${esc(ind(c.industry))}${c.guessed && c.industry ? ', worked out from its words' : ''} · ${c.running ? 'Running' : 'Paused'}</span></div><button class="pwo-btn" data-edit="${esc(c.id)}">Edit</button><button class="pwo-btn" data-copy="${esc(c.id)}">Copy</button><button class="pwo-btn" data-run="${esc(c.id)}">${c.running ? 'Pause' : 'Run'}</button></div>
          ${['A', 'B'].map((v) => { const r = c.results[v]; return `<div class="subj"><p>${ab(v)}${esc((c.subjects || {})[v])}${c.verdict.winner === v ? ' <span class="yes">Ahead</span>' : ''}</p><dl>${[['Businesses', r.given], ['Emailed', r.sent], ['Replied', r.replied, 1], ['Said yes', r.yes, 1], ['Bought', r.bought, 1]].map(([k, n, p]) => `<div><dt>${k}</dt><dd>${n}${p ? pc(n, r.sent) : ''}</dd></div>`).join('')}</dl></div>`; }).join('')}
          ${c.forms.sent ? `<p class="small">${FORM}By contact form: ${plural(c.forms.sent, 'business', 'businesses')}, ${c.forms.replied} replied, ${c.forms.yes} said yes, ${c.forms.bought} bought. Not part of the A and B results.</p>` : ''}<p class="soft small">${esc(c.verdict.text)}</p><ol class="four"><li><b>Email 1</b> subject A or B</li>${c.mails.slice(1).map((m, i) => `<li><b>Email ${i + 2}</b> ${esc(m.subject)}</li>`).join('')}</ol>
          <button class="pwo-btn" data-four="${esc(c.id)}" aria-expanded="${S.emails === c.id}">${S.emails === c.id ? 'Hide the emails' : 'Read the four emails'}</button>${S.emails === c.id && shown4[c.id] ? `<div class="read"><p class="soft small">${shown4[c.id].real ? `Shown for ${esc(shown4[c.id].business)}, who has ${plural(shown4[c.id].ads, 'commercial')}.` : `An example with ${plural(shown4[c.id].ads, 'commercial')}.`}</p>${picker(at4.n, at4.w)}<p class="soft small">${DAYS[at4.n]}.${at4.n ? '' : ` Shown with subject ${ab('A')}`}</p>${both(shown4[c.id].emails.find((e) => e.n === at4.n && e.watched === (at4.n > 0 && at4.w)), shown4[c.id].links)}</div>` : ''}</div>`).join('') || '<div class="pwo-card"><p>No campaigns yet. A campaign is four emails for one industry, with two subjects to try on the first one.</p></div>'}
        <h2>Who got what</h2>
        ${d.businesses.length ? `<div class="pwo-row"><label class="grow">Campaign<select data-camp><option value="">All campaigns</option>${d.campaigns.map((c) => `<option value="${esc(c.id)}"${c.id === S.camp ? ' selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label><label class="grow">Find a business<input type="search" data-find value="${esc(S.words)}"></label></div>
        <div class="pwo-who">${shown.map((b) => `<button data-biz="${esc(b.id)}"><span><b>${esc(b.business)}</b><span class="soft small">${esc(b.city)}</span></span><span><span class="small">${esc(b.campaign)}</span><span class="small">${b.how === 'form' ? `${FORM}Contact form` : `${b.variant ? ab(b.variant) : ''}${esc(b.subject)}`}</span></span><span class="st ${b.status}">${b.how === 'form' && b.status === 'sent' ? (b.out > 1 ? 'Form, then 1 email' : 'Form sent') : `${STATUS[b.status]}${b.out > 1 && b.status === 'sent' ? ` ${b.out} of 4` : ''}`}${b.sentAt ? `<small class="soft">${DAY(b.sentAt)}</small>` : ''}</span></button>`).join('') || '<p class="soft">Nobody matches.</p>'}</div>
        ${list.length > S.more ? `<button class="pwo-btn" data-more>Show more (${list.length - S.more} left)</button>` : ''}${d.full ? '<p class="soft small">Counting the first 3,000 businesses.</p>' : ''}` : '<p class="soft">Nobody has a campaign yet. Businesses get theirs when they join the Today list.</p>'}`;
      const find = (id) => d.campaigns.find((c) => c.id === id);
      const four = async (id) => { if (!shown4[id]) shown4[id] = await call('preview', { campaign: find(id) }); };
      on('[data-four]', (b) => { const id = b.dataset.four; if (S.emails === id) { S.emails = ''; return paint(); } act(b, async () => { await four(id); return true; }).then((r) => { if (r) { S.emails = id; at4 = { n: 0, w: false }; paint(); } }); });
      on('[data-n]', (b) => { at4 = { ...at4, n: Number(b.dataset.n) }; paint(); }); on('[data-w]', (b) => { at4 = { ...at4, w: !!b.dataset.w }; paint(); });
      on('[data-new]', () => editCampaign(null)); on('[data-edit]', (b) => editCampaign(find(b.dataset.edit)));
      on('[data-copy]', (b) => { const c = find(b.dataset.copy); editCampaign({ ...c, id: '', assigned: 0, name: `${c.name} copy` }); });
      on('[data-run]', (b) => { const c = find(b.dataset.run); act(b, () => runCampaign(c.id, !c.running), c.running ? 'Paused. It gets no new businesses.' : 'Running.').then((r) => r && redraw()); });
      on('[data-camp]', (x) => { S.camp = x.value; S.more = 25; paint(); }, 'change'); on('[data-more]', () => { S.more += 50; paint(); }); on('[data-biz]', (b) => openBusiness(b.dataset.biz));
      on('[data-find]', (x) => { S.words = x.value; S.more = 25; const at = x.selectionStart; paint().then(() => el$('[data-find]', el).setSelectionRange(at, at)); }, 'input');
    });
    await paint();
  }

  // ---------------------------------------------------------------- Replies
  async function replies() {
    const d = await call('getReplies'), paint = () => keep(async () => {
    const r = d.replies.find((x) => x.message === S.reply) || d.replies[0];
    el.innerHTML = `<h1>Replies</h1><p class="soft">Answers to your test emails, sorted by what they say. Everything else in the mailbox is under Inbox.</p>
      ${d.problem ? `<p class="pwo-warn">${esc(d.problem)}</p>` : ''}
      ${r ? `<div class="pwo-two"><div>${d.replies.map((x) => `<button class="pwo-need ${x.sort}${x === r ? ' on' : ''}" data-reply="${esc(x.message)}"><span><b>${esc(x.business)}</b><span class="soft small">${esc(x.text.slice(0, 120))}</span></span><span class="small">${x.answered ? 'Answered' : esc(x.name)}</span></button>`).join('')}</div>
        <div class="pwo-card"><b>${esc(r.business)}</b><p class="soft small">Test reply from ${esc(r.from)}, ${DAY(r.at)}</p>${r.campaign ? `<p class="small">Campaign <b>${esc(r.campaign)}</b>, subject group ${ab(r.variant)}</p>` : ''}<p class="pwo-said">${esc(r.text)}</p>
        ${r.sort === 'yes' && r.next ? `<p class="soft small">${r.next.n > 0 ? `For a real business, email ${r.next.n + 1} of the campaign would follow on ${new Date(r.next.at).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}, with the link, unless they buy first.` : 'For a real business, no more emails would follow.'}</p>` : ''}${r.answered ? '<p class="pwo-ok">Answered</p>' : r.answer ? `<label>Your answer<textarea rows="11" data-answer>${esc(S.drafts[r.message] ?? r.answer)}</textarea></label>${r.needsWords ? '<p class="soft small">This one needs your own words.</p>' : ''}<div class="pwo-row"><button class="pwo-btn go" data-send>Send answer</button></div>`
          : ['stop', 'no'].includes(r.sort) ? '<p class="soft">For a real business, this puts their address on the stop list, and nobody writes to them again from Pocket Watch or ProfilePilot. In a test, nothing changes.</p>' : '<p class="soft">Nothing to answer.</p>'}</div></div>`
        : `<div class="pwo-card"><p>${d.tests ? 'No replies to your tests yet. Reply to one the way a business would, then come back.' : 'Send yourself a test from Today, reply to it the way a business would, and it shows up here.'}</p></div>`}
      ${d.forms.length ? `<h2>From the website</h2>${d.forms.map((f) => `<a class="pwo-need question" href="#inbox"><span><b>${esc(f.business || f.name)}</b><span class="soft small">${esc(f.text.slice(0, 160))}</span></span><span class="small">${DAY(f.at)}</span></a>`).join('')}` : ''}
      <div class="pwo-row"><button class="pwo-btn" data-again>Look again</button><a class="pwo-btn" href="#email">Open the inbox</a></div>`;
    on('[data-reply]', (b) => { S.reply = b.dataset.reply; paint(); }); on('[data-again]', () => redraw());
    on('[data-answer]', (t) => { S.drafts[r.message] = t.value; }, 'input');
    on('[data-send]', (b) => act(b, () => call('answer', { test: r.test, message: r.message, body: el$('[data-answer]', el).value })).then((x) => { if (x) { delete S.drafts[r.message]; toast('Answer sent to your test address.'); redraw(); } }));
    });
    await paint();
  }

  // ---------------------------------------------------------------- Health
  async function health() {
    const d = await call('getHealth'), s = d.settings;
    el.innerHTML = `<h1>Health</h1>
      ${plate(d.domains.length ? `${plural(d.mailboxes, 'mailbox', 'mailboxes')} connected` : 'No sending domains yet', d.domains.length ? 'Still in test mode: nothing goes to a business.' : 'The plan is 10 mailboxes on about four new domains. They get connected in step 2.')}
      <div class="pwo-card"><h2>The ramp</h2><label>What happens when<select data-scene>${d.scenes.map((x) => `<option value="${x.id}"${x.id === S.scene ? ' selected' : ''}>${esc(x.label)}</option>`).join('')}</select></label><div data-ramp></div></div>
      <div class="pwo-two"><div class="pwo-card"><h2>When a domain brakes</h2><table><tr><th>Signal</th><th>Holds</th><th>Rests ${s.restDays} days</th></tr>
        <tr><td>Addresses that bounce</td><td>${s.limits.bounce[0] * 100}%</td><td>${s.limits.bounce[1] * 100}%</td></tr><tr><td>Spam reports at Gmail</td><td>${+(s.limits.spam[0] * 100).toFixed(2)}%</td><td>${+(s.limits.spam[1] * 100).toFixed(2)}%</td></tr><tr><td>People asking to stop</td><td>${s.limits.stop[0] * 100}%</td><td>You decide</td></tr><tr><td>Weekly test, 3 inboxes</td><td>1 in spam</td><td>2 in spam</td></tr><tr><td>Major blocklist</td><td colspan="2">That domain stops</td></tr></table><p class="soft small">Each domain is judged by itself, so one bad one doesn't stop the rest. The spam numbers are Google's. The others are starting points.</p></div>
      <div class="pwo-card"><h2>Domain records</h2><table><tr><th>Domain</th><th>SPF</th><th>DMARC</th></tr>${d.records.map((r) => `<tr><td>${esc(r.name)}</td>${[r.spf, r.dmarc].map((x) => `<td>${x === null ? "Couldn't check" : x ? '<span class="yes">Set</span>' : '<span class="nope">Missing</span>'}</td>`).join('')}</tr>`).join('')}</table>
        <h2>Test addresses</h2><ul class="pwo-left">${d.tests.map((a) => `<li>${esc(a)}${(s.testAddresses || []).includes(a) ? ` <button class="pwo-link" data-rm="${esc(a)}">Remove</button>` : ''}</li>`).join('')}</ul><form class="pwo-row" data-addr><label class="grow">Add one of your own, like a Gmail, Outlook or Yahoo<input name="email" type="email" required></label><button class="pwo-btn">Add</button></form></div></div>
      <form class="pwo-card" data-settings><h2>Settings</h2><div class="pwo-set"><label>Emails a day, week by week<input name="ramp" value="${s.ramp.join(', ')}" inputmode="numeric"></label><label>Quiet days before the first email<input name="quietDays" type="number" min="7" max="60" value="${s.quietDays}"></label><label>Most a day from one mailbox<input name="mailboxMax" type="number" min="1" max="50" value="${s.mailboxMax}"></label><label>AI rewording stops at, dollars a day<input name="aiDailyUsd" type="number" min="0" max="2" step="0.01" value="${s.aiDailyUsd}"></label></div>
        <label class="check"><input type="checkbox" name="aiOn"${s.aiOn ? ' checked' : ''}> AI may reword each email a little (about ${(d.ai.each * 100).toFixed(2)} cents each)</label>
        <label class="check"><input type="checkbox" name="allowLater"${s.allowLater ? ' checked' : ''}> Keep climbing to 300 a day after that</label>
        <label class="check"><input type="checkbox" name="weekdaysOnly"${s.weekdaysOnly ? ' checked' : ''}> Weekdays only</label>
        <label class="check"><input type="checkbox" name="linkPhase"${s.linkPhase ? ' checked' : ''}> Links are on: campaign emails go out as saved. Off: they ask for a reply instead</label>
        <label>Those links open on<select name="linkHome"><option value="studio"${s.linkHome === 'studio' ? ' selected' : ''}>pocketwatch.studio</option><option value="cousin"${s.linkHome === 'cousin' ? ' selected' : ''}>The sending domain</option></select></label><p class="soft small">Someone who says yes always gets their pocketwatch.studio page.</p>
        <div class="pwo-row"><button class="pwo-btn go">Save</button></div></form>`;
    const ramp = () => {
      const x = d.scenes.find((y) => y.id === S.scene) || d.scenes[0], top = Math.max(...x.weeks.map((w) => w.total), 1), trouble = x.weeks.flatMap((w, i) => w.domains.filter((k, j) => k.state !== 'ok' && (!i || x.weeks[i - 1].domains[j].state === 'ok')).map((k) => `Week ${w.week}: ${k.name} ${k.state === 'stopped' ? 'stops' : 'rests'}, ${k.why}. The others keep going.`));
      el$('[data-ramp]', el).innerHTML = `<div class="pwo-ramp">${x.weeks.map((w) => `<div${w.quiet ? ' class="quiet"' : ''}><span>${w.quiet ? '' : w.total}</span><i style="height:${w.total / top * 110}px"></i><small>${w.quiet ? 'Quiet' : 'Wk ' + w.week}</small></div>`).join('')}</div><p class="soft small">Emails a day, week by week, all mailboxes together. ${esc(trouble.join(' ') || 'It moves up after each clean week, and skips a step when enough people say yes.')}</p>`;
    };
    ramp(); on('[data-scene]', (x) => { S.scene = x.value; ramp(); }, 'change');
    on('[data-rm]', (b) => act(b, () => call('removeTestAddress', { email: b.dataset.rm })).then((r) => r && redraw()));
    el$('[data-addr]', el).onsubmit = (e) => { e.preventDefault(); act(el$('button', e.target), () => call('addTestAddress', { email: e.target.email.value })).then((r) => r && redraw()); };
    el$('[data-settings]', el).onsubmit = (e) => { e.preventDefault(); const f = e.target, ns = f.ramp.value.split(/[\s,]+/).filter(Boolean).map(Number);
      if (!ns.length || ns.some((n, i) => !(n > 0 && n <= 300) || (i && n <= ns[i - 1]))) return toast('The ramp needs numbers that go up, like 30, 50, 80. 300 is the most.', true);
      act(el$('[data-settings] .go', el), () => call('saveSettings', { patch: { ramp: ns, quietDays: f.quietDays.value, mailboxMax: f.mailboxMax.value, aiDailyUsd: f.aiDailyUsd.value, aiOn: f.aiOn.checked, allowLater: f.allowLater.checked, weekdaysOnly: f.weekdaysOnly.checked, linkPhase: f.linkPhase.checked, linkHome: f.linkHome.value } }), 'Saved.').then((r) => r && redraw()); };
  }
  // The campaign editor (admin.js) shows how the email being typed goes out: el is the box under it
  async function preview({ campaign, n, watched, variant }) { const d = await call('preview', { campaign, variant }), e = d.emails.find((x) => x.n === n && x.watched === !!watched); el.innerHTML = `<p class="soft small">${d.real ? `Shown for ${esc(d.business)}, who has ${plural(d.ads, 'commercial')}.` : `An example with ${plural(d.ads, 'commercial')}.`}</p>${both(e, d.links)}`; }
  if (name === 'preview') return preview;
  const show = { emails: today, campaigns, replies, health }[name];
  await show();
}
