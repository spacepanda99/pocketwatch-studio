// The frame both quick reviews share: the Owl Tower's (tower-review.js) and the Quest's (quest-review.js). One business fills the screen, the answer
// sits at the bottom under the thumb, Undo is at the top, and the phone's Back closes it. The look is in outreach.css (.pwq).
export const AHEAD = (navigator.deviceMemory || 4) >= 6 ? 2 : 1;   // how many businesses are loaded ahead of the one on the screen
// the look starts when the business is drawn, not when a slow phone's code gets to it: until then no tap counts
export const seen = (c) => { c.seenAt = Infinity; requestAnimationFrame(() => requestAnimationFrame(() => { c.seenAt = performance.now(); })); };
export const FIRST_LOOK = 700;                                     // ms a business is on the screen before a tap counts, so a double tap can't pass the next one
export const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ICON = { close: 'M5 5l14 14M19 5L5 19', undo: 'M9 5L4 10l5 5M4 10h10a5 5 0 010 10h-3', sound: 'M4 9v6h4l5 5V4L8 9zM16 8a5 5 0 010 8M18.5 5a9.5 9.5 0 010 14', mute: 'M4 9v6h4l5 5V4L8 9zM17 9l5 6M22 9l-5 6', play: 'M7 4v16l13-8z', stop: 'M6 6h12v12H6z' };
export const icon = (k) => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="${k === 'play' || k === 'stop' ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${ICON[k]}"/></svg>`;

// tools: extra buttons in the header. escape(): true when Escape only closed something inside. gone(): the screen is closed, by any way.
export function openShell({ label, tools = '', escape = () => false, gone }) {
  const root = document.createElement('div'); root.className = 'pwo pwq'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', label);
  root.innerHTML = `<header><button class="pwq-i" data-q="close" aria-label="Close">${icon('close')}</button><b data-count></b>${tools}<button class="pwq-undo" data-q="undo" hidden>${icon('undo')}<span>Undo</span></button></header>
    <div class="pwq-deck"></div><footer></footer><div class="pwq-big" hidden></div>`;
  const $ = (s, el = root) => el.querySelector(s); let over = false;
  document.body.append(root); document.documentElement.classList.add('pwq-on');
  const keys = (e) => { if (e.key === 'Escape') { e.preventDefault(); if (!escape()) history.back(); } };
  function leave() {
    if (over) return; over = true; removeEventListener('popstate', leave); removeEventListener('hashchange', leave); document.removeEventListener('keydown', keys);
    root.remove(); document.documentElement.classList.remove('pwq-on'); gone();
  }
  // the phone's Back closes this screen and stays on the page under it
  history.pushState({ pwReview: 1 }, ''); addEventListener('popstate', leave); addEventListener('hashchange', leave); document.addEventListener('keydown', keys);
  const undoFor = (what) => { const u = $('[data-q="undo"]'); u.hidden = !what; if (what) u.setAttribute('aria-label', `Undo ${what}`); };
  return { root, $, deck: $('.pwq-deck'), foot: $('footer'), big: $('.pwq-big'), undoFor, over: () => over };
}
