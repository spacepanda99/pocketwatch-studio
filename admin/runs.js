// What Abracadabra is doing, how long each step takes, what it costs, and the map of how it all works (the user, 2026-12-21).
// Everything here is drawn from exports/factory/steps.json, which the factory PC writes from its own step list
// (ProfilePilot video-editor/ad-factory/factory-steps.mjs) and its own stopwatch (step-recorder.mjs). To change a step, change it THERE:
// the live steps, the statistics and the flowchart all follow, so this page can't describe a factory that no longer exists.
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const span = (ms) => { if (ms === null || ms === undefined || !Number.isFinite(ms)) return ''; const s = Math.max(0, Math.round(ms / 1000)); return s < 60 ? `${s}s` : s < 3600 ? `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s` : `${Math.floor(s / 3600)}h ${String(Math.floor(s / 60) % 60).padStart(2, '0')}m`; };
export const dollars = (n) => (n === null || n === undefined ? '' : n === 0 ? '$0' : n < 0.01 ? '$' + n.toFixed(4) : '$' + n.toFixed(2));
export const count = (n) => (n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'k' : String(Math.round(n || 0)));
const claudeOf = (s) => (s.claudeIn || 0) + (s.claudeOut || 0), geminiOf = (s) => (s.gemIn || 0) + (s.gemOut || 0);
const MARK = { done: '✓', failed: '✕', fixing: '!', running: '', waiting: '', todo: '' };
const KIND = { person: 'Person', program: 'Program', ai: 'AI' };

