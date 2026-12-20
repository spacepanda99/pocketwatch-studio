// BUSINESS NAME EFFECTS (2026-12-07, the user: "graphics for the business name... make them all look really good and creative").
// The company-name overlay (overlay with "fonts": a full-frame picture of the clay plaque) is drawn here on a canvas instead of fading in.
// Pure function of the clock, so scrubbing works. Picked by look.nameFx (Pocket Watch admin > Ads > Details) or ?namefx= in the link:
//   "drop":  the plaque falls in from above the frame under gravity, lands with a clay squash-and-stretch, a little hop, dust puffs.
//   "hinge": the plaque swings down from its top edge like a shop sign on a hinge (fake 3D in strips), overshoots and rocks to rest.
//   "pop":   the plaque springs up from nothing with a twist, then a gloss sweeps across it and three star glints twinkle.
// No nameFx (or "fade") keeps the old plain fade. The plaque always ends exactly where the picture has it.
window.NameFx = (() => {
  const mk = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const clamp = (v) => Math.max(0, Math.min(1, v)), ease = (s) => s < 0.5 ? 2 * s * s : 1 - 2 * (1 - s) * (1 - s);
  // damped spring from 0 to 1 (w = stiffness as angular frequency, z = damping ratio < 1)
  const spring = (u, w, z) => { if (u <= 0) return 0; const wd = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * u) * (Math.cos(wd * u) + (z * w / wd) * Math.sin(wd * u)); };
  function attach(im, ov, stage, start) {
    const kind = ov.nameFx;
    const cv = document.createElement("canvas"); cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;z-index:11;pointer-events:none;display:none;background:transparent"; stage.appendChild(cv);
    const fx = { cv, ready: false }; im.fx = fx;
    const init = () => {
      try {
        const nw = im.naturalWidth, nh = im.naturalHeight, Wm = 648, Hm = Math.round(Wm * nh / nw), s0 = nw / Wm;
        const c = mk(Wm, Hm), cg = c.getContext("2d", { willReadFrequently: true }); cg.drawImage(im, 0, 0, Wm, Hm); const d = cg.getImageData(0, 0, Wm, Hm).data;
        const box = (th) => { let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; for (let y = 0; y < Hm; y++) for (let x = 0; x < Wm; x++) if (d[(y * Wm + x) * 4 + 3] > th) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return x1 < 0 ? null : { x0: x0 * s0, y0: y0 * s0, x1: (x1 + 1) * s0, y1: (y1 + 1) * s0 }; };
        const all = box(6), solid = box(150); if (!all || !solid) return;
        const P = 8, crop = { x0: Math.max(0, all.x0 - P), y0: Math.max(0, all.y0 - P), x1: Math.min(nw, all.x1 + P), y1: Math.min(nh, all.y1 + P) };
        const art = mk(crop.x1 - crop.x0, crop.y1 - crop.y0); art.getContext("2d").drawImage(im, crop.x0, crop.y0, art.width, art.height, 0, 0, art.width, art.height);
        Object.assign(fx, { ready: true, nw, nh, crop, solid, art });
        im.style.visibility = "hidden";   // the canvas draws the plaque from here on
      } catch (e) { fx.ready = false; }
    };
    if (im.complete && im.naturalWidth) init(); else im.addEventListener("load", init);
    let lay = null;
    fx.draw = (t, op) => {
      const r = cv.parentElement.getBoundingClientRect(), cw = Math.round(r.width), ch = Math.round(r.height);
      if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
      const g = cv.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, cw, ch);
      const u = t - start, fadeIn = ov.fadeInDur || 0.25, alpha = u < fadeIn ? (u < 0 ? 0 : 1) : op;   // after its fade-in time, follow the overlay's fade-out
      if (!fx.ready || alpha < 0.02) { cv.style.display = "none"; return; }
      cv.style.display = "block";
      const sc = Math.min(cw / fx.nw, ch / fx.nh), dx = (cw - fx.nw * sc) / 2, dy = (ch - fx.nh * sc) / 2, SX = (x) => dx + x * sc, SY = (y) => dy + y * sc;
      const { crop, solid, art } = fx, W = (crop.x1 - crop.x0) * sc, H = (crop.y1 - crop.y0) * sc, L = SX(crop.x0), T = SY(crop.y0);
      const pw = (solid.x1 - solid.x0) * sc, ph = (solid.y1 - solid.y0) * sc, pcx = SX((solid.x0 + solid.x1) / 2), pbot = SY(solid.y1), ptop = SY(solid.y0), pcy = (ptop + pbot) / 2;
      // draw the plaque with a transform about (ax, ay): scale sx/sy, rotation rot, offset oy
      const plaque = (c, ax, ay, sx, sy, rot, ox, oy) => { c.save(); c.translate(ax + (ox || 0), ay + (oy || 0)); if (rot) c.rotate(rot); c.scale(sx, sy); c.drawImage(art, L - ax, T - ay, W, H); c.restore(); };
      g.globalAlpha = alpha;
      if (kind === "drop") {
        const TF = 0.42, fall = -(pbot + ph * 0.3);   // starts fully above the frame
        if (u < TF) { const p = u / TF; plaque(g, pcx, pbot, 0.95, 1.08, 0, 0, fall * (1 - p * p)); }
        else {
          const e = u - TF, sq = Math.exp(-7 * e) * Math.cos(20 * e), hop = e < 0.4 ? -ph * 0.16 * Math.max(0, Math.sin(e * 8)) * Math.exp(-e * 5) : 0;
          plaque(g, pcx, pbot, 1 + 0.2 * sq, 1 - 0.26 * sq, 0, 0, hop);
          if (e < 0.7) { const q = e / 0.7;   // dust: soft clay puffs rolling out from both bottom corners
            for (let i = 0; i < 12; i++) { const side = i % 2 ? 1 : -1, r1 = (i * 0.618) % 1, x = pcx + side * (pw * (0.3 + 0.2 * r1) + ph * (0.6 + r1) * ease(q)), y = pbot - ph * (0.05 + 0.25 * r1) * ease(q), rr = ph * (0.12 + 0.12 * r1) * (0.5 + q);
              g.globalAlpha = alpha * 0.55 * (1 - q); g.fillStyle = "rgb(214,204,188)"; g.beginPath(); g.arc(x, y, rr, 0, Math.PI * 2); g.fill(); } }
        }
      } else if (kind === "hinge") {
        // angle from 90 degrees (folded flat back) to 0 on a loose spring; drawn in horizontal strips, the far edge narrower (perspective)
        const th = (Math.PI / 2) * (1 - spring(u, 11, 0.28)), cs = Math.cos(th), sn = Math.sin(th), N = 28, top = SY(solid.y0), sh = (SY(crop.y1) - top) / N, sTop = top - T;
        g.drawImage(art, 0, 0, art.width, sTop / sc, L, T, W, sTop);   // anything above the hinge (the shadow's top) stays put
        for (let i = 0; i < N; i++) { const f = i / N, f2 = (i + 1) / N, nar = (v) => 1 - 0.22 * Math.abs(sn) * v, y0 = top + (SY(crop.y1) - top) * f * cs, y1 = top + (SY(crop.y1) - top) * f2 * cs, wv = W * nar(f);
          g.drawImage(art, 0, (sTop + sh * i) / sc, art.width, sh / sc + 0.5, pcx - wv / 2 + (L + W / 2 - pcx) * nar(f), y0, wv, Math.max(0.5, y1 - y0 + 0.6)); }
        if (sn > 0.02) { g.globalAlpha = alpha * 0.45 * sn; g.globalCompositeOperation = "source-atop"; g.fillStyle = th > 0 ? "#000" : "#fff"; g.fillRect(L - W, top, W * 3, H); g.globalCompositeOperation = "source-over"; }
      } else if (kind === "pop") {
        const s = spring(u, 16, 0.36), rot = (1 - s) * -0.22;
        if (!lay || lay.width !== cw || lay.height !== ch) lay = mk(cw, ch);
        const o = lay.getContext("2d"); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = "source-over"; o.clearRect(0, 0, cw, ch);
        plaque(o, pcx, pcy, Math.max(0.001, s), Math.max(0.001, s), rot);
        const sw = (u - 0.5) / 0.8;   // the gloss: a slanted white band across the plaque only
        if (sw > 0 && sw < 1) { const x = pcx - pw * 0.7 + sw * pw * 1.4, gr = o.createLinearGradient(x - ph, ptop, x + ph, pbot);
          gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.45, "rgba(255,255,255,0.55)"); gr.addColorStop(0.5, "rgba(255,255,255,0.9)"); gr.addColorStop(0.55, "rgba(255,255,255,0.55)"); gr.addColorStop(1, "rgba(255,255,255,0)");
          o.globalCompositeOperation = "source-atop"; o.fillStyle = gr; o.fillRect(0, 0, cw, ch); o.globalCompositeOperation = "source-over"; }
        g.drawImage(lay, 0, 0);
        const stars = [[-0.47, -0.42, 0.7], [0.49, -0.38, 0.95], [0.15, 0.52, 1.2]];   // four-point glints on the plaque's corners and edge
        for (const [fx2, fy, at] of stars) { const v = (u - at) / 0.55; if (v <= 0 || v >= 1) continue; const a = Math.sin(Math.PI * v), R = ph * 0.32 * a, x = pcx + fx2 * pw, y = pcy + fy * ph;
          g.save(); g.translate(x, y); g.rotate(v * 1.2); g.globalAlpha = alpha * a; g.fillStyle = "#fff"; g.shadowColor = "rgba(255,230,140,0.9)"; g.shadowBlur = R * 0.8; g.beginPath();
          for (let i = 0; i < 8; i++) { const rr = i % 2 ? R * 0.16 : R, an = i * Math.PI / 4; g.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } g.closePath(); g.fill(); g.restore(); }
      } else g.drawImage(art, L, T, W, H);
      g.globalAlpha = 1;
    };
  }
  return { attach };
})();
