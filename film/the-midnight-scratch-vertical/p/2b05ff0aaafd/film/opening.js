// The opening line is not a caption: it is scratched into the frost on her window, letter by letter, as it is said, as if the twigs were writing it.
// The letters shiver on twos; SCRATCHED is the biggest and shakes the most. When the big gust drags the branch across the glass, the words are wiped away with it.
import { T, clamp, lerp, ss, lin, pop, tw, rnd, Piece, group, layer, measure } from './engine.js';
const F = 'Scrawl';

export function opening({ scene, C, under }) {
  const L = C.lines[0], text = L.text || '', words = text.split(' ');
  // three lines: the start, then the word with the scratch in it, then the end. The word that holds "scratch" (in any client language that keeps it) is the loud one.
  const loud = Math.max(0, words.findIndex(w => /scratch|ara[ñn]/i.test(w))), cut1 = Math.max(1, words.findIndex(w => /,$/.test(w)) + 1 || Math.ceil(words.length / 3)), cut2 = Math.max(cut1 + 1, loud + 1);
  const rows = [words.slice(0, cut1), words.slice(cut1, cut2), words.slice(cut2)].filter(r => r.length);
  const BOX = { x: 905, y0: 470, gap: 62, w: 440 }   /* in the middle pane, clear of the window bars */, G = layer(scene, 11.83, 'gfx'); G.ord = under - .02;
  // when each word is said: measured per take (client.json wordTimes), or else shared out by length
  const share = (() => { const n = text.length; let c = 0; return words.map(w => { const a = .93 * c / n; c += w.length + (/[,.]$/.test(w) ? 3 : 1); return [a, .93 * c / n]; }); })();
  const times = () => { const [from, to] = (window.filmLook || {}).lines?.[1] || [L.from, L.to], m = (L.wordTimes || []).find(o => Math.abs(o.to - to) < .02); return m ? m.at.map((a, i) => [a, m.at[i + 1] ?? to]) : share.map(([a, b]) => [from + (to - from) * a, from + (to - from) * b]); };
  // one letter scratched into frost: a cold glow, the pale gouge, fine streaks where the twig dragged, a hair of shadow below
  const glyph = (ch, px, seed) => { const w = measure(ch, px, F) + px * .5, h = px * 1.6, S = 2, c = document.createElement('canvas'); c.width = Math.ceil(w * S); c.height = Math.ceil(h * S); const z = c.getContext('2d'); z.scale(S, S); z.font = `${px}px ${F}`; z.textBaseline = 'alphabetic'; const x = px * .25, y = px * 1.12;
    z.save(); z.shadowColor = 'rgba(214,232,255,.85)'; z.shadowBlur = px * .32 * S; z.fillStyle = 'rgba(214,232,255,.35)'; z.fillText(ch, x, y); z.restore();
    z.fillStyle = 'rgba(20,32,56,.55)'; z.fillText(ch, x + px * .03, y + px * .04); z.fillStyle = '#f4f9ff'; z.fillText(ch, x, y);
    z.globalCompositeOperation = 'destination-out'; z.strokeStyle = 'rgba(0,0,0,.5)'; z.lineWidth = .7; for (let i = 0; i < 14; i++) { const a = rnd(seed + i) * w, b = rnd(seed * 3 + i) * h; z.beginPath(); z.moveTo(a, b); z.lineTo(a + px * .5, b + px * .22); z.stroke(); }
    const t = new T.CanvasTexture(c); t.premultiplyAlpha = true; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; return { map: t, w, h, x, y }; };
  const letters = []; let wi = 0;
  rows.forEach((row, r) => { const sizes = row.map((_, k) => wi + k === loud ? 84 : r && row.length > 1 ? 34 : 50), gaps = row.map((_, k) => measure(' ', sizes[k], F) * 1.1);
    const raw = row.reduce((a, wd, k) => a + measure(wd, sizes[k], F) + (k < row.length - 1 ? gaps[k] : 0), 0), K = Math.min(1, BOX.w / raw); let x = BOX.x - raw * K / 2;
    const y = BOX.y0 + (r ? BOX.gap * (r === 1 ? 1.15 : 2.15) : 0);
    row.forEach((wd, k) => { const isLoud = wi === loud, spx = sizes[k] * K; [...wd].forEach((ch, i) => { const g = glyph(ch, spx, letters.length * 7.3 + 1), cw = measure(ch, spx, F);
        const p = new Piece(G, 'scr' + letters.length, { rect: [-g.x, -g.y, g.w, g.h], map: g.map, x, y: y + (isLoud ? 0 : 0) }); p.bx = p.position.x; p.by = p.position.y;
        letters.push({ p, word: wi, i, n: wd.length, loud: isLoud, k: letters.length }); x += cw; }); x += gaps[k] * K; wi++; }); });
  return (t, s, gust) => {
    const on = t < 6 && (window.filmLook || {}).openingWords !== 'off'; G.visible = on; if (!on) return;
    const at = times(), q = tw(t, 24), q12 = tw(t, 12), wipe = gust;
    for (const L of letters) { const [a, b] = at[L.word], born = lerp(a, a + (b - a) * .85, L.i / L.n), e = q - born, w = q - (wipe + L.p.bx * .00035 - .25);
      const show = e > 0 && w < .3; L.p.visible = show; if (!show) continue; const j = Math.floor(q12 * 12) + L.k * 13, amp = L.loud ? 2.2 : .9;
      L.p.position.set(L.p.bx + (rnd(j) - .5) * amp * 2, L.p.by + (rnd(j + .5) - .5) * amp * 2 + (w > 0 ? w * w * 300 : 0), 0); L.p.rotation.z = (rnd(j + .25) - .5) * (L.loud ? .12 : .05) + (w > 0 ? w * .6 * (L.k % 2 ? 1 : -1) : 0);
      const grow = pop(clamp(e / .12)); L.p.k(lerp(.4, 1, grow) * (L.loud ? 1 + .06 * Math.sin(q12 * 40 + L.k) : 1), grow); L.p.m.uniforms.op.value = w > 0 ? clamp(1 - w / .3) : 1; }
  };
}
