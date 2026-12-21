import { goal, badges, rewards, missionStats, replyChoices } from './mission.js?v=1';
import { characterPanel, bindCharacter } from './character.js?v=1';
import { rooftop } from './plumbing.js?v=1';

const number = n => n.toLocaleString('en-US');
const icons = [
  'M12 1C10 6 4 11 4 15a8 8 0 0 0 16 0C20 11 14 6 12 1ZM8 14q0 4 4 4v2q-6 0-6-6Z',
  'M2 3h11a8 8 0 0 1 8 8v11h-8V12a1 1 0 0 0-1-1H2ZM1 1h3v12H1ZM11 20h12v3H11Z',
  'M14 1 3 14h8l-2 9 12-14h-9Z',
  'M12 1l3 7 8 1-6 6 2 8-7-4-7 4 2-8-6-6 8-1Z',
  'M5 2h14v2h4v5q0 6-7 6l-2 2v3h4v3H6v-3h4v-3l-2-2Q1 15 1 9V4h4ZM5 7H3v2q0 3 3 3ZM19 7l-1 5q3 0 3-3V7Z'
];

function medal([target, title], index, score) {
  const earned = score >= target;
  return `<button type="button" class="pw-medal ${earned ? 'earned' : ''}" data-index="${index}"
      aria-label="${title}, ${target} sales, ${earned ? 'earned' : 'locked'}" aria-pressed="false">
    <svg viewBox="0 0 56 57" aria-hidden="true">
      <path fill="currentColor" d="M10 31h36v26l-18-7-18 7Z"/>
      <path fill="#100f18" opacity=".5" d="M14 36h28v14l-14-5-14 5Z"/>
      <path fill="currentColor" stroke="#090e18" stroke-width="2" d="M28 1L51 12v23L28 48 5 35V12Z"/>
      <path fill="#fff" opacity=".45" d="M28 2L50 13 28 8 6 13Z"/>
      <path fill="#151928" d="M28 6L46 15V32L28 42 10 32V15Z"/>
      <path fill="currentColor" transform="translate(16 12)" fill-rule="evenodd" d="${icons[index]}"/>
    </svg><b>${target}</b></button>`;
}

// Short, gesture-only major pentatonic arpeggios. Reuse the review mute and volume bus.
function jingle(audioBus, index, earned) {
  if (document.hidden) return;
  try {
    const bus = audioBus();
    if (!bus) return;
    const { context, output } = bus;
    const notes = earned ? [0, 4, 7, 12, 16, 19].slice(0, index + 2) : [0];
    notes.forEach((note, i) => {
      const start = context.currentTime + i * .076;
      const osc = context.createOscillator(), gain = context.createGain();
      osc.type = 'triangle';
      osc.frequency.value = earned ? 392 * 2 ** (note / 12) : 247;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(earned ? .105 : .045, start + .005);
      gain.gain.exponentialRampToValueAtTime(.0001, start + (earned ? .35 : .09));
      osc.connect(gain).connect(output);
      osc.start(start);
      osc.stop(start + .36);
    });
  } catch {} // Missing audio support must never prevent inspecting a medal.
}

