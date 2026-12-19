// Caption presets shared with Ads. Word styles and animation curves follow
// the vertical player so scrubbing and pausing use the same frame clock.
export const VERTICAL_STYLES = [['classic', 'Cream bubble letters'], ['pop', 'Word pop: words pop in, newest one yellow'], ['drop', 'Drop and bounce: words fall into place'], ['tape', 'Label tape: words slap on'], ['card', 'White card: slides up']];

// Captions are drawn from the clock, never from CSS transitions, so a seek always lands on the same frame.
const GAP = 0.11;   // seconds between words
const spring = (u, w, z) => (u <= 0 ? 0 : 1 - Math.exp(-z * w * u) * (Math.cos(w * Math.sqrt(1 - z * z) * u) + z / Math.sqrt(1 - z * z) * Math.sin(w * Math.sqrt(1 - z * z) * u)));
const knock = (u, w, z) => (u <= 0 ? 0 : Math.exp(-z * w * u) * Math.sin(w * Math.sqrt(1 - z * z) * u));
function bounce(u, h = 14, grav = 420, e = 0.36) {   // height above the line after falling, and the squash on each hit
  const t0 = Math.sqrt(2 * h / grav);
  if (u < t0) return { y: h - grav * u * u / 2, sq: 0 };
  let v = grav * t0 * e, at = t0, k = 0, y = 0, sq = 0;
  while (v > 8) { const d = 2 * v / grav; sq += 0.2 * Math.pow(0.45, k) * Math.exp(-(((u - at) / 0.045) ** 2)); if (u > at && u < at + d) y = v * (u - at) - grav * (u - at) ** 2 / 2; at += d; v *= e; k++; }
  return { y, sq: sq + 0.2 * Math.pow(0.45, k) * Math.exp(-(((u - at) / 0.045) ** 2)) };
}
function caption(el, parts) {   // parts: [text, class]; a part with no class is split into words
  const box = document.createElement("div"); box.className = "box";
  const units = [];
  for (const [text, cls] of parts) for (const word of cls ? [text] : text.split(" ")) {
    const w = document.createElement("span"); w.className = "w" + (cls ? " " + cls : ""); w.textContent = word;
    const holder = cls ? document.createElement("div") : box; holder.append(w, " "); if (cls) box.appendChild(holder);
    units.push(w);
  }
  el.appendChild(box);
  return { el, box, units };
}
function drawCue(cue, t, style) {
  const u = t - cue.from, out = Math.max(0, Math.min(1, (t - cue.to) / 0.2)), on = u >= 0 && out < 1;
  cue.el.style.opacity = on ? (style === "classic" || style === "card" ? Math.min(1, u / 0.2) : 1) * (1 - out) : 0;
  if (!on) return;
  cue.box.style.transform = style === "classic" ? "translateY(" + (2 * (1 - Math.min(1, u / 0.25))) + "cqw)"
    : style === "card" ? "translateY(" + (14 * (1 - spring(u, 13, 0.55))) + "cqw) scale(" + (0.85 + 0.15 * spring(u, 15, 0.5)) + ")" : "";
  const n = cue.units.length, newest = Math.min(n - 1, Math.floor(u / GAP));
  cue.units.forEach((w, i) => {
    const d = u - i * GAP;
    if (style === "pop") {
      w.style.opacity = d >= 0 ? 1 : 0;
      w.style.transform = "scale(" + Math.max(0, spring(d, 28, 0.45)) + ")";
      w.classList.toggle("hot", i === newest);
    } else if (style === "drop") {
      const b = bounce(Math.max(0, d));
      w.style.opacity = Math.max(0, Math.min(1, d / 0.08));
      w.style.transform = "translateY(" + (-b.y) + "cqw) scale(" + (1 + b.sq) + "," + (1 - b.sq) + ")";
    } else if (style === "tape") {
      const slam = 1 + 0.8 * Math.pow(1 - Math.max(0, Math.min(1, d / 0.12)), 2);
      w.style.opacity = d >= 0 ? 1 : 0;
      w.style.transform = "rotate(" + ((i % 2 ? 2.2 : -2.2) + 9 * knock(d - 0.1, 22, 0.25)) + "deg) scale(" + slam + ")";
    }
  });
}

const bounded = (n, min, max) => Math.max(min, Math.min(n, max));

