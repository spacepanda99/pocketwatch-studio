import { SCALE_REF, WORLD_SCALE, gridToScreen } from './isoMath.js';
import { PALETTE, hexToRgb, mixRgb } from './palette.js';
import { PixelBuffer } from './pixelBuffer.js';

export const CHAR_SCALE = 9;
const SPRITE_PER_BUFFER = CHAR_SCALE / WORLD_SCALE;

export const CHAR_SPRITE_W = 306;
export const CHAR_SPRITE_H = 432;
export const CHAR_ANCHOR_X = 153;
export const CHAR_ANCHOR_Y = 396;

const HAND_SPRITE_W = 216;
const HAND_SPRITE_H = 144;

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
 * Draws a 9x close-up ultra-crisp (306x432 px) character into `charPb` and composites it
 * onto `targetCtx` with pixel-accurate isometric occlusion against the 3x `worldPb.depthBuf`.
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
    worldPb.fillDitheredShadowEllipse(base.x, base.y + Math.round(2 * SCALE_REF), (14 - stride * 3) * SCALE_REF, 8 * SCALE_REF, 0.3);
  }

  charPb.clearTransparent();
  const bounds = renderHighResCharacter(charPb, w, workerState, facing, carryingPapers, timeSec, index);

  const bx0 = base.x - CHAR_ANCHOR_X / SPRITE_PER_BUFFER;
  const by0 = base.y - CHAR_ANCHOR_Y / SPRITE_PER_BUFFER;

  compositeWithWorldDepth(worldPb, charPb, charCanvas, charCtx, targetCtx, xform, bx0, by0, depth, bounds);

  return {
    x: Math.round(base.x / WORLD_SCALE),
    y: Math.round((by0 + (bounds.headY + 81) / SPRITE_PER_BUFFER) / WORLD_SCALE),
    boundsX: (bx0 + bounds.minX / SPRITE_PER_BUFFER) / WORLD_SCALE,
    boundsY: (by0 + bounds.minY / SPRITE_PER_BUFFER) / WORLD_SCALE,
    boundsW: (bounds.maxX - bounds.minX) / SPRITE_PER_BUFFER / WORLD_SCALE,
    boundsH: (bounds.maxY - bounds.minY) / SPRITE_PER_BUFFER / WORLD_SCALE,
    depth,
  };
}

/**
 * Renders 9x ultra-high-resolution forearms, tailored cuffs, watch, and articulated fingers over the keyboard.
 */
export function drawAndCompositeHandsOverlay(worldPb, targetCtx, xform, w, workerState, timeSec, index) {
  if (workerState === 'idle' || workerState === 'walking' || workerState === 'carrying') return;

  const phase = index * 0.83;
  const isAsleep = workerState === 'asleep';
  let tapA = 0;
  let tapB = 0;

  if (!isAsleep) {
    if (w.quirkAnim === 'sketchStylus') {
      tapA = Math.round(Math.sin(timeSec * 4.5 + phase) * 13);
      tapB = Math.round(Math.cos(timeSec * 3.5 + phase) * 9);
    } else if (w.quirkAnim === 'stampBox' || w.quirkAnim === 'penTap') {
      tapA = Math.sin(timeSec * 7 + phase) > 0.65 ? -13 : 0;
      tapB = 0;
    } else if (w.quirkAnim === 'wavePhone') {
      tapA = Math.sin(timeSec * 3.2 + phase) > 0.4 ? -17 : 0;
      tapB = Math.round(Math.cos(timeSec * 10 + phase) * 9);
    } else {
      tapA = Math.round(Math.sin(timeSec * 14 + phase) * 9);
      tapB = Math.round(Math.cos(timeSec * 13 + phase) * 9);
    }
  }

  handPb.clearTransparent();
  let anchorScreen;
  if (w.orientation === 'frontLeft') {
    anchorScreen = gridToScreen(w.deskI + 0.88, w.deskJ + 0.2, 13);
    drawHiResHandPair(handPb, 72, 72 + tapA, 144, 63 + tapB, w, true);
    if (!isAsleep && w.quirkAnim === 'sketchStylus') {
      handPb.drawCapsuleLine(63, 81 + tapA, 34, 52 + tapA, 2.2, PALETTE.charcoalMetal.outline);
      handPb.drawCapsuleLine(63, 81 + tapA, 36, 54 + tapA, 1.2, PALETTE.charcoalMetal.left);
      handPb.fillEllipse(33, 51 + tapA, 2.5, 2.5, PALETTE.screenGlowA);
    }
    if (!isAsleep && w.quirkAnim === 'scanReel') {
      const scanCol = Math.sin(timeSec * 8) > 0 ? PALETTE.screenCoral : PALETTE.paperWhite;
      handPb.fillRoundedRect(156, 57 + tapB, 10, 10, 2, PALETTE.outline);
      handPb.fillRoundedRect(158, 59 + tapB, 6, 6, 1, scanCol);
    }
  } else {
    anchorScreen = gridToScreen(w.deskI + 0.19, w.deskJ + 1.0, 13);
    drawHiResHandPair(handPb, 63, 63 + tapA, 135, 81 + tapB, w, false);
  }

  const bx0 = anchorScreen.x - HAND_SPRITE_W / (2 * SPRITE_PER_BUFFER);
  const by0 = anchorScreen.y - HAND_SPRITE_H / (2 * SPRITE_PER_BUFFER);
  const handDepth = w.deskI + w.deskW + (w.deskJ + w.deskD) + 0.4;

  compositeWithWorldDepth(worldPb, handPb, handCanvas, handCtx, targetCtx, xform, bx0, by0, handDepth);
}

function drawHiResHandPair(pb, lx, ly, rx, ry, w, leftLit) {
  const sleeveL = leftLit ? w.shirtBase : w.shirtShade;
  const sleeveR = w.shirtShade;
  const cuffL = mixRgb(sleeveL, PALETTE.paperWhite, 0.28);
  const cuffR = mixRgb(sleeveR, PALETTE.paperWhite, 0.2);

  // Left forearm + stitched tailored cuff + detailed watch + rounded fingers
  pb.fillRoundedRect(lx - 18, ly - 18, 30, 22, 5, PALETTE.outline);
  pb.fillRoundedRect(lx - 15, ly - 15, 24, 14, 3, sleeveL);
  pb.fillRect(lx - 15, ly - 5, 24, 5, cuffL);
  if (w.hasWatch) {
    pb.fillRoundedRect(lx - 10, ly - 1, 14, 5, 2, PALETTE.brass.outline);
    pb.fillRect(lx - 8, ly, 10, 3, PALETTE.brass.topHi);
    pb.fillRect(lx - 5, ly + 1, 4, 2, PALETTE.paperWhite);
  }
  pb.fillRoundedRect(lx - 14, ly + 4, 22, 18, 5, PALETTE.outline);
  pb.fillRoundedRect(lx - 11, ly + 6, 16, 13, 3, w.skinTop);
  for (const fx of [lx - 9, lx - 4, lx + 1]) {
    pb.fillRect(fx, ly + 13, 2, 6, w.skinShade);
  }

  // Right forearm + cuff + rounded fingers
  pb.fillRoundedRect(rx - 14, ry - 18, 30, 22, 5, PALETTE.outline);
  pb.fillRoundedRect(rx - 11, ry - 15, 24, 14, 3, sleeveR);
  pb.fillRect(rx - 11, ry - 5, 24, 5, cuffR);
  pb.fillRoundedRect(rx - 10, ry + 4, 22, 18, 5, PALETTE.outline);
  pb.fillRoundedRect(rx - 7, ry + 6, 16, 13, 3, w.skinTop);
  for (const fx of [rx - 5, rx, rx + 5]) {
    pb.fillRect(fx, ry + 13, 2, 6, w.skinShade);
  }
}

