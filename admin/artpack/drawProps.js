import { WORLD_SCALE, gridToScreen } from './isoMath.js';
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

function drawSmoothHalo(pb, cx, cy, rx, ry, col, strength) {
  const irx = Math.round(rx * WORLD_SCALE);
  const iry = Math.round(ry * WORLD_SCALE);
  const invRxSq = 1 / (irx * irx);
  const invRySq = 1 / (iry * iry);
  for (let dy = -iry; dy <= iry; dy++) {
    const ny2 = dy * dy * invRySq;
    for (let dx = -irx; dx <= irx; dx++) {
      const d2 = dx * dx * invRxSq + ny2;
      if (d2 < 1) {
        const falloff = (1 - d2) * (1 - d2 * 0.35);
        pb.addGlowPixel(cx + dx, cy + dy, col, strength * falloff);
      }
    }
  }
}

/**
 * 2x HD isometric swivel chair with 5-star caster base, armrests, and stitched backrest.
 */
export function drawOfficeChair(pb, col, row, facing, seatRamp, overrideDepth = null) {
  const base = gridToScreen(col, row, 0);
  pb.fillDitheredShadowEllipse(base.x, base.y + 2, 14, 8, 0.28);

  const depth = overrideDepth ?? col + row - 0.15;
  pb.setDepthMode(true, depth, depth);

  // 5-star brushed metal base & casters
  pb.drawLine(base.x - 9, base.y + 2, base.x + 9, base.y - 2, PALETTE.charcoalMetal.outline);
  pb.drawLine(base.x - 9, base.y - 2, base.x + 9, base.y + 2, PALETTE.charcoalMetal.outline);
  pb.drawLine(base.x - 8, base.y + 1, base.x + 8, base.y - 2, PALETTE.charcoalMetal.top);
  pb.fillRect(base.x - 10, base.y + 2, 3, 2, PALETTE.outline);
  pb.fillRect(base.x + 7, base.y - 3, 3, 2, PALETTE.outline);
  pb.fillRect(base.x - 2, base.y - 12, 4, 12, PALETTE.charcoalMetal.left);
  pb.fillRect(base.x - 1, base.y - 12, 2, 11, PALETTE.charcoalMetal.topHi);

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
 * Draws a rich, high-detail 2x isometric workstation with:
 * - Drawer pedestal, carved pulls, coiled power cable
 * - Stitched felt blotter pad + mechanical keyboard with individual keycaps + mouse
 * - Crisp animated monitor with UI windows & clean frame edge sticky notes
 * - Steaming espresso mug on cork coaster + multi-pencil cup + brass architect lamp
 * - Worker's unique 2x detailed signature desk item
 */
export function drawWorkerDesk(pb, w, workerState, timeSec, weather) {
  const isFrontLeft = w.orientation === 'frontLeft';
  const i0 = w.deskI;
  const j0 = w.deskJ;
  const dw = w.deskW;
  const dd = w.deskD;
  const zTop = 12;
  const active = workerState === 'working';
  const asleep = workerState === 'asleep';

  const mid = gridToScreen(i0 + dw * 0.5, j0 + dd * 0.5, 0);
  pb.fillDitheredShadowEllipse(mid.x, mid.y + 6, 48, 22, 0.28);

  pb.setDepthMode(true, i0 + dw * 0.5 + (j0 + dd * 0.5), null);

  if (isFrontLeft) {
    pb.drawIsoBox(i0 + 0.06, j0 + 0.06, 0.14, 0.14, 0, zTop - 2, PALETTE.charcoalMetal);
    pb.drawIsoBox(i0 + 0.06, j0 + dd - 0.18, 0.14, 0.14, 0, zTop - 2, PALETTE.charcoalMetal);
    pb.drawIsoBox(i0 + dw - 0.5, j0 + 0.06, 0.44, dd - 0.12, 0, zTop - 2, w.deskRamp);

    const cabA = gridToScreen(i0 + 0.42, j0 + 0.5, zTop - 2);
    const cabB = gridToScreen(i0 + 0.48, j0 + 0.5, 4);
    pb.currentDepth = i0 + 0.45 + (j0 + 0.5);
    pb.drawLine(cabA.x, cabA.y, cabB.x, cabB.y, PALETTE.outline);
    pb.drawLine(cabA.x + 1, cabA.y, cabB.x + 1, cabB.y, PALETTE.charcoalMetal.left);

    pb.drawIsoBox(i0, j0, dw, dd, zTop - 2, 3, w.deskRamp);

    // Drawer front bevels & brass pulls
    pb.currentDepth = i0 + dw - 0.28 + (j0 + dd);
    const dp1 = gridToScreen(i0 + dw - 0.28, j0 + dd - 0.05, 7);
    const dp2 = gridToScreen(i0 + dw - 0.28, j0 + dd - 0.05, 3);
    pb.fillRect(dp1.x - 3, dp1.y - 1, 6, 2, PALETTE.brass.outline);
    pb.fillRect(dp1.x - 2, dp1.y, 4, 1, PALETTE.brass.topHi);
    pb.fillRect(dp2.x - 3, dp2.y - 1, 6, 2, PALETTE.brass.outline);
    pb.fillRect(dp2.x - 2, dp2.y, 4, 1, PALETTE.brass.topHi);

    // Felt desk blotter pad with fine stitch border
    pb.drawIsoBox(i0 + 0.58, j0 + 0.14, 0.72, 0.34, zTop + 1, 0, PALETTE.blotterFelt, {
      outline: false,
      topHighlight: false,
    });
    const blP = gridToScreen(i0 + 0.94, j0 + 0.47, zTop + 1);
    pb.currentDepth = i0 + 0.94 + (j0 + 0.47);
    pb.drawLine(blP.x - 10, blP.y - 5, blP.x + 10, blP.y + 5, BLOTTER_STITCH);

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
      asleep
    );

    // Sculpted mechanical keyboard with 3 keycap rows
    pb.drawIsoBox(i0 + 0.66, j0 + 0.2, 0.44, 0.18, zTop + 1, 1, PALETTE.creamMetal);
    pb.currentDepth = i0 + 0.88 + (j0 + 0.38);
    const kb = gridToScreen(i0 + 0.88, j0 + 0.29, zTop + 2);
    for (let k = -6; k <= 6; k += 3) {
      pb.setPixel(kb.x + k, kb.y + Math.round(k * 0.5) - 1, PALETTE.charcoalMetal.left);
      pb.setPixel(kb.x + k, kb.y + Math.round(k * 0.5) + 1, PALETTE.paperWhite);
    }

    // Mouse + wire
    pb.currentDepth = i0 + 1.18 + (j0 + 0.28);
    const mp = gridToScreen(i0 + 1.18, j0 + 0.28, zTop + 1);
    pb.fillRect(mp.x - 3, mp.y - 2, 6, 4, PALETTE.outline);
    pb.fillRect(mp.x - 2, mp.y - 1, 4, 2, PALETTE.charcoalMetal.topHi);
    pb.setPixel(mp.x - 1, mp.y - 1, PALETTE.screenGlowA);
    pb.drawLine(mp.x, mp.y - 3, mp.x - 6, mp.y - 7, PALETTE.outline);

    // Handwritten note sheet with pen & sticky tab
    pb.currentDepth = i0 + 1.32 + (j0 + 0.56);
    const paper = gridToScreen(i0 + 1.32, j0 + 0.56, zTop + 1);
    pb.fillRect(paper.x - 6, paper.y - 3, 11, 7, PALETTE.paperShade);
    pb.fillRect(paper.x - 5, paper.y - 2, 9, 5, PALETTE.paperWhite);
    pb.drawLine(paper.x - 3, paper.y - 1, paper.x + 2, paper.y - 1, PALETTE.charcoalMetal.left);
    pb.drawLine(paper.x - 3, paper.y + 1, paper.x + 1, paper.y + 1, PALETTE.charcoalMetal.left);
    pb.fillRect(paper.x - 3, paper.y - 2, 3, 2, PALETTE.stickyPink);

    drawPencilCup(pb, i0 + 1.58, j0 + 0.4, zTop + 1);

    // Cork coaster + mug
    pb.currentDepth = i0 + 1.54 + (j0 + 0.62);
    const cst = gridToScreen(i0 + 1.54, j0 + 0.62, zTop + 1);
    pb.fillEllipse(cst.x, cst.y, 6, 3, PALETTE.deskWalnut.outline);
    pb.fillEllipse(cst.x, cst.y, 5, 2, PALETTE.deskOak.left);
    drawSteamingMug(pb, i0 + 1.54, j0 + 0.62, zTop + 1, w.mugColor, timeSec, i0 * 0.17);
    drawDeskLamp(pb, i0 + 1.66, j0 + 0.24, zTop + 1, weather);
    drawSignatureDeskItem(pb, w.deskItem, i0 + 0.92, j0 + 0.58, zTop + 1, timeSec, active);
  } else {
    pb.drawIsoBox(i0 + 0.06, j0 + 0.06, dw - 0.12, 0.44, 0, zTop - 2, PALETTE.charcoalMetal);
    pb.drawIsoBox(i0 + 0.06, j0 + dd - 0.18, 0.14, 0.14, 0, zTop - 2, PALETTE.charcoalMetal);
    pb.drawIsoBox(i0 + dw - 0.18, j0 + dd - 0.18, 0.14, 0.14, 0, zTop - 2, PALETTE.charcoalMetal);
    pb.drawIsoBox(i0, j0, dw, dd, zTop - 2, 3, w.deskRamp);

    pb.drawIsoBox(i0 + 0.12, j0 + 0.68, 0.34, 0.72, zTop + 1, 0, PALETTE.blotterFelt, {
      outline: false,
      topHighlight: false,
    });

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
      asleep
    );

    pb.drawIsoBox(i0 + 0.18, j0 + 0.78, 0.2, 0.44, zTop + 1, 1, PALETTE.charcoalMetal);
    drawStudioSpeaker(pb, i0 + 0.66, j0 + 0.56, zTop + 1, timeSec, 0);
    drawStudioSpeaker(pb, i0 + 0.66, j0 + 1.65, zTop + 1, timeSec, 1);
    drawSteamingMug(pb, i0 + 0.58, j0 + 1.4, zTop + 1, w.mugColor, timeSec, 0.42);
    drawDeskLamp(pb, i0 + 0.22, j0 + 1.64, zTop + 1, weather);
    drawSignatureDeskItem(pb, w.deskItem, i0 + 0.55, j0 + 1.06, zTop + 1, timeSec, active);
  }

  pb.setDepthMode(false);
}