// A cue's center is stored as a fraction of the video, never in screen pixels.
// Measure the settled block, not a word that's mid-bounce when playback stops.
export function createCaptions(stage, cues, look, commit) {
  let time = 0, editable = false, active = null, drag = null;
  const observer = new ResizeObserver(() => cues.forEach(c => place(c)));
  observer.observe(stage);

  function place(cue, point = look.positions[cue.id]) {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    const { el } = cue;
    const dx = el.offsetWidth / 2, dy = el.offsetHeight / 2;
    const pad = w * .025;
    const x = bounded((point?.x ?? .5) * w, dx + pad, w - dx - pad);
    const y = bounded((point?.y ?? cue.y) * h, dy + pad, h - dy - pad);
    el.style.left = (x - dx) + 'px';
    el.style.top = (y - dy) + 'px';
    cue.center = {x, y};
    return {x:x / w, y:y / h};
  }

  function finish(cancel = false) {
    if (!drag) return;
    const {cue, pointer, next} = drag;
    drag = null;
    delete cue.el.dataset.moving;
    if (cue.el.hasPointerCapture(pointer)) cue.el.releasePointerCapture(pointer);
    if (cancel || !next) { place(cue); return; }
    look.positions[cue.id] = next;
    commit();
  }

  function bind(cue) {
    const el = cue.el = document.createElement('div');
    el.tabIndex = -1;
    el.className = 'cap';
    el.dataset.caption = cue.id;
    el.setAttribute('role','group');
    el.setAttribute('aria-label',cue.label+' caption. Drag or use the arrow keys to move.');
    el.onpointerdown = e => {
      if (!editable || el.inert || drag || e.button !== 0) return;
      active = cue;
      e.preventDefault();
      el.focus({preventScroll:true});
      el.setPointerCapture(e.pointerId);
      drag = {cue, pointer:e.pointerId, x:e.clientX, y:e.clientY, start:cue.center};
      el.dataset.moving = '';
    };
    el.onpointermove = e => {
      if (!drag || e.pointerId !== drag.pointer) return;
      drag.next = place(cue, {
        x:(drag.start.x + e.clientX - drag.x) / stage.clientWidth,
        y:(drag.start.y + e.clientY - drag.y) / stage.clientHeight
      });
    };
    el.onpointerup = e => { if (e.pointerId === drag?.pointer) finish(); };
    el.onpointercancel = el.onlostpointercapture = e => { if (e.pointerId === drag?.pointer) finish(true); };
    el.onfocus = () => { if (!el.inert) active = cue; };
    el.onkeydown = e => {
      if (e.key === 'Escape') { finish(true); return; }
      const step = e.shiftKey ? 10 : 1;
      const vector = {ArrowLeft:[-step,0], ArrowRight:[step,0], ArrowUp:[0,-step], ArrowDown:[0,step]}[e.key];
      if (!vector || !editable || cue !== active || drag) return;
      e.preventDefault();
      look.positions[cue.id] = place(cue, {
        x:(cue.center.x + vector[0]) / stage.clientWidth,
        y:(cue.center.y + vector[1]) / stage.clientHeight
      });
      commit();
    };
    stage.append(el);
    observer.observe(el);
  }

  function render(t, paused) {
    time = t;
    editable = paused;
    // Two blocks can coexist during the transition to the closing shot.
    const visible = c => t > c.from && t < c.to + .2;
    if (drag && (!paused || !visible(drag.cue))) finish();
    if (!active || !visible(active)) active = cues.findLast(visible);
    for (const cue of cues) {
      const canMove = paused && visible(cue);
      if (cue.el.tabIndex !== (canMove ? 0 : -1)) cue.el.tabIndex = canMove ? 0 : -1;
      if (cue.el.inert !== !canMove) cue.el.inert = !canMove;
      drawCue(cue, t, look.style);
    }
  }

  function restyle() {
    finish();
    stage.dataset.style = look.style;
    for (const cue of cues) {
      cue.el.replaceChildren();
      Object.assign(cue,caption(cue.el,cue.parts));
      place(cue);
    }
    render(time,editable);
  }
  cues.forEach(bind);
  restyle();
  return {
    render, restyle,
    jumpTime(id) {
      const cue = cues.find(c => c.id === id);
      return Math.min(cue.to - .1, cue.from + cue.units.length * GAP + .55);
    },
    reset() {
      if (!active || !editable) return;
      delete look.positions[active.id];
      place(active);
      commit();
    },
    get movable() { return editable && !!active; },
    destroy() { finish(true); observer.disconnect(); stage.replaceChildren(); }
  };
}