function compositeWithWorldDepth(worldPb, spritePb, sCanvas, sCtx, targetCtx, xform, bx0, by0, objDepth, bounds = null) {
  if (!sCanvas || !sCtx || !targetCtx) return;

  const sData = spritePb.data;
  const sw = spritePb.width;
  const sh = spritePb.height;
  const ww = worldPb.width;
  const wh = worldPb.height;
  const zBuf = worldPb.depthBuf;

  const sy0 = bounds ? Math.max(0, Math.floor(bounds.minY)) : 0;
  const sy1 = bounds ? Math.min(sh, Math.ceil(bounds.maxY)) : sh;
  const sx0 = bounds ? Math.max(0, Math.floor(bounds.minX)) : 0;
  const sx1 = bounds ? Math.min(sw, Math.ceil(bounds.maxX)) : sw;

  const wxBase = Math.floor(bx0);
  const wyBase = Math.floor(by0);

  for (let sy = sy0; sy < sy1; sy++) {
    const wy = wyBase + ((sy / SPRITE_PER_BUFFER) | 0);
    const rowOff = sy * sw * 4;
    if (wy < 0 || wy >= wh) {
      for (let sx = sx0; sx < sx1; sx++) {
        sData[rowOff + sx * 4 + 3] = 0;
      }
      continue;
    }
    const zRow = wy * ww;
    for (let sx = sx0; sx < sx1; sx++) {
      const aIdx = rowOff + sx * 4 + 3;
      if (sData[aIdx] === 0) continue;
      const wx = wxBase + ((sx / SPRITE_PER_BUFFER) | 0);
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
 * Full 9x ultra-detailed character sprite renderer inside 306x432 buffer.
 * Keeps the exact beloved Pocket Watch Studio art style & proportions, upgraded from 2px-blocky 4x
 * to smooth sculpted 9x contours, expressive glossy eyes, natural hair strands, draped folds, and walking poses.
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

  // Walk cycle & sway parameters (scaled 2.25x from 4x)
  const walkSpeed = carryingPapers ? 6.8 : 7.8;
  const walkPhase = timeSec * walkSpeed + phase;
  const sinW = Math.sin(walkPhase);
  const cosW = Math.cos(walkPhase);

  const strideSpread = walking ? Math.round(sinW * 22) : 0;
  const liftL = walking ? Math.max(0, Math.round(cosW * 18)) : 0;
  const liftR = walking ? Math.max(0, Math.round(-cosW * 18)) : 0;
  const walkBounce = walking ? -Math.round(Math.abs(cosW) * 9) : 0;
  const accessorySway = walking ? Math.round(sinW * 6) : 0;
  const hairBounce = walking
    ? Math.round(cosW * 4.5)
    : working && w.quirkAnim === 'musicBob' && Math.sin(timeSec * 6.5 + phase) > 0.15
      ? 4
      : 0;

  const stretchCycle = (timeSec + phase * 1.9) % 11.5;
  const isStretching = working && stretchCycle > 10.1 && stretchCycle < 11.2;
  const breath = walking
    ? 0
    : isStretching
      ? -4
      : Math.sin(timeSec * (asleep ? 1.4 : 2.2) + phase) > 0.45
        ? -4
        : 0;

  let quirkBob = 0;
  if (working && !isStretching) {
    if (w.quirkAnim === 'musicBob') {
      quirkBob = Math.sin(timeSec * 6.5 + phase) > 0.15 ? 9 : 0;
    } else if (w.quirkAnim === 'fastType' || w.quirkAnim === 'sketchStylus') {
      quirkBob = Math.sin(timeSec * 7.5 + phase) > 0.72 ? 4 : 0;
    } else if (w.quirkAnim === 'nodSlow') {
      quirkBob = Math.sin(timeSec * 2.0 + phase) > 0.75 ? 4 : 0;
    }
  }
  const headDrop = asleep ? 40 : 0;
  const headBob = breath + quirkBob + headDrop + (walking ? Math.round(-Math.abs(sinW) * 7) : 0);
  const footTap = working && Math.sin(timeSec * 5.0 + phase) > 0.74 ? -9 : 0;

  // --- 1. LEGS, TROUSER FOLDS & LACE SNEAKERS ---
  const hipY = footY - 94 + walkBounce;
  const leftLegX = cx - 32 + (walking ? Math.round(strideSpread * 0.65) : 0);
  const rightLegX = cx + 4 + (walking ? Math.round(-strideSpread * 0.65) : 0);
  const leftFootY = footY - liftL + footTap;
  const rightFootY = footY - liftR + 4;

  if (strideSpread < 0) {
    drawDetailedLeg(pb, leftLegX, hipY, leftFootY, w, true, liftL > 5);
    drawDetailedLeg(pb, rightLegX, hipY, rightFootY, w, false, liftR > 5);
  } else {
    drawDetailedLeg(pb, rightLegX, hipY, rightFootY, w, false, liftR > 5);
    drawDetailedLeg(pb, leftLegX, hipY, leftFootY, w, true, liftL > 5);
  }

  // --- 2. TAILORED 9x TORSO, SLOPED SHOULDERS, COLLARS, LANYARDS, VESTS, APRONS ---
  const torsoH = 104;
  const torsoTop = hipY - torsoH + breath + (asleep ? 14 : 0);
  const tx = cx - 45;
  const tw = 90;

  if (isBack && w.hasHoodie) {
    pb.fillRoundedRect(tx + 14, torsoTop - 9, 62, 32, 10, PALETTE.outline);
    pb.fillRoundedRect(tx + 17, torsoTop - 6, 56, 25, 8, w.shirtShade);
    pb.fillRoundedRect(tx + 24, torsoTop - 2, 42, 10, 4, w.shirtBase);
  }

  // Rounded sloped shoulders & draped torso silhouette
  pb.fillRoundedRect(tx, torsoTop, tw, torsoH, 12, PALETTE.outline);
  pb.fillRoundedRect(tx + 3, torsoTop + 3, tw - 6, torsoH - 6, 10, w.shirtBase);
  // Shaded right flank + contoured chest shadow
  pb.fillRoundedRect(tx + 54, torsoTop + 4, tw - 57, torsoH - 8, 8, w.shirtShade);
  pb.fillRect(tx + 52, torsoTop + 4, 10, torsoH - 8, w.shirtShade);

  const shirtHi = mixRgb(w.shirtBase, PALETTE.paperWhite, 0.26);
  const shirtEdgeHi = mixRgb(w.shirtBase, PALETTE.paperWhite, 0.16);
  pb.fillRoundedRect(tx + 8, torsoTop + 3, 44, 5, 2, shirtHi);
  pb.fillRoundedRect(tx + 3, torsoTop + 10, 5, 52, 2, shirtEdgeHi);

  // Clean 9x woven stripes following left-lit / right-shaded lighting
  if (w.shirtStripe) {
    const stripeDark = mixRgb(w.shirtStripe, w.shirtShade, 0.36);
    for (const sy of [torsoTop + 22, torsoTop + 45, torsoTop + 68]) {
      pb.fillRect(tx + 3, sy, 50, 9, w.shirtStripe);
      pb.fillRect(tx + 53, sy, 34, 9, stripeDark);
      pb.fillRect(tx + 3, sy + 7, 50, 2, mixRgb(w.shirtStripe, w.shirtBase, 0.25));
    }
  }

  // Soft tailored garment folds & side seam highlights
  pb.fillRect(tx + 22, torsoTop + 54, 5, 24, w.shirtShade);
  pb.fillRect(tx + 36, torsoTop + 62, 4, 14, w.shirtShade);
  pb.fillRect(tx + 50, torsoTop + 40, 3, 38, mixRgb(w.shirtShade, PALETTE.outline, 0.22));

  if (w.hasVest) {
    const vestDark = mixRgb(w.pantsBase, PALETTE.outline, 0.25);
    const vestBase = mixRgb(w.pantsBase, PALETTE.paperWhite, 0.08);
    pb.fillRoundedRect(tx + 9, torsoTop + 9, 28, 76, 4, vestBase);
    pb.fillRoundedRect(tx + 53, torsoTop + 9, 28, 76, 4, vestDark);
    if (!isBack) {
      pb.fillRect(tx + 40, torsoTop + 40, 10, 45, vestDark);
      pb.fillEllipse(tx + 45, torsoTop + 50, 2.5, 2.5, PALETTE.brass.topHi);
      pb.fillEllipse(tx + 45, torsoTop + 68, 2.5, 2.5, PALETTE.brass.topHi);
    }
  }

  if (w.hasApron) {
    const apronLit = PALETTE.paperWhite;
    const apronShade = PALETTE.paperShade;
    if (!isBack) {
      pb.fillRoundedRect(tx + 18, torsoTop + 22, 54, 72, 6, PALETTE.outline);
      pb.fillRoundedRect(tx + 21, torsoTop + 25, 28, 66, 4, apronLit);
      pb.fillRoundedRect(tx + 49, torsoTop + 25, 20, 66, 4, apronShade);
      // Pocket with subtle top stitching
      pb.fillRoundedRect(tx + 30, torsoTop + 58, 30, 18, 3, mixRgb(apronShade, PALETTE.deskOak.left, 0.35));
      pb.fillRect(tx + 32, torsoTop + 59, 26, 2, PALETTE.paperWhite);
      // Apron neck/shoulder straps
      pb.fillRect(tx + 22, torsoTop + 8, 7, 18, apronLit);
      pb.fillRect(tx + 61, torsoTop + 8, 7, 18, apronShade);
    } else {
      pb.fillRect(tx + 9, torsoTop + 72, 72, 8, apronShade);
      pb.fillRoundedRect(tx + 38, torsoTop + 70, 14, 12, 3, PALETTE.paperWhite);
    }
  }

  if (!isBack) {
    if (w.hasCollar) {
      // Tailored V-collar panels + buttons + striped/shaded necktie
      pb.fillRoundedRect(tx + 27, torsoTop + 3, 36, 13, 3, PALETTE.paperWhite);
      pb.fillRect(tx + 36, torsoTop + 12, 18, 8, PALETTE.paperShade);
      if (w.hasTie) {
        pb.fillRoundedRect(tx + 40, torsoTop + 17, 10, 52, 3, PALETTE.screenCoral);
        pb.fillRect(tx + 42, torsoTop + 66, 6, 6, PALETTE.cushionCoral.right);
        pb.fillRect(tx + 40, torsoTop + 30, 10, 4, PALETTE.paperWhite);
        pb.fillRect(tx + 40, torsoTop + 44, 10, 3, PALETTE.paperShade);
      } else {
        pb.fillEllipse(tx + 45, torsoTop + 32, 2.5, 2.5, PALETTE.paperWhite);
        pb.fillEllipse(tx + 45, torsoTop + 50, 2.5, 2.5, PALETTE.paperWhite);
      }
      if (!w.hasApron) {
        // Breast pocket + pens
        pb.fillRoundedRect(tx + 58, torsoTop + 26, 18, 18, 2, mixRgb(w.shirtShade, PALETTE.outline, 0.22));
        pb.fillRect(tx + 62, torsoTop + 19, 4, 9, PALETTE.screenCoral);
        pb.fillRect(tx + 69, torsoTop + 21, 4, 7, PALETTE.brass.topHi);
      }
    }
    if (w.hasHoodie) {
      pb.fillRoundedRect(tx + 14, torsoTop, 62, 13, 5, w.shirtShade);
      pb.fillRoundedRect(tx + 31, torsoTop + 16, 4, 24, 2, PALETTE.paperWhite);
      pb.fillRoundedRect(tx + 55, torsoTop + 16, 4, 24, 2, PALETTE.paperWhite);
      pb.fillRoundedRect(tx + 22, torsoTop + 62, 46, 22, 6, PALETTE.outline);
      pb.fillRoundedRect(tx + 25, torsoTop + 65, 40, 16, 4, mixRgb(w.shirtShade, PALETTE.outline, 0.14));
    }
    if (w.hasScarf) {
      pb.fillRoundedRect(tx + 18, torsoTop, 54, 18, 6, PALETTE.outline);
      pb.fillRoundedRect(tx + 21, torsoTop + 3, 48, 12, 4, PALETTE.screenCoral);
      pb.fillRoundedRect(tx + 26 + accessorySway, torsoTop + 16, 14, 28, 4, PALETTE.cushionCoral.left);
      pb.fillRect(tx + 28 + accessorySway, torsoTop + 40, 10, 4, PALETTE.screenAmber);
    }
    if (w.hasLanyard) {
      const lx = tx + 45 + accessorySway;
      pb.drawCapsuleLine(tx + 26, torsoTop + 8, lx, torsoTop + 40, 2, PALETTE.screenCoral);
      pb.drawCapsuleLine(tx + 62, torsoTop + 8, lx, torsoTop + 40, 2, PALETTE.screenCoral);
      pb.fillRoundedRect(lx - 9, torsoTop + 40, 22, 27, 4, PALETTE.outline);
      pb.fillRoundedRect(lx - 6, torsoTop + 43, 16, 21, 2, PALETTE.paperWhite);
      pb.fillRect(lx - 4, torsoTop + 46, 12, 7, PALETTE.screenGlowA);
      pb.fillRect(lx - 4, torsoTop + 56, 9, 3, PALETTE.charcoalMetal.left);
    }
  } else {
    if (w.hasCollar) {
      pb.fillRoundedRect(tx + 27, torsoTop + 3, 36, 9, 2, PALETTE.paperShade);
    }
    if (w.hasLanyard) {
      pb.fillRect(tx + 27, torsoTop + 4, 36, 4, PALETTE.screenCoral);
    }
  }

  // Leather belt & detailed brass buckle
  pb.fillRect(tx + 4, torsoTop + torsoH - 13, 82, 9, PALETTE.deskWalnut.outline);
  if (!isBack) {
    pb.fillRoundedRect(tx + 36, torsoTop + torsoH - 14, 18, 10, 2, PALETTE.brass.topHi);
    pb.fillRect(tx + 40, torsoTop + torsoH - 11, 10, 4, PALETTE.brass.outline);
  }

  // --- 3. 9x ARMS, CUFFS & PAPER CARRYING STACK ---
  if (walking) {
    if (carryingPapers) {
      drawCarryingArmsAndPapers(pb, cx, torsoTop, facing, sinW, w);
    } else {
      drawWalkingArms(pb, tx, torsoTop, facing, sinW, w);
    }
  } else if (idle) {
    const sip = Math.sin(timeSec * 1.4 + phase) > 0.3 ? -13 : 0;
    pb.fillRoundedRect(tx - 14, torsoTop + 12, 18, 54, 6, PALETTE.outline);
    pb.fillRoundedRect(tx - 11, torsoTop + 15, 12, 36, 4, w.shirtBase);
    pb.fillRoundedRect(tx - 11, torsoTop + 52, 12, 11, 4, w.skinTop);

    pb.fillRoundedRect(tx + tw - 5, torsoTop + 9 + sip, 22, 40, 6, PALETTE.outline);
    pb.fillRoundedRect(tx + tw - 2, torsoTop + 12 + sip, 15, 24, 4, w.shirtShade);
    pb.fillRoundedRect(tx + tw - 2, torsoTop + 36 + sip, 15, 11, 4, w.skinTop);
    pb.fillRoundedRect(tx + tw + 4, torsoTop + 22 + sip, 22, 22, 5, PALETTE.outline);
    pb.fillRoundedRect(tx + tw + 7, torsoTop + 25 + sip, 15, 15, 3, w.mugColor);
    pb.fillRect(tx + tw + 7, torsoTop + 25 + sip, 11, 5, PALETTE.coffeeDark);
    const steamTick = Math.floor(timeSec * 3.5 + phase) % 4;
    pb.fillEllipse(tx + tw + 14 + (steamTick & 1) * 4, torsoTop + 14 + sip - steamTick * 5, 2.5, 2.5, mixRgb(PALETTE.paperWhite, PALETTE.coffeeSteam, 0.5));
  } else {
    const stretchRaise = isStretching ? -9 : 0;
    pb.fillRoundedRect(tx - 14, torsoTop + 12 + stretchRaise, 18, 50, 6, PALETTE.outline);
    pb.fillRoundedRect(tx - 11, torsoTop + 15 + stretchRaise, 12, 38, 4, w.shirtBase);
    pb.fillRect(tx - 11, torsoTop + 50 + stretchRaise, 12, 5, mixRgb(w.shirtBase, PALETTE.paperWhite, 0.25));
    pb.fillRoundedRect(tx + tw - 5, torsoTop + 12 + stretchRaise, 18, 50, 6, PALETTE.outline);
    pb.fillRoundedRect(tx + tw - 2, torsoTop + 15 + stretchRaise, 12, 38, 4, w.shirtShade);
  }

  // --- 4. SCULPTED 9x HEAD, NECK, EXPRESSIVE FACE, HAIR, GLASSES, HEADPHONES ---
  const headX = cx - 54;
  const headY = torsoTop - 99 + headBob;

  // Neck + soft under-jaw cast shadow
  pb.fillRoundedRect(cx - 18, torsoTop - 13, 36, 22, 6, PALETTE.outline);
  pb.fillRect(cx - 14, torsoTop - 9, 28, 14, w.skinShade);

  // Smooth organically curved head silhouette (rounded oval/jaw instead of boxy corners)
  pb.fillRoundedRect(headX + 4, headY + 4, 100, 95, 24, PALETTE.outline);

  if (isBack) {
    const earSideX = facingRight ? headX + 95 : headX + 4;
    pb.fillRoundedRect(earSideX, headY + 49, 9, 18, 4, w.skinShade);
    drawBackHairStyle(pb, w, headX, headY, facingRight, hairBounce);
  } else {
    // Sculpted face plane with smooth rounded forehead, cheeks, and tapered jaw
    pb.fillRoundedRect(headX + 8, headY + 8, 92, 87, 21, w.skinTop);
    // Warm shaded right jaw & temple contour
    pb.fillRoundedRect(headX + 76, headY + 20, 24, 62, 12, w.skinShade);
    pb.fillRoundedRect(headX + 20, headY + 84, 68, 11, 5, w.skinShade);
    // Soft lit cheekbone & forehead highlight
    const skinHi = mixRgb(w.skinTop, PALETTE.paperWhite, 0.18);
    pb.fillRoundedRect(headX + 16, headY + 24, 7, 32, 3, skinHi);

    // Sculpted ear with inner helix shadow
    const earX = facingRight ? headX + 2 : headX + 94;
    pb.fillRoundedRect(earX, headY + 44, 11, 22, 5, PALETTE.outline);
    pb.fillRoundedRect(earX + (facingRight ? 3 : 2), headY + 47, 6, 16, 3, w.skinTop);
    pb.fillRect(earX + (facingRight ? 5 : 3), headY + 51, 3, 8, w.skinShade);

    const eyeShift = faceSign * 9;
    const leftEyeX = headX + 27 + eyeShift;
    const rightEyeX = headX + 63 + eyeShift;
    const eyeY = headY + 45;

    // Smooth soft radial cheek blush + optional freckles
    for (const bx of [leftEyeX - 2, rightEyeX + 8]) {
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          const d = Math.hypot(dx / 6.2, dy / 3.8);
          if (d < 1) {
            pb.blendPixel(bx + dx + 2, eyeY + 22 + dy, PALETTE.cheekRosy, 0.52 * (1 - d * 0.55));
          }
        }
      }
    }
    if (w.hasFreckles) {
      for (const [fx, fy] of [
        [leftEyeX, eyeY + 20],
        [leftEyeX + 6, eyeY + 22],
        [leftEyeX + 11, eyeY + 20],
        [rightEyeX + 1, eyeY + 20],
        [rightEyeX + 7, eyeY + 22],
        [rightEyeX + 12, eyeY + 20],
      ]) {
        pb.fillEllipse(fx, fy, 1.2, 1.2, w.skinShade);
      }
    }

    // Expressive 9x glossy anime/pixel eyes (14x16 px with smooth curved lash arc, multi-tone iris & catchlights)
    const blinking = asleep || isBlinking(timeSec, blinkOffset);
    const glance = !walking && Math.sin(timeSec * 0.9 + phase * 2.1) > 0.72;
    const browRaise =
      !asleep && (isStretching || (w.quirkAnim === 'wavePhone' && Math.sin(timeSec * 5) > 0.3)) ? -4 : 0;
    const irisCol = w.eyeColor ?? DEFAULT_EYE_IRIS;
    const irisDeep = mixRgb(irisCol, PALETTE.outline, 0.38);
    const irisLow = mixRgb(irisCol, PALETTE.paperWhite, 0.25);

    for (let eyeIdx = 0; eyeIdx < 2; eyeIdx++) {
      const ex = eyeIdx === 0 ? leftEyeX : rightEyeX;
      if (blinking) {
        pb.drawCapsuleLine(ex, eyeY + 9, ex + 13, eyeY + 9, 1.5, PALETTE.outline);
        pb.fillRect(ex + 2, eyeY + 12, 9, 2, w.skinShade);
      } else {
        // Sclera rounded backdrop
        pb.fillRoundedRect(ex, eyeY + 2, 14, 13, 4, PALETTE.paperWhite);
        // Smooth curved upper lash frame
        pb.fillRoundedRect(ex - 1, eyeY, 16, 4, 2, PALETTE.outline);
        pb.fillRect(ex - 1, eyeY + 3, 2, 3, PALETTE.outline);
        pb.fillRect(ex + 13, eyeY + 3, 2, 3, PALETTE.outline);
        // Multi-tone iris + lower highlight arc
        const irisStart = glance ? (facingRight ? ex + 4 : ex + 1) : ex + 2;
        pb.fillRoundedRect(irisStart, eyeY + 3, 10, 12, 3, irisCol);
        pb.fillRect(irisStart, eyeY + 3, 10, 5, irisDeep);
        pb.fillRect(irisStart + 1, eyeY + 12, 8, 2, irisLow);
        // Deep crisp pupil
        pb.fillRoundedRect(irisStart + 2, eyeY + 6, 6, 6, 2, PALETTE.outline);
        // Glossy dual catchlights
        pb.fillEllipse(irisStart + 2, eyeY + 5, 2, 2, PALETTE.paperWhite);
        pb.fillEllipse(irisStart + 7, eyeY + 11, 1.2, 1.2, PALETTE.paperWhite);
      }

      // Smoothly arched curved eyebrows matching hair color
      const browTilt = eyeIdx === 0 ? 1 : -1;
      pb.drawCapsuleLine(ex, eyeY - 7 + browRaise, ex + 7, eyeY - 9 + browRaise, 1.6, w.hairDark);
      pb.drawCapsuleLine(ex + 7, eyeY - 9 + browRaise, ex + 13, eyeY - 7 + browRaise + browTilt, 1.5, w.hairDark);
    }

    // Subtle contoured nose bridge + warm soft nostril shadow
    const noseX = headX + 50 + eyeShift;
    pb.fillRect(noseX, eyeY + 11, 4, 5, skinHi);
    pb.fillRoundedRect(noseX - 1, eyeY + 16, 7, 4, 2, w.skinShade);

    // Expressive mouth (resting smile / talking / sleeping)
    const mouthX = headX + 45 + eyeShift;
    const mouthY = eyeY + 29;
    const isTalking =
      !asleep &&
      ((working &&
        (w.quirkAnim === 'wavePhone' || w.quirkAnim === 'musicBob') &&
        Math.sin(timeSec * 6.2 + phase) > 0.35) ||
        (walking && Math.sin(timeSec * 3.5 + phase) > 0.4));

    if (asleep) {
      pb.fillEllipse(mouthX + 7, mouthY + 3, 4.5, 3.5, MOUTH_SLEEP);
    } else if (isTalking) {
      pb.fillRoundedRect(mouthX, mouthY, 16, 7, 3, MOUTH_TALK);
      pb.fillRect(mouthX + 3, mouthY + 1, 10, 2, PALETTE.paperWhite);
    } else if (idle || walking) {
      pb.drawCapsuleLine(mouthX, mouthY + 2, mouthX + 12, mouthY + 2, 1.4, MOUTH_TALK);
      pb.fillEllipse(mouthX + (facingRight ? 12 : 0), mouthY, 1.5, 1.5, MOUTH_TALK);
    } else {
      pb.fillRect(mouthX + 2, mouthY, 12, 2, w.skinShade);
      pb.fillRoundedRect(mouthX + 4, mouthY + 2, 8, 2, 1, MOUTH_REST);
    }

    // Facial hair (shaped chin beard & mustache)
    if (w.facialHair) {
      pb.fillRoundedRect(headX + 23 + eyeShift, mouthY + 8, 50, 10, 4, w.facialHair);
      pb.fillRoundedRect(headX + 36 + eyeShift, mouthY - 5, 27, 5, 2, w.facialHair);
    }

    // Crisp 9x Designer Glasses with delicate 2px frames, nose bridge & moving lens glint
    if (w.hasGlasses) {
      const gc = PALETTE.brass.outline;
      const glintSlide = Math.floor((timeSec + phase) % 4) === 0 ? 5 : 0;
      for (const gx of [leftEyeX - 5, rightEyeX - 5]) {
        pb.fillRect(gx, eyeY - 3, 24, 2, gc);
        pb.fillRect(gx, eyeY + 17, 24, 2, gc);
        pb.fillRect(gx, eyeY - 3, 2, 22, gc);
        pb.fillRect(gx + 22, eyeY - 3, 2, 22, gc);
        pb.fillRect(gx + 4 + glintSlide, eyeY, 4, 4, PALETTE.glassHighlight);
      }
      pb.fillRect(leftEyeX + 18, eyeY + 4, rightEyeX - leftEyeX - 22, 3, gc);
      pb.fillRect(facingRight ? headX + 8 : headX + 86, eyeY + 4, 10, 2, gc);
    }

    drawFrontHairStyle(pb, w, headX, headY, facingRight, hairBounce);
  }

  // Plush 9x Studio Headphones
  if (w.hasHeadphones) {
    pb.drawCapsuleLine(headX + 14, headY + 20, headX + 16, headY + 2, 4, PALETTE.charcoalMetal.outline);
    pb.drawCapsuleLine(headX + 16, headY + 2, headX + 92, headY + 2, 4, PALETTE.charcoalMetal.outline);
    pb.drawCapsuleLine(headX + 92, headY + 2, headX + 94, headY + 20, 4, PALETTE.charcoalMetal.outline);
    pb.drawCapsuleLine(headX + 18, headY + 1, headX + 90, headY + 1, 2, PALETTE.charcoalMetal.topHi);

    pb.fillRoundedRect(headX, headY + 40, 16, 36, 6, PALETTE.charcoalMetal.outline);
    pb.fillRoundedRect(headX + 4, headY + 44, 9, 28, 4, PALETTE.screenCoral);
    pb.fillRoundedRect(headX + 92, headY + 40, 16, 36, 6, PALETTE.charcoalMetal.outline);
    pb.fillRoundedRect(headX + 95, headY + 44, 9, 28, 4, PALETTE.screenCoral);
  }

  if (asleep) {
    drawFloatingSleepZ(pb, headX + 94, headY - 9, timeSec, phase);
  }

  return {
    headY,
    minX: Math.max(0, Math.min(headX - 8, tx - 26)),
    maxX: Math.min(CHAR_SPRITE_W, Math.max(headX + 116, tx + tw + 28)),
    minY: Math.max(0, headY - 26),
    maxY: Math.min(CHAR_SPRITE_H, footY + 16),
  };
}

