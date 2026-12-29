// The logo the way the plumber ad will show it, drawn here in the browser: no factory, no cost. The same steps as the factory:
//   fit()     video-editor/ad-factory/logo-fit.mjs   crop to the artwork, find its background, a black box behind white lettering
//   onVan()   admin/timeline/rec/van.mjs             lay it on the side of the van and put the plumber in front (quest/van.webp and man.webp are a frame
//             of plumber-van-v1.mp4, 4.6 s; the numbers are plumber-van-v1.json)
// If one of those files changes, change it here too. The words on the picture are close to the ad's, not the ad's own lettering.
const VAN = { w: 1040, h: 597, base: [864, 496], side: [[515, 72], [815, 100], [815, 340], [515, 388]], flat: [1420, 1000], midV: 0.4, maxH: 0.55, maxW: 0.66, alpha: 0.25, rgbMin: 0.88, minPixels: 20, man: [530, 86] };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const pen = (c, read) => { const g = c.getContext('2d', read ? { willReadFrequently: true } : undefined); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; return g; };
export const picture = (src) => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(new Error('That picture could not be read.')); im.src = src; });

// How much of the artwork is white with nothing behind it (0 to 1): those letters would vanish on a white van.
function lostWhite(px, W, H, n) {
  const N = W * H, white = (i) => px[i * 4 + 3] >= 140 && Math.min(px[i * 4], px[i * 4 + 1], px[i * 4 + 2]) >= 205, clear = (i) => px[i * 4 + 3] < 140, seen = new Uint8Array(N); let lost = 0;
  for (let s = 0; s < N; s++) {
    if (seen[s] || !white(s)) continue;
    const stack = [s]; seen[s] = 1; let area = 0, edge = 0, open = 0;
    while (stack.length) {
      const i = stack.pop(), x = i % W, y = (i / W) | 0; area++;
      for (const [X, Y] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
        if (X < 0 || Y < 0 || X >= W || Y >= H) { edge++; open++; continue; }
        const j = Y * W + X; if (white(j)) { if (!seen[j]) { seen[j] = 1; stack.push(j); } } else { edge++; if (clear(j)) open++; }
      }
    }
    if (edge && open / edge >= 0.7) lost += area;
  }
  return n ? lost / n : 0;
}
// -> { c: the logo cropped (and boxed) on a canvas, plate: its own background colour, w0, h0: the size of the picture as it came }
export function fit(im) {
  const w0 = im.naturalWidth || im.width || 900, h0 = im.naturalHeight || im.height || 375, W = Math.min(400, w0), H = Math.max(8, Math.round(W * h0 / w0)), small = canvas(W, H), g = pen(small, true);
  g.drawImage(im, 0, 0, W, H); const px = g.getImageData(0, 0, W, H).data, at = (x, y) => { const i = (y * W + x) * 4; return [px[i], px[i + 1], px[i + 2], px[i + 3]]; }, dist = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
  const corners = [at(0, 0), at(W - 1, 0), at(0, H - 1), at(W - 1, H - 1), at(W >> 1, 0), at(W >> 1, H - 1)], see = corners.some((c) => c[3] < 30), votes = (c) => corners.filter((x) => dist(x, c) < 40).length, bg = see ? null : [...corners].sort((a, b) => votes(b) - votes(a))[0];
  let x0 = W, y0 = H, x1 = -1, y1 = -1, lum = 0, n = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = at(x, y); if (see ? p[3] < 40 : dist(p, bg) <= 54) continue; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; lum += 0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2]; n++; }
  if (n < 20) throw new Error('The logo picture is empty.');
  const sx = w0 / W, sy = h0 / H, cx = Math.max(0, Math.floor((x0 - 2) * sx)), cy = Math.max(0, Math.floor((y0 - 2) * sy)), cw = Math.min(w0 - cx, Math.ceil((x1 - x0 + 5) * sx)), ch = Math.min(h0 - cy, Math.ceil((y1 - y0 + 5) * sy));
  const white = !see && Math.min(bg[0], bg[1], bg[2]) > 228, boxed = see && (lum / n > 175 || lostWhite(px, W, H, n) >= 0.12), k = Math.min(1, 900 / cw), art = canvas(cw * k, ch * k), a = pen(art, true);
  a.drawImage(im, cx, cy, cw, ch, 0, 0, art.width, art.height);
  if (white) { const d = a.getImageData(0, 0, art.width, art.height); for (let i = 0; i < d.data.length; i++) if (i % 4 < 3 && d.data[i] >= 244) d.data[i] = 255; a.putImageData(d, 0, 0); }
  if (!boxed) return { c: art, plate: see || white ? '#fff' : `rgb(${bg.slice(0, 3)})`, w0, h0, boxed: false };
  const s = Math.min(900 / art.width, 700 / art.height), w = art.width * s, h = art.height * s, pad = 0.17 * Math.min(w, h * 1.6), box = canvas(w + 2 * pad, h + 2 * pad), b = pen(box);
  b.fillStyle = '#000'; b.beginPath(); b.roundRect(0, 0, box.width, box.height, pad * 0.5); b.fill(); b.drawImage(art, pad, pad, w, h);
  return { c: box, plate: '#000', w0, h0, boxed: true };
}

