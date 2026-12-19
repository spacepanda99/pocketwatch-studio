// Copied from ProfilePilot admin/phone-tap/phone-tap.js (2026-11-28) for the Music page's ad video (2026-12-19).
// The phone-tap shot as a drawable layer stack. Used by the phone-tap player and the timeline player.
//   const shot = await PhoneTap("/admin/phone-tap/");  shot.duration;  shot.draw(ctx, canvasWidth, canvasHeight, t);
window.PhoneTap = async function (base, ver) {   // ver = the ad's build version: a rebuilt ad must not get the cached old settings and phone screen (2026-11-28)
  const cfg = await (await fetch(base + "config.json" + (ver ? "?v=" + ver : ""), { cache: "no-cache" })).json();
  const load = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = base + src + "?v=" + (ver || cfg.version); });
  // Floor + cut-out phone that flies in (2026-11-28). An ad published before that has no "pose" in its config and still draws its old still plate.
  const P = cfg.pose, E = cfg.enter;
  const [back, screen, finger, phone] = await Promise.all([load(P ? "floor.jpg" : "plate.jpg"), load("screen-layer.png"), load("finger.png"), P ? load("phone.png") : null]);
  const poseAt = (t) => {                                  // where the phone is at time t; null = not in the picture yet
    const p = Math.min(1, (t - E.start) / E.dur);
    if (p <= 0) return null;
    const q = p - 1, s = E.overshoot, e = 1 + (s + 1) * q * q * q + s * q * q;   // fast in, a touch past, settle
    const mix = (a, b) => a + (b - a) * e;
    return { x: mix(E.x, P.x), y: mix(E.y, P.y), angle: mix(E.angle, P.angle) };
  };
  const moved = ([x, y]) => {                              // a point of the unmoved phone, in its final place
    if (!P) return [x, y];
    const dx = (x - P.pivot[0]) * P.scale, dy = (y - P.pivot[1]) * P.scale, c = Math.cos(P.angle), s = Math.sin(P.angle);
    return [P.pivot[0] + P.x + dx * c - dy * s, P.pivot[1] + P.y + dx * s + dy * c];
  };
  const target = moved(cfg.target);
  const K = cfg.keys, A = cfg.finger.angleRad;
  const dist = (t) => {                                   // eased (smoothstep) distance from the press point
    for (let i = 0; i < K.length - 1; i++) {
      const [t0, d0] = K[i], [t1, d1] = K[i + 1];
      if (t < t1) { const p = Math.max(0, (t - t0) / (t1 - t0)); return d0 + (d1 - d0) * p * p * (3 - 2 * p); }
    }
    return K[K.length - 1][1];
  };
  return {
    duration: cfg.duration, fps: cfg.fps,
    draw(g, w, h, t) {
      const k = w / cfg.frame[0], tq = Math.floor(t * cfg.fps + 1e-6) / cfg.fps;   // stop-motion: hold each frame
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(back, 0, 0, w, h);
      const at = P ? poseAt(tq) : null;
      if (!P) g.drawImage(screen, 0, 0, w, h);
      else if (at) {
        const [W, H] = cfg.frame, [pl, pb] = cfg.phone.pad;
        g.setTransform(k, 0, 0, k, 0, 0);
        g.translate(P.pivot[0] + at.x, P.pivot[1] + at.y); g.rotate(at.angle); g.scale(P.scale, P.scale); g.translate(-P.pivot[0], -P.pivot[1]);
        g.drawImage(phone, -pl, 0, W + pl, H + pb);
        g.drawImage(screen, 0, 0, W, H);                   // the site rides on the phone
      }
      const d = dist(tq), s = cfg.finger.scale * k / cfg.finger.fileScale;
      g.setTransform(1, 0, 0, 1, (target[0] - Math.sin(A) * d) * k, (target[1] + Math.cos(A) * d) * k);
      g.rotate(A); g.scale(s, s); g.drawImage(finger, -cfg.finger.fileTip[0], -cfg.finger.fileTip[1]);
      g.setTransform(1, 0, 0, 1, 0, 0);
    }
  };
};
