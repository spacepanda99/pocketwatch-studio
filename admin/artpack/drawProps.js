import { SCALE_REF, WORLD_SCALE, gridToScreen } from './isoMath.js';
import { PALETTE, getWeatherColors, hexToRgb, mixRgb } from './palette.js';

// Precomputed zero-allocation colors for tight per-pixel & animated loops
const SCREEN_CODE_BG = mixRgb(PALETTE.screenDark, PALETTE.screenGlowA, 0.1);
const SCREEN_CODE_SHIM = mixRgb(PALETTE.screenDark, PALETTE.screenGlowA, 0.18);
const SCREEN_ART_BG = mixRgb(PALETTE.screenGlowA, PALETTE.screenDark, 0.24);
const SCREEN_ART_SHIM = mixRgb(PALETTE.screenGlowA, PALETTE.screenDark, 0.34);
const BLOTTER_STITCH = mixRgb(PALETTE.blotterFelt.topHi, PALETTE.paperWhite, 0.16);
const COFFEE_CREMA = hexToRgb('#7a4b2a');
const VINYL_GROOVE = hexToRgb('#2e313b');
const GLOW_HALO_STEP = mixRgb(PALETTE.screenViolet, PALETTE.screenDark, 0.35);

const ANIMATED_DESK_ITEMS = new Set(['tabletGlobe', 'scannerReels', 'newtonsCradle', 'lavaLamp']);

function drawSmoothHalo(pb, cx, cy, rx, ry, col, strength) {
  if (strength <= 0.005) return;
  const irx = Math.round(rx * WORLD_SCALE);
  const iry = Math.round(ry * WORLD_SCALE);
  if (irx < 1 || iry < 1) return;
  const icx = Math.round(cx);
  const icy = Math.round(cy);
  const x0 = Math.max(0, icx - irx);
  const x1 = Math.min(pb.width - 1, icx + irx);
  const y0 = Math.max(0, icy - iry);
  const y1 = Math.min(pb.height - 1, icy + iry);
  if (x0 > x1 || y0 > y1) return;

  const invRxSq = 1 / (irx * irx);
  const invRySq = 1 / (iry * iry);
  const data = pb.data;
  const w = pb.width;
  const cr = col.r * strength;
  const cg = col.g * strength;
  const cb = col.b * strength;

  for (let py = y0; py <= y1; py++) {
    const dy = py - icy;
    const ny2 = dy * dy * invRySq;
    if (ny2 >= 1) continue;
    const maxDx = Math.floor(irx * Math.sqrt(1 - ny2));
    const sx0 = Math.max(x0, icx - maxDx);
    const sx1 = Math.min(x1, icx + maxDx);
    let idx = (py * w + sx0) * 4;
    for (let px = sx0; px <= sx1; px++) {
      const dx = px - icx;
      const d2 = dx * dx * invRxSq + ny2;
      if (d2 < 1) {
        const falloff = (1 - d2) * (1 - d2 * 0.35);
        const r = data[idx] + ((cr * falloff) | 0);
        const g = data[idx + 1] + ((cg * falloff) | 0);
        const b = data[idx + 2] + ((cb * falloff) | 0);
        data[idx] = r > 255 ? 255 : r;
        data[idx + 1] = g > 255 ? 255 : g;
        data[idx + 2] = b > 255 ? 255 : b;
      }
      idx += 4;
    }
  }
}

/**
 * 3x UHD isometric swivel chair with 5-star caster base, armrests, and stitched backrest.
 */
export function drawOfficeChair(pb, col, row, facing, seatRamp, overrideDepth = null) {
  const s = SCALE_REF;
  const base = gridToScreen(col, row, 0);
  pb.fillDitheredShadowEllipse(base.x, base.y + 2 * s, 14 * s, 8 * s, 0.28);

  const depth = overrideDepth ?? col + row - 0.15;
  pb.setDepthMode(true, depth, depth);

  // 5-star brushed metal base & casters
  pb.drawCapsuleLine(base.x - 9 * s, base.y + 2 * s, base.x + 9 * s, base.y - 2 * s, s, PALETTE.charcoalMetal.outline);
  pb.drawCapsuleLine(base.x - 9 * s, base.y - 2 * s, base.x + 9 * s, base.y + 2 * s, s, PALETTE.charcoalMetal.outline);
  pb.drawLine(base.x - 8 * s, base.y + 1 * s, base.x + 8 * s, base.y - 2 * s, PALETTE.charcoalMetal.top);
  pb.drawLine(base.x - 8 * s, base.y - 2 * s, base.x + 8 * s, base.y + 1 * s, PALETTE.charcoalMetal.topHi);
  pb.fillRoundedRect(base.x - 10 * s, base.y + 1.5 * s, 4 * s, 3 * s, s, PALETTE.outline);
  pb.fillRoundedRect(base.x + 6.5 * s, base.y - 3 * s, 4 * s, 3 * s, s, PALETTE.outline);
  pb.fillRoundedRect(base.x - 2 * s, base.y - 12 * s, 4 * s, 12 * s, s, PALETTE.charcoalMetal.left);
  pb.fillRect(base.x - 1 * s, base.y - 12 * s, 2 * s, 11 * s, PALETTE.charcoalMetal.topHi);

  pb.drawIsoBox(col - 0.25, row - 0.25, 0.5, 0.5, 6, 3, seatRamp, { depth });
  if (facing === 'frontLeft') {
    pb.drawIsoBox(col - 0.22, row - 0.27, 0.44, 0.11, 9, 11, seatRamp, { depth });
    pb.drawIsoBox(col - 0.27, row - 0.16, 0.08, 0.28, 9, 3, PALETTE.charcoalMetal, { depth });
    pb.drawIsoBox(col + 0.19, row - 0.16, 0.08, 0.28, 9, 3, PALETTE.charcoalMetal, { depth });
  } else {
    pb.drawIsoBox(col - 0.27, row - 0.22, 0.11, 0.44, 9, 11, seatRamp, { depth });
    pb.drawIsoBox(col - 0.16, row - 0.27, 0.28, 0.08, 9, 3, PALETTE.charcoalMetal, { depth });
    pb.drawIsoBox(col - 0.16, row + 0.19, 0.28, 0.08, 9, 3, PALETTE.charcoalMetal, { depth });
  }

  pb.setDepthMode(false);
}

/**
 * Draws a rich, high-detail 3x UHD isometric workstation with optional `part = 'all' | 'static' | 'dynamic'`
 * so static wood/metal structure, blotter, keyboard, coaster, mug body, and desk lamp can be cached per weather.
 */