function homog(src, dst) {   // the 3x3 that takes the 4 src points to the 4 dst points
  const A = [], b = []; src.forEach(([x, y], i) => { const [u, v] = dst[i]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(u, v); });
  for (let c = 0; c < 8; c++) { let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]]; [b[c], b[p]] = [b[p], b[c]]; for (let r = 0; r < 8; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k < 8; k++) A[r][k] -= f * A[c][k]; b[r] -= f * b[c]; } }
  return [...b.map((v, i) => v / A[i][i]), 1];
}
const map = (H, x, y) => { const w = H[6] * x + H[7] * y + H[8]; return [(H[0] * x + H[1] * y + H[2]) / w, (H[3] * x + H[4] * y + H[5]) / w]; };
let parts = null; const kit = () => (parts ||= Promise.all(['van', 'man'].map((n) => picture(new URL(`quest/${n}.webp`, import.meta.url).href))).catch((e) => { parts = null; throw e; }));

export async function onVan(logo, { name = '', phone = '', website = '' } = {}) {
  const [van, man] = await kit(), J = VAN, out = canvas(J.w, J.h), g = pen(out, true), L = logo.c, Lw = L.width, Lh = L.height, d = pen(L, true).getImageData(0, 0, Lw, Lh).data;
  g.drawImage(van, 0, 0, J.w, J.h);
  const box = (ink) => { let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1, n = 0; for (let y = 0, i = 0; y < Lh; y++) for (let x = 0; x < Lw; x++, i += 4) { if (d[i + 3] / 255 <= J.alpha || (ink && Math.min(d[i], d[i + 1], d[i + 2]) / 255 >= J.rgbMin)) continue; n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return { n, x0, y0, x1: x1 + 1, y1: y1 + 1 }; };
  let b = box(true); if (b.n < J.minPixels) b = box(false); if (!b.n) throw new Error('The logo picture is empty.');
  const [FW, FH] = J.flat, SX = J.w / J.base[0], SY = J.h / J.base[1], side = homog([[0, 0], [FW, 0], [FW, FH], [0, FH]], J.side.map(([x, y]) => [x * SX, y * SY])), k = Math.min(J.maxW * FW / (b.x1 - b.x0), J.maxH * FH / (b.y1 - b.y0));
  const ox = FW / 2 - (b.x0 + b.x1) / 2 * k, oy = J.midV * FH - (b.y0 + b.y1) / 2 * k, quad = [[0, 0], [Lw, 0], [Lw, Lh], [0, Lh]].map(([u, v]) => map(side, ox + u * k, oy + v * k));
  // the logo shrunk once to about the size it is seen at, then looked up per pixel, 4 samples each. Printed on the van: logo colour times van colour
  const s = Math.min(1, Math.hypot(quad[1][0] - quad[0][0], quad[1][1] - quad[0][1]) / Lw * 2), S = canvas(Lw * s, Lh * s); pen(S, true).drawImage(L, 0, 0, S.width, S.height); const sd = pen(S, true).getImageData(0, 0, S.width, S.height).data, back = homog(quad, [[0, 0], [S.width, 0], [S.width, S.height], [0, S.height]]);
  const X0 = Math.max(0, Math.floor(Math.min(...quad.map((q) => q[0])))), X1 = Math.min(J.w, Math.ceil(Math.max(...quad.map((q) => q[0])))), Y0 = Math.max(0, Math.floor(Math.min(...quad.map((q) => q[1])))), Y1 = Math.min(J.h, Math.ceil(Math.max(...quad.map((q) => q[1])))), im = g.getImageData(X0, Y0, X1 - X0, Y1 - Y0), t = im.data;
  for (let y = Y0, i = 0; y < Y1; y++) for (let x = X0; x < X1; x++, i += 4) {
    let R = 0, G = 0, B = 0, A = 0; for (const [ax, ay] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) { const [u, v] = map(back, x + ax, y + ay); if (u < 0 || v < 0 || u >= S.width || v >= S.height) continue; const j = ((v | 0) * S.width + (u | 0)) * 4, a = sd[j + 3] / 1020; R += sd[j] / 255 * a; G += sd[j + 1] / 255 * a; B += sd[j + 2] / 255 * a; A += a; }
    if (A) { t[i] *= 1 - A + R; t[i + 1] *= 1 - A + G; t[i + 2] *= 1 - A + B; }
  }
  g.putImageData(im, X0, Y0); g.drawImage(man, ...J.man);
  const line = (text, y, size, face) => { if (!text) return; g.font = `900 ${size}px ${face}`; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(text).width, k2 = Math.min(1, J.w * 0.86 / w); g.font = `900 ${size * k2}px ${face}`; return [w * k2, size * k2]; };
  const round = '"Arial Rounded MT Bold", "Nunito", Arial, sans-serif';
  const n = line(name, 40, 42, round); if (n) { g.fillStyle = '#0b0b0d'; g.beginPath(); g.roundRect(J.w / 2 - n[0] / 2 - 22, 12, n[0] + 44, 60, 10); g.fill(); g.fillStyle = '#fff'; g.fillText(name, J.w / 2, 43); }
  for (const [text, y, size] of [[phone, 424, 54], [website, 492, 38]]) { const m = line(text, y, size, round); if (!m) continue; g.lineJoin = 'round'; g.lineWidth = m[1] * 0.24; g.strokeStyle = '#fff'; g.strokeText(text, J.w / 2, y); g.fillStyle = '#101318'; g.fillText(text, J.w / 2, y); }
  return out;
}