// ---------------------------------------------------------------- one run
// A step's money and tokens in a few words; nothing when it used neither.
const spent = (s) => [s.usd ? dollars(s.usd) : '', claudeOf(s) ? count(claudeOf(s)) + ' Claude' : '', geminiOf(s) ? count(geminiOf(s)) + ' Gemini' : ''].filter(Boolean).join(' · ');
export function runTotals(run) {
  const t = { ms: 0, usd: 0, claude: 0, gemini: 0, unpriced: 0, fixes: 0 };
  for (const s of Object.values((run && run.steps) || {})) { t.ms += s.ms || 0; t.usd += s.usd || 0; t.claude += claudeOf(s); t.gemini += geminiOf(s); t.unpriced += s.unpriced || 0; t.fixes += (s.repairs || []).length; }
  return t;
}
// open: the list is unfolded. S (steps.json) may be missing: then the keys the run carries are used as they are.
export function runCard(x, S, { open = false } = {}) {
  const run = x.progress.run, have = run.steps || {}, keys = (run.order && run.order.length ? run.order : S ? S.steps.map((s) => s.key) : Object.keys(have));
  const info = (k) => (S && [...S.steps, ...(S.recordSteps || [])].find((s) => s.key === k)) || { key: k, label: k, group: '', who: '' };
  const st = (k) => (have[k] && have[k].state) || 'todo', done = keys.filter((k) => st(k) === 'done').length, t = runTotals(run);
  const failed = run.state === 'failed' || !!x.progress.failed, over = run.state === 'done';
  const at = failed ? keys.find((k) => st(k) === 'failed') || run.step : keys.find((k) => st(k) === 'running' || st(k) === 'fixing') || run.at, now = at ? info(at) : null, n = at ? keys.indexOf(at) + 1 : 0;
  const usual = now && S && S.stats[at] && S.stats[at].median, who = now && S && S.workers[now.who];
  const head = over ? `<b class="rs-now">Done. All ${keys.length} steps worked.</b>`
    : failed ? `<b class="rs-now bad">Stopped${n ? ` at step ${n} of ${keys.length}: ${esc(now.label)}` : ''}</b>`
    : now ? `<b class="rs-now"><span class="rs-n">Step ${n} of ${keys.length}</span> ${esc(now.label)}</b><span class="rs-live">${who ? esc(who.name) + ' · ' : ''}<b data-clock="${Number(have[at] && have[at].startedAt) || Date.now()}">0s</b>${usual ? ` · usually ${span(usual)}` : ''}</span>`
    : run.state === 'waiting' && run.waitingFor ? `<b class="rs-now">${esc(run.waitingFor)}</b>`
    : `<b class="rs-now">${done ? `Waiting for its turn. ${done} of ${keys.length} steps done.` : 'Waiting for the factory PC'}</b>`;
  const bar = `<div class="rs-bar" role="img" aria-label="${done} of ${keys.length} steps done">${keys.map((k) => `<i class="${st(k)}"></i>`).join('')}</div>`;
  const sums = [t.ms ? `${span(t.ms)} of work` : '', `${dollars(t.usd) || '$0'} spent${t.unpriced ? ` (+${t.unpriced} not priced)` : ''}`, t.claude ? count(t.claude) + ' Claude tokens' : '', t.gemini ? count(t.gemini) + ' Gemini tokens' : '', t.fixes ? `${t.fixes} repair${t.fixes === 1 ? '' : 's'}` : ''].filter(Boolean).join(' · ');
  let last = '';
  const list = keys.map((k, i) => {
    const d = info(k), s = have[k] || {}, state = st(k), g = d.group !== last ? d.group : ''; last = d.group;
    const time = state === 'running' || state === 'fixing' ? `<b data-clock="${Number(s.startedAt) || Date.now()}">0s</b>` : s.saved ? 'kept' : state === 'done' || state === 'failed' ? span(s.ms) : '';
    const fixes = (s.repairs || []).map((r) => `<p class="rs-fix">Factory manager: <b>${esc(((S && S.fixes[r.fix]) || { label: r.fix }).label)}</b>${r.why ? `. ${esc(r.why)}` : ''}</p>`).join('');
    return `${g ? `<li class="rs-group">${esc((S && S.groups[g]) || g)}</li>` : ''}<li class="${state}"><span class="dot" aria-hidden="true">${MARK[state] || ''}</span><span class="rs-what"><span class="sr">${state === 'todo' ? 'Not started' : state}: </span>${i + 1}. ${esc(d.label)}${s.tries > 1 ? ` <em>try ${s.tries}</em>` : ''}${state === 'fixing' ? ' <em>the factory manager is fixing this</em>' : ''}</span><span class="rs-cost">${spent(s)}</span><span class="secs">${time}</span>${s.error && state !== 'done' ? `<p class="rs-err">${esc(s.error)}</p>` : ''}${fixes}</li>`;
  }).join('');
  const why = failed ? `<p class="rs-err">${esc(x.progress.failed || run.error || 'It stopped without saying why.')}</p>${run.why ? `<p class="rs-fix">Factory manager: ${esc(run.why)}</p>` : ''}` : '';
  return `<div class="rs ${failed ? 'failed' : over ? 'over' : 'going'}"><div class="rs-top">${head}</div>${why}${bar}<details data-run="${esc(x.id)}"${open ? ' open' : ''}><summary>${esc(sums)}</summary><ol class="steps rs-list">${list}</ol></details></div>`;
}
// Clocks tick here, once a second, so the page doesn't have to ask the server for them.
export function tickClocks(el) {
  const go = () => el.querySelectorAll('[data-clock]').forEach((c) => { c.textContent = span(Date.now() - Number(c.dataset.clock)) || '0s'; });
  go(); const t = setInterval(() => (el.isConnected ? go() : clearInterval(t)), 1000);
}