export function drawWorkerDesk(pb, w, workerState, timeSec, weather, part = 'all') {
  const s = SCALE_REF;
  const isFrontLeft = w.orientation === 'frontLeft';
  const i0 = w.deskI;
  const j0 = w.deskJ;
  const dw = w.deskW;
  const dd = w.deskD;
  const zTop = 12;
  const active = workerState === 'working';
  const asleep = workerState === 'asleep';
  const doStatic = part !== 'dynamic';
  const doDynamic = part !== 'static';

  if (doStatic) {
    const mid = gridToScreen(i0 + dw * 0.5, j0 + dd * 0.5, 0);
    pb.fillDitheredShadowEllipse(mid.x, mid.y + 6 * s, 48 * s, 22 * s, 0.28);
  }

  pb.setDepthMode(true, i0 + dw * 0.5 + (j0 + dd * 0.5), null);

  if (isFrontLeft) {
    if (doStatic) {
      pb.drawIsoBox(i0 + 0.06, j0 + 0.06, 0.14, 0.14, 0, zTop - 2, PALETTE.charcoalMetal);
      pb.drawIsoBox(i0 + 0.06, j0 + dd - 0.18, 0.14, 0.14, 0, zTop - 2, PALETTE.charcoalMetal);
      pb.drawIsoBox(i0 + dw - 0.5, j0 + 0.06, 0.44, dd - 0.12, 0, zTop - 2, w.deskRamp);

      const cabA = gridToScreen(i0 + 0.42, j0 + 0.5, zTop - 2);
      const cabB = gridToScreen(i0 + 0.48, j0 + 0.5, 4);
      pb.currentDepth = i0 + 0.45 + (j0 + 0.5);
      pb.drawCapsuleLine(cabA.x, cabA.y, cabB.x, cabB.y, s, PALETTE.outline);
      pb.drawLine(cabA.x + s, cabA.y, cabB.x + s, cabB.y, PALETTE.charcoalMetal.left);

      pb.drawIsoBox(i0, j0, dw, dd, zTop - 2, 3, w.deskRamp);

      // Drawer front bevels & brass pulls
      pb.currentDepth = i0 + dw - 0.28 + (j0 + dd);
      const dp1 = gridToScreen(i0 + dw - 0.28, j0 + dd - 0.05, 7);
      const dp2 = gridToScreen(i0 + dw - 0.28, j0 + dd - 0.05, 3);
      pb.fillRoundedRect(dp1.x - 3 * s, dp1.y - 1.5 * s, 6 * s, 2.5 * s, 1, PALETTE.brass.outline);
      pb.fillRect(dp1.x - 2 * s, dp1.y - 0.5 * s, 4 * s, s, PALETTE.brass.topHi);
      pb.fillRoundedRect(dp2.x - 3 * s, dp2.y - 1.5 * s, 6 * s, 2.5 * s, 1, PALETTE.brass.outline);
      pb.fillRect(dp2.x - 2 * s, dp2.y - 0.5 * s, 4 * s, s, PALETTE.brass.topHi);

      // Felt desk blotter pad with fine stitch border
      pb.drawIsoBox(i0 + 0.58, j0 + 0.14, 0.72, 0.34, zTop + 1, 0, PALETTE.blotterFelt, {
        outline: false,
        topHighlight: false,
      });
      const blP = gridToScreen(i0 + 0.94, j0 + 0.47, zTop + 1);
      pb.currentDepth = i0 + 0.94 + (j0 + 0.47);
      pb.drawLine(blP.x - 10 * s, blP.y - 5 * s, blP.x + 10 * s, blP.y + 5 * s, BLOTTER_STITCH);
    }

    drawIsoMonitor(
      pb,
      i0 + 0.25,
      j0 + 0.48,
      zTop + 1,
      0.56,
      11,
      'faceCol',
      w.screenType,
      timeSec,
      weather,
      active,
      asleep,
      part
    );

    if (doStatic) {
      // Sculpted mechanical keyboard with keycap rows
      pb.drawIsoBox(i0 + 0.66, j0 + 0.2, 0.44, 0.18, zTop + 1, 1, PALETTE.creamMetal);
      pb.currentDepth = i0 + 0.88 + (j0 + 0.38);
      const kb = gridToScreen(i0 + 0.88, j0 + 0.29, zTop + 2);
      for (let k = -6; k <= 6; k += 3) {
        const kx = Math.round(kb.x + k * s);
        const ky = Math.round(kb.y + k * 0.5 * s);
        pb.fillRect(kx, ky - Math.round(1.5 * s), Math.round(1.5 * s), Math.round(1.5 * s), PALETTE.charcoalMetal.left);
        pb.fillRect(kx, ky + Math.round(0.8 * s), Math.round(1.5 * s), Math.round(1.5 * s), PALETTE.paperWhite);
      }

      // Mouse + wire
      pb.currentDepth = i0 + 1.18 + (j0 + 0.28);
      const mp = gridToScreen(i0 + 1.18, j0 + 0.28, zTop + 1);
      pb.fillRoundedRect(mp.x - 3 * s, mp.y - 2 * s, 6 * s, 4 * s, s, PALETTE.outline);
      pb.fillRoundedRect(mp.x - 2 * s, mp.y - 1 * s, 4 * s, 2 * s, 1, PALETTE.charcoalMetal.topHi);
      pb.fillRect(mp.x - s, mp.y - s, Math.round(1.5 * s), Math.round(s), PALETTE.screenGlowA);
      pb.drawLine(mp.x, mp.y - 3 * s, mp.x - 6 * s, mp.y - 7 * s, PALETTE.outline);

      // Handwritten note sheet with pen & sticky tab
      pb.currentDepth = i0 + 1.32 + (j0 + 0.56);
      const paper = gridToScreen(i0 + 1.32, j0 + 0.56, zTop + 1);
      pb.fillRoundedRect(paper.x - 6 * s, paper.y - 3 * s, 11 * s, 7 * s, 1, PALETTE.paperShade);
      pb.fillRect(paper.x - 5 * s, paper.y - 2 * s, 9 * s, 5 * s, PALETTE.paperWhite);
      pb.drawLine(paper.x - 3 * s, paper.y - s, paper.x + 2 * s, paper.y - s, PALETTE.charcoalMetal.left);
      pb.drawLine(paper.x - 3 * s, paper.y + s, paper.x + s, paper.y + s, PALETTE.charcoalMetal.left);
      pb.fillRect(paper.x - 3 * s, paper.y - 2 * s, 3 * s, 2 * s, PALETTE.stickyPink);

      drawPencilCup(pb, i0 + 1.58, j0 + 0.4, zTop + 1);

      // Cork coaster
      pb.currentDepth = i0 + 1.54 + (j0 + 0.62);
      const cst = gridToScreen(i0 + 1.54, j0 + 0.62, zTop + 1);
      pb.fillEllipse(cst.x, cst.y, 6 * s, 3 * s, PALETTE.deskWalnut.outline);
      pb.fillEllipse(cst.x, cst.y, 5 * s, 2.2 * s, PALETTE.deskOak.left);

      drawDeskLamp(pb, i0 + 1.66, j0 + 0.24, zTop + 1, weather);
    }

    drawSteamingMug(pb, i0 + 1.54, j0 + 0.62, zTop + 1, w.mugColor, timeSec, i0 * 0.17, part);
    if (doStatic && !ANIMATED_DESK_ITEMS.has(w.deskItem)) {
      drawSignatureDeskItem(pb, w.deskItem, i0 + 0.92, j0 + 0.58, zTop + 1, timeSec, active);
    } else if (doDynamic && ANIMATED_DESK_ITEMS.has(w.deskItem)) {
      drawSignatureDeskItem(pb, w.deskItem, i0 + 0.92, j0 + 0.58, zTop + 1, timeSec, active);
    }
  } else {
    if (doStatic) {
      pb.drawIsoBox(i0 + 0.06, j0 + 0.06, dw - 0.12, 0.44, 0, zTop - 2, PALETTE.charcoalMetal);
      pb.drawIsoBox(i0 + 0.06, j0 + dd - 0.18, 0.14, 0.14, 0, zTop - 2, PALETTE.charcoalMetal);
      pb.drawIsoBox(i0 + dw - 0.18, j0 + dd - 0.18, 0.14, 0.14, 0, zTop - 2, PALETTE.charcoalMetal);
      pb.drawIsoBox(i0, j0, dw, dd, zTop - 2, 3, w.deskRamp);

      pb.drawIsoBox(i0 + 0.12, j0 + 0.68, 0.34, 0.72, zTop + 1, 0, PALETTE.blotterFelt, {
        outline: false,
        topHighlight: false,
      });
    }

    drawIsoMonitor(
      pb,
      i0 + 0.45,
      j0 + 0.3,
      zTop + 1,
      0.7,
      12,
      'faceRow',
      w.screenType,
      timeSec,
      weather,
      active,
      asleep,
      part
    );

    if (doStatic) {
      pb.drawIsoBox(i0 + 0.18, j0 + 0.78, 0.2, 0.44, zTop + 1, 1, PALETTE.charcoalMetal);
      drawDeskLamp(pb, i0 + 0.22, j0 + 1.64, zTop + 1, weather);
    }

    drawStudioSpeaker(pb, i0 + 0.66, j0 + 0.56, zTop + 1, timeSec, 0, part);
    drawStudioSpeaker(pb, i0 + 0.66, j0 + 1.65, zTop + 1, timeSec, 1, part);
    drawSteamingMug(pb, i0 + 0.58, j0 + 1.4, zTop + 1, w.mugColor, timeSec, 0.42, part);
    if (doStatic && !ANIMATED_DESK_ITEMS.has(w.deskItem)) {
      drawSignatureDeskItem(pb, w.deskItem, i0 + 0.55, j0 + 1.06, zTop + 1, timeSec, active);
    } else if (doDynamic && ANIMATED_DESK_ITEMS.has(w.deskItem)) {
      drawSignatureDeskItem(pb, w.deskItem, i0 + 0.55, j0 + 1.06, zTop + 1, timeSec, active);
    }
  }

  pb.setDepthMode(false);
}