function drawDetailedLeg(pb, lx, hipY, footY, w, lit, lifted = false) {
  const legH = Math.max(36, footY - hipY);
  const legBase = lit ? w.pantsBase : w.pantsShade;
  const legHi = mixRgb(legBase, PALETTE.paperWhite, 0.2);

  pb.fillRoundedRect(lx, hipY, 27, legH, 6, PALETTE.outline);
  pb.fillRoundedRect(lx + 3, hipY + 3, 21, legH - 6, 4, legBase);
  if (lit) {
    pb.fillRect(lx + 4, hipY + 9, 5, legH - 18, legHi);
  }
  // Knee crease & tailored hem cuff
  pb.fillRect(lx + 4, hipY + Math.floor(legH * 0.45), 18, 4, w.pantsShade);
  pb.fillRect(lx + 4, footY - 14, 18, 4, mixRgb(legBase, PALETTE.paperWhite, 0.28));

  drawDetailedShoe(pb, lx - 4, footY, w.shoeColor, lit, lifted);
}

function drawDetailedShoe(pb, x, y, color, lit, lifted = false) {
  const upper = lit ? color : mixRgb(color, PALETTE.outline, 0.25);
  const hi = mixRgb(upper, PALETTE.paperWhite, 0.35);
  const toeLift = lifted ? -4 : 0;

  pb.fillRoundedRect(x, y - 18, 36, 22, 6, PALETTE.outline);
  pb.fillRoundedRect(x + 4, y - 14, 28, 11, 3, upper);
  pb.fillRoundedRect(x + 4, y - 14 + toeLift, 14, 5, 2, hi);
  // Crisp laces & clean sneaker midsole
  pb.fillRect(x + 13, y - 13, 4, 3, PALETTE.paperWhite);
  pb.fillRect(x + 20, y - 13, 4, 3, PALETTE.paperWhite);
  pb.fillRect(x + 4, y - 4, 28, 4, PALETTE.paperWhite);
}

