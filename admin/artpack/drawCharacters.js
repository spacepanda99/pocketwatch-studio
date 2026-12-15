import { gridToScreen } from './isoMath.js';
import { PALETTE, hexToRgb, mixRgb } from './palette.js';
import { PixelBuffer } from './pixelBuffer.js';

export const CHAR_SCALE = 2;
export const CHAR_SPRITE_W = 68;
export const CHAR_SPRITE_H = 96;
export const CHAR_ANCHOR_X = 34;
export const CHAR_ANCHOR_Y = 88;

const HAND_SPRITE_W = 48;
const HAND_SPRITE_H = 32;

// Shared reusable scratch sprite canvases & pixel buffers (zero per-frame allocations)
const charPb = new PixelBuffer(CHAR_SPRITE_W, CHAR_SPRITE_H, true);
const charCanvas = typeof document !== 'undefined' ? document.createElement('canvas') : null;
if (charCanvas) {
  charCanvas.width = CHAR_SPRITE_W;
  charCanvas.height = CHAR_SPRITE_H;
}
const charCtx = charCanvas ? charCanvas.getContext('2d') : null;

const handPb = new PixelBuffer(HAND_SPRITE_W, HAND_SPRITE_H, true);
const handCanvas = typeof document !== 'undefined' ? document.createElement('canvas') : null;
if (handCanvas) {
  handCanvas.width = HAND_SPRITE_W;
  handCanvas.height = HAND_SPRITE_H;
}
const handCtx = handCanvas ? handCanvas.getContext('2d') : null;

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
 * Draws a 2x high-resolution (68x96 px) character into `charPb` and composites it onto `targetCtx`
 * with pixel-accurate isometric occlusion against `worldPb.depthBuf`.
 */
export function drawAndCompositeWorker(
  worldPb,
  targetCtx,
  xform,
  w,
  workerState,
  timeSec,
  index,
  posOverride = null,
  facingOverride = null
) {
  const anchor = posOverride ?? getWorkerAnchor(w);
  const facing = facingOverride ?? w.orientation;
  const base = gridToScreen(anchor.i, anchor.j, 0);
  const depth = anchor.i + anchor.j + (posOverride ? 0.12 : 0.08);

  const isWalking = workerState === 'walking' || workerState === 'carrying';
  const carryingPapers = workerState === 'carrying';

  // Render subtle ground shadow directly onto floor buffer before sprite composite
  if (isWalking) {
    const stride = Math.abs(Math.sin(timeSec * 7.8 + index * 0.83));
    worldPb.fillDitheredShadowEllipse(base.x, base.y + 1, 7 - stride * 1.5, 4, 0.3);
  }

  charPb.clearTransparent();
  const bounds = renderHighResCharacter(charPb, w, workerState, facing, carryingPapers, timeSec, index);

  const lx0 = base.x - CHAR_ANCHOR_X / CHAR_SCALE;
  const ly0 = base.y - CHAR_ANCHOR_Y / CHAR_SCALE;

  compositeWithWorldDepth(worldPb, charPb, charCanvas, charCtx, targetCtx, xform, lx0, ly0, depth);

  return {
    x: base.x,
    y: Math.round(ly0 + (bounds.headY + 18) / CHAR_SCALE),
    boundsX: lx0 + bounds.minX / CHAR_SCALE,
    boundsY: ly0 + bounds.minY / CHAR_SCALE,
    boundsW: (bounds.maxX - bounds.minX) / CHAR_SCALE,
    boundsH: (bounds.maxY - bounds.minY) / CHAR_SCALE,
    depth,
  };
}

/**
 * Renders 2x high-resolution forearms, rolled cuffs, watch, and articulated fingers on top of keyboard.
 */
export function drawAndCompositeHandsOverlay(worldPb, targetCtx, xform, w, workerState, timeSec, index) {
  if (workerState === 'idle' || workerState === 'walking' || workerState === 'carrying') return;

  const phase = index * 0.83;
  const isAsleep = workerState === 'asleep';
  let tapA = 0;
  let tapB = 0;

  if (!isAsleep) {
    if (w.quirkAnim === 'sketchStylus') {
      tapA = Math.round(Math.sin(timeSec * 4.5 + phase) * 3);
      tapB = Math.round(Math.cos(timeSec * 3.5 + phase) * 2);
    } else if (w.quirkAnim === 'stampBox' || w.quirkAnim === 'penTap') {
      tapA = Math.sin(timeSec * 7 + phase) > 0.65 ? -3 : 0;
      tapB = 0;
    } else if (w.quirkAnim === 'wavePhone') {
      tapA = Math.sin(timeSec * 3.2 + phase) > 0.4 ? -4 : 0;
      tapB = Math.round(Math.cos(timeSec * 10 + phase) * 2);
    } else {
      tapA = Math.round(Math.sin(timeSec * 14 + phase) * 2);
      tapB = Math.round(Math.cos(timeSec * 13 + phase) * 2);
    }
  }

  handPb.clearTransparent();
  let anchorScreen;
  if (w.orientation === 'frontLeft') {
    anchorScreen = gridToScreen(w.deskI + 0.88, w.deskJ + 0.2, 13);
    drawHiResHandPair(handPb, 16, 16 + tapA, 32, 14 + tapB, w, true);
    if (!isAsleep && w.quirkAnim === 'sketchStylus') {
      handPb.drawLine(14, 18 + tapA, 8, 12 + tapA, PALETTE.charcoalMetal.outline);
      handPb.setPixel(8, 12 + tapA, PALETTE.screenGlowA);
    }
    if (!isAsleep && w.quirkAnim === 'scanReel') {
      handPb.fillRect(35, 13 + tapB, 2, 2, Math.sin(timeSec * 8) > 0 ? PALETTE.screenCoral : PALETTE.paperWhite);
    }
  } else {
    anchorScreen = gridToScreen(w.deskI + 0.19, w.deskJ + 1.0, 13);
    drawHiResHandPair(handPb, 14, 14 + tapA, 30, 18 + tapB, w, false);
  }

  const lx0 = anchorScreen.x - HAND_SPRITE_W / (2 * CHAR_SCALE);
  const ly0 = anchorScreen.y - HAND_SPRITE_H / (2 * CHAR_SCALE);
  const handDepth = w.deskI + w.deskW + (w.deskJ + w.deskD) + 0.4;

  compositeWithWorldDepth(worldPb, handPb, handCanvas, handCtx, targetCtx, xform, lx0, ly0, handDepth);
}

