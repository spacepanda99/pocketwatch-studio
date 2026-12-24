// The opening line as part of the set, not a caption. The words hang in the window on threads, each dropping in as it is said.
// Then the threads pull them away and the last word stands up behind the forest as huge paper letters with a sunset landscape cut into them. It gets snow on it in winter, and is swallowed by the growing tree: the ad's whole story in one word.
import { T, clamp, lerp, ss, lin, pop, tw, Piece, group, layer, cut, measure } from './engine.js';
const F = 'Lilita', INK = '#1d3b30', PAPER = '#fbf4e2';
const FLOAT = { x: 800, base: 372, w: 730, h: 340, d: 130 };         // where the big word stands, in opening-frame pixels
const STRATA = [['#f6cf73', -1], ['#f0a848', .20], ['#e67a3c', .42], ['#cf4f37', .63], ['#8f3040', .82]];

export function opening({ scene, C, winter }) {
  const L = C.lines[0], words = (L.text || '').split(' '), big = words[words.length - 1].replace(/[.,!?]+$/, '').toUpperCase(), small = words.slice(0, -1);
  // when each word is said: measured per take (client.json), or else shared out by length
  const share = (() => { const n = L.text.length; let c = 0; return words.map(w => { const a = .93 * c / n; c += w.length + (/[,.]$/.test(w) ? 3 : 1); return a; }); })();
  const times = () => { const [from, to] = (window.filmLook || {}).lines?.[1]?.map(x => x - (C.lead || 0)) || [L.from, L.to], m = (L.wordTimes || []).find(o => Math.abs(o.to - to) < .02); return m ? m.at : share.map(s => from + (to - from) * s); };

  /* ---------- the big word, standing behind the forest ---------- */
  const vG = layer(scene, FLOAT.d, 'out'), res = 1.7, px = Math.min(FLOAT.h, 100 * FLOAT.w / (measure(big, 100, F) + 7 * (big.length - 1))), gap = px * .07, cap = px * .72;
  const total = measure(big, px, F) + gap * (big.length - 1), stand = [], M = px * .14;
  let cx = -total / 2;
  const specs = [...big].map(ch => { const w = measure(ch, px, F), x = cx; cx += w + gap; return { ch, w, x }; });
  const glyph = (s, fn, o) => { const w = s.w + 2 * M, h = cap + 2 * M; return { ...cut(z => { z.font = `${px}px ${F}`; z.textBaseline = 'alphabetic'; z.lineJoin = 'round'; fn(z, M, M + cap, w, h); }, w, h, res, o), rect: [-w / 2, -M - cap, w, h] }; };
  // one picture of layered hills runs through all the letters
  const ridge = (X, k) => Math.sin(X * .011 + k * 2.1) * .055 + Math.sin(X * .027 + k * 4.7) * .028 + (k === 2 ? -.17 * Math.max(0, 1 - Math.abs(X - 20) / 130) : 0);
  const face = s => glyph(s, (z, x, y, w, h) => {
    z.fillStyle = STRATA[0][0]; z.fillText(s.ch, x, y); z.globalCompositeOperation = 'source-atop';
    STRATA.slice(1).forEach(([col, at], k) => { z.save(); z.shadowColor = 'rgba(50,10,20,.55)'; z.shadowBlur = 7 * res; z.shadowOffsetY = -3 * res; z.fillStyle = col; z.beginPath(); z.moveTo(-20, h + 20); for (let i = -20; i <= w + 20; i += 5) z.lineTo(i, y - cap + cap * (at + ridge(s.x - M + i, k + 1))); z.lineTo(w + 20, h + 20); z.closePath(); z.fill(); z.restore(); });
  }, { edge: 2 });
  const back = (s, col, k) => glyph(s, (z, x, y) => { z.strokeStyle = z.fillStyle = col; z.lineWidth = px * k; z.strokeText(s.ch, x, y); z.fillText(s.ch, x, y); }, { edge: 2.4 });
  const snow = s => glyph(s, (z, x, y) => { z.strokeStyle = z.fillStyle = '#fdfefc'; z.lineWidth = px * .12; z.strokeText(s.ch, x, y); z.fillText(s.ch, x, y); z.globalCompositeOperation = 'destination-out'; for (const [dx, dy] of [[-5, 25], [0, 21], [5, 26]]) { z.lineWidth = px * .10; z.strokeText(s.ch, x + dx, y + dy); z.fillText(s.ch, x + dx, y + dy); } }, { edge: 1.6, dark: 'rgba(90,130,155,.8)' });
  const art = specs.map(s => ({ back: back(s, PAPER, .13), face: face(s), snow: snow(s) }));
  specs.forEach((s, i) => { const g = group(vG, { x: FLOAT.x + s.x + s.w / 2, y: FLOAT.base }), a = art[i]; new Piece(g, 'b', { rect: a.back.rect, map: a.back.map, res, sh: [7, 9, 12, .42] }); new Piece(g, 'f', { rect: a.face.rect, map: a.face.map, res, sh: [2, 3, 4, .45] }); stand.push({ g, snow: new Piece(g, 's', { rect: a.snow.rect, map: a.snow.map, res, sh: [1, 3, 4, .3] }) }); });

  /* ---------- the other words, hung in the window like a paper mobile ---------- */
  const hG = layer(scene, 11.7, 'room'), P = 62, TOP = 40, cutAt = small.findIndex(w => /,$/.test(w)) + 1 || Math.ceil(small.length / 2), rows = [small.slice(0, cutAt), small.slice(cutAt)], hung = [];
  const dot = cut(z => { z.fillStyle = '#fff'; z.fillRect(0, 0, 8, 8); }, 8, 8, 1, { edge: 0, grain: 0 }).map;
  const rowW = rows.map(r => measure(r.join(' '), P, F) + (r.length - 1) * 12), k = Math.min(1, 750 / Math.max(...rowW)), p1 = P * k;
  [1, 0].forEach(r => { let x = 800 - rowW[r] * k / 2; rows[r].forEach((w, j) => {
    const ww = measure(w, p1, F), y = r ? 262 : 180, g = group(hG, { x: x + ww / 2, y: TOP }), len = y - TOP, m = p1 * .3, W = ww + 2 * m, H = p1 * 1.24 + m, R = 2.6;
    for (const tx of ww > 80 ? [-ww * .32, ww * .32] : [0]) new Piece(g, 'thread', { rect: [tx - .9, -300, 1.8, 300 + len - p1 * .74], map: dot, tint: '#f4ead2', sh: [2, 2, 2, .3] });
    const pic = (fn, o) => cut(z => { z.font = `${p1}px ${F}`; z.textBaseline = 'alphabetic'; z.lineJoin = 'round'; fn(z); }, W, H, R, o).map, rect = [-W / 2, len - p1 * .94 - m * .3, W, H], by = p1 * .94 + m * .3;
    new Piece(g, 'paper', { rect, res: R, sh: [5, 7, 9, .45], map: pic(z => { z.strokeStyle = z.fillStyle = PAPER; z.lineWidth = p1 * .34; z.strokeText(w, m, by); z.fillText(w, m, by); }, { edge: 1.8 }) });
    new Piece(g, 'ink', { rect, res: R, sh: [1, 1.6, 2, .35], map: pic(z => { z.fillStyle = INK; z.fillText(w, m, by); }, { edge: 1.1 }) });
    hung.push({ g, i: r ? cutAt + j : j, side: (r * 3 + j) % 2 ? 1 : -1 }); x += ww + (measure(' ', P, F) + 12) * k;
  }); });

  const say = t => {
    const on = t < 8 && !say.off && (window.filmLook || {}).openingWords !== 'off'; vG.visible = hG.visible = on; if (!on) return;
    const at = times(), q = tw(t, 24), v0 = at[at.length - 1], out = v0 - .12;
    for (const h of hung) {
      const e = q - (at[h.i] - .16), l = q - out - h.i * .02, up = l > 0 ? clamp(l / .36) : 0; h.g.visible = e > 0 && up < 1; if (!h.g.visible) continue;
      h.g.position.y = TOP - 330 * (1 - pop(clamp(e / .34))) - 360 * up * up * up + 12 * Math.sin(Math.PI * clamp(up * 2.2));
      h.g.rotation.z = h.side * (.10 * Math.exp(-e * 2.1) * Math.cos(e * 6.5) + .008 * Math.sin(q * 1.6 + h.i));
    }
    const w = winter(q), n = stand.length;
    stand.forEach((s, i) => {
      const a = lin(0, .36, q - (v0 - .04 + i * .07)), gone = ss(7.35, 7.75, q), y = pop(a) * (1 - gone), on = a > 0 && gone < 1, bob = Math.sin(q * 1.5 + i * .8) * 1.6 * clamp((q - v0 - .5) * 2);
      s.g.visible = on; if (!on) return;
      s.g.scale.set(lerp(.8, 1, clamp(a * 1.6)), Math.max(.001, y), 1); s.g.position.y = FLOAT.base + bob; s.g.rotation.z = (1 - a) * .12 * (i < n / 2 ? -1 : 1) + bob * .003; s.snow.op(w);
    });
  };
  say.words = hG; return say;
}
