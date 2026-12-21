import { rewards, mageRank } from './mission.js?v=3';
import { townItems, collect } from './items.js?v=1';

const number = n => n.toLocaleString('en-US');
function sourceLabel(count, label, rate) {
  const action = count === 1 ? label.replace(/ies$/, 'y').replace(/ches$/, 'ch').replace(/s$/, '') : label;
  return number(count) + ' ' + action.toLowerCase() + ' × ' + rate + ' XP';
}

const skills = [
  {
    name: 'Charisma', color: '#ff9bb6', keys: ['pitches', 'interest'], step: 100,
    path: 'M12 21C-6 10 5 0 12 7C19 0 30 10 12 21ZM5 12h4l2-3 2 6 2-3h4'
  },
  {
    name: 'Persuasion', color: '#ffc46a', keys: ['sales'], step: 500,
    path: 'M2 6l5 5 5-8 5 8 5-5-3 11H5ZM6 20h12M11 13h2'
  },
  {
    name: 'Magic', color: '#82e8ff', keys: ['videos'], step: 50,
    path: 'M10 4l2 7 7 2-7 2-2 7-2-7-7-2 7-2ZM18 1v7M15 4.5h6M19 18v4M17 20h4'
  },
  {
    name: 'Insight', color: '#9de6ae', keys: ['reviews'], step: 100,
    path: 'M1 12Q12-3 23 12Q12 27 1 12ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM12 1v2M12 21v2'
  }
];

// Rank 1 starts at zero. Each rank costs one more step than the last.
// Derive everything from the same XP as Home so undo and corrections propagate.
export function characterStats({ xp, counts }) {
  const ranks = skills.map(({ keys, step }) => {
    const sources = rewards.filter(([key]) => keys.includes(key));
    const points = sources.reduce((sum, [key, , rate]) => sum + counts[key] * rate, 0);
    const rank = Math.floor((1 + Math.sqrt(1 + 8 * points / step)) / 2);
    const start = step * rank * (rank - 1) / 2;
    const needed = rank * step;
    return { rank, points, sources: sources.map(([key, label, rate]) => [counts[key], label, rate]), remaining: start + needed - points, percent: (points - start) / needed * 100 };
  });
  return { level: 1 + Math.floor(xp / 1000), progress: xp % 1000, ranks };
}

function constellation() {
  const stars = Array.from({ length: 58 }, (_, i) =>
    `<circle cx="${(i * 73) % 191}" cy="${(i * i * 13 + i * 11) % 248}" r="${i%5 ? .7 : 1.3}"/>`);
  const marks = Array.from({ length: 24 }, (_, i) =>
    `<path transform="rotate(${15*i})" d="${i%3 ? 'M0 -83v5' : 'M0 -88l3 7-3 6-3-6Z'}"/>`);
  return `<svg class="pw-night" aria-hidden="true" viewBox="0 0 200 360" preserveAspectRatio="none">
    <g fill="#fff4cb">${stars.join('')}</g>
    <g transform="translate(102 100)" fill="none" stroke="currentColor" stroke-width=".7">
      <circle r="88"/><circle r="84"/><circle r="75"/><circle r="70" stroke-dasharray="1 3"/>
      <g class="pw-orbit">${marks.join('')}
        <path d="M0 -75L65 37H-65ZM0 75L65 -37H-65Z" opacity=".48"/>
      </g>
    </g>
    <path fill="#314962" d="M0 172l20-21 24 38 13-11 33 48 36-34 15 13 22-49 37 41V360H0Z"/>
    <path fill="#162940" d="M0 191l32 34 43 21 34-9 51-35 40-13V360H0Z"/>
    <path fill="#101727" d="M0 224l11 9v-19l3-1v-14l5-13 5 13v14l5 1v28l35 17 68-3 35-29v-17l4-1v-19l4-13 5 13v18l4 2v8l16-9V360H0Z"/>
    <path stroke="#efbe7a" stroke-width="2" d="M19 204v6m3 12v5m153-30v6m-4 13v5"/>
  </svg>`;
}

