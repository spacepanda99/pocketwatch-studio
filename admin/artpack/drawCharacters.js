import { gridToScreen } from './isoMath.js';
import { PALETTE, hexToRgb, mixRgb } from './palette.js';

function isBlinking(timeSec, offset) {
  const cycle = (timeSec + offset) % 3.6;
  return cycle > 3.44 && cycle < 3.58;
}

export function getWorkerAnchor(w) {
  if (w.orientation === 'frontLeft') {
    return { i: w.deskI + w.deskW * 0.5, j: w.deskJ - 0.34 };
  }
  return { i: w.deskI - 0.3, j: w.deskJ + w.deskD * 0.5 };
}

export function getChairAnchor(w) {
  if (w.orientation === 'frontLeft') {
    return { i: w.deskI + w.deskW * 0.5, j: w.deskJ - 0.45 };
  }
  return { i: w.deskI - 0.42, j: w.deskJ + w.deskD * 0.5 };
}

/**
 * Draws a 3x-detail worker body (~42px tall) with belts, sleeve cuffs, folds, lanyard badges,
 * blinking eyes, expressive mouths, hair highlights, and 'working' | 'asleep' | 'idle' states.
 */
export function drawWorkerBody(pb, w, workerState, timeSec, index) {
  const anchor = getWorkerAnchor(w);
  const base = gridToScreen(anchor.i, anchor.j, 0);
  const facingRight = w.orientation === 'frontRight';
  const blinkOffset = index * 0.57;
  const phase = index * 0.83;

  const working = workerState === 'working';
  const asleep = workerState === 'asleep';
  const idle = workerState === 'idle';

  const breath = Math.sin(timeSec * (asleep ? 1.4 : 2.2) + phase) > 0.45 ? -1 : 0;
  let quirkBob = 0;
  if (working) {
    if (w.quirkAnim === 'musicBob') {
      quirkBob = Math.sin(timeSec * 6.5 + phase) > 0.2 ? 1 : 0;
    } else if (w.quirkAnim === 'fastType' || w.quirkAnim === 'sketchStylus') {
      quirkBob = Math.sin(timeSec * 7.5 + phase) > 0.72 ? 1 : 0;
    } else if (w.quirkAnim === 'nodSlow') {
      quirkBob = Math.sin(timeSec * 2.0 + phase) > 0.75 ? 1 : 0;
    }
  }
  const headDrop = asleep ? 5 : 0;
  const headBob = breath + quirkBob + headDrop;
  const footTap = working && Math.sin(timeSec * 5.0 + phase) > 0.74 ? -1 : 0;

  // --- 1. SHOES, CUFFED TROUSERS & BELT ---
  const hipY = base.y - 10;
  const footY = base.y - 1;
  pb.fillRect(base.x - 4, hipY, 4, 7, PALETTE.outline);
  pb.fillRect(base.x + 1, hipY + 1, 4, 7, PALETTE.outline);
  pb.fillRect(base.x - 3, hipY + 1, 2, 5, w.pantsBase);
  pb.fillRect(base.x + 2, hipY + 2, 2, 5, w.pantsShade);
  pb.setPixel(base.x - 3, hipY + 2, mixRgb(w.pantsBase, PALETTE.paperWhite, 0.22));
  pb.setPixel(base.x - 3, hipY + 5, w.pantsShade);

  drawShoe(pb, base.x - 5, footY + footTap, w.shoeColor, true);
  drawShoe(pb, base.x + 1, footY + 1, w.shoeColor, false);

  // --- 2. TORSO & GARMENT DETAILS ---
  const torsoTop = hipY - 11 + breath + (asleep ? 2 : 0);
  const tx = base.x - 6;

  pb.fillRect(tx, torsoTop, 12, 12, PALETTE.outline);
  pb.fillRect(tx + 1, torsoTop + 1, 6, 10, w.shirtBase);
  pb.fillRect(tx + 7, torsoTop + 1, 4, 10, w.shirtShade);
  pb.drawLine(tx + 1, torsoTop + 1, tx + 5, torsoTop + 1, mixRgb(w.shirtBase, PALETTE.paperWhite, 0.28));

  // Belt & brass buckle at hem
  pb.fillRect(tx + 1, torsoTop + 10, 10, 1, PALETTE.deskWalnut.outline);
  pb.fillRect(tx + 5, torsoTop + 10, 2, 1, PALETTE.brass.topHi);

  if (w.shirtStripe) {
    for (const sy of [torsoTop + 3, torsoTop + 6, torsoTop + 8]) {
      pb.fillRect(tx + 1, sy, 6, 1, w.shirtStripe);
      pb.fillRect(tx + 7, sy, 4, 1, mixRgb(w.shirtStripe, w.shirtShade, 0.35));
    }
  }

  // Fabric fold shadows
  pb.setPixel(tx + 3, torsoTop + 7, w.shirtShade);
  pb.setPixel(tx + 4, torsoTop + 8, w.shirtShade);

  if (w.hasCollar) {
    pb.fillRect(tx + 4, torsoTop + 1, 4, 2, PALETTE.paperWhite);
    pb.setPixel(tx + 5, torsoTop + 2, w.shirtShade);
    pb.setPixel(tx + 6, torsoTop + 2, w.shirtShade);
  }
  if (w.hasHoodie) {
    pb.fillRect(tx + 2, torsoTop, 8, 2, w.shirtShade);
    pb.setPixel(tx + 4, torsoTop + 2, PALETTE.paperWhite);
    pb.setPixel(tx + 4, torsoTop + 3, PALETTE.paperWhite);
    pb.setPixel(tx + 7, torsoTop + 2, PALETTE.paperWhite);
    pb.setPixel(tx + 7, torsoTop + 3, PALETTE.paperWhite);
  }
  if (w.hasLanyard) {
    pb.drawLine(tx + 4, torsoTop + 1, tx + 6, torsoTop + 5, PALETTE.screenCoral);
    pb.drawLine(tx + 8, torsoTop + 1, tx + 6, torsoTop + 5, PALETTE.screenCoral);
    pb.fillRect(tx + 5, torsoTop + 5, 3, 3, PALETTE.paperWhite);
    pb.setPixel(tx + 6, torsoTop + 6, PALETTE.screenGlowA);
  }

  if (idle) {
    const sip = Math.sin(timeSec * 1.4 + phase) > 0.3 ? -2 : 0;
    pb.fillRect(tx - 1, torsoTop + 2, 2, 6, w.shirtBase);
    pb.fillRect(tx + 11, torsoTop + 1 + sip, 3, 5, PALETTE.outline);
    pb.fillRect(tx + 11, torsoTop + 2 + sip, 2, 3, w.shirtShade);
    pb.fillRect(tx + 11, torsoTop + 5 + sip, 3, 3, w.mugColor);
  } else {
    pb.fillRect(tx - 1, torsoTop + 2, 2, 5, w.shirtBase);
    pb.fillRect(tx + 11, torsoTop + 2, 2, 5, w.shirtShade);
    // Sleeve cuff accent
    pb.setPixel(tx - 1, torsoTop + 6, mixRgb(w.shirtBase, PALETTE.paperWhite, 0.25));
    pb.setPixel(tx + 11, torsoTop + 6, mixRgb(w.shirtShade, PALETTE.paperWhite, 0.2));
  }

  // --- 3. HEAD, FACE, BLINKING EYES, HAIR ---
  const headX = base.x - 7;
  const headY = torsoTop - 13 + headBob;

  pb.fillRect(base.x - 2, torsoTop - 1, 4, 2, w.skinShade);

  pb.fillRect(headX + 1, headY + 1, 12, 12, PALETTE.outline);
  pb.fillRect(headX + 2, headY + 2, 10, 10, w.skinTop);
  pb.fillRect(headX + 9, headY + 3, 3, 8, w.skinShade);
  pb.fillRect(headX + 3, headY + 11, 8, 1, w.skinShade);

  const earX = facingRight ? headX + 1 : headX + 12;
  pb.fillRect(earX, headY + 6, 2, 3, w.skinShade);

  const eyeShift = facingRight ? 1 : -1;
  const leftEyeX = headX + 4 + eyeShift;
  const rightEyeX = headX + 8 + eyeShift;
  const eyeY = headY + 6;

  pb.setPixel(leftEyeX - 1, eyeY + 3, PALETTE.cheekRosy);
  pb.setPixel(rightEyeX + 1, eyeY + 3, PALETTE.cheekRosy);

  const blinking = asleep || isBlinking(timeSec, blinkOffset);
  if (blinking) {
    pb.fillRect(leftEyeX, eyeY + 1, 2, 1, PALETTE.outline);
    pb.fillRect(rightEyeX, eyeY + 1, 2, 1, PALETTE.outline);
  } else {
    pb.fillRect(leftEyeX, eyeY, 2, 2, PALETTE.outline);
    pb.setPixel(leftEyeX, eyeY, PALETTE.paperWhite);
    pb.fillRect(rightEyeX, eyeY, 2, 2, PALETTE.outline);
    pb.setPixel(rightEyeX, eyeY, PALETTE.paperWhite);
  }

  pb.fillRect(leftEyeX, eyeY - 2, 2, 1, w.hairDark);
  pb.fillRect(rightEyeX, eyeY - 2, 2, 1, w.hairDark);
  pb.setPixel(headX + 6 + eyeShift, eyeY + 2, w.skinShade);

  if (asleep) {
    pb.setPixel(headX + 6 + eyeShift, eyeY + 4, hexToRgb('#a64d47'));
  } else if (working && w.quirkAnim === 'wavePhone' && Math.sin(timeSec * 5) > 0.5) {
    pb.fillRect(headX + 6 + eyeShift, eyeY + 4, 2, 1, hexToRgb('#a64d47'));
  } else {
    pb.fillRect(headX + 6 + eyeShift, eyeY + 4, 2, 1, w.skinShade);
  }

  if (w.hasGlasses) {
    const gc = PALETTE.brass.outline;
    pb.drawLine(leftEyeX - 1, eyeY - 1, leftEyeX + 2, eyeY - 1, gc);
    pb.drawLine(leftEyeX - 1, eyeY + 2, leftEyeX + 2, eyeY + 2, gc);
    pb.setPixel(leftEyeX - 1, eyeY, gc);
    pb.setPixel(leftEyeX + 2, eyeY, gc);
    pb.setPixel(leftEyeX + 3, eyeY, gc);
    pb.drawLine(rightEyeX - 1, eyeY - 1, rightEyeX + 2, eyeY - 1, gc);
    pb.drawLine(rightEyeX - 1, eyeY + 2, rightEyeX + 2, eyeY + 2, gc);
    pb.setPixel(rightEyeX + 2, eyeY, gc);
  }

  drawHairStyle(pb, w, headX, headY);

  if (w.hasHeadphones) {
    pb.drawLine(headX + 2, headY - 1, headX + 11, headY - 1, PALETTE.charcoalMetal.outline);
    pb.fillRect(headX, headY + 5, 3, 5, PALETTE.charcoalMetal.outline);
    pb.fillRect(headX + 1, headY + 6, 1, 3, PALETTE.screenCoral);
    pb.fillRect(headX + 11, headY + 5, 3, 5, PALETTE.charcoalMetal.outline);
    pb.fillRect(headX + 12, headY + 6, 1, 3, PALETTE.screenCoral);
  }

  if (asleep) {
    drawFloatingSleepZ(pb, headX + 12, headY - 2, timeSec, phase);
  }

  return {
    x: base.x,
    y: headY + 14,
    boundsX: base.x - 11,
    boundsY: headY - 4,
    boundsW: 22,
    boundsH: base.y - headY + 6,
  };
}