function drawPencilCup(pb, i, j, z) {
  const s = SCALE_REF;
  pb.currentDepth = i + j;
  const p = gridToScreen(i, j, z);
  pb.fillRoundedRect(p.x - 3 * s, p.y - 6 * s, 6 * s, 7 * s, s, PALETTE.charcoalMetal.outline);
  pb.fillRect(p.x - 2 * s, p.y - 5 * s, 4 * s, 5 * s, PALETTE.sofaTeal.left);
  pb.fillRect(p.x - 2 * s, p.y - 5 * s, 2 * s, 5 * s, PALETTE.sofaTeal.top);
  pb.drawCapsuleLine(p.x - 2 * s, p.y - 6 * s, p.x - 3 * s, p.y - 10 * s, 0.8 * s, PALETTE.screenCoral);
  pb.drawCapsuleLine(p.x, p.y - 6 * s, p.x, p.y - 11 * s, 0.8 * s, PALETTE.stickyYellow);
  pb.drawCapsuleLine(p.x + 2 * s, p.y - 6 * s, p.x + 3 * s, p.y - 9 * s, 0.8 * s, PALETTE.screenGlowA);
}

function drawIsoMonitor(
  pb,
  i,
  j,
  zDesk,
  widthCols,
  heightPx,
  orientation,
  screenType,
  timeSec,
  weather,
  active,
  asleep,
  part = 'all'
) {
  const s = SCALE_REF;
  const wc = getWeatherColors(weather);
  const glowBoost = asleep ? 0.3 : wc.lampBoost * 1.1;
  const doStatic = part !== 'dynamic';
  const doDynamic = part !== 'static';

  if (doStatic) {
    pb.drawIsoBox(i - 0.1, j - 0.1, 0.2, 0.2, zDesk, 1, PALETTE.charcoalMetal);
    pb.drawIsoBox(i - 0.04, j - 0.04, 0.08, 0.08, zDesk + 1, 3, PALETTE.charcoalMetal);
  }

  const zScreen = zDesk + 4;
  if (orientation === 'faceRow') {
    const i0 = i - widthCols * 0.5;
    if (doStatic) {
      pb.drawIsoBox(i0, j - 0.06, widthCols, 0.12, zScreen, heightPx, PALETTE.screenBezel);
    }
    if (doDynamic) {
      pb.fillIsoFrontLeftFace(
        i0 + 0.05,
        j + 0.07,
        widthCols - 0.1,
        zScreen + 1.2,
        heightPx - 2.4,
        (px, py, u, hr) => sampleScreenPixel(screenType, u, hr, timeSec, active, asleep, px, py)
      );
      const gC = gridToScreen(i, j + 0.28, zDesk);
      drawSmoothHalo(pb, gC.x, gC.y, 10, 5, PALETTE.screenGlowA, 0.12 * glowBoost);

      pb.currentDepth = i0 + widthCols + j + 0.08;
      const led = gridToScreen(i0 + widthCols - 0.08, j + 0.07, zScreen + 0.7);
      pb.fillRect(led.x, led.y, Math.max(2, Math.round(1.4 * s)), Math.max(2, Math.round(1.4 * s)), Math.sin(timeSec * 3.6 + i) > 0 ? PALETTE.screenMint : PALETTE.screenCoral);
    }
  } else {
    const j0 = j - widthCols * 0.5;
    if (doStatic) {
      pb.drawIsoBox(i - 0.06, j0, 0.12, widthCols, zScreen, heightPx, PALETTE.screenBezel);
      pb.currentDepth = i + 0.08 + (j0 + widthCols);
      const note = gridToScreen(i + 0.07, j0 + widthCols - 0.02, zScreen + heightPx - 1.5);
      pb.fillRect(note.x, note.y, 3 * s, 3 * s, PALETTE.stickyYellow);
      pb.fillRect(note.x + s, note.y + 3 * s, 2 * s, 2 * s, PALETTE.stickyPink);
    }
    if (doDynamic) {
      pb.fillIsoFrontRightFace(
        i + 0.07,
        j0 + 0.05,
        widthCols - 0.1,
        zScreen + 1.2,
        heightPx - 2.4,
        (px, py, v, hr) => sampleScreenPixel(screenType, v, hr, timeSec, active, asleep, px, py)
      );
      const gC = gridToScreen(i + 0.3, j, zDesk);
      const gCol = screenType === 'art' ? PALETTE.screenAmber : PALETTE.screenGlowA;
      drawSmoothHalo(pb, gC.x, gC.y, 10, 5, gCol, 0.12 * glowBoost);

      pb.currentDepth = i + 0.08 + (j0 + widthCols);
      const led = gridToScreen(i + 0.07, j0 + 0.06, zScreen + 0.7);
      pb.fillRect(led.x, led.y, Math.max(2, Math.round(1.4 * s)), Math.max(2, Math.round(1.4 * s)), Math.sin(timeSec * 3.6 + i) > 0 ? PALETTE.screenMint : PALETTE.screenCoral);
    }
  }
}

function sampleScreenPixel(type, u, hr, timeSec, active, asleep, _px, py) {
  if (asleep) {
    const sx = 0.5 + Math.sin(timeSec * 0.9) * 0.28;
    const sy = 0.5 + Math.cos(timeSec * 0.7) * 0.24;
    if (Math.hypot(u - sx, hr - sy) < 0.11) return PALETTE.screenGlowA;
    return PALETTE.screenDark;
  }

  const shimmer = (py + Math.floor(timeSec * 10)) % 12 === 0;

  if (type === 'timeline') {
    const playhead = (timeSec * (active ? 0.3 : 0.08)) % 1;
    if (Math.abs(u - playhead) < 0.032) return PALETTE.screenCoral;
    if (hr > 0.48) {
      if (Math.hypot(u - 0.5, hr - 0.72) < 0.14) return PALETTE.screenGlowB;
      return (py % 3 === 0) ? GLOW_HALO_STEP : PALETTE.screenDark;
    }
    const bar = Math.floor(u * 12);
    const amp = 0.12 + 0.22 * Math.abs(Math.sin(timeSec * 6 + bar));
    if (hr < amp && hr > 0.06) return bar % 2 === 0 ? PALETTE.screenMint : PALETTE.screenGlowA;
    return PALETTE.screenDark;
  }

  if (type === 'art') {
    if (u < 0.18) return PALETTE.charcoalMetal.left;
    if (Math.hypot(u - 0.56, hr - 0.52) < 0.18) return PALETTE.screenAmber;
    if (hr > 0.78) return PALETTE.screenCoral;
    return shimmer ? SCREEN_ART_SHIM : SCREEN_ART_BG;
  }

  if (type === 'render3d') {
    const rot = Math.sin(timeSec * 1.6) * 0.11;
    const cx = 0.54 + rot;
    const cy = 0.5;
    if (u < 0.18) {
      return hr > 0.65 ? PALETTE.screenAmber : hr > 0.35 ? PALETTE.screenMint : PALETTE.charcoalMetal.left;
    }
    if (Math.abs(u - cx) < 0.2 && Math.abs(hr - cy) < 0.22) {
      if (
        Math.abs(Math.abs(u - cx) - 0.18) < 0.03 ||
        Math.abs(Math.abs(hr - cy) - 0.2) < 0.03 ||
        Math.abs(u - cx - (hr - cy) * 0.7) < 0.025
      ) {
        return PALETTE.screenGlowB;
      }
    }
    return PALETTE.screenDark;
  }

  if (type === 'mgmt' || type === 'intake' || type === 'records' || type === 'dispatch') {
    if (hr > 0.8) return type === 'mgmt' ? PALETTE.screenAmber : PALETTE.screenMint;
    if (u > 0.14 && u < 0.86 && hr > 0.16 && hr < 0.72) {
      const colBar = Math.floor(u * 6);
      const barH = 0.24 + ((colBar * 13) % 4) * 0.12;
      if (hr < barH && (u * 6) % 1 > 0.18) return colBar % 2 === 0 ? PALETTE.screenGlowA : PALETTE.screenCoral;
    }
    return PALETTE.screenDark;
  }

  if (hr > 0.82) return PALETTE.screenCoral;
  const line = Math.floor(hr * 8);
  if (Math.abs(hr * 8 - line - 0.5) < 0.18 && u > 0.12 && u < 0.84) {
    if (line === 4 || line === 6) return PALETTE.screenAmber;
    if (line === 2) return PALETTE.screenMint;
    return PALETTE.paperWhite;
  }
  return shimmer ? SCREEN_CODE_SHIM : SCREEN_CODE_BG;
}

