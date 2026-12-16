import { WORLD_SCALE, gridToScreen } from './isoMath.js';
import { PALETTE, hexToRgb, mixRgb } from './palette.js';
import { PixelBuffer } from './pixelBuffer.js';

export const CHAR_SCALE = 4;
const SPRITE_PER_BUFFER = CHAR_SCALE / WORLD_SCALE;

export const CHAR_SPRITE_W = 136;
export const CHAR_SPRITE_H = 192;
export const CHAR_ANCHOR_X = 68;
export const CHAR_ANCHOR_Y = 176;

const HAND_SPRITE_W = 96;
const HAND_SPRITE_H = 64;

const MOUTH_SLEEP = hexToRgb('#a64d47');
const MOUTH_TALK = hexToRgb('#9c4a44');
const MOUTH_REST = hexToRgb('#a6645a');
const DEFAULT_EYE_IRIS = hexToRgb('#384e66');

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
 * Draws a 4x close-up high-resolution (136x192 px) character into `charPb` and composites it
 * onto `targetCtx` with pixel-accurate isometric occlusion against the 2x `worldPb.depthBuf`.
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

  if (isWalking) {
    const stride = Math.abs(Math.sin(timeSec * 7.8 + index * 0.83));
    worldPb.fillDitheredShadowEllipse(base.x, base.y + 2, 14 - stride * 3, 8, 0.3);
  }

  charPb.clearTransparent();
  const bounds = renderHighResCharacter(charPb, w, workerState, facing, carryingPapers, timeSec, index);

  const bx0 = base.x - CHAR_ANCHOR_X / SPRITE_PER_BUFFER;
  const by0 = base.y - CHAR_ANCHOR_Y / SPRITE_PER_BUFFER;

  compositeWithWorldDepth(worldPb, charPb, charCanvas, charCtx, targetCtx, xform, bx0, by0, depth);

  return {
    x: Math.round(base.x / WORLD_SCALE),
    y: Math.round((by0 + (bounds.headY + 36) / SPRITE_PER_BUFFER) / WORLD_SCALE),
    boundsX: (bx0 + bounds.minX / SPRITE_PER_BUFFER) / WORLD_SCALE,
    boundsY: (by0 + bounds.minY / SPRITE_PER_BUFFER) / WORLD_SCALE,
    boundsW: (bounds.maxX - bounds.minX) / SPRITE_PER_BUFFER / WORLD_SCALE,
    boundsH: (bounds.maxY - bounds.minY) / SPRITE_PER_BUFFER / WORLD_SCALE,
    depth,
  };
}

/**
 * Renders 4x high-resolution forearms, cuffs, watch, and articulated fingers over the keyboard.
 */
export function drawAndCompositeHandsOverlay(worldPb, targetCtx, xform, w, workerState, timeSec, index) {
  if (workerState === 'idle' || workerState === 'walking' || workerState === 'carrying') return;

  const phase = index * 0.83;
  const isAsleep = workerState === 'asleep';
  let tapA = 0;
  let tapB = 0;

  if (!isAsleep) {
    if (w.quirkAnim === 'sketchStylus') {
      tapA = Math.round(Math.sin(timeSec * 4.5 + phase) * 6);
      tapB = Math.round(Math.cos(timeSec * 3.5 + phase) * 4);
    } else if (w.quirkAnim === 'stampBox' || w.quirkAnim === 'penTap') {
      tapA = Math.sin(timeSec * 7 + phase) > 0.65 ? -6 : 0;
      tapB = 0;
    } else if (w.quirkAnim === 'wavePhone') {
      tapA = Math.sin(timeSec * 3.2 + phase) > 0.4 ? -8 : 0;
      tapB = Math.round(Math.cos(timeSec * 10 + phase) * 4);
    } else {
      tapA = Math.round(Math.sin(timeSec * 14 + phase) * 4);
      tapB = Math.round(Math.cos(timeSec * 13 + phase) * 4);
    }
  }

  handPb.clearTransparent();
  let anchorScreen;
  if (w.orientation === 'frontLeft') {
    anchorScreen = gridToScreen(w.deskI + 0.88, w.deskJ + 0.2, 13);
    drawHiResHandPair(handPb, 32, 32 + tapA, 64, 28 + tapB, w, true);
    if (!isAsleep && w.quirkAnim === 'sketchStylus') {
      handPb.drawLine(28, 36 + tapA, 16, 24 + tapA, PALETTE.charcoalMetal.outline);
      handPb.drawLine(28, 37 + tapA, 16, 25 + tapA, PALETTE.charcoalMetal.left);
      handPb.fillRect(15, 23 + tapA, 2, 2, PALETTE.screenGlowA);
    }
    if (!isAsleep && w.quirkAnim === 'scanReel') {
      handPb.fillRect(70, 26 + tapB, 4, 4, Math.sin(timeSec * 8) > 0 ? PALETTE.screenCoral : PALETTE.paperWhite);
    }
  } else {
    anchorScreen = gridToScreen(w.deskI + 0.19, w.deskJ + 1.0, 13);
    drawHiResHandPair(handPb, 28, 28 + tapA, 60, 36 + tapB, w, false);
  }

  const bx0 = anchorScreen.x - HAND_SPRITE_W / (2 * SPRITE_PER_BUFFER);
  const by0 = anchorScreen.y - HAND_SPRITE_H / (2 * SPRITE_PER_BUFFER);
  const handDepth = w.deskI + w.deskW + (w.deskJ + w.deskD) + 0.4;

  compositeWithWorldDepth(worldPb, handPb, handCanvas, handCtx, targetCtx, xform, bx0, by0, handDepth);
}

function drawHiResHandPair(pb, lx, ly, rx, ry, w, leftLit) {
  const sleeveL = leftLit ? w.shirtBase : w.shirtShade;
  const sleeveR = w.shirtShade;
  const cuffL = mixRgb(sleeveL, PALETTE.paperWhite, 0.25);
  const cuffR = mixRgb(sleeveR, PALETTE.paperWhite, 0.18);

  // Left forearm + tailored cuff + watch + individual fingers
  pb.fillRect(lx - 8, ly - 8, 14, 10, PALETTE.outline);
  pb.fillRect(lx - 6, ly - 6, 10, 6, sleeveL);
  pb.fillRect(lx - 6, ly - 2, 10, 2, cuffL);
  if (w.hasWatch) pb.fillRect(lx - 4, ly, 6, 2, PALETTE.brass.topHi);
  pb.fillRect(lx - 6, ly + 2, 10, 8, PALETTE.outline);
  pb.fillRect(lx - 4, ly + 2, 6, 6, w.skinTop);
  pb.fillRect(lx - 4, ly + 6, 1, 2, w.skinShade);
  pb.fillRect(lx - 1, ly + 6, 1, 2, w.skinShade);
  pb.fillRect(lx + 1, ly + 6, 1, 2, w.skinShade);

  // Right forearm + cuff + fingers
  pb.fillRect(rx - 6, ry - 8, 14, 10, PALETTE.outline);
  pb.fillRect(rx - 4, ry - 6, 10, 6, sleeveR);
  pb.fillRect(rx - 4, ry - 2, 10, 2, cuffR);
  pb.fillRect(rx - 4, ry + 2, 10, 8, PALETTE.outline);
  pb.fillRect(rx - 2, ry + 2, 6, 6, w.skinTop);
  pb.fillRect(rx - 2, ry + 6, 1, 2, w.skinShade);
  pb.fillRect(rx, ry + 6, 1, 2, w.skinShade);
  pb.fillRect(rx + 2, ry + 6, 1, 2, w.skinShade);
}

