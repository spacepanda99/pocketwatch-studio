// Keep the canvas, HTML captions and transport together through every resize.
export function setupFullscreen(player) {
  const button = player.querySelector('[data-fullscreen]');
  const expand = 'M9 4H4v5 M15 4h5v5 M4 15v5h5 M20 15v5h-5';
  const shrink = 'M4 9h5V4 M20 9h-5V4 M9 20v-5H4 M15 20v-5h5';
  button.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path/></svg>';
  const native = () => (document.fullscreenElement || document.webkitFullscreenElement) === player;
  let expanded = false;
  function update() {
    const active = expanded || native();
    player.classList.toggle('pw-full', active);
    button.title = active ? 'Exit fullscreen' : 'Enter fullscreen';
    button.setAttribute('aria-label', button.title);
    button.querySelector('path').setAttribute('d', active ? shrink : expand);
  }
  function fallback(value) {
    expanded = value;
    player.classList.toggle('pw-expanded', value);
    window.frameElement?.classList.toggle('pw-expanded', value);
    update();
  }
  button.onclick = async () => {
    if (expanded) return fallback(false);
    if (native()) return (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    const request = player.requestFullscreen || player.webkitRequestFullscreen;
    if (!request) return fallback(true);
    try { await request.call(player); }
    catch { if (player.isConnected) fallback(true); }
  };
  player.addEventListener('fullscreenchange', update);
  player.addEventListener('webkitfullscreenchange', update);
  player.addEventListener('keydown', e => {
    if (e.key === 'Escape' && expanded) fallback(false);
  });
  update();
}
