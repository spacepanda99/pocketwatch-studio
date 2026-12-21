import { goal, rewards, missionStats, replyChoices, initialActivity, mageRank } from './mission.js?v=3';
import { characterPanel, bindCharacter } from './character.js?v=6';
import { valley, bindMap } from './atlas.js?v=7';
import { soundtrack } from './atlas-audio.js?v=4';

const number = n => n.toLocaleString('en-US');
let currentPanel = 'character';
function dashboard(el, stats, play, userId) {
  const { phase, xp, score, counts, unmatched, uncertain } = stats;
  const won = score >= goal;
  const rank = mageRank(score);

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
        <span class="pw-sun-progress">
          <span class="pw-line"><small>The Plumber’s Sunstones</small><b>${number(score)} / ${goal}</b></span>
          <span class="pw-sun-track"><i style="width:${Math.min(score / goal, 1)*100}%"></i></span>
          <span>${rank.next ? `${rank.remaining} ${rank.remaining === 1 ? 'Sunstone' : 'Sunstones'} to reach ${rank.next[1]}` : 'Solar Archmage · Maximum level'}</span>
        </span><span aria-hidden="true">›</span>
      </button>
    </div>
    <section id="pw-quest" aria-label="The Mage’s Quest — The Plumber’s Sunstones">
      <div class="pw-mission"><small>Plumbing · January 2027</small><small>${stats.lit ? 'Complete' : won ? '50 Sunstones' : phase}</small></div>
      ${valley(stats)}
      ${unmatched || uncertain ? `<a class="pw-warning" href="#orders">Excluded from goal · ${[unmatched && unmatched+' missing trade', uncertain && uncertain+' unverified'].filter(Boolean).join(' · ')} → Orders</a>` : ''}
      ${won ? `<div class="pw-reward">
      <div><b>${rank.title}</b><span>50 Sunstones collected</span></div>
      <button type="button" aria-pressed="false">Gold aura</button>
    </div>` : ''}
    </section>
    <nav class="pw-actions" aria-label="Mission shortcuts">
      <a href="#ready" data-cue="resume">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 2l4 1 11 12-3 3L3 6zm10 17 6-6 2 2-2 2 4 4-2 2-4-4-2 2zM21 2l-4 1-4 5 3 3 5-5zM9 13l-2 2-2-2-2 2 2 2-4 4 2 2 4-4 2 2 2-2-2-2 2-2z"/></svg>
        Continue Quest
      </a>
      <a href="#outreach" data-cue="spellbound">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 2l2.7 7.3L20 12l-7.3 2.7L10 22l-2.7-7.3L0 12l7.3-2.7zm9-2 1.4 3.6L24 5l-3.6 1.4L19 10l-1.4-3.6L14 5l3.6-1.4zm1 15 1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/></svg>
        Spellbound
      </a>
      <a href="#orders" data-cue="sunstones">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0l9 8-2 10-7 6-7-6L3 8z"/><path d="M12 1 8 9l4 13 4-13z" fill="#fff3b5"/><path d="M3 8l5 1 4 13zm18 0-5 1-4 13z" fill="#e16e19"/></svg>
        Sunstones
      </a>
    </nav>
    ${stats.temporary ? '<p class="pw-warning">Browser storage is unavailable. Review, video and reply progress will reset on reload.</p>' : ''}
    <details class="pw-xp">
      <summary><span class="pw-gem" aria-hidden="true">◆</span><span>Adventure XP<small>All industries</small></span>
        <strong>${number(xp)} XP</strong></summary>
      <div class="pw-records">
        ${rewards.map(([key, label, rate]) => `<div data-xp="${key}"><span>${label}</span><span>${number(counts[key])} × ${rate}</span><b>${number(counts[key]*rate)} XP</b></div>`).join('')}
        <p>New work earns XP for skills. Sunstones raise your mage rank. Each business earns credit once per step. Approvals and rejections count equally. Only replies explicitly marked interested qualify. Each paid or delivered order earns sale XP once.</p>
        <p>Trial activity is excluded. Review, video and reply progress starts on this browser’s first visit. Corrections can lower XP. January uses the payment date, or the order date if missing, in your device’s time zone. Plumbing comes from the order or its linked client page.</p>
      </div>
    </details>
    <div class="pw-links"><a href="#today">Today’s overview</a><a href="#settings">Sound settings</a></div>
  </section>`;
  for (const link of el.querySelectorAll('.pw-actions a')) {
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      play(link.dataset.cue, false, link.hash);
    });
  }
  const switches = [...el.querySelectorAll('[data-screen]')];
  const reveal = bindMap(el, stats, play);
  function show(name) {
    if (name !== currentPanel) play(name);
    currentPanel = name;

    for (const button of switches) {
      const active = button.dataset.screen === name;
      button.setAttribute('aria-pressed', String(active));
      el.querySelector('#' + button.getAttribute('aria-controls')).hidden = !active;
    }
    if (name === "quest") reveal();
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
  return bindCharacter(el, stats, index => play(['charisma', 'persuasion', 'magic', 'insight'][index]), userId);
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
      const fresh = missionStats(data);
      const { xp, counts } = fresh;
      updateCharacter(fresh);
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

// Only store prior activity IDs, scoped to this user and campaign. Never
// write to the studio records or require another network request on Home.
const starts = new Map();
function campaignBaseline(userId, data) {
  const key = 'pwStart:sunstones:' + userId;
  if (starts.has(key)) return starts.get(key);
  let baseline, temporary = false;
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && ['reviews', 'videos', 'interest'].every(k => Array.isArray(saved[k]))) baseline = saved;
  } catch {}
  if (!baseline) {
    baseline = initialActivity(data);
    try { localStorage.setItem(key, JSON.stringify(baseline)); }
    catch { temporary = true; }
  }
  const result = { baseline, temporary };
  starts.set(key, result);
  return result;
}

export async function mountHome(el, { api, audioBus, userId, retry }) {
  // Fetch the audio alongside the mission records. Playback still needs a gesture.
  const play = soundtrack(el, audioBus);
  let stats, data;
  const key = 'pwInterested:sunstones:' + userId;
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
    const start = campaignBaseline(userId, data);
    data.baseline = start.baseline;
    stats = missionStats(data);
    stats.temporary = start.temporary;
  } catch {
    el.innerHTML = '<div class="card"><h1>Mission stats unavailable</h1><p>Couldn’t load all records. Your work is safe.</p><button class="btn">Try again</button> <a href="#ready">Continue Quest</a></div>';
    el.querySelector('button').onclick = retry;
    el.querySelector('a').onclick = () => play('resume', false, '#ready');
    return;
  }
  const updateCharacter = dashboard(el, stats, play, userId);
  if (userId) interestPicker(el, data, key, play, updateCharacter);
}
