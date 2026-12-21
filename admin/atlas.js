import { badges } from './mission.js?v=1';

// Positions and road bends are percentages of the square valley illustration.
const landmarks = [
  { name: 'Springhaven', x: 29, y: 88, cue: 'spring' },
  { name: 'Copper Mill', x: 61, y: 74, cue: 'mill', path: 'M29 88 C38 88 55 86 61 82 S57 76 61 74' },
  { name: 'High Aqueduct', x: 51, y: 44, cue: 'bridge', path: 'M61 74 Q63 71 71 70 C78 69 66 57 73 55 S84 49 71 47 L51 44' },
  { name: 'Brass Pumpworks', x: 21, y: 37, cue: 'forge', path: 'M51 44 L30 41 Q17 41 21 37' },
  { name: 'Crystal Citadel', x: 69, y: 17, cue: 'citadel', path: 'M21 37 Q33 34 41 31 C61 28 39 28 51 26 S53 22 69 17' }
];

export function valley(score) {
  const roads = landmarks.slice(1).map(({ path }, i) => {
    const from = badges[i][0], to = badges[i + 1][0];
    const percent = Math.min(100, 100 * (score - from) / (to - from));
    return `<path class="pw-trail" d="${path}"/>
      <path class="pw-dots" d="${path}"/>
      ${percent > 0 ? `<path class="pw-visited" d="${path}" pathLength="100" stroke-dasharray="${percent} 101"/>` : ''}`;
  });
  const pins = landmarks.map(({ name, x, y }, i) => {
    const [target, medal] = badges[i], earned = score >= target;
    return `<button type="button" class="pw-pin ${earned ? 'earned' : ''}" style="left:${x}%;top:${y}%"
      aria-label="${name}, ${target} ${target === 1 ? 'sale' : 'sales'}, ${medal}, ${earned ? 'earned' : 'locked'}"
      aria-pressed="false" aria-controls="pw-landmark">
      <b>${target}</b>${earned ? '<span aria-hidden="true">✓</span>' : ''}</button>`;
  });
  return `<div class="pw-valley" role="group" aria-label="Sales milestones">
    <img src="./valley.webp?v=1" width="1254" height="1254" alt="A path leads from a village through the waterworks to a crystal castle">
    <svg viewBox="0 0 100 100" aria-hidden="true">${roads.join('')}</svg>
    <i aria-hidden="true" class="pw-beacon"></i>
    ${pins.join('')}
  </div><div id="pw-landmark" aria-live="polite"></div>`;
}

export function bindMap(el, { score, phase }, play) {
  const pins = [...el.querySelectorAll('.pw-pin')];
  const next = badges.findIndex(([target]) => target > score);
  const detail = el.querySelector('#pw-landmark');
  function select(index, tapped) {
    const [target, medal] = badges[index], remaining = target - score;
    const { name, cue } = landmarks[index];
    const earned = remaining <= 0;
    const hint = earned ? 'Medal earned' : phase === 'Ended' ? 'Locked'
      : remaining + (remaining === 1 ? ' more sale' : ' more sales');
    pins.forEach((pin, i) => pin.setAttribute('aria-pressed', String(index === i)));
    detail.innerHTML = `<div><small>${index === next && phase !== 'Ended' ? 'Next stop' : 'Landmark ' + (index+1)}</small>
      <h2>${name}</h2></div><div><b>${hint}</b><span>${medal}</span></div>`;
    if (!tapped) return;
    play(!earned && cue === 'citadel' ? 'scout' : cue, !earned);
    if (earned && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      for (let i = 0; i < 10; i++) {
        const spark = document.createElement('i');
        spark.style.setProperty('--angle', i * 36 + 'deg');
        pins[index].append(spark);
        setTimeout(() => spark.remove(), 680);
      }
    }
  }
  pins.forEach((pin, i) => pin.onclick = () => select(i, true));
  select(next < 0 ? pins.length - 1 : next, false);
}
