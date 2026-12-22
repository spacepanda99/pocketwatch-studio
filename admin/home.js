import { goal, missionStats, replyChoices, initialActivity, mageRank } from './mission.js?v=3';
import { characterPanel, bindCharacter } from './character.js?v=9';
import { mageFrom, siteEntry } from './mage-core.js?v=1';
import { valley, bindMap } from './atlas.js?v=8';
import { soundtrack } from './atlas-audio.js?v=4';

const number = n => n.toLocaleString('en-US');
let currentPanel = 'character';
function dashboard(el, stats, mage, shared, play, progress, saveItems) {
  const { phase, score, unmatched, uncertain } = stats;
  const { xp } = mage;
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
    ${progress.note ? `<p class="pw-warning">${progress.note}</p>` : ''}
    <details class="pw-xp">
      <summary><span class="pw-gem" aria-hidden="true">◆</span><span>Adventure XP<small>Both admins</small></span>
        <strong>${number(xp)} XP</strong></summary>
      <div class="pw-records">
        ${mage.records.map(([site, label, count, rate]) => `<div><span>${site} · ${label}</span><span>${number(count)} × ${rate}</span><b>${number(count*rate)} XP</b></div>`).join('')}
        <p>One mage for Pocket Watch and ProfilePilot: work on either admin raises the same level and skills. Each business earns credit once per step. Approvals and rejections count equally. Only replies explicitly marked interested qualify. Each paid or delivered order earns sale XP once.</p>
        <p>Trial activity is excluded. Pocket Watch’s review, video and reply progress starts at this campaign’s first visit. Corrections can lower XP. Sunstones stay with this quest: January uses the payment date, or the order date if missing, in your device’s time zone. Plumbing comes from the order or its linked client page.</p>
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
    let enabled = progress.gold !== false;
    equip(enabled);
    button.onclick = () => {
      enabled = !enabled;
      equip(enabled);
      play(enabled ? 'citadel' : 'scout');
      progress.save({ gold: enabled });
    };
  }
  // The fourth chime is still named insight in the sound file; the skill is Wisdom now.
  return bindCharacter(el, mage, shared, stats, index => play(['charisma', 'persuasion', 'magic', 'insight'][index]), progress, saveItems);
}

// Private game annotations only: business IDs, never subjects, messages or names. A correction changes XP without
// editing the prospect. Saved with the rest of this quest's progress, online (see loadProgress).
function interestPicker(el, data, progress, play, refresh) {
  const choices = replyChoices(data.prospects, data.marked);
  if (!choices.size) return;
  const picker = document.createElement('details');
  picker.className = 'pw-interest';
  picker.innerHTML = `<summary>Confirm interested replies</summary>
    <p>Mark positive replies for +50 XP each. This won’t contact anyone or change their client record.</p>
    <div role="status"></div>`;
  const list = document.createElement('section');
  picker.append(list);
  el.querySelector('.pw-records').append(picker);
  for (const [id, name] of choices) {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.checked = data.marked.has(id);
    input.onchange = async () => {
      const message = picker.querySelector('[role=status]');
      const updated = new Set(data.marked);
      if (input.checked) updated.add(id); else updated.delete(id);
      if (!progress.save({ interested: [...updated] })) {
        input.checked = !input.checked;
        message.textContent = 'Could not save. XP unchanged.';
        return;
      }
      data.marked = updated;
      await refresh();
      message.textContent = input.checked ? '+50 XP · Saved' : '−50 XP · Removed';
      if (input.checked) play('charisma');
    };
    label.append(input, document.createTextNode(name));
    list.append(label);
  }
}