function drawWalkingArms(pb, tx, torsoTop, facing, sinW, w) {
  const tw = 90;
  const facingRight = facing === 'frontRight' || facing === 'backRight';
  const swingA = Math.round(-sinW * 22);
  const swingB = Math.round(sinW * 22);

  const drawArm = (ax, swing, isLeft) => {
    const sleeve = isLeft ? w.shirtBase : w.shirtShade;
    const cuff = mixRgb(sleeve, PALETTE.paperWhite, 0.24);
    const armY = torsoTop + 14;
    const elbowX = ax + Math.round(swing * 0.5);
    const elbowY = armY + 27;
    const handX = ax + swing + (facingRight ? 4 : -4);
    const handY = armY + 54 - Math.abs(Math.round(swing * 0.25));

    // Articulated upper & lower arm segments
    pb.drawCapsuleLine(ax + 6, armY + 4, elbowX + 6, elbowY, 9, PALETTE.outline);
    pb.drawCapsuleLine(elbowX + 6, elbowY, handX + 6, handY - 4, 8, PALETTE.outline);

    pb.drawCapsuleLine(ax + 6, armY + 4, elbowX + 6, elbowY, 6, sleeve);
    pb.drawCapsuleLine(elbowX + 6, elbowY, handX + 6, handY - 6, 5.5, sleeve);
    pb.fillRoundedRect(handX - 1, handY - 12, 14, 5, 2, cuff);

    // Sculpted palm & fingers
    pb.fillEllipse(handX + 6, handY + 2, 8.5, 9, PALETTE.outline);
    pb.fillEllipse(handX + 6, handY + 2, 6, 6.5, w.skinTop);
    pb.fillEllipse(handX + 9, handY + 5, 2, 2, w.skinShade);
    if (isLeft && w.hasWatch) {
      pb.fillRect(handX, handY - 9, 12, 4, PALETTE.brass.topHi);
    }
  };

  drawArm(tx - 9, swingA, true);
  drawArm(tx + tw - 9, swingB, false);
}

