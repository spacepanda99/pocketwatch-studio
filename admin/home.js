import { goal, rewards, missionStats, replyChoices } from './mission.js?v=1';
import { characterPanel, bindCharacter } from './character.js?v=1';
import { valley, bindMap } from './atlas.js?v=1';
import { soundtrack } from './atlas-audio.js?v=1';

const number = n => n.toLocaleString('en-US');
let currentPanel = 'character';
function dashboard(el, stats, play) {
  const { phase, xp, score, counts, unmatched, uncertain } = stats;
  const won = score >= goal;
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
      <div class="pw-mission">
        <div class="pw-line"><small>Quest 01 · January 2027</small><small>${phase}</small></div>
        <div class="pw-line"><h1>Plumbing</h1><span class="pw-score"><strong>${number(score)}</strong> / ${goal} sales</span></div>
        <div class="pw-meter" role="progressbar" aria-label="January plumbing sales" aria-valuenow="${Math.min(goal,score)}" aria-valuemin="0" aria-valuemax="${goal}">
          <div style="width:${percent}%"></div>
        </div>
      </div>
      ${valley(score)}
      ${unmatched || uncertain ? `<a class="pw-warning" href="#orders">Excluded from goal · ${[unmatched && unmatched+' missing trade', uncertain && uncertain+' unverified'].filter(Boolean).join(' · ')} → Orders</a>` : ''}
      ${won ? `<div class="pw-reward">
      <div><b>Master plumber</b><span>Quest 01 complete</span></div>
      <button type="button" aria-pressed="false">Gold aura</button>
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
    if (name !== currentPanel) play('atlas');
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
      el.querySelector('.pw-valley').classList.toggle('pw-gold', enabled);
      button.setAttribute('aria-pressed', String(enabled));
      button.textContent = enabled ? 'Gold aura · On' : 'Gold aura · Off';
    }
    let enabled = true;
    try { enabled = localStorage.getItem('pwPlumbingGold') !== 'off'; } catch {}
    equip(enabled);
    button.onclick = () => {
      enabled = !enabled;
      equip(enabled);
      play(enabled ? 'citadel' : 'scout');
      try { localStorage.setItem('pwPlumbingGold', enabled ? 'on' : 'off'); } catch {}
    };
  }
  bindMap(el, stats, play);
  return bindCharacter(el, stats, index => play(['charisma', 'persuasion', 'magic', 'insight'][index]));
}

// Private game annotations only. Store IDs per signed-in user, never subjects,
// messages or names. A correction changes XP without editing the prospect.
function interestPicker(el, data, key, play, updateCharacter) {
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
      if (input.checked) play('charisma');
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
  const play = soundtrack(el, audioBus);
  const updateCharacter = dashboard(el, stats, play);
  if (userId) interestPicker(el, data, key, play, updateCharacter);
}
