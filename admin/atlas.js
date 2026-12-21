import { goal, distance, perStone, mageRank, mageRanks } from './mission.js?v=3';

// Coordinates refer to the original 1024 × 1536 map. Each stretch represents
// exactly 1,000 emails, regardless of its drawn length.
const towns = [
  ['Dawnport', 269, 1134, 'M110 1149 Q120 1139 124 1108'],
  ['Millbrook', 211, 946, 'M124 1108 C146 1011 290 1049 314 995'],
  ['Thornwood', 504, 813, 'M314 995 Q284 918 420 932 Q488 942 555 916'],
  ['Seawatch', 833, 829, 'M555 916 C629 908 670 906 641 866 S654 821 711 799'],
  ['Highbridge', 506, 646, 'M711 799 Q738 749 641 736 L503 720'],
  ['Silverlake', 165, 602, 'M503 720 L358 713 C312 708 249 732 231 692'],
  ['Ember Keep', 323, 477, 'M231 692 C240 655 389 667 364 629 S430 584 486 568'],
  ['Frostgate', 416, 344, 'M486 568 C559 516 326 506 486 463'],
  ['Skyreach', 669, 259, 'M486 463 Q580 440 554 418 C511 379 699 383 655 350 Q677 316 710 309'],
  ['Crownspire', 784, 110, 'M710 309 C817 297 702 257 812 211 L881 172']
];
const number = value => value.toLocaleString('en-US');
const wagon = `<svg class="mq-cart" viewBox="0 0 70 54" aria-hidden="true">
  <g stroke="#31170b" stroke-width="2.5" stroke-linejoin="round">
    <path fill="#fe9f21" d="M8 24L14 9l8 5L32 1l7 10 9-4 7 18Z"/>
    <path fill="#fff19a" d="M28 19L33 4l6 14M14 17l2-6 6 7" stroke="#ffe380"/>
    <path fill="#a76028" d="M3 19h53l-4 19H8Z"/><path d="M6 27h47M14 20l2 15M45 20l-2 15M53 33l15-7"/>
    <g fill="#542e1c" stroke="#edbd71"><circle cx="17" cy="41" r="10"/><circle cx="45" cy="41" r="10"/></g>
    <path stroke="#e7b666" d="M9 41h16m-8-8v16M37 41h16m-8-8v16"/>
  </g></svg>`;

const symbols = {
  mail: `<path d="M5 10h22v14H5z" fill="#0e8cac" stroke="#baffff" stroke-width="1.4"/>
    <path d="M5 10l11 9 11-9M5 24l8-8m14 8-8-8" stroke="#caffff" stroke-width="1.5" fill="none"/>
    <path d="M5 10h22l-11 8z" fill="#88eeff"/>`,
  gem: `<path d="M16 2l11 9-3 12-8 7-8-7-3-12z" fill="#f98217" stroke="#ffe596"/>
    <path d="M16 2l-5 11-6-2zm0 0 11 9-6 2z" fill="#ffeb99"/>
    <path d="M11 13l5-11 5 11-5 12z" fill="#ffca38"/>
    <path d="M11 13l5-11v11z" fill="white"/><path d="M5 11l11 19-8-7zm22 0L16 30l8-7z" fill="#bf4712"/>`
};

function meter(icon, label, value, max, target) {
  const pct = n => 100 * Math.min(n, max) / max;
  return `<div class="mq-meter mq-${icon}" role="progressbar" aria-label="${label}"
    aria-valuenow="${Math.min(value,max)}" aria-valuemax="${max}" aria-valuetext="${number(value)} of ${number(max)}">
    <svg viewBox="0 0 32 32" aria-hidden="true">${symbols[icon]}</svg>
    <div class="mq-reading"><strong>${label}</strong><span><b>${number(value)}</b> / ${number(max)}</span></div>
    <div class="mq-gauge"><i style="width:${pct(value)}%"></i>
      ${target > 0 && target < max ? `<span class="mq-target" style="left:${pct(target)}%"></span>` : ''}
    </div>
  </div>`;
}

