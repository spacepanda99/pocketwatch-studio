// The opening line hangs from the dead limb itself, like a mobile. Each word drops on its own thread as it is said. The key word, LIMB, lands on the limb
// letter by letter and the limb sags under it. LOOK hangs lowest: its two O's are eyes, and on "look" they roll up at the limb (just as the neighbour's do,
// below them). Then a breeze takes the line: the limb creaks back up and every word flies off to the right on its thread, out of the picture.
import { clamp, lerp, ss, lin, pop, tw, rnd, Piece, group, cut, measure } from './engine.js';
const F = 'Lilita', FACE = '#fbf4e2', BACK = '#1d4a38', GOLD = '#ffd34d', BARK = '#e6e0d2';

export function opening({ yard, into, C, limb, oakPx, OD, OS, lay, B }) {
  const L = C.lines[0], words = (L.text || '').split(' '), bare = w => w.replace(/[.,!?]+$/, '');
  const iLimb = Math.max(0, words.findIndex(w => /^(limb|branch|tree)/i.test(w))), iLook = words.length - 1;
  const share = (() => { const n = L.text.length; let c = 0; return words.map(w => { const a = .92 * c / n; c += w.length + (/[,.]$/.test(w) ? 3 : 1); return a; }); })();
  const times = () => { const [from, to] = (window.filmLook || {}).lines?.[1] || [L.from, L.to], m = (L.wordTimes || []).find(o => Math.abs(o.to - to) < .02); return m ? m.at : share.map(s => from + (to - from) * s); };
  const WD = OD - .1, root = into(lay(WD)), par = group(root);
  const at = (f, dip = 0) => { const p = oakPx(limb.at(f, dip)); return [p[0] * OD / WD + 800 * (1 - OD / WD), p[1] * OD / WD + 400 * (1 - OD / WD)]; };   // a point on the limb, in this layer's units
  const fOfX = x => { let a = 0, b = 1; for (let k = 0; k < 30; k++) { const m = (a + b) / 2; if (at(m)[0] < x) a = m; else b = m; } return (a + b) / 2; };
  const card = (s, p, col, back = BACK) => { const m = p * .3, ww = measure(s, p, F), W = ww + 2 * m, H = p * 1.24 + m, by = p * .94 + m * .3, rect = [-W / 2, -m * .6, W, H], pic = (fn, e) => cut(z => { z.font = `${p}px ${F}`; z.textBaseline = 'alphabetic'; z.lineJoin = 'round'; fn(z); }, W, H, 2.4, e).map;
    const g = group(par); new Piece(g, 'b', { rect, res: 2.4, sh: [5, 7, 9, .45], map: pic(z => { z.strokeStyle = z.fillStyle = back; z.lineWidth = p * .3; z.strokeText(s, m, by); z.fillText(s, m, by); }, { edge: 1.6, light: '#6f9a86' }) });
    new Piece(g, 'f', { rect, res: 2.4, sh: [1, 1.6, 2, .4], map: pic(z => { z.fillStyle = col; z.fillText(s, m, by); }, { edge: 1.3, dark: 'rgba(30,50,40,.7)' }) }); return { g, w: W, h: H }; };
  const thread = () => { const g = new Piece(par, 'thread', { rect: [-1, 0, 2, 1], map: cut(z => { z.fillStyle = '#efe6cf'; z.fillRect(0, 0, 4, 4); }, 4, 4, 1, { edge: 0, grain: 0 }).map }); g.m.uniforms.op.value = .95; return g; };
  const setThread = (th, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); th.position.set(a[0], a[1], 0); th.rotation.z = Math.atan2(dy, dx) - Math.PI / 2; th.scale.set(1.4, Math.max(.01, l), 1); };

  /* ---------- the hanging words: the ones before LIMB on short threads, the ones after it lower down, LOOK lowest ---------- */
  const A = words.slice(0, iLimb).map((w, i) => ({ w, i })), Bw = words.slice(iLimb + 1).map((w, k) => ({ w: bare(w), i: iLimb + 1 + k }));
  const P1 = 38, P2 = 40, PL = 72;
  /** a row of words hung along the limb from fa to fb, each word a gap below its own point of the limb */
  const row = (list, p, fa, fb, drop) => { const ws = list.map(o => measure(o.w, p, F) + p * .62), tot = ws.reduce((a, b) => a + b, 0), xa = at(fa)[0], xb = at(fb)[0], k = Math.min(1, (xb - xa) / tot), gap = (xb - xa - tot * k) / Math.max(1, list.length - 1); let x = xa;
    return list.map((o, j) => { const w = ws[j] * k, cx = x + w / 2; x += w + gap; return { ...o, cx, drop: drop + (j % 2) * 10, p: p * k }; }); };
  const hang = row(A, P1, .02, .58, 16);
  const tail = Bw.slice(0, -1), lk = Bw[Bw.length - 1], xm = at(.9)[0], lookW = measure(lk.w.toUpperCase(), PL, F) + PL * .5;
  const tw0 = tail.reduce((a, o) => a + measure(o.w, P2, F) + P2 * .62, 0) + 16, tx1 = xm - lookW / 2 - 14;
  hang.push(...row(tail, P2, Math.max(.62, fOfX(tx1 - tw0)), fOfX(tx1), 26));
  const items = hang.map(o => { const c = card(o.w, o.p, FACE); const f = fOfX(o.cx); return { ...o, ...c, f, th: thread() }; });
  // LOOK: four letters, the O's with eye-whites and pupils
  const LOOK = (() => { const s = lk.w.toUpperCase(), p = PL, gW = measure(s, p, F) + (s.length - 1) * p * .04; let cx = xm - gW / 2; const g = group(par), Ls = [];
    for (const ch of s) { const w = measure(ch, p, F), c = card(ch, p, GOLD); c.g.parent.remove(c.g); g.add(c.g); c.g.position.x = cx + w / 2 - xm; c.ch = ch; c.cx = cx + w / 2 - xm; cx += w + p * .04;
      if (ch === 'O') { const r = p * .23, wh = new Piece(c.g, 'white', { rect: [-r, -r, 2 * r, 2 * r], map: cut(z => { z.fillStyle = '#ffffff'; z.beginPath(); z.arc(r, r, r * .98, 0, 7); z.fill(); }, 2 * r, 2 * r, 2.4, { edge: .8 }).map, y: p * .62 }); wh.mesh.renderOrder -= .5;
        const pr = p * .1; c.pupil = new Piece(c.g, 'pupil', { rect: [-pr, -pr, 2 * pr, 2 * pr], map: cut(z => { z.fillStyle = '#1f2421'; z.beginPath(); z.arc(pr, pr, pr, 0, 7); z.fill(); z.fillStyle = '#ffffff'; z.beginPath(); z.arc(pr * .7, pr * .65, pr * .3, 0, 7); z.fill(); }, 2 * pr, 2 * pr, 3, { edge: .5 }).map, y: p * .62 }); c.py = p * .62; }
      Ls.push(c); }
    const fa = fOfX(xm + c0(Ls) - 4), fb = fOfX(xm + c1(Ls) + 4); return { g, Ls, f: fOfX(xm), fa, fb, cx: xm, drop: 22, th: thread(), th2: thread(), i: iLook, w: gW }; })();
  function c0(Ls) { return Ls[0].cx; } function c1(Ls) { return Ls[Ls.length - 1].cx; }
  // LIMB: its letters land on top of the limb itself
  const R = limb.lim.b[1][4].filter((v, i) => i % 4 === 3).map(v => v / 10), rad = f => { const x = clamp(f) * (R.length - 1), i = Math.min(R.length - 2, Math.floor(x)); return lerp(R[i], R[i + 1], x - i) * OS; };
  const LW = (() => { const s = bare(words[iLimb]).toUpperCase(), p = 66, gW = measure(s, p, F) + (s.length - 1) * p * .1, xc = at(.76)[0]; let cx = xc - gW / 2;
    return [...s].map((ch, j) => { const w = measure(ch, p, F), c = card(ch, p, BARK, '#3d3a35'), x = cx + w / 2; cx += w + p * .1; return { ...c, ch, j, f: fOfX(x), p }; }); })();
  let dipNow = 0;
  const gust = e => ({ x: 700 * e + 1900 * e * e, y: -150 * e - 120 * e * e, r: 2.2 * e });

  function dip(q) { const T = times(), t0 = T[iLimb]; let d = 0; LW.forEach((l, j) => { const land = t0 + .1 + j * .07 + .22, e = q - land; if (e > 0) d += .0075 * (1 - Math.exp(-e * 7) * Math.cos(e * 20)); });
    const g = q - B.drop; if (g > 0) { d *= 1 - ss(0, .25, g); d -= Math.exp(-g * 4) * Math.sin(g * 16) * .018 * ss(0, .1, g); } return dipNow = d; }
  return { dip, at(t) {
    const q = t, T = times(), on = t < B.drop + 1.6 && (window.filmLook || {}).openingWords !== 'off'; root.visible = on; if (!on) return; const d = dipNow, g0 = B.drop;
    // the hanging words
    for (const o of items) { const s = T[o.i] - .1, u = lin(s, s + .32, q), e = Math.max(0, q - g0 - rnd(o.i * 3.1) * .12), top = at(o.f, d); o.g.visible = o.th.visible = u > 0 && e < 1.3; if (!o.g.visible) continue;
      const k = pop(u), sw = Math.sin(q * 2.4 + o.i * 1.7) * .035 * k, len = o.drop * k, G = gust(e), hx = top[0] + G.x, hy = top[1] + len + G.y;
      o.g.position.set(hx - o.w / 2 * 0 + Math.sin(sw) * len * .5, hy, 0); o.g.rotation.z = sw + G.r * (o.i % 2 ? 1 : -.7); o.g.scale.setScalar(lerp(.25, 1, k)); setThread(o.th, e > 0 ? [hx - 30 * Math.min(1, e * 4) - Math.sin(sw) * 0, hy - len * (1 - Math.min(1, e * 2)) - 8] : top, [o.g.position.x, hy + 2]); }
    // LOOK and its eyes
    { const s = T[iLook] - .1, u = lin(s, s + .34, q), e = Math.max(0, q - g0 - .06), o = LOOK, top = at(o.f, d), k = pop(u), sw = Math.sin(q * 2 + 1) * .03 * k, len = o.drop * k, G = gust(e); o.g.visible = o.th.visible = o.th2.visible = u > 0 && e < 1.3;
      if (o.g.visible) { const hx = top[0] + G.x, hy = top[1] + len + G.y; o.g.position.set(hx, hy, 0); o.g.rotation.z = sw + G.r * .8; o.g.scale.setScalar(lerp(.25, 1, k));
        const a = [o.Ls[0].cx * k, 0], b = [o.Ls[o.Ls.length - 1].cx * k, 0], tA = at(o.fa, d), tB = at(o.fb, d), wx = (p, sgn) => [hx + p[0] * Math.cos(o.g.rotation.z), hy + p[0] * Math.sin(o.g.rotation.z)];
        setThread(o.th, e > 0 ? [wx(a)[0] - 40 * Math.min(1, e * 4), wx(a)[1] - len * (1 - Math.min(1, e * 2))] : tA, wx(a)); setThread(o.th2, e > 0 ? [wx(b)[0] - 40 * Math.min(1, e * 4), wx(b)[1] - len * (1 - Math.min(1, e * 2))] : tB, wx(b));
        // the eyes: at the reader, then a long roll up to the limb on "look", a squint, and wide as the breeze takes them
        const lookUp = ss(T[iLook] + .02, T[iLook] + .3, q), wide = ss(g0 - .05, g0 + .1, q);
        for (const c of o.Ls) if (c.pupil) { const pr = o.Ls[1].pupil.scale; c.pupil.at(lerp(0, -PL * .07, lookUp) * (1 - wide), c.py + lerp(PL * .01, -PL * .09, lookUp) * (1 - wide)); c.pupil.k(1 + .25 * wide); }
        o.Ls.forEach((c, j) => { const h = lin(s + .18 + j * .05, s + .42 + j * .05, q); c.g.position.y = -Math.sin(Math.PI * clamp(h)) * 10; }); } }
    // LIMB: each letter drops onto the limb as the word is said, rides it as it sags, and goes with the breeze
    { const s = T[iLimb]; for (const l of LW) { const t0 = s + .1 + l.j * .07, u = lin(t0, t0 + .22, q), e = Math.max(0, q - g0 - .02 - l.j * .04), p = at(l.f, d), G = gust(e); l.g.visible = u > 0 && e < 1.3; if (!l.g.visible) continue;
        const fall = 1 - u * u, bounce = u >= 1 ? Math.exp(-(q - t0 - .22) * 9) * Math.sin((q - t0 - .22) * 30) * 6 : 0, ang = Math.atan2(at(l.f + .02, d)[1] - p[1], at(l.f + .02, d)[0] - p[0]);
        l.g.position.set(p[0] + G.x, p[1] - rad(l.f) - .85 * l.p + 4 - fall * 320 - Math.abs(bounce) + G.y, 0); l.g.rotation.z = ang * (1 - Math.min(1, e * 3)) + G.r * (l.j % 2 ? 1 : -1) + (u < 1 ? (1 - u) * (l.j % 2 ? .4 : -.4) : 0); } }
  } };
}