function compositeWithWorldDepth(worldPb, spritePb, sCanvas, sCtx, targetCtx, xform, bx0, by0, objDepth) {
  if (!sCanvas || !sCtx || !targetCtx) return;

  const sData = spritePb.data;
  const sw = spritePb.width;
  const sh = spritePb.height;
  const ww = worldPb.width;
  const wh = worldPb.height;
  const zBuf = worldPb.depthBuf;

  for (let sy = 0; sy < sh; sy++) {
    const wy = Math.floor(by0 + sy / SPRITE_PER_BUFFER);
    if (wy < 0 || wy >= wh) {
      const rowOff = sy * sw * 4;
      for (let sx = 0; sx < sw; sx++) {
        sData[rowOff + sx * 4 + 3] = 0;
      }
      continue;
    }
    const zRow = wy * ww;
    const rowOff = sy * sw * 4;
    for (let sx = 0; sx < sw; sx++) {
      const aIdx = rowOff + sx * 4 + 3;
      if (sData[aIdx] === 0) continue;
      const wx = Math.floor(bx0 + sx / SPRITE_PER_BUFFER);
      if (wx >= 0 && wx < ww && zBuf[zRow + wx] > objDepth) {
        sData[aIdx] = 0;
      }
    }
  }

  sCtx.putImageData(spritePb.imageData, 0, 0);
  const lx0 = bx0 / WORLD_SCALE;
  const ly0 = by0 / WORLD_SCALE;
  const dx = Math.round(xform.drawX + lx0 * xform.effScale * xform.dpr);
  const dy = Math.round(xform.drawY + ly0 * xform.effScale * xform.dpr);
  const dw = Math.round((sw / CHAR_SCALE) * xform.effScale * xform.dpr);
  const dh = Math.round((sh / CHAR_SCALE) * xform.effScale * xform.dpr);
  targetCtx.imageSmoothingEnabled = false;
  targetCtx.drawImage(sCanvas, dx, dy, dw, dh);
}