let currentPanel = 'character';
function dashboard(el, stats, audioBus) {
  const { phase, xp, score, counts, unmatched, uncertain } = stats;
  const won = score >= goal;
  const next = badges.findIndex(([target]) => score < target);
  const percent = Math.min(100, Math.floor(100 * score / goal));
  el.innerHTML = `<section class="pw-home ${won ? 'cleared' : ''}" aria-label="Adventure">
    <div class="pw-switch" role="group" aria-label="Adventure screens">
      <button type="button" data-screen="character" aria-controls="pw-character">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21h18v-2q0-6-9-6t-9 6ZM17 7a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z"/></svg>Character
      </button>
      <button type="button" data-screen="quest" aria-controls="pw-quest">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2h2v1c6-4 8 4 15 0v11c-7 4-9-4-15 0v8H4Z"/></svg>Quest
      </button>
    </div>
    <div id="pw-character">
      ${characterPanel()}
      <button type="button" class="pw-to-quest" aria-controls="pw-quest">
        <span><small>January 2027</small>Plumbing quest</span><b>${number(score)} / ${goal} sales</b>
        <span aria-hidden="true">›</span>
      </button>
    </div>
    <section id="pw-quest" aria-label="Plumbing quest">
    <div class="pw-stage">
      ${rooftop()}
      <div class="pw-title">
        <div class="pw-level">Quest 01</div>
        <h1>Plumbing</h1>
        <span>January 2027</span>
      </div>
    </div>
    <div class="pw-mission">
      <div class="pw-line">
        <div><span class="pw-kicker">January sales</span>
        <div class="pw-score"><strong>${number(score)}</strong> / ${goal}</div></div>
        <div class="pw-status"><b>${phase}</b><span>${won ? 'Gold kit unlocked' : phase === 'Ended' ? 'Mission closed' : (goal - score) + ' to go'}</span></div>
      </div>
      <div class="pw-meter" role="progressbar" aria-label="January plumbing sales" aria-valuenow="${Math.min(goal,score)}" aria-valuemin="0" aria-valuemax="${goal}">
        <div style="width:${percent}%"></div>
      </div>
      <div class="pw-line pw-mission-caption"><span>${won ? 'Mission complete' : 'Sell 50 plumbing commercials'}</span><b>${percent}%</b></div>
      ${unmatched || uncertain ? `<a class="pw-warning" href="#orders">Excluded from goal · ${[unmatched && unmatched+' missing trade', uncertain && uncertain+' unverified'].filter(Boolean).join(' · ')} → Orders</a>` : ''}
      <div class="pw-badges">
        <div class="pw-line"><h2>Sales medals</h2><span>${won ? badges.length : next} / ${badges.length} earned</span></div>
        <div class="pw-rack">${badges.map((badge, i) => medal(badge, i, score)).join('')}</div>
        <div class="pw-detail" aria-live="polite"></div>
      </div>
    </div>
    ${won ? `<div class="pw-reward">
      <div><b>Master plumber</b><span>Quest 01 complete</span></div>
      <button type="button" aria-pressed="false">Gold kit</button>
    </div>` : ''}
    </section>
    <details class="pw-xp">
      <summary><span class="pw-gem" aria-hidden="true">◆</span><span>Career XP<small>All industries</small></span>
        <strong>${number(xp)} XP</strong></summary>
      <div class="pw-records">
        ${rewards.map(([key, label, rate]) => `<div data-xp="${key}"><span>${label}</span><span>${number(counts[key])} × ${rate}</span><b>${number(counts[key]*rate)} XP</b></div>`).join('')}
        <p>Each business earns credit once per step. Approvals and rejections count equally. Only replies explicitly marked interested qualify. Each paid or delivered order earns sale XP once.</p>
        <p>Totals reflect current records and can go down after corrections. January uses the payment date, or the order date if missing, in your device’s time zone. Plumbing comes from the order or its linked client page.</p>
      </div>
    </details>
    <nav class="pw-actions" aria-label="Mission shortcuts">
      <a href="#ready"><span aria-hidden="true">▶</span> Process</a><a href="#outreach">Outreach</a><a href="#orders">Orders</a>
    </nav>
    <div class="pw-links"><a href="#today">Today’s overview</a><a href="#settings">Sound settings</a></div>
  </section>`;
  const switches = [...el.querySelectorAll('[data-screen]')];
  function show(name) {
    currentPanel = name;
    for (const button of switches) {
      const active = button.dataset.screen === name;
      button.setAttribute('aria-pressed', String(active));
      el.querySelector('#' + button.getAttribute('aria-controls')).hidden = !active;
    }
  }
  switches.forEach(button => button.onclick = () => show(button.dataset.screen));
  el.querySelector('.pw-to-quest').onclick = () => {
    show('quest');
    switches[1].focus({ preventScroll: true });
    el.querySelector('.pw-switch').scrollIntoView({ block: 'nearest' });
  };
  show(currentPanel);
  if (won) {
    const button = el.querySelector('.pw-reward button');
    function equip(enabled) {
      el.querySelector('.pw-sheet').classList.toggle('pw-gilded', enabled);
      el.querySelector('.pw-stage').classList.toggle('pw-gold', enabled);
      button.setAttribute('aria-pressed', String(enabled));
      button.textContent = enabled ? 'Gold kit · On' : 'Gold kit · Off';
    }
    let enabled = true;
    try { enabled = localStorage.getItem('pwPlumbingGold') !== 'off'; } catch {}
    equip(enabled);
    button.onclick = () => {
      enabled = !enabled;
      equip(enabled);
      jingle(audioBus, 4, enabled);
      try { localStorage.setItem('pwPlumbingGold', enabled ? 'on' : 'off'); } catch {}
    };
  }
  const buttons = [...el.querySelectorAll('.pw-medal')];
  const detail = el.querySelector('.pw-detail');
  function select(index, tapped) {
    const [target, title] = badges[index], earned = score >= target;
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    const remaining = target - score;
    const hint = earned ? 'Earned' : phase === 'Ended' ? 'Locked' : remaining + (remaining === 1 ? ' more sale' : ' more sales');
    detail.innerHTML = `<b>${!tapped && !earned && phase !== 'Ended' ? 'Next · ' : ''}${title}</b><span>${hint}</span>`;
    if (!tapped) return;
    jingle(audioBus, index, earned);
    if (earned && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const button = buttons[index];
      for (let i = 0; i < 10; i++) {
        const spark = document.createElement('i');
        spark.style.setProperty('--angle', i * 36 + 'deg');
        button.append(spark);
        setTimeout(() => spark.remove(), 680);
      }
    }
  }
  buttons.forEach((button, i) => button.onclick = () => select(i, true));
  select(won ? badges.length - 1 : next, false);
  return bindCharacter(el, stats, index => jingle(audioBus, index, true));
}