function drawSignatureDeskItem(pb, item, i, j, z, timeSec, active) {
  const s = SCALE_REF;
  pb.currentDepth = i + j + 0.05;
  const p = gridToScreen(i, j, z);
  const x = p.x;
  const y = p.y;

  switch (item) {
    case 'bellPhone':
      pb.fillRoundedRect(x - 8 * s, y - 5 * s, 8 * s, 6 * s, s, PALETTE.charcoalMetal.outline);
      pb.fillRect(x - 7 * s, y - 4 * s, 6 * s, 4 * s, PALETTE.charcoalMetal.left);
      pb.fillRect(x - 6 * s, y - 4 * s, 3 * s, 2 * s, PALETTE.screenMint);
      pb.fillEllipse(x + 5 * s, y - 3 * s, 4 * s, 3 * s, PALETTE.brass.outline);
      pb.fillEllipse(x + 5 * s, y - 3 * s, 3 * s, 2 * s, PALETTE.brass.topHi);
      pb.fillRect(x + 4.5 * s, y - 5.5 * s, 1.5 * s, 1.5 * s, PALETTE.lampCore);
      break;
    case 'folders':
      pb.fillRoundedRect(x - 6 * s, y - 6 * s, 12 * s, 6 * s, s, PALETTE.outline);
      pb.fillRect(x - 5 * s, y - 5 * s, 10 * s, 4 * s, PALETTE.screenCoral);
      pb.fillRect(x - 4 * s, y - 8 * s, 10 * s, 4 * s, PALETTE.stickyYellow);
      pb.fillRect(x - 3 * s, y - 10 * s, 8 * s, 2 * s, PALETTE.paperWhite);
      break;
    case 'tabletGlobe':
      pb.drawCapsuleLine(x, y, x, y - 3 * s, 0.8 * s, PALETTE.brass.left);
      pb.fillRect(x - 3 * s, y, 6 * s, 2 * s, PALETTE.brass.outline);
      pb.fillEllipse(x, y - 6 * s, 6 * s, 6 * s, PALETTE.outline);
      pb.fillEllipse(x, y - 6 * s, 5 * s, 5 * s, PALETTE.screenGlowA);
      pb.fillEllipse(x + (Math.sin(timeSec * 2) > 0 ? 2 * s : -2 * s), y - 6 * s, 2 * s, 3 * s, PALETTE.leafMid);
      pb.fillRect(x - 2 * s, y - 9 * s, 2 * s, 1.5 * s, PALETTE.glassHighlight);
      break;
    case 'magnifier':
      pb.drawCapsuleLine(x - 6 * s, y, x + 2 * s, y - 8 * s, s, PALETTE.brass.outline);
      pb.drawLine(x - 5 * s, y, x + 3 * s, y - 8 * s, PALETTE.brass.left);
      pb.fillEllipse(x + 4 * s, y - 10 * s, 4 * s, 4 * s, PALETTE.brass.outline);
      pb.fillEllipse(x + 4 * s, y - 10 * s, 3 * s, 3 * s, PALETTE.glassHighlight);
      break;
    case 'scannerReels':
      pb.fillRoundedRect(x - 7 * s, y - 5 * s, 14 * s, 5 * s, s, PALETTE.charcoalMetal.outline);
      pb.fillEllipse(x - 4 * s, y - 4 * s, 4 * s, 3 * s, PALETTE.charcoalMetal.topHi);
      pb.fillRect(x - 4.5 * s, y - 4.5 * s, 1.5 * s, 1.5 * s, PALETTE.paperWhite);
      pb.fillEllipse(x + 4 * s, y - 4 * s, 4 * s, 3 * s, PALETTE.charcoalMetal.topHi);
      pb.fillRect(x + 3 * s, y - 4 * s, 2 * s, 2 * s, active && Math.sin(timeSec * 8) > 0 ? PALETTE.screenCoral : PALETTE.paperWhite);
      break;
    case 'labelGun':
      pb.fillRoundedRect(x - 6 * s, y - 6 * s, 8 * s, 5 * s, s, PALETTE.outline);
      pb.fillRect(x - 5 * s, y - 5 * s, 6 * s, 3 * s, PALETTE.sofaMustard.top);
      pb.fillRect(x + 2 * s, y - 4 * s, 6 * s, 3 * s, PALETTE.paperWhite);
      break;
    case 'newtonsCradle': {
      pb.drawLine(x - 6 * s, y - 10 * s, x + 6 * s, y - 10 * s, PALETTE.brass.topHi);
      pb.drawLine(x - 6 * s, y, x - 6 * s, y - 10 * s, PALETTE.brass.left);
      pb.drawLine(x + 6 * s, y, x + 6 * s, y - 10 * s, PALETTE.brass.left);
      const swing = Math.round(Math.sin(timeSec * 4.5) * 4 * s);
      pb.fillEllipse(x - 4 * s + (swing < 0 ? swing : 0), y - 4 * s, 1.6 * s, 1.6 * s, PALETTE.paperWhite);
      pb.fillEllipse(x, y - 4 * s, 1.6 * s, 1.6 * s, PALETTE.paperWhite);
      pb.fillEllipse(x + 4 * s + (swing > 0 ? swing : 0), y - 4 * s, 1.6 * s, 1.6 * s, PALETTE.paperWhite);
      break;
    }
    case 'trophy':
      pb.fillRect(x - 3 * s, y - 2 * s, 6 * s, 3 * s, PALETTE.deskWalnut.outline);
      pb.fillRect(x - 1 * s, y - 5 * s, 2 * s, 3 * s, PALETTE.brass.left);
      pb.fillRoundedRect(x - 4 * s, y - 10 * s, 8 * s, 6 * s, s, PALETTE.brass.outline);
      pb.fillRect(x - 3 * s, y - 9 * s, 6 * s, 4 * s, PALETTE.brass.topHi);
      pb.fillRect(x - 5 * s, y - 8 * s, 1.5 * s, 2 * s, PALETTE.brass.top);
      pb.fillRect(x + 4 * s, y - 8 * s, 1.5 * s, 2 * s, PALETTE.brass.top);
      break;
    case 'hourglass':
      pb.fillRect(x - 4 * s, y - 10 * s, 8 * s, 2 * s, PALETTE.brass.topHi);
      pb.fillRect(x - 4 * s, y - 2 * s, 8 * s, 2 * s, PALETTE.brass.topHi);
      pb.fillRect(x - 2 * s, y - 8 * s, 4 * s, 6 * s, PALETTE.glassPane);
      pb.fillRect(x - 1 * s, y - 4 * s, 2 * s, 2 * s, PALETTE.stickyYellow);
      pb.fillRect(x - 0.5 * s, y - 5 * s, 1.5 * s, 1.5 * s, PALETTE.lampCore);
      break;
    case 'cactus':
      pb.fillRoundedRect(x - 4 * s, y - 4 * s, 8 * s, 5 * s, s, PALETTE.potTerra.outline);
      pb.fillRect(x - 3 * s, y - 3 * s, 6 * s, 3 * s, PALETTE.potTerra.left);
      pb.fillRoundedRect(x - 2 * s, y - 12 * s, 4 * s, 8 * s, s, PALETTE.leafMid);
      pb.fillRoundedRect(x - 4 * s, y - 9 * s, 2 * s, 3 * s, 1, PALETTE.leafLight);
      pb.fillRoundedRect(x + 2 * s, y - 10 * s, 2 * s, 4 * s, 1, PALETTE.leafDark);
      break;
    case 'typewriter':
      pb.fillRoundedRect(x - 8 * s, y - 6 * s, 15 * s, 7 * s, s, PALETTE.outline);
      pb.fillRect(x - 7 * s, y - 5 * s, 13 * s, 5 * s, PALETTE.screenMint);
      pb.fillRect(x - 5 * s, y - 3 * s, 9 * s, 2 * s, PALETTE.charcoalMetal.left);
      pb.fillRect(x - 4 * s, y - 10 * s, 7 * s, 5 * s, PALETTE.paperWhite);
      pb.drawLine(x - 3 * s, y - 8 * s, x + s, y - 8 * s, PALETTE.outline);
      break;
    case 'lavaLamp': {
      pb.fillRoundedRect(x - 3 * s, y - 14 * s, 6 * s, 14 * s, s, PALETTE.outline);
      pb.fillRect(x - 2 * s, y - 12 * s, 4 * s, 10 * s, PALETTE.screenDark);
      const by = Math.round(Math.sin(timeSec * 2.2) * 3 * s);
      pb.fillEllipse(x, y - 8 * s + by, 1.6 * s, 1.6 * s, PALETTE.screenCoral);
      pb.fillEllipse(x, y - 4 * s - by, 1.6 * s, 1.6 * s, PALETTE.screenAmber);
      drawSmoothHalo(pb, x, y - 8 * s, 5, 4, PALETTE.screenCoral, 0.14);
      break;
    }
    case 'shibaPlush':
      pb.fillRoundedRect(x - 4 * s, y - 8 * s, 8 * s, 8 * s, 2 * s, PALETTE.sofaMustard.top);
      pb.fillRect(x - 4 * s, y - 10 * s, 2 * s, 2 * s, PALETTE.sofaMustard.topHi);
      pb.fillRect(x + 2 * s, y - 10 * s, 2 * s, 2 * s, PALETTE.sofaMustard.topHi);
      pb.fillRoundedRect(x - 2 * s, y - 4 * s, 4 * s, 3 * s, s, PALETTE.paperWhite);
      pb.fillRect(x - 1.5 * s, y - 6 * s, s, s, PALETTE.outline);
      pb.fillRect(x + 0.8 * s, y - 6 * s, s, s, PALETTE.outline);
      break;
    case 'midiKeys':
      pb.fillRoundedRect(x - 8 * s, y - 4 * s, 16 * s, 5 * s, s, PALETTE.charcoalMetal.outline);
      pb.fillRect(x - 7 * s, y - 2 * s, 14 * s, 2 * s, PALETTE.paperWhite);
      for (let k = -5; k <= 5; k += 2) {
        pb.fillRect(x + k * s, y - 3 * s, 1.2 * s, 2 * s, PALETTE.outline);
      }
      break;
    case 'penTablet':
      pb.fillRoundedRect(x - 8 * s, y - 4 * s, 16 * s, 5 * s, s, PALETTE.charcoalMetal.outline);
      pb.fillRect(x - 7 * s, y - 3 * s, 14 * s, 3 * s, PALETTE.screenDark);
      pb.drawCapsuleLine(x - 3 * s, y - 2 * s, x + 3 * s, y - s, 0.7 * s, PALETTE.screenGlowA);
      break;
    case 'waveform':
      pb.fillRoundedRect(x - 6 * s, y - 8 * s, 11 * s, 8 * s, s, PALETTE.charcoalMetal.outline);
      pb.fillRect(x - 5 * s, y - 7 * s, 9 * s, 6 * s, PALETTE.charcoalMetal.left);
      pb.fillRect(x - 4 * s, y - 6 * s, 3 * s, 2 * s, PALETTE.paperWhite);
      pb.fillRect(x + s, y - 6 * s, 2 * s, 2 * s, PALETTE.paperWhite);
      break;
    case 'wireframe3d':
      pb.fillRoundedRect(x - 4 * s, y - 6 * s, 8 * s, 6 * s, s, PALETTE.charcoalMetal.left);
      pb.fillEllipse(x, y - 9 * s, 3 * s, 2 * s, PALETTE.screenGlowB);
      pb.fillRect(x - 0.5 * s, y - 9.5 * s, 1.5 * s, 1.5 * s, PALETTE.paperWhite);
      break;
    case 'markerJar':
      pb.fillRoundedRect(x - 4 * s, y - 6 * s, 8 * s, 6 * s, s, PALETTE.potCream.outline);
      pb.fillRect(x - 3 * s, y - 5 * s, 6 * s, 4 * s, PALETTE.potCream.left);
      pb.drawCapsuleLine(x - 2 * s, y - 6 * s, x - 3 * s, y - 10 * s, 0.7 * s, PALETTE.screenCoral);
      pb.drawCapsuleLine(x, y - 6 * s, x, y - 11 * s, 0.7 * s, PALETTE.screenGlowA);
      pb.drawCapsuleLine(x + 2 * s, y - 6 * s, x + 3 * s, y - 9 * s, 0.7 * s, PALETTE.stickyYellow);
      break;
    case 'boomMic':
      pb.drawCapsuleLine(x - 4 * s, y, x + 2 * s, y - 12 * s, 0.8 * s, PALETTE.charcoalMetal.outline);
      pb.fillRoundedRect(x + 2 * s, y - 14 * s, 4 * s, 4 * s, s, PALETTE.charcoalMetal.topHi);
      pb.fillRect(x + 3 * s, y - 13 * s, 1.5 * s, 1.5 * s, PALETTE.screenCoral);
      break;
    case 'proofScale':
      pb.fillRoundedRect(x - 6 * s, y - 4 * s, 12 * s, 5 * s, s, PALETTE.creamMetal.left);
      pb.fillRect(x - 4 * s, y - 3 * s, 8 * s, 2 * s, PALETTE.screenMint);
      break;
    case 'tapeParcel':
      pb.fillRoundedRect(x - 6 * s, y - 8 * s, 12 * s, 8 * s, s, PALETTE.cardboard.outline);
      pb.fillRect(x - 5 * s, y - 7 * s, 10 * s, 6 * s, PALETTE.cardboard.left);
      pb.fillRect(x - 5 * s, y - 5 * s, 10 * s, 2 * s, PALETTE.stickyYellow);
      break;
    case 'pourOver':
      pb.fillRoundedRect(x - 4 * s, y - 8 * s, 8 * s, 8 * s, s, PALETTE.glassPane);
      pb.fillRect(x - 3 * s, y - 4 * s, 6 * s, 4 * s, PALETTE.coffeeDark);
      pb.fillRect(x - 2 * s, y - 10 * s, 4 * s, 2 * s, PALETTE.potCream.topHi);
      break;
    case 'bonsai':
      pb.fillRoundedRect(x - 6 * s, y - 4 * s, 10 * s, 4 * s, s, PALETTE.potTerra.outline);
      pb.drawCapsuleLine(x - 2 * s, y - 4 * s, x, y - 10 * s, s, PALETTE.deskWalnut.left);
      pb.fillEllipse(x + 2 * s, y - 12 * s, 6 * s, 4 * s, PALETTE.leafMid);
      pb.fillEllipse(x, y - 14 * s, 3 * s, 2 * s, PALETTE.leafLight);
      break;
    default:
      break;
  }
}

