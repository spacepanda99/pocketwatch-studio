import { gridToScreen } from './isoMath.js';
import { PALETTE, getWeatherColors, mixRgb } from './palette.js';

function pxParity(x, y) {
  return (x + y) & 1;
}

/**
 * Detailed isometric swivel chair with 5-star caster base, armrests, and stitched backrest.
 */
export function drawOfficeChair(pb, col, row, facing, seatRamp, overrideDepth = null) {
  const base = gridToScreen(col, row, 0);
  pb.fillDitheredShadowEllipse(base.x, base.y + 1, 7, 4, 0.28);

  const depth = overrideDepth ?? col + row - 0.15;
  pb.setDepthMode(true, depth, depth);

  pb.drawLine(base.x - 4, base.y + 1, base.x + 4, base.y - 1, PALETTE.charcoalMetal.outline);
  pb.drawLine(base.x - 4, base.y - 1, base.x + 4, base.y + 1, PALETTE.charcoalMetal.outline);
  pb.fillRect(base.x - 1, base.y - 6, 2, 6, PALETTE.charcoalMetal.left);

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
 * Draws a rich, cluttered isometric workstation with:
 * - Drawer pedestal + brass pulls + dangling power cable
 * - Felt desk blotter pad under keyboard & mouse
 * - Glowing animated monitor with sticky notes & screen light spill
 * - Steaming mug on coaster + pencil cup + brass architect lamp with warm light pool
 * - Worker's unique signature desk item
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
  pb.fillDitheredShadowEllipse(mid.x, mid.y + 3, 24, 11, 0.28);

  pb.setDepthMode(true, i0 + dw * 0.5 + (j0 + dd * 0.5), null);

  if (isFrontLeft) {
    pb.drawIsoBox(i0 + 0.06, j0 + 0.06, 0.14, 0.14, 0, zTop - 2, PALETTE.charcoalMetal);
    pb.drawIsoBox(i0 + 0.06, j0 + dd - 0.18, 0.14, 0.14, 0, zTop - 2, PALETTE.charcoalMetal);
    pb.drawIsoBox(i0 + dw - 0.5, j0 + 0.06, 0.44, dd - 0.12, 0, zTop - 2, w.deskRamp);

    const cabA = gridToScreen(i0 + 0.42, j0 + 0.5, zTop - 2);
    const cabB = gridToScreen(i0 + 0.48, j0 + 0.5, 4);
    pb.currentDepth = i0 + 0.45 + (j0 + 0.5);
    pb.drawLine(cabA.x, cabA.y, cabB.x, cabB.y, PALETTE.outline);

    pb.drawIsoBox(i0, j0, dw, dd, zTop - 2, 3, w.deskRamp);

    pb.currentDepth = i0 + dw - 0.28 + (j0 + dd);
    const dp1 = gridToScreen(i0 + dw - 0.28, j0 + dd - 0.05, 7);
    const dp2 = gridToScreen(i0 + dw - 0.28, j0 + dd - 0.05, 3);
    pb.fillRect(dp1.x - 1, dp1.y, 3, 1, PALETTE.brass.topHi);
    pb.fillRect(dp2.x - 1, dp2.y, 3, 1, PALETTE.brass.topHi);

    // Felt desk blotter pad
    pb.drawIsoBox(i0 + 0.58, j0 + 0.14, 0.72, 0.34, zTop + 1, 0, PALETTE.blotterFelt, {
      outline: false,
      topHighlight: false,
    });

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

    pb.drawIsoBox(i0 + 0.66, j0 + 0.2, 0.44, 0.18, zTop + 1, 1, PALETTE.creamMetal);
    pb.currentDepth = i0 + 1.18 + (j0 + 0.28);
    const mp = gridToScreen(i0 + 1.18, j0 + 0.28, zTop + 1);
    pb.fillRect(mp.x - 1, mp.y - 1, 3, 2, PALETTE.charcoalMetal.left);
    pb.drawLine(mp.x, mp.y - 2, mp.x - 3, mp.y - 4, PALETTE.outline);

    pb.currentDepth = i0 + 1.32 + (j0 + 0.56);
    const paper = gridToScreen(i0 + 1.32, j0 + 0.56, zTop + 1);
    pb.fillRect(paper.x - 3, paper.y - 1, 5, 3, PALETTE.paperWhite);
    pb.setPixel(paper.x - 1, paper.y, PALETTE.stickyPink);
    drawPencilCup(pb, i0 + 1.58, j0 + 0.4, zTop + 1);

    pb.currentDepth = i0 + 1.54 + (j0 + 0.62);
    const cst = gridToScreen(i0 + 1.54, j0 + 0.62, zTop + 1);
    pb.fillRect(cst.x - 3, cst.y - 1, 6, 3, PALETTE.deskWalnut.outline);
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
  pb.fillRect(p.x - 1, p.y - 3, 3, 3, PALETTE.charcoalMetal.outline);
  pb.fillRect(p.x - 1, p.y - 2, 2, 2, PALETTE.sofaTeal.left);
  pb.setPixel(p.x - 1, p.y - 4, PALETTE.screenCoral);
  pb.setPixel(p.x + 1, p.y - 4, PALETTE.stickyYellow);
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
      i0 + 0.06,
      j + 0.07,
      widthCols - 0.12,
      zScreen + 1,
      heightPx - 2,
      (px, py, u, hr) => sampleScreenPixel(screenType, u, hr, timeSec, active, asleep, px, py)
    );
    const gC = gridToScreen(i, j + 0.28, zDesk);
    addSoftHalo(pb, gC.x, gC.y, 10, 5, PALETTE.screenGlowA, 0.14 * glowBoost);
  } else {
    const j0 = j - widthCols * 0.5;
    pb.drawIsoBox(i - 0.06, j0, 0.12, widthCols, zScreen, heightPx, PALETTE.screenBezel);
    pb.fillIsoFrontRightFace(
      i + 0.07,
      j0 + 0.06,
      widthCols - 0.12,
      zScreen + 1,
      heightPx - 2,
      (px, py, v, hr) => sampleScreenPixel(screenType, v, hr, timeSec, active, asleep, px, py)
    );
    const gC = gridToScreen(i + 0.3, j, zDesk);
    const gCol = screenType === 'art' ? PALETTE.screenAmber : PALETTE.screenGlowA;
    addSoftHalo(pb, gC.x, gC.y, 10, 5, gCol, 0.14 * glowBoost);

    pb.currentDepth = i + 0.08 + (j0 + widthCols);
    const note = gridToScreen(i + 0.06, j0 + widthCols - 0.08, zScreen + heightPx - 3);
    pb.fillRect(note.x, note.y, 2, 2, PALETTE.stickyYellow);
    pb.fillRect(note.x + 1, note.y + 2, 2, 2, PALETTE.stickyPink);
    const led = gridToScreen(i + 0.07, j0 + 0.1, zScreen + 1);
    pb.setPixel(led.x, led.y, Math.sin(timeSec * 3.6 + i) > 0 ? PALETTE.screenMint : PALETTE.screenCoral);
  }
}