/**
 * Full 4x close-up character sprite renderer inside 136x192 buffer.
 * Crafted with balanced head proportions, textured bangs, glossy catchlight eyes,
 * tailored collars/lanyards/hoodies/aprons, and distinct walking / paper-carrying animations.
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

  const strideSpread = walking ? Math.round(sinW * 10) : 0;
  const liftL = walking ? Math.max(0, Math.round(cosW * 8)) : 0;
  const liftR = walking ? Math.max(0, Math.round(-cosW * 8)) : 0;
  const walkBounce = walking ? -Math.round(Math.abs(cosW) * 4) : 0;
  const accessorySway = walking ? Math.round(sinW * 2.8) : 0;
  const hairBounce = walking
    ? Math.round(cosW * 2)
    : working && w.quirkAnim === 'musicBob' && Math.sin(timeSec * 6.5 + phase) > 0.15
      ? 2
      : 0;

  const stretchCycle = (timeSec + phase * 1.9) % 11.5;
  const isStretching = working && stretchCycle > 10.1 && stretchCycle < 11.2;
  const breath = walking
    ? 0
    : isStretching
      ? -2
      : Math.sin(timeSec * (asleep ? 1.4 : 2.2) + phase) > 0.45
        ? -2
        : 0;

  let quirkBob = 0;
  if (working && !isStretching) {
    if (w.quirkAnim === 'musicBob') {
      quirkBob = Math.sin(timeSec * 6.5 + phase) > 0.15 ? 4 : 0;
    } else if (w.quirkAnim === 'fastType' || w.quirkAnim === 'sketchStylus') {
      quirkBob = Math.sin(timeSec * 7.5 + phase) > 0.72 ? 2 : 0;
    } else if (w.quirkAnim === 'nodSlow') {
      quirkBob = Math.sin(timeSec * 2.0 + phase) > 0.75 ? 2 : 0;
    }
  }
  const headDrop = asleep ? 18 : 0;
  const headBob = breath + quirkBob + headDrop + (walking ? Math.round(-Math.abs(sinW) * 3) : 0);
  const footTap = working && Math.sin(timeSec * 5.0 + phase) > 0.74 ? -4 : 0;

  // --- 1. LEGS, TROUSER FOLDS & LACE SHOES ---
  const hipY = footY - 42 + walkBounce;
  const leftLegX = cx - 14 + (walking ? Math.round(strideSpread * 0.65) : 0);
  const rightLegX = cx + 2 + (walking ? Math.round(-strideSpread * 0.65) : 0);
  const leftFootY = footY - liftL + footTap;
  const rightFootY = footY - liftR + 2;

  if (strideSpread < 0) {
    drawDetailedLeg(pb, leftLegX, hipY, leftFootY, w, true, liftL > 2);
    drawDetailedLeg(pb, rightLegX, hipY, rightFootY, w, false, liftR > 2);
  } else {
    drawDetailedLeg(pb, rightLegX, hipY, rightFootY, w, false, liftR > 2);
    drawDetailedLeg(pb, leftLegX, hipY, leftFootY, w, true, liftL > 2);
  }

  // --- 2. TAILORED TORSO, SHOULDERS, BELT, COLLARS, LANYARDS, VESTS, APRONS ---
  const torsoH = 46;
  const torsoTop = hipY - torsoH + breath + (asleep ? 6 : 0);
  const tx = cx - 20;
  const tw = 40;

  if (isBack && w.hasHoodie) {
    pb.fillRect(tx + 6, torsoTop - 4, 28, 14, PALETTE.outline);
    pb.fillRect(tx + 8, torsoTop - 2, 24, 10, w.shirtShade);
    pb.fillRect(tx + 12, torsoTop, 16, 4, w.shirtBase);
  }

  // Rounded sloped torso silhouette (carving top outer 2x2 corners for tailored shoulders)
  pb.fillRect(tx + 2, torsoTop, tw - 4, 3, PALETTE.outline);
  pb.fillRect(tx, torsoTop + 3, tw, torsoH - 3, PALETTE.outline);
  pb.fillRect(tx + 2, torsoTop + 2, 22, torsoH - 4, w.shirtBase);
  pb.fillRect(tx + 24, torsoTop + 2, 14, torsoH - 4, w.shirtShade);
  const shirtHi = mixRgb(w.shirtBase, PALETTE.paperWhite, 0.28);
  const shirtEdgeHi = mixRgb(w.shirtBase, PALETTE.paperWhite, 0.16);
  pb.fillRect(tx + 4, torsoTop + 2, 20, 2, shirtHi);
  pb.fillRect(tx + 2, torsoTop + 4, 2, 24, shirtEdgeHi);

  // Stripes
  if (w.shirtStripe) {
    const stripeDark = mixRgb(w.shirtStripe, w.shirtShade, 0.38);
    for (const sy of [torsoTop + 10, torsoTop + 20, torsoTop + 30]) {
      pb.fillRect(tx + 2, sy, 22, 4, w.shirtStripe);
      pb.fillRect(tx + 24, sy, 14, 4, stripeDark);
    }
  }

  // Soft garment folds & seam stitch
  pb.fillRect(tx + 10, torsoTop + 24, 3, 10, w.shirtShade);
  pb.fillRect(tx + 16, torsoTop + 28, 2, 6, w.shirtShade);

  if (w.hasVest) {
    const vestDark = mixRgb(w.pantsBase, PALETTE.outline, 0.25);
    const vestBase = mixRgb(w.pantsBase, PALETTE.paperWhite, 0.08);
    pb.fillRect(tx + 4, torsoTop + 4, 12, 34, vestBase);
    pb.fillRect(tx + 24, torsoTop + 4, 12, 34, vestDark);
    if (!isBack) {
      pb.fillRect(tx + 18, torsoTop + 18, 4, 20, vestDark);
      pb.fillRect(tx + 19, torsoTop + 22, 2, 2, PALETTE.brass.topHi);
      pb.fillRect(tx + 19, torsoTop + 30, 2, 2, PALETTE.brass.topHi);
    }
  }

  if (w.hasApron) {
    const apronLit = PALETTE.paperWhite;
    const apronShade = PALETTE.paperShade;
    if (!isBack) {
      pb.fillRect(tx + 8, torsoTop + 10, 24, 32, PALETTE.outline);
      pb.fillRect(tx + 10, torsoTop + 12, 12, 28, apronLit);
      pb.fillRect(tx + 22, torsoTop + 12, 8, 28, apronShade);
      pb.fillRect(tx + 14, torsoTop + 26, 12, 8, mixRgb(apronShade, PALETTE.deskOak.left, 0.35));
      pb.fillRect(tx + 10, torsoTop + 4, 3, 8, apronLit);
      pb.fillRect(tx + 27, torsoTop + 4, 3, 8, apronShade);
    } else {
      pb.fillRect(tx + 4, torsoTop + 32, 32, 4, apronShade);
    }
  }

  if (!isBack) {
    if (w.hasCollar) {
      pb.fillRect(tx + 12, torsoTop + 2, 16, 6, PALETTE.paperWhite);
      pb.fillRect(tx + 16, torsoTop + 6, 8, 4, PALETTE.paperShade);
      if (w.hasTie) {
        pb.fillRect(tx + 18, torsoTop + 8, 4, 22, PALETTE.screenCoral);
        pb.fillRect(tx + 18, torsoTop + 30, 4, 2, PALETTE.cushionCoral.right);
        pb.fillRect(tx + 18, torsoTop + 14, 4, 2, PALETTE.paperWhite);
      } else {
        pb.fillRect(tx + 18, torsoTop + 14, 2, 2, PALETTE.paperWhite);
        pb.fillRect(tx + 18, torsoTop + 22, 2, 2, PALETTE.paperWhite);
      }
      if (!w.hasApron) {
        pb.fillRect(tx + 26, torsoTop + 12, 8, 8, mixRgb(w.shirtShade, PALETTE.outline, 0.2));
        pb.fillRect(tx + 28, torsoTop + 9, 2, 4, PALETTE.screenCoral);
        pb.fillRect(tx + 31, torsoTop + 10, 2, 3, PALETTE.brass.topHi);
      }
    }
    if (w.hasHoodie) {
      pb.fillRect(tx + 6, torsoTop, 28, 6, w.shirtShade);
      pb.fillRect(tx + 14, torsoTop + 8, 2, 10, PALETTE.paperWhite);
      pb.fillRect(tx + 24, torsoTop + 8, 2, 10, PALETTE.paperWhite);
      pb.fillRect(tx + 10, torsoTop + 28, 20, 10, PALETTE.outline);
      pb.fillRect(tx + 12, torsoTop + 30, 16, 6, mixRgb(w.shirtShade, PALETTE.outline, 0.15));
    }
    if (w.hasScarf) {
      pb.fillRect(tx + 8, torsoTop, 24, 8, PALETTE.outline);
      pb.fillRect(tx + 10, torsoTop + 2, 20, 4, PALETTE.screenCoral);
      pb.fillRect(tx + 12 + accessorySway, torsoTop + 8, 6, 12, PALETTE.cushionCoral.left);
      pb.fillRect(tx + 13 + accessorySway, torsoTop + 18, 4, 2, PALETTE.screenAmber);
    }
    if (w.hasLanyard) {
      const lx = tx + 20 + accessorySway;
      pb.drawLine(tx + 12, torsoTop + 4, lx, torsoTop + 18, PALETTE.screenCoral);
      pb.drawLine(tx + 13, torsoTop + 4, lx + 1, torsoTop + 18, PALETTE.screenCoral);
      pb.drawLine(tx + 26, torsoTop + 4, lx, torsoTop + 18, PALETTE.screenCoral);
      pb.drawLine(tx + 27, torsoTop + 4, lx + 1, torsoTop + 18, PALETTE.screenCoral);
      pb.fillRect(lx - 4, torsoTop + 18, 10, 12, PALETTE.outline);
      pb.fillRect(lx - 2, torsoTop + 20, 6, 8, PALETTE.paperWhite);
      pb.fillRect(lx - 1, torsoTop + 21, 4, 3, PALETTE.screenGlowA);
    }
  } else {
    if (w.hasCollar) {
      pb.fillRect(tx + 12, torsoTop + 2, 16, 4, PALETTE.paperShade);
    }
    if (w.hasLanyard) {
      pb.fillRect(tx + 12, torsoTop + 2, 16, 2, PALETTE.screenCoral);
    }
  }

  // Leather belt & brass buckle
  pb.fillRect(tx + 2, torsoTop + torsoH - 6, 36, 4, PALETTE.deskWalnut.outline);
  if (!isBack) {
    pb.fillRect(tx + 16, torsoTop + torsoH - 6, 8, 4, PALETTE.brass.topHi);
    pb.fillRect(tx + 18, torsoTop + torsoH - 4, 4, 2, PALETTE.brass.outline);
  }

  // --- 3. ARMS & HANDS / CARRYING PAPERS ---
  if (walking) {
    if (carryingPapers) {
      drawCarryingArmsAndPapers(pb, cx, torsoTop, facing, sinW, w);
    } else {
      drawWalkingArms(pb, tx, torsoTop, facing, sinW, w);
    }
  } else if (idle) {
    const sip = Math.sin(timeSec * 1.4 + phase) > 0.3 ? -6 : 0;
    pb.fillRect(tx - 6, torsoTop + 6, 8, 24, PALETTE.outline);
    pb.fillRect(tx - 4, torsoTop + 8, 4, 16, w.shirtBase);
    pb.fillRect(tx - 4, torsoTop + 24, 4, 6, w.skinTop);

    pb.fillRect(tx + tw - 2, torsoTop + 4 + sip, 10, 18, PALETTE.outline);
    pb.fillRect(tx + tw, torsoTop + 6 + sip, 6, 10, w.shirtShade);
    pb.fillRect(tx + tw, torsoTop + 16 + sip, 6, 6, w.skinTop);
    pb.fillRect(tx + tw + 2, torsoTop + 10 + sip, 10, 10, PALETTE.outline);
    pb.fillRect(tx + tw + 4, torsoTop + 12 + sip, 6, 6, w.mugColor);
    pb.fillRect(tx + tw + 4, torsoTop + 12 + sip, 4, 2, PALETTE.coffeeDark);
    const steamTick = Math.floor(timeSec * 3.5 + phase) % 4;
    pb.blendPixel(tx + tw + 6 + (steamTick & 1) * 2, torsoTop + 6 + sip - steamTick * 2, PALETTE.coffeeSteam, 0.55);
  } else {
    const stretchRaise = isStretching ? -4 : 0;
    pb.fillRect(tx - 6, torsoTop + 6 + stretchRaise, 8, 22, PALETTE.outline);
    pb.fillRect(tx - 4, torsoTop + 8 + stretchRaise, 4, 16, w.shirtBase);
    pb.fillRect(tx - 4, torsoTop + 24 + stretchRaise, 4, 2, mixRgb(w.shirtBase, PALETTE.paperWhite, 0.25));
    pb.fillRect(tx + tw - 2, torsoTop + 6 + stretchRaise, 8, 22, PALETTE.outline);
    pb.fillRect(tx + tw, torsoTop + 8 + stretchRaise, 4, 16, w.shirtShade);
  }

  // --- 4. HEAD, NECK, EXPRESSIVE 4x FACE, SCULPTED HAIR, GLASSES, HEADPHONES ---
  const headX = cx - 24;
  const headY = torsoTop - 44 + headBob;

  // Neck + cast shadow under jaw
  pb.fillRect(cx - 8, torsoTop - 6, 16, 10, PALETTE.outline);
  pb.fillRect(cx - 6, torsoTop - 4, 12, 6, w.skinShade);

  // Rounded 44x42 head silhouette (curved corners so faces look organic, not sharp cubes)
  pb.fillRect(headX + 6, headY + 2, 36, 42, PALETTE.outline);
  pb.fillRect(headX + 4, headY + 4, 40, 38, PALETTE.outline);
  pb.fillRect(headX + 2, headY + 7, 44, 32, PALETTE.outline);

  if (isBack) {
    const earSideX = facingRight ? headX + 42 : headX + 2;
    pb.fillRect(earSideX, headY + 22, 4, 8, w.skinShade);
    drawBackHairStyle(pb, w, headX, headY, facingRight, hairBounce);
  } else {
    // Sculpted face plane with smooth temple & jaw bevels
    pb.fillRect(headX + 6, headY + 4, 36, 38, w.skinTop);
    pb.fillRect(headX + 4, headY + 7, 40, 31, w.skinTop);
    pb.fillRect(headX + 34, headY + 10, 10, 26, w.skinShade);
    pb.fillRect(headX + 10, headY + 38, 28, 4, w.skinShade);
    // Warm left cheek & forehead sheen
    pb.fillRect(headX + 8, headY + 10, 3, 14, mixRgb(w.skinTop, PALETTE.paperWhite, 0.18));

    // Detailed ear with inner fold
    const earX = facingRight ? headX + 2 : headX + 42;
    pb.fillRect(earX, headY + 20, 4, 10, PALETTE.outline);
    pb.fillRect(earX + (facingRight ? 2 : 0), headY + 22, 2, 6, w.skinShade);

    const eyeShift = faceSign * 4;
    const leftEyeX = headX + 12 + eyeShift;
    const rightEyeX = headX + 28 + eyeShift;
    const eyeY = headY + 20;

    // Soft radial blended cheek blush & optional freckles
    for (const bx of [leftEyeX - 1, rightEyeX + 3]) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const d = Math.hypot(dx / 2.6, dy / 1.6);
          if (d < 1) {
            pb.blendPixel(bx + dx + 1, eyeY + 10 + dy, PALETTE.cheekRosy, 0.55 * (1 - d * 0.5));
          }
        }
      }
    }
    if (w.hasFreckles) {
      pb.setPixel(leftEyeX, eyeY + 9, w.skinShade);
      pb.setPixel(leftEyeX + 3, eyeY + 10, w.skinShade);
      pb.setPixel(leftEyeX + 5, eyeY + 9, w.skinShade);
      pb.setPixel(rightEyeX, eyeY + 9, w.skinShade);
      pb.setPixel(rightEyeX + 3, eyeY + 10, w.skinShade);
    }

    // Expressive glossy eyes (6x7 px with upper lash arc, iris, sclera, twin catchlights & glances)
    const blinking = asleep || isBlinking(timeSec, blinkOffset);
    const glance = !walking && Math.sin(timeSec * 0.9 + phase * 2.1) > 0.72;
    const browRaise =
      !asleep && (isStretching || (w.quirkAnim === 'wavePhone' && Math.sin(timeSec * 5) > 0.3)) ? -2 : 0;
    const irisCol = w.eyeColor ?? DEFAULT_EYE_IRIS;
    const irisDeep = mixRgb(irisCol, PALETTE.outline, 0.35);

    for (let eyeIdx = 0; eyeIdx < 2; eyeIdx++) {
      const ex = eyeIdx === 0 ? leftEyeX : rightEyeX;
      if (blinking) {
        pb.fillRect(ex, eyeY + 4, 6, 2, PALETTE.outline);
        pb.fillRect(ex + 1, eyeY + 6, 4, 1, w.skinShade);
      } else {
        // Upper curved lash line
        pb.fillRect(ex, eyeY + 1, 6, 1, PALETTE.outline);
        pb.fillRect(ex + 1, eyeY, 4, 1, PALETTE.outline);
        // Sclera & rich multi-tone iris
        pb.fillRect(ex, eyeY + 2, 6, 5, PALETTE.paperWhite);
        const irisStart = glance ? (facingRight ? ex + 2 : ex) : ex + 1;
        pb.fillRect(irisStart, eyeY + 2, 4, 5, irisCol);
        pb.fillRect(irisStart, eyeY + 2, 4, 2, irisDeep);
        // Deep pupil
        pb.fillRect(irisStart + 1, eyeY + 3, 2, 3, PALETTE.outline);
        // Glossy dual catchlights
        pb.fillRect(irisStart, eyeY + 2, 2, 2, PALETTE.paperWhite);
        pb.setPixel(irisStart + 3, eyeY + 5, PALETTE.paperWhite);
      }

      // Arched shaped eyebrows
      const browTilt = eyeIdx === 0 ? 1 : -1;
      pb.fillRect(ex, eyeY - 4 + browRaise, 4, 2, w.hairDark);
      pb.fillRect(ex + (browTilt > 0 ? 3 : 0), eyeY - 3 + browRaise, 3, 1, w.hairDark);
    }

    // Subtle nose bridge + soft nostril shadow
    const noseX = headX + 22 + eyeShift;
    pb.fillRect(noseX, eyeY + 5, 2, 2, mixRgb(w.skinTop, PALETTE.paperWhite, 0.16));
    pb.fillRect(noseX, eyeY + 7, 3, 2, w.skinShade);

    // Expressive mouth (resting smile / humming / speaking / sleeping)
    const mouthX = headX + 20 + eyeShift;
    const mouthY = eyeY + 13;
    const isTalking =
      !asleep &&
      ((working &&
        (w.quirkAnim === 'wavePhone' || w.quirkAnim === 'musicBob') &&
        Math.sin(timeSec * 6.2 + phase) > 0.35) ||
        (walking && Math.sin(timeSec * 3.5 + phase) > 0.4));

    if (asleep) {
      pb.fillRect(mouthX + 2, mouthY, 4, 3, MOUTH_SLEEP);
    } else if (isTalking) {
      pb.fillRect(mouthX, mouthY, 7, 3, MOUTH_TALK);
      pb.fillRect(mouthX + 1, mouthY, 5, 1, PALETTE.paperWhite);
    } else if (idle || walking) {
      pb.fillRect(mouthX, mouthY, 6, 2, MOUTH_TALK);
      pb.fillRect(mouthX + (facingRight ? 5 : -1), mouthY - 1, 2, 1, MOUTH_TALK);
    } else {
      pb.fillRect(mouthX + 1, mouthY, 5, 1, w.skinShade);
      pb.fillRect(mouthX + 2, mouthY + 1, 3, 1, MOUTH_REST);
    }

    // Facial hair (beard / goatee / mustache)
    if (w.facialHair) {
      pb.fillRect(headX + 10 + eyeShift, mouthY + 4, 22, 4, w.facialHair);
      pb.fillRect(headX + 16 + eyeShift, mouthY - 2, 12, 2, w.facialHair);
    }

    // Detailed Glasses with temple arm & glass glint
    if (w.hasGlasses) {
      const gc = PALETTE.brass.outline;
      const glintSlide = Math.floor((timeSec + phase) % 4) === 0 ? 2 : 0;
      for (const gx of [leftEyeX - 2, rightEyeX - 2]) {
        pb.fillRect(gx, eyeY - 1, 10, 1, gc);
        pb.fillRect(gx, eyeY + 8, 10, 1, gc);
        pb.fillRect(gx, eyeY - 1, 1, 9, gc);
        pb.fillRect(gx + 9, eyeY - 1, 1, 9, gc);
        pb.fillRect(gx + 2 + glintSlide, eyeY, 2, 2, PALETTE.glassHighlight);
      }
      // Nose bridge & ear temple
      pb.fillRect(leftEyeX + 8, eyeY + 2, rightEyeX - leftEyeX - 10, 2, gc);
      pb.fillRect(facingRight ? headX + 4 : headX + 38, eyeY + 2, 4, 1, gc);
    }

    drawFrontHairStyle(pb, w, headX, headY, facingRight, hairBounce);
  }

  // Plush Studio Headphones
  if (w.hasHeadphones) {
    pb.fillRect(headX + 6, headY - 2, 36, 4, PALETTE.charcoalMetal.outline);
    pb.fillRect(headX + 8, headY - 1, 32, 2, PALETTE.charcoalMetal.topHi);
    pb.fillRect(headX, headY + 18, 7, 16, PALETTE.charcoalMetal.outline);
    pb.fillRect(headX + 2, headY + 20, 4, 12, PALETTE.screenCoral);
    pb.fillRect(headX + 41, headY + 18, 7, 16, PALETTE.charcoalMetal.outline);
    pb.fillRect(headX + 42, headY + 20, 4, 12, PALETTE.screenCoral);
  }

  if (asleep) {
    drawFloatingSleepZ(pb, headX + 42, headY - 4, timeSec, phase);
  }

  return {
    headY,
    minX: Math.min(headX, tx - 10),
    maxX: Math.max(headX + 50, tx + tw + 12),
    minY: headY - 10,
    maxY: footY + 8,
  };
}

function drawDetailedLeg(pb, lx, hipY, footY, w, lit, lifted = false) {
  const legH = Math.max(16, footY - hipY);
  const legBase = lit ? w.pantsBase : w.pantsShade;
  const legHi = mixRgb(legBase, PALETTE.paperWhite, 0.2);

  pb.fillRect(lx, hipY, 12, legH, PALETTE.outline);
  pb.fillRect(lx + 2, hipY + 2, 8, legH - 4, legBase);
  if (lit) {
    pb.fillRect(lx + 2, hipY + 4, 2, legH - 8, legHi);
  }
  pb.fillRect(lx + 2, hipY + Math.floor(legH * 0.45), 8, 2, w.pantsShade);
  pb.fillRect(lx + 2, footY - 6, 8, 2, mixRgb(legBase, PALETTE.paperWhite, 0.28));

  drawDetailedShoe(pb, lx - 2, footY, w.shoeColor, lit, lifted);
}

function drawDetailedShoe(pb, x, y, color, lit, lifted = false) {
  const upper = lit ? color : mixRgb(color, PALETTE.outline, 0.25);
  const hi = mixRgb(upper, PALETTE.paperWhite, 0.35);
  const toeLift = lifted ? -2 : 0;

  pb.fillRect(x, y - 8, 16, 10, PALETTE.outline);
  pb.fillRect(x + 2, y - 6, 12, 4, upper);
  pb.fillRect(x + 2, y - 6 + toeLift, 6, 2, hi);
  pb.fillRect(x + 6, y - 6, 2, 2, PALETTE.paperWhite);
  pb.fillRect(x + 9, y - 6, 2, 2, PALETTE.paperWhite);
  pb.fillRect(x + 2, y - 2, 12, 2, PALETTE.paperWhite);
}

function drawWalkingArms(pb, tx, torsoTop, facing, sinW, w) {
  const tw = 40;
  const facingRight = facing === 'frontRight' || facing === 'backRight';
  const swingA = Math.round(-sinW * 10);
  const swingB = Math.round(sinW * 10);

  const drawArm = (ax, swing, isLeft) => {
    const sleeve = isLeft ? w.shirtBase : w.shirtShade;
    const cuff = mixRgb(sleeve, PALETTE.paperWhite, 0.24);
    const armY = torsoTop + 6;
    const elbowX = ax + Math.round(swing * 0.5);
    const elbowY = armY + 12;
    const handX = ax + swing + (facingRight ? 2 : -2);
    const handY = armY + 24 - Math.abs(Math.round(swing * 0.25));

    pb.fillRect(ax - 2, armY - 2, 10, 14, PALETTE.outline);
    pb.fillRect(ax, armY, 6, 10, sleeve);
    pb.drawLine(ax, armY, elbowX + 2, elbowY, PALETTE.outline);
    pb.fillRect(elbowX - 2, elbowY - 4, 10, 10, PALETTE.outline);
    pb.fillRect(elbowX, elbowY - 2, 6, 6, sleeve);
    pb.fillRect(elbowX, elbowY + 2, 6, 2, cuff);

    pb.fillRect(handX - 2, handY - 6, 10, 12, PALETTE.outline);
    pb.fillRect(handX, handY - 4, 6, 8, w.skinTop);
    pb.fillRect(handX + 4, handY + 2, 2, 2, w.skinShade);
    if (isLeft && w.hasWatch) {
      pb.fillRect(handX, handY - 4, 6, 2, PALETTE.brass.topHi);
    }
  };

  drawArm(tx - 4, swingA, true);
  drawArm(tx + tw - 4, swingB, false);
}

/**
 * Crisp 4x walking pose cradling a multi-layered stack of paper sheets & coral project folder!
 */