/**
 * Crisp 9x walking pose cradling a multi-layered stack of crisp paper sheets, folder, clip & sticky note.
 */
function drawCarryingArmsAndPapers(pb, cx, torsoTop, facing, sinW, w) {
  const isBack = facing === 'backLeft' || facing === 'backRight';
  const facingRight = facing === 'frontRight' || facing === 'backRight';
  const dir = facingRight ? 1 : -1;
  const paperBob = Math.round(Math.abs(sinW) * 7);

  if (isBack) {
    const px = cx + dir * 32;
    const py = torsoTop + 22 + paperBob;
    pb.fillRoundedRect(px - 14, py, 36, 40, 4, PALETTE.outline);
    pb.fillRoundedRect(px - 10, py + 4, 28, 32, 2, PALETTE.paperWhite);
    pb.fillRect(px - 10, py + 27, 28, 9, PALETTE.sofaMustard.top);
    pb.fillRoundedRect(cx - 54, torsoTop + 14, 18, 40, 6, PALETTE.outline);
    pb.fillRoundedRect(cx - 50, torsoTop + 18, 10, 32, 4, w.shirtBase);
    pb.fillRoundedRect(cx + 36, torsoTop + 14, 18, 40, 6, PALETTE.outline);
    pb.fillRoundedRect(cx + 40, torsoTop + 18, 10, 32, 4, w.shirtShade);
    return;
  }

  const stackX = cx - 27 + dir * 9;
  const stackY = torsoTop + 27 + paperBob;

  const backArmX = cx - dir * 45;
  pb.fillRoundedRect(backArmX - 4, torsoTop + 14, 22, 40, 6, PALETTE.outline);
  pb.fillRoundedRect(backArmX, torsoTop + 18, 14, 32, 4, w.shirtShade);

  // Layered 9x folder + fanned sheet stack + brass binder clip + text lines + sticky flag
  pb.fillRoundedRect(stackX - 4, stackY - 4, 72, 54, 4, PALETTE.outline);
  pb.fillRect(stackX, stackY + 32, 64, 14, PALETTE.screenCoral);
  pb.fillRect(stackX + 4, stackY + 27, 56, 9, PALETTE.sofaMustard.top);
  pb.fillRect(stackX, stackY + 14, 64, 18, PALETTE.paperShade);
  pb.fillRect(stackX, stackY, 64, 18, PALETTE.paperWhite);
  pb.fillRoundedRect(stackX + 27, stackY - 9, 14, 9, 2, PALETTE.brass.topHi);
  pb.drawCapsuleLine(stackX + 45, stackY + 4, stackX + 58, stackY - 4, 1.5, PALETTE.charcoalMetal.outline);
  pb.fillRect(stackX + 9, stackY + 4, 32, 3, PALETTE.charcoalMetal.left);
  pb.fillRect(stackX + 9, stackY + 12, 27, 3, PALETTE.charcoalMetal.left);
  pb.fillRect(stackX + 54, stackY + 9, 14, 9, PALETTE.stickyYellow);
  if (Math.sin(sinW * 1.5) > 0) {
    pb.fillRect(stackX + 4, stackY - 9, 18, 9, PALETTE.paperWhite);
  }

  const leftGripX = stackX - 14;
  const rightGripX = stackX + 54;
  pb.fillRoundedRect(cx - 54, torsoTop + 14, 22, 40, 6, PALETTE.outline);
  pb.fillRoundedRect(cx - 50, torsoTop + 18, 14, 32, 4, w.shirtBase);
  pb.fillRoundedRect(leftGripX, stackY + 18, 18, 18, 5, PALETTE.outline);
  pb.fillRoundedRect(leftGripX + 4, stackY + 22, 10, 10, 3, w.skinTop);

  pb.fillRoundedRect(cx + 36, torsoTop + 14, 22, 40, 6, PALETTE.outline);
  pb.fillRoundedRect(cx + 40, torsoTop + 18, 14, 32, 4, w.shirtShade);
  pb.fillRoundedRect(rightGripX, stackY + 14, 18, 18, 5, PALETTE.outline);
  pb.fillRoundedRect(rightGripX + 4, stackY + 18, 10, 10, 3, w.skinTop);
}

