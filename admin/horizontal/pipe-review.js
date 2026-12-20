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
  const grid = panel.querySelector('div');
  for (const [label, key] of options) {
    const src = key ? 'audio/pipes/' + key + '.wav' : originalSrc;
    const clip = src === published.src ? published : { ...published, src, buf:null, loading:null, label };
    const button = document.createElement('button');
    if (key === 'copper-double') button.style.gridColumn = '1 / -1';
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