function drawCarryingArmsAndPapers(pb, cx, torsoTop, facing, sinW, w) {
  const isBack = facing === 'backLeft' || facing === 'backRight';
  const facingRight = facing === 'frontRight' || facing === 'backRight';
  const dir = facingRight ? 1 : -1;
  const paperBob = Math.round(Math.abs(sinW) * 3);

  if (isBack) {
    const px = cx + dir * 14;
    const py = torsoTop + 10 + paperBob;
    pb.fillRect(px - 6, py, 16, 18, PALETTE.outline);
    pb.fillRect(px - 4, py + 2, 12, 14, PALETTE.paperWhite);
    pb.fillRect(px - 4, py + 12, 12, 4, PALETTE.sofaMustard.top);
    pb.fillRect(cx - 24, torsoTop + 6, 8, 18, PALETTE.outline);
    pb.fillRect(cx - 22, torsoTop + 8, 4, 14, w.shirtBase);
    pb.fillRect(cx + 16, torsoTop + 6, 8, 18, PALETTE.outline);
    pb.fillRect(cx + 18, torsoTop + 8, 4, 14, w.shirtShade);
    return;
  }

  const stackX = cx - 12 + dir * 4;
  const stackY = torsoTop + 12 + paperBob;

  const backArmX = cx - dir * 20;
  pb.fillRect(backArmX - 2, torsoTop + 6, 10, 18, PALETTE.outline);
  pb.fillRect(backArmX, torsoTop + 8, 6, 14, w.shirtShade);

  pb.fillRect(stackX - 2, stackY - 2, 32, 24, PALETTE.outline);
  pb.fillRect(stackX, stackY + 14, 28, 6, PALETTE.screenCoral);
  pb.fillRect(stackX + 2, stackY + 12, 24, 4, PALETTE.sofaMustard.top);
  pb.fillRect(stackX, stackY + 6, 28, 8, PALETTE.paperShade);
  pb.fillRect(stackX, stackY, 28, 8, PALETTE.paperWhite);
  pb.fillRect(stackX + 12, stackY - 4, 6, 4, PALETTE.brass.topHi);
  pb.drawLine(stackX + 20, stackY + 2, stackX + 26, stackY - 2, PALETTE.charcoalMetal.outline);
  pb.fillRect(stackX + 4, stackY + 2, 14, 2, PALETTE.charcoalMetal.left);
  pb.fillRect(stackX + 4, stackY + 6, 12, 2, PALETTE.charcoalMetal.left);
  pb.fillRect(stackX + 24, stackY + 4, 6, 4, PALETTE.stickyYellow);
  if (Math.sin(sinW * 1.5) > 0) {
    pb.fillRect(stackX + 2, stackY - 4, 8, 4, PALETTE.paperWhite);
  }

  const leftGripX = stackX - 6;
  const rightGripX = stackX + 24;
  pb.fillRect(cx - 24, torsoTop + 6, 10, 18, PALETTE.outline);
  pb.fillRect(cx - 22, torsoTop + 8, 6, 14, w.shirtBase);
  pb.fillRect(leftGripX, stackY + 8, 8, 8, PALETTE.outline);
  pb.fillRect(leftGripX + 2, stackY + 10, 4, 4, w.skinTop);

  pb.fillRect(cx + 16, torsoTop + 6, 10, 18, PALETTE.outline);
  pb.fillRect(cx + 18, torsoTop + 8, 6, 14, w.shirtShade);
  pb.fillRect(rightGripX, stackY + 6, 8, 8, PALETTE.outline);
  pb.fillRect(rightGripX + 2, stackY + 8, 4, 4, w.skinTop);
}