function drawHiResHandPair(pb, lx, ly, rx, ry, w, leftLit) {
  const sleeveL = leftLit ? w.shirtBase : w.shirtShade;
  const sleeveR = w.shirtShade;
  const cuff = mixRgb(sleeveL, PALETTE.paperWhite, 0.25);

  // Left forearm + cuff + fingers
  pb.fillRect(lx - 4, ly - 4, 7, 5, PALETTE.outline);
  pb.fillRect(lx - 3, ly - 3, 5, 3, sleeveL);
  pb.fillRect(lx - 3, ly - 1, 5, 1, cuff);
  if (w.hasWatch) pb.fillRect(lx - 2, ly, 3, 1, PALETTE.brass.topHi);
  pb.fillRect(lx - 3, ly + 1, 5, 4, PALETTE.outline);
  pb.fillRect(lx - 2, ly + 1, 3, 3, w.skinTop);
  pb.setPixel(lx - 2, ly + 3, w.skinShade);
  pb.setPixel(lx, ly + 3, w.skinShade);

  // Right forearm + cuff + fingers
  pb.fillRect(rx - 3, ry - 4, 7, 5, PALETTE.outline);
  pb.fillRect(rx - 2, ry - 3, 5, 3, sleeveR);
  pb.fillRect(rx - 2, ry - 1, 5, 1, mixRgb(sleeveR, PALETTE.paperWhite, 0.18));
  pb.fillRect(rx - 2, ry + 1, 5, 4, PALETTE.outline);
  pb.fillRect(rx - 1, ry + 1, 3, 3, w.skinTop);
  pb.setPixel(rx - 1, ry + 3, w.skinShade);
  pb.setPixel(rx + 1, ry + 3, w.skinShade);
}

function compositeWithWorldDepth(worldPb, spritePb, sCanvas, sCtx, targetCtx, xform, lx0, ly0, objDepth) {
  if (!sCanvas || !sCtx || !targetCtx) return;

  const sData = spritePb.data;
  const sw = spritePb.width;
  const sh = spritePb.height;
  const ww = worldPb.width;
  const wh = worldPb.height;
  const zBuf = worldPb.depthBuf;

  for (let sy = 0; sy < sh; sy++) {
    const ly = Math.floor(ly0 + sy / CHAR_SCALE);
    if (ly < 0 || ly >= wh) {
      const rowOff = sy * sw * 4;
      for (let sx = 0; sx < sw; sx++) {
        sData[rowOff + sx * 4 + 3] = 0;
      }
      continue;
    }
    const zRow = ly * ww;
    const rowOff = sy * sw * 4;
    for (let sx = 0; sx < sw; sx++) {
      const aIdx = rowOff + sx * 4 + 3;
      if (sData[aIdx] === 0) continue;
      const lx = Math.floor(lx0 + sx / CHAR_SCALE);
      if (lx >= 0 && lx < ww && zBuf[zRow + lx] > objDepth) {
        sData[aIdx] = 0;
      }
    }
  }

  sCtx.putImageData(spritePb.imageData, 0, 0);
  const dx = Math.round(xform.drawX + lx0 * xform.effScale * xform.dpr);
  const dy = Math.round(xform.drawY + ly0 * xform.effScale * xform.dpr);
  const dw = Math.round((sw / CHAR_SCALE) * xform.effScale * xform.dpr);
  const dh = Math.round((sh / CHAR_SCALE) * xform.effScale * xform.dpr);
  targetCtx.imageSmoothingEnabled = false;
  targetCtx.drawImage(sCanvas, dx, dy, dw, dh);
}

/**
 * Full 2x resolution character sprite drawer (~76-82 sprite px tall inside 68x96 buffer).
 * Supports seated ('working' | 'idle' | 'asleep') and directional walking ('walking' | 'carrying').
 */