// Private game annotations only. Store IDs per signed-in user, never subjects,
// messages or names. A correction changes XP without editing the prospect.
function interestPicker(el, data, key, audioBus, updateCharacter) {
  const choices = replyChoices(data.prospects, data.marked);
  if (!choices.size) return;
  const picker = document.createElement('details');
  picker.className = 'pw-interest';
  picker.innerHTML = `<summary>Confirm interested replies</summary>
    <p>Mark positive replies for +50 XP each. Saved on this device only. This won’t contact anyone or change their client record.</p>
    <div role="status"></div>`;
  const list = document.createElement('section');
  picker.append(list);
  el.querySelector('.pw-records').append(picker);
  for (const [id, name] of choices) {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.checked = data.marked.has(id);
    input.onchange = () => {
      const message = picker.querySelector('[role=status]');
      const updated = new Set(data.marked);
      if (input.checked) updated.add(id); else updated.delete(id);
      try { localStorage.setItem(key, JSON.stringify([...updated])); }
      catch {
        input.checked = !input.checked;
        message.textContent = 'Could not save on this device. XP unchanged.';
        return;
      }
      data.marked = updated;
      const { xp, counts } = missionStats(data);
      updateCharacter({ xp, counts });
      el.querySelector('.pw-xp strong').textContent = number(xp) + ' XP';
      const row = el.querySelector('[data-xp="interest"]');
      const rate = rewards.find(([key]) => key === 'interest')[2];
      row.querySelector('span+span').textContent = number(counts.interest) + ' × ' + rate;
      row.querySelector('b').textContent = number(counts.interest * rate) + ' XP';
      message.textContent = input.checked ? '+50 XP · Saved here' : '−50 XP · Removed';
      if (input.checked) jingle(audioBus, 0, true);
    };
    label.append(input, document.createTextNode(name));
    list.append(label);
  }
}

export async function mountHome(el, { api, audioBus, userId, retry }) {
  let stats, data;
  const key = 'pwInterested:' + userId;
  let marked = new Set();
  try {
    const ids = userId && JSON.parse(localStorage.getItem(key));
    if (Array.isArray(ids)) marked = new Set(ids);
  } catch {}
  try {
    const [{ orders }, { prospects }, { done }, { names }] = await Promise.all(
      ['listOrders', 'listProspects', 'listRejectDone', 'listFlaggedNames'].map(action => api(action))
    );
    data = { orders, prospects, done, names, marked };
    stats = missionStats(data);
  } catch {
    el.innerHTML = '<div class="card"><h1>Mission stats unavailable</h1><p>Couldn’t load all records. Your work is safe.</p><button class="btn">Try again</button> <a href="#ready">Open Process</a></div>';
    el.querySelector('button').onclick = retry;
    return;
  }
  const updateCharacter = dashboard(el, stats, audioBus);
  if (userId) interestPicker(el, data, key, audioBus, updateCharacter);
}