/**
 * Tailored 4x front hair silhouettes framing the forehead naturally above eyeY + 20.
 */
function drawFrontHairStyle(pb, w, hx, hy, facingRight, hairBounce = 0) {
  const hb = w.hairBase;
  const hd = w.hairDark;
  const hh = w.hairHighlight;

  if (w.hasBeanie) {
    pb.fillRect(hx + 4, hy - 6, 40, 18, PALETTE.outline);
    pb.fillRect(hx + 6, hy - 4, 36, 10, PALETTE.cushionCoral.top);
    pb.fillRect(hx + 12, hy - 4, 16, 4, PALETTE.cushionCoral.topHi);
    pb.fillRect(hx + 6, hy + 5, 36, 9, PALETTE.cushionCoral.left);
    for (let x = hx + 9; x < hx + 40; x += 5) {
      pb.fillRect(x, hy + 5, 2, 9, PALETTE.cushionCoral.right);
    }
    pb.fillEllipse(hx + 24, hy - 8, 6, 4, PALETTE.cushionCoral.topHi);
    return;
  }

  if (w.hasCap) {
    pb.fillRect(hx + 4, hy - 6, 40, 17, PALETTE.outline);
    pb.fillRect(hx + 6, hy - 4, 36, 13, PALETTE.sofaTeal.top);
    pb.fillRect(hx + 14, hy - 2, 10, 6, PALETTE.paperWhite);
    const brimX = facingRight ? hx + 30 : hx - 4;
    pb.fillRect(brimX, hy + 5, 20, 6, PALETTE.outline);
    pb.fillRect(brimX + 2, hy + 7, 16, 2, PALETTE.sofaTeal.topHi);
    return;
  }

  switch (w.hairStyle) {
    case 'curlyBun':
      pb.fillRect(hx + 4, hy - 4, 40, 16, PALETTE.outline);
      pb.fillRect(hx + 6, hy - 2, 36, 13, hb);
      pb.fillRect(hx + 10, hy + 1, 16, 4, hh);
      // Natural curly bang fringe & side locks
      pb.fillRect(hx + 8, hy + 11, 8, 4, hb);
      pb.fillRect(hx + 20, hy + 11, 8, 3, hb);
      pb.fillRect(hx + 32, hy + 11, 7, 4, hd);
      pb.fillRect(hx, hy + 6, 7, 22, PALETTE.outline);
      pb.fillRect(hx + 2, hy + 8, 4, 18, hb);
      pb.fillRect(hx + 40, hy + 6, 7, 20, PALETTE.outline);
      pb.fillRect(hx + 42, hy + 8, 4, 16, hd);
      pb.fillEllipse(hx + 34, hy - 8 + hairBounce, 8, 6, PALETTE.outline);
      pb.fillEllipse(hx + 34, hy - 8 + hairBounce, 6, 4, hb);
      pb.fillRect(hx + 30, hy - 12 + hairBounce, 6, 2, hh);
      break;
    case 'ponytail':
      pb.fillRect(hx + 4, hy - 4, 40, 15, PALETTE.outline);
      pb.fillRect(hx + 6, hy - 2, 36, 12, hb);
      pb.fillRect(hx + 10, hy + 1, 18, 3, hh);
      pb.fillRect(hx + 12, hy + 10, 12, 3, hb);
      pb.fillRect(hx + 2, hy + 6, 6, 16, hb);
      pb.fillRect(hx + 40, hy + 6, 6, 16, hd);
      pb.fillRect(facingRight ? hx - 4 : hx + 42, hy + 8 + hairBounce, 10, 22, PALETTE.outline);
      pb.fillRect(facingRight ? hx - 2 : hx + 44, hy + 10 + hairBounce, 6, 18, hb);
      pb.fillRect(facingRight ? hx : hx + 44, hy + 10 + hairBounce, 3, 3, PALETTE.screenCoral);
      break;
    case 'wavy':
      pb.fillRect(hx + 4, hy - 4, 40, 16, PALETTE.outline);
      pb.fillRect(hx + 6, hy - 2, 36, 13, hb);
      pb.fillRect(hx + 10, hy + 1, 14, 4, hh);
      pb.fillRect(hx + 8, hy + 11, 10, 4, hb);
      pb.fillRect(hx + 28, hy + 11, 10, 4, hd);
      pb.fillRect(hx, hy + 6, 7, 32 + hairBounce, PALETTE.outline);
      pb.fillRect(hx + 2, hy + 8, 5, 28 + hairBounce, hb);
      pb.fillRect(hx + 2, hy + 14, 2, 10, hh);
      pb.fillRect(hx + 41, hy + 6, 7, 32 + hairBounce, PALETTE.outline);
      pb.fillRect(hx + 41, hy + 8, 5, 28 + hairBounce, hd);
      break;
    case 'afro':
      pb.fillEllipse(hx + 24, hy + 4, 26, 16, PALETTE.outline);
      pb.fillEllipse(hx + 24, hy + 4, 24, 14, hb);
      pb.fillEllipse(hx + 18, hy - 2, 10, 4, hh);
      pb.fillRect(hx + 7, hy + 11, 34, 4, hb);
      break;
    case 'fade':
      pb.fillRect(hx + 6, hy - 6, 36, 17, PALETTE.outline);
      pb.fillRect(hx + 8, hy - 4, 32, 13, hb);
      pb.fillRect(hx + 12, hy, 18, 3, hh);
      pb.fillRect(hx + 8, hy + 9, 32, 3, hb);
      pb.fillRect(hx + 4, hy + 6, 4, 12, hd);
      pb.fillRect(hx + 40, hy + 6, 4, 12, hd);
      break;
    case 'messyPart':
      pb.fillRect(hx + 4, hy - 4, 40, 16, PALETTE.outline);
      pb.fillRect(hx + 6, hy - 2, 36, 13, hb);
      // Tapered lock bangs
      pb.fillRect(hx + 8, hy + 11, 6, 4, hb);
      pb.fillRect(hx + 19, hy + 11, 7, 4, hb);
      pb.fillRect(hx + 31, hy + 11, 7, 4, hd);
      pb.fillRect(hx + 12, hy + 1, 16, 4, hh);
      pb.fillRect(hx + 40, hy + 6, 6, 13, hd);
      break;
    case 'undercut':
      pb.fillRect(hx + 4, hy - 6, 40, 19, PALETTE.outline);
      pb.fillRect(hx + 6, hy - 4, 36, 15, hb);
      pb.fillRect(hx + 10, hy - 1, 18, 4, hh);
      pb.fillRect(hx + 10, hy + 11, 12, 3, hb);
      pb.fillRect(hx + 32, hy + 3, 10, 6, hd);
      break;
    case 'bob':
    default:
      pb.fillRect(hx + 4, hy - 4, 40, 16, PALETTE.outline);
      pb.fillRect(hx + 6, hy - 2, 36, 13, hb);
      pb.fillRect(hx + 10, hy + 1, 16, 4, hh);
      pb.fillRect(hx + 8, hy + 11, 14, 3, hb);
      pb.fillRect(hx + 28, hy + 11, 10, 3, hd);
      pb.fillRect(hx, hy + 6, 7, 26, PALETTE.outline);
      pb.fillRect(hx + 2, hy + 8, 5, 22, hb);
      pb.fillRect(hx + 41, hy + 6, 7, 26, PALETTE.outline);
      pb.fillRect(hx + 41, hy + 8, 5, 22, hd);
      pb.fillRect(hx + 2, hy + 14, 3, 6, hh);
      break;
  }
}