function addSoftHalo(pb, cx, cy, rx, ry, col, strength) {
  for (let dy = -ry; dy <= ry; dy++) {
    for (let dx = -rx; dx <= rx; dx++) {
      const dist = Math.hypot(dx / rx, dy / ry);
      if (dist < 1 && pxParity(cx + dx, cy + dy) === 0) {
        pb.addGlowPixel(cx + dx, cy + dy, col, strength * (1 - dist));
      }
    }
  }
}

function sampleScreenPixel(type, u, hr, timeSec, active, asleep, px, py) {
  if (asleep) {
    const sx = 0.5 + Math.sin(timeSec * 0.9) * 0.28;
    const sy = 0.5 + Math.cos(timeSec * 0.7) * 0.24;
    if (Math.hypot(u - sx, hr - sy) < 0.12) return PALETTE.screenGlowA;
    return PALETTE.screenDark;
  }

  const shimmer = (py + Math.floor(timeSec * 7)) % 6 === 0 ? 0.08 : 0;

  if (type === 'timeline') {
    const playhead = (timeSec * (active ? 0.3 : 0.08)) % 1;
    if (Math.abs(u - playhead) < 0.04) return PALETTE.screenCoral;
    if (hr > 0.48) {
      if (Math.hypot(u - 0.5, hr - 0.72) < 0.14) return PALETTE.screenGlowB;
      return ((px + py) & 1) === 0 ? PALETTE.screenViolet : PALETTE.screenDark;
    }
    const bar = Math.floor(u * 10);
    const amp = 0.12 + 0.22 * Math.abs(Math.sin(timeSec * 6 + bar));
    if (hr < amp && hr > 0.06) return bar % 2 === 0 ? PALETTE.screenMint : PALETTE.screenGlowA;
    return PALETTE.screenDark;
  }

  if (type === 'art') {
    if (u < 0.18) return PALETTE.charcoalMetal.left;
    if (Math.hypot(u - 0.56, hr - 0.52) < 0.18) return PALETTE.screenAmber;
    if (hr > 0.78) return PALETTE.screenCoral;
    return mixRgb(PALETTE.screenGlowA, PALETTE.screenDark, 0.22 + shimmer);
  }

  if (type === 'render3d') {
    const rot = Math.sin(timeSec * 1.6) * 0.12;
    if (Math.abs(u - (0.5 + rot)) < 0.22 && Math.abs(hr - 0.5) < 0.22) {
      if (Math.abs(Math.abs(u - (0.5 + rot)) - 0.2) < 0.04 || Math.abs(Math.abs(hr - 0.5) - 0.2) < 0.04) {
        return PALETTE.screenGlowB;
      }
    }
    return PALETTE.screenDark;
  }

  if (type === 'mgmt' || type === 'intake' || type === 'records' || type === 'dispatch') {
    if (hr > 0.8) return type === 'mgmt' ? PALETTE.screenAmber : PALETTE.screenMint;
    if (u > 0.15 && u < 0.85 && hr > 0.18 && hr < 0.7) {
      const colBar = Math.floor(u * 6);
      const barH = 0.25 + ((colBar * 13) % 4) * 0.12;
      if (hr < barH) return colBar % 2 === 0 ? PALETTE.screenGlowA : PALETTE.screenCoral;
    }
    return PALETTE.screenDark;
  }

  if (hr > 0.82) return PALETTE.screenCoral;
  const line = Math.floor(hr * 7);
  if (Math.abs(hr * 7 - line - 0.5) < 0.2 && u > 0.12 && u < 0.82) {
    if (line === 4) return PALETTE.screenAmber;
    return PALETTE.paperWhite;
  }
  return mixRgb(PALETTE.screenDark, PALETTE.screenGlowA, 0.1 + shimmer);
}