// This quest's game progress lives online now (mage/{uid}/quests/sunstones), so every device and the ProfilePilot
// admin's shared mage see the same thing. It used to be kept per browser in localStorage; whatever this browser still
// holds is merged in (earliest baseline, every interested mark, every treasure with its first date) and kept as a
// copy for when the online record can't be reached.
const QUEST = 'sunstones';
const local = {
  get(key) { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } }
};
const validBaseline = b => b && typeof b === 'object' && ['reviews', 'videos', 'interest'].every(k => Array.isArray(b[k]));
const progressCache = new Map();
async function loadProgress(userId, data) {
  if (progressCache.has(userId)) return progressCache.get(userId);
  const keys = { start: 'pwStart:sunstones:' + userId, interested: 'pwInterested:sunstones:' + userId, items: 'pwItems:sunstones:' + userId };
  const here = { baseline: local.get(keys.start), interested: local.get(keys.interested), items: local.get(keys.items) };
  let goldHere = null;
  try { const g = localStorage.getItem('pwPlumbingGold'); if (g) goldHere = g !== 'off'; } catch {}
  let online = null, reachable = false;
  const store = userId ? await import('./mage-store.js?v=1').catch(() => null) : null;
  if (store) {
    try { online = (await store.readQuest(userId, QUEST)) || {}; reachable = true; }
    catch (err) { console.warn('Quest progress offline:', err && err.code); }
  }
  online = online || {};
  const baseline = validBaseline(online.baseline) ? online.baseline : validBaseline(here.baseline) ? here.baseline : initialActivity(data);
  const marked = new Set([...(Array.isArray(online.interested) ? online.interested : []), ...(Array.isArray(here.interested) ? here.interested : [])]);
  const items = { ...(here.items && typeof here.items === 'object' ? here.items : {}) };
  for (const [k, day] of Object.entries(online.items || {})) if (!items[k] || day < items[k]) items[k] = day;
  const gold = typeof online.gold === 'boolean' ? online.gold : goldHere;
  const progress = { baseline, marked, items, gold, shared: reachable, note: '' };
  // Firestore documents top out at 1 MB, so a very large baseline stays on this device only.
  const baselineFits = JSON.stringify(baseline).length < 700000;
  progress.save = patch => {
    if (patch.interested) local.set(keys.interested, patch.interested);
    if (patch.items) local.set(keys.items, patch.items);
    if (patch.baseline) local.set(keys.start, patch.baseline);
    if ('gold' in patch) { try { localStorage.setItem('pwPlumbingGold', patch.gold ? 'on' : 'off'); } catch {} }
    if (!reachable) return true;
    const out = { ...patch };
    if (out.baseline && !baselineFits) delete out.baseline;
    store.writeQuest(userId, QUEST, out).catch(err => console.warn('Quest progress not saved online:', err && err.code));
    return true;
  };
  local.set(keys.start, baseline);
  const first = {};
  if (!validBaseline(online.baseline) && baselineFits) first.baseline = baseline;
  if (!Array.isArray(online.interested) || online.interested.length !== marked.size) first.interested = [...marked];
  if (Object.keys(items).length !== Object.keys(online.items || {}).length) first.items = items;
  if (typeof online.gold !== 'boolean' && gold != null) first.gold = gold;
  if (Object.keys(first).length) progress.save(first);
  if (!reachable) progress.note = 'Game progress couldn’t reach the online record, so this browser’s copy is showing.';
  else if (!baselineFits) progress.note = 'The review history is too large to keep online, so it stays on this browser.';
  progressCache.set(userId, progress);
  return progress;
}

async function sharedMage(userId, counts) {
  const fallback = { mage: mageFrom({ pocketwatch: siteEntry('pocketwatch', counts) }), shared: false };
  if (!userId) return fallback;
  try { return await (await import('./mage-store.js?v=1')).syncMage(userId, 'pocketwatch', counts); }
  catch { return fallback; }
}

export async function mountHome(el, { api, audioBus, userId, retry }) {
  // Fetch the audio alongside the mission records. Playback still needs a gesture.
  const play = soundtrack(el, audioBus);
  let stats, data, progress, mage, shared;
  try {
    const [{ orders }, { prospects }, { done }, { names }] = await Promise.all(
      ['listOrders', 'listProspects', 'listRejectDone', 'listFlaggedNames'].map(action => api(action))
    );
    data = { orders, prospects, done, names, marked: new Set() };
    progress = await loadProgress(userId, data);
    data.marked = progress.marked;
    data.baseline = progress.baseline;
    stats = missionStats(data);
    ({ mage, shared } = await sharedMage(userId, stats.counts));
  } catch {
    el.innerHTML = '<div class="card"><h1>Mission stats unavailable</h1><p>Couldn’t load all records. Your work is safe.</p><button class="btn">Try again</button> <a href="#ready">Continue Quest</a></div>';
    el.querySelector('button').onclick = retry;
    el.querySelector('a').onclick = () => play('resume', false, '#ready');
    return;
  }
  const saveItems = found => progress.save({ items: found });
  const updateCharacter = dashboard(el, stats, mage, shared, play, progress, saveItems);
  const refresh = async () => {
    progress.marked = data.marked;
    const fresh = missionStats(data);
    const next = await sharedMage(userId, fresh.counts);
    updateCharacter(next.mage, next.shared, fresh);
    el.querySelector('.pw-xp strong').textContent = number(next.mage.xp) + ' XP';
    const rows = [...el.querySelectorAll('.pw-records > div')];
    next.mage.records.forEach(([, , count, rate], i) => {
      if (!rows[i]) return;
      rows[i].querySelector('span+span').textContent = number(count) + ' × ' + rate;
      rows[i].querySelector('b').textContent = number(count * rate) + ' XP';
    });
  };
  if (userId) interestPicker(el, data, progress, play, refresh);
}
