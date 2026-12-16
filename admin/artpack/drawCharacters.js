import { SCALE_REF, WORLD_SCALE, gridToScreen } from './isoMath.js';
import { PALETTE, hexToRgb, mixRgb } from './palette.js';
import { PixelBuffer } from './pixelBuffer.js';

export const CHAR_SCALE = 9;
const SPRITE_PER_BUFFER = CHAR_SCALE / WORLD_SCALE; // 3 char sprite px = 1 world px

// Crisp U=6 pixel-art cell grid inside 306x432 sprite buffer (exact 2x2 world-px blocks, zero jagged scaling)
const U = 6;
const PX = 3; // Exact 1 world pixel in sprite space (3x3 = 1x1 world px)

export const CHAR_SPRITE_W = 306;
export const CHAR_SPRITE_H = 432;
export const CHAR_ANCHOR_X = 153;
export const CHAR_ANCHOR_Y = 396;

const HAND_SPRITE_W = 216;
const HAND_SPRITE_H = 144;

const MOUTH_SLEEP = hexToRgb('#a64d47');
const MOUTH_TALK = hexToRgb('#c95b45');
const MOUTH_REST = hexToRgb('#cc6850');
const DEFAULT_EYE_IRIS = hexToRgb('#2d6b99');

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

function snapWorld(v) {
  return Math.round(v / PX) * PX;
}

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
 * Draws a crisp 9x pixel-art (306x432 px) character into `charPb` and composites it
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
 * Renders crisp pixel-art forearms, tailored cuffs, watch, and articulated hands over the keyboard.
 */