// ---------------------------------------------------------------- statistics
export function statsCard(S) {
  if (!S) return '<div class="card"><h2>What each step takes</h2><p class="empty">The factory PC has not sent its step list yet. It does so when it starts.</p></div>';
  const timed = S.steps.filter((s) => S.stats[s.key] && S.stats[s.key].n), max = Math.max(1, ...timed.map((s) => S.stats[s.key].median || 0)), sum = (k) => timed.reduce((t, s) => t + (S.stats[s.key][k] || 0), 0);
  const whole = S.runs.filter((r) => r.run === 'done');
  const rows = S.steps.map((s, i) => { const v = S.stats[s.key] || {}, w = S.workers[s.who] || {};
    return `<tr${v.n ? '' : ' class="quiet"'}><td>${i + 1}. ${esc(s.label)}<br><span class="small soft">${esc(w.name || '')}${w.model ? `, ${esc(w.model)}` : ''}</span></td><td class="num">${v.n || 0}</td>
      <td class="rs-time" title="${v.n ? `Fastest ${span(v.fastest)}, slowest ${span(v.slowest)}, average ${span(v.avg)}` : 'Not timed yet'}"><span>${v.n ? span(v.median) : '–'}</span><i style="width:${v.n ? Math.max(1.5, (v.median / max) * 100).toFixed(1) : 0}%"></i></td>
      <td class="num">${v.n ? span(v.slowest) : '–'}</td><td class="num">${v.n ? dollars(v.usd) : '–'}</td><td class="num">${v.n ? count(v.claude) : '–'}</td><td class="num">${v.n ? count(v.gemini) : '–'}</td><td class="num">${v.failed || 0}${v.repairs ? ` <span class="small soft">(${v.repairs} fixed)</span>` : ''}</td></tr>`; }).join('');
  return `<div class="card"><h2>What each step takes</h2>
    <p>${timed.length ? `One business, all steps together: about <b>${span(sum('median'))}</b>, <b>${dollars(sum('usd'))}</b>, <b>${count(sum('claude'))}</b> Claude tokens and <b>${count(sum('gemini'))}</b> Gemini tokens${timed.length < S.steps.length ? ` (${S.steps.length - timed.length} steps not timed yet)` : ''}.` : 'No step has been timed yet. This fills in by itself with the next Abracadabra.'}</p>
    <div class="scroll"><table class="rs-table"><thead><tr><th>Step</th><th class="num">Times</th><th>Usual time</th><th class="num">Slowest</th><th class="num">Money</th><th class="num">Claude tokens</th><th class="num">Gemini tokens</th><th class="num">Failed</th></tr></thead><tbody>${rows}</tbody></table></div>
    <p class="small soft">Usual time is the middle one of the last 500. Money and tokens are per time it worked, with failed tries and repairs included. Claude runs on your plan, so it costs $0 but uses your limit${sum('claudeValue') ? `; at Claude's own prices it would be about ${dollars(sum('claudeValue'))} a business` : ''}. Steps that were kept from an earlier run are not counted.</p></div>
    <div class="card"><h2>Latest runs</h2>${S.runs.length ? `<div class="scroll"><table class="rs-table"><thead><tr><th>Business</th><th>Ended</th><th class="num">Work</th><th class="num">Start to end</th><th class="num">Money</th><th class="num">Claude tokens</th><th class="num">Gemini tokens</th></tr></thead><tbody>${S.runs.map((r) => `<tr><td>${esc(r.domain || r.id)}</td><td>${r.run === 'done' ? 'Page live' : `<span class="warn">Stopped</span>${r.error ? `<br><span class="small soft">${esc(r.error)}</span>` : ''}`}</td><td class="num">${span(r.ms)}</td><td class="num">${span(r.wall)}</td><td class="num">${dollars(r.usd)}</td><td class="num">${count(claudeOf(r))}</td><td class="num">${count(geminiOf(r))}</td></tr>`).join('')}</tbody></table></div>${whole.length > 1 ? `<p class="small soft">${whole.length} of the last ${S.runs.length} ended with a live page.</p>` : ''}` : '<p class="empty">No run has ended yet.</p>'}</div>`;
}

// ---------------------------------------------------------------- the map (Research > Data > Flowchart)
// running: the businesses on the go, to light up where they are.
export function flowchart(S, running = []) {
  if (!S) return '<h1>How Abracadabra works</h1><div class="card"><p class="empty">The factory PC has not sent its step list yet. It does so when it starts, so check that the PC is on.</p></div>';
  const num = (k) => S.steps.findIndex((s) => s.key === k) + 1, C = S.caps, W = (k) => S.workers[k] || { name: k, kind: 'program' };
  const chip = (k) => { const w = W(k); return `<span class="fc-who ${w.kind}">${esc(w.name)}${w.model ? ` <small>${esc(w.model)}</small>` : ''}</span>`; };
  const here = (k) => running.filter((x) => x.progress.run && x.progress.run.at === k && x.progress.run.state === 'running').map((x) => `<span class="fc-here">Now: ${esc(x.business)}</span>`).join('');
  const node = (s, at) => { const v = S.stats[s.key] || {}, fixes = s.fixes.filter((f) => f !== 'ask');
    return `<li class="fc-node${here(s.key) ? ' on' : ''}" id="fc-${esc(s.key)}"><b class="fc-num">${at || num(s.key)}</b><div><h4>${esc(s.label)}</h4>${here(s.key)}<p>${esc(s.what)}</p>
      <div class="fc-tags">${chip(s.who)}${s.paid ? '<span class="fc-tag paid">Costs money</span>' : ''}${joint.has(s.key) ? '<a class="fc-tag" href="#fc-batch" data-to="fc-batch">Recorded together in a batch</a>' : ''}${s.tokens ? '<span class="fc-tag">Uses Claude tokens</span>' : ''}<span class="fc-tag plain">${v.n ? `Worked ${v.n}×, usually ${span(v.median)}` : 'Not timed yet'}</span></div>
      <p class="fc-if">If it fails: ${fixes.map((f) => esc(S.fixes[f].label.toLowerCase())).join(', ')}, or ask you. Stopped after ${s.limit} minutes.</p></div></li>`; };
  // the steps in the order they really run, in blocks of the same kind
  const recNo = S.recordAds || [], recSteps = S.recordSteps || [], old = (k) => [...S.steps, ...recSteps].find((s) => s.key === k);
  const recBlock = recSteps.length ? `<section class="fc-block" id="fc-records"><h3>The new way <small>only for businesses switched over</small></h3><p class="fc-note">Nothing is built per video. One small ad file with the business's words, voice, logo and website picture is made, and the player draws all 4 horizontal videos from it. ${recNo.length} steps: ${recNo.map((k, i) => `${i + 1}. ${esc((old(k) || { label: k }).label)}`).join('; ')}. These three are its own, the rest are the same as below.</p>
    <ol class="fc-list">${recSteps.map((s) => node(s, recNo.indexOf(s.key) + 1)).join('')}</ol></section>` : '';
  const blocks = []; for (const s of S.steps) { const b = blocks.at(-1); if (b && b.group === s.group) b.steps.push(s); else blocks.push({ group: s.group, steps: [s] }); }
  const range = (b) => (b.steps.length === 1 ? `Step ${num(b.steps[0].key)}` : `Steps ${num(b.steps[0].key)}–${num(b.steps.at(-1).key)}`);
  const pre = [['worker', 'Claude scripts (if you use it)', 'Press "Have Claude write scripts" in the Cauldron and Claude writes scripts for as many plumbers as you ask, before any of them is picked. When one of them is made later, the script step finds the saved script and uses it.'],
    ['admin', 'Cast Spell', 'You approve a business. It waits in the spell queue with others of its trade. Nothing is spent yet.'],
    ['admin', 'Abracadabra', 'When the queue is full the button lights up. You press it and confirm the spend.'],
    ['server', 'Checks and lines up the jobs', 'Checks it is you, that the factory is not paused and that today\'s limits allow it, then lines up one job per business.'],
    ['worker', 'Picks up the work', 'Looks for new work every 20 seconds. It does some steps for the whole batch first, then finishes the businesses one at a time. The next part shows which.']];
  // which steps a batch does together (factory-steps.mjs BATCH)
  const batch = S.batch || [], joint = new Set(batch.filter((b) => b.together).map((b) => b.from)), span2 = (b) => (b.from === b.to ? `Step ${num(b.from)}` : `Steps ${num(b.from)}–${num(b.to)}`);
  const batchBlock = batch.length ? `<section class="fc-block" id="fc-batch"><h3>How a batch runs <small>up to ten businesses</small></h3><p class="fc-note">The ${S.steps.length} steps below are the same for every business. This is the order a batch goes through them.</p>
    <ol class="fc-batch">${batch.map((b) => `<li class="${b.together ? 'joint' : ''}"><a href="#fc-${esc(b.from)}" data-to="fc-${esc(b.from)}">${span2(b)}</a><div><h4>${esc(b.label)}</h4>${b.together ? '<span class="fc-tag paid">One request for several businesses</span>' : ''}<p>${esc(b.what)}</p>${b.how ? `<ol>${b.how.map((h) => `<li>${esc(h)}</li>`).join('')}</ol>` : ''}</div></li>`).join('')}</ol></section>` : '';
  // after a purchase: ProfilePilot functions/pw-render.js, pw-zip.js and the cloud job in video-editor/mp4. Change this when they change.
  const who = (kind, name) => `<span class="fc-who ${kind}">${name}</span>`;
  const sale = [[who('person', 'The buyer'), 'Pays on their page', 'They pick one video or all 8. Each one includes English and Spanish, so all 8 makes 16 files.'],
    [who('program', 'Server'), 'Starts every file at once', 'Horizontal ones first in line, then vertical, all side by side in the cloud. The factory PC is not needed.'],
    [who('program', 'Cloud renderer'), 'Films each ad', 'Opens the same ad the buyer watched and saves it picture by picture as a video file: 1920×1080 horizontal, 1080×1920 vertical. A file takes about 2 to 3 minutes.'],
    [who('program', 'Cloud renderer'), 'Checks the file', 'Right size, right length, has sound, starts and ends on black, no black gap in the middle. A file that fails is not used.'],
    [who('program', 'Server'), 'Tries again', 'A file that fails is made once more by itself. If that fails too, you get an email and a Try again button in Orders.'],
    [who('program', '10-minute check'), 'Finds anything stuck', 'Restarts a file that stopped without saying so, and starts the ones that had to wait for the daily limit or a pause.'],
    [who('program', 'Server'), 'Hands them over', 'When every file is ready the buyer is emailed their download page. While emails to buyers are switched off, you get the link instead and the order says "ready, not sent".']];
  return `<h1>How Abracadabra works</h1>
    <p class="fc-lead">One press takes each business from an approved name to a live page with <b>${S.steps.filter((s) => s.group === 'vertical').length + new Set(S.steps.filter((s) => s.group === 'horizontal' && s.video).map((s) => s.video)).size} videos in English and Spanish</b>. There are ${S.steps.length} steps, always in this order. Each one must work before the next begins.</p>
    <nav class="fc-over" aria-label="The whole run at a glance"><a href="#fc-start" data-to="fc-start">You press Abracadabra</a>${batch.length ? '<a href="#fc-batch" data-to="fc-batch"><small>Up to ten businesses</small>How a batch runs</a>' : ''}${blocks.map((b) => `<a href="#fc-${esc(b.steps[0].key)}" data-to="fc-${esc(b.steps[0].key)}"><small>${range(b)}</small>${esc(b.steps.length === 1 && b.group === 'horizontal' ? b.steps[0].label : S.groups[b.group])}</a>`).join('')}<span class="end">Page is live</span></nav>
    <div class="fc-key"><span class="fc-who person">Person</span><span class="fc-who program">Program, free</span><span class="fc-who ai">AI</span></div>
    <div class="fc-cols"><div class="fc-main">
      <section class="fc-block" id="fc-start"><h3>Before the steps</h3><ol class="fc-list">${pre.map(([w, t, d]) => `<li class="fc-node"><b class="fc-num">·</b><div><h4>${t}</h4><p>${d}</p><div class="fc-tags">${chip(w)}</div></div></li>`).join('')}</ol></section>
      ${batchBlock}
      ${recBlock}
      ${blocks.map((b) => `<section class="fc-block"><h3>${esc(S.groups[b.group])} <small>${range(b)}</small></h3><ol class="fc-list">${b.steps.map((s) => node(s)).join('')}</ol></section>`).join('')}
      <section class="fc-block done"><h3>Finished</h3><p>The client's page is live, all the videos on it have been opened and checked in both languages, and the business is marked ready. Vertical videos have music and captions in both languages, with no voice. Their captions, timing, positions, style and music are the ones set in the Creative tab's vertical editor.</p></section>
      <section class="fc-block" id="fc-sale"><h3>After a purchase</h3><ol class="fc-list">${sale.map(([w, t, d]) => `<li class="fc-node"><b class="fc-num">·</b><div><h4>${t}</h4><p>${d}</p><div class="fc-tags">${w}</div></div></li>`).join('')}</ol></section></div>
    <aside class="fc-side"><section class="fc-fail"><h3>When a step fails</h3><ol>
        <li><b>The step stops.</b> Nothing after it runs, so no half-made page goes live.</li>
        <li><b>The factory manager looks.</b> ${chip('manager')} It reads what went wrong and picks one repair from that step's own list. It can't invent one.</li>
        <li><b>The repair is done</b> and the same step runs again.</li>
        <li><b>It worked?</b> On to the next step. <b>It didn't?</b> The manager looks again.</li>
        <li><b>Out of tries?</b> It goes to <a href="#factory">Alerts</a>, at the top of Factory, Cauldron. The count shows at the top of every admin page.</li>
        <li><b>You fix it on the alert:</b> watch the video at the moment it is about, edit the script, swap the logo, write the manager a message, or make a rule for the future. Then press Return to manager.</li>
        <li><b>The manager does what you said.</b> It picks the repair that does what you said, and the business carries on from the step it stopped at.</li>
        <li><b>It saves a rule</b> when the same thing could happen to others, and follows it from then on. You can read and remove rules under "What the manager has learned".</li>
        <li><b>It can't do it?</b> The business goes back to Alerts with the reason, and what was missing is listed there to be built.</li></ol>
        <p class="small">At most ${C.perStep} repairs per step, ${C.perRun} per business, and ${C.paidPerRun} that cost money. The code enforces this, not the AI.</p></section>
      <section><h3>The repairs</h3><dl>${Object.values(S.fixes).map((f) => `<dt>${esc(f.label)}${f.paid ? ' <span class="fc-tag paid">Costs money</span>' : ''}</dt><dd>${esc(f.what)}</dd>`).join('')}</dl></section>
      <section><h3>What else can stop it</h3><dl><dt>You press Pause</dt><dd>It finishes the step it is on, then waits. Resume carries on from there.</dd><dt>The PC restarts</dt><dd>It carries on from the last finished step, up to ${C.restarts} times, then stops and tells you.</dd><dt>The PC runs low on disk space</dt><dd>It clears its own leftovers after every job and every hour, then measures again. If that isn't enough it moves finished work to private cloud storage and puts up an alert. Under 1.5 GB free, heavy work waits until 2 GB is free.</dd><dt>Today's spending limit</dt><dd>The server refuses new paid jobs until tomorrow. It's in Settings.</dd><dt>Spanish voice limit</dt><dd>At most $5 a day.</dd><dt>Google's voice limit</dt><dd>About 100 voice requests a day. Recording together keeps a big day under it. If it runs out, the business goes back in line and carries on by itself just after midnight, California time. Others that don't need a voice go first.</dd><dt>You press Try again</dt><dd>Scripts and recordings already paid for are kept. Only what is missing is bought.</dd></dl></section>
      <section><h3>Who does the work</h3><dl>${Object.entries(S.workers).map(([k, w]) => { const does = S.steps.filter((s) => s.who === k).map((s) => num(s.key)); return `<dt>${chip(k)}</dt><dd>${esc(w.what)}${does.length ? ` <span class="soft">Step${does.length === 1 ? '' : 's'} ${does.join(', ')}.</span>` : ''}</dd>`; }).join('')}</dl></section></aside></div>
    <p class="small soft">Plumbers get all ${S.steps.length} steps. Other trades still have one commercial, so theirs is ${S.oneAd.length} steps: ${S.oneAd.map((k) => esc((S.steps.find((s) => s.key === k) || { label: k }).label.replace(/, English$/, '').toLowerCase())).join(', ')}. Those are timed the same way, but the manager doesn't repair them yet.</p>
    <p class="small soft">Drawn from the factory's own step list, sent ${new Date(S.updatedAt).toLocaleString()}.</p>`;
}