export function drawSteamingMug(pb, i, j, z, mugColor, timeSec, phaseOffset = 0, part = 'all') {
  const s = SCALE_REF;
  pb.currentDepth = i + j;
  const p = gridToScreen(i, j, z);

  if (part !== 'dynamic') {
    const rimShade = mixRgb(mugColor, PALETTE.outline, 0.22);
    // Curved ceramic mug body + handle + dark espresso crema
    pb.fillRoundedRect(p.x - 4 * s, p.y - 6 * s, 8 * s, 7 * s, s, PALETTE.outline);
    pb.fillRect(p.x - 3 * s, p.y - 5 * s, 4 * s, 5 * s, mugColor);
    pb.fillRect(p.x + s, p.y - 5 * s, 2 * s, 5 * s, rimShade);
    pb.fillRect(p.x - 3 * s, p.y - 6 * s, 6 * s, 2 * s, PALETTE.coffeeDark);
    pb.fillRect(p.x - 2 * s, p.y - 6 * s, 3 * s, s, COFFEE_CREMA);
    // Curved ear handle
    pb.fillRoundedRect(p.x + 4 * s, p.y - 4 * s, 2.5 * s, 3 * s, 1, PALETTE.outline);
    pb.fillRect(p.x + 4 * s, p.y - 3 * s, 1.5 * s, 1.5 * s, mugColor);
  }

  if (part !== 'static') {
    for (let k = 0; k < 4; k++) {
      const cycle = (timeSec * 0.9 + phaseOffset + k * 0.25) % 1;
      const sx = p.x - s + Math.round(Math.sin(timeSec * 3 + k * 2) * 2 * s);
      const sy = p.y - 8 * s - Math.round(cycle * 14 * s);
      const alpha = (1 - cycle) * 0.7;
      if (alpha > 0.12) {
        pb.blendPixel(sx, sy, PALETTE.coffeeSteam, alpha);
        pb.blendPixel(sx + 2, sy, PALETTE.coffeeSteam, alpha * 0.7);
      }
    }
  }
}