function drawSignatureDeskItem(pb, item, i, j, z, timeSec, active) {
  pb.currentDepth = i + j + 0.05;
  const p = gridToScreen(i, j, z);
  const x = p.x;
  const y = p.y;

  switch (item) {
    case 'bellPhone':
      pb.fillRect(x - 4, y - 2, 4, 3, PALETTE.charcoalMetal.outline);
      pb.setPixel(x - 3, y - 2, PALETTE.screenMint);
      pb.fillRect(x + 2, y - 2, 3, 2, PALETTE.brass.topHi);
      break;
    case 'folders':
      pb.fillRect(x - 3, y - 3, 6, 3, PALETTE.screenCoral);
      pb.fillRect(x - 2, y - 4, 5, 2, PALETTE.stickyYellow);
      pb.fillRect(x - 1, y - 5, 4, 1, PALETTE.paperWhite);
      break;
    case 'tabletGlobe':
      pb.fillEllipse(x, y - 3, 3, 3, PALETTE.outline);
      pb.fillEllipse(x, y - 3, 2, 2, PALETTE.screenGlowA);
      pb.setPixel(x + (Math.sin(timeSec * 2) > 0 ? 1 : -1), y - 3, PALETTE.leafMid);
      pb.drawLine(x, y, x, y - 1, PALETTE.brass.left);
      break;
    case 'magnifier':
      pb.drawLine(x - 3, y, x + 1, y - 4, PALETTE.brass.left);
      pb.fillEllipse(x + 2, y - 5, 2, 2, PALETTE.glassHighlight);
      break;
    case 'scannerReels':
      pb.fillEllipse(x - 2, y - 2, 3, 2, PALETTE.charcoalMetal.outline);
      pb.setPixel(x - 2, y - 2, PALETTE.paperWhite);
      pb.setPixel(x + 2, y - 2, active && Math.sin(timeSec * 8) > 0 ? PALETTE.screenCoral : PALETTE.charcoalMetal.left);
      break;
    case 'labelGun':
      pb.fillRect(x - 3, y - 3, 4, 3, PALETTE.sofaMustard.top);
      pb.fillRect(x + 1, y - 2, 3, 2, PALETTE.paperWhite);
      break;
    case 'newtonsCradle': {
      pb.drawLine(x - 3, y - 5, x + 3, y - 5, PALETTE.brass.topHi);
      pb.drawLine(x - 3, y, x - 3, y - 5, PALETTE.brass.left);
      pb.drawLine(x + 3, y, x + 3, y - 5, PALETTE.brass.left);
      const swing = Math.round(Math.sin(timeSec * 4.5) * 2);
      pb.setPixel(x - 2 + (swing < 0 ? swing : 0), y - 2, PALETTE.paperWhite);
      pb.setPixel(x, y - 2, PALETTE.paperWhite);
      pb.setPixel(x + 2 + (swing > 0 ? swing : 0), y - 2, PALETTE.paperWhite);
      break;
    }
    case 'trophy':
      pb.fillRect(x - 1, y - 1, 3, 2, PALETTE.deskWalnut.outline);
      pb.fillRect(x - 2, y - 5, 4, 3, PALETTE.brass.topHi);
      pb.setPixel(x - 1, y - 3, PALETTE.brass.left);
      break;
    case 'hourglass':
      pb.fillRect(x - 2, y - 5, 4, 1, PALETTE.brass.topHi);
      pb.fillRect(x - 2, y - 1, 4, 1, PALETTE.brass.topHi);
      pb.setPixel(x, y - 3, PALETTE.glassHighlight);
      pb.setPixel(x, y - 2, PALETTE.stickyYellow);
      break;
    case 'cactus':
      pb.fillRect(x - 2, y - 2, 4, 3, PALETTE.potTerra.left);
      pb.fillRect(x - 1, y - 6, 2, 4, PALETTE.leafMid);
      pb.setPixel(x - 2, y - 4, PALETTE.leafLight);
      pb.setPixel(x + 1, y - 5, PALETTE.leafDark);
      break;
    case 'typewriter':
      pb.fillRect(x - 4, y - 3, 7, 4, PALETTE.outline);
      pb.fillRect(x - 3, y - 2, 5, 2, PALETTE.screenMint);
      pb.fillRect(x - 2, y - 5, 3, 2, PALETTE.paperWhite);
      break;
    case 'lavaLamp': {
      pb.fillRect(x - 1, y - 7, 3, 7, PALETTE.outline);
      pb.fillRect(x - 1, y - 6, 3, 5, PALETTE.screenDark);
      const by = Math.round(Math.sin(timeSec * 2.2) * 1.5);
      pb.setPixel(x, y - 4 + by, PALETTE.screenCoral);
      pb.setPixel(x, y - 2 - by, PALETTE.screenAmber);
      addSoftHalo(pb, x, y - 4, 5, 4, PALETTE.screenCoral, 0.16);
      break;
    }
    case 'shibaPlush':
      pb.fillRect(x - 2, y - 4, 4, 4, PALETTE.sofaMustard.top);
      pb.setPixel(x - 2, y - 5, PALETTE.sofaMustard.topHi);
      pb.setPixel(x + 1, y - 5, PALETTE.sofaMustard.topHi);
      pb.setPixel(x - 1, y - 2, PALETTE.paperWhite);
      pb.setPixel(x, y - 3, PALETTE.outline);
      break;
    case 'midiKeys':
      pb.fillRect(x - 4, y - 2, 8, 3, PALETTE.charcoalMetal.outline);
      pb.fillRect(x - 3, y - 1, 6, 1, PALETTE.paperWhite);
      pb.setPixel(x - 2, y - 2, PALETTE.outline);
      pb.setPixel(x, y - 2, PALETTE.outline);
      pb.setPixel(x + 2, y - 2, PALETTE.outline);
      break;
    case 'penTablet':
      pb.fillRect(x - 4, y - 2, 8, 3, PALETTE.charcoalMetal.outline);
      pb.fillRect(x - 3, y - 1, 6, 1, PALETTE.screenDark);
      pb.setPixel(x, y - 1, PALETTE.screenGlowA);
      break;
    case 'waveform':
      pb.fillRect(x - 3, y - 4, 5, 4, PALETTE.charcoalMetal.outline);
      pb.fillRect(x - 2, y - 4, 2, 1, PALETTE.paperWhite);
      pb.fillRect(x + 1, y - 4, 1, 1, PALETTE.paperWhite);
      break;
    case 'wireframe3d':
      pb.fillRect(x - 2, y - 3, 4, 3, PALETTE.charcoalMetal.left);
      pb.setPixel(x, y - 4, PALETTE.screenGlowB);
      break;
    case 'markerJar':
      pb.fillRect(x - 2, y - 3, 4, 3, PALETTE.potCream.left);
      pb.setPixel(x - 1, y - 5, PALETTE.screenCoral);
      pb.setPixel(x, y - 5, PALETTE.screenGlowA);
      pb.setPixel(x + 1, y - 4, PALETTE.stickyYellow);
      break;
    case 'boomMic':
      pb.drawLine(x - 2, y, x + 1, y - 6, PALETTE.charcoalMetal.outline);
      pb.fillRect(x + 1, y - 7, 2, 2, PALETTE.charcoalMetal.topHi);
      break;
    case 'proofScale':
      pb.fillRect(x - 3, y - 2, 6, 3, PALETTE.creamMetal.left);
      pb.fillRect(x - 2, y - 1, 3, 1, PALETTE.screenMint);
      break;
    case 'tapeParcel':
      pb.fillRect(x - 3, y - 4, 6, 4, PALETTE.cardboard.left);
      pb.drawLine(x - 3, y - 3, x + 2, y - 3, PALETTE.stickyYellow);
      break;
    case 'pourOver':
      pb.fillRect(x - 2, y - 4, 4, 4, PALETTE.glassPane);
      pb.fillRect(x - 1, y - 2, 2, 2, PALETTE.coffeeDark);
      pb.setPixel(x, y - 5, PALETTE.potCream.topHi);
      break;
    case 'bonsai':
      pb.fillRect(x - 3, y - 2, 5, 2, PALETTE.potTerra.outline);
      pb.drawLine(x - 1, y - 2, x, y - 5, PALETTE.deskWalnut.left);
      pb.fillEllipse(x + 1, y - 6, 3, 2, PALETTE.leafMid);
      pb.setPixel(x, y - 7, PALETTE.leafLight);
      break;
    default:
      break;
  }
}

