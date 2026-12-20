// PHONE NUMBER AND WEBSITE EFFECTS on the end card / brass plate overlays. A pure function of the clock (no state), so scrubbing works.
// Used on any overlay with  fire: { digits: [absolute seconds], web?: seconds, webEnd?: seconds, dark?: true, digitFx?, webFx? }
// (the old key and the BrightGlow name are kept so timelines already published keep working). The cues come from voice.json `exact`.
// History: brass fire -> sparkles -> bright glow (2026-11-28) -> website wave (2026-12-04) -> punch + ribbon twist (2026-12-05, rejected).
// 2026-12-05, the user: "I like the old effect better on the numbers, but I'm open to something new" / "we need something else" (website).
// So there are now named options, picked per overlay (fire.digitFx / fire.webFx), else by the page link (?digitfx= / ?webfx=, to try one
// on a real ad), else the defaults below:
//   digits  "flash"  (default, the old one): each digit, as it is SAID, snaps on very bright with a gold halo and is off 0.38 s later.
//           (2026-12-07, the user: "it's etched into brass... fire inside, light shining out of it... they need to remain intact")
//           "forge":     molten metal floods the cut white-hot with sparks, cools to a breathing red ember. "lightbeam": a lamp behind
//                        the plate; light bursts out of the cut, beams fan out, dust drifts in them.
//                        "laser": a laser sweeps each digit and burns the cut white-hot to amber, sparks fall. "glint": a sheen runs over the polished cut and
//                        diamond stars pop and twinkle (2026-12-07; enamel and neon were removed). None of them moves a digit.
//   website (2026-12-07) "burst": letters kicked out with a spin, spring home. "domino": letters tip onto each other and rock back.
//           "browser": the box becomes an address bar, the address is typed in, a pointer clicks it.
//   website "bounce" (default): the letters hop one after another, left to right, each with a little squash as it lands.
//           "marker": a yellow highlighter stroke is drawn under the address left to right as it is said, and stays.
//           "shine":  a bright sheen sweeps across the letters once, like light running over chrome.
//           "water":  (2026-12-05) the box fills with water from the bottom, sloshing, with bubbles; letters under the water turn white; it drains.
//           "stamp":  (2026-12-05) the box and address lift and tilt, then slam down like a rubber stamp: an ink ring bursts out, specks fly.
//           "flap":   (2026-12-05) each letter flips over twice on a hinge across the box, left to right, like an airport split-flap board.
// WEBSITE BOX (the user, 2026-12-05: "instead of a stroke on the website name, put a translucent rectangle behind it and make the font the
// same colour as the business title"): fire.webBox = true draws a translucent rounded box behind the address, here (not in the picture), so
// the effects can move it too. Light box for dark letters, dark box for light ones. The picture (crisp.png) then has the address with no stroke.
window.BrightGlow = (() => {
  const DEFAULT_DIGIT = "flash", DEFAULT_WEB = "bounce";
  const q = (() => { try { return new URLSearchParams(location.search); } catch (e) { return new URLSearchParams(""); } })();
  const mk = (w, hh) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(hh)); return c; };
  const ease = (s) => s < 0.5 ? 2 * s * s : 1 - 2 * (1 - s) * (1 - s);
  const clamp = (v) => Math.max(0, Math.min(1, v));
  function attach(im, ov, stage) {
    const F = ov.fire || {}, cues = F.digits || [], webAt = F.web;
    const digitFx = F.digitFx || q.get("digitfx") || window.EC_DIGIT_FX || DEFAULT_DIGIT, webFx = F.webFx || q.get("webfx") || window.EC_WEB_FX || DEFAULT_WEB;
    const cv = document.createElement("canvas"); cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;z-index:11;pointer-events:none;display:none;background:transparent"; stage.appendChild(cv);
    const fx = { cv, ready: false };
    im.fx = fx;
    const init = () => {
      try {
        const nw = im.naturalWidth, nh = im.naturalHeight, Wm = 1296, Hm = Math.round(Wm * nh / nw), k0 = Wm / nw;
        const src = mk(Wm, Hm), sg = src.getContext("2d", { willReadFrequently: true }); sg.drawImage(im, 0, 0, Wm, Hm);
        const dk = !!F.dark, dat = sg.getImageData(0, 0, Wm, Hm), d = dat.data;
        if (dk) { for (let i = 0; i < d.length; i += 4) if (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11 >= 110 && Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]) < 48) d[i + 3] = 0; sg.putImageData(dat, 0, 0); }   // keep only the letters themselves
        const A = (x, y) => d[(y * Wm + x) * 4 + 3] > 40;
        // lines of text: rows of letters, split at gaps of more than 8 empty rows. First = the phone number, second = the website.
        const lines = []; let ln = null, gap = 0;
        for (let y = 0; y < Hm; y++) {
          let a = -1, b = -1; for (let x = 0; x < Wm; x++) if (A(x, y)) { if (a < 0) a = x; b = x; }
          if (a >= 0) { if (!ln) ln = { x0: a, x1: b, y0: y, y1: y }; else { ln.x0 = Math.min(ln.x0, a); ln.x1 = Math.max(ln.x1, b); ln.y1 = y; } gap = 0; }
          else if (ln && ++gap > 8) { lines.push(ln); ln = null; gap = 0; }
        }
        if (ln) lines.push(ln);
        const big = lines.filter((l) => l.y1 - l.y0 > 12); if (!big.length) return;
        const num = big[0], web = big[1] || null;
        const columns = (L) => { const runs = []; let cur = null;
          for (let x = L.x0; x <= L.x1; x++) { let ymin = 1e9, ymax = -1; for (let y = L.y0; y <= L.y1; y++) if (A(x, y)) { if (y < ymin) ymin = y; ymax = y; } if (ymax >= 0) { if (!cur) cur = { x0: x, x1: x, y0: ymin, y1: ymax }; else { cur.x1 = x; cur.y0 = Math.min(cur.y0, ymin); cur.y1 = Math.max(cur.y1, ymax); } } else if (cur) { runs.push(cur); cur = null; } }
          if (cur) runs.push(cur); return runs; };
        // the digit columns: runs of occupied columns on the number's line; short or narrow runs (hyphens) are not digits
        const runs = columns(num);
        const maxH = Math.max(...runs.map((r) => r.y1 - r.y0 + 1), 1);
        let digits = runs.filter((r) => r.y1 - r.y0 + 1 > maxH * 0.6 && r.x1 - r.x0 > 8);
        const D = cues.length;
        if (digits.length < Math.max(2, D - 2) || digits.length > D + 2) {   // strokes merged the digits (or the picture is odd): cut the line into equal columns instead
          const per = (num.x1 - num.x0 + 1) / Math.max(1, D); digits = Array.from({ length: Math.max(1, D) }, (_, i) => ({ x0: Math.round(num.x0 + i * per), x1: Math.round(num.x0 + (i + 1) * per - 1), y0: num.y0, y1: num.y1 }));
        }
        // the halo of the letters inside one box, in one colour, blurred by `blur` and built up `times` over (made once)
        const haloOf = (box, css, blur, times) => {
          const pad = Math.ceil(blur * 2.6), w = box.x1 - box.x0 + 1, hh = box.y1 - box.y0 + 1, c = mk(w + pad * 2, hh + pad * 2), g = c.getContext("2d");
          const one = mk(c.width, c.height), og = one.getContext("2d"); if ("filter" in og) og.filter = `blur(${blur}px)`; og.drawImage(src, box.x0, box.y0, w, hh, pad, pad, w, hh); og.filter = "none";
          og.globalCompositeOperation = "source-in"; og.fillStyle = css; og.fillRect(0, 0, c.width, c.height);
          for (let i = 0; i < times; i++) g.drawImage(one, 0, 0);
          return { c, x: box.x0 - pad, y: box.y0 - pad };
        };
        if (digitFx === "flash") for (const dg of digits) dg.glow = { wide: haloOf(dg, "#ffae00", 26, 4), mid: haloOf(dg, "#ffdd1f", 11, 4), rim: haloOf(dg, "#fffbe0", 3.5, 3) };
        // the digit's own shape in one flat colour (made once)
        const cutOf = (box, css) => { const w = box.x1 - box.x0 + 1, hh = box.y1 - box.y0 + 1, c = mk(w, hh), cg = c.getContext("2d"); cg.drawImage(src, box.x0, box.y0, w, hh, 0, 0, w, hh); cg.globalCompositeOperation = "source-in"; cg.fillStyle = css; cg.fillRect(0, 0, w, hh); return c; };
        if (digitFx === "forge") for (const dg of digits) { dg.glow = { wide: haloOf(dg, "#ff5a00", 22, 3), mid: haloOf(dg, "#ffb020", 8, 3) }; dg.tmp = mk(dg.x1 - dg.x0 + 1, dg.y1 - dg.y0 + 1); }
        if (digitFx === "lightbeam") for (const dg of digits) { dg.warm = cutOf(dg, dk ? "#ffb000" : "#ffe3a0"); dg.core = cutOf(dg, dk ? "#f2a200" : "#fffdf0"); dg.glow = { mid: haloOf(dg, "#ffd36b", 10, 3) }; }
        if (digitFx === "laser") for (const dg of digits) { dg.glow = { wide: haloOf(dg, "#ff6a00", 22, 3), mid: haloOf(dg, "#ffb52e", 8, 3) }; dg.tmp = mk(dg.x1 - dg.x0 + 1, dg.y1 - dg.y0 + 1); }
        if (digitFx === "glint") for (const dg of digits) { dg.glow = { mid: haloOf(dg, "#ffd36b", 10, 2), rim: haloOf(dg, "#fff3c4", 3, 2) }; dg.tmp = mk(dg.x1 - dg.x0 + 1, dg.y1 - dg.y0 + 1); }
        // the website's region, in the picture's own pixels: the line plus its white outline, halfway up the gap to the number and as far down;
        // its letters: column runs on the line, each slice running to the midpoints between neighbours so the slices tile the whole line
        let wave = null;
        if (web) {
          const half = Math.max(6, (web.y0 - num.y1) / 2);
          wave = { x0: Math.max(0, web.x0 / k0 - 24), x1: Math.min(nw, (web.x1 + 1) / k0 + 24), y0: (web.y0 - half) / k0, y1: Math.min(nh, (web.y1 + half) / k0), lh: (web.y1 - web.y0 + 1) / k0, ty0: web.y0 / k0, ty1: (web.y1 + 1) / k0 };
          const wr = columns(web).filter((r) => r.x1 - r.x0 >= 2);
          wave.letters = wr.map((r, i) => ({ x0: i ? (wr[i - 1].x1 + r.x0 + 1) / 2 / k0 : wave.x0, x1: i < wr.length - 1 ? (r.x1 + 1 + wr[i + 1].x0) / 2 / k0 : wave.x1 }));
          // the body of the lowercase letters (most columns reach this low and this high): where a highlighter would sit
          const tops = wr.map((r) => r.y0).sort((a, b) => a - b), bots = wr.map((r) => r.y1).sort((a, b) => a - b);
          wave.xh0 = tops[Math.floor(tops.length * 0.7)] / k0; wave.xh1 = bots[Math.floor(bots.length * 0.4)] / k0;
          wave.tx0 = web.x0 / k0; wave.tx1 = (web.x1 + 1) / k0;
          // the letters' own colour (average of their solid pixels): picks the box tone and colours the stamp's ink ring
          let r = 0, gg = 0, b = 0, c = 0;
          for (let y = web.y0; y <= web.y1; y += 2) for (let x = web.x0; x <= web.x1; x += 2) { const i = (y * Wm + x) * 4; if (d[i + 3] > 200) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; c++; } }
          if (c) { r /= c; gg /= c; b /= c; }
          wave.light = 0.3 * r + 0.59 * gg + 0.11 * b > 150; wave.ink = `${Math.round(r)},${Math.round(gg)},${Math.round(b)}`;
        }
        Object.assign(fx, { ready: true, k0, nw, nh, digits, wave, src, num });
      } catch (e) { fx.ready = false; }
    };
    if (im.complete && im.naturalWidth) init(); else im.addEventListener("load", init);
    let off = null;
    const lay = [null, null];   // the website's letters layer (0) and a spare (1)
    const layer = (i, cw, ch) => { if (!lay[i] || lay[i].width !== cw || lay[i].height !== ch) lay[i] = mk(cw, ch); const o = lay[i].getContext("2d"); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = "source-over"; o.globalAlpha = 1; o.clearRect(0, 0, cw, ch); return o; };
    const roundRect = (c, x, y, W, H, R) => { R = Math.min(R, W / 2, H / 2); c.beginPath(); c.moveTo(x + R, y); c.arcTo(x + W, y, x + W, y + H, R); c.arcTo(x + W, y + H, x, y + H, R); c.arcTo(x, y + H, x, y, R); c.arcTo(x, y, x + W, y, R); c.closePath(); };
    const scratch = (cw, ch) => { if (!off || off.width !== cw || off.height !== ch) off = mk(cw, ch); const o = off.getContext("2d"); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = "source-over"; o.globalAlpha = 1; o.clearRect(0, 0, cw, ch); return o; };
    // draw at global time t; alpha = the overlay's own opacity (it fades with the overlay)
    fx.draw = (t, alpha) => {
      const r = cv.parentElement.getBoundingClientRect(), cw = Math.round(r.width), ch = Math.round(r.height);
      if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
      const g = cv.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.clearRect(0, 0, cw, ch);
      const first = Math.min(cues.length ? cues[0] : Infinity, webAt != null ? webAt : Infinity);
      const boxOn = !!(F.webBox && fx.wave);   // the box is there the whole time the overlay is
      if (!fx.ready || alpha < 0.02 || !(boxOn || t >= first)) { cv.style.display = "none"; setClip(""); return; }
      cv.style.display = "block";
      const sc = Math.min(cw / fx.nw, ch / fx.nh), dx = (cw - fx.nw * sc) / 2, dy = (ch - fx.nh * sc) / 2, k = sc / fx.k0;   // mask px (1296 space) -> screen px
      const X = (mx) => dx + mx * k, Y = (my) => dy + my * k;
      const nd = fx.digits.length, boxOf = (j) => fx.digits[Math.min(nd - 1, Math.round(j * (nd - 1) / Math.max(1, cues.length - 1)))];
      if (digitFx === "flash") {
        // phone digit: snaps on, holds very bright for a blink, then goes fully off; the halo is drawn twice over
        const flash = (u) => u < 0.04 ? u / 0.04 : u < 0.16 ? 1 : u < 0.38 ? Math.pow((0.38 - u) / 0.22, 2) : 0;
        const lit = [];
        for (let j = 0; j < cues.length; j++) { const u = t - cues[j]; if (u >= 0 && flash(u)) lit.push({ box: boxOf(j), f: flash(u) }); }
        if (lit.length) {
          const put = (gl, a) => { if (a < 0.02) return; g.globalAlpha = Math.min(1, a) * alpha; g.drawImage(gl.c, X(gl.x), Y(gl.y), gl.c.width * k, gl.c.height * k); };
          for (const layer of ["wide", "mid", "rim"]) for (const { box, f } of lit) { put(box.glow[layer], f); put(box.glow[layer], f); }   // all blooms, then halos, then rims
          g.globalAlpha = 1; g.globalCompositeOperation = "destination-out"; g.drawImage(fx.src, X(0), Y(0), fx.src.width * k, fx.src.height * k);   // the letters stay crisp
          g.globalCompositeOperation = "source-over";
          for (const { box, f } of lit) { const w = box.x1 - box.x0 + 1, hh = box.y1 - box.y0 + 1, c = mk(w, hh), cg = c.getContext("2d"); cg.drawImage(fx.src, box.x0, box.y0, w, hh, 0, 0, w, hh); cg.globalCompositeOperation = "source-in"; cg.fillStyle = "#fff6c2"; cg.fillRect(0, 0, w, hh); g.globalAlpha = Math.min(1, f * 1.1) * (F.dark ? 0.35 : 1) * alpha; g.drawImage(c, X(box.x0), Y(box.y0), w * k, hh * k); }
          g.globalAlpha = 1;
        }
      } else if (digitFx === "forge") {
        // FORGE (2026-12-07): as each digit is said, molten metal floods its engraving white-hot, sparks jump out of it, and it cools through
        // yellow and orange to a dull red ember that keeps breathing. Only the colour inside the cut changes: the digit never moves.
        const ramp = [[0, [58, 10, 0]], [0.25, [179, 30, 0]], [0.5, [255, 90, 0]], [0.75, [255, 181, 46]], [1, [255, 246, 216]]];
        const col = (hv, a) => { hv = clamp(hv); let i = 0; while (i < ramp.length - 2 && hv > ramp[i + 1][0]) i++; const [h0, c0] = ramp[i], [h1, c1] = ramp[i + 1], s = (hv - h0) / (h1 - h0); return `rgba(${c0.map((v, m) => Math.round(v + (c1[m] - v) * s)).join(",")},${a == null ? 1 : a})`; };
        const hot = [];
        for (let j = 0; j < cues.length; j++) { const u = t - cues[j]; if (u < 0) continue;
          let hv = u < 0.06 ? u / 0.06 : 0.26 + 0.74 * Math.exp(-(u - 0.06) * 1.7);
          if (u > 0.6) hv *= 1 + 0.07 * Math.sin(t * 7 + j * 2.1) + 0.04 * Math.sin(t * 13.7 + j);
          hot.push({ j, box: boxOf(j), hv, u }); }
        if (hot.length) {
          const put = (gl, a) => { if (a < 0.02) return; g.globalAlpha = Math.min(1, a) * alpha; g.drawImage(gl.c, X(gl.x), Y(gl.y), gl.c.width * k, gl.c.height * k); };
          for (const layer of ["wide", "mid"]) for (const { box, hv } of hot) put(box.glow[layer], hv * hv * 1.15);
          g.globalAlpha = 1; g.globalCompositeOperation = "destination-out"; g.drawImage(fx.src, X(0), Y(0), fx.src.width * k, fx.src.height * k); g.globalCompositeOperation = "source-over";
          for (const { j, box, hv } of hot) {
            const w = box.x1 - box.x0 + 1, hh = box.y1 - box.y0 + 1, cg = box.tmp.getContext("2d");
            cg.globalCompositeOperation = "source-over"; cg.clearRect(0, 0, w, hh); cg.drawImage(fx.src, box.x0, box.y0, w, hh, 0, 0, w, hh); cg.globalCompositeOperation = "source-in";
            const fl = (t * 0.9 + j * 0.37) % 1, gr = cg.createLinearGradient(0, 0, 0, hh);   // the metal: hotter in the middle, a brighter band flowing down
            gr.addColorStop(0, col(hv * 0.86)); gr.addColorStop(Math.max(0.01, fl - 0.12), col(hv)); gr.addColorStop(fl, col(hv + 0.16)); gr.addColorStop(Math.min(0.99, fl + 0.12), col(hv)); gr.addColorStop(1, col(hv * 0.8));
            cg.fillStyle = gr; cg.fillRect(0, 0, w, hh);
            g.globalAlpha = alpha; g.drawImage(box.tmp, X(box.x0), Y(box.y0), w * k, hh * k);
          }
          // sparks: 9 per digit for 0.7 s, thrown up and out, pulled back down, cooling as they fly
          g.lineCap = "round";
          for (const { j, box, u } of hot) { if (u > 0.7) continue;
            const w = box.x1 - box.x0 + 1, hhS = (box.y1 - box.y0 + 1) * k;
            for (let i = 0; i < 9; i++) { const r1 = (i * 0.618 + j * 0.31) % 1, r2 = (i * 0.377 + j * 0.53) % 1, life = 0.45 + r2 * 0.25; if (u > life) continue;
              const x0 = X(box.x0 + w * (0.15 + 0.7 * r1)), y0 = Y(box.y0) + hhS * 0.15, vx = (r1 - 0.5) * hhS * 5, vy = -hhS * (3.6 + (i % 3) * 1.2), G = hhS * 16;
              const at = (v) => [x0 + vx * v, y0 + vy * v + 0.5 * G * v * v], [ax, ay] = at(Math.max(0, u - 0.045)), [bx2, by2] = at(u), cool = u / life;
              g.globalAlpha = (1 - cool) * alpha; g.strokeStyle = col(1 - cool * 0.6); g.lineWidth = Math.max(1, hhS * 0.035); g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx2, by2); g.stroke(); } }
          g.globalAlpha = 1;
        }
      } else if (digitFx === "lightbeam") {
        // LIGHT BEAM (2026-12-07): the engraving becomes a stencil with a lamp behind the plate. As each digit is said, light bursts out of its
        // cut (a flare that settles to a steady glow), beams fan out from a point below the number, and dust drifts through the light. Stays lit.
        const lit = [];
        for (let j = 0; j < cues.length; j++) { const u = t - cues[j]; if (u < 0) continue; lit.push({ box: boxOf(j), L: u < 0.05 ? u / 0.05 * 1.7 : 1 + 0.7 * Math.exp(-(u - 0.05) * 4.5) }); }
        if (lit.length) {
          const N = fx.num, NH = N.y1 - N.y0, ox = X((N.x0 + N.x1) / 2), oy = Y(N.y1 + NH * 0.9), hum = 0.93 + 0.07 * Math.sin(t * 5.3);
          g.globalCompositeOperation = F.dark ? "source-over" : "lighter";
          for (let i = 1; i <= 18; i++) { const s = 1 + i * 0.055, a = Math.pow(1 - i / 19, 1.2) * (F.dark ? 0.1 : 0.24);
            for (const { box, L } of lit) { g.globalAlpha = Math.min(1, a * L * hum) * alpha; const x = X(box.x0), y = Y(box.y0); g.drawImage(box.warm, ox + (x - ox) * s, oy + (y - oy) * s, box.warm.width * k * s, box.warm.height * k * s); } }
          for (const { box, L } of lit) { const gl = box.glow.mid; g.globalAlpha = Math.min(1, 0.5 * L) * alpha; g.drawImage(gl.c, X(gl.x), Y(gl.y), gl.c.width * k, gl.c.height * k); }
          g.globalCompositeOperation = "source-over";
          for (const { box, L } of lit) { g.globalAlpha = Math.min(1, L) * alpha; g.drawImage(box.core, X(box.x0), Y(box.y0), box.core.width * k, box.core.height * k); }
          // dust in the beams: only where a digit below it is lit
          for (let i = 0; i < 34; i++) { const ph = (t * 0.07 * (1 + (i % 3) * 0.4) + i * 0.137) % 1, mx = N.x0 + (N.x1 - N.x0) * ((i * 0.381) % 1) + Math.sin(t * 0.8 + i) * NH * 0.3, my = N.y1 - ph * NH * 3.2;
            const near = lit.some(({ box }) => mx > box.x0 - (box.x1 - box.x0) && mx < box.x1 + (box.x1 - box.x0)); if (!near) continue;
            g.globalAlpha = Math.sin(Math.PI * ph) * 0.85 * alpha; g.fillStyle = F.dark ? "#e0a000" : "#fff3d0"; g.beginPath(); g.arc(X(mx), Y(my), (1.2 + (i % 3) * 0.9) * Math.max(0.6, k), 0, Math.PI * 2); g.fill(); }
          g.globalAlpha = 1;
        }
      } else if (digitFx === "laser") {
        // LASER ETCH (2026-12-07): as each digit is said, a laser spot sweeps across it left to right and burns the cut: white-hot at the beam,
        // orange just behind it, settling to a steady amber glow. Sparks spit off the cutting point and fall (gravity, drag). Nothing moves.
        const ramp = [[0, [70, 20, 0]], [0.35, [214, 110, 0]], [0.65, [255, 178, 44]], [1, [255, 252, 232]]];
        const col = (hv) => { hv = clamp(hv); let i = 0; while (i < ramp.length - 2 && hv > ramp[i + 1][0]) i++; const [h0, c0] = ramp[i], [h1, c1] = ramp[i + 1], sv = (hv - h0) / (h1 - h0); return `rgb(${c0.map((v, m) => Math.round(v + (c1[m] - v) * sv)).join(",")})`; };
        const SW = 0.34, cut = [];
        for (let j = 0; j < cues.length; j++) { const u = t - cues[j]; if (u < 0) continue; cut.push({ j, box: boxOf(j), u, p: ease(clamp(u / SW)) }); }
        if (cut.length) {
          const put = (gl, a) => { if (a < 0.02) return; g.globalAlpha = Math.min(1, a) * alpha; g.drawImage(gl.c, X(gl.x), Y(gl.y), gl.c.width * k, gl.c.height * k); };
          for (const { box, p, u } of cut) { const a = (0.35 + 0.65 * Math.exp(-Math.max(0, u - SW) * 2.2)) * (0.5 + 0.5 * p); put(box.glow.wide, a * 0.8); put(box.glow.mid, a); }
          g.globalAlpha = 1; g.globalCompositeOperation = "destination-out"; g.drawImage(fx.src, X(0), Y(0), fx.src.width * k, fx.src.height * k); g.globalCompositeOperation = "source-over";
          for (const { j, box, p, u } of cut) {
            const w = box.x1 - box.x0 + 1, hh = box.y1 - box.y0 + 1, cg = box.tmp.getContext("2d");
            cg.globalCompositeOperation = "source-over"; cg.clearRect(0, 0, w, hh); cg.drawImage(fx.src, box.x0, box.y0, w, hh, 0, 0, w, hh); cg.globalCompositeOperation = "source-in";
            const settle = 0.42 + 0.58 * Math.exp(-Math.max(0, u - SW) * 2.6), breath = 1 + 0.04 * Math.sin(t * 6 + j * 1.7), beam = p * w;
            const gr = cg.createLinearGradient(0, 0, w, 0), W = Math.max(1, w), at = (x) => clamp(x / W);
            gr.addColorStop(0, col(settle * 0.72 * breath)); gr.addColorStop(at(Math.max(0, beam - w * 0.45)), col(settle * 0.82 * breath));
            gr.addColorStop(at(Math.max(0, beam - w * 0.12)), col(0.72)); gr.addColorStop(at(beam), col(1));
            gr.addColorStop(Math.min(1, at(beam) + 0.001), "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,0)");
            cg.fillStyle = p >= 1 ? col(settle * 0.78 * breath) : gr; cg.fillRect(0, 0, w, hh);
            g.globalAlpha = alpha; g.drawImage(box.tmp, X(box.x0), Y(box.y0), w * k, hh * k);
            if (p < 1) { const bx = X(box.x0 + beam), y0 = Y(box.y0), H = hh * k;   // the beam itself: a thin white line with a bloom
              g.globalCompositeOperation = "lighter"; const bg = g.createLinearGradient(bx - H * 0.16, 0, bx + H * 0.16, 0); bg.addColorStop(0, "rgba(255,140,0,0)"); bg.addColorStop(0.5, "rgba(255,244,214,0.9)"); bg.addColorStop(1, "rgba(255,140,0,0)");
              g.globalAlpha = alpha; g.fillStyle = bg; g.fillRect(bx - H * 0.16, y0 - H * 0.04, H * 0.32, H * 1.08); g.globalCompositeOperation = "source-over"; }
          }
          g.lineCap = "round";   // sparks: 12 per digit, fired from the beam's path, thrown up-right, pulled down
          for (const { j, box, u } of cut) { if (u > 0.95) continue;
            const w = box.x1 - box.x0 + 1, hhS = (box.y1 - box.y0 + 1) * k;
            for (let i = 0; i < 12; i++) { const r1 = (i * 0.618 + j * 0.29) % 1, r2 = (i * 0.377 + j * 0.51) % 1, born = r1 * SW, v0 = u - born; if (v0 < 0 || v0 > 0.4 + r2 * 0.25) continue;
              const sx = X(box.x0 + w * ease(clamp(born / SW))), sy = Y(box.y0) + hhS * (0.2 + 0.6 * r2), vx = hhS * (1.6 + r1 * 3), vy = -hhS * (1.4 + r2 * 2.6), G = hhS * 14, drag = Math.exp(-v0 * 2.2);
              const at = (v) => [sx + vx * (1 - Math.exp(-v * 2.2)) / 2.2, sy + vy * v + 0.5 * G * v * v], [ax, ay] = at(Math.max(0, v0 - 0.04)), [bx2, by2] = at(v0), life = (v0 * 2.2) / 1.3;
              g.globalAlpha = Math.max(0, 1 - life) * alpha * (0.5 + 0.5 * drag); g.strokeStyle = col(1 - Math.min(1, life) * 0.5); g.lineWidth = Math.max(1, hhS * 0.03); g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx2, by2); g.stroke(); } }
          g.globalAlpha = 1;
        }
      } else if (digitFx === "glint") {
        // GLINT (2026-12-07): the cut is polished gold. As each digit is said a bright sheen runs across it on a slant, and 4-point diamond
        // stars pop on the digit with a spring overshoot and then twinkle on and off. The digit stays softly lit. Nothing moves.
        const lit = [];
        for (let j = 0; j < cues.length; j++) { const u = t - cues[j]; if (u >= 0) lit.push({ j, box: boxOf(j), u }); }
        if (lit.length) {
          const put = (gl, a) => { if (a < 0.02) return; g.globalAlpha = Math.min(1, a) * alpha; g.drawImage(gl.c, X(gl.x), Y(gl.y), gl.c.width * k, gl.c.height * k); };
          const glow = (u) => 0.5 + 0.5 * Math.exp(-u * 3.2);
          for (const { box, u } of lit) { const a = glow(u); put(box.glow.mid, a * (0.7 + 0.15 * Math.sin(t * 3.1 + box.x0))); put(box.glow.rim, a * 0.8); }
          g.globalAlpha = 1; g.globalCompositeOperation = "destination-out"; g.drawImage(fx.src, X(0), Y(0), fx.src.width * k, fx.src.height * k); g.globalCompositeOperation = "source-over";
          for (const { j, box, u } of lit) {
            const w = box.x1 - box.x0 + 1, hh = box.y1 - box.y0 + 1, cg = box.tmp.getContext("2d");
            cg.globalCompositeOperation = "source-over"; cg.clearRect(0, 0, w, hh); cg.drawImage(fx.src, box.x0, box.y0, w, hh, 0, 0, w, hh); cg.globalCompositeOperation = "source-in";
            cg.fillStyle = F.dark ? "#e0a000" : "#ffe08a"; cg.fillRect(0, 0, w, hh);
            const SWP = 0.55, p = u / SWP;   // a slanted white sheen sweeping across the digit
            if (p >= 0 && p <= 1.15) { const c = -hh + (w + hh * 2) * ease(clamp(p)), sg = cg.createLinearGradient(c - hh * 0.5, 0, c + hh * 0.5, hh * 0.6); sg.addColorStop(0, "rgba(255,255,255,0)"); sg.addColorStop(0.5, "rgba(255,255,255,0.95)"); sg.addColorStop(1, "rgba(255,255,255,0)"); cg.fillStyle = sg; cg.fillRect(0, 0, w, hh); }
            g.globalAlpha = alpha * (0.82 + 0.18 * Math.exp(-u * 2.5)); g.drawImage(box.tmp, X(box.x0), Y(box.y0), w * k, hh * k);
          }
          g.globalCompositeOperation = "lighter";   // the stars: two per digit, born 0.12 s and 0.3 s after it is said, twinkling after
          for (const { j, box, u } of lit) {
            const w = box.x1 - box.x0 + 1, hhS = (box.y1 - box.y0 + 1) * k;
            for (let i = 0; i < 2; i++) { const v = u - (0.12 + i * 0.18); if (v < 0) continue;
              const r1 = (j * 0.618 + i * 0.37 + 0.1) % 1, r2 = (j * 0.377 + i * 0.61 + 0.2) % 1, cx = X(box.x0 + w * (0.2 + 0.6 * r1)), cy = Y(box.y0) + hhS * (0.18 + 0.64 * r2);
              const pop = v < 0.35 ? 1 - Math.exp(-v * 18) * Math.cos(v * 34) : 1, tw = v < 0.35 ? 1 : 0.42 + 0.58 * Math.pow(Math.max(0, Math.sin(t * (2.2 + i * 0.7) + j * 1.9 + i * 2.4)), 3);
              const R = hhS * (0.34 + 0.12 * i) * pop * tw; if (R < 1) continue;
              g.globalAlpha = Math.min(1, tw * 1.2) * alpha; g.fillStyle = "#fff6d0";
              g.beginPath(); g.moveTo(cx, cy - R); g.quadraticCurveTo(cx, cy, cx + R * 0.62, cy); g.quadraticCurveTo(cx, cy, cx, cy + R); g.quadraticCurveTo(cx, cy, cx - R * 0.62, cy); g.quadraticCurveTo(cx, cy, cx, cy - R); g.fill();
              g.fillStyle = "#ffffff"; g.beginPath(); g.arc(cx, cy, Math.max(1, R * 0.09), 0, Math.PI * 2); g.fill(); } }
          g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
        }
      }
      // WEBSITE. The letters (moved or not) are drawn on their own layer `w`, which goes over the box; `under` draws between the box and the
      // letters, `over` above both; G moves the box and the letters together (stamp). Everything here fades with the overlay (alpha).
      const wv = fx.wave, wEnd = F.webEnd != null ? F.webEnd : webAt + 1.6;
      let hole = false;
      if (wv && (boxOn || (webAt != null && t >= webAt))) {
        const u = webAt != null ? t - webAt : -1, Dw = Math.max(0.6, wEnd - webAt), SX = (x) => dx + x * sc, SY = (y) => dy + y * sc, h = wv.y1 - wv.y0;
        const w = layer(0, cw, ch), rest = (c) => c.drawImage(im, wv.x0, wv.y0, wv.x1 - wv.x0, h, SX(wv.x0), SY(wv.y0), (wv.x1 - wv.x0) * sc, h * sc);
        // the box, in screen px: the address with room around it (less above, where the phone number is close)
        const lhS = wv.lh * sc, bx = SX(wv.tx0) - lhS * 0.42, by = SY(wv.ty0) - lhS * 0.2, bw = (wv.tx1 - wv.tx0) * sc + lhS * 0.84, bh = (wv.ty1 - wv.ty0) * sc + lhS * 0.4, br = bh * 0.2;
        const bcx = bx + bw / 2, bcy = by + bh / 2;
        let drew = false, G = null, under = null, over = null, flashBox = 0;
        if (u >= 0 && webFx === "bounce" && u <= Dw + 0.1) {
          // each letter: a quick crouch, a hop of 45% of the line height, a squash on landing that springs back; letters start one after another
          const n = wv.letters.length, HOP = 0.46, stag = Math.max(0.02, (Dw - HOP) / Math.max(1, n - 1));
          const hop = (v) => { if (v < 0 || v > HOP) return null;
            if (v < 0.05) { const s = v / 0.05; return { sx: 1 + 0.06 * s, sy: 1 - 0.1 * s, lift: 0 }; }
            if (v < 0.3) { const s = (v - 0.05) / 0.25; return { sx: 1 - 0.04 * Math.sin(Math.PI * s), sy: 1 + 0.08 * Math.sin(Math.PI * s), lift: 0.45 * 4 * s * (1 - s) }; }
            const e = v - 0.3, dmp = Math.exp(-e * 14) * Math.cos(e * 30); return { sx: 1 + 0.1 * dmp, sy: 1 - 0.14 * dmp, lift: 0 }; };
          const moving = []; wv.letters.forEach((L, i) => { const m = hop(u - i * stag); if (m) moving.push({ L, m }); });
          if (moving.length) {
            drew = true; rest(w);                                                                                   // the line at rest...
            for (const { L } of moving) w.clearRect(SX(L.x0), SY(wv.y0), (L.x1 - L.x0) * sc, h * sc);          // ...minus the letters that are hopping...
            for (const { L, m } of moving) { const lw = L.x1 - L.x0;                                              // ...which are drawn moved
              w.setTransform(sc * m.sx, 0, 0, sc * m.sy, SX(L.x0 + lw / 2), SY(wv.ty1 - m.lift * wv.lh));
              w.drawImage(im, L.x0, wv.y0, lw, h, -lw / 2, wv.y0 - wv.ty1, lw, h); w.setTransform(1, 0, 0, 1, 0, 0); }
          }
        } else if (u >= 0 && webFx === "marker") {
          // a highlighter stroke under the letters' body, drawn left to right in 0.55 s, slightly slanted with soft ends; the address on top
          const p = ease(clamp(u / 0.55)), x0 = wv.x0 + 4, x1 = x0 + p * (wv.x1 - 4 - x0), top = wv.xh0 - 0.3 * wv.lh, bot = wv.xh1 + 0.32 * wv.lh, m = (top + bot) / 2, mh = bot - top;   // taller than the letters' body so it shows past their white outline
          drew = true;
          w.fillStyle = "rgba(255,214,10,0.92)"; w.beginPath();
          w.moveTo(SX(x0 + 6), SY(m - mh / 2 + 3)); w.lineTo(SX(x1), SY(m - mh / 2 - 2)); w.quadraticCurveTo(SX(x1 + 10), SY(m), SX(x1 - 2), SY(m + mh / 2 - 1));
          w.lineTo(SX(x0), SY(m + mh / 2 + 3)); w.quadraticCurveTo(SX(x0 - 8), SY(m), SX(x0 + 6), SY(m - mh / 2 + 3)); w.fill();
          rest(w);
        } else if (u >= 0 && webFx === "shine" && u <= 1.0) {
          // a sheen crosses the letters once (only the letters light up), with a slight swell of the whole line at its middle
          const p = u / 1.0, pop = 1 + 0.06 * Math.sin(Math.PI * clamp(p * 1.4)), cx = (wv.x0 + wv.x1) / 2, cy = (wv.y0 + wv.y1) / 2;
          w.setTransform(sc * pop, 0, 0, sc * pop, SX(cx), SY(cy)); w.drawImage(im, wv.x0, wv.y0, wv.x1 - wv.x0, h, wv.x0 - cx, wv.y0 - cy, wv.x1 - wv.x0, h); w.setTransform(1, 0, 0, 1, 0, 0);
          const band = wv.lh * 1.6, c = SX(wv.x0 - band + p * (wv.x1 - wv.x0 + band * 2)), Hs = h * sc, gr = w.createLinearGradient(c - band * sc / 2, SY(wv.y0), c + band * sc / 2, SY(wv.y0) + Hs * 0.6);
          gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.42, "rgba(170,215,255,0.75)"); gr.addColorStop(0.5, "rgba(255,255,255,0.95)"); gr.addColorStop(0.58, "rgba(170,215,255,0.75)"); gr.addColorStop(1, "rgba(255,255,255,0)");
          w.globalCompositeOperation = "source-atop"; w.fillStyle = gr; w.fillRect(0, SY(wv.y0) - 20, cw, Hs + 40); w.globalCompositeOperation = "source-over";
          drew = true;
        } else if (u >= 0 && webFx === "water" && u <= Dw + 0.1) {
          // WATER: rises from the bottom of the box in 0.8 s with a sloshing surface, holds, drains in the last 0.6 s. Letters under it turn white.
          const fillT = 0.8, drainT = 0.6, lvl = u < fillT ? ease(clamp(u / fillT)) : u < Dw - drainT ? 1 : 1 - ease(clamp((u - (Dw - drainT)) / drainT));
          const top = by - bh * 0.12, surf = by + bh - lvl * (bh - top + by), A = bh * 0.11 * (0.45 + 0.55 * Math.sin(Math.PI * Math.min(1, lvl * 1.2)));
          const water = (c) => { c.beginPath(); c.moveTo(bx - 4, by + bh + 4);
            for (let i = 0; i <= 32; i++) { const x = bx - 4 + (bw + 8) * i / 32; c.lineTo(x, surf + A * Math.sin(x / bh * 1.6 - u * 8) + A * 0.5 * Math.sin(x / bh * 3.4 + u * 11)); }
            c.lineTo(bx + bw + 4, by + bh + 4); c.closePath(); };
          drew = true;
          rest(w);
          if (lvl > 0.01) {
            const wh = layer(1, cw, ch); rest(wh); wh.globalCompositeOperation = "source-in"; wh.fillStyle = "#fff"; wh.fillRect(0, 0, cw, ch); wh.globalCompositeOperation = "source-over";
            w.save(); water(w); w.clip(); w.drawImage(lay[1], 0, 0); w.restore();
            under = (g) => {
              g.save(); roundRect(g, bx, by, bw, bh, br); g.clip();
              water(g); const gr = g.createLinearGradient(0, surf, 0, by + bh); gr.addColorStop(0, "rgba(80,175,255,0.82)"); gr.addColorStop(1, "rgba(18,86,196,0.9)"); g.fillStyle = gr; g.fill();
              g.strokeStyle = "rgba(255,255,255,0.85)"; g.lineWidth = Math.max(1.5, bh * 0.025); g.beginPath();
              for (let i = 0; i <= 32; i++) { const x = bx - 4 + (bw + 8) * i / 32, y = surf + A * Math.sin(x / bh * 1.6 - u * 8) + A * 0.5 * Math.sin(x / bh * 3.4 + u * 11); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
              // air bubbles (2026-12-06, the user): 22 of them rise from the bottom on their own loops, wobbling, only under the surface; each a pale ring with a bright glint
              for (let i = 0; i < 22; i++) { const ph = (u * (0.7 + (i % 4) * 0.25) + i * 0.173) % 1, x = bx + bw * ((i * 0.381 + 0.07) % 1) + Math.sin(u * 6 + i * 2) * bh * 0.05, y = by + bh - ph * (by + bh - surf + bh * 0.1), rr = bh * (0.035 + (i % 5) * 0.014);
                if (y > surf + A + rr) { g.fillStyle = "rgba(255,255,255,0.22)"; g.strokeStyle = "rgba(255,255,255,0.9)"; g.lineWidth = Math.max(1.2, rr * 0.22); g.beginPath(); g.arc(x, y, rr, 0, Math.PI * 2); g.fill(); g.stroke();
                  g.fillStyle = "rgba(255,255,255,0.95)"; g.beginPath(); g.arc(x - rr * 0.35, y - rr * 0.35, rr * 0.25, 0, Math.PI * 2); g.fill(); } }
              g.restore(); };
          }
        } else if (u >= 0 && webFx === "stamp" && u <= 0.95) {
          // STAMP: lifts and tilts (0.16 s), slams down (0.1 s), springs to rest; at the hit an ink ring bursts out of the box and specks fly
          const HIT = 0.26; let s, rot = 0;
          if (u < 0.16) { const p = ease(u / 0.16); s = 1 + 0.16 * p; rot = -0.04 * p; }
          else if (u < HIT) { const p = (u - 0.16) / (HIT - 0.16); s = 1.16 - 0.22 * p * p; rot = -0.04 * (1 - p * p); }
          else { const e = u - HIT; s = 1 - 0.06 * Math.exp(-e * 10) * Math.cos(e * 28); }
          G = { s, rot };
          if (u >= HIT) {
            const e = u - HIT, q = clamp(e / 0.5); flashBox = 1 - clamp(e / 0.22);
            if (q < 1) over = (g) => {
              const grow = q * bh * 1.3, ink = wv.ink;
              g.strokeStyle = `rgba(${ink},${0.75 * (1 - q)})`; g.lineWidth = Math.max(1, bh * 0.07 * (1 - q)); roundRect(g, bx - grow, by - grow * 0.6, bw + grow * 2, bh + grow * 1.2, br + grow * 0.6); g.stroke();
              g.fillStyle = `rgba(${ink},${0.9 * (1 - q)})`;
              for (let i = 0; i < 14; i++) { const side = i % 2 ? 1 : -1, a = (i / 14) * Math.PI - Math.PI / 2, sx = bcx + side * bw * (0.2 + 0.3 * ((i * 0.53) % 1)), sy = by + bh,
                  vx = Math.cos(a) * side * bh * (0.8 + (i % 3) * 0.4), vy = -bh * (0.9 + (i % 4) * 0.25);
                g.beginPath(); g.arc(sx + vx * e * 1.6, sy + vy * e * 1.6 + bh * 3.2 * e * e, bh * (0.03 + (i % 3) * 0.012) * (1 - q * 0.6), 0, Math.PI * 2); g.fill(); }
            };
          }
        } else if (u >= 0 && webFx === "flap" && u <= Dw + 0.1) {
          // FLAP: each letter folds over its middle twice (edge-on twice, darkening as it turns away), staggered left to right; a hinge line shows
          const n = wv.letters.length, FL = 0.42, stag = Math.max(0.02, (Dw - FL) / Math.max(1, n - 1)), cyP = (wv.ty0 + wv.ty1) / 2;
          const moving = []; wv.letters.forEach((L, i) => { const v = u - i * stag; if (v >= 0 && v <= FL) moving.push({ L, c: Math.cos(2 * Math.PI * ease(v / FL)) }); });
          drew = true; rest(w);
          for (const { L } of moving) w.clearRect(SX(L.x0), SY(wv.y0), (L.x1 - L.x0) * sc, h * sc);
          for (const { L, c } of moving) { const lw = L.x1 - L.x0, sy = Math.max(0.02, Math.abs(c));
            w.setTransform(sc, 0, 0, sc * sy, SX(L.x0), SY(cyP)); w.drawImage(im, L.x0, wv.y0, lw, h, 0, wv.y0 - cyP, lw, h);
            w.globalCompositeOperation = "source-atop"; w.fillStyle = `rgba(0,0,0,${0.6 * (1 - sy)})`; w.fillRect(0, wv.y0 - cyP, lw, h); w.globalCompositeOperation = "source-over"; w.setTransform(1, 0, 0, 1, 0, 0); }
          const hinge = Math.sin(Math.PI * clamp(u / (Dw + 0.1)));
          if (hinge > 0.02) under = (g) => { g.fillStyle = `rgba(0,0,0,${0.28 * hinge})`; g.fillRect(bx + br * 0.5, SY(cyP) - 1, bw - br, Math.max(2, bh * 0.025)); };
        } else if (u >= 0 && webFx === "burst" && u <= 1.25) {
          // BURST (2026-12-07): the address gets one kick. Every letter flies out and up with a spin, then springs home on a damped spring
          // (each with its own mass, so they settle a beat apart), while a ring pushes out of the box.
          const cxN = (wv.tx0 + wv.tx1) / 2, half = Math.max(1, (wv.tx1 - wv.tx0) / 2), cyP = (wv.ty0 + wv.ty1) / 2;
          drew = true;
          wv.letters.forEach((L, i) => { const lw = L.x1 - L.x0, mid = (L.x0 + L.x1) / 2, r1 = (i * 0.618 + 0.3) % 1, r2 = (i * 0.377 + 0.71) % 1, v = u - r1 * 0.05, wk = 12 + r2 * 3;
            const env = v <= 0 ? 0 : Math.exp(-4.2 * v) * Math.sin(wk * v) * 1.55;
            const ox = ((mid - cxN) / half * 0.55 + (r1 - 0.5) * 0.4) * wv.lh * env, oy = -(0.45 + r2 * 0.55) * wv.lh * env, rot = (r2 - 0.5) * 1.1 * env, s = 1 + 0.22 * env, c = Math.cos(rot) * sc * s, sn = Math.sin(rot) * sc * s;
            w.setTransform(c, sn, -sn, c, SX(mid + ox), SY(cyP + oy)); w.drawImage(im, L.x0, wv.y0, lw, h, -lw / 2, wv.y0 - cyP, lw, h); });
          w.setTransform(1, 0, 0, 1, 0, 0);
          if (u < 0.45) { const q = u / 0.45; over = (g) => { g.strokeStyle = `rgba(${wv.ink},${0.8 * (1 - q)})`; g.lineWidth = Math.max(1, bh * 0.06 * (1 - q)); g.beginPath(); g.ellipse(bcx, bcy, bw / 2 * (0.9 + q * 0.5), bh / 2 * (0.9 + q * 1.8), 0, 0, Math.PI * 2); g.stroke(); }; }
        } else if (u >= 0 && webFx === "domino" && u <= Dw + 0.6) {
          // DOMINO (2026-12-07): left to right, each letter tips onto the next under gravity (accelerating), knocks it, then rocks back
          // upright on a damped spring; the last one has nothing to lean on, so it tips further and wobbles longest.
          const n = wv.letters.length, FALL = 0.13, stag = Math.max(0.02, (Dw - 0.6) / Math.max(1, n - 1));
          drew = true;
          wv.letters.forEach((L, i) => { const v = u - i * stag, lw = L.x1 - L.x0, top = i === n - 1 ? 0.7 : 0.4; let a = 0;
            if (v > 0) { if (v < FALL) a = top * (v / FALL) * (v / FALL); else { const e = v - FALL; a = top * Math.exp(-5.5 * e) * Math.cos(16 * e); } }
            const px = a >= 0 ? L.x1 : L.x0, c = Math.cos(a) * sc, sn = Math.sin(a) * sc;   // pivots on its bottom-right corner, bottom-left when it rocks back past upright
            w.setTransform(c, sn, -sn, c, SX(px), SY(wv.ty1)); w.drawImage(im, L.x0, wv.y0, lw, h, L.x0 - px, wv.y0 - wv.ty1, lw, h); });
          w.setTransform(1, 0, 0, 1, 0, 0);
        } else if (u >= 0 && webFx === "browser") {
          // BROWSER (2026-12-07): the box becomes a browser's address bar with a green padlock; the address is typed into it letter by letter
          // behind a blinking caret, then a mouse pointer glides in and clicks it (a ripple). The bar stays.
          const n = wv.letters.length, TYPE = Math.max(0.5, Math.min(1.1, Dw * 0.6)), typed = clamp(u / TYPE), cnt = Math.min(n, Math.floor(typed * n + 1e-6));
          const revealX = typed >= 1 ? wv.x1 : cnt ? wv.letters[cnt - 1].x1 : wv.x0, barL = bx - lhS * 1.05, barW = bw + lhS * 1.05, appear = ease(clamp(u / 0.18));
          drew = true;
          w.save(); w.beginPath(); w.rect(0, 0, SX(revealX), ch); w.clip(); rest(w); w.restore();
          under = (g) => { g.save(); const s = 0.9 + 0.1 * appear, mx = barL + barW / 2, my = by + bh / 2; g.globalAlpha *= appear; g.translate(mx, my); g.scale(s, s); g.translate(-mx, -my);
            g.shadowColor = "rgba(0,0,0,0.3)"; g.shadowBlur = bh * 0.35; g.shadowOffsetY = bh * 0.08;
            g.fillStyle = wv.light ? "#20283a" : "#ffffff"; roundRect(g, barL, by, barW, bh, bh / 2); g.fill(); g.shadowColor = "transparent"; g.shadowBlur = 0; g.shadowOffsetY = 0;
            g.strokeStyle = wv.light ? "rgba(255,255,255,0.25)" : "rgba(30,60,120,0.25)"; g.lineWidth = Math.max(1, bh * 0.03); g.stroke();
            const pc = barL + lhS * 0.55, pcy = by + bh / 2, ps = bh * 0.17;   // padlock: shackle + body
            g.strokeStyle = g.fillStyle = "#1fa855"; g.lineWidth = ps * 0.5; g.beginPath(); g.arc(pc, pcy - ps * 0.15, ps * 0.72, Math.PI, 0); g.stroke();
            roundRect(g, pc - ps, pcy - ps * 0.15, ps * 2, ps * 1.55, ps * 0.3); g.fill();
            if (u < TYPE + 0.9 && (u < TYPE || Math.floor(u * 3) % 2 === 0)) { g.fillStyle = wv.light ? "#ffffff" : "#1a73e8"; g.fillRect(SX(revealX) + 2, by + bh * 0.2, Math.max(2, bh * 0.05), bh * 0.6); }
            g.restore(); };
          const ARR = TYPE + 0.1, CL = ARR + 0.45;
          if (u >= ARR && u < CL + 1.2) over = (g) => {
            const p = ease(clamp((u - ARR) / 0.45)), tx = bx + bw * 0.78, ty = by + bh * 0.62, sx0 = tx + bh * 2.2, sy0 = ty + bh * 2.6, x = sx0 + (tx - sx0) * p, y = sy0 + (ty - sy0) * p;
            const fade = 1 - clamp((u - CL - 0.7) / 0.5), S = bh * 0.9 * (u >= CL && u < CL + 0.12 ? 0.85 : 1);
            if (u >= CL) { const q = clamp((u - CL) / 0.45); if (q < 1) { g.strokeStyle = `rgba(26,115,232,${0.85 * (1 - q)})`; g.lineWidth = Math.max(1.5, bh * 0.06 * (1 - q)); g.beginPath(); g.arc(tx, ty, bh * (0.15 + q * 0.9), 0, Math.PI * 2); g.stroke(); } }
            g.save(); g.globalAlpha *= fade; g.translate(x, y); g.scale(S / 20, S / 20); g.beginPath();
            [[0, 0], [0, 17], [4, 13], [7, 20], [10, 19], [7, 12.5], [12.5, 12.5]].forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.closePath();
            g.shadowColor = "rgba(0,0,0,0.35)"; g.shadowBlur = 4; g.shadowOffsetY = 1.5; g.fillStyle = "#fff"; g.fill(); g.shadowColor = "transparent"; g.strokeStyle = "#111"; g.lineWidth = 1.4; g.lineJoin = "round"; g.stroke(); g.restore(); };
        }
        if (!drew && boxOn) rest(w);
        if (drew || boxOn || G) {
          hole = true; g.globalAlpha = alpha; g.save();
          if (G) { g.translate(bcx, bcy); g.rotate(G.rot); g.scale(G.s, G.s); g.translate(-bcx, -bcy); }
          if (boxOn) {
            const lift = G ? (G.s - 1) * 4 : 0;   // the stamp's shadow grows as it lifts
            g.shadowColor = "rgba(0,0,0,0.28)"; g.shadowBlur = bh * (0.22 + lift); g.shadowOffsetY = bh * (0.05 + lift * 0.4);
            g.fillStyle = wv.light ? "rgba(14,20,34,0.55)" : "rgba(255,255,255,0.72)"; roundRect(g, bx, by, bw, bh, br); g.fill();
            g.shadowColor = "transparent"; g.shadowBlur = 0; g.shadowOffsetY = 0;
            g.strokeStyle = wv.light ? "rgba(255,255,255,0.18)" : "rgba(255,255,255,0.85)"; g.lineWidth = Math.max(1, bh * 0.018); g.stroke();
            if (flashBox > 0) { g.fillStyle = `rgba(255,255,255,${0.5 * flashBox})`; g.fill(); }
          }
          if (under) under(g);
          g.drawImage(lay[0], 0, 0);
          g.restore();
          if (over) over(g);
          g.globalAlpha = 1;
        }
      }
      if (hole) { const P = (v, dd) => (v / dd * 100).toFixed(3) + "%", L = P(dx + wv.x0 * sc, cw), R = P(dx + wv.x1 * sc, cw), T = P(dy + wv.y0 * sc, ch), B = P(dy + wv.y1 * sc, ch);
        setClip(`polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${L} ${T}, ${R} ${T}, ${R} ${B}, ${L} ${B}, ${L} ${T})`); }
      else setClip("");
    };
    // hide the website in the picture while it is drawn here (a hole cut with clip-path); "" shows the whole picture again
    let clipNow = "";
    function setClip(v) { if (v === clipNow) return; clipNow = v; im.style.clipPath = v; im.style.webkitClipPath = v; }
  }
  return { attach };
})();