export function drawAndCompositeHandsOverlay(worldPb, targetCtx, xform, w, workerState, timeSec, index) {
  if (workerState === 'idle' || workerState === 'walking' || workerState === 'carrying') return;

  const phase = index * 0.83;
  const isAsleep = workerState === 'asleep';
  let tapA = 0;
  let tapB = 0;

  if (!isAsleep) {
    if (w.quirkAnim === 'sketchStylus') {
      tapA = snapWorld(Math.sin(timeSec * 4.5 + phase) * 9);
      tapB = snapWorld(Math.cos(timeSec * 3.5 + phase) * 6);
    } else if (w.quirkAnim === 'stampBox' || w.quirkAnim === 'penTap') {
      tapA = Math.sin(timeSec * 7 + phase) > 0.65 ? -9 : 0;
      tapB = 0;
    } else if (w.quirkAnim === 'wavePhone') {
      tapA = Math.sin(timeSec * 3.2 + phase) > 0.4 ? -12 : 0;
      tapB = snapWorld(Math.cos(timeSec * 10 + phase) * 6);
    } else {
      tapA = snapWorld(Math.sin(timeSec * 14 + phase) * 6);
      tapB = snapWorld(Math.cos(timeSec * 13 + phase) * 6);
    }
  }

  handPb.clearTransparent();
  let anchorScreen;
  if (w.orientation === 'frontLeft') {
    anchorScreen = gridToScreen(w.deskI + 0.88, w.deskJ + 0.2, 13);
    drawHiResHandPair(handPb, 72, 72 + tapA, 144, 63 + tapB, w, true);
    if (!isAsleep && w.quirkAnim === 'sketchStylus') {
      handPb.fillRect(42, 60 + tapA, 24, 6, PALETTE.charcoalMetal.outline);
      handPb.fillRect(36, 54 + tapA, 12, 6, PALETTE.charcoalMetal.left);
      handPb.fillRect(30, 48 + tapA, 6, 6, PALETTE.screenGlowA);
    }
    if (!isAsleep && w.quirkAnim === 'scanReel') {
      const scanCol = Math.sin(timeSec * 8) > 0 ? PALETTE.screenCoral : PALETTE.paperWhite;
      handPb.fillRect(156, 57 + tapB, 12, 12, PALETTE.outline);
      handPb.fillRect(159, 60 + tapB, 6, 6, scanCol);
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
  const ink = PALETTE.outline;
  const sleeveL = leftLit ? w.shirtBase : w.shirtShade;
  const sleeveR = w.shirtShade;
  const cuffL = mixRgb(sleeveL, PALETTE.paperWhite, 0.3);
  const cuffR = mixRgb(sleeveR, PALETTE.paperWhite, 0.22);

  // Left crisp U=6 pixel-art cuff & outlined hand
  pb.fillRect(lx - 15, ly - 15, 24, 15, ink);
  pb.fillRect(lx - 12, ly - 12, 18, 9, sleeveL);
  pb.fillRect(lx - 15, ly - 3, 24, 9, ink);
  pb.fillRect(lx - 12, ly, 18, 3, cuffL);
  if (w.hasWatch) {
    pb.fillRect(lx - 9, ly - 3, 12, 6, PALETTE.brass.outline);
    pb.fillRect(lx - 6, ly, 6, 3, PALETTE.brass.topHi);
  }
  pb.fillRect(lx - 12, ly + 6, 18, 15, ink);
  pb.fillRect(lx - 9, ly + 9, 12, 9, w.skinTop);
  pb.fillRect(lx - 6, ly + 15, 3, 3, w.skinShade);

  // Right crisp U=6 pixel-art cuff & outlined hand
  pb.fillRect(rx - 12, ry - 15, 24, 15, ink);
  pb.fillRect(rx - 9, ry - 12, 18, 9, sleeveR);
  pb.fillRect(rx - 12, ry - 3, 24, 9, ink);
  pb.fillRect(rx - 9, ry, 18, 3, cuffR);
  pb.fillRect(rx - 9, ry + 6, 18, 15, ink);
  pb.fillRect(rx - 6, ry + 9, 12, 9, w.skinTop);
  pb.fillRect(rx - 3, ry + 15, 3, 3, w.skinShade);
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
 * Draws on an exact U=6 (2x2 world-px) pixel-art cell grid with 1-world-px (PX=3) clean detail steps.
 * Proportions match classic RPG/Image 2 sprites: sculpted crown/jaw, protruding ears,
 * white-sclera+colored-iris eyes, clean nose/mouth, structured outfits, and distinct split legs.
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

  // Walk cycle & animation offsets snapped cleanly to world pixels (PX = 3)
  const walkSpeed = carryingPapers ? 6.8 : 7.8;
  const walkPhase = timeSec * walkSpeed + phase;
  const sinW = Math.sin(walkPhase);
  const cosW = Math.cos(walkPhase);

  const legShiftX = walking ? snapWorld(sinW * 3) : 0; // +/- 3px keeps thighs cleanly split!
  const liftL = walking ? Math.max(0, snapWorld(cosW * 9)) : 0;
  const liftR = walking ? Math.max(0, snapWorld(-cosW * 9)) : 0;
  const walkBounce = walking ? -snapWorld(Math.abs(cosW) * 6) : 0;
  const accessorySway = walking ? snapWorld(sinW * 3) : 0;
  const hairBounce = walking
    ? snapWorld(cosW * 3)
    : working && w.quirkAnim === 'musicBob' && Math.sin(timeSec * 6.5 + phase) > 0.15
      ? 3
      : 0;

  const stretchCycle = (timeSec + phase * 1.9) % 11.5;
  const isStretching = working && stretchCycle > 10.1 && stretchCycle < 11.2;
  const breath = walking
    ? 0
    : isStretching
      ? -3
      : Math.sin(timeSec * (asleep ? 1.4 : 2.2) + phase) > 0.45
        ? -3
        : 0;

  let quirkBob = 0;
  if (working && !isStretching) {
    if (w.quirkAnim === 'musicBob') {
      quirkBob = Math.sin(timeSec * 6.5 + phase) > 0.15 ? 6 : 0;
    } else if (w.quirkAnim === 'fastType' || w.quirkAnim === 'sketchStylus') {
      quirkBob = Math.sin(timeSec * 7.5 + phase) > 0.72 ? 3 : 0;
    } else if (w.quirkAnim === 'nodSlow') {
      quirkBob = Math.sin(timeSec * 2.0 + phase) > 0.75 ? 3 : 0;
    }
  }
  const headDrop = asleep ? 27 : 0;
  const headBob = breath + quirkBob + headDrop + (walking ? -snapWorld(Math.abs(sinW) * 3) : 0);
  const footTap = working && Math.sin(timeSec * 5.0 + phase) > 0.74 ? -6 : 0;

  const ink = PALETTE.outline;
  const cell = (ox, oy, gx, gy, gw, gh, c) => {
    pb.fillRect(ox + gx * U, oy + gy * U, gw * U, gh * U, c);
  };

  // --- 1. DISTINCT SPLIT TROUSERS & TWO-TONE BOOTS (gy = -15..0) ---
  const baseBodyY = footY + walkBounce;
  const leftLegOx = cx + legShiftX;
  const rightLegOx = cx - legShiftX;

  if (sinW < 0) {
    drawCrispLeg(pb, leftLegOx, baseBodyY, -liftL + footTap, w, true, liftL > 3);
    drawCrispLeg(pb, rightLegOx, baseBodyY, -liftR, w, false, liftR > 3);
  } else {
    drawCrispLeg(pb, rightLegOx, baseBodyY, -liftR, w, false, liftR > 3);
    drawCrispLeg(pb, leftLegOx, baseBodyY, -liftL + footTap, w, true, liftL > 3);
  }

  // --- 2. SCULPTED STEPPED TORSO, OUTFITS, BELT & BUCKLE (gy = -29..-14) ---
  const tyBase = footY + walkBounce + breath + (asleep ? 9 : 0);
  const shirtHi = mixRgb(w.shirtBase, PALETTE.paperWhite, 0.28);
  const shirtDeep = mixRgb(w.shirtShade, ink, 0.22);

  if (isBack && w.hasHoodie) {
    cell(cx, tyBase, -4, -31, 8, 4, ink);
    cell(cx, tyBase, -3, -30, 6, 3, w.shirtShade);
    cell(cx, tyBase, -2, -29, 4, 2, w.shirtBase);
  }

  // Stepped classic pixel torso contour: narrow shoulder top -> chest -> waist
  cell(cx, tyBase, -5, -30, 10, 1, ink); // collar-shoulder top border
  cell(cx, tyBase, -6, -29, 12, 15, ink); // outer torso ink
  cell(cx, tyBase, -5, -29, 6, 13, w.shirtBase); // lit chest left
  cell(cx, tyBase, 1, -29, 4, 13, w.shirtShade); // shaded chest right
  cell(cx, tyBase, -5, -29, 5, 1, shirtHi); // shoulder top catchlight
  cell(cx, tyBase, -5, -28, 1, 10, shirtHi); // subtle left seam
  cell(cx, tyBase, 4, -28, 1, 10, shirtDeep); // right torso shadow

  // Clean horizontal stripes
  if (w.shirtStripe) {
    const stripeDark = mixRgb(w.shirtStripe, w.shirtShade, 0.35);
    for (const gy of [-26, -23, -20, -17]) {
      cell(cx, tyBase, -5, gy, 6, 1, w.shirtStripe);
      cell(cx, tyBase, 1, gy, 4, 1, stripeDark);
    }
  }

  // Image-2-inspired Tailored Vest + Pocket Flaps + Ribbed Undershirt
  if (w.hasVest) {
    const vestLit = mixRgb(w.pantsBase, PALETTE.cushionCoral.top, 0.36);
    const vestDark = mixRgb(vestLit, ink, 0.28);
    const vestTrim = mixRgb(vestLit, PALETTE.paperWhite, 0.22);
    cell(cx, tyBase, -6, -29, 4, 13, ink);
    cell(cx, tyBase, 2, -29, 4, 13, ink);
    cell(cx, tyBase, -5, -29, 3, 12, vestLit);
    cell(cx, tyBase, 2, -29, 3, 12, vestDark);
    cell(cx, tyBase, -5, -29, 2, 1, vestTrim);
    if (!isBack) {
      cell(cx, tyBase, -5, -23, 2, 1, PALETTE.brass.topHi);
      cell(cx, tyBase, -5, -22, 2, 2, PALETTE.brass.left);
      cell(cx, tyBase, 3, -23, 2, 1, PALETTE.brass.top);
      cell(cx, tyBase, 3, -22, 2, 2, PALETTE.brass.right);
      // Ribbed undershirt lines down center
      for (const gy of [-26, -24, -22, -20]) {
        cell(cx, tyBase, -1, gy, 2, 1, w.shirtShade);
      }
    }
  }

  // Crisp Work Apron with shoulder straps & kangaroo pocket
  if (w.hasApron) {
    if (!isBack) {
      cell(cx, tyBase, -4, -25, 8, 10, ink);
      cell(cx, tyBase, -3, -24, 4, 8, PALETTE.paperWhite);
      cell(cx, tyBase, 1, -24, 2, 8, PALETTE.paperShade);
      cell(cx, tyBase, -3, -29, 1, 5, PALETTE.paperWhite);
      cell(cx, tyBase, 2, -29, 1, 5, PALETTE.paperShade);
      cell(cx, tyBase, -2, -20, 4, 2, mixRgb(PALETTE.paperShade, PALETTE.deskOak.left, 0.35));
    } else {
      cell(cx, tyBase, -5, -20, 10, 1, PALETTE.paperShade);
      cell(cx, tyBase, -1, -21, 2, 3, PALETTE.paperWhite);
    }
  }

  if (!isBack) {
    // Collar, Scarf, Tie & Lanyard arranged cleanly without clashing
    if (w.hasScarf) {
      cell(cx, tyBase, -5, -30, 10, 3, ink);
      cell(cx, tyBase, -4, -29, 8, 2, PALETTE.screenCoral);
      cell(cx, tyBase, -3, -29, 5, 1, PALETTE.cushionCoral.topHi);
      pb.fillRect(cx - 2 * U + accessorySway, tyBase - 27 * U, 2 * U, 4 * U, ink);
      pb.fillRect(cx - 2 * U + PX + accessorySway, tyBase - 27 * U, 2 * U - 2 * PX, 3 * U, PALETTE.cushionCoral.left);
      pb.fillRect(cx - 2 * U + PX + accessorySway, tyBase - 24 * U, 2 * U - 2 * PX, PX, PALETTE.screenAmber);
    } else if (w.hasCollar) {
      cell(cx, tyBase, -3, -29, 6, 2, PALETTE.paperWhite);
      cell(cx, tyBase, -1, -28, 2, 1, PALETTE.paperShade);
      if (w.hasTie) {
        cell(cx, tyBase, -1, -28, 2, 9, ink);
        pb.fillRect(cx - PX, tyBase - 28 * U, 2 * PX, 8 * U, PALETTE.screenCoral);
        pb.fillRect(cx - PX, tyBase - 26 * U, 2 * PX, PX, PALETTE.paperWhite);
        pb.fillRect(cx - PX, tyBase - 24 * U, 2 * PX, PX, PALETTE.paperShade);
        pb.fillRect(cx - PX, tyBase - 20 * U, 2 * PX, PX, PALETTE.cushionCoral.right);
      } else if (!w.hasVest) {
        pb.fillRect(cx - PX, tyBase - 25 * U, PX, PX, PALETTE.paperWhite);
        pb.fillRect(cx - PX, tyBase - 22 * U, PX, PX, PALETTE.paperWhite);
      }
      if (!w.hasApron && !w.hasVest) {
        cell(cx, tyBase, 2, -25, 2, 2, shirtDeep);
        pb.fillRect(cx + 2 * U, tyBase - 26 * U, PX, U, PALETTE.screenCoral);
        pb.fillRect(cx + 3 * U, tyBase - 26 * U, PX, U, PALETTE.brass.topHi);
      }
    }

    if (w.hasHoodie) {
      cell(cx, tyBase, -3, -29, 6, 2, w.shirtShade);
      pb.fillRect(cx - 2 * U, tyBase - 27 * U, PX, 2 * U + PX, PALETTE.paperWhite);
      pb.fillRect(cx + U + PX, tyBase - 27 * U, PX, 2 * U + PX, PALETTE.paperWhite);
      cell(cx, tyBase, -3, -21, 6, 3, shirtDeep);
    }

    if (w.hasLanyard) {
      if (w.hasTie || w.hasScarf) {
        // Clip ID badge neatly on left breast pocket instead of overlapping tie or scarf
        pb.fillRect(cx - 4 * U, tyBase - 24 * U, 2 * U, 3 * U, ink);
        pb.fillRect(cx - 4 * U + PX, tyBase - 24 * U + PX, 2 * U - 2 * PX, 3 * U - 2 * PX, PALETTE.paperWhite);
        pb.fillRect(cx - 4 * U + PX, tyBase - 24 * U + PX, 2 * U - 2 * PX, PX, PALETTE.screenGlowA);
      } else {
        const lx = cx + accessorySway;
        pb.fillRect(cx - 3 * U, tyBase - 29 * U, PX, 2 * U, PALETTE.screenCoral);
        pb.fillRect(cx - 2 * U, tyBase - 27 * U, PX, 2 * U, PALETTE.screenCoral);
        pb.fillRect(cx + 2 * U + PX, tyBase - 29 * U, PX, 2 * U, PALETTE.screenCoral);
        pb.fillRect(cx + U + PX, tyBase - 27 * U, PX, 2 * U, PALETTE.screenCoral);
        pb.fillRect(lx - U, tyBase - 25 * U, 2 * U, 3 * U + PX, ink);
        pb.fillRect(lx - U + PX, tyBase - 25 * U + PX, 2 * U - 2 * PX, 3 * U - PX, PALETTE.paperWhite);
        pb.fillRect(lx - U + PX, tyBase - 25 * U + PX, 2 * U - 2 * PX, PX, PALETTE.screenGlowA);
      }
    }
  } else {
    if (w.hasCollar) cell(cx, tyBase, -3, -29, 6, 1, PALETTE.paperShade);
    if (w.hasScarf) cell(cx, tyBase, -4, -29, 8, 2, PALETTE.cushionCoral.left);
    if (w.hasLanyard) cell(cx, tyBase, -3, -29, 6, 1, PALETTE.screenCoral);
  }

  // Crisp Leather Belt & Brass Buckle (gy = -16..-15)
  cell(cx, tyBase, -5, -16, 10, 2, PALETTE.deskWalnut.outline);
  cell(cx, tyBase, -5, -16, 5, 1, PALETTE.deskWalnut.left);
  if (!isBack) {
    pb.fillRect(cx - U - PX, tyBase - 17 * U + PX, 2 * U + 2 * PX, 2 * U + 2 * PX, ink);
    pb.fillRect(cx - U, tyBase - 16 * U, 2 * U, 2 * U, PALETTE.brass.topHi);
    pb.fillRect(cx - PX, tyBase - 16 * U + PX, 2 * PX, U, PALETTE.brass.outline);
  }

  // --- 3. SEAMLESS STEPPED ARMS, CONTRASTING CUFFS & CHUNKY PIXEL HANDS ---
  const sleeveCuffL = mixRgb(w.shirtBase, PALETTE.paperWhite, 0.28);
  const sleeveCuffR = mixRgb(w.shirtShade, PALETTE.paperWhite, 0.22);

  if (walking) {
    if (carryingPapers) {
      drawCarryingArmsAndPapers(pb, cx, tyBase, facing, sinW, w);
    } else {
      drawCrispWalkingArms(pb, cx, tyBase, facing, sinW, w);
    }
  } else if (idle) {
    const sip = Math.sin(timeSec * 1.4 + phase) > 0.3 ? -12 : 0;
    // Stepped left arm seamlessly joined at shoulder
    cell(cx, tyBase, -8, -28, 3, 2, ink);
    cell(cx, tyBase, -9, -27, 4, 10, ink);
    cell(cx, tyBase, -7, -28, 2, 1, shirtHi);
    cell(cx, tyBase, -8, -27, 2, 6, w.shirtBase);
    // Wide contrasting cuff + watch + outlined pixel hand
    pb.fillRect(cx - 9 * U - PX, tyBase - 21 * U, 3 * U + 2 * PX, U + 2 * PX, ink);
    pb.fillRect(cx - 9 * U, tyBase - 21 * U + PX, 3 * U, U, sleeveCuffL);
    if (w.hasWatch) {
      pb.fillRect(cx - 8 * U - PX, tyBase - 21 * U + PX, U + 2 * PX, U, PALETTE.brass.topHi);
    }
    cell(cx, tyBase, -9, -19, 3, 3, ink);
    cell(cx, tyBase, -8, -19, 2, 2, w.skinTop);

    // Right arm holding steaming ceramic mug
    const my = tyBase + sip;
    cell(cx, my, 5, -28, 3, 2, ink);
    cell(cx, my, 5, -27, 4, 9, ink);
    cell(cx, my, 6, -27, 2, 5, w.shirtShade);
    cell(cx, my, 6, -22, 2, 1, sleeveCuffR);
    cell(cx, my, 6, -21, 2, 2, w.skinTop);
    cell(cx, my, 8, -23, 3, 3, ink);
    cell(cx, my, 11, -22, 1, 2, ink);
    pb.fillRect(cx + 8 * U + PX, my - 23 * U + PX, 3 * U - 2 * PX, 3 * U - 2 * PX, w.mugColor);
    pb.fillRect(cx + 10 * U + PX, my - 22 * U, PX, U, w.mugColor);
    pb.fillRect(cx + 8 * U + PX, my - 23 * U + PX, 2 * U, PX, PALETTE.coffeeDark);
    const steamTick = Math.floor(timeSec * 3.5 + phase) % 4;
    pb.fillRect(cx + 9 * U + (steamTick & 1) * PX, my - 24 * U - steamTick * PX, PX, PX, PALETTE.coffeeSteam);
  } else {
    // Seated working / asleep: clean shoulder sleeves reaching onto the desk (NO duplicate hip hands!)
    const sr = isStretching ? -6 : 0;
    cell(cx, tyBase + sr, -8, -28, 3, 7, ink);
    cell(cx, tyBase + sr, -7, -28, 2, 1, shirtHi);
    cell(cx, tyBase + sr, -7, -27, 2, 5, w.shirtBase);

    cell(cx, tyBase + sr, 5, -28, 3, 7, ink);
    cell(cx, tyBase + sr, 5, -27, 2, 6, w.shirtShade);
  }

  // --- 4. IMAGE-2 CRISP SCULPTED HEAD, PROTRUDING EARS, WHITE-SCLERA EYES & FACIAL DETAIL ---
  const hyBase = footY + walkBounce + headBob;
  // Clean centered neck connecting chin to collar
  cell(cx, hyBase, -3, -32, 6, 3, ink);
  cell(cx, hyBase, -2, -32, 4, 2, w.skinShade);

  // Sculpted stepped head silhouette (matching Image 2's organic rounded pixel jawline & crown)
  cell(cx, hyBase, -6, -47, 12, 1, ink); // crown ink top
  cell(cx, hyBase, -7, -46, 14, 2, ink); // upper forehead ink
  cell(cx, hyBase, -8, -44, 16, 11, ink); // side head ink contour
  cell(cx, hyBase, -7, -33, 14, 1, ink); // jawline step ink
  cell(cx, hyBase, -6, -32, 12, 1, ink); // bottom chin ink

  if (isBack) {
    // Crisp peeking ears on back view
    cell(cx, hyBase, -10, -40, 2, 4, ink);
    cell(cx, hyBase, -9, -39, 1, 2, w.skinShade);
    cell(cx, hyBase, 8, -40, 2, 4, ink);
    cell(cx, hyBase, 8, -39, 1, 2, w.skinShade);
    drawBackHairStyle(pb, w, cx, hyBase, hairBounce);
  } else {
    const skinHi = mixRgb(w.skinTop, PALETTE.paperWhite, 0.22);
    const earInner = mixRgb(w.skinShade, MOUTH_TALK, 0.42);

    // Protruding Ears cleanly outlined on BOTH sides (Image 2 signature!)
    if (!w.hasHeadphones) {
      // Left ear (-10..-8)
      cell(cx, hyBase, -10, -40, 2, 5, ink);
      cell(cx, hyBase, -9, -39, 1, 3, w.skinTop);
      pb.fillRect(cx - 9 * U + PX, hyBase - 39 * U + PX, PX, U + PX, earInner);
      // Right ear (+8..+9)
      cell(cx, hyBase, 8, -40, 2, 5, ink);
      cell(cx, hyBase, 8, -39, 1, 3, w.skinShade);
      pb.fillRect(cx + 8 * U, hyBase - 39 * U + PX, PX, U + PX, earInner);
    }

    // Crisp face plane + cheek rim light + jawline contour shade
    cell(cx, hyBase, -7, -44, 14, 11, w.skinTop);
    cell(cx, hyBase, -6, -33, 12, 1, w.skinShade); // bottom chin shadow
    cell(cx, hyBase, 6, -43, 1, 10, w.skinShade); // right temple shadow
    cell(cx, hyBase, -7, -42, 1, 5, skinHi); // left cheek highlight

    const eyeShiftPx = faceSign * PX; // exact +/- 3px (1 world px!)
    const leftEyeX = cx - 5 * U - PX + eyeShiftPx;
    const rightEyeX = cx + 1 * U + eyeShiftPx;
    const eyeY = hyBase - 40 * U;
    const eyeW = 3 * U; // 18px (6 world px)
    const eyeH = 3 * U - PX; // 15px (5 world px)

    // Cheek blush or warm freckles
    if (w.hasFreckles) {
      pb.fillRect(leftEyeX, eyeY + 3 * U, PX, PX, w.skinShade);
      pb.fillRect(leftEyeX + U + PX, eyeY + 3 * U + PX, PX, PX, w.skinShade);
      pb.fillRect(rightEyeX + PX, eyeY + 3 * U + PX, PX, PX, w.skinShade);
      pb.fillRect(rightEyeX + 2 * U, eyeY + 3 * U, PX, PX, w.skinShade);
    } else {
      pb.fillRect(cx - 6 * U + eyeShiftPx, hyBase - 36 * U, U + PX, U, mixRgb(w.skinTop, PALETTE.cheekRosy, 0.36));
      pb.fillRect(cx + 3 * U + PX + eyeShiftPx, hyBase - 36 * U, U + PX, U, mixRgb(w.skinTop, PALETTE.cheekRosy, 0.3));
    }

    // IMAGE 2 WIDE CRISP PIXEL EYES: Pure White Sclera + Bold Iris (ZERO cross-eye!) + Eyebrows
    const blinking = asleep || isBlinking(timeSec, blinkOffset);
    const glance = !walking && Math.sin(timeSec * 0.9 + phase * 2.1) > 0.72;
    const browRaise =
      !asleep && (isStretching || (w.quirkAnim === 'wavePhone' && Math.sin(timeSec * 5) > 0.3)) ? -PX : 0;
    const browCol = mixRgb(w.hairDark, ink, 0.38);
    const irisCol = w.eyeColor ?? DEFAULT_EYE_IRIS;
    const irisDeep = mixRgb(irisCol, ink, 0.36);

    const lookRight = glance ? !facingRight : facingRight;

    for (let eyeIdx = 0; eyeIdx < 2; eyeIdx++) {
      const ex = eyeIdx === 0 ? leftEyeX : rightEyeX;
      // Sharp pixel eyebrow cleanly above each eye
      pb.fillRect(ex, eyeY - U - PX + browRaise, eyeW, U - 2, browCol);

      if (blinking) {
        pb.fillRect(ex, eyeY + U + PX, eyeW, PX, ink);
        pb.fillRect(ex + PX, eyeY + 2 * U, eyeW - 2 * PX, PX, w.skinShade);
      } else {
        // 18x15px (6x5 world px) pure WHITE sclera + 9x15px (3x5 world px) iris + 3px pupil + sparkle
        pb.fillRect(ex, eyeY, eyeW, eyeH, PALETTE.paperWhite);
        const ix = ex + (lookRight ? U : PX);
        const iw = U + PX; // 9px (3 world px)
        pb.fillRect(ix, eyeY, iw, eyeH, irisCol);
        pb.fillRect(ix, eyeY, iw, PX, irisDeep); // deep upper iris lid
        pb.fillRect(ix + PX, eyeY + PX, PX, 2 * PX, ink); // crisp centered pupil
        pb.fillRect(ex + (lookRight ? PX : eyeW - 2 * PX), eyeY + PX, PX, PX, PALETTE.paperWhite); // crisp eye sparkle
      }
    }

    // Crisp Image-2 L-shaped Pixel Nose cleanly centered between eyes
    const noseX = cx - PX + eyeShiftPx;
    const noseColor = mixRgb(w.skinShade, MOUTH_REST, 0.4);
    pb.fillRect(noseX, eyeY + U, PX, 2 * U - PX, noseColor);
    pb.fillRect(noseX + (facingRight ? PX : -PX), eyeY + 2 * U, 2 * PX, PX, noseColor);

    // Clear Warm Contrast Pixel Mouth (3 world px = 9px tall-safe aligned bar)
    const mouthX = cx - 2 * U + PX + eyeShiftPx;
    const mouthY = hyBase - 35 * U;
    const isTalking =
      !asleep &&
      ((working &&
        (w.quirkAnim === 'wavePhone' || w.quirkAnim === 'musicBob') &&
        Math.sin(timeSec * 6.2 + phase) > 0.35) ||
        (walking && Math.sin(timeSec * 3.5 + phase) > 0.4));

    if (asleep) {
      pb.fillRect(mouthX + U, mouthY, U, PX, MOUTH_SLEEP);
    } else if (isTalking) {
      pb.fillRect(mouthX, mouthY - PX, 3 * U, U + PX, MOUTH_TALK);
      pb.fillRect(mouthX + PX, mouthY, 2 * U, PX, PALETTE.paperWhite);
    } else if (idle || walking) {
      pb.fillRect(mouthX, mouthY, 3 * U, PX + 2, MOUTH_TALK);
      pb.fillRect(mouthX + (facingRight ? 2 * U + PX : -PX), mouthY - PX, PX, PX, MOUTH_TALK);
    } else {
      pb.fillRect(mouthX + PX, mouthY, 2 * U + PX, PX + 2, MOUTH_REST);
      pb.fillRect(mouthX + U, mouthY + PX + 2, U + PX, 2, w.skinShade);
    }

    // Crisp Pixel Beard & Mustache
    if (w.facialHair) {
      const fhDark = mixRgb(w.facialHair, ink, 0.25);
      cell(cx, hyBase, -5, -34, 10, 2, w.facialHair);
      cell(cx, hyBase, -6, -34, 1, 1, fhDark);
      cell(cx, hyBase, 5, -34, 1, 1, fhDark);
      pb.fillRect(mouthX - PX, mouthY - U + PX, 3 * U + 2 * PX, PX, w.facialHair);
    }

    // Slim 1-world-px (3px) Glasses Frames cleanly circling OUTSIDE the 18x15 eye boxes!
    if (w.hasGlasses) {
      const gc = PALETTE.charcoalMetal.outline;
      const glintSlide = Math.floor((timeSec + phase) % 4) === 0 ? PX : 0;
      for (const gx of [leftEyeX - PX, rightEyeX - PX]) {
        const fw = eyeW + 2 * PX;
        const fh = eyeH + 2 * PX;
        pb.fillRect(gx, eyeY - PX, fw, PX, gc);
        pb.fillRect(gx, eyeY + fh - PX, fw, PX, gc);
        pb.fillRect(gx, eyeY - PX, PX, fh, gc);
        pb.fillRect(gx + fw - PX, eyeY - PX, PX, fh, gc);
        pb.fillRect(gx + PX + glintSlide, eyeY, PX, PX, PALETTE.glassHighlight);
      }
      pb.fillRect(leftEyeX + eyeW + PX, eyeY + PX, rightEyeX - PX - (leftEyeX + eyeW + PX), PX, gc);
    }

    drawFrontHairStyle(pb, w, cx, hyBase, facingRight, hairBounce);
  }

  // Crisp 9x Studio Headphones with arched headband & coral/charcoal earcups
  if (w.hasHeadphones) {
    cell(cx, hyBase, -7, -48, 14, 2, PALETTE.charcoalMetal.outline);
    cell(cx, hyBase, -6, -48, 12, 1, PALETTE.charcoalMetal.topHi);
    cell(cx, hyBase, -9, -46, 2, 6, PALETTE.charcoalMetal.outline);
    cell(cx, hyBase, 7, -46, 2, 6, PALETTE.charcoalMetal.outline);
    cell(cx, hyBase, -10, -41, 3, 6, PALETTE.charcoalMetal.outline);
    cell(cx, hyBase, -9, -40, 1, 4, PALETTE.screenCoral);
    cell(cx, hyBase, 7, -41, 3, 6, PALETTE.charcoalMetal.outline);
    cell(cx, hyBase, 8, -40, 1, 4, PALETTE.screenCoral);
  }

  if (asleep) {
    drawFloatingSleepZ(pb, cx + 6 * U, hyBase - 47 * U, timeSec, phase);
  }

  return {
    headY: hyBase - 47 * U,
    minX: Math.max(0, cx - 12 * U),
    maxX: Math.min(CHAR_SPRITE_W, cx + 12 * U),
    minY: Math.max(0, hyBase - 51 * U),
    maxY: Math.min(CHAR_SPRITE_H, footY + 12),
  };
}

function drawCrispLeg(pb, ox, baseY, yLift, w, lit, lifted = false) {
  const ink = PALETTE.outline;
  const legBase = lit ? w.pantsBase : w.pantsShade;
  const legHi = mixRgb(legBase, PALETTE.paperWhite, 0.2);
  const legDark = mixRgb(legBase, ink, 0.25);
  const ly = baseY + yLift;
  const gxL = lit ? -5 : 0;

  // 5-cell leg block with clean 1-world-px (PX=3) inner divider so thighs NEVER merge
  pb.fillRect(ox + gxL * U, ly - 14 * U, 5 * U, 10 * U, ink);
  pb.fillRect(ox + (gxL + 1) * U - (lit ? 0 : PX), ly - 14 * U, 3 * U + PX, 9 * U, legBase);
  if (lit) {
    pb.fillRect(ox + (gxL + 1) * U, ly - 13 * U, PX, 7 * U, legHi);
  } else {
    pb.fillRect(ox + (gxL + 3) * U, ly - 13 * U, PX, 7 * U, legDark);
  }
  // Rolled trouser cuff
  pb.fillRect(
    ox + (gxL + 1) * U - (lit ? 0 : PX),
    ly - 5 * U,
    3 * U + PX,
    PX + 1,
    mixRgb(legBase, PALETTE.paperWhite, 0.24)
  );

  // Crisp Image-2-style Two-Tone Cuffed Boot / Sneaker
  const upper = lit ? w.shoeColor : mixRgb(w.shoeColor, ink, 0.22);
  const shoeHi = mixRgb(upper, PALETTE.paperWhite, 0.34);
  const shoeGx = lit ? -6 : 0;
  const shoeW = 6 * U;
  const toeLift = lifted ? -PX : 0;

  pb.fillRect(ox + shoeGx * U, ly - 4 * U, shoeW, 4 * U, ink);
  pb.fillRect(ox + (shoeGx + 1) * U, ly - 3 * U + toeLift, shoeW - 2 * U, 2 * U, upper);
  pb.fillRect(ox + (shoeGx + (lit ? 1 : 2)) * U, ly - 3 * U + toeLift, 2 * U + PX, U - 1, shoeHi);
  // Crisp outsole
  pb.fillRect(ox + (shoeGx + 1) * U, ly - U, shoeW - 2 * U, U - PX, PALETTE.paperShade);
}

function drawCrispWalkingArms(pb, cx, tyBase, facing, sinW, w) {
  const ink = PALETTE.outline;
  const shirtHi = mixRgb(w.shirtBase, PALETTE.paperWhite, 0.28);
  const swingA = snapWorld(-sinW * 2 * U);
  const swingB = snapWorld(sinW * 2 * U);

  const drawArm = (sideSign, swing, isLeft) => {
    const sleeve = isLeft ? w.shirtBase : w.shirtShade;
    const cuff = mixRgb(sleeve, PALETTE.paperWhite, 0.28);
    // Seamlessly anchored into stepped shoulder (-7..-5 / +5..+7) — zero floating gap!
    const shX = cx + sideSign * 7 * U;
    const armTopY = tyBase - 28 * U;
    const armY = armTopY + snapWorld(swing * 0.45);
    const handX = shX + snapWorld(swing * 0.35);

    // Shoulder bridge firmly overlapping chest outline
    pb.fillRect(cx + (isLeft ? -7 * U : 5 * U), tyBase - 28 * U, 3 * U, 3 * U, ink);
    pb.fillRect(cx + (isLeft ? -7 * U : 5 * U), tyBase - 28 * U, 2 * U, U, isLeft ? shirtHi : sleeve);

    // Sleek 3-cell wide upper & lower arm cleanly connected
    pb.fillRect(shX - 2 * U, tyBase - 27 * U, 4 * U, 5 * U, ink);
    pb.fillRect(shX - U, tyBase - 26 * U, 2 * U, 4 * U, sleeve);

    const fx = Math.round((shX + handX) * 0.5 / PX) * PX;
    const fy = armTopY + 4 * U + snapWorld(swing * 0.2);
    pb.fillRect(fx - 2 * U, fy, 4 * U, 4 * U, ink);
    pb.fillRect(fx - U, fy, 2 * U, 3 * U, sleeve);

    // Wide cuff + chunky outlined pixel hand
    const hy = armY + 7 * U;
    pb.fillRect(handX - 2 * U - PX, hy, 4 * U + 2 * PX, U + 2 * PX, ink);
    pb.fillRect(handX - U - PX, hy + PX, 2 * U + 2 * PX, U, cuff);
    if (isLeft && w.hasWatch) {
      pb.fillRect(handX - U, hy + PX, 2 * U, PX + 1, PALETTE.brass.topHi);
    }
    pb.fillRect(handX - 2 * U + PX, hy + U + PX, 3 * U, 3 * U, ink);
    pb.fillRect(handX - U, hy + U + 2 * PX, 2 * U, 2 * U, w.skinTop);
  };

  drawArm(-1, swingA, true);
  drawArm(1, swingB, false);
}

/**
 * Crisp carrying pose cradling a multi-layered stack of outlined documents & folder.
 */
function drawCarryingArmsAndPapers(pb, cx, tyBase, facing, sinW, w) {
  const ink = PALETTE.outline;
  const isBack = facing === 'backLeft' || facing === 'backRight';
  const facingRight = facing === 'frontRight' || facing === 'backRight';
  const dir = facingRight ? 1 : -1;
  const paperBob = snapWorld(Math.abs(sinW) * 6);

  if (isBack) {
    const px = cx + dir * 4 * U;
    const py = tyBase - 27 * U + paperBob;
    pb.fillRect(px - 2 * U, py, 5 * U, 6 * U, ink);
    pb.fillRect(px - 2 * U + PX, py + PX, 5 * U - 2 * PX, 5 * U, PALETTE.paperWhite);
    pb.fillRect(px - 2 * U + PX, py + 4 * U, 5 * U - 2 * PX, U, PALETTE.sofaMustard.top);
    pb.fillRect(cx - 8 * U, tyBase - 28 * U, 3 * U, 6 * U, ink);
    pb.fillRect(cx - 7 * U, tyBase - 27 * U, 2 * U, 4 * U, w.shirtBase);
    pb.fillRect(cx + 5 * U, tyBase - 28 * U, 3 * U, 6 * U, ink);
    pb.fillRect(cx + 5 * U, tyBase - 27 * U, 2 * U, 4 * U, w.shirtShade);
    return;
  }

  const stackX = cx - 4 * U + dir * U;
  const stackY = tyBase - 26 * U + paperBob;

  // Outlined folder & stacked campaign sheets
  pb.fillRect(stackX - PX, stackY - PX, 10 * U + PX, 7 * U + 2 * PX, ink);
  pb.fillRect(stackX, stackY + 4 * U + PX, 10 * U - PX, 2 * U, PALETTE.screenCoral);
  pb.fillRect(stackX + PX, stackY + 4 * U - PX, 9 * U, U, PALETTE.sofaMustard.top);
  pb.fillRect(stackX, stackY + 2 * U, 10 * U - PX, 2 * U + PX, PALETTE.paperShade);
  pb.fillRect(stackX, stackY, 10 * U - PX, 2 * U + PX, PALETTE.paperWhite);
  pb.fillRect(stackX + 4 * U, stackY - U, 2 * U, U, PALETTE.brass.topHi);
  pb.fillRect(stackX + U, stackY + PX, 4 * U, PX, PALETTE.charcoalMetal.left);
  pb.fillRect(stackX + U, stackY + 3 * PX, 3 * U, PX, PALETTE.charcoalMetal.left);
  pb.fillRect(stackX + 7 * U + PX, stackY + PX, 2 * U, U, PALETTE.stickyYellow);

  // Both arms seamlessly hugging document stack with crisp pixel hands
  pb.fillRect(cx - 8 * U, tyBase - 28 * U, 3 * U, 7 * U, ink);
  pb.fillRect(cx - 7 * U, tyBase - 27 * U, 2 * U, 5 * U, w.shirtBase);
  pb.fillRect(stackX - 2 * U, stackY + 2 * U, 2 * U + PX, 2 * U + PX, ink);
  pb.fillRect(stackX - 2 * U + PX, stackY + 2 * U + PX, 2 * U - PX, 2 * U - PX, w.skinTop);

  pb.fillRect(cx + 5 * U, tyBase - 28 * U, 3 * U, 7 * U, ink);
  pb.fillRect(cx + 5 * U, tyBase - 27 * U, 2 * U, 5 * U, w.shirtShade);
  pb.fillRect(stackX + 8 * U, stackY + 2 * U - PX, 2 * U + PX, 2 * U + PX, ink);
  pb.fillRect(stackX + 8 * U + PX, stackY + 2 * U, 2 * U - PX, 2 * U - PX, w.skinTop);
}

/**
 * Crisp U=6 front hair, hat, and beanie silhouettes aligned to exact 2x2 world-px blocks.
 */
function drawFrontHairStyle(pb, w, cx, hyBase, facingRight, hairBounce = 0) {
  const ink = PALETTE.outline;
  const hb = w.hairBase;
  const hd = w.hairDark;
  const hh = w.hairHighlight;
  const cell = (gx, gy, gw, gh, c) => pb.fillRect(cx + gx * U, hyBase + gy * U, gw * U, gh * U, c);

  if (w.hasBeanie) {
    // Crisp ribbed explorer beanie dome + folded cuff
    cell(-6, -50, 12, 1, ink);
    cell(-7, -49, 14, 2, ink);
    cell(-8, -47, 16, 4, ink);
    cell(-2, -51, 4, 2, ink);
    cell(-1, -50, 2, 1, PALETTE.cushionCoral.topHi);
    cell(-6, -49, 12, 3, PALETTE.cushionCoral.top);
    cell(-5, -48, 6, 1, PALETTE.cushionCoral.topHi);
    cell(-7, -46, 14, 3, PALETTE.cushionCoral.left);
    for (let x = -5; x <= 5; x += 2) {
      cell(x, -46, 1, 3, PALETTE.cushionCoral.right);
    }
    cell(-7, -43, 1, 3, hd);
    cell(6, -43, 1, 3, hd);
    return;
  }

  if (w.hasCap) {
    // Classic domed cap + warm gold hatband + projecting dark visor (Image 2 hero silhouette!)
    cell(-6, -50, 12, 1, ink);
    cell(-7, -49, 14, 5, ink);
    cell(-6, -49, 12, 3, PALETTE.sofaTeal.top);
    cell(-5, -48, 7, 1, PALETTE.sofaTeal.topHi);
    // Warm gold/amber hatband right above visor (just like Image 2)
    cell(-7, -46, 14, 1, PALETTE.sofaMustard.top);
    // Wide projecting visor brim extending slightly outside head contour
    const brimLeft = facingRight ? -8 : -10;
    cell(brimLeft, -45, 18, 2, ink);
    cell(brimLeft + 1, -45, 16, 1, PALETTE.sofaTeal.left);
    cell(-7, -43, 1, 3, hb);
    cell(6, -43, 1, 3, hd);
    return;
  }

  switch (w.hairStyle) {
    case 'curlyBun':
      cell(-6, -48, 12, 1, ink);
      cell(-7, -47, 14, 2, ink);
      cell(-8, -45, 16, 3, ink);
      cell(-6, -47, 12, 4, hb);
      cell(-5, -46, 6, 1, hh);
      cell(-7, -45, 1, 2, hb);
      cell(6, -45, 1, 2, hd);
      // Curly front bangs & temple curls
      cell(-6, -43, 3, 1, hb);
      cell(-1, -43, 3, 1, hb);
      cell(3, -43, 3, 1, hd);
      cell(-7, -43, 1, 3, hb);
      cell(6, -43, 1, 3, hd);
      // Top bun snugly connected to crown
      pb.fillRect(cx + 2 * U, hyBase - 50 * U + hairBounce, 4 * U, 4 * U, ink);
      pb.fillRect(cx + 2 * U + PX, hyBase - 50 * U + PX + hairBounce, 4 * U - 2 * PX, 3 * U, hb);
      pb.fillRect(cx + 3 * U, hyBase - 50 * U + PX + hairBounce, 2 * U, PX, hh);
      break;
    case 'ponytail':
      cell(-6, -48, 12, 1, ink);
      cell(-7, -47, 14, 2, ink);
      cell(-8, -45, 16, 3, ink);
      cell(-6, -47, 12, 4, hb);
      cell(-5, -46, 6, 1, hh);
      cell(-5, -43, 5, 1, hb);
      cell(-7, -43, 1, 3, hb);
      cell(6, -43, 1, 3, hd);
      {
        // High sweeping ponytail curving cleanly outside temple without swallowing ear
        const px = facingRight ? -11 : 8;
        pb.fillRect(cx + px * U, hyBase - 46 * U + hairBounce, 3 * U, 7 * U, ink);
        pb.fillRect(cx + px * U + PX, hyBase - 45 * U + hairBounce, 2 * U, 5 * U + PX, hb);
        pb.fillRect(cx + (facingRight ? -9 : 7) * U, hyBase - 45 * U + hairBounce, U, 2 * U, hb);
        pb.fillRect(cx + px * U + PX, hyBase - 44 * U + hairBounce, 2 * U, PX, PALETTE.screenCoral);
      }
      break;
    case 'wavy':
      cell(-6, -48, 12, 1, ink);
      cell(-7, -47, 14, 2, ink);
      cell(-8, -45, 16, 3, ink);
      cell(-6, -47, 12, 4, hb);
      cell(-5, -46, 6, 1, hh);
      cell(-5, -43, 3, 1, hb);
      cell(2, -43, 4, 1, hd);
      // Long wavy side drapes tucked cleanly at outer temple contour
      pb.fillRect(cx - 8 * U, hyBase - 43 * U, U + PX, 11 * U + hairBounce, ink);
      pb.fillRect(cx - 8 * U + PX, hyBase - 43 * U, U, 10 * U + hairBounce, hb);
      pb.fillRect(cx + 7 * U - PX, hyBase - 43 * U, U + PX, 11 * U + hairBounce, ink);
      pb.fillRect(cx + 7 * U - PX, hyBase - 43 * U, U, 10 * U + hairBounce, hd);
      break;
    case 'afro':
      cell(-7, -50, 14, 1, ink);
      cell(-8, -49, 16, 2, ink);
      cell(-9, -47, 18, 6, ink);
      cell(-8, -48, 16, 5, hb);
      cell(-6, -48, 7, 2, hh);
      cell(-7, -43, 14, 1, hb);
      break;
    case 'fade':
      cell(-6, -49, 12, 1, ink);
      cell(-7, -48, 14, 5, ink);
      cell(-6, -48, 12, 4, hb);
      cell(-5, -47, 6, 1, hh);
      cell(-7, -43, 1, 3, hd);
      cell(6, -43, 1, 3, hd);
      break;
    case 'messyPart':
      cell(-6, -48, 12, 1, ink);
      cell(-7, -47, 14, 2, ink);
      cell(-8, -45, 16, 3, ink);
      cell(-6, -47, 12, 4, hb);
      cell(-5, -46, 6, 1, hh);
      cell(-6, -43, 2, 1, hb);
      cell(-2, -43, 2, 1, hb);
      cell(3, -43, 3, 1, hd);
      cell(-7, -43, 1, 3, hb);
      cell(6, -43, 1, 3, hd);
      break;
    case 'undercut':
      cell(-6, -49, 12, 1, ink);
      cell(-7, -48, 14, 5, ink);
      cell(-6, -48, 12, 4, hb);
      cell(-5, -47, 6, 1, hh);
      cell(-5, -43, 4, 1, hb);
      cell(3, -44, 3, 2, hd);
      break;
    case 'bob':
    default:
      cell(-6, -48, 12, 1, ink);
      cell(-7, -47, 14, 2, ink);
      cell(-8, -45, 16, 3, ink);
      cell(-6, -47, 12, 4, hb);
      cell(-5, -46, 6, 1, hh);
      cell(-5, -43, 4, 1, hb);
      cell(2, -43, 4, 1, hd);
      cell(-8, -43, 1, 9, ink);
      cell(-7, -43, 1, 8, hb);
      cell(7, -43, 1, 9, ink);
      cell(6, -43, 1, 8, hd);
      break;
  }
}

function drawBackHairStyle(pb, w, cx, hyBase, hairBounce = 0) {
  const ink = PALETTE.outline;
  const hb = w.hairBase;
  const hd = w.hairDark;
  const hh = w.hairHighlight;
  const cell = (gx, gy, gw, gh, c) => pb.fillRect(cx + gx * U, hyBase + gy * U, gw * U, gh * U, c);

  if (w.hasBeanie) {
    cell(-6, -50, 12, 1, ink);
    cell(-7, -49, 14, 13, ink);
    cell(-6, -49, 12, 9, PALETTE.cushionCoral.left);
    cell(-5, -48, 6, 2, PALETTE.cushionCoral.top);
    cell(-2, -51, 4, 2, ink);
    cell(-1, -50, 2, 1, PALETTE.cushionCoral.topHi);
    cell(-6, -39, 12, 6, hd);
    return;
  }

  if (w.hasCap) {
    cell(-6, -50, 12, 1, ink);
    cell(-7, -49, 14, 11, ink);
    cell(-6, -49, 12, 8, PALETTE.sofaTeal.left);
    cell(-2, -42, 4, 2, PALETTE.paperShade);
    cell(-6, -39, 12, 6, hd);
    return;
  }

  const backH = w.hairStyle === 'wavy' || w.hairStyle === 'bob' ? 14 : 11;
  cell(-6, -48, 12, 1, ink);
  cell(-7, -47, 14, backH + 1, ink);
  cell(-6, -47, 8, backH - 1, hb);
  cell(2, -47, 4, backH - 1, hd);
  cell(-4, -46, 5, 1, hh);

  if (w.hairStyle === 'curlyBun') {
    pb.fillRect(cx - 2 * U, hyBase - 50 * U + hairBounce, 4 * U, 4 * U, ink);
    pb.fillRect(cx - 2 * U + PX, hyBase - 50 * U + PX + hairBounce, 4 * U - 2 * PX, 3 * U, hb);
  } else if (w.hairStyle === 'ponytail') {
    pb.fillRect(cx - 2 * U, hyBase - 42 * U + hairBounce, 4 * U, 9 * U, ink);
    pb.fillRect(cx - 2 * U + PX, hyBase - 41 * U + hairBounce, 4 * U - 2 * PX, 8 * U - PX, hb);
    pb.fillRect(cx - 2 * U + PX, hyBase - 42 * U + hairBounce, 4 * U - 2 * PX, PX, PALETTE.screenCoral);
  } else if (w.hairStyle === 'afro') {
    cell(-9, -49, 18, 12, ink);
    cell(-8, -48, 16, 10, hb);
    cell(-6, -47, 7, 2, hh);
  } else if (w.hairStyle === 'undercut' || w.hairStyle === 'fade') {
    cell(-5, -39, 10, 6, w.skinShade);
  }
}

function drawFloatingSleepZ(pb, x, y, timeSec, phase) {
  const zCycle = (timeSec * 0.5 + phase) % 1;
  if (zCycle < 0.85) {
    const zx = x + snapWorld(zCycle * 27);
    const zy = y - snapWorld(zCycle * 72);
    const alpha = Math.sin(zCycle * Math.PI);
    for (let dy = 0; dy < 3; dy++) {
      for (let dx = 0; dx < 12; dx++) pb.blendPixel(zx + dx, zy + dy, PALETTE.paperWhite, alpha);
      for (let dx = 0; dx < 12; dx++) pb.blendPixel(zx + dx, zy + 12 + dy, PALETTE.paperWhite, alpha);
    }
    for (let k = 0; k < 9; k++) {
      const px = zx + 9 - k;
      const py = zy + 3 + k;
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