export function drawSteamingMug(pb, i, j, z, mugColor, timeSec, phaseOffset = 0) {
  pb.currentDepth = i + j;
  const p = gridToScreen(i, j, z);
  pb.fillRect(p.x - 2, p.y - 3, 4, 4, PALETTE.outline);
  pb.fillRect(p.x - 1, p.y - 2, 2, 2, mugColor);
  pb.setPixel(p.x - 1, p.y - 3, PALETTE.coffeeDark);
  pb.setPixel(p.x, p.y - 3, PALETTE.coffeeDark);
  pb.setPixel(p.x + 2, p.y - 2, mugColor);

  for (let k = 0; k < 3; k++) {
    const cycle = (timeSec * 0.9 + phaseOffset + k * 0.33) % 1;
    const sx = p.x - 1 + Math.round(Math.sin(timeSec * 3 + k * 2));
    const sy = p.y - 4 - Math.round(cycle * 7);
    const alpha = (1 - cycle) * 0.72;
    if (alpha > 0.14) pb.blendPixel(sx, sy, PALETTE.coffeeSteam, alpha);
  }
}

function drawDeskLamp(pb, i, j, zDesk, weather) {
  const wc = getWeatherColors(weather);
  pb.currentDepth = i + j;
  const base = gridToScreen(i, j, zDesk);
  addSoftHalo(pb, base.x + 1, base.y + 1, 11, 6, PALETTE.lampGlow, 0.24 * wc.lampBoost);
  addSoftHalo(pb, base.x + 2, base.y - 6, 5, 4, PALETTE.lampCore, 0.18 * wc.lampBoost);

  pb.fillRect(base.x - 2, base.y - 1, 4, 2, PALETTE.brass.outline);
  pb.drawLine(base.x, base.y - 1, base.x - 1, base.y - 6, PALETTE.brass.left);
  pb.drawLine(base.x - 1, base.y - 6, base.x + 2, base.y - 9, PALETTE.brass.top);
  pb.fillRect(base.x + 1, base.y - 9, 3, 2, PALETTE.brass.topHi);
  pb.setPixel(base.x + 2, base.y - 7, PALETTE.lampCore);
}

