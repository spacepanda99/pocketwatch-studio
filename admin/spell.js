// Cast Spell effect (the user, 2026-12-21): a magical sound on the click, then the client dissolves into sparks
// and the next one appears. Everything is drawn and synthesized here, so there are no files to load.
const DISSOLVE = 950, FRAMES = 16, TILE = 220;
// Plays even when the system asks for reduced motion: Windows Server turns that on by default, and the user asked for this effect.

// ------------------------------------------------------------ sound
function bell(bus, out, freq, at, level, length) {
  for (const [ratio, share] of [[1, 1], [2.76, .35], [5.4, .12]]) {
    const o = bus.context.createOscillator(), g = bus.context.createGain();
    o.frequency.value = freq * ratio;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(level * share, at + .008);
    g.gain.exponentialRampToValueAtTime(.0001, at + length / ratio ** .5);
    o.connect(g).connect(out);
    o.start(at); o.stop(at + length);
  }
}
function whoosh(bus, out, at, from, to, length, level) {
  const { context } = bus, buffer = context.createBuffer(1, context.sampleRate * length, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const s = context.createBufferSource(), f = context.createBiquadFilter(), g = context.createGain();
  s.buffer = buffer; f.type = 'bandpass'; f.Q.value = 1.6;
  f.frequency.setValueAtTime(from, at); f.frequency.exponentialRampToValueAtTime(to, at + length);
  g.gain.setValueAtTime(.0001, at);
  g.gain.exponentialRampToValueAtTime(level, at + length * .4);
  g.gain.exponentialRampToValueAtTime(.0001, at + length);
  s.connect(f).connect(g).connect(out); s.start(at);
}
// a soft echo makes the bells sparkle
function shimmer(bus) {
  const c = bus.context, input = c.createGain(), delay = c.createDelay(1), back = c.createGain();
  delay.delayTime.value = .13; back.gain.value = .36;
  input.connect(bus.output); input.connect(delay); delay.connect(back).connect(delay); back.connect(bus.output);
  setTimeout(() => { input.disconnect(); back.disconnect(); delay.disconnect(); }, 6000);
  return input;
}
function sound(bus, part) {
  if (!bus) return;
  try {
    const out = shimmer(bus), at = bus.context.currentTime + .02;
    if (part === 'charge') {
      whoosh(bus, out, at, 300, 3800, .75, .22);
      [523, 659, 784, 988, 1175, 1568, 1976].forEach((f, i) => bell(bus, out, f, at + i * .065, .1, .9));
    } else {
      whoosh(bus, out, at, 5200, 500, 1, .26);
      [523, 784, 1047, 1319].forEach((f) => bell(bus, out, f, at, .1, 1.8));
      for (let i = 0; i < 10; i++) bell(bus, out, 1568 * 2 ** ([0, 2, 4, 7, 9][i % 5] / 12 + (i > 4 ? 1 : 0)), at + .12 + i * .06 + Math.random() * .02, .035, .7);
    }
  } catch {}
}

// ------------------------------------------------------------ dissolve mask
// A strip of frames of the same seamless noise, each with more of it burned away.
let strip;
function maskStrip() {
  if (strip) return strip;
  const n = 110, wave = (cells) => {
    const grid = Array.from({ length: cells * cells }, Math.random), ease = (t) => t * t * (3 - 2 * t);
    return (x, y) => {
      const gx = x / n * cells, gy = y / n * cells, x0 = Math.floor(gx), y0 = Math.floor(gy), u = ease(gx - x0), v = ease(gy - y0);
      const at = (a, b) => grid[(b % cells) * cells + a % cells];
      return (at(x0, y0) * (1 - u) + at(x0 + 1, y0) * u) * (1 - v) + (at(x0, y0 + 1) * (1 - u) + at(x0 + 1, y0 + 1) * u) * v;
    };
  };
  const a = wave(5), b = wave(13), c = wave(37), field = new Float32Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) field[y * n + x] = a(x, y) * .5 + b(x, y) * .32 + c(x, y) * .18;
  const lo = field.reduce((m, v) => Math.min(m, v), 1), hi = field.reduce((m, v) => Math.max(m, v), 0);
  strip = Array.from({ length: FRAMES }, (_, k) => {
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = n;
    const ctx = canvas.getContext('2d'), image = ctx.createImageData(n, n), cut = (k + 1) / FRAMES * 1.08;
    for (let i = 0; i < field.length; i++) image.data[i * 4 + 3] = Math.max(0, Math.min(1, ((field[i] - lo) / (hi - lo) - cut) / .08 + 1)) * 255;
    ctx.putImageData(image, 0, 0);
    return `url(${canvas.toDataURL()})`;
  });
  return strip;
}