function renderHighResCharacter(pb, w, workerState, facing, carryingPapers, timeSec, index) {
  const cx = CHAR_ANCHOR_X;
  const footY = CHAR_ANCHOR_Y;
  const blinkOffset = index * 0.57;
  const phase = index * 0.83;

  const working = workerState === 'working';
  const asleep = workerState === 'asleep';
  const idle = workerState === 'idle';
  const walking = workerState === 'walking' || workerState === 'carrying';

  const isBack = facing === 'backLeft' || facing === 'backRight';
  const facingRight = facing === 'frontRight' || facing === 'backRight';
  const faceSign = facingRight ? 1 : -1;

  // Walk cycle & sway parameters
  const walkSpeed = carryingPapers ? 6.8 : 7.8;
  const walkPhase = timeSec * walkSpeed + phase;
  const sinW = Math.sin(walkPhase);
  const cosW = Math.cos(walkPhase);

  const strideSpread = walking ? Math.round(sinW * 5) : 0;
  const liftL = walking ? Math.max(0, Math.round(cosW * 4)) : 0;
  const liftR = walking ? Math.max(0, Math.round(-cosW * 4)) : 0;
  const walkBounce = walking ? -Math.round(Math.abs(cosW) * 2) : 0;
  const accessorySway = walking ? Math.round(sinW * 1.4) : 0;
  const hairBounce = walking
    ? Math.round(cosW)
    : working && w.quirkAnim === 'musicBob' && Math.sin(timeSec * 6.5 + phase) > 0.15
      ? 1
      : 0;

  // Periodic seated stretch & subtle breathing cycle
  const stretchCycle = (timeSec + phase * 1.9) % 11.5;
  const isStretching = working && stretchCycle > 10.1 && stretchCycle < 11.2;
  const breath = walking
    ? 0
    : isStretching
      ? -1
      : Math.sin(timeSec * (asleep ? 1.4 : 2.2) + phase) > 0.45
        ? -1
        : 0;

  let quirkBob = 0;
  if (working && !isStretching) {
    if (w.quirkAnim === 'musicBob') {
      quirkBob = Math.sin(timeSec * 6.5 + phase) > 0.15 ? 2 : 0;
    } else if (w.quirkAnim === 'fastType' || w.quirkAnim === 'sketchStylus') {
      quirkBob = Math.sin(timeSec * 7.5 + phase) > 0.72 ? 1 : 0;
    } else if (w.quirkAnim === 'nodSlow') {
      quirkBob = Math.sin(timeSec * 2.0 + phase) > 0.75 ? 1 : 0;
    }
  }
  const headDrop = asleep ? 9 : 0;
  const headBob = breath + quirkBob + headDrop + (walking ? Math.round(-Math.abs(sinW) * 1.5) : 0);
  const footTap = working && Math.sin(timeSec * 5.0 + phase) > 0.74 ? -2 : 0;

  // --- 1. LEGS, TROUSER FOLDS & DETAILED SHOES ---
  const hipY = footY - 21 + walkBounce;
  const leftLegX = cx - 7 + (walking ? Math.round(strideSpread * 0.65) : 0);
  const rightLegX = cx + 1 + (walking ? Math.round(-strideSpread * 0.65) : 0);
  const leftFootY = footY - liftL + footTap;
  const rightFootY = footY - liftR + 1;

  // Back leg first (painter order by stride)
  if (strideSpread < 0) {
    drawDetailedLeg(pb, leftLegX, hipY, leftFootY, w, true, liftL > 1);
    drawDetailedLeg(pb, rightLegX, hipY, rightFootY, w, false, liftR > 1);
  } else {
    drawDetailedLeg(pb, rightLegX, hipY, rightFootY, w, false, liftR > 1);
    drawDetailedLeg(pb, leftLegX, hipY, leftFootY, w, true, liftL > 1);
  }

  // --- 2. TORSO, BELT, COLLARS, LANYARDS, VESTS, APRONS ---
  const torsoH = 23;
  const torsoTop = hipY - torsoH + breath + (asleep ? 3 : 0);
  const tx = cx - 10;
  const tw = 20;

  // Back-facing hoodie hood behind shoulders
  if (isBack && w.hasHoodie) {
    pb.fillRect(tx + 3, torsoTop - 2, 14, 7, PALETTE.outline);
    pb.fillRect(tx + 4, torsoTop - 1, 12, 5, w.shirtShade);
    pb.fillRect(tx + 6, torsoTop, 8, 2, w.shirtBase);
  }

  // Main torso block with sculpted shoulders & upper-left lighting
  pb.fillRect(tx, torsoTop, tw, torsoH, PALETTE.outline);
  pb.fillRect(tx + 1, torsoTop + 1, 11, torsoH - 2, w.shirtBase);
  pb.fillRect(tx + 12, torsoTop + 1, 7, torsoH - 2, w.shirtShade);
  pb.drawLine(tx + 2, torsoTop + 1, tx + 11, torsoTop + 1, mixRgb(w.shirtBase, PALETTE.paperWhite, 0.3));
  pb.drawLine(tx + 1, torsoTop + 2, tx + 1, torsoTop + 14, mixRgb(w.shirtBase, PALETTE.paperWhite, 0.18));

  // Shirt stripes
  if (w.shirtStripe) {
    for (const sy of [torsoTop + 5, torsoTop + 10, torsoTop + 15]) {
      pb.fillRect(tx + 1, sy, 11, 2, w.shirtStripe);
      pb.fillRect(tx + 12, sy, 7, 2, mixRgb(w.shirtStripe, w.shirtShade, 0.38));
    }
  }

  // Subtle vertical garment crease shadows
  pb.fillRect(tx + 5, torsoTop + 12, 2, 5, w.shirtShade);
  pb.setPixel(tx + 8, torsoTop + 14, w.shirtShade);

  // Vest or Apron
  if (w.hasVest) {
    const vestDark = mixRgb(w.pantsBase, PALETTE.outline, 0.25);
    const vestBase = mixRgb(w.pantsBase, PALETTE.paperWhite, 0.08);
    pb.fillRect(tx + 2, torsoTop + 2, 6, 17, vestBase);
    pb.fillRect(tx + 12, torsoTop + 2, 6, 17, vestDark);
    if (!isBack) {
      pb.fillRect(tx + 9, torsoTop + 9, 2, 10, vestDark);
    }
  }

  if (w.hasApron) {
    const apronLit = PALETTE.paperWhite;
    const apronShade = PALETTE.paperShade;
    if (!isBack) {
      pb.fillRect(tx + 4, torsoTop + 5, 12, 16, PALETTE.outline);
      pb.fillRect(tx + 5, torsoTop + 6, 6, 14, apronLit);
      pb.fillRect(tx + 11, torsoTop + 6, 4, 14, apronShade);
      pb.fillRect(tx + 7, torsoTop + 13, 6, 4, mixRgb(apronShade, PALETTE.deskOak.left, 0.35));
      pb.drawLine(tx + 5, torsoTop + 2, tx + 5, torsoTop + 6, apronLit);
      pb.drawLine(tx + 14, torsoTop + 2, tx + 14, torsoTop + 6, apronShade);
    } else {
      pb.fillRect(tx + 2, torsoTop + 16, 16, 2, apronShade);
    }
  }

  // Collars, Ties, Hoodies, Scarves, Lanyards & Breast Pocket (Front vs Back)
  if (!isBack) {
    if (w.hasCollar) {
      pb.fillRect(tx + 6, torsoTop + 1, 8, 3, PALETTE.paperWhite);
      pb.fillRect(tx + 8, torsoTop + 3, 4, 2, PALETTE.paperShade);
      if (w.hasTie) {
        pb.fillRect(tx + 9, torsoTop + 4, 2, 11, PALETTE.screenCoral);
        pb.setPixel(tx + 9, torsoTop + 15, PALETTE.cushionCoral.right);
      } else {
        pb.setPixel(tx + 9, torsoTop + 7, PALETTE.paperWhite);
        pb.setPixel(tx + 9, torsoTop + 11, PALETTE.paperWhite);
      }
      // Tailored chest pocket + 2 clipped studio pens when not wearing apron
      if (!w.hasApron) {
        pb.fillRect(tx + 13, torsoTop + 6, 4, 4, mixRgb(w.shirtShade, PALETTE.outline, 0.2));
        pb.setPixel(tx + 14, torsoTop + 5, PALETTE.screenCoral);
        pb.setPixel(tx + 15, torsoTop + 5, PALETTE.brass.topHi);
      }
    }
    if (w.hasHoodie) {
      pb.fillRect(tx + 3, torsoTop, 14, 3, w.shirtShade);
      pb.fillRect(tx + 7, torsoTop + 4, 1, 5, PALETTE.paperWhite);
      pb.fillRect(tx + 12, torsoTop + 4, 1, 5, PALETTE.paperWhite);
      pb.fillRect(tx + 5, torsoTop + 14, 10, 5, PALETTE.outline);
      pb.fillRect(tx + 6, torsoTop + 15, 8, 3, mixRgb(w.shirtShade, PALETTE.outline, 0.15));
    }
    if (w.hasScarf) {
      pb.fillRect(tx + 4, torsoTop, 12, 4, PALETTE.outline);
      pb.fillRect(tx + 5, torsoTop + 1, 10, 2, PALETTE.screenCoral);
      pb.fillRect(tx + 6 + accessorySway, torsoTop + 4, 3, 6, PALETTE.cushionCoral.left);
      pb.setPixel(tx + 7 + accessorySway, torsoTop + 10, PALETTE.screenAmber);
    }
    if (w.hasLanyard) {
      const lx = tx + 10 + accessorySway;
      pb.drawLine(tx + 6, torsoTop + 2, lx, torsoTop + 9, PALETTE.screenCoral);
      pb.drawLine(tx + 13, torsoTop + 2, lx, torsoTop + 9, PALETTE.screenCoral);
      pb.fillRect(lx - 2, torsoTop + 9, 5, 6, PALETTE.outline);
      pb.fillRect(lx - 1, torsoTop + 10, 3, 4, PALETTE.paperWhite);
      pb.setPixel(lx, torsoTop + 11, PALETTE.screenGlowA);
    }
  } else {
    if (w.hasCollar) {
      pb.fillRect(tx + 6, torsoTop + 1, 8, 2, PALETTE.paperShade);
    }
    if (w.hasLanyard) {
      pb.drawLine(tx + 6, torsoTop + 1, tx + 13, torsoTop + 1, PALETTE.screenCoral);
    }
  }

  // Leather belt & brass buckle at hem
  pb.fillRect(tx + 1, torsoTop + torsoH - 3, 18, 2, PALETTE.deskWalnut.outline);
  if (!isBack) {
    pb.fillRect(tx + 8, torsoTop + torsoH - 3, 4, 2, PALETTE.brass.topHi);
    pb.setPixel(tx + 9, torsoTop + torsoH - 2, PALETTE.brass.outline);
  }

  // --- 3. ARMS & HANDS / CARRYING PAPERS ---
  if (walking) {
    if (carryingPapers) {
      drawCarryingArmsAndPapers(pb, cx, torsoTop, facing, sinW, w);
    } else {
      drawWalkingArms(pb, tx, torsoTop, facing, sinW, w);
    }
  } else if (idle) {
    const sip = Math.sin(timeSec * 1.4 + phase) > 0.3 ? -3 : 0;
    // Left arm relaxed
    pb.fillRect(tx - 3, torsoTop + 3, 4, 12, PALETTE.outline);
    pb.fillRect(tx - 2, torsoTop + 4, 2, 8, w.shirtBase);
    pb.fillRect(tx - 2, torsoTop + 12, 2, 3, w.skinTop);
    // Right arm lifting ceramic mug + tiny floating coffee steam puff
    pb.fillRect(tx + tw - 1, torsoTop + 2 + sip, 5, 9, PALETTE.outline);
    pb.fillRect(tx + tw, torsoTop + 3 + sip, 3, 5, w.shirtShade);
    pb.fillRect(tx + tw, torsoTop + 8 + sip, 3, 3, w.skinTop);
    pb.fillRect(tx + tw + 1, torsoTop + 5 + sip, 5, 5, PALETTE.outline);
    pb.fillRect(tx + tw + 2, torsoTop + 6 + sip, 3, 3, w.mugColor);
    pb.setPixel(tx + tw + 2, torsoTop + 6 + sip, PALETTE.coffeeDark);
    const steamTick = Math.floor(timeSec * 3.5 + phase) % 4;
    pb.blendPixel(tx + tw + 3 + (steamTick & 1), torsoTop + 3 + sip - steamTick, PALETTE.steam, 0.55);
  } else {
    // Seated working / asleep arms tucked + subtle stretch raise during stretch cycle
    const stretchRaise = isStretching ? -2 : 0;
    pb.fillRect(tx - 3, torsoTop + 3 + stretchRaise, 4, 11, PALETTE.outline);
    pb.fillRect(tx - 2, torsoTop + 4 + stretchRaise, 2, 8, w.shirtBase);
    pb.setPixel(tx - 2, torsoTop + 12 + stretchRaise, mixRgb(w.shirtBase, PALETTE.paperWhite, 0.25));
    pb.fillRect(tx + tw - 1, torsoTop + 3 + stretchRaise, 4, 11, PALETTE.outline);
    pb.fillRect(tx + tw, torsoTop + 4 + stretchRaise, 2, 8, w.shirtShade);
  }

  // --- 4. HEAD, NECK, EXPRESSIVE FACE, HAIR, GLASSES, HEADPHONES ---
  const headX = cx - 12;
  const headY = torsoTop - 22 + headBob;

  // Neck with chin shadow
  pb.fillRect(cx - 4, torsoTop - 3, 8, 5, PALETTE.outline);
  pb.fillRect(cx - 3, torsoTop - 2, 6, 3, w.skinShade);

  // Outer sculpted skull / jaw outline (22x22 inside 24x24 box)
  pb.fillRect(headX + 2, headY + 1, 20, 21, PALETTE.outline);
  pb.fillRect(headX + 1, headY + 3, 22, 17, PALETTE.outline);

  if (isBack) {
    // Back of head: warm skin jaw peek + ear edge + full multi-shaded hair back
    const earSideX = facingRight ? headX + 21 : headX + 1;
    pb.fillRect(earSideX, headY + 11, 2, 4, w.skinShade);
    drawBackHairStyle(pb, w, headX, headY, facingRight, hairBounce);
  } else {
    // Face fill & directional upper-left lighting
    pb.fillRect(headX + 2, headY + 3, 20, 17, w.skinTop);
    pb.fillRect(headX + 3, headY + 2, 18, 19, w.skinTop);
    // Cheek/jaw shading on right & chin underside
    pb.fillRect(headX + 17, headY + 5, 5, 13, w.skinShade);
    pb.fillRect(headX + 5, headY + 19, 14, 2, w.skinShade);
    pb.drawLine(headX + 4, headY + 4, headX + 4, headY + 11, mixRgb(w.skinTop, PALETTE.paperWhite, 0.22));

    // Ear with inner crease
    const earX = facingRight ? headX + 1 : headX + 21;
    pb.fillRect(earX, headY + 10, 2, 5, PALETTE.outline);
    pb.fillRect(earX + (facingRight ? 1 : 0), headY + 11, 1, 3, w.skinShade);

    const eyeShift = faceSign * 2;
    const leftEyeX = headX + 6 + eyeShift;
    const rightEyeX = headX + 14 + eyeShift;
    const eyeY = headY + 10;

    // Blush & optional freckles
    pb.fillRect(leftEyeX - 1, eyeY + 5, 3, 1, PALETTE.cheekRosy);
    pb.fillRect(rightEyeX + 1, eyeY + 5, 3, 1, PALETTE.cheekRosy);
    if (w.hasFreckles) {
      pb.setPixel(leftEyeX, eyeY + 4, w.skinShade);
      pb.setPixel(leftEyeX + 2, eyeY + 5, w.skinShade);
      pb.setPixel(rightEyeX, eyeY + 4, w.skinShade);
    }

    // Expressive eyes (4x4 px with iris, sclera, bright catchlight & subtle ambient glances!)
    const blinking = asleep || isBlinking(timeSec, blinkOffset);
    const glance = !walking && Math.sin(timeSec * 0.9 + phase * 2.1) > 0.72;
    const browRaise = !asleep && (isStretching || (w.quirkAnim === 'wavePhone' && Math.sin(timeSec * 5) > 0.3)) ? -1 : 0;
    const irisCol = w.eyeColor ?? hexToRgb('#384e66');
    for (const ex of [leftEyeX, rightEyeX]) {
      if (blinking) {
        pb.fillRect(ex, eyeY + 2, 3, 1, PALETTE.outline);
        pb.setPixel(ex + 1, eyeY + 3, w.skinShade);
      } else {
        pb.fillRect(ex, eyeY, 3, 1, PALETTE.outline); // upper lash
        pb.fillRect(ex, eyeY + 1, 3, 3, irisCol);
        const scleraX = glance ? ex + 1 : ex + (facingRight ? 0 : 2);
        const pupilX = glance ? ex + (facingRight ? 2 : 0) : ex + 1;
        pb.setPixel(scleraX, eyeY + 2, PALETTE.paperWhite); // sclera
        pb.setPixel(pupilX, eyeY + 2, PALETTE.outline); // pupil
        pb.setPixel(pupilX, eyeY + 1, PALETTE.paperWhite); // bright catchlight
      }
      // Shaped eyebrow with subtle expression bounce
      pb.fillRect(ex, eyeY - 2 + browRaise, 3, 1, w.hairDark);
    }

    // Sculpted nose bridge
    const noseX = headX + 11 + eyeShift;
    pb.setPixel(noseX, eyeY + 3, mixRgb(w.skinTop, PALETTE.paperWhite, 0.16));
    pb.fillRect(noseX, eyeY + 4, 2, 1, w.skinShade);

    // Expressive talking / humming / smiling / resting mouth
    const mouthX = headX + 10 + eyeShift;
    const mouthY = eyeY + 7;
    const isTalking =
      !asleep &&
      ((working && (w.quirkAnim === 'wavePhone' || w.quirkAnim === 'musicBob') && Math.sin(timeSec * 6.2 + phase) > 0.35) ||
        (walking && Math.sin(timeSec * 3.5 + phase) > 0.4));
    if (asleep) {
      pb.fillRect(mouthX + 1, mouthY, 2, 2, hexToRgb('#a64d47'));
    } else if (isTalking) {
      pb.drawLine(mouthX, mouthY, mouthX + 3, mouthY, hexToRgb('#9c4a44'));
      pb.setPixel(mouthX + 1, mouthY + 1, PALETTE.paperWhite);
      pb.setPixel(mouthX + 2, mouthY + 1, PALETTE.paperWhite);
    } else if (idle || walking) {
      pb.drawLine(mouthX, mouthY, mouthX + 2, mouthY, hexToRgb('#9c4a44'));
      pb.setPixel(mouthX + (facingRight ? 3 : -1), mouthY - 1, w.skinShade);
    } else {
      pb.fillRect(mouthX, mouthY, 3, 1, w.skinShade);
      pb.setPixel(mouthX + 1, mouthY + 1, hexToRgb('#a6645a'));
    }

    // Facial hair (beard / goatee / mustache)
    if (w.facialHair) {
      pb.fillRect(headX + 5 + eyeShift, mouthY + 2, 11, 2, w.facialHair);
      pb.fillRect(headX + 8 + eyeShift, mouthY - 1, 6, 1, w.facialHair);
    }

    // Detailed Glasses with temple arm & slow sweeping glass sheen
    if (w.hasGlasses) {
      const gc = PALETTE.brass.outline;
      const glintSlide = Math.floor((timeSec + phase) % 4) === 0 ? 1 : 0;
      for (const gx of [leftEyeX - 1, rightEyeX - 1]) {
        pb.drawLine(gx, eyeY - 1, gx + 4, eyeY - 1, gc);
        pb.drawLine(gx, eyeY + 4, gx + 4, eyeY + 4, gc);
        pb.drawLine(gx, eyeY, gx, eyeY + 3, gc);
        pb.drawLine(gx + 4, eyeY, gx + 4, eyeY + 3, gc);
        pb.setPixel(gx + 1 + glintSlide, eyeY, PALETTE.glassHighlight);
      }
      pb.drawLine(leftEyeX + 3, eyeY + 1, rightEyeX - 1, eyeY + 1, gc);
    }

    drawFrontHairStyle(pb, w, headX, headY, facingRight, hairBounce);
  }

  // Studio Headphones
  if (w.hasHeadphones) {
    pb.drawLine(headX + 3, headY - 1, headX + 20, headY - 1, PALETTE.charcoalMetal.outline);
    pb.drawLine(headX + 4, headY, headX + 19, headY, PALETTE.charcoalMetal.topHi);
    pb.fillRect(headX, headY + 9, 4, 8, PALETTE.charcoalMetal.outline);
    pb.fillRect(headX + 1, headY + 10, 2, 6, PALETTE.screenCoral);
    pb.fillRect(headX + 20, headY + 9, 4, 8, PALETTE.charcoalMetal.outline);
    pb.fillRect(headX + 21, headY + 10, 2, 6, PALETTE.screenCoral);
  }

  // Sleeping Zzz
  if (asleep) {
    drawFloatingSleepZ(pb, headX + 21, headY - 2, timeSec, phase);
  }

  return {
    headY,
    minX: Math.min(headX, tx - 5),
    maxX: Math.max(headX + 25, tx + tw + 6),
    minY: headY - 5,
    maxY: footY + 4,
  };
}