function drawStudioSpeaker(pb, i, j, z, timeSec, idx) {
  pb.drawIsoBox(i - 0.12, j - 0.12, 0.24, 0.24, z, 7, PALETTE.charcoalMetal);
  pb.currentDepth = i + j;
  const face = gridToScreen(i + 0.12, j, z + 4);
  pb.fillEllipse(face.x - 1, face.y, 2, 2, PALETTE.outline);
  pb.setPixel(face.x - 1, face.y, PALETTE.brass.left);
  const blink = Math.sin(timeSec * 2.6 + idx * 1.5) > -0.25;
  pb.setPixel(face.x - 1, face.y + 3, blink ? PALETTE.screenMint : PALETTE.screenDark);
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
  pb.fillDitheredShadowEllipse(mid.x, mid.y + 3, 28, 12, 0.26);

  pb.setDepthMode(true, i0 + w * 0.5 + (j0 + d * 0.5), null);
  pb.drawIsoBox(i0 + 0.06, j0 + 0.06, w - 0.12, d - 0.12, 0, zTop - 2, PALETTE.sofaTeal);
  pb.drawIsoBox(i0, j0, w, d, zTop - 2, 3, PALETTE.deskBirch);

  pb.drawIsoBox(i0 + 0.4, j0 + 0.18, 0.7, 0.5, zTop + 1, 10, PALETTE.creamMetal);
  pb.drawIsoBox(i0 + 0.48, j0 + 0.24, 0.54, 0.36, zTop + 11, 2, PALETTE.charcoalMetal);
  pb.currentDepth = i0 + 0.72 + (j0 + 0.7);
  const led = gridToScreen(i0 + 0.72, j0 + 0.7, zTop + 8);
  pb.setPixel(led.x, led.y, Math.sin(timeSec * 3.8) > 0 ? PALETTE.screenCoral : PALETTE.screenAmber);
  addSoftHalo(pb, led.x, led.y + 2, 6, 4, PALETTE.lampGlow, 0.16 * wc.lampBoost);

  for (let k = 0; k < 3; k++) {
    const cyc = (timeSec * 0.75 + k * 0.33) % 1;
    const sp = gridToScreen(i0 + 0.85, j0 + 0.65, zTop + 6 + cyc * 11);
    pb.blendPixel(sp.x + Math.round(Math.sin(timeSec * 2.5 + k)), sp.y, PALETTE.coffeeSteam, (1 - cyc) * 0.68);
  }

  pb.currentDepth = i0 + 1.4 + (j0 + 0.48);
  const dome = gridToScreen(i0 + 1.4, j0 + 0.48, zTop + 1);
  pb.fillEllipse(dome.x, dome.y - 3, 4, 3, PALETTE.glassPane);
  pb.fillRect(dome.x - 2, dome.y - 2, 4, 2, PALETTE.sofaMustard.topHi);
  pb.setPixel(dome.x - 2, dome.y - 4, PALETTE.glassHighlight);

  drawSteamingMug(pb, i0 + 1.88, j0 + 0.52, zTop + 1, PALETTE.mugTeal, timeSec, 0.65);
  pb.drawIsoBox(i0 + 2.35, j0 + 0.25, 0.35, 0.35, zTop + 1, 6, PALETTE.potCream);
  pb.drawIsoBox(i0 + 2.4, j0 + 0.3, 0.25, 0.25, zTop + 7, 2, PALETTE.deskOak);
  pb.setDepthMode(false);
}