function drawPencilCup(pb, i, j, z) {
  pb.currentDepth = i + j;
  const p = gridToScreen(i, j, z);
  pb.fillRect(p.x - 3, p.y - 6, 6, 7, PALETTE.charcoalMetal.outline);
  pb.fillRect(p.x - 2, p.y - 5, 4, 5, PALETTE.sofaTeal.left);
  pb.fillRect(p.x - 2, p.y - 5, 2, 5, PALETTE.sofaTeal.top);
  pb.drawLine(p.x - 2, p.y - 6, p.x - 3, p.y - 10, PALETTE.screenCoral);
  pb.drawLine(p.x, p.y - 6, p.x, p.y - 11, PALETTE.stickyYellow);
  pb.drawLine(p.x + 2, p.y - 6, p.x + 3, p.y - 9, PALETTE.screenGlowA);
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
  asleep
) {
  const wc = getWeatherColors(weather);
  const glowBoost = asleep ? 0.3 : wc.lampBoost * 1.1;

  pb.drawIsoBox(i - 0.1, j - 0.1, 0.2, 0.2, zDesk, 1, PALETTE.charcoalMetal);
  pb.drawIsoBox(i - 0.04, j - 0.04, 0.08, 0.08, zDesk + 1, 3, PALETTE.charcoalMetal);

  const zScreen = zDesk + 4;
  if (orientation === 'faceRow') {
    const i0 = i - widthCols * 0.5;
    pb.drawIsoBox(i0, j - 0.06, widthCols, 0.12, zScreen, heightPx, PALETTE.screenBezel);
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

    // Subtle tiny power LED tucked in bottom corner of bezel
    pb.currentDepth = i0 + widthCols + j + 0.08;
    const led = gridToScreen(i0 + widthCols - 0.08, j + 0.07, zScreen + 0.7);
    pb.setPixel(led.x, led.y, Math.sin(timeSec * 3.6 + i) > 0 ? PALETTE.screenMint : PALETTE.screenCoral);
  } else {
    const j0 = j - widthCols * 0.5;
    pb.drawIsoBox(i - 0.06, j0, 0.12, widthCols, zScreen, heightPx, PALETTE.screenBezel);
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

    // Tiny edge sticky note tucked cleanly on outer top-right bezel corner + hairline power LED
    pb.currentDepth = i + 0.08 + (j0 + widthCols);
    const note = gridToScreen(i + 0.07, j0 + widthCols - 0.02, zScreen + heightPx - 1.5);
    pb.fillRect(note.x, note.y, 3, 3, PALETTE.stickyYellow);
    pb.fillRect(note.x + 1, note.y + 3, 2, 2, PALETTE.stickyPink);
    const led = gridToScreen(i + 0.07, j0 + 0.06, zScreen + 0.7);
    pb.setPixel(led.x, led.y, Math.sin(timeSec * 3.6 + i) > 0 ? PALETTE.screenMint : PALETTE.screenCoral);
  }
}

