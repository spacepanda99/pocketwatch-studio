// A player that can't use the browser's own full screen asks its page to let its frame fill the window (pwFs). The way out must never depend on
// the player alone: it can be loading, busy or gone. So the page adds its own X, and Escape, Back, a new address or a reload of the frame also close it.
let open = null;
export function closeFs() {
  if (!open) return; const { f, box, x } = open; open = null;
  box.classList.remove('vid-tl-fs'); document.documentElement.classList.remove('vid-fs-open'); x.remove(); f.removeEventListener('load', closeFs);
  try { f.contentWindow?.postMessage({ pwFsOff: true }, '*'); } catch { /* the frame is gone */ }
}
export function setFs(f, on) {
  if (!on) { if (open?.f === f) closeFs(); return; }
  if (open?.f === f) return; closeFs();
  const box = f.parentElement, x = document.createElement('button'); x.type = 'button'; x.textContent = '\u00d7'; x.setAttribute('aria-label', 'Close full screen');
  x.style.cssText = 'position:absolute;top:max(12px,env(safe-area-inset-top));right:max(12px,env(safe-area-inset-right));z-index:5;width:44px;height:44px;padding:0;border:0;border-radius:50%;background:#000000a6;color:#fff;font:400 30px/44px system-ui,sans-serif;text-align:center;cursor:pointer';
  x.onclick = closeFs; box.append(x); box.classList.add('vid-tl-fs'); document.documentElement.classList.add('vid-fs-open'); f.addEventListener('load', closeFs); open = { f, box, x };
}
addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) { e.preventDefault(); closeFs(); } });
for (const n of ['popstate', 'hashchange', 'pagehide']) addEventListener(n, closeFs);