// ------------------------------------------------------------ sparks
const COLORS = ['#fff6d8', '#ffd46c', '#ff9a3c', '#8fe9ff', '#c79bff'];
function sparks(button) {
  const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
  const scale = Math.min(devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight;
  canvas.width = w * scale; canvas.height = h * scale;
  canvas.className = 'spell-sparks'; canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas); ctx.scale(scale, scale);
  const sprites = COLORS.map((color) => {
    const s = document.createElement('canvas'); s.width = s.height = 32;
    const g = s.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    r.addColorStop(0, '#fff'); r.addColorStop(.2, color); r.addColorStop(1, color + '00');
    g.fillStyle = r; g.fillRect(0, 0, 32, 32); return s;
  });
  const list = [], box = button.getBoundingClientRect();
  const add = (x, y, vx, vy, life, size) => { if (list.length < 520) list.push({ x, y, vx, vy, life, age: 0, size, sprite: sprites[Math.floor(Math.random() * sprites.length)], turn: Math.random() * 6 }); };
  let mode = 'charge', area = null, last = performance.now(), ended = false;
  const frame = (now) => {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (mode === 'charge') for (let i = 0; i < 3; i++) add(box.left + Math.random() * box.width, box.top + Math.random() * box.height, (Math.random() - .5) * 60, -40 - Math.random() * 120, .5 + Math.random() * .5, 5 + Math.random() * 9);
    // while the client burns, embers lift off all of it; after that a few keep drifting until the next one is loaded
    if (area) for (let i = 0, n = mode === 'burn' ? 11 : mode === 'wait' ? 2 : 0; i < n; i++) add(area.left + Math.random() * area.width, area.top + Math.random() * area.height, (Math.random() - .5) * 70, -30 - Math.random() * 150, .5 + Math.random() * .8, 4 + Math.random() * 12);
    ctx.clearRect(0, 0, w, h); ctx.globalCompositeOperation = 'lighter';
    for (let i = list.length - 1; i >= 0; i--) {
      const s = list[i]; s.age += dt;
      if (s.age >= s.life) { list.splice(i, 1); continue; }
      s.vx *= 1 - 1.4 * dt; s.vy = s.vy * (1 - 1.4 * dt) - 50 * dt;
      s.x += (s.vx + Math.sin(now / 160 + s.turn) * 22) * dt; s.y += s.vy * dt;
      const left = 1 - s.age / s.life, size = s.size * (.4 + left);
      ctx.globalAlpha = Math.min(1, left * 1.6) * (.7 + .3 * Math.sin(now / 45 + s.turn));
      ctx.drawImage(s.sprite, s.x - size, s.y - size, size * 2, size * 2);
    }
    if (ended && !list.length) return canvas.remove();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  return {
    burst(rect) {
      const x = box.left + box.width / 2, y = box.top + box.height / 2;
      for (let i = 0; i < 130; i++) { const a = Math.random() * Math.PI * 2, v = 120 + Math.random() * 620; add(x, y, Math.cos(a) * v, Math.sin(a) * v, .5 + Math.random() * .8, 5 + Math.random() * 13); }
      const top = Math.max(0, rect.top), bottom = Math.min(h, rect.bottom);
      area = { left: rect.left, width: rect.width, top, height: Math.max(0, bottom - top) }; mode = 'burn';
    },
    wait() { if (mode === 'burn') mode = 'wait'; },
    end() { mode = 'off'; ended = true; }
  };
}

// Call inside the click so the sound is allowed. Nothing leaves the screen until the caller knows the job was
// queued: dissolve() plays the vanish (it resolves when done), end() stops the sparks, cancelled or not.
export function castSpellEffect(button, bus) {
  sound(bus, 'charge');
  const fx = sparks(button);
  button.classList.add('casting');
  let ended = false;
  const guard = setTimeout(() => end(), 90000);
  function end() {
    if (ended) return;
    ended = true; clearTimeout(guard);
    button.classList.remove('casting'); fx.end();
  }
  return {
    end,
    flash() { sound(bus, 'release'); fx.burst(button.getBoundingClientRect()); },
    async dissolve(node) {
      sound(bus, 'release');
      button.classList.remove('casting');
      const frames = maskStrip();
      await Promise.all(frames.map((f) => { const i = new Image(); i.src = f.slice(4, -1); return i.decode().catch(() => {}); }));
      fx.burst(node.getBoundingClientRect());
      node.classList.add('dissolving');
      node.style.maskSize = TILE + 'px';
      await new Promise((done) => {
        const start = performance.now(), timer = setInterval(() => {
          const at = (performance.now() - start) / DISSOLVE;
          if (at >= 1 || !node.isConnected) { clearInterval(timer); node.style.opacity = '0'; done(); return; }
          node.style.maskImage = frames[Math.floor(at * FRAMES)];
        }, 30);
      });
      fx.wait();
    },
    // the next client could not be loaded: bring this one back
    restore(node) { node.classList.remove('dissolving'); node.style.opacity = node.style.maskImage = node.style.maskSize = ''; }
  };
}