function sampleScreenPixel(type, u, hr, timeSec, active, asleep, _px, py) {
  if (asleep) {
    const sx = 0.5 + Math.sin(timeSec * 0.9) * 0.28;
    const sy = 0.5 + Math.cos(timeSec * 0.7) * 0.24;
    if (Math.hypot(u - sx, hr - sy) < 0.11) return PALETTE.screenGlowA;
    return PALETTE.screenDark;
  }

  // Soft 2x scanline shimmer without noisy dithering
  const shimmer = (py + Math.floor(timeSec * 7)) % 8 === 0;

  if (type === 'timeline') {
    const playhead = (timeSec * (active ? 0.3 : 0.08)) % 1;
    if (Math.abs(u - playhead) < 0.032) return PALETTE.screenCoral;
    if (hr > 0.48) {
      if (Math.hypot(u - 0.5, hr - 0.72) < 0.14) return PALETTE.screenGlowB;
      return (py & 1) === 0 ? GLOW_HALO_STEP : PALETTE.screenDark;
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
    // Crisply drawn 3D wireframe cube + sidebar palette on dark viewport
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
  pb.currentDepth = i + j + 0.05;
  const p = gridToScreen(i, j, z);
  const x = p.x;
  const y = p.y;

  switch (item) {
    case 'bellPhone':
      pb.fillRect(x - 8, y - 5, 8, 6, PALETTE.charcoalMetal.outline);
      pb.fillRect(x - 7, y - 4, 6, 4, PALETTE.charcoalMetal.left);
      pb.fillRect(x - 6, y - 4, 3, 2, PALETTE.screenMint);
      pb.fillEllipse(x + 5, y - 3, 4, 3, PALETTE.brass.outline);
      pb.fillEllipse(x + 5, y - 3, 3, 2, PALETTE.brass.topHi);
      pb.setPixel(x + 5, y - 5, PALETTE.lampCore);
      break;
    case 'folders':
      pb.fillRect(x - 6, y - 6, 12, 6, PALETTE.outline);
      pb.fillRect(x - 5, y - 5, 10, 4, PALETTE.screenCoral);
      pb.fillRect(x - 4, y - 8, 10, 4, PALETTE.stickyYellow);
      pb.fillRect(x - 3, y - 10, 8, 2, PALETTE.paperWhite);
      break;
    case 'tabletGlobe':
      pb.drawLine(x, y, x, y - 3, PALETTE.brass.left);
      pb.fillRect(x - 3, y, 6, 2, PALETTE.brass.outline);
      pb.fillEllipse(x, y - 6, 6, 6, PALETTE.outline);
      pb.fillEllipse(x, y - 6, 5, 5, PALETTE.screenGlowA);
      pb.fillEllipse(x + (Math.sin(timeSec * 2) > 0 ? 2 : -2), y - 6, 2, 3, PALETTE.leafMid);
      pb.setPixel(x - 2, y - 9, PALETTE.glassHighlight);
      break;
    case 'magnifier':
      pb.drawLine(x - 6, y, x + 2, y - 8, PALETTE.brass.outline);
      pb.drawLine(x - 5, y, x + 3, y - 8, PALETTE.brass.left);
      pb.fillEllipse(x + 4, y - 10, 4, 4, PALETTE.brass.outline);
      pb.fillEllipse(x + 4, y - 10, 3, 3, PALETTE.glassHighlight);
      break;
    case 'scannerReels':
      pb.fillRect(x - 7, y - 5, 14, 5, PALETTE.charcoalMetal.outline);
      pb.fillEllipse(x - 4, y - 4, 4, 3, PALETTE.charcoalMetal.topHi);
      pb.setPixel(x - 4, y - 4, PALETTE.paperWhite);
      pb.fillEllipse(x + 4, y - 4, 4, 3, PALETTE.charcoalMetal.topHi);
      pb.fillRect(x + 3, y - 4, 2, 2, active && Math.sin(timeSec * 8) > 0 ? PALETTE.screenCoral : PALETTE.paperWhite);
      break;
    case 'labelGun':
      pb.fillRect(x - 6, y - 6, 8, 5, PALETTE.outline);
      pb.fillRect(x - 5, y - 5, 6, 3, PALETTE.sofaMustard.top);
      pb.fillRect(x + 2, y - 4, 6, 3, PALETTE.paperWhite);
      break;
    case 'newtonsCradle': {
      pb.drawLine(x - 6, y - 10, x + 6, y - 10, PALETTE.brass.topHi);
      pb.drawLine(x - 6, y, x - 6, y - 10, PALETTE.brass.left);
      pb.drawLine(x + 6, y, x + 6, y - 10, PALETTE.brass.left);
      const swing = Math.round(Math.sin(timeSec * 4.5) * 4);
      pb.fillEllipse(x - 4 + (swing < 0 ? swing : 0), y - 4, 1.5, 1.5, PALETTE.paperWhite);
      pb.fillEllipse(x, y - 4, 1.5, 1.5, PALETTE.paperWhite);
      pb.fillEllipse(x + 4 + (swing > 0 ? swing : 0), y - 4, 1.5, 1.5, PALETTE.paperWhite);
      break;
    }
    case 'trophy':
      pb.fillRect(x - 3, y - 2, 6, 3, PALETTE.deskWalnut.outline);
      pb.fillRect(x - 1, y - 5, 2, 3, PALETTE.brass.left);
      pb.fillRect(x - 4, y - 10, 8, 6, PALETTE.brass.outline);
      pb.fillRect(x - 3, y - 9, 6, 4, PALETTE.brass.topHi);
      pb.setPixel(x - 5, y - 8, PALETTE.brass.top);
      pb.setPixel(x + 4, y - 8, PALETTE.brass.top);
      break;
    case 'hourglass':
      pb.fillRect(x - 4, y - 10, 8, 2, PALETTE.brass.topHi);
      pb.fillRect(x - 4, y - 2, 8, 2, PALETTE.brass.topHi);
      pb.fillRect(x - 2, y - 8, 4, 6, PALETTE.glassPane);
      pb.fillRect(x - 1, y - 4, 2, 2, PALETTE.stickyYellow);
      pb.setPixel(x, y - 5, PALETTE.lampCore);
      break;
    case 'cactus':
      pb.fillRect(x - 4, y - 4, 8, 5, PALETTE.potTerra.outline);
      pb.fillRect(x - 3, y - 3, 6, 3, PALETTE.potTerra.left);
      pb.fillRect(x - 2, y - 12, 4, 8, PALETTE.leafMid);
      pb.fillRect(x - 4, y - 9, 2, 3, PALETTE.leafLight);
      pb.fillRect(x + 2, y - 10, 2, 4, PALETTE.leafDark);
      break;
    case 'typewriter':
      pb.fillRect(x - 8, y - 6, 15, 7, PALETTE.outline);
      pb.fillRect(x - 7, y - 5, 13, 5, PALETTE.screenMint);
      pb.fillRect(x - 5, y - 3, 9, 2, PALETTE.charcoalMetal.left);
      pb.fillRect(x - 4, y - 10, 7, 5, PALETTE.paperWhite);
      pb.drawLine(x - 3, y - 8, x + 1, y - 8, PALETTE.outline);
      break;
    case 'lavaLamp': {
      pb.fillRect(x - 3, y - 14, 6, 14, PALETTE.outline);
      pb.fillRect(x - 2, y - 12, 4, 10, PALETTE.screenDark);
      const by = Math.round(Math.sin(timeSec * 2.2) * 3);
      pb.fillEllipse(x, y - 8 + by, 1.5, 1.5, PALETTE.screenCoral);
      pb.fillEllipse(x, y - 4 - by, 1.5, 1.5, PALETTE.screenAmber);
      drawSmoothHalo(pb, x, y - 8, 5, 4, PALETTE.screenCoral, 0.14);
      break;
    }
    case 'shibaPlush':
      pb.fillRect(x - 4, y - 8, 8, 8, PALETTE.sofaMustard.top);
      pb.fillRect(x - 4, y - 10, 2, 2, PALETTE.sofaMustard.topHi);
      pb.fillRect(x + 2, y - 10, 2, 2, PALETTE.sofaMustard.topHi);
      pb.fillRect(x - 2, y - 4, 4, 3, PALETTE.paperWhite);
      pb.setPixel(x - 1, y - 6, PALETTE.outline);
      pb.setPixel(x + 1, y - 6, PALETTE.outline);
      break;
    case 'midiKeys':
      pb.fillRect(x - 8, y - 4, 16, 5, PALETTE.charcoalMetal.outline);
      pb.fillRect(x - 7, y - 2, 14, 2, PALETTE.paperWhite);
      for (let k = -5; k <= 5; k += 2) {
        pb.fillRect(x + k, y - 3, 1, 2, PALETTE.outline);
      }
      break;
    case 'penTablet':
      pb.fillRect(x - 8, y - 4, 16, 5, PALETTE.charcoalMetal.outline);
      pb.fillRect(x - 7, y - 3, 14, 3, PALETTE.screenDark);
      pb.drawLine(x - 3, y - 2, x + 3, y - 1, PALETTE.screenGlowA);
      break;
    case 'waveform':
      pb.fillRect(x - 6, y - 8, 11, 8, PALETTE.charcoalMetal.outline);
      pb.fillRect(x - 5, y - 7, 9, 6, PALETTE.charcoalMetal.left);
      pb.fillRect(x - 4, y - 6, 3, 2, PALETTE.paperWhite);
      pb.fillRect(x + 1, y - 6, 2, 2, PALETTE.paperWhite);
      break;
    case 'wireframe3d':
      pb.fillRect(x - 4, y - 6, 8, 6, PALETTE.charcoalMetal.left);
      pb.fillEllipse(x, y - 9, 3, 2, PALETTE.screenGlowB);
      pb.setPixel(x, y - 9, PALETTE.paperWhite);
      break;
    case 'markerJar':
      pb.fillRect(x - 4, y - 6, 8, 6, PALETTE.potCream.outline);
      pb.fillRect(x - 3, y - 5, 6, 4, PALETTE.potCream.left);
      pb.drawLine(x - 2, y - 6, x - 3, y - 10, PALETTE.screenCoral);
      pb.drawLine(x, y - 6, x, y - 11, PALETTE.screenGlowA);
      pb.drawLine(x + 2, y - 6, x + 3, y - 9, PALETTE.stickyYellow);
      break;
    case 'boomMic':
      pb.drawLine(x - 4, y, x + 2, y - 12, PALETTE.charcoalMetal.outline);
      pb.fillRect(x + 2, y - 14, 4, 4, PALETTE.charcoalMetal.topHi);
      pb.setPixel(x + 3, y - 13, PALETTE.screenCoral);
      break;
    case 'proofScale':
      pb.fillRect(x - 6, y - 4, 12, 5, PALETTE.creamMetal.left);
      pb.fillRect(x - 4, y - 3, 8, 2, PALETTE.screenMint);
      break;
    case 'tapeParcel':
      pb.fillRect(x - 6, y - 8, 12, 8, PALETTE.cardboard.outline);
      pb.fillRect(x - 5, y - 7, 10, 6, PALETTE.cardboard.left);
      pb.fillRect(x - 5, y - 5, 10, 2, PALETTE.stickyYellow);
      break;
    case 'pourOver':
      pb.fillRect(x - 4, y - 8, 8, 8, PALETTE.glassPane);
      pb.fillRect(x - 3, y - 4, 6, 4, PALETTE.coffeeDark);
      pb.fillRect(x - 2, y - 10, 4, 2, PALETTE.potCream.topHi);
      break;
    case 'bonsai':
      pb.fillRect(x - 6, y - 4, 10, 4, PALETTE.potTerra.outline);
      pb.drawLine(x - 2, y - 4, x, y - 10, PALETTE.deskWalnut.left);
      pb.fillEllipse(x + 2, y - 12, 6, 4, PALETTE.leafMid);
      pb.fillEllipse(x, y - 14, 3, 2, PALETTE.leafLight);
      break;
    default:
      break;
  }
}

export function drawSteamingMug(pb, i, j, z, mugColor, timeSec, phaseOffset = 0) {
  pb.currentDepth = i + j;
  const p = gridToScreen(i, j, z);
  const rimShade = mixRgb(mugColor, PALETTE.outline, 0.22);

  // Curved ceramic mug body + handle + dark espresso crema + rising steam curls
  pb.fillRect(p.x - 4, p.y - 6, 8, 7, PALETTE.outline);
  pb.fillRect(p.x - 3, p.y - 5, 4, 5, mugColor);
  pb.fillRect(p.x + 1, p.y - 5, 2, 5, rimShade);
  pb.fillRect(p.x - 3, p.y - 6, 6, 2, PALETTE.coffeeDark);
  pb.fillRect(p.x - 2, p.y - 6, 3, 1, COFFEE_CREMA);
  // Curved ear handle
  pb.fillRect(p.x + 4, p.y - 4, 2, 3, PALETTE.outline);
  pb.setPixel(p.x + 4, p.y - 3, mugColor);

  for (let k = 0; k < 4; k++) {
    const cycle = (timeSec * 0.9 + phaseOffset + k * 0.25) % 1;
    const sx = p.x - 1 + Math.round(Math.sin(timeSec * 3 + k * 2) * 2);
    const sy = p.y - 8 - Math.round(cycle * 14);
    const alpha = (1 - cycle) * 0.7;
    if (alpha > 0.12) {
      pb.blendPixel(sx, sy, PALETTE.coffeeSteam, alpha);
      pb.blendPixel(sx + 1, sy, PALETTE.coffeeSteam, alpha * 0.7);
    }
  }
}

function drawDeskLamp(pb, i, j, zDesk, weather) {
  const wc = getWeatherColors(weather);
  pb.currentDepth = i + j;
  const base = gridToScreen(i, j, zDesk);
  drawSmoothHalo(pb, base.x + 2, base.y + 2, 11, 6, PALETTE.lampGlow, 0.22 * wc.lampBoost);
  drawSmoothHalo(pb, base.x + 4, base.y - 12, 5, 4, PALETTE.lampCore, 0.16 * wc.lampBoost);

  pb.fillRect(base.x - 4, base.y - 2, 8, 3, PALETTE.brass.outline);
  pb.fillRect(base.x - 3, base.y - 1, 6, 1, PALETTE.brass.topHi);
  pb.drawLine(base.x, base.y - 2, base.x - 2, base.y - 12, PALETTE.brass.left);
  pb.drawLine(base.x - 2, base.y - 12, base.x + 4, base.y - 18, PALETTE.brass.top);
  pb.fillRect(base.x + 2, base.y - 19, 6, 4, PALETTE.brass.outline);
  pb.fillRect(base.x + 3, base.y - 18, 4, 2, PALETTE.brass.topHi);
  pb.fillRect(base.x + 3, base.y - 15, 3, 2, PALETTE.lampCore);
}

function drawStudioSpeaker(pb, i, j, z, timeSec, idx) {
  pb.drawIsoBox(i - 0.12, j - 0.12, 0.24, 0.24, z, 7, PALETTE.charcoalMetal);
  pb.currentDepth = i + j;
  const face = gridToScreen(i + 0.12, j, z + 4);
  pb.fillEllipse(face.x - 2, face.y, 4, 4, PALETTE.outline);
  pb.fillEllipse(face.x - 2, face.y, 2, 2, PALETTE.brass.left);
  const blink = Math.sin(timeSec * 2.6 + idx * 1.5) > -0.25;
  pb.fillRect(face.x - 3, face.y + 6, 2, 2, blink ? PALETTE.screenMint : PALETTE.screenDark);
}

/**
 * Break Room Espresso & Pastry Bar
 */
export function drawEspressoBar(pb, timeSec, weather) {
  const wc = getWeatherColors(weather);
  const i0 = 32.2;
  const j0 = 16.65;
  const w = 3.2;
  const d = 0.85;
  const zTop = 14;

  const mid = gridToScreen(i0 + w * 0.5, j0 + d * 0.5, 0);
  pb.fillDitheredShadowEllipse(mid.x, mid.y + 6, 56, 24, 0.26);

  pb.setDepthMode(true, i0 + w * 0.5 + (j0 + d * 0.5), null);
  pb.drawIsoBox(i0 + 0.06, j0 + 0.06, w - 0.12, d - 0.12, 0, zTop - 2, PALETTE.sofaTeal);
  pb.drawIsoBox(i0, j0, w, d, zTop - 2, 3, PALETTE.deskBirch);

  pb.drawIsoBox(i0 + 0.4, j0 + 0.18, 0.7, 0.5, zTop + 1, 10, PALETTE.creamMetal);
  pb.drawIsoBox(i0 + 0.48, j0 + 0.24, 0.54, 0.36, zTop + 11, 2, PALETTE.charcoalMetal);
  pb.currentDepth = i0 + 0.72 + (j0 + 0.7);
  const led = gridToScreen(i0 + 0.72, j0 + 0.7, zTop + 8);
  pb.fillRect(led.x - 1, led.y - 1, 2, 2, Math.sin(timeSec * 3.8) > 0 ? PALETTE.screenCoral : PALETTE.screenAmber);
  drawSmoothHalo(pb, led.x, led.y + 4, 6, 4, PALETTE.lampGlow, 0.15 * wc.lampBoost);

  for (let k = 0; k < 4; k++) {
    const cyc = (timeSec * 0.75 + k * 0.25) % 1;
    const sp = gridToScreen(i0 + 0.85, j0 + 0.65, zTop + 6 + cyc * 11);
    const sx = sp.x + Math.round(Math.sin(timeSec * 2.5 + k) * 2);
    pb.blendPixel(sx, sp.y, PALETTE.coffeeSteam, (1 - cyc) * 0.65);
    pb.blendPixel(sx + 1, sp.y, PALETTE.coffeeSteam, (1 - cyc) * 0.45);
  }

  pb.currentDepth = i0 + 1.4 + (j0 + 0.48);
  const dome = gridToScreen(i0 + 1.4, j0 + 0.48, zTop + 1);
  pb.fillEllipse(dome.x, dome.y - 6, 8, 6, PALETTE.glassPane);
  pb.fillRect(dome.x - 4, dome.y - 4, 8, 4, PALETTE.sofaMustard.topHi);
  pb.fillRect(dome.x - 5, dome.y - 9, 3, 2, PALETTE.glassHighlight);

  drawSteamingMug(pb, i0 + 1.88, j0 + 0.52, zTop + 1, PALETTE.mugTeal, timeSec, 0.65);
  pb.drawIsoBox(i0 + 2.35, j0 + 0.25, 0.35, 0.35, zTop + 1, 6, PALETTE.potCream);
  pb.drawIsoBox(i0 + 2.4, j0 + 0.3, 0.25, 0.25, zTop + 7, 2, PALETTE.deskOak);
  pb.setDepthMode(false);
}

/**
 * Spinning 2x Vinyl Record Player in Break Room lounge
 */
export function drawVinylTurntable(pb, i, j, timeSec) {
  const base = gridToScreen(i, j, 0);
  pb.fillDitheredShadowEllipse(base.x, base.y + 4, 16, 8, 0.24);
  pb.setDepthMode(true, i + j, null);
  pb.drawIsoBox(i - 0.35, j - 0.35, 0.7, 0.7, 0, 10, PALETTE.deskWalnut);
  pb.drawIsoBox(i - 0.28, j - 0.28, 0.56, 0.56, 10, 2, PALETTE.creamMetal);
  pb.currentDepth = i + j;
  const top = gridToScreen(i, j, 12);
  pb.fillEllipse(top.x, top.y, 9, 5, PALETTE.charcoalMetal.outline);
  pb.fillEllipse(top.x, top.y, 6, 3, VINYL_GROOVE);
  pb.fillEllipse(top.x, top.y, 2, 1, PALETTE.screenCoral);
  pb.drawLine(top.x + 8, top.y - 2, top.x + 3, top.y + 1, PALETTE.brass.topHi);
  pb.setPixel(top.x + (Math.sin(timeSec * 6) > 0 ? 3 : -3), top.y, PALETTE.paperWhite);
  pb.setDepthMode(false);

  const cyc = (timeSec * 0.45) % 1;
  const ny = top.y - 10 - Math.round(cyc * 20);
  const nx = top.x + Math.round(Math.sin(timeSec * 3) * 4);
  const alpha = Math.sin(cyc * Math.PI) * 0.85;
  pb.blendPixel(nx, ny, PALETTE.lampCore, alpha);
  pb.blendPixel(nx, ny - 1, PALETTE.lampCore, alpha);
  pb.blendPixel(nx + 1, ny - 2, PALETTE.lampCore, alpha);
  pb.blendPixel(nx + 1, ny - 3, PALETTE.lampCore, alpha);
}

/**
 * Twinkling warm bistro string lights along department dividers
 */
export function drawStringLights(pb, timeSec, weather) {
  const wc = getWeatherColors(weather);
  const spans = [
    { i0: 0.5, j0: 16.25, i1: 12.2, j1: 16.25, z: 27 },
    { i0: 31.7, j0: 16.25, i1: 39.4, j1: 16.25, z: 27 },
  ];

  for (const s of spans) {
    const pA = gridToScreen(s.i0, s.j0, s.z);
    const pB = gridToScreen(s.i1, s.j1, s.z);
    pb.setDepthMode(true, (s.i0 + s.i1) * 0.5 + s.j0, null);
    pb.drawLine(pA.x, pA.y, pB.x, pB.y, PALETTE.outlineSoft);
    const bulbs = 7;
    for (let k = 1; k < bulbs; k++) {
      const t = k / bulbs;
      const bi = s.i0 + (s.i1 - s.i0) * t;
      const bj = s.j0 + (s.j1 - s.j0) * t;
      const sag = Math.sin(t * Math.PI) * 3;
      const bp = gridToScreen(bi, bj, s.z - sag);
      const twinkle = 0.7 + 0.3 * Math.sin(timeSec * 2.8 + k * 1.4);
      pb.currentDepth = bi + bj;
      pb.fillEllipse(bp.x, bp.y + 2, 1.5, 1.5, twinkle > 0.75 ? PALETTE.lampCore : PALETTE.fairyWarm);
      drawSmoothHalo(pb, bp.x, bp.y + 2, 4, 3, PALETTE.lampGlow, 0.16 * wc.lampBoost * twinkle);
    }
    pb.setDepthMode(false);
  }
}

export function drawRenderServer(pb, i, j, timeSec, weather) {
  const wc = getWeatherColors(weather);
  const base = gridToScreen(i + 0.3, j + 0.3, 0);
  pb.fillDitheredShadowEllipse(base.x, base.y + 4, 24, 12, 0.26);
  pb.setDepthMode(true, i + j + 0.5, null);
  pb.drawIsoBox(i, j, 0.65, 0.65, 0, 22, PALETTE.charcoalMetal);
  pb.currentDepth = i + 0.65 + j + 0.22;
  for (let k = 0; k < 5; k++) {
    const p = gridToScreen(i + 0.65, j + 0.22, 4 + k * 3.5);
    pb.drawLine(p.x, p.y, p.x - 8, p.y + 4, PALETTE.outline);
    const blink = Math.sin(timeSec * (4.5 + k * 1.6) + k) > 0.1;
    const ledCol = k === 0 ? PALETTE.screenMint : k === 2 ? PALETTE.screenCoral : PALETTE.screenGlowA;
    pb.fillRect(p.x - 10, p.y + 4, 2, 2, blink ? ledCol : PALETTE.screenDark);
    if (blink) drawSmoothHalo(pb, p.x - 9, p.y + 5, 4, 3, ledCol, 0.1 * wc.lampBoost);
  }
  pb.setDepthMode(false);
}

export function drawStudioCameraRig(pb, i, j, timeSec, weather) {
  const wc = getWeatherColors(weather);
  const base = gridToScreen(i, j, 0);
  pb.fillDitheredShadowEllipse(base.x, base.y + 4, 20, 10, 0.25);

  pb.setDepthMode(true, i + j, i + j);
  pb.drawLine(base.x, base.y - 44, base.x - 12, base.y + 4, PALETTE.charcoalMetal.outline);
  pb.drawLine(base.x, base.y - 44, base.x + 12, base.y + 4, PALETTE.charcoalMetal.outline);
  pb.drawLine(base.x, base.y - 44, base.x, base.y + 6, PALETTE.charcoalMetal.left);
  pb.fillRect(base.x - 8, base.y - 54, 16, 10, PALETTE.charcoalMetal.outline);
  pb.fillRect(base.x - 6, base.y - 52, 12, 6, PALETTE.charcoalMetal.left);
  pb.fillRect(base.x + 6, base.y - 51, 3, 4, PALETTE.screenGlowA);
  const rec = Math.sin(timeSec * 3.5) > 0;
  pb.fillRect(base.x - 4, base.y - 52, 2, 2, rec ? PALETTE.screenCoral : PALETTE.screenDark);

  const sb = gridToScreen(i + 0.9, j - 0.6, 0);
  pb.setDepthMode(false);
  pb.fillDitheredShadowEllipse(sb.x, sb.y + 2, 14, 6, 0.22);
  pb.setDepthMode(true, i + 0.9 + (j - 0.6), i + 0.9 + (j - 0.6));
  pb.drawLine(sb.x, sb.y, sb.x, sb.y - 52, PALETTE.charcoalMetal.outline);
  pb.drawLine(sb.x + 1, sb.y, sb.x + 1, sb.y - 52, PALETTE.charcoalMetal.left);
  pb.fillRect(sb.x - 10, sb.y - 62, 18, 14, PALETTE.charcoalMetal.outline);
  pb.fillRect(sb.x - 8, sb.y - 60, 14, 10, PALETTE.paperWhite);
  pb.setDepthMode(false);
  drawSmoothHalo(pb, sb.x - 12, sb.y - 24, 16, 12, PALETTE.lampCore, 0.11 * wc.lampBoost);
}

export function drawFloorPlant(pb, i, j, variant, timeSec) {
  const base = gridToScreen(i, j, 0);
  pb.fillDitheredShadowEllipse(base.x, base.y + 4, 18, 10, 0.24);
  const potRamp = variant === 'monstera' ? PALETTE.potTerra : PALETTE.potCream;
  pb.setDepthMode(true, i + j, i + j);
  pb.drawIsoBox(i - 0.26, j - 0.26, 0.52, 0.52, 0, 10, potRamp);
  const sway = Math.round(Math.sin(timeSec * 1.5 + i) * 1.2);
  const stem = gridToScreen(i, j, 10);

  if (variant === 'monstera') {
    pb.drawLine(stem.x, stem.y, stem.x + sway, stem.y - 22, PALETTE.leafDeep);
    const leaves = [
      { dx: -12 + sway, dy: -22, rx: 8, ry: 5, c: PALETTE.leafDark },
      { dx: 10 + sway, dy: -20, rx: 8, ry: 5, c: PALETTE.leafMid },
      { dx: -2 + sway, dy: -32, rx: 10, ry: 6, c: PALETTE.leafMid },
      { dx: 6 + sway, dy: -26, rx: 8, ry: 5, c: PALETTE.leafLight },
    ];
    for (const lf of leaves) {
      pb.fillEllipse(stem.x + lf.dx, stem.y + lf.dy, lf.rx, lf.ry, PALETTE.outline);
      pb.fillEllipse(stem.x + lf.dx, stem.y + lf.dy, lf.rx - 2, lf.ry - 2, lf.c);
      pb.drawLine(stem.x + lf.dx - 3, stem.y + lf.dy, stem.x + lf.dx + 3, stem.y + lf.dy, PALETTE.leafDeep);
    }
  } else {
    pb.drawLine(stem.x, stem.y, stem.x, stem.y - 32, PALETTE.deskWalnut.left);
    const fronds = [
      { dx: -12 + sway, dy: -28, c: PALETTE.leafMid },
      { dx: 12 + sway, dy: -28, c: PALETTE.leafDark },
      { dx: -6 + sway, dy: -38, c: PALETTE.leafLight },
      { dx: 6 + sway, dy: -36, c: PALETTE.leafMid },
      { dx: 0 + sway, dy: -42, c: PALETTE.leafLight },
    ];
    for (const f of fronds) {
      pb.fillEllipse(stem.x + f.dx, stem.y + f.dy, 8, 5, PALETTE.outline);
      pb.fillEllipse(stem.x + f.dx, stem.y + f.dy, 6, 3, f.c);
    }
  }
  pb.setDepthMode(false);
}

export function drawCeilingFan(pb, i, j, z, timeSec, phase = 0) {
  const mount = gridToScreen(i, j, z);
  const beamA = gridToScreen(Math.max(0, i - 4), j, z + 5);
  const beamB = gridToScreen(Math.min(40, i + 4), j, z + 5);
  pb.drawLine(beamA.x, beamA.y, beamB.x, beamB.y, PALETTE.deskWalnut.outline);
  pb.drawLine(beamA.x, beamA.y + 1, beamB.x, beamB.y + 1, PALETTE.deskWalnut.left);
  pb.drawLine(beamA.x, beamA.y + 2, beamB.x, beamB.y + 2, PALETTE.deskWalnut.left);

  pb.fillRect(mount.x - 1, mount.y - 12, 2, 16, PALETTE.brass.outline);

  const angle = timeSec * 2.4 + phase;
  const bladeLen = 52;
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
    pb.drawLine(mount.x, mount.y, ex, ey, PALETTE.deskOak.outline);
    pb.drawLine(mount.x + px, mount.y + py, ex + px * 1.4, ey + py * 1.4, PALETTE.deskOak.outline);
    pb.drawLine(mount.x - px, mount.y - py, ex - px * 1.4, ey - py * 1.4, PALETTE.deskOak.outline);
    pb.drawLine(mount.x, mount.y, ex, ey, b.depth < 0 ? PALETTE.deskOak.left : PALETTE.deskOak.topHi);
    pb.fillEllipse(ex, ey, 4, 2, PALETTE.deskOak.top);
  }

  pb.fillEllipse(mount.x, mount.y, 8, 5, PALETTE.brass.outline);
  pb.fillEllipse(mount.x, mount.y, 6, 4, PALETTE.brass.left);
  pb.fillRect(mount.x - 1, mount.y + 1, 2, 2, PALETTE.lampCore);
}

/**
 * Custom-built walnut, terracotta & brass Atrium Planter Pedestal with lush greenery
 * and warm glowing brass bollard lantern framing the central Pocket Watch Studio rotunda.
 */
export function drawAtriumCornerPlinth(pb, i, j, timeSec, weather, lanternCorner = 'se') {
  const wc = getWeatherColors(weather);
  const w = 0.92;
  const d = 0.92;
  const base = gridToScreen(i + w * 0.5, j + d * 0.5, 0);
  pb.fillDitheredShadowEllipse(base.x, base.y + 6, 30, 14, 0.26);

  const depth = i + w * 0.5 + (j + d * 0.5);
  pb.setDepthMode(true, depth, null);

  pb.drawIsoBox(i, j, w, d, 0, 8, PALETTE.deskWalnut, { depth });
  pb.drawIsoBox(i - 0.04, j - 0.04, w + 0.08, d + 0.08, 8, 2, PALETTE.brass, { depth });
  pb.drawIsoBox(i + 0.14, j + 0.14, w - 0.28, d - 0.28, 10, 3, PALETTE.potTerra, { depth });

  pb.currentDepth = depth + 0.1;
  const sway = Math.round(Math.sin(timeSec * 1.4 + i * 0.7 + j * 0.3) * 1.2);
  const stem = gridToScreen(i + w * 0.5, j + d * 0.5, 13);
  pb.drawLine(stem.x, stem.y, stem.x + sway, stem.y - 20, PALETTE.leafDeep);
  const fronds = [
    { dx: -10 + sway, dy: -16, rx: 7, ry: 4, c: PALETTE.leafDark },
    { dx: 10 + sway, dy: -16, rx: 7, ry: 4, c: PALETTE.leafMid },
    { dx: -4 + sway, dy: -26, rx: 7, ry: 5, c: PALETTE.leafMid },
    { dx: 6 + sway, dy: -22, rx: 6, ry: 4, c: PALETTE.leafLight },
    { dx: 0 + sway, dy: -30, rx: 6, ry: 4, c: PALETTE.leafLight },
  ];
  for (const lf of fronds) {
    pb.fillEllipse(stem.x + lf.dx, stem.y + lf.dy, lf.rx, lf.ry, PALETTE.outline);
    pb.fillEllipse(stem.x + lf.dx, stem.y + lf.dy, Math.max(2, lf.rx - 2), Math.max(2, lf.ry - 2), lf.c);
  }

  const li = lanternCorner.includes('e') ? i + w - 0.1 : i + 0.1;
  const lj = lanternCorner.includes('s') ? j + d - 0.1 : j + 0.1;
  pb.drawIsoBox(li - 0.08, lj - 0.08, 0.16, 0.16, 10, 8, PALETTE.brass, { depth: li + lj + 0.1 });
  const lp = gridToScreen(li, lj, 19);
  pb.currentDepth = li + lj + 0.12;
  pb.fillRect(lp.x - 4, lp.y - 6, 8, 8, PALETTE.brass.outline);
  pb.fillRect(lp.x - 3, lp.y - 5, 6, 6, PALETTE.brass.left);
  pb.fillRect(lp.x - 2, lp.y - 4, 4, 4, PALETTE.lampCore);
  drawSmoothHalo(pb, lp.x, lp.y, 10, 6, PALETTE.lampGlow, 0.2 * wc.lampBoost);

  pb.setDepthMode(false);
}