function drawDeskLamp(pb, i, j, zDesk, weather) {
  const s = SCALE_REF;
  const wc = getWeatherColors(weather);
  pb.currentDepth = i + j;
  const base = gridToScreen(i, j, zDesk);
  drawSmoothHalo(pb, base.x + 2 * s, base.y + 2 * s, 11, 6, PALETTE.lampGlow, 0.22 * wc.lampBoost);
  drawSmoothHalo(pb, base.x + 4 * s, base.y - 12 * s, 5, 4, PALETTE.lampCore, 0.16 * wc.lampBoost);

  pb.fillRoundedRect(base.x - 4 * s, base.y - 2 * s, 8 * s, 3 * s, s, PALETTE.brass.outline);
  pb.fillRect(base.x - 3 * s, base.y - s, 6 * s, 1.5 * s, PALETTE.brass.topHi);
  pb.drawCapsuleLine(base.x, base.y - 2 * s, base.x - 2 * s, base.y - 12 * s, 0.8 * s, PALETTE.brass.left);
  pb.drawCapsuleLine(base.x - 2 * s, base.y - 12 * s, base.x + 4 * s, base.y - 18 * s, 0.8 * s, PALETTE.brass.top);
  pb.fillRoundedRect(base.x + 2 * s, base.y - 19 * s, 6 * s, 4 * s, s, PALETTE.brass.outline);
  pb.fillRect(base.x + 3 * s, base.y - 18 * s, 4 * s, 2 * s, PALETTE.brass.topHi);
  pb.fillRect(base.x + 3 * s, base.y - 15 * s, 3 * s, 2 * s, PALETTE.lampCore);
}

function drawStudioSpeaker(pb, i, j, z, timeSec, idx, part = 'all') {
  const s = SCALE_REF;
  const face = gridToScreen(i + 0.12, j, z + 4);
  if (part !== 'dynamic') {
    pb.drawIsoBox(i - 0.12, j - 0.12, 0.24, 0.24, z, 7, PALETTE.charcoalMetal);
    pb.currentDepth = i + j;
    pb.fillEllipse(face.x - 2 * s, face.y, 4 * s, 4 * s, PALETTE.outline);
    pb.fillEllipse(face.x - 2 * s, face.y, 2.2 * s, 2.2 * s, PALETTE.brass.left);
  }
  if (part !== 'static') {
    pb.currentDepth = i + j;
    const blink = Math.sin(timeSec * 2.6 + idx * 1.5) > -0.25;
    pb.fillRect(face.x - 3 * s, face.y + 6 * s, 2.2 * s, 2.2 * s, blink ? PALETTE.screenMint : PALETTE.screenDark);
  }
}

/**
 * Break Room Espresso & Pastry Bar
 */
export function drawEspressoBar(pb, timeSec, weather, part = 'all') {
  const s = SCALE_REF;
  const wc = getWeatherColors(weather);
  const i0 = 32.2;
  const j0 = 16.65;
  const w = 3.2;
  const d = 0.85;
  const zTop = 14;
  const doStatic = part !== 'dynamic';
  const doDynamic = part !== 'static';

  if (doStatic) {
    const mid = gridToScreen(i0 + w * 0.5, j0 + d * 0.5, 0);
    pb.fillDitheredShadowEllipse(mid.x, mid.y + 6 * s, 56 * s, 24 * s, 0.26);
  }

  pb.setDepthMode(true, i0 + w * 0.5 + (j0 + d * 0.5), null);

  if (doStatic) {
    pb.drawIsoBox(i0 + 0.06, j0 + 0.06, w - 0.12, d - 0.12, 0, zTop - 2, PALETTE.sofaTeal);
    pb.drawIsoBox(i0, j0, w, d, zTop - 2, 3, PALETTE.deskBirch);

    pb.drawIsoBox(i0 + 0.4, j0 + 0.18, 0.7, 0.5, zTop + 1, 10, PALETTE.creamMetal);
    pb.drawIsoBox(i0 + 0.48, j0 + 0.24, 0.54, 0.36, zTop + 11, 2, PALETTE.charcoalMetal);

    const led = gridToScreen(i0 + 0.72, j0 + 0.7, zTop + 8);
    pb.currentDepth = i0 + 0.72 + (j0 + 0.7);
    drawSmoothHalo(pb, led.x, led.y + 4 * s, 6, 4, PALETTE.lampGlow, 0.15 * wc.lampBoost);

    pb.currentDepth = i0 + 1.4 + (j0 + 0.48);
    const dome = gridToScreen(i0 + 1.4, j0 + 0.48, zTop + 1);
    pb.fillEllipse(dome.x, dome.y - 6 * s, 8 * s, 6 * s, PALETTE.glassPane);
    pb.fillRoundedRect(dome.x - 4 * s, dome.y - 4 * s, 8 * s, 4 * s, s, PALETTE.sofaMustard.topHi);
    pb.fillRect(dome.x - 5 * s, dome.y - 9 * s, 3 * s, 2 * s, PALETTE.glassHighlight);

    pb.drawIsoBox(i0 + 2.35, j0 + 0.25, 0.35, 0.35, zTop + 1, 6, PALETTE.potCream);
    pb.drawIsoBox(i0 + 2.4, j0 + 0.3, 0.25, 0.25, zTop + 7, 2, PALETTE.deskOak);
  }

  if (doDynamic) {
    pb.currentDepth = i0 + 0.72 + (j0 + 0.7);
    const led = gridToScreen(i0 + 0.72, j0 + 0.7, zTop + 8);
    pb.fillRect(led.x - s, led.y - s, 2.5 * s, 2.5 * s, Math.sin(timeSec * 3.8) > 0 ? PALETTE.screenCoral : PALETTE.screenAmber);

    for (let k = 0; k < 4; k++) {
      const cyc = (timeSec * 0.75 + k * 0.25) % 1;
      const sp = gridToScreen(i0 + 0.85, j0 + 0.65, zTop + 6 + cyc * 11);
      const sx = sp.x + Math.round(Math.sin(timeSec * 2.5 + k) * 2 * s);
      pb.blendPixel(sx, sp.y, PALETTE.coffeeSteam, (1 - cyc) * 0.65);
      pb.blendPixel(sx + 2, sp.y, PALETTE.coffeeSteam, (1 - cyc) * 0.45);
    }
  }

  drawSteamingMug(pb, i0 + 1.88, j0 + 0.52, zTop + 1, PALETTE.mugTeal, timeSec, 0.65, part);
  pb.setDepthMode(false);
}

/**
 * Spinning 3x UHD Vinyl Record Player in Break Room lounge
 */
export function drawVinylTurntable(pb, i, j, timeSec, part = 'all') {
  const s = SCALE_REF;
  const doStatic = part !== 'dynamic';
  const doDynamic = part !== 'static';
  const top = gridToScreen(i, j, 12);

  if (doStatic) {
    const base = gridToScreen(i, j, 0);
    pb.fillDitheredShadowEllipse(base.x, base.y + 4 * s, 16 * s, 8 * s, 0.24);
    pb.setDepthMode(true, i + j, null);
    pb.drawIsoBox(i - 0.35, j - 0.35, 0.7, 0.7, 0, 10, PALETTE.deskWalnut);
    pb.drawIsoBox(i - 0.28, j - 0.28, 0.56, 0.56, 10, 2, PALETTE.creamMetal);
    pb.currentDepth = i + j;
    pb.fillEllipse(top.x, top.y, 9 * s, 5 * s, PALETTE.charcoalMetal.outline);
    pb.fillEllipse(top.x, top.y, 6 * s, 3 * s, VINYL_GROOVE);
    pb.fillEllipse(top.x, top.y, 2 * s, s, PALETTE.screenCoral);
    pb.drawCapsuleLine(top.x + 8 * s, top.y - 2 * s, top.x + 3 * s, top.y + s, 0.8 * s, PALETTE.brass.topHi);
    pb.setDepthMode(false);
  }

  if (doDynamic) {
    pb.setDepthMode(true, i + j, i + j);
    pb.fillRect(top.x + (Math.sin(timeSec * 6) > 0 ? 3 * s : -3 * s), top.y, 1.5 * s, 1.5 * s, PALETTE.paperWhite);
    pb.setDepthMode(false);

    const cyc = (timeSec * 0.45) % 1;
    const ny = top.y - 10 * s - Math.round(cyc * 20 * s);
    const nx = top.x + Math.round(Math.sin(timeSec * 3) * 4 * s);
    const alpha = Math.sin(cyc * Math.PI) * 0.85;
    pb.blendPixel(nx, ny, PALETTE.lampCore, alpha);
    pb.blendPixel(nx + 1, ny, PALETTE.lampCore, alpha);
    pb.blendPixel(nx, ny - 2, PALETTE.lampCore, alpha);
    pb.blendPixel(nx + 2, ny - 3, PALETTE.lampCore, alpha);
    pb.blendPixel(nx + 2, ny - 5, PALETTE.lampCore, alpha);
  }
}

