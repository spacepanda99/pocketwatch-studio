// Caption presets shared with Ads. Word styles and animation curves follow
// the vertical player so scrubbing and pausing use the same frame clock.
export const VERTICAL_STYLES = [['classic', 'Cream bubble letters'], ['pop', 'Word pop: words pop in, newest one yellow'], ['drop', 'Drop and bounce: words fall into place'], ['tape', 'Label tape: words slap on'], ['card', 'White card: slides up'],
  ['marquee','Marquee: illuminated theatre sign with a travelling glint'],
  ['blueprint','Blueprint: drafting lines and a measured horizontal reveal'],
  ['ribbon','Ribbon: folded satin banner with lifting type']];

// The look of vertical ad n as saved in the vertical video editor (Creative tab): its caption words, timing and places, its style
// and its bells. saved = timelines/shared/plumber-vertical-look.json, sample = the ad in ads/manifest.json, client = that
// business's vertical.json (null = the sample itself). A client's name, website and phone are always its own.
const plain = s => (s ?? '').replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/\s+/g,' ').trim();
const SAMPLE_NAME = /Capeway Plumbing(\s*(&|and)\s*Heating)?/gi;
export function savedLook(saved, n, sample, client) {
  const mine = saved?.ads?.[n] ?? {}, known = id => VERTICAL_STYLES.some(([s]) => s === id), captions = {};
  for (const [id,edit] of Object.entries(mine.captions ?? {})) {
    const {text,...rest} = edit, cue = captions[id] = {...rest};
    if (text === undefined) continue;
    if (!client || !text.trim()) { cue.text = text; continue; }   // emptied words: nothing shows, for a client too
    if (['biz','web','tel'].includes(id) || client.lang === 'es' || plain(text) === plain(sample[id])) continue;
    cue.text = text.replace(SAMPLE_NAME, () => client.biz.name);
  }
  return {style:[mine.style,saved?.graphics].find(known) ?? 'classic', positions:structuredClone(mine.positions ?? {}), captions,
    bells:mine.bells !== false, bellVol:mine.bellVol ?? 1, music:mine.music ?? null};
}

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
  if (!on) { cue.digits?.forEach(d => d.classList.remove('lit')); return; }
  cue.box.style.transform = style === "classic" ? "translateY(" + (2 * (1 - Math.min(1, u / 0.25))) + "cqw)"
    : style === "card" ? "translateY(" + (14 * (1 - spring(u, 13, 0.55))) + "cqw) scale(" + (0.85 + 0.15 * spring(u, 15, 0.5)) + ")" : "";
  // Contacts must be fully legible before the first strike, in every style.
  if (cue.contact) {
    const enter=bounded(u/.26,0,1);
    cue.el.style.opacity=bounded(u/.14,0,1);
    cue.box.style.transform='translateY('+((1-enter)**3*5)+'cqw)';
    if (cue.score) for (const [i,digit] of cue.digits.entries()) {
      const {at,off}=cue.score[i];
      const lit=t>=at && t<off;
      digit.classList.toggle('lit',lit);
      digit.style.transform=lit ? 'translateY(-.075em) scale('+(1.06+.14*Math.exp(-18*(t-at)))+')' : '';
    }
    return;
  }
  if (style==='blueprint') {
    const f=1-(1-bounded(u/.56,0,1))**3;
    cue.box.style.clipPath='inset(-8% '+(100-f*106)+'% -8% -6%)';
    cue.box.style.setProperty('--sweep',f*107+'%');
  } else if (style==='ribbon') {
    const f=1-(1-bounded(u/.4,0,1))**3;
    cue.box.style.clipPath='inset(-24% '+(50-70*f)+'% -32%)';
    cue.box.style.transform='rotate(-2deg) scaleY('+(.28+.72*spring(u,17,.68))+')';
  } else if (style==='marquee') {
    cue.box.style.transform='scale('+(.7+.3*spring(u,17,.61))+')';
    cue.box.style.setProperty('--glint',(-35+170*bounded((u-.27)/.82,0,1))+'%');
  }
  const n = cue.units.length, newest = Math.min(n - 1, Math.floor(u / GAP));
  cue.units.forEach((w, i) => {
    const d = u - i * GAP;
    if (style==='marquee' || style==='ribbon') {
      const local=u-(style==='ribbon' ? .12 : .04)-i*Math.min(.062,.52/n);
      const f=bounded(local/.24,0,1);
      w.style.opacity=bounded(local/.095,0,1);
      w.style.transform=style==='ribbon'
        ? 'translateY('+((1-f)**3*.86)+'em) rotate('+(-5*(1-f))+'deg)'
        : 'scale('+(.65+.35*spring(local,22,.62))+')';
      if (style==='marquee') w.classList.toggle('hot',local>=0 && local<.14);
    } else if (style === "pop") {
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
  const observer = new ResizeObserver(() => {
    if (drag) finish(true);
    cues.forEach(c => place(c));
  });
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

  let grouped = true;
  const members = cue => grouped && cue.contact ? cues.filter(c=>c.contact) : [cue];

  // Constrain the shared displacement once, so reaching an edge never
  // compresses the gaps or changes the user's individual alignments.
  function movement(cue) {
    const w=stage.clientWidth, h=stage.clientHeight, pad=w*.025;
    const parts=members(cue).map(c=>({cue:c, ...c.center}));
    const left=Math.min(...parts.map(p=>p.x-p.cue.el.offsetWidth/2));
    const right=Math.max(...parts.map(p=>p.x+p.cue.el.offsetWidth/2));
    const top=Math.min(...parts.map(p=>p.y-p.cue.el.offsetHeight/2));
    const bottom=Math.max(...parts.map(p=>p.y+p.cue.el.offsetHeight/2));
    return {parts, move(dx,dy) {
      dx=bounded(dx,pad-left,w-pad-right);
      dy=bounded(dy,pad-top,h-pad-bottom);
      return Object.fromEntries(parts.map(({cue,x,y})=>[cue.id,place(cue,{x:(x+dx)/w,y:(y+dy)/h})]));
    }};
  }

  function finish(cancel = false) {
    if (!drag) return;
    const {cue, pointer, next, parts} = drag;
    drag = null;
    for (const part of parts) delete part.cue.el.dataset.moving;
    if (cue.el.hasPointerCapture(pointer)) cue.el.releasePointerCapture(pointer);
    if (cancel || !next) { for (const part of parts) place(part.cue); return; }
    Object.assign(look.positions,next);
    commit();
  }

  function bind(cue) {
    const el = cue.el = document.createElement('div');
    el.tabIndex = -1;
    cue.contact=['biz','web','tel'].includes(cue.id);
    el.className = cue.contact ? 'cap contact' : 'cap';
    el.dataset.caption = cue.id;
    el.setAttribute('role','group');
    el.setAttribute('aria-label',cue.label+' caption. Drag or use the arrow keys to move.');
    el.onpointerdown = e => {
      if (!editable || el.inert || drag || e.button !== 0) return;
      active = cue;
      e.preventDefault();
      el.focus({preventScroll:true});
      el.setPointerCapture(e.pointerId);
      drag = {cue, pointer:e.pointerId, x:e.clientX, y:e.clientY, ...movement(cue)};
      for (const part of drag.parts) part.cue.el.dataset.moving = '';
    };
    el.onpointermove = e => {
      if (!drag || e.pointerId !== drag.pointer) return;
      drag.next = drag.move(e.clientX-drag.x,e.clientY-drag.y);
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
      Object.assign(look.positions,movement(cue).move(...vector));
      commit();
    };
    stage.append(el);
    observer.observe(el);
  }

  function render(t, paused) {
    time = t;
    editable = paused;
    // Two blocks can coexist during the transition to the closing shot.
    const visible = c => !c.disabled && t > c.from && t < c.to + .2;
    if (drag && (!paused || !visible(drag.cue))) finish();
    if (!active || !visible(active)) active = cues.findLast(visible);
    for (const cue of cues) {
      const canMove = paused && visible(cue);
      if (cue.el.tabIndex !== (canMove ? 0 : -1)) cue.el.tabIndex = canMove ? 0 : -1;
      if (cue.el.inert !== !canMove) cue.el.inert = !canMove;
      if (!cue.disabled) drawCue(cue, t, look.style);
    }
  }

  function restyle() {
    finish();
    stage.dataset.style = look.style;
    for (const cue of cues) {
      cue.el.replaceChildren();
      const edit = look.captions?.[cue.id];
      const [original,cls] = cue.parts[0];
      const text = (edit?.text ?? original ?? '').trim();
      cue.orig ??= {from:cue.from,to:cue.to};   // the shot-list times; the slider's from/to override them
      cue.from = edit?.from ?? cue.orig.from;
      cue.to = edit?.to ?? cue.orig.to;
      cue.disabled = edit?.enabled === false || !text;
      cue.el.style.visibility = cue.disabled ? 'hidden' : '';
      Object.assign(cue,caption(cue.el,[[text,cls]]));
      // The row holds 33 letters of a name and 31 of a website. Longer ones shrink, and a very long name takes two small lines
      // in the same height, so nothing runs off the card and no row moves. Shorter ones are untouched.
      const w=cue.units[0], room=cls==='biz' ? 33 : cls==='web' ? 31 : Infinity, len=text.length;
      const two=cls==='biz' && len>45;
      w.classList.toggle('two',two);
      const fit=two ? Math.min(.68,.68*78/len) : Math.min(1,room/len);
      const scale=cls==='biz' && cue.scale>0 && cue.scale<1 ? cue.scale : 1;   // spec.biz.nameScale: the factory measured the name and it was a little too wide
      if (scale<1) w.style.fontSize=(fit*4.65*scale).toFixed(3)+'cqw';
      else if (fit<1) w.style.fontSize=(fit*(cls==='biz' ? 4.65 : 3.94)).toFixed(2)+'cqw';
      if (cue.score) {
        const number=cue.units[0];
        cue.digits=Array.from(number.textContent,ch=>{
          const span=document.createElement('span');
          span.className=/[0-9]/.test(ch) ? 'digit' : 'punct';
          span.textContent=ch;
          return span;
        });
        number.replaceChildren(...cue.digits);
        cue.digits=cue.digits.filter(d=>d.className==='digit');
        cue.el.setAttribute('aria-label','Phone '+number.textContent);
      }
      place(cue);
    }
    render(time,editable);
  }
  cues.forEach(bind);
  restyle();
  return {
    render, restyle,
    groupContacts(value) { finish(); grouped=value; },
    jumpTime(id) {
      const cue = cues.find(c => c.id === id);
      active=cue;
      return cue.score?.length ? cue.score[0].at+.04 : Math.min(cue.to - .1, cue.from + Math.min(1.8,cue.units.length * GAP + .55));
    },
    reset() {
      if (!active || !editable) return;
      for (const cue of members(active)) {
        delete look.positions[cue.id];
        place(cue);
      }
      commit();
    },
    get movable() { return editable && !!active; },
    destroy() { finish(true); observer.disconnect(); stage.replaceChildren(); }
  };
}