export function drawWorkerHandsOverlay(pb, w, workerState, timeSec, index) {
  if (workerState === 'idle') return;
  const phase = index * 0.83;
  const isAsleep = workerState === 'asleep';
  let tapA = 0;
  let tapB = 0;
  if (!isAsleep) {
    if (w.quirkAnim === 'sketchStylus') {
      tapA = Math.round(Math.sin(timeSec * 4.5 + phase) * 1.6);
      tapB = Math.round(Math.cos(timeSec * 3.5 + phase));
    } else if (w.quirkAnim === 'stampBox' || w.quirkAnim === 'penTap') {
      tapA = Math.sin(timeSec * 7 + phase) > 0.65 ? -2 : 0;
      tapB = 0;
    } else if (w.quirkAnim === 'wavePhone') {
      tapA = Math.sin(timeSec * 3.2 + phase) > 0.4 ? -2 : 0;
      tapB = Math.round(Math.cos(timeSec * 10 + phase));
    } else {
      tapA = Math.round(Math.sin(timeSec * 14 + phase));
      tapB = Math.round(Math.cos(timeSec * 13 + phase));
    }
  }

  if (w.orientation === 'frontLeft') {
    const lh = gridToScreen(w.deskI + 0.72, w.deskJ + 0.22, 13);
    const rh = gridToScreen(w.deskI + 1.06, w.deskJ + 0.18, 13);
    drawSleeveAndHand(pb, lh.x, lh.y + tapA, w, true);
    drawSleeveAndHand(pb, rh.x, rh.y + tapB, w, false);

    if (!isAsleep && w.quirkAnim === 'sketchStylus') {
      pb.drawLine(lh.x - 2, lh.y + tapA + 1, lh.x - 5, lh.y + tapA - 2, PALETTE.charcoalMetal.outline);
      pb.setPixel(lh.x - 5, lh.y + tapA - 2, PALETTE.screenGlowA);
    }
    if (!isAsleep && w.quirkAnim === 'scanReel') {
      pb.setPixel(rh.x + 2, rh.y + tapB, Math.sin(timeSec * 8) > 0 ? PALETTE.screenCoral : PALETTE.paperWhite);
    }
  } else {
    const lh = gridToScreen(w.deskI + 0.18, w.deskJ + 0.82, 13);
    const rh = gridToScreen(w.deskI + 0.2, w.deskJ + 1.18, 13);
    drawSleeveAndHand(pb, lh.x, lh.y + tapA, w, true);
    drawSleeveAndHand(pb, rh.x, rh.y + tapB, w, false);
  }
}