function drawBackHairStyle(pb, w, hx, hy, _facingRight, hairBounce = 0) {
  const hb = w.hairBase;
  const hd = w.hairDark;
  const hh = w.hairHighlight;

  if (w.hasBeanie) {
    pb.fillRect(hx + 4, hy - 6, 40, 32, PALETTE.outline);
    pb.fillRect(hx + 6, hy - 4, 36, 24, PALETTE.cushionCoral.left);
    pb.fillRect(hx + 10, hy - 2, 16, 4, PALETTE.cushionCoral.top);
    pb.fillEllipse(hx + 24, hy - 8, 6, 4, PALETTE.cushionCoral.topHi);
    pb.fillRect(hx + 8, hy + 26, 32, 12, hd);
    return;
  }

  if (w.hasCap) {
    pb.fillRect(hx + 4, hy - 6, 40, 28, PALETTE.outline);
    pb.fillRect(hx + 6, hy - 4, 36, 22, PALETTE.sofaTeal.left);
    pb.fillRect(hx + 16, hy + 12, 16, 6, PALETTE.paperShade);
    pb.fillRect(hx + 8, hy + 22, 32, 16, hd);
    return;
  }

  const backLen = w.hairStyle === 'wavy' || w.hairStyle === 'bob' ? 40 : 30;
  pb.fillRect(hx + 4, hy - 4, 40, backLen, PALETTE.outline);
  pb.fillRect(hx + 6, hy - 2, 26, backLen - 4, hb);
  pb.fillRect(hx + 30, hy - 2, 12, backLen - 4, hd);
  pb.fillRect(hx + 10, hy + 2, 16, 4, hh);

  if (w.hairStyle === 'curlyBun') {
    pb.fillEllipse(hx + 26, hy - 8 + hairBounce, 8, 6, PALETTE.outline);
    pb.fillEllipse(hx + 26, hy - 8 + hairBounce, 6, 4, hb);
    pb.fillRect(hx + 22, hy - 11 + hairBounce, 4, 2, hh);
  } else if (w.hairStyle === 'ponytail') {
    pb.fillRect(hx + 18, hy + 10 + hairBounce, 12, 26, PALETTE.outline);
    pb.fillRect(hx + 20, hy + 12 + hairBounce, 8, 22, hb);
    pb.fillRect(hx + 20, hy + 10 + hairBounce, 8, 4, PALETTE.screenCoral);
  } else if (w.hairStyle === 'afro') {
    pb.fillEllipse(hx + 24, hy + 8, 26, 20, PALETTE.outline);
    pb.fillEllipse(hx + 24, hy + 8, 24, 18, hb);
    pb.fillEllipse(hx + 18, hy - 2, 12, 4, hh);
  } else if (w.hairStyle === 'undercut' || w.hairStyle === 'fade') {
    pb.fillRect(hx + 10, hy + 24, 28, 14, w.skinShade);
  }
}

