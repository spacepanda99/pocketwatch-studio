// The opening line as part of the storm, not a caption. The big word rolls in on a paper thundercloud outside the window. On the word after it ("hit") the lightning
// strikes it: a jagged crack runs through all the letters and glows. The other words are blown in on the wind. When the limb snaps, the word breaks along its crack and the gale takes everything.
import { clamp, lerp, ss, lin, pop, tw, rnd, Piece, group, layer, cut, measure } from './engine.js';
const F = 'Lilita', PALE = '#f3f7ff', NAVY = '#101a30', GOLD = '#ffd34d';
const AT = { x: 772, base: 428, w: 700, px: 226, d: 25.6 };          // where the big word stands, in opening-frame pixels: inside the middle pane, from the crib shot to the full window
const ROW = { base: 503, px: 60, w: 720 };

/** flash(t) = how strong the lightning is; snap = when the limb breaks (story seconds); joint = where on the tree it breaks */
export function opening({ scene, C, flash, snap, joint }) {
  const L = C.lines[0], words = (L.text || '').split(' '), bare = w => w.replace(/[.,!?]+$/, '');
  const B = Math.max(0, words.findIndex(w => /^(storm|wind|limb|tree)/i.test(w))), big = bare(words[B]).toUpperCase(), HIT = Math.min(B + 1, words.length - 1);
  const share = (() => { const n = L.text.length; let c = 0; return words.map(w => { const a = .93 * c / n; c += w.length + (/[,.]$/.test(w) ? 3 : 1); return a; }); })();
  const times = () => { const [from, to] = (window.filmLook || {}).lines?.[1] || [L.from, L.to], m = (L.wordTimes || []).find(o => Math.abs(o.to - to) < .02); return m ? m.at : share.map(s => from + (to - from) * s); };
  const root = layer(scene, AT.d, 'out');

  /* ---------- the thundercloud: three banks behind the word, and a lip of small puffs its feet sink into ---------- */
  const puffs = (w, h, list, col, lip) => cut(z => { z.fillStyle = col; z.beginPath(); for (const [x, y, r] of list) { z.moveTo(x + r, y); z.arc(x, y, r, 0, 7); } z.fill(); if (lip) z.fillRect(list[0][0], h * .5, list[list.length - 1][0] - list[0][0], h * .3); }, w, h, 1.4, { edge: 3, light: '#cdd9f2', dark: 'rgba(5,10,25,.7)' }).map;
  const bank = (seed, x, y, w, h, col, sh) => { const n = 7, list = Array.from({ length: n }, (_, i) => { const u = i / (n - 1), r = h * (.24 + .10 * rnd(seed + i * 3.3)) * (.72 + .5 * Math.sin(Math.PI * u)); return [lerp(h * .26, w - h * .26, u), h * .56 - Math.sin(Math.PI * u) * h * .14, r]; }); return new Piece(root, 'bank', { rect: [-w / 2, -h / 2, w, h], map: puffs(w, h, list, col, true), x, y, res: 1.4, sh }); };
  const banks = [bank(1, 560, 322, 470, 330, '#5d6d92', [8, 10, 14, .4]), bank(9, 985, 326, 480, 320, '#56668b', [8, 10, 14, .4]), bank(5, 770, 338, 620, 340, '#6d7fa6', [8, 10, 14, .4])].map((p, i) => ({ p, x: p.position.x, y: p.position.y, i }));

  /* ---------- the big word: each letter in two halves, split by one jagged line that runs through the whole word ---------- */
  const px = Math.min(AT.px, 100 * AT.w / (measure(big, 100, F) + 6 * (big.length - 1))), gap = px * .06, cap = px * .72, M = px * .16, res = 1.8, total = measure(big, px, F) + gap * (big.length - 1);
  const zig = X => { const s = px * .30, u = (X + total) / s, i = Math.floor(u), y = k => (k % 2 ? .17 : -.13) + (rnd(k * 1.9) - .5) * .16; return lerp(y(i), y(i + 1), u - i) * cap - cap * .47 - X * .05; };
  let cx = -total / 2; const letters = [...big].map((ch, i) => {
    const w = measure(ch, px, F), W = w + 2 * M, H = cap + 2 * M, x = cx; cx += w + gap; const rect = [-W / 2, -M - cap, W, H];
    const pic = (fn, o) => cut(z => { z.font = `${px}px ${F}`; z.textBaseline = 'alphabetic'; z.lineJoin = 'round'; fn(z, M, M + cap); }, W, H, res, o).map;
    const half = top => pic((z, a, b) => { z.fillStyle = PALE; z.fillText(ch, a, b); z.globalCompositeOperation = 'destination-out'; z.beginPath(); z.moveTo(-9, top ? H + 9 : -9); for (let k = -9; k <= W + 9; k += 1.5) z.lineTo(k, b + zig(x - M + k)); z.lineTo(W + 9, top ? H + 9 : -9); z.closePath(); z.fill(); }, { edge: 2.2, dark: 'rgba(60,80,130,.8)' });
    const g = group(root, { x: AT.x + x + w / 2, y: AT.base }), mk = (n, map, sh, zone) => new Piece(g, n, { rect, map, res, sh, zone });
    return { g, i, x: g.position.x, back: mk('back', pic((z, a, b) => { z.strokeStyle = z.fillStyle = NAVY; z.lineWidth = px * .13; z.strokeText(ch, a, b); z.fillText(ch, a, b); }, { edge: 2.2, light: '#7f92bf' }), [7, 9, 12, .5], 'gfx'),
      glow: mk('glow', pic((z, a, b) => { z.strokeStyle = z.fillStyle = GOLD; z.lineWidth = px * .02; z.strokeText(ch, a, b); z.fillText(ch, a, b); }, { edge: 0 }), null, 'gfx'), low: mk('low', half(false), [2, 3, 5, .45], 'gfx'), up: mk('up', half(true), [2, 3, 5, .45], 'gfx') };
  });
  const lips = [[772, 462, 780, 120, 21]].map(([x, y, w, h, seed], i) => { const n = 11, list = Array.from({ length: n }, (_, k) => [lerp(h * .42, w - h * .42, k / (n - 1)), h * (.5 + .13 * (k % 2 ? 1 : -1) * rnd(seed + k * 1.9)), h * (.30 + .11 * rnd(seed + k * 2.7)) * (.88 + .14 * Math.sin(Math.PI * k / (n - 1)))]); return { p: new Piece(root, 'lip', { rect: [-w / 2, -h / 2, w, h], map: puffs(w, h, list, '#8092b8', false), x, y, res: 1.4, sh: [4, -3, 8, .35] }), x, y, i: i + 3 }; });

  /* ---------- lightning out of the cloud: beside the words on "hit", into the tree when the limb goes ---------- */
  const bolt = (x0, y0, x1, y1, seed) => { const n = 7, w = Math.abs(x1 - x0) + 120, h = y1 - y0 + 20, ox = 60 + Math.max(0, x0 - x1), P = Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [ox + (x1 - x0) * u + (i % n ? (i % 2 ? 1 : -1) * (13 + rnd(seed + i) * 16) : 0), 10 + (y1 - y0) * u]; });
    const m = cut(z => { z.fillStyle = '#fff3bf'; z.beginPath(); P.forEach(([a, b], i) => z.lineTo(a - 9 * (1 - i / n) - 1, b)); [...P].reverse().forEach(([a, b], i) => z.lineTo(a + 9 * (i / n) + 1, b + 5)); z.closePath(); z.fill(); }, w, h, 1.6, { edge: 1.6, light: '#ffffff', dark: 'rgba(190,120,10,.8)' }).map;
    const p = new Piece(root, 'strike', { rect: [-ox, -10, w, h], map: m, x: x0, y: y0, res: 1.6, zone: 'gfx' }); p.visible = false; return p; };
  const strike1 = bolt(1112, 455, 1070, 668, 4), strike2 = bolt(joint[0] + 95, 440, joint[0], Math.max(560, joint[1]), 17);

  /* ---------- the other words, blown in on the wind ---------- */
  const small = words.map((w, i) => ({ w, i })).filter(o => o.i !== B), before = small.filter(o => o.i < B), after = small.filter(o => o.i > B), key = o => o.i === HIT || /^(two|2|three|3|midnight)\b/i.test(o.w);
  const word = (o, x, base, p) => { const m = p * .3, ww = measure(o.w, p, F), W = ww + 2 * m, H = p * 1.24 + m, by = p * .94 + m * .3, rect = [-W / 2, -by, W, H], g = group(root, { x: x + ww / 2, y: base }), pic = (fn, e) => cut(z => { z.font = `${p}px ${F}`; z.textBaseline = 'alphabetic'; z.lineJoin = 'round'; fn(z); }, W, H, 2.6, e).map;
    new Piece(g, 'b', { rect, res: 2.6, zone: 'gfx', sh: [5, 7, 9, .5], map: pic(z => { z.strokeStyle = z.fillStyle = NAVY; z.lineWidth = p * .32; z.strokeText(o.w, m, by); z.fillText(o.w, m, by); }, { edge: 1.6, light: '#7f92bf' }) });
    const f = new Piece(g, 'f', { rect, res: 2.6, zone: 'gfx', sh: [1, 1.6, 2, .4], map: pic(z => { z.fillStyle = key(o) ? GOLD : PALE; z.fillText(o.w, m, by); }, { edge: 1.3, dark: 'rgba(50,60,100,.7)' }) }); return { ...o, g, f, x: x + ww / 2, y: base, slam: o.i === HIT }; };
  const setRow = (list, x0, base, p, mid) => { const sp = p * .34, wd = list.map(o => measure(o.w, p, F)), all = wd.reduce((a, b) => a + b, 0) + sp * (list.length - 1); let x = mid ? AT.x - all / 2 : x0; return list.map((o, i) => { const r = word(o, x, base, p); x += wd[i] + sp; return r; }); };
  const natural = after.reduce((a, o) => a + measure(o.w, ROW.px, F), 0) + ROW.px * .34 * (after.length - 1), rp = ROW.px * Math.min(1, ROW.w / natural);
  const blown = [...setRow(before, AT.x - total / 2 + 4, AT.base - cap - 16, 58), ...setRow(after, 0, ROW.base, rp, true)];

  return t => {
    const on = t < snap + 1 && (window.filmLook || {}).openingWords !== 'off'; root.visible = on; if (!on) return;
    const at = times(), q = tw(t, 24), v = at[B], hit = at[HIT], fl = flash(t), go = q - snap - .06, away = Math.max(0, go);
    // the cloud rolls in from the left just ahead of its word, growls, and is torn apart by the gale
    const roll = lin(v - .42, v + .1, q), e = 1 - (1 - roll) ** 3, growl = Math.sin(q * 31) * 2.6 * Math.exp(-Math.max(0, q - hit) * 5) * (q > hit ? 1 : 0);
    for (const c of [...banks, ...lips]) { const w = away * (1 + .35 * rnd(c.i * 5.1)); c.p.visible = roll > 0 && away < .75; c.p.at(c.x - (1 - e) * (950 + c.i * 60) + Math.sin(q * 1.3 + c.i * 2) * 5 + growl + 2600 * w * w + 260 * w, c.y + Math.sin(q * 1.1 + c.i) * 3 - 160 * w * (c.i % 2 ? 1 : -.4), (c.i % 2 ? 1 : -1) * w * .35); c.p.tint('#ffffff', 1 + fl * .5); }
    const crack = pop(lin(hit - .02, hit + .16, q)), lit = clamp(fl);
    for (const l of letters) {
      const a = lin(v - .06 + l.i * .045, v + .2 + l.i * .045, q), w = Math.max(0, away - l.i * .012), jit = q > hit && q < hit + .3 ? Math.sin(q * 90 + l.i * 2) * 2.4 : 0; l.g.visible = a > 0 && away < .75; if (!l.g.visible) continue;
      const d = 1 - pop(a); l.g.position.set(l.x - d * 90 + jit, AT.base + d * 70 + Math.sin(q * 1.7 + l.i) * 1.5, 0); l.g.rotation.z = (l.i % 2 ? .025 : -.03) * (1 + d * 5) + jit * .004; l.g.scale.set(lerp(.6, 1, clamp(a * 1.8)), lerp(.6, 1, clamp(a * 1.8)), 1);
      const o = 3.4 * crack, k = .80 + .32 * lit; for (const p of [l.up, l.low]) { p.m.uniforms.tint.value.set(k * .90, k * .95, k * 1.06); } l.glow.visible = crack > .02 && away <= .1; l.glow.tint('#ffffff', .92 + .25 * lit + .06 * Math.sin(q * 23));
      // split along the crack, the two halves go their own way
      l.up.at(-1.2 * crack + 900 * w * w + 520 * w, -o - 520 * w + 700 * w * w, w * (3.2 + rnd(l.i) * 2)); l.low.at(1.2 * crack + 1200 * w * w + 300 * w, o - 60 * w + 1500 * w * w, -w * (2.2 + rnd(l.i + 9) * 2)); l.back.op(1 - lin(0, .1, w));
    }
    for (const b of blown) {
      const s = at[b.i], u = lin(s - (b.slam ? .10 : .20), s + .06, q), w = Math.max(0, away - .015 * b.i); b.g.visible = u > 0 && away < .75; if (!b.g.visible) continue; const n = (1 - u) ** 2, set = q - s - .06, sw = set > 0 ? Math.exp(-set * 6) * Math.sin(set * 26) : 0;
      if (b.slam) { b.g.position.set(b.x, b.y - 150 * (1 - u), 0); const k = u < 1 ? lerp(1.7, 1, u) : 1 - .10 * sw; b.g.scale.set(k, k, 1); b.g.rotation.z = -.05; }
      else { b.g.position.set(b.x - 620 * n, b.y - 90 * n + 5 * sw, 0); b.g.scale.set(1, 1, 1); b.g.rotation.z = -1.5 * n + .10 * sw + .014 * Math.sin(q * 9 + b.i * 1.7); }
      if (w > 0) { b.g.position.x += 420 * w + 2300 * w * w; b.g.position.y += Math.sin(b.i * 2.4) * 260 * w; b.g.rotation.z += (b.i % 2 ? 1 : -1) * 6 * w; }
      const k = .86 + .2 * lit; b.f.m.uniforms.tint.value.set(k, k, k * 1.02);
    }
    const h = q - hit; strike1.op(h > -.03 ? 1 - ss(.12, .30, h) : 0); const j = q - snap; strike2.op(j > -.03 ? 1 - ss(.12, .28, j) : 0);
  };
}