function drawDetailedLeg(pb, lx, hipY, footY, w, lit, lifted = false) {
  const legH = Math.max(8, footY - hipY);
  const legBase = lit ? w.pantsBase : w.pantsShade;
  const legHi = mixRgb(legBase, PALETTE.paperWhite, 0.2);

  pb.fillRect(lx, hipY, 6, legH, PALETTE.outline);
  pb.fillRect(lx + 1, hipY + 1, 4, legH - 2, legBase);
  if (lit) {
    pb.drawLine(lx + 1, hipY + 2, lx + 1, hipY + legH - 3, legHi);
  }
  // Knee crease & cuffed hem
  pb.fillRect(lx + 1, hipY + Math.floor(legH * 0.45), 4, 1, w.pantsShade);
  pb.fillRect(lx + 1, footY - 3, 4, 1, mixRgb(legBase, PALETTE.paperWhite, 0.28));

  drawDetailedShoe(pb, lx - 1, footY, w.shoeColor, lit, lifted);
}

function drawDetailedShoe(pb, x, y, color, lit, lifted = false) {
  const upper = lit ? color : mixRgb(color, PALETTE.outline, 0.25);
  const hi = mixRgb(upper, PALETTE.paperWhite, 0.35);
  const toeLift = lifted ? -1 : 0;

  pb.fillRect(x, y - 4, 8, 5, PALETTE.outline);
  pb.fillRect(x + 1, y - 3, 6, 2, upper);
  pb.fillRect(x + 1, y - 3 + toeLift, 3, 1, hi);
  pb.setPixel(x + 3, y - 3, PALETTE.paperWhite); // lace pixel
  pb.fillRect(x + 1, y - 1, 6, 1, PALETTE.paperWhite); // crisp rubber sole
}