export function valley({ score, emails, camp, gap, due, lit }) {
  const rank = mageRank(score);
  const pace = lit ? 'Crownspire saved' : !emails && !score ? '1 sale per 200 emails'
    : !gap ? 'On pace' : Math.abs(gap) + (Math.abs(gap) === 1 ? ' stone ' : ' stones ') + (gap < 0 ? 'behind pace' : 'ahead of pace');
  return `<div class="pw-valley${lit ? ' mq-lit' : ''}">
    <img class="mq-paper" src="./quest.webp?v=1" width="1024" height="1536"
      alt="The Mage’s Quest — The Plumber’s Sunstones. A road climbs from Dawnport to frozen Crownspire.">
    <svg viewBox="0 0 1024 1536" class="mq-road" aria-hidden="true">
      ${towns.map(([, , , d], i) => {
        const pct = Math.min(100, (emails - i*1000)/10);
        return `<path class="mq-track" d="${d}"/>${pct > 0 ?
          `<path class="mq-travel" d="${d}" pathLength="100" stroke-dasharray="${pct} 101"/>` : ''}`;
      }).join('')}
    </svg>
    <div class="mq-fog" aria-hidden="true"><i></i><i></i></div>
    <svg class="mq-title" viewBox="0 0 400 100" aria-hidden="true">
      <defs>
        <linearGradient id="mq-gold" x2="0" y2="1">
          <stop stop-color="#9a551e"/><stop offset=".26" stop-color="#ffedb2"/>
          <stop offset=".78" stop-color="#ffda81"/><stop offset="1" stop-color="#a36320"/>
        </linearGradient>
      </defs>
      <g stroke="#51260b" stroke-width="3" fill="url(#mq-gold)">
        <path d="M18 27h62v54H18l14-26zM382 27h-62v54h62l-14-26z"/>
        <path d="M48 17Q200 9 352 17v59Q200 84 48 76z"/>
      </g>
      <path d="M53 22Q200 14 347 22v49Q200 79 53 71z" fill="none" stroke="#995921" stroke-width="2"/>
      <text x="200" y="43" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" fill="#32190a">
        <tspan font-size="24" letter-spacing="1.5">THE PLUMBER’S</tspan>
        <tspan x="200" y="69" font-size="29" letter-spacing="3">SUNSTONES</tspan>
      </text>
    </svg>
    <i class="pw-beacon" aria-hidden="true"></i>
    ${towns.map(([name,x,y],i) => `<button type="button" class="pw-pin${emails >= (i+1)*1000 ? ' earned' : ''}"
      style="left:${100*x/1024}%;top:${100*y/1536}%" aria-pressed="false" aria-controls="pw-landmark"
      aria-label="${name}, ${i+1},000 emails"><b>${i+1}K</b></button>`).join('')}
    ${wagon}<img class="mq-mage" src="./mage.webp?v=1" alt="Mage">
    <div class="mq-ledger">
      ${meter('mail', 'Emails sent', emails, distance)}
      ${meter('gem', 'Sunstones', score, goal, due)}
      <div class="mq-pace" data-state="${gap < 0 && !lit ? 'behind' : 'ok'}">
        <span>${pace}</span><strong>${camp}</strong>
      </div>
    </div>
  </div>
  <div id="pw-landmark" aria-live="polite"></div>
  <details class="mq-legend">
    <summary>
      <span>Lv ${rank.level} · ${rank.title}</span>
      <b>${rank.next ? `${rank.remaining} ${rank.remaining === 1 ? 'stone' : 'stones'} to ${rank.next[1]}` : 'Max level'}</b>
    </summary>
    <h2>The Plumber’s Sunstones</h2>
    <p>Winter has frozen the pipes of Crownspire. Each paid plumbing order earns one Sunstone. Gather 50 to become the Solar Archmage and carry the sun’s warmth to the castle.</p>
    <ol class="mq-ranks" aria-label="Mage levels">
      ${mageRanks.map(([target, name], i) => `<li${rank.level === i+1 ? ' aria-current="step"' : ''} class="${score >= target ? 'earned' : ''}">
        <span>Lv ${i+1}</span><b>${name}</b><span>${target} ${target === 1 ? 'stone' : 'stones'}</span>
      </li>`).join('')}
    </ol>
    <p>Each village is 1,000 emails away. Each Sunstone moves the wagon 200 emails. The white mark on the gold bar shows how many stones you need to stay on pace.</p>
    <p>January 2027 plumbing emails count, including follow-ups and hand-logged emails. Calls and forms don’t move the mage. A paid or delivered order counts once, even with several videos. Dates follow your device’s time zone.</p>
  </details>`;

}

// Sample the real curved path, so both pieces and the fog follow all its bends.
function point(paths, value) {
  const at = Math.max(0, Math.min(distance, value)) / 1000;
  const i = Math.min(paths.length - 1, Math.floor(at));
  return paths[i].getPointAtLength(paths[i].getTotalLength() * (at - i));
}