/**
 * Spinning Vinyl Record Player in Break Room lounge
 */
export function drawVinylTurntable(pb, i, j, timeSec) {
  const base = gridToScreen(i, j, 0);
  pb.fillDitheredShadowEllipse(base.x, base.y + 2, 8, 4, 0.24);
  pb.setDepthMode(true, i + j, null);
  pb.drawIsoBox(i - 0.35, j - 0.35, 0.7, 0.7, 0, 10, PALETTE.deskWalnut);
  pb.drawIsoBox(i - 0.28, j - 0.28, 0.56, 0.56, 10, 2, PALETTE.creamMetal);
  pb.currentDepth = i + j;
  const top = gridToScreen(i, j, 12);
  pb.fillEllipse(top.x, top.y, 4, 2, PALETTE.charcoalMetal.outline);
  pb.setPixel(top.x + (Math.sin(timeSec * 6) > 0 ? 1 : -1), top.y, PALETTE.screenCoral);
  pb.setDepthMode(false);

  const cyc = (timeSec * 0.45) % 1;
  const ny = top.y - 5 - Math.round(cyc * 10);
  const nx = top.x + Math.round(Math.sin(timeSec * 3) * 2);
  const alpha = Math.sin(cyc * Math.PI) * 0.85;
  pb.blendPixel(nx, ny, PALETTE.lampCore, alpha);
  pb.blendPixel(nx, ny - 1, PALETTE.lampCore, alpha);
  pb.blendPixel(nx + 1, ny - 2, PALETTE.lampCore, alpha);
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
      pb.setPixel(bp.x, bp.y + 1, twinkle > 0.75 ? PALETTE.lampCore : PALETTE.fairyWarm);
      addSoftHalo(pb, bp.x, bp.y + 1, 4, 3, PALETTE.lampGlow, 0.18 * wc.lampBoost * twinkle);
    }
    pb.setDepthMode(false);
  }
}