function drawWalkingArms(pb, tx, torsoTop, facing, sinW, w) {
  const tw = 20;
  const facingRight = facing === 'frontRight' || facing === 'backRight';
  const swingA = Math.round(-sinW * 5);
  const swingB = Math.round(sinW * 5);

  const drawArm = (ax, swing, isLeft) => {
    const sleeve = isLeft ? w.shirtBase : w.shirtShade;
    const cuff = mixRgb(sleeve, PALETTE.paperWhite, 0.24);
    const armY = torsoTop + 3;
    // Upper arm angled slightly forward/back with stride
    const elbowX = ax + Math.round(swing * 0.5);
    const elbowY = armY + 6;
    const handX = ax + swing + (facingRight ? 1 : -1);
    const handY = armY + 12 - Math.abs(Math.round(swing * 0.25));

    // Shoulder & sleeve
    pb.fillRect(ax - 1, armY - 1, 5, 7, PALETTE.outline);
    pb.fillRect(ax, armY, 3, 5, sleeve);
    pb.drawLine(ax, armY, elbowX + 1, elbowY, PALETTE.outline);
    pb.fillRect(elbowX - 1, elbowY - 2, 5, 5, PALETTE.outline);
    pb.fillRect(elbowX, elbowY - 1, 3, 3, sleeve);
    pb.fillRect(elbowX, elbowY + 1, 3, 1, cuff);

    // Forearm & articulated hand + watch
    pb.fillRect(handX - 1, handY - 3, 5, 6, PALETTE.outline);
    pb.fillRect(handX, handY - 2, 3, 4, w.skinTop);
    pb.setPixel(handX + 2, handY + 1, w.skinShade);
    if (isLeft && w.hasWatch) {
      pb.fillRect(handX, handY - 2, 3, 1, PALETTE.brass.topHi);
    }
  };

  drawArm(tx - 2, swingA, true);
  drawArm(tx + tw - 2, swingB, false);
}