/**
 * Twinkling warm bistro string lights along department dividers
 */
export function drawStringLights(pb, timeSec, weather) {
  const s = SCALE_REF;
  const wc = getWeatherColors(weather);
  const spans = [
    { i0: 0.5, j0: 16.25, i1: 12.2, j1: 16.25, z: 27 },
    { i0: 31.7, j0: 16.25, i1: 39.4, j1: 16.25, z: 27 },
  ];

  for (const sp of spans) {
    const pA = gridToScreen(sp.i0, sp.j0, sp.z);
    const pB = gridToScreen(sp.i1, sp.j1, sp.z);
    pb.setDepthMode(true, (sp.i0 + sp.i1) * 0.5 + sp.j0, null);
    pb.drawLine(pA.x, pA.y, pB.x, pB.y, PALETTE.outlineSoft);
    const bulbs = 7;
    for (let k = 1; k < bulbs; k++) {
      const t = k / bulbs;
      const bi = sp.i0 + (sp.i1 - sp.i0) * t;
      const bj = sp.j0 + (sp.j1 - sp.j0) * t;
      const sag = Math.sin(t * Math.PI) * 3;
      const bp = gridToScreen(bi, bj, sp.z - sag);
      const twinkle = 0.7 + 0.3 * Math.sin(timeSec * 2.8 + k * 1.4);
      pb.currentDepth = bi + bj;
      pb.fillEllipse(bp.x, bp.y + 2 * s, 1.6 * s, 1.6 * s, twinkle > 0.75 ? PALETTE.lampCore : PALETTE.fairyWarm);
      drawSmoothHalo(pb, bp.x, bp.y + 2 * s, 4, 3, PALETTE.lampGlow, 0.16 * wc.lampBoost * twinkle);
    }
    pb.setDepthMode(false);
  }
}

export function drawRenderServer(pb, i, j, timeSec, weather, part = 'all') {
  const s = SCALE_REF;
  const wc = getWeatherColors(weather);
  const doStatic = part !== 'dynamic';
  const doDynamic = part !== 'static';

  if (doStatic) {
    const base = gridToScreen(i + 0.3, j + 0.3, 0);
    pb.fillDitheredShadowEllipse(base.x, base.y + 4 * s, 24 * s, 12 * s, 0.26);
  }

  pb.setDepthMode(true, i + j + 0.5, null);
  if (doStatic) {
    pb.drawIsoBox(i, j, 0.65, 0.65, 0, 22, PALETTE.charcoalMetal);
  }
  pb.currentDepth = i + 0.65 + j + 0.22;
  for (let k = 0; k < 5; k++) {
    const p = gridToScreen(i + 0.65, j + 0.22, 4 + k * 3.5);
    if (doStatic) {
      pb.drawCapsuleLine(p.x, p.y, p.x - 8 * s, p.y + 4 * s, 0.7 * s, PALETTE.outline);
    }
    if (doDynamic) {
      const blink = Math.sin(timeSec * (4.5 + k * 1.6) + k) > 0.1;
      const ledCol = k === 0 ? PALETTE.screenMint : k === 2 ? PALETTE.screenCoral : PALETTE.screenGlowA;
      pb.fillRect(p.x - 10 * s, p.y + 4 * s, 2.2 * s, 2.2 * s, blink ? ledCol : PALETTE.screenDark);
      if (blink) drawSmoothHalo(pb, p.x - 9 * s, p.y + 5 * s, 4, 3, ledCol, 0.1 * wc.lampBoost);
    }
  }
  pb.setDepthMode(false);
}

export function drawStudioCameraRig(pb, i, j, timeSec, weather, part = 'all') {
  const s = SCALE_REF;
  const wc = getWeatherColors(weather);
  const base = gridToScreen(i, j, 0);
  const sb = gridToScreen(i + 0.9, j - 0.6, 0);
  const doStatic = part !== 'dynamic';
  const doDynamic = part !== 'static';

  if (doStatic) {
    pb.fillDitheredShadowEllipse(base.x, base.y + 4 * s, 20 * s, 10 * s, 0.25);
    pb.setDepthMode(true, i + j, i + j);
    pb.drawCapsuleLine(base.x, base.y - 44 * s, base.x - 12 * s, base.y + 4 * s, s, PALETTE.charcoalMetal.outline);
    pb.drawCapsuleLine(base.x, base.y - 44 * s, base.x + 12 * s, base.y + 4 * s, s, PALETTE.charcoalMetal.outline);
    pb.drawCapsuleLine(base.x, base.y - 44 * s, base.x, base.y + 6 * s, s, PALETTE.charcoalMetal.left);
    pb.fillRoundedRect(base.x - 8 * s, base.y - 54 * s, 16 * s, 10 * s, 2 * s, PALETTE.charcoalMetal.outline);
    pb.fillRoundedRect(base.x - 6 * s, base.y - 52 * s, 12 * s, 6 * s, s, PALETTE.charcoalMetal.left);
    pb.fillRoundedRect(base.x + 6 * s, base.y - 51 * s, 3 * s, 4 * s, 1, PALETTE.screenGlowA);

    pb.setDepthMode(false);
    pb.fillDitheredShadowEllipse(sb.x, sb.y + 2 * s, 14 * s, 6 * s, 0.22);
    pb.setDepthMode(true, i + 0.9 + (j - 0.6), i + 0.9 + (j - 0.6));
    pb.drawCapsuleLine(sb.x, sb.y, sb.x, sb.y - 52 * s, s, PALETTE.charcoalMetal.outline);
    pb.drawLine(sb.x + s, sb.y, sb.x + s, sb.y - 52 * s, PALETTE.charcoalMetal.left);
    pb.fillRoundedRect(sb.x - 10 * s, sb.y - 62 * s, 18 * s, 14 * s, 2 * s, PALETTE.charcoalMetal.outline);
    pb.fillRoundedRect(sb.x - 8 * s, sb.y - 60 * s, 14 * s, 10 * s, s, PALETTE.paperWhite);
    pb.setDepthMode(false);
    drawSmoothHalo(pb, sb.x - 12 * s, sb.y - 24 * s, 16, 12, PALETTE.lampCore, 0.11 * wc.lampBoost);
  }

  if (doDynamic) {
    pb.setDepthMode(true, i + j, i + j);
    const rec = Math.sin(timeSec * 3.5) > 0;
    pb.fillRect(base.x - 4 * s, base.y - 52 * s, 2.2 * s, 2.2 * s, rec ? PALETTE.screenCoral : PALETTE.screenDark);
    pb.setDepthMode(false);
  }
}

