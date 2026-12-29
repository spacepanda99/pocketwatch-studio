// Communication > Today, Campaigns, Replies, Wording, Health (the user, 2026-12-29): the email campaigns, all through the admin-only pwOutreach function
// (ProfilePilot functions/pw-outreach.js, rules in pw-outreach-core.js). TEST MODE: the only email this can send is a test to the user's own address.
const el$ = (s, e) => e.querySelector(s), all$ = (s, e) => [...e.querySelectorAll(s)];
const S = { open: '', all: false, to: '', industry: 'plumbing', kind: 'ask1', seed: 1, camp: '', words: '', more: 25, scene: 'good', reply: '', drafts: {} };   // kept while going between the screens
const DAY = (ms) => (ms ? new Date(ms).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '');
const ZONE = { 'America/New_York': 'Eastern', 'America/Chicago': 'Central', 'America/Denver': 'Mountain', 'America/Phoenix': 'Arizona', 'America/Los_Angeles': 'Pacific', 'America/Anchorage': 'Alaska', 'Pacific/Honolulu': 'Hawaii' };
const cents = (usd) => (usd < 0.01 && usd > 0 ? 'under 1 cent' : usd < 1 ? `${Math.round(usd * 100)} cents` : '$' + usd.toFixed(2));
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;

export async function mountOutreach(el, name, { call, esc, toast, act, openBusiness, editCampaign, runCampaign }) {
  el.classList.add('pwo');
  const on = (sel, fn, type = 'click') => all$(sel, el).forEach((x) => x.addEventListener(type, (e) => fn(x, e)));
  const checks = (list) => `<ul class="pwo-chk">${list.map((c) => `<li class="${c.ok ? '' : 'no'}">${esc(c.text)}</li>`).join('')}</ul>`;
  const paper = (m, marks) => `<div class="pwo-paper"><p class="sj">${esc(m.subject)}</p><p>Hi,</p>${m.parts.map((p) => `<p><span class="${marks && p.part !== 'link' ? 'p-' + p.part : ''}">${p.part === 'link' ? `<u>${esc(p.text)}</u>` : esc(p.text)}</span></p>`).join('')}<p>Mike<br>Pocket Watch Studio</p><p class="ft">Pocket Watch Studio, your mailing address. Don't want these? <u>Unsubscribe</u></p></div>`;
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
    const d = await call('getToday'), paint = () => keep(async () => {
    const list = [...d.asked, ...d.emails], go = d.emails.filter((m) => !m.skipped), shown = S.all ? list : list.slice(0, 8);
    if (!d.tests.includes(S.to)) S.to = d.tests[0] || '';
    const need = [!d.ready.address && 'your mailing address (Settings, Pitch email)', !d.ready.from && 'the Pocket Watch address (Settings, Pocket Watch email)'].filter(Boolean);
    const left = Object.entries(d.plan.left).sort((a, b) => b[1] - a[1]);
    el.innerHTML = `<h1>Today</h1>
      ${plate(list.length ? `${plural(go.length + d.asked.length, 'email')} lined up` : 'Nobody to write to yet', d.emails.length ? `Test mode: no business is written to. This is what day one of the ramp would send, ${plural(d.plan.followUps, 'follow-up')} and ${plural(d.plan.newOnes, 'new business', 'new businesses')}.` : 'Test mode: no business is written to. Businesses show up here once their commercials are finished and they have an email address.')}
      ${need.length ? `<p class="pwo-warn">Tests need ${esc(need.join(' and '))} first.</p>` : ''}
      <div class="pwo-card pwo-pace"><b>${d.factory.enough ? 'The factory keeps up' : 'The factory sets the pace'}</b><p>${esc(pace(d.factory))} ${plural(d.factory.waiting, 'finished business', 'finished businesses')} waiting now${d.factory.days != null ? `, ${d.factory.days < 1 ? 'less than a day' : 'about ' + plural(d.factory.days, 'day')} at full speed` : ''}.</p></div>
      ${!d.running ? '<p class="pwo-warn">No campaign is running, so nobody new is lined up. <a href="#campaigns">Start one in Campaigns</a>.</p>' : d.noCampaign.map((x) => `<p class="pwo-warn">${esc(x.name)}: ${plural(x.n, 'finished business', 'finished businesses')} waiting, but no campaign is running for ${x.industry === 'other' ? 'them' : 'that industry'}. <a href="#campaigns">Add one</a>.</p>`).join('')}
      <form class="pwo-row" data-asked><label class="grow">They asked for it: website of someone who said yes on the phone<input name="site" placeholder="hallsplumbing.com" autocapitalize="off" autocomplete="off" spellcheck="false" required></label><button class="pwo-btn">Add</button></form>
      ${d.askedNot.map((x) => `<p class="pwo-warn">${esc(x.business)} asked for it, but can't be sent yet: ${esc(x.why)}. <button class="pwo-link" data-unask="${esc(x.id)}">Remove</button></p>`).join('')}
      <h2>The emails</h2>
      ${list.length ? `<div class="pwo-row"><label class="grow">Tests go to${toPick(d.tests)}</label><span class="soft small">${d.testsUsed} of ${d.testsMax} tests used today. AI rewording: ${d.ai.on ? `${cents(d.ai.usd) === '0 cents' ? 'nothing' : cents(d.ai.usd)} spent today, stops at ${cents(d.ai.cap)}` : 'off'}.</span></div>` : ''}
      <div class="pwo-mails">${shown.map((m) => { const o = S.open === m.id; return `<article class="${m.skipped ? 'skip' : ''}"><button data-open="${esc(m.id)}" aria-expanded="${o}"><span><b>${esc(m.business)}</b><span class="soft small">${esc([m.city, m.industry, plural(m.ads, 'commercial')].filter(Boolean).join(' · '))}</span><span class="small">${m.campaign ? ab(m.campaign.variant) : ''}${esc(m.subject)}</span></span><span class="n">${m.skipped ? 'Skipped' : m.lane === 'asked' ? 'Asked for it' : esc(m.label.split(',')[0])}</span></button>
        ${o ? `<div class="in"><p class="soft small">${m.lane === 'asked' ? 'Goes from the Pocket Watch address, because they asked.' : `${esc(m.label)}. Would go out between ${d.hours[0]} AM and ${d.hours[1] - 12} PM ${esc(ZONE[m.zone] || '')} time.`}${m.ai ? ' Reworded by AI from your approved lines.' : ''}${m.own ? ' Uses this campaign\'s own message.' : ''}</p>${m.campaign ? `<p class="small">Campaign <b>${esc(m.campaign.name)}</b>, subject ${ab(m.campaign.variant)}It keeps both through every follow-up.</p>` : ''}${paper(m)}
          ${m.checks.some((c) => !c.ok) ? checks(m.checks.filter((c) => !c.ok)) : '<p class="pwo-ok">Passes every wording check</p>'}
          <div class="pwo-row"><button class="pwo-btn go" data-test="${esc(m.id)}" data-kind="${m.kind}">Send me this one</button>${d.ai.on ? `<button class="pwo-btn" data-ai="${esc(m.id)}" data-kind="${m.kind}">Reword with AI</button>` : ''}<button class="pwo-btn" data-other="${esc(m.id)}" data-kind="${m.kind}">Other wording</button>${m.lane === 'asked' ? `<button class="pwo-btn" data-unask="${esc(m.id)}">Remove</button>` : `<button class="pwo-btn" data-skip="${esc(m.id)}" data-now="${m.skipped ? 1 : ''}">${m.skipped ? 'Put back' : 'Skip today'}</button>`}<button class="pwo-link" data-biz="${esc(m.id)}">Open business</button></div></div>` : ''}</article>`; }).join('')}</div>
      ${list.length > 8 ? `<button class="pwo-btn" data-all>${S.all ? 'Show fewer' : `Show all ${list.length}`}</button>` : ''}
      ${left.length ? `<details class="pwo-card"><summary>Not on the list</summary><ul class="pwo-left">${left.map(([why, n]) => `<li><b>${n}</b> ${esc(why)}</li>`).join('')}</ul></details>` : ''}`;
    const put = (id, m) => { const i = d.emails.findIndex((x) => x.id === id), k = d.asked.findIndex((x) => x.id === id), row = i >= 0 ? d.emails : d.asked, j = i >= 0 ? i : k; row[j] = { ...row[j], ...m }; };
    on('[data-open]', (b) => { S.open = S.open === b.dataset.open ? '' : b.dataset.open; paint(); });
    on('[data-all]', () => { S.all = !S.all; paint(); });
    on('[data-to]', (x) => { S.to = x.value; }, 'change');
    on('[data-test]', (b) => act(b, () => call('sendTest', { id: b.dataset.test, kind: b.dataset.kind, to: S.to })).then((r) => { if (r) { d.testsUsed++; toast(`Sent to ${r.to}. Reply to it, then look in Replies.`); } }));
    const change = (b, ai) => act(b, () => call('change', { id: ai ? b.dataset.ai : b.dataset.other, kind: b.dataset.kind, ai })).then((r) => { if (!r) return; put(ai ? b.dataset.ai : b.dataset.other, r); if (ai) d.ai.usd += r.usd || 0; paint(); if (r.kept) toast(`Kept your approved wording: ${r.kept}.`); });
    on('[data-ai]', (b) => change(b, true)); on('[data-other]', (b) => change(b, false));
    on('[data-skip]', (b) => act(b, () => call('skip', { id: b.dataset.skip, skip: !b.dataset.now })).then((r) => { if (r) { put(b.dataset.skip, { skipped: !b.dataset.now }); paint(); } }));
    on('[data-unask]', (b) => act(b, () => call('asked', { id: b.dataset.unask, undo: true })).then((r) => r && redraw()));
    on('[data-biz]', (b) => openBusiness(b.dataset.biz));
    el$('[data-asked]', el).onsubmit = (e) => { e.preventDefault(); act(el$('[data-asked] button', el), () => call('asked', { id: e.target.site.value })).then((r) => { if (r) { toast(`${r.business} is at the top of the list.`); redraw(); } }); };
    });
    await paint();
  }

  // ---------------------------------------------------------------- Campaigns
  const STATUS = { waiting: 'Not emailed yet', sent: 'Emailed', replied: 'Replied', yes: 'Said yes', bought: 'Bought' };
  async function campaigns() {
    const d = await call('getCampaigns'), on1 = d.campaigns.filter((c) => c.running), ind = (id) => (d.industries.find((x) => x.id === id) || { name: 'Every industry' }).name, pc = (n, of) => (of ? ` <span class="soft">${(n / of * 100).toFixed(n && n / of < 0.1 ? 1 : 0)}%</span>` : '');
    if (S.camp && !d.campaigns.some((c) => c.id === S.camp)) S.camp = '';
    const paint = () => keep(async () => {
      const q = S.words.trim().toLowerCase(), list = d.businesses.filter((b) => (!S.camp || b.campaignId === S.camp) && (!q || `${b.business} ${b.id} ${b.subject}`.toLowerCase().includes(q))), shown = list.slice(0, S.more);
      el.innerHTML = `<h1>Campaigns</h1>
        ${plate(on1.length ? `${plural(on1.length, 'campaign')} running` : 'No campaign running', on1.length ? 'Each new business gets a campaign for its industry by itself, and the subjects take turns: A, B, A, B. It keeps both through every follow-up.' : 'New businesses wait until a campaign is running for their industry.')}
        <div class="pwo-row"><button class="pwo-btn go" data-new>New campaign</button></div>
        ${d.campaigns.map((c) => `<div class="pwo-card pwo-camp${c.running ? '' : ' off'}"><div class="pwo-row"><div class="grow"><b>${esc(c.name)}</b><span class="soft small">${esc(ind(c.industry))}${c.guessed && c.industry ? ', worked out from its words' : ''} · ${c.running ? 'Running' : 'Paused'}</span></div><button class="pwo-btn" data-edit="${esc(c.id)}">Edit</button><button class="pwo-btn" data-copy="${esc(c.id)}">Copy</button><button class="pwo-btn" data-run="${esc(c.id)}">${c.running ? 'Pause' : 'Run'}</button></div>
          ${['A', 'B'].map((v) => { const r = c.results[v]; return `<div class="subj"><p>${ab(v)}${esc((c.subjects || {})[v])}${c.verdict.winner === v ? ' <span class="yes">Ahead</span>' : ''}</p><dl>${[['Businesses', r.given], ['Emailed', r.sent], ['Replied', r.replied, 1], ['Said yes', r.yes, 1], ['Bought', r.bought, 1]].map(([k, n, p]) => `<div><dt>${k}</dt><dd>${n}${p ? pc(n, r.sent) : ''}</dd></div>`).join('')}</dl></div>`; }).join('')}
          <p class="soft small">${esc(c.verdict.text)}</p></div>`).join('') || '<div class="pwo-card"><p>No campaigns yet. A campaign is two subjects to try against each other, for one industry or for all of them.</p></div>'}
        <h2>Who got what</h2>
        ${d.businesses.length ? `<div class="pwo-row"><label class="grow">Campaign<select data-camp><option value="">All campaigns</option>${d.campaigns.map((c) => `<option value="${esc(c.id)}"${c.id === S.camp ? ' selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label><label class="grow">Find a business<input type="search" data-find value="${esc(S.words)}"></label></div>
        <div class="pwo-who">${shown.map((b) => `<button data-biz="${esc(b.id)}"><span><b>${esc(b.business)}</b><span class="soft small">${esc(b.city)}</span></span><span><span class="small">${esc(b.campaign)}</span><span class="small">${b.variant ? ab(b.variant) : ''}${esc(b.subject)}</span></span><span class="st ${b.status}">${STATUS[b.status]}${b.sentAt ? `<small class="soft">${DAY(b.sentAt)}</small>` : ''}</span></button>`).join('') || '<p class="soft">Nobody matches.</p>'}</div>
        ${list.length > S.more ? `<button class="pwo-btn" data-more>Show more (${list.length - S.more} left)</button>` : ''}${d.full ? '<p class="soft small">Counting the first 3,000 businesses.</p>' : ''}` : '<p class="soft">Nobody has a campaign yet. Businesses get theirs when they join the Today list.</p>'}`;
      const find = (id) => d.campaigns.find((c) => c.id === id);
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
        <div class="pwo-card"><b>${esc(r.business)}</b><p class="soft small">Test reply from ${esc(r.from)}, ${DAY(r.at)}</p>${r.campaign ? `<p class="small">Campaign <b>${esc(r.campaign)}</b>, subject ${ab(r.variant)}</p>` : ''}<p class="pwo-said">${esc(r.text)}</p>
        ${r.answered ? '<p class="pwo-ok">Answered</p>' : r.answer ? `<label>Your answer<textarea rows="11" data-answer>${esc(S.drafts[r.message] ?? r.answer)}</textarea></label>${r.needsWords ? '<p class="soft small">This one needs your own words.</p>' : ''}<div class="pwo-row"><button class="pwo-btn go" data-send>Send answer</button></div>`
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

  // ---------------------------------------------------------------- Wording
  async function wording() {
    const d = await call('getWording', { industry: S.industry, kind: S.kind, seed: S.seed }), m = d.email; S.industry = d.industry; S.kind = d.kind;
    const open = new Set(all$('details[data-part][open]', el).map((x) => x.dataset.part));
    el.innerHTML = `<h1>Wording</h1><p class="soft">What the emails say, by industry. The subject comes from the campaign and is never reworded, so the A/B test stays fair. AI may reword the message a little for each business.</p>
      <div class="pwo-row"><label class="grow">Industry<select data-industry>${d.industries.map((x) => `<option value="${x.id}"${x.id === d.industry ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label></div>
      <div class="pwo-row pwo-chips" role="group" aria-label="Which email">${d.kinds.map((k) => `<button class="pwo-chip${k.id === d.kind ? ' on' : ''}" data-kind="${k.id}">${esc(k.tab)}</button>`).join('')}</div>
      <div class="pwo-two"><div><p class="soft small">${d.preview.real ? `Shown for ${esc(d.preview.business)}, who has ${plural(d.preview.ads, 'commercial')}.` : `An example with ${plural(d.preview.ads, 'commercial')}. The real number comes from each business's page.`} ${d.preview.campaign ? `Subject ${ab(d.preview.campaign.variant)}from ${esc(d.preview.campaign.name)}.` : m.subject ? '' : 'No subject yet, because no campaign is running for this industry.'}</p>${paper({ ...m, subject: m.subject || 'No campaign yet' }, true)}<div class="pwo-row"><button class="pwo-btn go" data-next>Show another version</button><span class="soft small">${m.own ? "This campaign's own message" : `${d.versions.toLocaleString('en-US')} versions before AI rewording`}</span></div><div class="pwo-card">${checks(m.checks)}</div></div>
      <div class="pwo-card">${d.parts.map((p) => `<details data-part="${p.part}"${open.size ? (open.has(p.part) ? ' open' : '') : p.part === 'set' || (p.part === 'open' && !d.parts.some((x) => x.part === 'set')) ? ' open' : ''}><summary><i class="p-${p.part}"></i>${esc(p.name)} <span class="soft small">${p.lines.filter((l) => l.on).length} on</span></summary>
        ${p.lines.map((l) => `<div class="opt"><label><input type="checkbox" data-line="${esc(l.id)}"${l.on ? ' checked' : ''}><span>${esc(l.fits ? l.sample : l.text)}${l.fits ? '' : '<br><small class="soft">Left out here: this set has nothing for it to say</small>'}</span></label>${l.own ? `<button class="pwo-link" data-drop="${esc(l.id)}">Remove</button>` : ''}</div>`).join('')}
        <form class="pwo-row" data-add="${esc(p.key)}"><label class="grow">Add a line for ${esc(d.industries.find((x) => x.id === d.industry).name.toLowerCase())}<input name="text" maxlength="300" enterkeyhint="done" required></label><button class="pwo-btn">Add</button></form></details>`).join('')}
        <p class="soft small">In your own lines, {biz} is the business, {ads} is what they have ("8 commercials"), {price} and {end} are their price and its last day, and {fact} is something from their website. A line that can't fill in is left out for that business.</p></div></div>`;
    on('[data-industry]', (x) => { S.industry = x.value; redraw(); }, 'change'); on('[data-kind]', (b) => { S.kind = b.dataset.kind; redraw(); }); on('[data-next]', () => { S.seed++; redraw(); });
    on('[data-line]', (x) => call('saveLine', { id: x.dataset.line, on: x.checked }).then(redraw, (e) => { x.checked = !x.checked; toast(e.message, true); }), 'change');
    on('[data-drop]', (b) => act(b, () => call('removeLine', { id: b.dataset.drop })).then((r) => r && redraw()));
    on('[data-add]', (f, e) => { e.preventDefault(); act(el$('button', f), () => call('addLine', { key: f.dataset.add, text: f.text.value })).then((r) => { if (r) { toast(r.warn.length ? `Added, but look at this: ${r.warn.join('. ')}.` : 'Added.', r.warn.length > 0); redraw(); } }); }, 'submit');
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
        <label class="check"><input type="checkbox" name="linkPhase"${s.linkPhase ? ' checked' : ''}> Email 2 sends the link to people who haven't answered</label>
        <label>Those links open on<select name="linkHome"><option value="cousin"${s.linkHome === 'cousin' ? ' selected' : ''}>The sending domain</option><option value="studio"${s.linkHome === 'studio' ? ' selected' : ''}>pocketwatch.studio</option></select></label><p class="soft small">Someone who says yes always gets their pocketwatch.studio page.</p>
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
  const show = { emails: today, campaigns, replies, wording, health }[name];
  await show();
}