export function characterPanel() {
  return `<section class="pw-sheet" aria-label="Character">
    <div class="pw-hero">
      <div class="pw-portrait">
        ${constellation()}
        <div class="pw-sigil" aria-hidden="true"></div>
        <pw-mage class="pw-figure">
          <img src="./mage.webp?v=1" alt="A hooded mage with a floating blue crystal above his staff" width="941" height="1672">
          <video muted loop playsinline preload="none" disablepictureinpicture aria-hidden="true" width="720" height="1280"></video>
          <div class="pw-crystal" aria-hidden="true"></div>
          <button type="button" class="pw-motion" aria-label="Play mage animation" hidden></button>
        </pw-mage>
      </div>
      <div class="pw-attributes">
        <div class="pw-class"><h1>Mage</h1><span></span></div>
        ${skills.map(({name,color,path}) => `<button type="button" style="--tone:${color}" aria-pressed="false">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.7" aria-hidden="true"><path d="${path}"/></svg>
          <span>${name}</span><b></b><i aria-hidden="true"></i>
        </button>`).join('')}
      </div>
    </div>
    <div class="pw-experience">
      <div class="pw-line"><b></b><span></span></div>
      <div class="pw-level-bar"><i></i></div>
    </div>
    <div class="pw-skill-info" aria-live="polite"></div>
  </section>
  <section class="pw-items" aria-label="Treasures">
    <div class="pw-line"><h2>Treasures</h2><span></span></div>
    <div class="pw-item-grid">
      ${townItems.map(({ key }) => `<button type="button" class="pw-item" data-item="${key}" aria-pressed="false">
        <img src="./items/${key}.webp?v=1" width="96" height="96" alt="" loading="lazy" decoding="async"><span></span>
      </button>`).join('')}
    </div>
    <div class="pw-item-info" aria-live="polite"></div>
  </section>`;
}