function drawSleeveAndHand(pb, hx, hy, w, isLeft) {
  const sleeve = isLeft ? w.shirtBase : w.shirtShade;
  pb.fillRect(hx - 2, hy - 2, 4, 3, PALETTE.outline);
  pb.fillRect(hx - 1, hy - 2, 2, 2, sleeve);
  pb.fillRect(hx - 1, hy, 2, 2, w.skinTop);
}

function drawShoe(pb, x, y, color, lit) {
  pb.fillRect(x, y - 2, 5, 3, PALETTE.outline);
  pb.fillRect(x + 1, y - 2, 3, 1, lit ? color : mixRgb(color, PALETTE.outline, 0.25));
  pb.fillRect(x + 1, y - 1, 3, 1, PALETTE.paperWhite);
  if (lit) pb.setPixel(x + 1, y - 2, mixRgb(color, PALETTE.paperWhite, 0.35));
}

function drawHairStyle(pb, w, hx, hy) {
  const hb = w.hairBase;
  const hd = w.hairDark;
  const hh = w.hairHighlight;

  if (w.hasBeanie) {
    pb.fillRect(hx + 1, hy - 2, 12, 5, PALETTE.outline);
    pb.fillRect(hx + 2, hy - 1, 10, 3, PALETTE.cushionCoral.top);
    pb.fillRect(hx + 2, hy + 1, 10, 2, PALETTE.cushionCoral.left);
    pb.fillRect(hx + 4, hy - 2, 4, 1, PALETTE.cushionCoral.topHi);
    return;
  }

  if (w.hasCap) {
    pb.fillRect(hx + 1, hy - 2, 12, 5, PALETTE.outline);
    pb.fillRect(hx + 2, hy - 1, 10, 3, PALETTE.sofaTeal.top);
    pb.fillRect(hx + 9, hy + 1, 5, 2, PALETTE.sofaTeal.left);
    return;
  }

  if (w.hairStyle === 'curlyBun') {
    pb.fillRect(hx + 1, hy - 1, 12, 4, PALETTE.outline);
    pb.fillRect(hx + 2, hy, 10, 3, hb);
    pb.fillRect(hx + 3, hy, 5, 1, hh);
    pb.fillRect(hx, hy + 2, 3, 6, PALETTE.outline);
    pb.fillRect(hx + 1, hy + 2, 2, 5, hb);
    pb.fillRect(hx + 11, hy + 2, 3, 5, PALETTE.outline);
    pb.fillRect(hx + 11, hy + 2, 2, 4, hd);
    pb.fillEllipse(hx + 9, hy - 2, 3, 2, PALETTE.outline);
    pb.fillEllipse(hx + 9, hy - 2, 2, 1, hb);
    pb.setPixel(hx + 8, hy - 3, hh);
  } else if (w.hairStyle === 'messyPart') {
    pb.fillRect(hx + 1, hy - 1, 12, 4, PALETTE.outline);
    pb.fillRect(hx + 2, hy, 10, 3, hb);
    pb.setPixel(hx + 3, hy + 3, hb);
    pb.setPixel(hx + 6, hy + 3, hb);
    pb.setPixel(hx + 9, hy + 3, hd);
    pb.fillRect(hx + 4, hy + 1, 4, 1, hh);
    pb.fillRect(hx + 11, hy + 2, 2, 3, hd);
  } else if (w.hairStyle === 'undercut') {
    pb.fillRect(hx + 1, hy - 2, 12, 5, PALETTE.outline);
    pb.fillRect(hx + 2, hy - 1, 10, 3, hb);
    pb.fillRect(hx + 3, hy - 1, 5, 1, hh);
    pb.fillRect(hx + 9, hy + 1, 3, 2, hd);
  } else {
    pb.fillRect(hx + 1, hy - 1, 12, 4, PALETTE.outline);
    pb.fillRect(hx + 2, hy, 10, 3, hb);
    pb.fillRect(hx + 3, hy, 4, 1, hh);
    pb.fillRect(hx, hy + 2, 3, 8, PALETTE.outline);
    pb.fillRect(hx + 1, hy + 2, 2, 7, hb);
    pb.fillRect(hx + 11, hy + 2, 3, 8, PALETTE.outline);
    pb.fillRect(hx + 11, hy + 2, 2, 7, hd);
    pb.setPixel(hx + 1, hy + 4, hh);
  }
}