/**
 * Tailored 9x smooth front hair silhouettes with layered natural bangs & ribbon highlights.
 */
function drawFrontHairStyle(pb, w, hx, hy, facingRight, hairBounce = 0) {
  const hb = w.hairBase;
  const hd = w.hairDark;
  const hh = w.hairHighlight;

  if (w.hasBeanie) {
    pb.fillRoundedRect(hx + 8, hy - 14, 92, 42, 14, PALETTE.outline);
    pb.fillRoundedRect(hx + 12, hy - 10, 84, 24, 11, PALETTE.cushionCoral.top);
    pb.fillRoundedRect(hx + 27, hy - 10, 36, 9, 4, PALETTE.cushionCoral.topHi);
    pb.fillRoundedRect(hx + 12, hy + 11, 84, 20, 4, PALETTE.cushionCoral.left);
    for (let x = hx + 20; x < hx + 90; x += 11) {
      pb.fillRect(x, hy + 11, 4, 20, PALETTE.cushionCoral.right);
    }
    pb.fillEllipse(hx + 54, hy - 18, 14, 9, PALETTE.cushionCoral.topHi);
    return;
  }

  if (w.hasCap) {
    pb.fillRoundedRect(hx + 8, hy - 14, 92, 38, 14, PALETTE.outline);
    pb.fillRoundedRect(hx + 12, hy - 10, 84, 30, 11, PALETTE.sofaTeal.top);
    pb.fillRoundedRect(hx + 32, hy - 4, 22, 13, 3, PALETTE.paperWhite);
    const brimX = facingRight ? hx + 67 : hx - 9;
    pb.fillRoundedRect(brimX, hy + 11, 45, 13, 5, PALETTE.outline);
    pb.fillRoundedRect(brimX + 4, hy + 15, 37, 5, 2, PALETTE.sofaTeal.topHi);
    return;
  }

  switch (w.hairStyle) {
    case 'curlyBun':
      pb.fillRoundedRect(hx + 8, hy - 9, 92, 36, 14, PALETTE.outline);
      pb.fillRoundedRect(hx + 12, hy - 5, 84, 28, 11, hb);
      pb.fillRoundedRect(hx + 22, hy + 2, 36, 9, 4, hh);
      // Soft curly fringe wisps
      pb.fillRoundedRect(hx + 18, hy + 24, 18, 9, 4, hb);
      pb.fillRoundedRect(hx + 45, hy + 24, 18, 7, 3, hb);
      pb.fillRoundedRect(hx + 72, hy + 24, 16, 9, 4, hd);
      pb.fillRoundedRect(hx, hy + 14, 16, 50, 6, PALETTE.outline);
      pb.fillRoundedRect(hx + 4, hy + 18, 9, 41, 4, hb);
      pb.fillRoundedRect(hx + 90, hy + 14, 16, 45, 6, PALETTE.outline);
      pb.fillRoundedRect(hx + 94, hy + 18, 9, 36, 4, hd);
      pb.fillEllipse(hx + 76, hy - 18 + hairBounce, 18, 14, PALETTE.outline);
      pb.fillEllipse(hx + 76, hy - 18 + hairBounce, 14, 10, hb);
      pb.fillRoundedRect(hx + 68, hy - 26 + hairBounce, 14, 4, 2, hh);
      break;
    case 'ponytail':
      pb.fillRoundedRect(hx + 8, hy - 9, 92, 34, 14, PALETTE.outline);
      pb.fillRoundedRect(hx + 12, hy - 5, 84, 26, 11, hb);
      pb.fillRoundedRect(hx + 22, hy + 2, 41, 7, 3, hh);
      pb.fillRoundedRect(hx + 27, hy + 22, 27, 7, 3, hb);
      pb.fillRoundedRect(hx + 4, hy + 14, 14, 36, 5, hb);
      pb.fillRoundedRect(hx + 90, hy + 14, 14, 36, 5, hd);
      pb.fillRoundedRect(facingRight ? hx - 9 : hx + 94, hy + 18 + hairBounce, 22, 50, 8, PALETTE.outline);
      pb.fillRoundedRect(facingRight ? hx - 5 : hx + 98, hy + 22 + hairBounce, 14, 41, 5, hb);
      pb.fillRoundedRect(facingRight ? hx : hx + 99, hy + 22 + hairBounce, 7, 7, 2, PALETTE.screenCoral);
      break;
    case 'wavy':
      pb.fillRoundedRect(hx + 8, hy - 9, 92, 36, 14, PALETTE.outline);
      pb.fillRoundedRect(hx + 12, hy - 5, 84, 28, 11, hb);
      pb.fillRoundedRect(hx + 22, hy + 2, 32, 9, 4, hh);
      pb.fillRoundedRect(hx + 18, hy + 24, 22, 9, 4, hb);
      pb.fillRoundedRect(hx + 63, hy + 24, 22, 9, 4, hd);
      pb.fillRoundedRect(hx, hy + 14, 16, 72 + hairBounce, 6, PALETTE.outline);
      pb.fillRoundedRect(hx + 4, hy + 18, 11, 63 + hairBounce, 4, hb);
      pb.fillRoundedRect(hx + 5, hy + 31, 5, 22, 2, hh);
      pb.fillRoundedRect(hx + 92, hy + 14, 16, 72 + hairBounce, 6, PALETTE.outline);
      pb.fillRoundedRect(hx + 92, hy + 18, 11, 63 + hairBounce, 4, hd);
      break;
    case 'afro':
      pb.fillEllipse(hx + 54, hy + 9, 59, 36, PALETTE.outline);
      pb.fillEllipse(hx + 54, hy + 9, 54, 32, hb);
      pb.fillEllipse(hx + 40, hy - 5, 22, 9, hh);
      pb.fillRoundedRect(hx + 16, hy + 24, 76, 9, 4, hb);
      break;
    case 'fade':
      pb.fillRoundedRect(hx + 14, hy - 14, 81, 38, 12, PALETTE.outline);
      pb.fillRoundedRect(hx + 18, hy - 9, 72, 29, 9, hb);
      pb.fillRoundedRect(hx + 27, hy, 41, 7, 3, hh);
      pb.fillRect(hx + 18, hy + 20, 72, 7, hb);
      pb.fillRoundedRect(hx + 9, hy + 14, 9, 27, 3, hd);
      pb.fillRoundedRect(hx + 90, hy + 14, 9, 27, 3, hd);
      break;
    case 'messyPart':
      pb.fillRoundedRect(hx + 8, hy - 9, 92, 36, 14, PALETTE.outline);
      pb.fillRoundedRect(hx + 12, hy - 5, 84, 28, 11, hb);
      pb.fillRoundedRect(hx + 18, hy + 24, 14, 9, 3, hb);
      pb.fillRoundedRect(hx + 43, hy + 24, 16, 9, 3, hb);
      pb.fillRoundedRect(hx + 70, hy + 24, 16, 9, 3, hd);
      pb.fillRoundedRect(hx + 27, hy + 2, 36, 9, 4, hh);
      pb.fillRoundedRect(hx + 90, hy + 14, 13, 29, 4, hd);
      break;
    case 'undercut':
      pb.fillRoundedRect(hx + 8, hy - 14, 92, 43, 14, PALETTE.outline);
      pb.fillRoundedRect(hx + 12, hy - 9, 84, 34, 11, hb);
      pb.fillRoundedRect(hx + 22, hy - 2, 41, 9, 4, hh);
      pb.fillRoundedRect(hx + 22, hy + 24, 27, 7, 3, hb);
      pb.fillRoundedRect(hx + 72, hy + 7, 22, 14, 4, hd);
      break;
    case 'bob':
    default:
      pb.fillRoundedRect(hx + 8, hy - 9, 92, 36, 14, PALETTE.outline);
      pb.fillRoundedRect(hx + 12, hy - 5, 84, 28, 11, hb);
      pb.fillRoundedRect(hx + 22, hy + 2, 36, 9, 4, hh);
      pb.fillRoundedRect(hx + 18, hy + 24, 32, 7, 3, hb);
      pb.fillRoundedRect(hx + 63, hy + 24, 22, 7, 3, hd);
      pb.fillRoundedRect(hx, hy + 14, 16, 58, 6, PALETTE.outline);
      pb.fillRoundedRect(hx + 4, hy + 18, 11, 50, 4, hb);
      pb.fillRoundedRect(hx + 92, hy + 14, 16, 58, 6, PALETTE.outline);
      pb.fillRoundedRect(hx + 92, hy + 18, 11, 50, 4, hd);
      pb.fillRoundedRect(hx + 5, hy + 31, 7, 14, 3, hh);
      break;
  }
}