export function drawRenderServer(pb, i, j, timeSec, weather) {
  const wc = getWeatherColors(weather);
  const base = gridToScreen(i + 0.3, j + 0.3, 0);
  pb.fillDitheredShadowEllipse(base.x, base.y + 2, 12, 6, 0.26);
  pb.setDepthMode(true, i + j + 0.5, null);
  pb.drawIsoBox(i, j, 0.65, 0.65, 0, 22, PALETTE.charcoalMetal);
  pb.currentDepth = i + 0.65 + j + 0.22;
  for (let k = 0; k < 5; k++) {
    const p = gridToScreen(i + 0.65, j + 0.22, 4 + k * 3.5);
    pb.drawLine(p.x, p.y, p.x - 4, p.y + 2, PALETTE.outline);
    const blink = Math.sin(timeSec * (4.5 + k * 1.6) + k) > 0.1;
    const ledCol = k === 0 ? PALETTE.screenMint : k === 2 ? PALETTE.screenCoral : PALETTE.screenGlowA;
    pb.setPixel(p.x - 5, p.y + 2, blink ? ledCol : PALETTE.screenDark);
    if (blink) addSoftHalo(pb, p.x - 5, p.y + 2, 4, 3, ledCol, 0.12 * wc.lampBoost);
  }
  pb.setDepthMode(false);
}

export function drawStudioCameraRig(pb, i, j, timeSec, weather) {
  const wc = getWeatherColors(weather);
  const base = gridToScreen(i, j, 0);
  pb.fillDitheredShadowEllipse(base.x, base.y + 2, 10, 5, 0.25);

  pb.setDepthMode(true, i + j, i + j);
  pb.drawLine(base.x, base.y - 22, base.x - 6, base.y + 2, PALETTE.charcoalMetal.outline);
  pb.drawLine(base.x, base.y - 22, base.x + 6, base.y + 2, PALETTE.charcoalMetal.outline);
  pb.drawLine(base.x, base.y - 22, base.x, base.y + 3, PALETTE.charcoalMetal.left);
  pb.fillRect(base.x - 4, base.y - 27, 8, 5, PALETTE.charcoalMetal.outline);
  pb.fillRect(base.x - 3, base.y - 26, 6, 3, PALETTE.charcoalMetal.left);
  pb.setPixel(base.x + 3, base.y - 25, PALETTE.screenGlowA);
  const rec = Math.sin(timeSec * 3.5) > 0;
  pb.setPixel(base.x - 2, base.y - 26, rec ? PALETTE.screenCoral : PALETTE.screenDark);

  const sb = gridToScreen(i + 0.9, j - 0.6, 0);
  pb.setDepthMode(false);
  pb.fillDitheredShadowEllipse(sb.x, sb.y + 1, 7, 3, 0.22);
  pb.setDepthMode(true, i + 0.9 + (j - 0.6), i + 0.9 + (j - 0.6));
  pb.drawLine(sb.x, sb.y, sb.x, sb.y - 26, PALETTE.charcoalMetal.outline);
  pb.fillRect(sb.x - 5, sb.y - 31, 9, 7, PALETTE.charcoalMetal.outline);
  pb.fillRect(sb.x - 4, sb.y - 30, 7, 5, PALETTE.paperWhite);
  pb.setDepthMode(false);
  addSoftHalo(pb, sb.x - 6, sb.y - 12, 16, 12, PALETTE.lampCore, 0.13 * wc.lampBoost);
}