function position(el, {x, y}, shift) {
  el.style.left = (x / 10.24 + shift) + '%';
  el.style.top = y / 15.36 + '%';
}

// Paint once at low resolution. Only transforms animate, never the noise or mask.
let mist;
function texture() {
  if (mist) return mist;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  const pixels = ctx.createImageData(256, 384);
  let seed = 1749;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const noise = new Float32Array(256*384);
  for (let size = 64; size >= 2; size /= 2) {
    const stride = 256/size + 1;
    const values = Array.from({length: stride*(384/size+1)}, () => random() - .5);
    // Wrap each octave horizontally so the two moving tiles meet seamlessly.
    for (let row = 0; row < values.length; row += stride) values[row + stride - 1] = values[row];
    const weight = Math.sqrt(size/64);
    const smooth = v => v*v*(3-2*v);
    for (let y = 0; y < 384; y++) {
      const v = smooth(y%size/size);
      for (let x = 0; x < 256; x++) {
        const u = smooth(x%size/size);
        const i = Math.floor(y/size)*stride + Math.floor(x/size);
        noise[y*256+x] += weight*((1-v)*((1-u)*values[i]+u*values[i+1]) +
          v*((1-u)*values[i+stride]+u*values[i+stride+1]));
      }
    }
  }
  noise.forEach((n,i) => {
    pixels.data.set([207+n*44,222+n*35,239+n*24,Math.min(226,112+n*230)], 4*i);
  });
  ctx.putImageData(pixels,0,0);
  mist = canvas.toDataURL();
  return mist;
}

function veil(fog, paths, emails) {
  if (emails >= distance) { fog.hidden = true; return; }
  const mask = document.createElement('canvas');
  mask.width = 256;
  mask.height = 384;
  const ctx = mask.getContext('2d');
  ctx.scale(.25,.25);
  const here = point(paths, emails);
  const edge = ctx.createLinearGradient(0, here.y-180, 0, here.y+100);
  edge.addColorStop(0,'white');
  edge.addColorStop(1,'transparent');
  ctx.fillStyle = edge;
  ctx.fillRect(0,0,1024,1536);
  ctx.globalCompositeOperation = 'destination-out';
  const clear = (x,y,r) => {
    const gradient = ctx.createRadialGradient(x,y,r*.45,x,y,r);
    gradient.addColorStop(0,'white');
    gradient.addColorStop(1,'transparent');
    ctx.fillStyle = gradient;
    ctx.fillRect(x-r,y-r,2*r,2*r);
  };
  clear(128,135,335); // the title stays legible
  for (let n=0; n<emails; n+=100) {
    const {x,y} = point(paths,n);
    clear(x,y,110);
  }
  clear(here.x,here.y,155);
  fog.style.maskImage = `url(${mask.toDataURL()})`;
  fog.style.setProperty('--mist', `url(${texture()})`);
}

export function bindMap(el, stats, play) {
  const { emails, score, phase } = stats;
  const pins = [...el.querySelectorAll('.pw-pin')];
  const detail = el.querySelector('#pw-landmark');
  function select(index, tapped) {
    const target = (index+1)*1000;
    const remaining = target-emails;
    const hint = remaining <= 0 ? 'Reached' : phase === 'Ended' ? 'Closed' : number(remaining)+' emails away';
    pins.forEach((pin, i) => pin.setAttribute('aria-pressed', String(index === i)));
    detail.innerHTML = `<div><small>${remaining > 0 && !tapped ? 'Next stop' : 'Village ' + (index+1)}</small>
      <h2>${towns[index][0]}</h2></div><div><b>${hint}</b><span>${target/perStone} Sunstones on pace</span></div>`;
    if (tapped) {
      const cue = ['spring','mill','bridge','forge','citadel'][Math.floor(index/2)];
      play(index === 9 && stats.lit ? 'citadel' : cue === 'citadel' ? 'scout' : cue, remaining > 0);
    }
  }
  pins.forEach((pin, i) => pin.onclick = () => select(i, true));
  select(Math.min(9, Math.floor(emails/1000)),false);
  let ready = false;
  return () => {
    if (ready) return;
    const paths = [...el.querySelectorAll('.mq-track')];
    const mage = point(paths, emails), cart = point(paths, score*perStone);
    const close = Math.hypot(mage.x-cart.x,mage.y-cart.y) < 112;
    position(el.querySelector('.mq-mage'), mage, close ? 4 : 0);
    position(el.querySelector('.mq-cart'), cart, close ? -3 : 0);
    ready = true;
    veil(el.querySelector('.mq-fog'), paths, emails);
  };
}