function drawFloatingSleepZ(pb, x, y, timeSec, phase) {
  const zCycle = (timeSec * 0.5 + phase) % 1;
  if (zCycle < 0.85) {
    const zx = x + Math.round(zCycle * 12);
    const zy = y - Math.round(zCycle * 32);
    const alpha = Math.sin(zCycle * Math.PI);
    for (let dy = 0; dy < 2; dy++) {
      for (let dx = 0; dx < 6; dx++) pb.blendPixel(zx + dx, zy + dy, PALETTE.paperWhite, alpha);
      for (let dx = 0; dx < 6; dx++) pb.blendPixel(zx + dx, zy + 6 + dy, PALETTE.paperWhite, alpha);
    }
    pb.blendPixel(zx + 4, zy + 2, PALETTE.paperWhite, alpha);
    pb.blendPixel(zx + 3, zy + 3, PALETTE.paperWhite, alpha);
    pb.blendPixel(zx + 2, zy + 4, PALETTE.paperWhite, alpha);
    pb.blendPixel(zx + 1, zy + 5, PALETTE.paperWhite, alpha);
  }
}

/**
 * Mochi the Sleeping Orange Tabby Cat curled on the Break Room rug + ceramic bowl & yarn ball (2x HD)
 */
export function drawSleepingCat(pb, timeSec) {
  const p = gridToScreen(36.2, 26.8, 0);
  const cx = p.x;
  const cy = p.y;

  pb.fillRect(cx - 26, cy + 4, 10, 6, PALETTE.outline);
  pb.fillRect(cx - 24, cy + 4, 6, 4, PALETTE.mugTeal);
  pb.fillRect(cx - 23, cy + 4, 4, 2, PALETTE.coffeeDark);

  pb.fillEllipse(cx + 24, cy + 6, 4, 4, PALETTE.outline);
  pb.fillEllipse(cx + 24, cy + 6, 3, 3, PALETTE.screenCoral);

  pb.fillDitheredShadowEllipse(cx, cy + 4, 16, 8, 0.3);

  const breathe = Math.sin(timeSec * 2.1) > 0.35 ? -2 : 0;
  const earTwitch = Math.sin(timeSec * 1.3) > 0.92 ? -2 : 0;
  const tailWag = Math.round(Math.sin(timeSec * 1.4) * 2);

  pb.fillEllipse(cx, cy, 14, 8, PALETTE.outline);
  pb.fillEllipse(cx, cy + breathe * 0.4, 12, 6, PALETTE.catOrange);
  pb.drawLine(cx - 4, cy - 4, cx - 2, cy + 2, PALETTE.catStripe);
  pb.drawLine(cx + 2, cy - 4, cx + 4, cy + 2, PALETTE.catStripe);
  pb.fillRect(cx - 4, cy + 2, 8, 2, PALETTE.catCream);

  pb.fillRect(cx + 10, cy + tailWag, 6, 4, PALETTE.outline);
  pb.fillRect(cx + 12, cy + tailWag + 1, 2, 2, PALETTE.catOrange);
  pb.fillRect(cx + 14, cy + tailWag + 1, 2, 2, PALETTE.catCream);

  const hx = cx - 8;
  const hy = cy - 2;
  pb.fillEllipse(hx, hy, 8, 6, PALETTE.outline);
  pb.fillEllipse(hx, hy, 6, 4, PALETTE.catOrange);
  pb.fillRect(hx - 5, hy - 6, 3, 3, PALETTE.outline);
  pb.fillRect(hx - 4, hy - 5, 2, 2, PALETTE.catOrange);
  pb.fillRect(hx + 3, hy - 6 + earTwitch, 3, 3, PALETTE.outline);
  pb.fillRect(hx + 2, hy - 5 + earTwitch, 2, 2, PALETTE.catOrange);
  pb.drawLine(hx - 4, hy, hx - 2, hy, PALETTE.outline);
  pb.fillRect(hx + 2, hy, 2, 1, PALETTE.outline);
  pb.fillRect(hx, hy + 2, 2, 2, PALETTE.catNose);

  // Small rising Zzz above Mochi
  const zCycle = (timeSec * 0.5 + 0.15) % 1;
  if (zCycle < 0.85) {
    const zx = hx - 8 + Math.round(zCycle * 8);
    const zy = hy - 10 - Math.round(zCycle * 16);
    const alpha = Math.sin(zCycle * Math.PI);
    pb.blendPixel(zx, zy, PALETTE.paperWhite, alpha);
    pb.blendPixel(zx + 2, zy, PALETTE.paperWhite, alpha);
    pb.blendPixel(zx + 1, zy + 2, PALETTE.paperWhite, alpha);
    pb.blendPixel(zx, zy + 4, PALETTE.paperWhite, alpha);
    pb.blendPixel(zx + 2, zy + 4, PALETTE.paperWhite, alpha);
  }
}