export function drawFloorPlant(pb, i, j, variant, timeSec) {
  const base = gridToScreen(i, j, 0);
  pb.fillDitheredShadowEllipse(base.x, base.y + 2, 9, 5, 0.24);
  const potRamp = variant === 'monstera' ? PALETTE.potTerra : PALETTE.potCream;
  pb.setDepthMode(true, i + j, i + j);
  pb.drawIsoBox(i - 0.26, j - 0.26, 0.52, 0.52, 0, 10, potRamp);
  const sway = Math.round(Math.sin(timeSec * 1.5 + i) * 0.6);
  const stem = gridToScreen(i, j, 10);

  if (variant === 'monstera') {
    pb.drawLine(stem.x, stem.y, stem.x + sway, stem.y - 11, PALETTE.leafDeep);
    const leaves = [
      { dx: -6 + sway, dy: -11, rx: 4, ry: 3, c: PALETTE.leafDark },
      { dx: 5 + sway, dy: -10, rx: 4, ry: 3, c: PALETTE.leafMid },
      { dx: -1 + sway, dy: -16, rx: 5, ry: 3, c: PALETTE.leafMid },
      { dx: 3 + sway, dy: -13, rx: 4, ry: 3, c: PALETTE.leafLight },
    ];
    for (const lf of leaves) {
      pb.fillEllipse(stem.x + lf.dx, stem.y + lf.dy, lf.rx, lf.ry, PALETTE.outline);
      pb.fillEllipse(stem.x + lf.dx, stem.y + lf.dy, lf.rx - 1, lf.ry - 1, lf.c);
    }
  } else {
    pb.drawLine(stem.x, stem.y, stem.x, stem.y - 16, PALETTE.deskWalnut.left);
    const fronds = [
      { dx: -6 + sway, dy: -14, c: PALETTE.leafMid },
      { dx: 6 + sway, dy: -14, c: PALETTE.leafDark },
      { dx: -3 + sway, dy: -19, c: PALETTE.leafLight },
      { dx: 3 + sway, dy: -18, c: PALETTE.leafMid },
      { dx: 0 + sway, dy: -21, c: PALETTE.leafLight },
    ];
    for (const f of fronds) {
      pb.fillEllipse(stem.x + f.dx, stem.y + f.dy, 4, 3, PALETTE.outline);
      pb.fillEllipse(stem.x + f.dx, stem.y + f.dy, 3, 2, f.c);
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

  pb.drawLine(mount.x, mount.y - 6, mount.x, mount.y + 2, PALETTE.brass.outline);

  const angle = timeSec * 2.4 + phase;
  const bladeLen = 26;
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
    pb.fillEllipse(ex, ey, 2, 1, PALETTE.deskOak.top);
  }

  pb.fillEllipse(mount.x, mount.y, 4, 3, PALETTE.brass.outline);
  pb.fillEllipse(mount.x, mount.y, 3, 2, PALETTE.brass.left);
  pb.setPixel(mount.x, mount.y + 1, PALETTE.lampCore);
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
  pb.fillDitheredShadowEllipse(base.x, base.y + 3, 15, 7, 0.26);

  const depth = i + w * 0.5 + (j + d * 0.5);
  pb.setDepthMode(true, depth, null);

  // Stepped walnut architectural planter box with brass rim trim
  pb.drawIsoBox(i, j, w, d, 0, 8, PALETTE.deskWalnut, { depth });
  pb.drawIsoBox(i - 0.04, j - 0.04, w + 0.08, d + 0.08, 8, 2, PALETTE.brass, { depth });
  pb.drawIsoBox(i + 0.14, j + 0.14, w - 0.28, d - 0.28, 10, 3, PALETTE.potTerra, { depth });

  // Lush layered foliage cluster centered on planter soil
  pb.currentDepth = depth + 0.1;
  const sway = Math.round(Math.sin(timeSec * 1.4 + i * 0.7 + j * 0.3) * 0.6);
  const stem = gridToScreen(i + w * 0.5, j + d * 0.5, 13);
  pb.drawLine(stem.x, stem.y, stem.x + sway, stem.y - 10, PALETTE.leafDeep);
  const fronds = [
    { dx: -5 + sway, dy: -8, rx: 4, ry: 2, c: PALETTE.leafDark },
    { dx: 5 + sway, dy: -8, rx: 4, ry: 2, c: PALETTE.leafMid },
    { dx: -2 + sway, dy: -13, rx: 4, ry: 3, c: PALETTE.leafMid },
    { dx: 3 + sway, dy: -11, rx: 3, ry: 2, c: PALETTE.leafLight },
    { dx: 0 + sway, dy: -15, rx: 3, ry: 2, c: PALETTE.leafLight },
  ];
  for (const lf of fronds) {
    pb.fillEllipse(stem.x + lf.dx, stem.y + lf.dy, lf.rx, lf.ry, PALETTE.outline);
    pb.fillEllipse(stem.x + lf.dx, stem.y + lf.dy, Math.max(1, lf.rx - 1), Math.max(1, lf.ry - 1), lf.c);
  }

  // Brass bollard lantern mounted on the inward corner facing the medallion rug
  const li = lanternCorner.includes('e') ? i + w - 0.1 : i + 0.1;
  const lj = lanternCorner.includes('s') ? j + d - 0.1 : j + 0.1;
  pb.drawIsoBox(li - 0.08, lj - 0.08, 0.16, 0.16, 10, 8, PALETTE.brass, { depth: li + lj + 0.1 });
  const lp = gridToScreen(li, lj, 19);
  pb.currentDepth = li + lj + 0.12;
  pb.fillRect(lp.x - 2, lp.y - 3, 4, 4, PALETTE.brass.outline);
  pb.fillRect(lp.x - 1, lp.y - 2, 2, 2, PALETTE.lampCore);
  addSoftHalo(pb, lp.x, lp.y, 10, 6, PALETTE.lampGlow, 0.22 * wc.lampBoost);

  pb.setDepthMode(false);
}
