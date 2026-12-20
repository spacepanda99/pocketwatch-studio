// Review only. Reuse the player's audio clock and the same cue in every take.
export function pipeReview(player, published, originalSrc, load, audition) {
  const options = [
    ['Original', ''],
    ['1 · Hammer', 'hammer'],
    ['2 · Loose strap', 'strap'],
    ['3 · In the wall', 'wall'],
    ['4 · Copper', 'copper'],
    ['5 · Shudder', 'shudder'],
    ['4A · Light', 'copper-light'],
    ['4B · Loose', 'copper-loose'],
    ['4C · Rolling', 'copper-rolling'],
    ['4D · Soft', 'copper-soft'],
    ['4E · Flutter', 'copper-flutter'],
    ['4F · Low roll', 'copper-low-roll'],
    ['4G · Close', 'copper-close'],
    ['4H · Chime', 'copper-chime'],
    ['4I · Echo', 'copper-echo'],
    ['4J · Tight', 'copper-tight'],
    ['4K · Shake', 'copper-shake'],
    ['4L · Stutter', 'copper-stutter'],
    ['4M · Soft stutter × 8', 'copper-double']
  ];
  document.body.classList.add('review');
  const panel = document.createElement('section');
  panel.id = 'pipes';
  panel.innerHTML = '<header><strong>Pipe sounds</strong><span>Preview only</span></header><div></div><small>4M is live. Other sounds are previews only.</small>';
  player.append(panel);
  choices(panel.querySelector('div'), options, published, originalSrc, 'pipes', load, audition);
}

export function openingReview(player, audio, load, audition) {
  const rows = [
    ['Music box', 'box', '/musicbox-34179-p3-open.mp3'],
    ['Tank hiss', 'tank', '/toilet-tank-filling-v1-to5.mp3']
  ];
  document.body.classList.add('review', 'opening');
  const panel = document.createElement('section');
  panel.id = 'pipes';
  for (const [name, key, file] of rows) {
    const index = audio.findIndex(a => (a.originalSrc || a.src).endsWith(file));
    if (index < 0) continue;
    const cue = audio[index];
    const header = document.createElement('header');
    header.innerHTML = `<strong>${name}</strong><span>${cue.start.toFixed(2)} s</span>`;
    const grid = document.createElement('div');
    grid.setAttribute('role', 'group');
    grid.setAttribute('aria-label', name);
    panel.append(header, grid);
    const options = [['Original', ''], ['A · Subtle', key+'-a'], ['B · Clear', key+'-b'], ['C · High', key+'-c']];
    if (key === 'tank') options.push(['C + High static', 'tank-static']);
    choices(grid, options, cue, cue.originalSrc || cue.src, 'sleep', load, clip => audition(index, clip));
  }
  const hint = document.createElement('small');
  hint.textContent = 'Original music box and C + High static are live. Changes here are previews only.';
  panel.append(hint);
  player.append(panel);
}

function choices(grid, options, published, originalSrc, folder, load, audition) {
  for (const [label, key] of options) {
    const src = key ? 'audio/' + folder + '/' + key + '.wav' : originalSrc;
    const clip = src === published.src ? published : { ...published, src, buf:null, loading:null, label };
    const button = document.createElement('button');
    if (key === 'copper-double' || key === 'tank-static') button.style.gridColumn = '1 / -1';
    button.type = 'button';
    button.textContent = label;
    button.disabled = true;
    button.setAttribute('aria-pressed', String(clip === published));
    grid.append(button);
    async function prepare() {
      button.disabled = true;
      const ready = await load(clip);
      button.textContent = ready ? label : 'Retry ' + label;
      button.disabled = false;
    }
    button.onclick = () => {
      if (!clip.buf) return prepare();
      if (!audition(clip)) return;
      for (const el of grid.children) el.setAttribute('aria-pressed', String(el === button));
    };
    prepare();
  }
}