function drawBackHairStyle(pb, w, hx, hy, _facingRight, hairBounce = 0) {
  const hb = w.hairBase;
  const hd = w.hairDark;
  const hh = w.hairHighlight;

  if (w.hasBeanie) {
    pb.fillRoundedRect(hx + 8, hy - 14, 92, 72, 16, PALETTE.outline);
    pb.fillRoundedRect(hx + 12, hy - 9, 84, 54, 12, PALETTE.cushionCoral.left);
    pb.fillRoundedRect(hx + 22, hy - 5, 36, 9, 4, PALETTE.cushionCoral.top);
    pb.fillEllipse(hx + 54, hy - 18, 14, 9, PALETTE.cushionCoral.topHi);
    pb.fillRoundedRect(hx + 18, hy + 58, 72, 27, 8, hd);
    return;
  }

  if (w.hasCap) {
    pb.fillRoundedRect(hx + 8, hy - 14, 92, 63, 14, PALETTE.outline);
    pb.fillRoundedRect(hx + 12, hy - 9, 84, 50, 11, PALETTE.sofaTeal.left);
    pb.fillRoundedRect(hx + 36, hy + 27, 36, 13, 4, PALETTE.paperShade);
    pb.fillRoundedRect(hx + 18, hy + 49, 72, 36, 8, hd);
    return;
  }

  const backLen = w.hairStyle === 'wavy' || w.hairStyle === 'bob' ? 90 : 68;
  pb.fillRoundedRect(hx + 8, hy - 9, 92, backLen, 16, PALETTE.outline);
  pb.fillRoundedRect(hx + 12, hy - 5, 58, backLen - 8, 12, hb);
  pb.fillRoundedRect(hx + 68, hy - 5, 28, backLen - 8, 12, hd);
  pb.fillRoundedRect(hx + 22, hy + 4, 36, 9, 4, hh);

  if (w.hairStyle === 'curlyBun') {
    pb.fillEllipse(hx + 58, hy - 18 + hairBounce, 18, 14, PALETTE.outline);
    pb.fillEllipse(hx + 58, hy - 18 + hairBounce, 14, 10, hb);
    pb.fillRoundedRect(hx + 50, hy - 25 + hairBounce, 9, 4, 2, hh);
  } else if (w.hairStyle === 'ponytail') {
    pb.fillRoundedRect(hx + 40, hy + 22 + hairBounce, 27, 58, 8, PALETTE.outline);
    pb.fillRoundedRect(hx + 45, hy + 27 + hairBounce, 18, 50, 5, hb);
    pb.fillRoundedRect(hx + 45, hy + 22 + hairBounce, 18, 9, 3, PALETTE.screenCoral);
  } else if (w.hairStyle === 'afro') {
    pb.fillEllipse(hx + 54, hy + 18, 59, 45, PALETTE.outline);
    pb.fillEllipse(hx + 54, hy + 18, 54, 40, hb);
    pb.fillEllipse(hx + 40, hy - 5, 27, 9, hh);
  } else if (w.hairStyle === 'undercut' || w.hairStyle === 'fade') {
    pb.fillRoundedRect(hx + 22, hy + 54, 63, 32, 6, w.skinShade);
  }
}

