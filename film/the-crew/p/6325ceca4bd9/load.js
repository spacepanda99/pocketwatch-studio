'use strict';
async function asset(path) {
  // A parent can only share the asset pack when it has the same origin.
  let host;
  try { if (window.parent !== window && typeof window.parent.filmPack === 'function') host=window.parent; }
  catch (e) { if (e.name !== 'SecurityError') throw e; }
  if (host) {
    const packed = await host.filmPack(path);
    if (packed) return packed;
  }
  const response = await fetch(path);
  if (!response.ok) throw new Error('Could not load '+path);
  return response.blob();
}
async function picture(path) {
  const img = new Image(), url = URL.createObjectURL(await asset(path));
  try { img.src = url; await img.decode(); return img; }
  finally { URL.revokeObjectURL(url); }
}
window.filmReady = (async () => {
  D=JSON.parse(await (await asset('client/client.json')).text());
  [porchPlate,flora,mark]=await Promise.all([
    picture('house.webp'),picture('folds.webp'),picture('client/'+D.logo),
    document.fonts.load('900 64px Garden'),document.fonts.load('900 64px Round')
  ]);
  renderAt(0);
})();