/**
 * Distinct walking pose cradling a multi-layered stack of crisp paper sheets & project folder!
 */
function drawCarryingArmsAndPapers(pb, cx, torsoTop, facing, sinW, w) {
  const isBack = facing === 'backLeft' || facing === 'backRight';
  const facingRight = facing === 'frontRight' || facing === 'backRight';
  const dir = facingRight ? 1 : -1;
  const stepBob = Math.round(Math.abs(sinW) * 1.5);
  const paperBob = stepBob;

  if (isBack) {
    // Papers peek out visibly at the front side edge when walking away
    const px = cx + dir * 7;
    const py = torsoTop + 5 + paperBob;
    pb.fillRect(px - 3, py, 8, 9, PALETTE.outline);
    pb.fillRect(px - 2, py + 1, 6, 7, PALETTE.paperWhite);
    pb.fillRect(px - 2, py + 6, 6, 2, PALETTE.sofaMustard.top);
    // Elbows tucked forward
    pb.fillRect(cx - 12, torsoTop + 3, 4, 9, PALETTE.outline);
    pb.fillRect(cx - 11, torsoTop + 4, 2, 7, w.shirtBase);
    pb.fillRect(cx + 8, torsoTop + 3, 4, 9, PALETTE.outline);
    pb.fillRect(cx + 9, torsoTop + 4, 2, 7, w.shirtShade);
    return;
  }

  // Front/side cradling pose: upper arms forward, paper stack centered slightly toward facing side
  const stackX = cx - 6 + dir * 2;
  const stackY = torsoTop + 6 + paperBob;

  // Back shoulder arm
  const backArmX = cx - dir * 10;
  pb.fillRect(backArmX - 1, torsoTop + 3, 5, 9, PALETTE.outline);
  pb.fillRect(backArmX, torsoTop + 4, 3, 7, w.shirtShade);

  // Big stack of crisp papers + manila/coral folder + brass binder clip + fluttering corner sheet!
  pb.fillRect(stackX - 1, stackY - 1, 16, 12, PALETTE.outline);
  // Bottom coral/gold folder
  pb.fillRect(stackX, stackY + 7, 14, 3, PALETTE.screenCoral);
  pb.fillRect(stackX + 1, stackY + 6, 12, 2, PALETTE.sofaMustard.top);
  // Stepped crisp white & cream paper layers
  pb.fillRect(stackX, stackY + 3, 14, 4, PALETTE.paperShade);
  pb.fillRect(stackX, stackY, 14, 4, PALETTE.paperWhite);
  // Brass binder clip & fountain pen resting atop stack
  pb.fillRect(stackX + 6, stackY - 2, 3, 2, PALETTE.brass.topHi);
  pb.drawLine(stackX + 10, stackY + 1, stackX + 13, stackY - 1, PALETTE.charcoalMetal.outline);
  // Tiny ink text lines on top sheet
  pb.fillRect(stackX + 2, stackY + 1, 7, 1, PALETTE.charcoalMetal.left);
  pb.fillRect(stackX + 2, stackY + 3, 6, 1, PALETTE.charcoalMetal.left);
  // Sticky note tab sticking out of side
  pb.fillRect(stackX + 12, stackY + 2, 3, 2, PALETTE.stickyYellow);
  // Fluttering top page corner synced with stride
  if (Math.sin(sinW * 1.5) > 0) {
    pb.fillRect(stackX + 1, stackY - 2, 4, 2, PALETTE.paperWhite);
  }

  // Left & Right gripping forearms and thumbs clamping the stack!
  const leftGripX = stackX - 3;
  const rightGripX = stackX + 12;
  pb.fillRect(cx - 12, torsoTop + 3, 5, 9, PALETTE.outline);
  pb.fillRect(cx - 11, torsoTop + 4, 3, 7, w.shirtBase);
  pb.fillRect(leftGripX, stackY + 4, 4, 4, PALETTE.outline);
  pb.fillRect(leftGripX + 1, stackY + 5, 2, 2, w.skinTop);

  pb.fillRect(cx + 8, torsoTop + 3, 5, 9, PALETTE.outline);
  pb.fillRect(cx + 9, torsoTop + 4, 3, 7, w.shirtShade);
  pb.fillRect(rightGripX, stackY + 3, 4, 4, PALETTE.outline);
  pb.fillRect(rightGripX + 1, stackY + 4, 2, 2, w.skinTop);
}