function drawFloatingSleepZ(pb, x, y, timeSec, phase) {
  const zCycle = (timeSec * 0.5 + phase) % 1;
  if (zCycle < 0.85) {
    const zx = x + Math.round(zCycle * 27);
    const zy = y - Math.round(zCycle * 72);
    const alpha = Math.sin(zCycle * Math.PI);
    for (let dy = 0; dy < 4; dy++) {
      for (let dx = 0; dx < 14; dx++) pb.blendPixel(zx + dx, zy + dy, PALETTE.paperWhite, alpha);
      for (let dx = 0; dx < 14; dx++) pb.blendPixel(zx + dx, zy + 14 + dy, PALETTE.paperWhite, alpha);
    }
    for (let k = 0; k < 10; k++) {
      const px = zx + 11 - k;
      const py = zy + 4 + k;
      pb.blendPixel(px, py, PALETTE.paperWhite, alpha);
      pb.blendPixel(px + 1, py, PALETTE.paperWhite, alpha);
      pb.blendPixel(px + 2, py, PALETTE.paperWhite, alpha);
    }
  }
}

/**
 * Mochi the Sleeping Orange Tabby Cat curled on the Break Room rug + ceramic bowl & yarn ball (3x UHD)
 */
export function drawSleepingCat(pb, timeSec) {
  const p = gridToScreen(36.2, 26.8, 0);
  const cx = p.x;
  const cy = p.y;
  const s = SCALE_REF;

  pb.fillRoundedRect(cx - 26 * s, cy + 4 * s, 10 * s, 6 * s, 2 * s, PALETTE.outline);
  pb.fillRoundedRect(cx - 24 * s, cy + 4.5 * s, 6 * s, 4 * s, s, PALETTE.mugTeal);
  pb.fillRect(cx - 23 * s, cy + 4.5 * s, 4 * s, 1.5 * s, PALETTE.coffeeDark);

  pb.fillEllipse(cx + 24 * s, cy + 6 * s, 4 * s, 4 * s, PALETTE.outline);
  pb.fillEllipse(cx + 24 * s, cy + 6 * s, 3 * s, 3 * s, PALETTE.screenCoral);

  pb.fillDitheredShadowEllipse(cx, cy + 4 * s, 16 * s, 8 * s, 0.3);

  const breathe = Math.sin(timeSec * 2.1) > 0.35 ? -2 * s : 0;
  const earTwitch = Math.sin(timeSec * 1.3) > 0.92 ? -2 * s : 0;
  const tailWag = Math.round(Math.sin(timeSec * 1.4) * 2 * s);

  pb.fillEllipse(cx, cy, 14 * s, 8 * s, PALETTE.outline);
  pb.fillEllipse(cx, cy + breathe * 0.4, 12 * s, 6 * s, PALETTE.catOrange);
  pb.drawCapsuleLine(cx - 4 * s, cy - 4 * s, cx - 2 * s, cy + 2 * s, 1.2, PALETTE.catStripe);
  pb.drawCapsuleLine(cx + 2 * s, cy - 4 * s, cx + 4 * s, cy + 2 * s, 1.2, PALETTE.catStripe);
  pb.fillRoundedRect(cx - 4 * s, cy + 2 * s, 8 * s, 2 * s, s, PALETTE.catCream);

  pb.fillRoundedRect(cx + 10 * s, cy + tailWag, 6 * s, 4 * s, 1.5 * s, PALETTE.outline);
  pb.fillRect(cx + 12 * s, cy + tailWag + s, 2 * s, 2 * s, PALETTE.catOrange);
  pb.fillRect(cx + 14 * s, cy + tailWag + s, 2 * s, 2 * s, PALETTE.catCream);

  const hx = cx - 8 * s;
  const hy = cy - 2 * s;
  pb.fillEllipse(hx, hy, 8 * s, 6 * s, PALETTE.outline);
  pb.fillEllipse(hx, hy, 6 * s, 4 * s, PALETTE.catOrange);
  pb.fillRect(hx - 5 * s, hy - 6 * s, 3 * s, 3 * s, PALETTE.outline);
  pb.fillRect(hx - 4 * s, hy - 5 * s, 2 * s, 2 * s, PALETTE.catOrange);
  pb.fillRect(hx + 3 * s, hy - 6 * s + earTwitch, 3 * s, 3 * s, PALETTE.outline);
  pb.fillRect(hx + 2 * s, hy - 5 * s + earTwitch, 2 * s, 2 * s, PALETTE.catOrange);
  pb.drawCapsuleLine(hx - 4 * s, hy, hx - 2 * s, hy, 1, PALETTE.outline);
  pb.fillRect(hx + 2 * s, hy, 2 * s, 1.2 * s, PALETTE.outline);
  pb.fillEllipse(hx + 0.5 * s, hy + 2.5 * s, 1.5 * s, 1.2 * s, PALETTE.catNose);

  // Small rising Zzz above Mochi
  const zCycle = (timeSec * 0.5 + 0.15) % 1;
  if (zCycle < 0.85) {
    const zx = hx - 8 * s + Math.round(zCycle * 8 * s);
    const zy = hy - 10 * s - Math.round(zCycle * 16 * s);
    const alpha = Math.sin(zCycle * Math.PI);
    pb.blendPixel(zx, zy, PALETTE.paperWhite, alpha);
    pb.blendPixel(zx + 3, zy, PALETTE.paperWhite, alpha);
    pb.blendPixel(zx + 2, zy + 3, PALETTE.paperWhite, alpha);
    pb.blendPixel(zx, zy + 6, PALETTE.paperWhite, alpha);
    pb.blendPixel(zx + 3, zy + 6, PALETTE.paperWhite, alpha);
  }
}