function drawFloatingSleepZ(pb, x, y, timeSec, phase) {
  const zCycle = (timeSec * 0.5 + phase) % 1;
  if (zCycle < 0.85) {
    const zx = x + Math.round(zCycle * 3);
    const zy = y - Math.round(zCycle * 9);
    const alpha = Math.sin(zCycle * Math.PI);
    pb.blendPixel(zx, zy, PALETTE.paperWhite, alpha);
    pb.blendPixel(zx + 1, zy, PALETTE.paperWhite, alpha);
    pb.blendPixel(zx + 1, zy + 1, PALETTE.paperWhite, alpha);
    pb.blendPixel(zx, zy + 2, PALETTE.paperWhite, alpha);
    pb.blendPixel(zx + 1, zy + 2, PALETTE.paperWhite, alpha);
  }
}

/**
 * Mochi the Sleeping Orange Tabby Cat curled on the Break Room rug + tiny ceramic bowl & yarn ball
 */
export function drawSleepingCat(pb, timeSec) {
  const p = gridToScreen(36.2, 26.8, 0);
  const cx = p.x;
  const cy = p.y;

  // Tiny ceramic kibble bowl & coral yarn ball beside Mochi
  pb.fillRect(cx - 13, cy + 2, 5, 3, PALETTE.outline);
  pb.fillRect(cx - 12, cy + 2, 3, 2, PALETTE.mugTeal);
  pb.setPixel(cx - 11, cy + 2, PALETTE.coffeeDark);

  pb.fillEllipse(cx + 12, cy + 3, 2, 2, PALETTE.outline);
  pb.fillEllipse(cx + 12, cy + 3, 1, 1, PALETTE.screenCoral);

  pb.fillDitheredShadowEllipse(cx, cy + 2, 8, 4, 0.3);

  const breathe = Math.sin(timeSec * 2.1) > 0.35 ? -1 : 0;
  const earTwitch = Math.sin(timeSec * 1.3) > 0.92 ? -1 : 0;
  const tailWag = Math.round(Math.sin(timeSec * 1.4));

  pb.fillEllipse(cx, cy, 7, 4, PALETTE.outline);
  pb.fillEllipse(cx, cy + breathe * 0.4, 6, 3, PALETTE.catOrange);
  pb.drawLine(cx - 2, cy - 2, cx - 1, cy + 1, PALETTE.catStripe);
  pb.drawLine(cx + 1, cy - 2, cx + 2, cy + 1, PALETTE.catStripe);
  pb.fillRect(cx - 2, cy + 1, 4, 1, PALETTE.catCream);

  pb.fillRect(cx + 5, cy + tailWag, 3, 2, PALETTE.outline);
  pb.setPixel(cx + 6, cy + tailWag, PALETTE.catOrange);
  pb.setPixel(cx + 7, cy + tailWag, PALETTE.catCream);

  const hx = cx - 4;
  const hy = cy - 1;
  pb.fillEllipse(hx, hy, 4, 3, PALETTE.outline);
  pb.fillEllipse(hx, hy, 3, 2, PALETTE.catOrange);
  pb.setPixel(hx - 2, hy - 3, PALETTE.outline);
  pb.setPixel(hx - 1, hy - 2, PALETTE.catOrange);
  pb.setPixel(hx + 2, hy - 3 + earTwitch, PALETTE.outline);
  pb.setPixel(hx + 1, hy - 2 + earTwitch, PALETTE.catOrange);
  pb.drawLine(hx - 2, hy, hx - 1, hy, PALETTE.outline);
  pb.setPixel(hx + 1, hy, PALETTE.outline);
  pb.setPixel(hx, hy + 1, PALETTE.catNose);

  drawFloatingSleepZ(pb, hx - 4, hy - 5, timeSec, 0.15);
}