export function drawFloorPlant(pb, i, j, variant, timeSec, part = 'all') {
  const s = SCALE_REF;
  const potRamp = variant === 'monstera' ? PALETTE.potTerra : PALETTE.potCream;
  const doStatic = part !== 'dynamic';
  const doDynamic = part !== 'static';

  if (doStatic) {
    const base = gridToScreen(i, j, 0);
    pb.fillDitheredShadowEllipse(base.x, base.y + 4 * s, 18 * s, 10 * s, 0.24);
    pb.setDepthMode(true, i + j, i + j);
    pb.drawIsoBox(i - 0.26, j - 0.26, 0.52, 0.52, 0, 10, potRamp);
    pb.setDepthMode(false);
  }

  if (doDynamic) {
    pb.setDepthMode(true, i + j, i + j);
    const sway = Math.round(Math.sin(timeSec * 1.5 + i) * 1.2 * s);
    const stem = gridToScreen(i, j, 10);

    if (variant === 'monstera') {
      pb.drawCapsuleLine(stem.x, stem.y, stem.x + sway, stem.y - 22 * s, s, PALETTE.leafDeep);
      const leaves = [
        { dx: -12 * s + sway, dy: -22 * s, rx: 8 * s, ry: 5 * s, c: PALETTE.leafDark },
        { dx: 10 * s + sway, dy: -20 * s, rx: 8 * s, ry: 5 * s, c: PALETTE.leafMid },
        { dx: -2 * s + sway, dy: -32 * s, rx: 10 * s, ry: 6 * s, c: PALETTE.leafMid },
        { dx: 6 * s + sway, dy: -26 * s, rx: 8 * s, ry: 5 * s, c: PALETTE.leafLight },
      ];
      for (const lf of leaves) {
        pb.fillEllipse(stem.x + lf.dx, stem.y + lf.dy, lf.rx, lf.ry, PALETTE.outline);
        pb.fillEllipse(stem.x + lf.dx, stem.y + lf.dy, lf.rx - 2 * s, lf.ry - 2 * s, lf.c);
        pb.drawLine(stem.x + lf.dx - 3 * s, stem.y + lf.dy, stem.x + lf.dx + 3 * s, stem.y + lf.dy, PALETTE.leafDeep);
      }
    } else {
      pb.drawCapsuleLine(stem.x, stem.y, stem.x, stem.y - 32 * s, s, PALETTE.deskWalnut.left);
      const fronds = [
        { dx: -12 * s + sway, dy: -28 * s, c: PALETTE.leafMid },
        { dx: 12 * s + sway, dy: -28 * s, c: PALETTE.leafDark },
        { dx: -6 * s + sway, dy: -38 * s, c: PALETTE.leafLight },
        { dx: 6 * s + sway, dy: -36 * s, c: PALETTE.leafMid },
        { dx: sway, dy: -42 * s, c: PALETTE.leafLight },
      ];
      for (const f of fronds) {
        pb.fillEllipse(stem.x + f.dx, stem.y + f.dy, 8 * s, 5 * s, PALETTE.outline);
        pb.fillEllipse(stem.x + f.dx, stem.y + f.dy, 6 * s, 3 * s, f.c);
      }
    }
    pb.setDepthMode(false);
  }
}

export function drawCeilingFan(pb, i, j, z, timeSec, phase = 0) {
  const s = SCALE_REF;
  const mount = gridToScreen(i, j, z);
  const beamA = gridToScreen(Math.max(0, i - 4), j, z + 5);
  const beamB = gridToScreen(Math.min(40, i + 4), j, z + 5);
  pb.drawCapsuleLine(beamA.x, beamA.y, beamB.x, beamB.y, s, PALETTE.deskWalnut.outline);
  pb.drawLine(beamA.x, beamA.y + s, beamB.x, beamB.y + s, PALETTE.deskWalnut.left);

  pb.fillRoundedRect(mount.x - s, mount.y - 12 * s, 2.5 * s, 16 * s, 1, PALETTE.brass.outline);

  const angle = timeSec * 2.4 + phase;
  const bladeLen = 52 * s;
  const blades = [];
  for (let k = 0; k < 4; k++) {
    const a = angle + (k * Math.PI) / 2;
    blades.push({
      x: Math.cos(a) * bladeLen,
      y: Math.sin(a) * bladeLen * 0.44,
      depth: Math.sin(a),
    });
  }
  blades.sort((a, b) => a.depth - b.depth);

  for (const b of blades) {
    const ex = mount.x + b.x;
    const ey = mount.y + b.y;
    const px = -b.y * 0.14;
    const py = b.x * 0.08;
    pb.drawCapsuleLine(mount.x, mount.y, ex, ey, s, PALETTE.deskOak.outline);
    pb.drawLine(mount.x + px, mount.y + py, ex + px * 1.4, ey + py * 1.4, PALETTE.deskOak.outline);
    pb.drawLine(mount.x - px, mount.y - py, ex - px * 1.4, ey - py * 1.4, PALETTE.deskOak.outline);
    pb.drawCapsuleLine(mount.x, mount.y, ex, ey, 0.7 * s, b.depth < 0 ? PALETTE.deskOak.left : PALETTE.deskOak.topHi);
    pb.fillEllipse(ex, ey, 4 * s, 2 * s, PALETTE.deskOak.top);
  }

  pb.fillEllipse(mount.x, mount.y, 8 * s, 5 * s, PALETTE.brass.outline);
  pb.fillEllipse(mount.x, mount.y, 6 * s, 4 * s, PALETTE.brass.left);
  pb.fillRect(mount.x - s, mount.y + s, 2.2 * s, 2.2 * s, PALETTE.lampCore);
}

/**
 * Custom-built walnut, terracotta & brass Atrium Planter Pedestal with lush greenery
 * and warm glowing brass bollard lantern framing the central Pocket Watch Studio rotunda.
 */
export function drawAtriumCornerPlinth(pb, i, j, timeSec, weather, lanternCorner = 'se', part = 'all') {
  const s = SCALE_REF;
  const wc = getWeatherColors(weather);
  const w = 0.92;
  const d = 0.92;
  const depth = i + w * 0.5 + (j + d * 0.5);
  const doStatic = part !== 'dynamic';
  const doDynamic = part !== 'static';

  if (doStatic) {
    const base = gridToScreen(i + w * 0.5, j + d * 0.5, 0);
    pb.fillDitheredShadowEllipse(base.x, base.y + 6 * s, 30 * s, 14 * s, 0.26);

    pb.setDepthMode(true, depth, null);
    pb.drawIsoBox(i, j, w, d, 0, 8, PALETTE.deskWalnut, { depth });
    pb.drawIsoBox(i - 0.04, j - 0.04, w + 0.08, d + 0.08, 8, 2, PALETTE.brass, { depth });
    pb.drawIsoBox(i + 0.14, j + 0.14, w - 0.28, d - 0.28, 10, 3, PALETTE.potTerra, { depth });

    const li = lanternCorner.includes('e') ? i + w - 0.1 : i + 0.1;
    const lj = lanternCorner.includes('s') ? j + d - 0.1 : j + 0.1;
    pb.drawIsoBox(li - 0.08, lj - 0.08, 0.16, 0.16, 10, 8, PALETTE.brass, { depth: li + lj + 0.1 });
    const lp = gridToScreen(li, lj, 19);
    pb.currentDepth = li + lj + 0.12;
    pb.fillRoundedRect(lp.x - 4 * s, lp.y - 6 * s, 8 * s, 8 * s, s, PALETTE.brass.outline);
    pb.fillRect(lp.x - 3 * s, lp.y - 5 * s, 6 * s, 6 * s, PALETTE.brass.left);
    pb.fillRect(lp.x - 2 * s, lp.y - 4 * s, 4 * s, 4 * s, PALETTE.lampCore);
    drawSmoothHalo(pb, lp.x, lp.y, 10, 6, PALETTE.lampGlow, 0.2 * wc.lampBoost);
    pb.setDepthMode(false);
  }

  if (doDynamic) {
    pb.setDepthMode(true, depth, null);
    pb.currentDepth = depth + 0.1;
    const sway = Math.round(Math.sin(timeSec * 1.4 + i * 0.7 + j * 0.3) * 1.2 * s);
    const stem = gridToScreen(i + w * 0.5, j + d * 0.5, 13);
    pb.drawCapsuleLine(stem.x, stem.y, stem.x + sway, stem.y - 20 * s, s, PALETTE.leafDeep);
    const fronds = [
      { dx: -10 * s + sway, dy: -16 * s, rx: 7 * s, ry: 4 * s, c: PALETTE.leafDark },
      { dx: 10 * s + sway, dy: -16 * s, rx: 7 * s, ry: 4 * s, c: PALETTE.leafMid },
      { dx: -4 * s + sway, dy: -26 * s, rx: 7 * s, ry: 5 * s, c: PALETTE.leafMid },
      { dx: 6 * s + sway, dy: -22 * s, rx: 6 * s, ry: 4 * s, c: PALETTE.leafLight },
      { dx: sway, dy: -30 * s, rx: 6 * s, ry: 4 * s, c: PALETTE.leafLight },
    ];
    for (const lf of fronds) {
      pb.fillEllipse(stem.x + lf.dx, stem.y + lf.dy, lf.rx, lf.ry, PALETTE.outline);
      pb.fillEllipse(stem.x + lf.dx, stem.y + lf.dy, Math.max(2 * s, lf.rx - 2 * s), Math.max(2 * s, lf.ry - 2 * s), lf.c);
    }
    pb.setDepthMode(false);
  }
}