function drawFrontHairStyle(pb, w, hx, hy, facingRight, hairBounce = 0) {
  const hb = w.hairBase;
  const hd = w.hairDark;
  const hh = w.hairHighlight;

  if (w.hasBeanie) {
    pb.fillRect(hx + 2, hy - 3, 20, 9, PALETTE.outline);
    pb.fillRect(hx + 3, hy - 2, 18, 5, PALETTE.cushionCoral.top);
    pb.fillRect(hx + 6, hy - 2, 8, 2, PALETTE.cushionCoral.topHi);
    pb.fillRect(hx + 3, hy + 2, 18, 4, PALETTE.cushionCoral.left);
    // Ribbed cuff stripes
    for (let x = hx + 5; x < hx + 20; x += 3) {
      pb.drawLine(x, hy + 2, x, hy + 5, PALETTE.cushionCoral.right);
    }
    pb.fillEllipse(hx + 12, hy - 4, 3, 2, PALETTE.cushionCoral.topHi);
    return;
  }

  if (w.hasCap) {
    pb.fillRect(hx + 2, hy - 3, 20, 8, PALETTE.outline);
    pb.fillRect(hx + 3, hy - 2, 18, 6, PALETTE.sofaTeal.top);
    pb.fillRect(hx + 7, hy - 1, 5, 3, PALETTE.paperWhite); // front cap patch
    const brimX = facingRight ? hx + 15 : hx - 2;
    pb.fillRect(brimX, hy + 2, 10, 3, PALETTE.outline);
    pb.fillRect(brimX + 1, hy + 3, 8, 1, PALETTE.sofaTeal.topHi);
    return;
  }

  switch (w.hairStyle) {
    case 'curlyBun':
      pb.fillRect(hx + 2, hy - 2, 20, 7, PALETTE.outline);
      pb.fillRect(hx + 3, hy - 1, 18, 5, hb);
      pb.fillRect(hx + 5, hy, 8, 2, hh);
      pb.fillRect(hx, hy + 3, 4, 11, PALETTE.outline);
      pb.fillRect(hx + 1, hy + 4, 2, 9, hb);
      pb.fillRect(hx + 20, hy + 3, 4, 10, PALETTE.outline);
      pb.fillRect(hx + 21, hy + 4, 2, 8, hd);
      pb.fillEllipse(hx + 17, hy - 4 + hairBounce, 4, 3, PALETTE.outline);
      pb.fillEllipse(hx + 17, hy - 4 + hairBounce, 3, 2, hb);
      pb.fillRect(hx + 15, hy - 6 + hairBounce, 3, 1, hh);
      break;
    case 'ponytail':
      pb.fillRect(hx + 2, hy - 2, 20, 6, PALETTE.outline);
      pb.fillRect(hx + 3, hy - 1, 18, 4, hb);
      pb.fillRect(hx + 5, hy, 9, 1, hh);
      pb.fillRect(hx + 1, hy + 3, 3, 8, hb);
      pb.fillRect(hx + 20, hy + 3, 3, 8, hd);
      // Bouncy side ponytail cascade
      pb.fillRect(facingRight ? hx - 2 : hx + 21, hy + 4 + hairBounce, 5, 11, PALETTE.outline);
      pb.fillRect(facingRight ? hx - 1 : hx + 22, hy + 5 + hairBounce, 3, 9, hb);
      pb.setPixel(facingRight ? hx : hx + 22, hy + 5 + hairBounce, PALETTE.screenCoral);
      break;
    case 'wavy':
      pb.fillRect(hx + 2, hy - 2, 20, 6, PALETTE.outline);
      pb.fillRect(hx + 3, hy - 1, 18, 4, hb);
      pb.fillRect(hx + 5, hy, 7, 2, hh);
      pb.fillRect(hx, hy + 3, 4, 16 + hairBounce, PALETTE.outline);
      pb.fillRect(hx + 1, hy + 4, 3, 14 + hairBounce, hb);
      pb.fillRect(hx + 1, hy + 7, 1, 5, hh);
      pb.fillRect(hx + 20, hy + 3, 4, 16 + hairBounce, PALETTE.outline);
      pb.fillRect(hx + 20, hy + 4, 3, 14 + hairBounce, hd);
      break;
    case 'afro':
      pb.fillEllipse(hx + 12, hy + 2, 13, 8, PALETTE.outline);
      pb.fillEllipse(hx + 12, hy + 2, 12, 7, hb);
      pb.fillEllipse(hx + 9, hy - 1, 5, 2, hh);
      pb.fillRect(hx + 4, hy + 5, 16, 2, hb);
      break;
    case 'fade':
      pb.fillRect(hx + 3, hy - 3, 18, 7, PALETTE.outline);
      pb.fillRect(hx + 4, hy - 2, 16, 5, hb);
      pb.fillRect(hx + 6, hy - 1, 9, 1, hh);
      pb.fillRect(hx + 2, hy + 3, 2, 5, hd);
      pb.fillRect(hx + 20, hy + 3, 2, 5, hd);
      break;
    case 'messyPart':
      pb.fillRect(hx + 2, hy - 2, 20, 7, PALETTE.outline);
      pb.fillRect(hx + 3, hy - 1, 18, 5, hb);
      pb.fillRect(hx + 4, hy + 4, 3, 2, hb);
      pb.fillRect(hx + 10, hy + 4, 3, 2, hb);
      pb.fillRect(hx + 16, hy + 4, 3, 2, hd);
      pb.fillRect(hx + 6, hy, 8, 2, hh);
      pb.fillRect(hx + 20, hy + 3, 3, 6, hd);
      break;
    case 'undercut':
      pb.fillRect(hx + 2, hy - 3, 20, 8, PALETTE.outline);
      pb.fillRect(hx + 3, hy - 2, 18, 6, hb);
      pb.fillRect(hx + 5, hy - 1, 9, 2, hh);
      pb.fillRect(hx + 16, hy + 1, 5, 3, hd);
      break;
    case 'bob':
    default:
      pb.fillRect(hx + 2, hy - 2, 20, 6, PALETTE.outline);
      pb.fillRect(hx + 3, hy - 1, 18, 4, hb);
      pb.fillRect(hx + 5, hy, 8, 2, hh);
      pb.fillRect(hx, hy + 3, 4, 13, PALETTE.outline);
      pb.fillRect(hx + 1, hy + 4, 3, 11, hb);
      pb.fillRect(hx + 20, hy + 3, 4, 13, PALETTE.outline);
      pb.fillRect(hx + 20, hy + 4, 3, 11, hd);
      pb.fillRect(hx + 1, hy + 7, 2, 3, hh);
      break;
  }
}