const day = text => {
  const [y, m, d] = text.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

// One treasure per village reached. Locked ones stay dark until the mage gets there.
function bindItems(el, userId) {
  const box = el.querySelector('.pw-items');
  const tiles = [...box.querySelectorAll('.pw-item')];
  const info = box.querySelector('.pw-item-info');
  let state, emails = 0, phase, selected = -1;
  function describe(index) {
    const item = townItems[index], date = state.found[item.key];
    if (date) return `<b>${item.name}</b><span>Found in ${item.town} · ${day(date)}</span>`;
    const away = item.spells - emails;
    return `<b>Reach ${item.town}</b><span>${phase === 'Ended' ? 'Not reached this campaign'
      : away.toLocaleString('en-US') + (away === 1 ? ' spell away' : ' spells away')}</span>`;
  }
  function choose(index) {
    selected = index;
    tiles.forEach((tile, i) => tile.setAttribute('aria-pressed', String(i === index)));
    if (index >= 0) { info.innerHTML = describe(index); return; }
    const next = townItems.find(item => !state.found[item.key]);
    info.innerHTML = next ? `<b>Next treasure</b><span>Reach ${next.town} · ${(next.spells - emails).toLocaleString('en-US')} spells away</span>`
      : '<b>Every treasure found</b><span>All 10 villages reached</span>';
  }
  tiles.forEach((tile, i) => tile.onclick = () => choose(selected === i ? -1 : i));
  return stats => {
    emails = stats.emails;
    phase = stats.phase;
    state = collect(userId, emails);
    const count = Object.keys(state.found).length;
    box.querySelector('.pw-line span').textContent = count + ' / ' + townItems.length;
    tiles.forEach((tile, i) => {
      const { key, name, town } = townItems[i];
      const found = Boolean(state.found[key]);
      tile.classList.toggle('found', found);
      tile.classList.toggle('new', state.fresh.has(key));
      tile.querySelector('span').textContent = found ? name : town;
      tile.setAttribute('aria-label', found ? `${name}, found in ${town}` : `Locked, reach ${town}`);
    });
    choose(selected);
  };
}

export function bindCharacter(el, stats, chime, userId) {
  const items = bindItems(el, userId);
  const sheet = el.querySelector('.pw-sheet');
  const buttons = [...sheet.querySelectorAll('.pw-attributes button')];
  const info = sheet.querySelector('.pw-skill-info');
  let selected = 2;
  let current, mage;
  function choose(index) {
    selected = index;
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
    const { name, color } = skills[index];
    const { rank, sources, remaining, points } = current.ranks[index];
    sheet.style.setProperty('--spell', color);
    info.innerHTML = `<div class="pw-line"><b>${name} · Rank ${rank}</b><span>${number(points)} XP</span></div>
      <div>${sources.map(([count, label, rate]) => sourceLabel(count, label, rate)).join('<br>')}</div>
      <div>${number(remaining)} XP to rank ${rank + 1}</div>`;
  }
  buttons.forEach((button, i) => button.onclick = () => {
    choose(i);
    chime(i);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const crystal = sheet.querySelector('.pw-crystal');
    const sparks = 12 + 3 * (mage.level - 1);
    for (let j = 0; j < sparks; j++) {
      const particle = document.createElement('i');
      particle.style.setProperty('--angle', 360 * j / sparks + 'deg');
      crystal.append(particle);
      setTimeout(() => particle.remove(), 900);
    }
  });
  function update(next) {
    current = characterStats(next);
    const { level, progress, ranks } = current;
    mage = mageRank(next.score);
    sheet.querySelector('.pw-class h1').textContent = mage.title;
    sheet.style.setProperty('--mastery', (mage.level - 1) / (mage.maxLevel - 1));
    sheet.querySelector('.pw-class span').textContent = 'Level ' + mage.level;
    sheet.querySelector('.pw-experience b').textContent = number(next.xp) + ' XP';
    sheet.querySelector('.pw-experience span').textContent = number(1000 - progress) + ' XP to tier ' + number(level + 1);
    sheet.querySelector('.pw-level-bar i').style.width = progress / 10 + '%';
    buttons.forEach((button, i) => {
      button.querySelector('b').textContent = ranks[i].rank;
      button.setAttribute('aria-label', skills[i].name + ', rank ' + ranks[i].rank);
      button.querySelector('i').style.setProperty('--progress', ranks[i].percent + '%');
    });
    choose(selected);
    items(next);
  }
  update(stats);
  return update;
}

// Home can render offscreen while a different tab or client is open.
// Start only when visible, and release observers when the view is replaced.
if (globalThis.customElements && !customElements.get('pw-mage')) {
  customElements.define('pw-mage', class extends HTMLElement {
    connectedCallback() {
      const video = this.querySelector('video');
      const playButton = this.querySelector('.pw-motion');
      if (!video.canPlayType('video/webm; codecs="vp9"') || !window.IntersectionObserver) return;
      video.muted = true;
      const reduced = matchMedia('(prefers-reduced-motion: reduce)');
      let visible = false, enabled = !reduced.matches && !navigator.connection?.saveData;
      const fallback = () => {
        enabled = false;
        video.pause();
        this.classList.remove('has-loop');
        playButton.hidden = true;
      };
      const sync = () => {
        if (!enabled || !visible || document.hidden) {
          video.pause();
          return;
        }
        if (!video.src) video.src = './mage_idle_loop_30s_alpha.webm';
        video.play().catch(error => {
          if (error.name === 'AbortError') return;
          fallback();
          if (error.name === 'NotAllowedError') playButton.hidden = false;
        });
      };
      video.onerror = fallback;
      video.onplaying = () => {
        // Some mobile decoders play VP9 but discard alpha. Check a clear corner
        // once before hiding the still, so a black rectangle never covers the sky.
        if (!this.classList.contains('has-loop')) {
          try {
            const ctx = document.createElement('canvas').getContext('2d');
            if (!ctx) return fallback();
            ctx.drawImage(video, 0, 0, 1, 1, 0, 0, 1, 1);
            if (ctx.getImageData(0, 0, 1, 1).data[3] > 128) return fallback();
          } catch { return fallback(); }
          this.classList.add('has-loop');
        }
        playButton.hidden = true;
      };
      // Offer manual playback only when autoplay is unavailable or turned off.
      playButton.onclick = () => {
        enabled = true;
        playButton.hidden = true;
        sync();
      };
      const preferenceChanged = () => {
        enabled = !reduced.matches && !navigator.connection?.saveData;
        if (!enabled) this.classList.remove('has-loop');
        playButton.hidden = enabled;
        sync();
      };
      playButton.hidden = enabled;
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
      });
      observer.observe(this);
      reduced.addEventListener('change', preferenceChanged);
      document.addEventListener('visibilitychange', sync);
      this.dispose = () => {
        observer.disconnect();
        reduced.removeEventListener('change', preferenceChanged);
        document.removeEventListener('visibilitychange', sync);
        video.pause();
      };
    }
    disconnectedCallback() { this.dispose?.(); }
  });
}