function drawBackHairStyle(pb, w, hx, hy, facingRight, hairBounce = 0) {
  const hb = w.hairBase;
  const hd = w.hairDark;
  const hh = w.hairHighlight;

  if (w.hasBeanie) {
    pb.fillRect(hx + 2, hy - 3, 20, 16, PALETTE.outline);
    pb.fillRect(hx + 3, hy - 2, 18, 12, PALETTE.cushionCoral.left);
    pb.fillRect(hx + 5, hy - 1, 8, 2, PALETTE.cushionCoral.top);
    pb.fillEllipse(hx + 12, hy - 4, 3, 2, PALETTE.cushionCoral.topHi);
    pb.fillRect(hx + 4, hy + 13, 16, 6, hd);
    return;
  }

  if (w.hasCap) {
    pb.fillRect(hx + 2, hy - 3, 20, 14, PALETTE.outline);
    pb.fillRect(hx + 3, hy - 2, 18, 11, PALETTE.sofaTeal.left);
    pb.fillRect(hx + 8, hy + 6, 8, 3, PALETTE.paperShade);
    pb.fillRect(hx + 4, hy + 11, 16, 8, hd);
    return;
  }

  // Full back hair coverage
  const backLen = w.hairStyle === 'wavy' || w.hairStyle === 'bob' ? 20 : 15;
  pb.fillRect(hx + 2, hy - 2, 20, backLen, PALETTE.outline);
  pb.fillRect(hx + 3, hy - 1, 13, backLen - 2, hb);
  pb.fillRect(hx + 15, hy - 1, 6, backLen - 2, hd);
  pb.fillRect(hx + 5, hy + 1, 8, 2, hh);

  if (w.hairStyle === 'curlyBun') {
    pb.fillEllipse(hx + 13, hy - 4 + hairBounce, 4, 3, PALETTE.outline);
    pb.fillEllipse(hx + 13, hy - 4 + hairBounce, 3, 2, hb);
    pb.setPixel(hx + 11, hy - 5 + hairBounce, hh);
  } else if (w.hairStyle === 'ponytail') {
    pb.fillRect(hx + 9, hy + 5 + hairBounce, 6, 13, PALETTE.outline);
    pb.fillRect(hx + 10, hy + 6 + hairBounce, 4, 11, hb);
    pb.fillRect(hx + 10, hy + 5 + hairBounce, 4, 2, PALETTE.screenCoral);
  } else if (w.hairStyle === 'afro') {
    pb.fillEllipse(hx + 12, hy + 4, 13, 10, PALETTE.outline);
    pb.fillEllipse(hx + 12, hy + 4, 12, 9, hb);
    pb.fillEllipse(hx + 9, hy - 1, 6, 2, hh);
  } else if (w.hairStyle === 'undercut' || w.hairStyle === 'fade') {
    pb.fillRect(hx + 5, hy + 12, 14, 7, w.skinShade);
  }
}

function drawFloatingSleepZ(pb, x, y, timeSec, phase) {
  const zCycle = (timeSec * 0.5 + phase) % 1;
  if (zCycle < 0.85) {
    const zx = x + Math.round(zCycle * 6);
    const zy = y - Math.round(zCycle * 16);
    const alpha = Math.sin(zCycle * Math.PI);
    pb.blendPixel(zx, zy, PALETTE.paperWhite, alpha);
    pb.blendPixel(zx + 1, zy, PALETTE.paperWhite, alpha);
    pb.blendPixel(zx + 2, zy, PALETTE.paperWhite, alpha);
    pb.blendPixel(zx + 2, zy + 1, PALETTE.paperWhite, alpha);
    pb.blendPixel(zx + 1, zy + 2, PALETTE.paperWhite, alpha);
    pb.blendPixel(zx, zy + 3, PALETTE.paperWhite, alpha);
    pb.blendPixel(zx + 1, zy + 3, PALETTE.paperWhite, alpha);
    pb.blendPixel(zx + 2, zy + 3, PALETTE.paperWhite, alpha);
  }
}

/**
 * Mochi the Sleeping Orange Tabby Cat curled on the Break Room rug + tiny ceramic bowl & yarn ball
 */
export function drawSleepingCat(pb, timeSec) {
  const p = gridToScreen(36.2, 26.8, 0);
  const cx = p.x;
  const cy = p.y;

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
