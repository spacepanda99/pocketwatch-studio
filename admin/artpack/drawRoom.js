import {
  BUFFER_HEIGHT,
  BUFFER_WIDTH,
  GRID_COLS,
  GRID_ROWS,
  HALF_W,
  ORIGIN_X,
  ORIGIN_Y,
  SCALE_REF,
  SLAB_HEIGHT,
  WALL_HEIGHT,
  WORLD_SCALE,
  gridToScreen,
} from './isoMath.js';
import { PALETTE, getWeatherColors, hexToRgb, mixRgb } from './palette.js';

const WALL_THICK = 0.26;

// Precomputed surface color variants (zero per-pixel allocations inside tight loops)
const OAK_HI_A = mixRgb(PALETTE.oakPlankA, PALETTE.oakHighlight, 0.28);
const OAK_HI_B = mixRgb(PALETTE.oakPlankB, PALETTE.oakHighlight, 0.28);
const OAK_HI_C = mixRgb(PALETTE.oakPlankC, PALETTE.oakHighlight, 0.26);
const OAK_HI_D = mixRgb(PALETTE.oakPlankD, PALETTE.oakHighlight, 0.28);
const OAK_GRAIN_A = mixRgb(PALETTE.oakPlankA, PALETTE.oakSeam, 0.16);
const OAK_GRAIN_B = mixRgb(PALETTE.oakPlankB, PALETTE.oakSeam, 0.16);
const OAK_GRAIN_C = mixRgb(PALETTE.oakPlankC, PALETTE.oakSeam, 0.16);
const OAK_GRAIN_D = mixRgb(PALETTE.oakPlankD, PALETTE.oakSeam, 0.16);

const REC_GRAIN_A = mixRgb(PALETTE.recordsWoodA, PALETTE.oakSeam, 0.22);
const REC_GRAIN_B = mixRgb(PALETTE.recordsWoodB, PALETTE.oakSeam, 0.22);
const CORR_INLAY_MIX = mixRgb(PALETTE.corridorB, PALETTE.lobbyInlay, 0.24);
const CORR_FLECK = mixRgb(PALETTE.corridorA, PALETTE.paperWhite, 0.22);
const CORR_SPECK = mixRgb(PALETTE.corridorB, PALETTE.corridorTrim, 0.22);
const MGMT_GRAIN_A = mixRgb(PALETTE.mgmtHerringA, PALETTE.deskWalnut.outline, 0.14);
const MGMT_GRAIN_B = mixRgb(PALETTE.mgmtHerringB, PALETTE.deskWalnut.outline, 0.14);
const ROTUNDA_GOLD_WEAVE = mixRgb(PALETTE.rugGold, PALETTE.rugCream, 0.35);
const WAINSCOT_INSET = mixRgb(PALETTE.wainscotRight, PALETTE.slab.right, 0.2);
const PLASTER_SHADOW_R = mixRgb(PALETTE.wallPlasterRight, PALETTE.slab.left, 0.16);
const PLASTER_SHADOW_L = mixRgb(PALETTE.wallPlasterLeft, PALETTE.slab.left, 0.16);
const PLASTER_BATTEN = mixRgb(PALETTE.wallPlasterRight, PALETTE.wallTrim.left, 0.22);
const PLASTER_NIGHT = mixRgb(PALETTE.wallPlasterRight, PALETTE.bgWarm, 0.18);
const PLASTER_NIGHT_BATTEN = mixRgb(PLASTER_NIGHT, PALETTE.wallTrim.left, 0.22);
const CORK_A = hexToRgb('#c98e5b');
const CORK_B = hexToRgb('#b67c4b');
const RUG_FIELD_DARK = hexToRgb('#17161d');
const RUG_FIELD_WEAVE = hexToRgb('#1e1d26');
const RUG_FIELD_TUFT = hexToRgb('#131218');
const RUG_LOGO_RED = hexToRgb('#ea2d25');
const RUG_LOGO_RED_DEEP = hexToRgb('#d4261f');
const RUG_LOGO_WHITE = hexToRgb('#f5f1ea');
const RUG_LOGO_WHITE_WARM = hexToRgb('#eae4da');
const GLASS_FROST = mixRgb(PALETTE.glassHighlight, PALETTE.paperWhite, 0.45);
const MARQUEE_DARK = hexToRgb('#151219');
const MARQUEE_GRID = hexToRgb('#1e1925');
const MARQUEE_DIVIDER = hexToRgb('#352d42');
const MARQUEE_SHEEN = hexToRgb('#282230');
const FOAM_A = hexToRgb('#2b333d');
const FOAM_B = hexToRgb('#394857');

const CLAUDE_BODY = hexToRgb('#e67c56');
const CLAUDE_HI = hexToRgb('#ffab8b');
const CLAUDE_SHADE = hexToRgb('#b84f2e');
const CLAUDE_EYE = hexToRgb('#141013');
const LOFT_WALL_A = hexToRgb('#252a38');
const LOFT_WALL_B = hexToRgb('#1d222e');
const LOFT_SLAT = hexToRgb('#343c4f');
const LOFT_SIDE_L = hexToRgb('#303647');
const LOFT_SIDE_R = hexToRgb('#3b4256');
const LOFT_FLOOR_A = hexToRgb('#73482b');
const LOFT_FLOOR_B = hexToRgb('#5c3720');

export const STUDIO_WINDOWS = [
  { j0: 1.8, j1: 6.0, z0: 28, z1: 78, seed: 0, isUpper: false },
  { j0: 7.8, j1: 11.8, z0: 28, z1: 78, seed: 1, isUpper: false },
  { j0: 17.6, j1: 21.8, z0: 28, z1: 78, seed: 2, isUpper: false },
  { j0: 23.6, j1: 27.8, z0: 28, z1: 78, seed: 3, isUpper: false },
  // 2nd-story wide horizontal steel-framed warehouse loft clerestory ribbon windows
  { j0: 1.8, j1: 11.8, z0: 114, z1: 146, seed: 4, isUpper: true, isClerestory: true },
  { j0: 17.4, j1: 27.8, z0: 114, z1: 146, seed: 5, isUpper: true, isClerestory: true },
];

const CLOCK_POSITIONS = [
  { i: 28.4, j: 0.14, z: 62 },
  { i: 36.2, j: 0.08, z: 128 },
];

const SCONCE_POSITIONS = [
  { i: 7.1, j: 0.1, z: 62 },
  { i: 23.8, j: 0.1, z: 62 },
  { i: 27.5, j: 0.1, z: 62 },
  { i: 38.9, j: 0.1, z: 62 },
  { i: 7.1, j: 0.1, z: 132 },
  { i: 38.9, j: 0.1, z: 132 },
];

/**
 * Renders the 3x UHD static 40x30 building shell into `pb` (3480x2280) for 1-time caching per weather:
 * - Warm vignette backdrop
 * - Fine-grained oak planks, inlaid travertine lobby, walnut herringbone, terrazzo rotunda, shipping dock markings & fringed rugs
 * - Smooth feathered architectural wall-to-floor AO & directional cast shadows
 * - Two-story 162u back walls with mezzanine structural beam, 2nd-floor panoramic executive office interior, brickwork & wall art
 * - Real translucent glass room dividers, brass sconces, and continuous sunbeams
 */
export function drawStaticBuildingShell(pb, weather) {
  const wc = getWeatherColors(weather);

  // 1. Rich warm backdrop
  pb.fillRectDithered(0, 0, BUFFER_WIDTH, BUFFER_HEIGHT, PALETTE.bgDeep, PALETTE.bgWarm);

  // 2. Floor & 6 department treatments + smooth architectural AO near walls & partitions
  drawBuildingFloorAndSlab(pb);

  // 3. Cozy rugs (Center Circular Pocket Watch Logo Rug, Lobby runner, Management rug, Writers rug, Studio mat, Break Room cat rug)
  drawCenterLogoRug(pb);
  drawLobbyRunnerRug(pb);
  drawManagementRug(pb);
  drawWritersRug(pb);
  drawStudioFloorMat(pb);
  drawBreakRoomCatRug(pb);

  // 4. Tall 2-story back-left & back-right walls with mezzanine girder, 2nd-story office interior & wall art
  drawBackLeftWallStatic(pb);
  drawBackRightWallStatic(pb, weather);
  drawWallCaps(pb);

  // 5. Low translucent glass-and-oak department partitions + heavy static fixtures
  drawDepartmentPartitions(pb);
  drawStaticDepartmentFixtures(pb);
  drawVoiceRecordingBoothStatic(pb, wc);

  // 6. Apply atmospheric grade BEFORE baking warm lights & sunbeams
  pb.applyAmbientGrade(wc.ambientTint, wc.ambientStrength);

  // 7. Smooth window light shafts with mullion shadow bars (Sunny & Golden Hour)
  if (wc.sunbeamAlpha > 0) {
    drawWindowLightShafts(pb, wc.sunGlow, wc.sunbeamAlpha);
  }

  // 8. Warm glowing brass wall sconces, static marquee housing/slate, & static window sky/skyline
  drawStaticWarmLighting(pb, wc);
  drawBackWallMarqueeStatic(pb, wc);
  for (const win of STUDIO_WINDOWS) {
    drawWindowStatic(pb, win, weather);
  }

  // 9. Cache ambient-graded unglassed 2nd-story interior strip & bake full panoramic glass overlay
  cacheLoftInteriorStrip(pb, weather);
  drawSecondStoryGlassOverlay(pb, LOFT_WIN_I0, LOFT_WIN_I1);
}

/**
 * Per-frame animated wall elements:
 * - Outdoor sky, drifting clouds, distant skyline lights, stars, and falling rain streaks
 * - Sweeping clock hands
 * - Claude from Anthropic pacing inside the 2nd-story executive office behind the panoramic glass
 */
export function drawAnimatedWallDetails(pb, timeSec, weather) {
  for (const win of STUDIO_WINDOWS) {
    drawAnimatedWindow(pb, win, timeSec, weather);
  }
  for (const clk of CLOCK_POSITIONS) {
    drawClockHands(pb, clk.i, clk.j, clk.z, timeSec);
  }
  drawSecondStoryExecutiveOfficeAnimated(pb, timeSec, weather);
}

function drawBuildingFloorAndSlab(pb) {
  pb.fillIsoParallelogram(0, 0, GRID_COLS, GRID_ROWS, 0, (px, py, u, v) => {
    const i = u * GRID_COLS;
    const j = v * GRID_ROWS;

    let base;
    const distHub = Math.hypot(i - 20.0, j - 14.6);
    const inCenterHub = distHub <= 6.5;
    const inSpine = j >= 13.0 && j <= 16.0;
    const inCrossLeft = i >= 13.0 && i <= 16.0;
    const inCrossRightBack = j < 13.0 && i >= 27.0 && i <= 30.0;
    const inCrossRightFront = j > 16.0 && i >= 29.5 && i <= 31.5;

    if (inCenterHub) {
      // Architectural circular atrium rotunda framing the Pocket Watch Studio rug
      const ang = Math.atan2(j - 14.6, i - 20.0);
      if (distHub > 6.45) {
        base = PALETTE.deskWalnut.outline;
      } else if (distHub > 6.3) {
        base = PALETTE.deskWalnut.left;
      } else if (distHub > 6.14) {
        base = Math.abs(Math.sin(ang * 12)) < 0.25 ? ROTUNDA_GOLD_WEAVE : PALETTE.rugGold;
      } else if (distHub > 5.96) {
        base = PALETTE.rugCream;
      } else if (Math.abs(Math.sin(ang * 4)) < 0.038 && distHub > 5.14) {
        base = PALETTE.rugGold;
      } else if (distHub > 5.06 && distHub <= 5.18) {
        base = PALETTE.lobbyInlay;
      } else {
        const ringSeg = Math.floor((ang + Math.PI) / (Math.PI / 4));
        const tileRing = Math.floor(distHub * 1.4);
        const radialCheck = (ringSeg + tileRing) & 1;
        const seam = Math.abs((distHub * 1.4) % 1) < 0.05;
        if (seam) {
          base = PALETTE.corridorTrim;
        } else {
          base = radialCheck === 0 ? PALETTE.corridorA : CORR_INLAY_MIX;
          const vein = Math.sin(i * 4.2 + Math.sin(j * 2.3) * 1.4);
          if (vein > 0.88) base = CORR_FLECK;
          else if (vein < -0.9) base = CORR_SPECK;
        }
      }
    } else if (inSpine || inCrossLeft || inCrossRightBack || inCrossRightFront) {
      const tileCheck = (Math.floor(i) + Math.floor(j)) & 1;
      const seam = i % 1 < 0.042 || j % 1 < 0.042;
      if (seam) {
        base = PALETTE.corridorTrim;
      } else if (inSpine && (Math.abs(j - 13.32) < 0.095 || Math.abs(j - 15.68) < 0.095)) {
        base = PALETTE.lobbyInlay;
      } else {
        base = tileCheck === 0 ? PALETTE.corridorA : PALETTE.corridorB;
        const vein = Math.sin((i + j * 0.45) * 4.8 + (Math.floor(i) + Math.floor(j)) * 1.7);
        if (vein > 0.9) base = CORR_FLECK;
        else if (vein < -0.91) base = CORR_SPECK;
      }
    } else if (i < 13.0 && j < 13.0) {
      // Dept 1: Intake & Lobby
      if (i < 5.7 && j >= 5.0) {
        const check = (Math.floor(i * 1.5) + Math.floor(j * 1.5)) & 1;
        if (i > 5.42 || j < 5.26) base = PALETTE.lobbyInlay;
        else if ((i * 1.5) % 1 < 0.04 || (j * 1.5) % 1 < 0.04) base = PALETTE.corridorTrim;
        else base = check === 0 ? PALETTE.lobbyStoneA : PALETTE.lobbyStoneB;
      } else {
        base = sampleOakPlanks(i, j, 0);
      }
    } else if (i >= 16.0 && i < 27.0 && j < 13.0) {
      // Dept 2: Records + Stock
      const plankIdx = Math.floor(j * 3.5);
      const fracJ = j * 3.5 - plankIdx;
      const endPos = i * 0.75 + (plankIdx % 3) * 0.4;
      if (fracJ < 0.07 || endPos % 1 < 0.03) {
        base = PALETTE.oakSeam;
      } else {
        base = ((plankIdx + Math.floor(endPos)) & 1) === 0 ? PALETTE.recordsWoodA : PALETTE.recordsWoodB;
        const grain = Math.sin(fracJ * 14 + Math.sin(i * 2.1 + plankIdx) * 1.8);
        if (grain > 0.8) base = ((plankIdx + Math.floor(endPos)) & 1) === 0 ? REC_GRAIN_A : REC_GRAIN_B;
      }
    } else if (i >= 30.0 && j < 13.0) {
      // Dept 3: Management herringbone parquet
      const hx = Math.floor(i * 2.2);
      const hy = Math.floor(j * 2.2);
      if ((i * 2.2) % 1 < 0.055 || (j * 2.2) % 1 < 0.055) base = PALETTE.slab.left;
      else {
        const even = ((hx + hy) & 1) === 0;
        base = even ? PALETTE.mgmtHerringA : PALETTE.mgmtHerringB;
        const fiber = ((even ? j : i) * 14) % 1;
        if (fiber < 0.16) base = even ? MGMT_GRAIN_A : MGMT_GRAIN_B;
      }
    } else if (i < 13.0 && j > 16.0) {
      // Dept 4: Writers Room
      base = sampleOakPlanks(i, j, 1);
    } else if (i >= 16.0 && i < 29.5 && j > 16.0) {
      // Dept 5: Studio + Shipping
      if (i >= 25.0) {
        if (i < 25.25) {
          base = (Math.floor(j * 2) & 1) === 0 ? PALETTE.shippingStripe : PALETTE.charcoalMetal.outline;
        } else if (i % 2 < 0.05 || j % 2 < 0.05) {
          base = PALETTE.charcoalMetal.left;
        } else {
          const aggregate = ((Math.floor(i * 4) * 7 + Math.floor(j * 4) * 11) & 15) === 0;
          base = aggregate ? PALETTE.shippingSlabB : PALETTE.shippingSlabA;
        }
      } else {
        base = sampleOakPlanks(i, j, 2);
      }
    } else {
      // Dept 6: Break Room cafe tiles
      const cx = Math.floor(i * 1.5);
      const cy = Math.floor(j * 1.5);
      if ((i * 1.5) % 1 < 0.05 || (j * 1.5) % 1 < 0.05) base = PALETTE.corridorTrim;
      else base = ((cx + cy) & 1) === 0 ? PALETTE.cafeTileA : PALETTE.cafeTileB;
    }

    return base;
  });

  // Smooth feathered architectural AO along back walls, partitions, and front cutaway edges
  pb.fillIsoParallelogram(0, 0, GRID_COLS, GRID_ROWS, 0, (px, py, u, v) => {
    const i = u * GRID_COLS;
    const j = v * GRID_ROWS;
    const wallDist = Math.min(i, j);
    let ao = 0;
    if (wallDist < 0.65) {
      ao = Math.max(ao, (1 - wallDist / 0.65) * 0.34);
    }

    const inCenterGap = i > 12.6 && i < 27.4;
    if (!inCenterGap && i > 5.4 && j >= 12.65 && j <= 13.18) {
      ao = Math.max(ao, (1 - Math.abs(j - 12.82) / 0.36) * 0.24);
    }
    if (!inCenterGap && j >= 16.2 && j <= 16.72) {
      ao = Math.max(ao, (1 - Math.abs(j - 16.42) / 0.3) * 0.24);
    }

    const edgeDist = Math.max(u - 0.89, v - 0.89);
    if (edgeDist > 0) {
      ao = Math.max(ao, Math.min(0.28, edgeDist * 2.2));
    }

    if (ao > 0.02) {
      pb.blendPixel(px, py, PALETTE.warmAo, ao);
    }
    return null;
  });

  // Cutaway floor slab with rich wood/concrete layers
  pb.fillIsoFrontLeftFace(0, GRID_ROWS, GRID_COLS, -SLAB_HEIGHT, SLAB_HEIGHT, (px, py, u, hr) => {
    if (hr > 0.9) return PALETTE.oakHighlight;
    if (hr > 0.78) return PALETTE.slab.top;
    if (hr > 0.54 && Math.abs(Math.sin(u * 90 + hr * 12)) > 0.85) return PALETTE.slab.top;
    if (hr < 0.2) return PALETTE.slab.right;
    if ((u * 10) % 1 < 0.025) return PALETTE.slab.outline;
    return PALETTE.slab.left;
  });

  pb.fillIsoFrontRightFace(GRID_COLS, 0, GRID_ROWS, -SLAB_HEIGHT, SLAB_HEIGHT, (px, py, v, hr) => {
    if (hr > 0.9) return PALETTE.slab.left;
    if ((v * 8) % 1 < 0.025) return PALETTE.slab.outline;
    if (hr < 0.22) return PALETTE.slab.outline;
    return PALETTE.slab.right;
  });

  const fLeft = gridToScreen(0, GRID_ROWS, 0);
  const fBot = gridToScreen(GRID_COLS, GRID_ROWS, 0);
  const fRight = gridToScreen(GRID_COLS, 0, 0);
  const bLeft = gridToScreen(0, GRID_ROWS, -SLAB_HEIGHT);
  const bBot = gridToScreen(GRID_COLS, GRID_ROWS, -SLAB_HEIGHT);
  const bRight = gridToScreen(GRID_COLS, 0, -SLAB_HEIGHT);

  pb.drawLine(fLeft.x, fLeft.y, bLeft.x, bLeft.y, PALETTE.slab.outline);
  pb.drawLine(fRight.x, fRight.y, bRight.x, bRight.y, PALETTE.slab.outline);
  pb.drawLine(bLeft.x, bLeft.y, bBot.x, bBot.y, PALETTE.slab.outline);
  pb.drawLine(bBot.x, bBot.y, bRight.x, bRight.y, PALETTE.slab.outline);
  pb.drawLine(fBot.x, fBot.y, bBot.x, bBot.y, PALETTE.slab.outline);
}

/**
 * Clean 2x HD longitudinal hardwood oak planks without checkerboard dithering.
 */
function sampleOakPlanks(i, j, seed) {
  const rowPos = j * 3.5;
  const plankIdx = Math.floor(rowPos);
  const plankFrac = rowPos - plankIdx;
  const jointShift = ((plankIdx * 7 + seed * 3) % 5) * 0.23;
  const lenPos = i * 0.65 + jointShift;
  const plankTile = Math.floor(lenPos);
  const endFrac = lenPos - plankTile;

  if (plankFrac < 0.075 || endFrac < 0.025) {
    return PALETTE.oakSeam;
  }

  const h = (plankIdx * 31 + plankTile * 17 + seed * 5) & 7;
  let base;
  let hi;
  let grainCol;
  if (h < 2) {
    base = PALETTE.oakPlankA;
    hi = OAK_HI_A;
    grainCol = OAK_GRAIN_A;
  } else if (h === 3 || h === 4) {
    base = PALETTE.oakPlankD;
    hi = OAK_HI_D;
    grainCol = OAK_GRAIN_D;
  } else if (h > 5) {
    base = PALETTE.oakPlankC;
    hi = OAK_HI_C;
    grainCol = OAK_GRAIN_C;
  } else {
    base = PALETTE.oakPlankB;
    hi = OAK_HI_B;
    grainCol = OAK_GRAIN_B;
  }

  // Twin brass/iron nail dots near board ends
  if (endFrac > 0.045 && endFrac < 0.075 && (Math.abs(plankFrac - 0.3) < 0.07 || Math.abs(plankFrac - 0.72) < 0.07)) {
    return PALETTE.oakSeam;
  }

  // Crisp upper board bevel & organic longitudinal wood fibers
  if (plankFrac < 0.16) return hi;
  const grainWave = Math.sin(plankFrac * 15.0 + Math.sin(lenPos * 3.2 + plankIdx) * 1.9);
  if (grainWave > 0.82) return grainCol;
  if (grainWave < -0.9) return hi;
  return base;
}

const LOGO_CONDENSED_GLYPHS = {
  P: { w: 5, rows: [0b11110, 0b10001, 0b10001, 0b11110, 0b10000, 0b10000, 0b10000] },
  O: { w: 5, rows: [0b01110, 0b10001, 0b10001, 0b10001, 0b10001, 0b10001, 0b01110] },
  C: { w: 5, rows: [0b01110, 0b10001, 0b10000, 0b10000, 0b10000, 0b10001, 0b01110] },
  K: { w: 5, rows: [0b10001, 0b10010, 0b10100, 0b11000, 0b10100, 0b10010, 0b10001] },
  E: { w: 5, rows: [0b11111, 0b10000, 0b10000, 0b11110, 0b10000, 0b10000, 0b11111] },
  T: { w: 5, rows: [0b11111, 0b00100, 0b00100, 0b00100, 0b00100, 0b00100, 0b00100] },
  W: { w: 7, rows: [0b1000001, 0b1000001, 0b1001001, 0b1001001, 0b1010101, 0b0110110, 0b0100010] },
  A: { w: 5, rows: [0b01110, 0b10001, 0b10001, 0b11111, 0b10001, 0b10001, 0b10001] },
  H: { w: 5, rows: [0b10001, 0b10001, 0b10001, 0b11111, 0b10001, 0b10001, 0b10001] },
};

const STUDIO_SUB_GLYPHS = {
  S: [0b0111110, 0b1100011, 0b1100000, 0b0111100, 0b0000110, 0b0000011, 0b1100011, 0b0111110],
  T: [0b1111111, 0b1111111, 0b0011100, 0b0011100, 0b0011100, 0b0011100, 0b0011100, 0b0011100],
  U: [0b1100011, 0b1100011, 0b1100011, 0b1100011, 0b1100011, 0b1100011, 0b1100011, 0b0111110],
  D: [0b1111100, 0b1100110, 0b1100011, 0b1100011, 0b1100011, 0b1100011, 0b1100110, 0b1111100],
  I: [0b0111110, 0b0011100, 0b0011100, 0b0011100, 0b0011100, 0b0011100, 0b0011100, 0b0111110],
  O: [0b0111110, 0b1100011, 0b1100011, 0b1100011, 0b1100011, 0b1100011, 0b1100011, 0b0111110],
};

function sampleBoldWordMask(word, lx, ly, startX, startY, gap, stepX = 4, stepY = 4) {
  if (ly < startY || ly >= startY + 7 * stepY) return false;
  const row = Math.floor((ly - startY) / stepY);
  let cx = startX;
  for (let k = 0; k < word.length; k++) {
    const g = LOGO_CONDENSED_GLYPHS[word[k]];
    if (g) {
      const gx = Math.floor((lx - cx) / stepX);
      if (gx >= 0 && gx < g.w) {
        return Boolean((g.rows[row] >> (g.w - 1 - gx)) & 1);
      }
      cx += g.w * stepX + gap;
    }
  }
  return false;
}

function sampleMiniStudioMask(lx, ly, startX, startY, advance = 20, scale = 2) {
  if (ly < startY || ly >= startY + 8 * scale) return false;
  const row = Math.floor((ly - startY) / scale);
  const word = 'STUDIO';
  for (let k = 0; k < word.length; k++) {
    const ch = word[k];
    const gx = Math.floor((lx - (startX + k * advance)) / scale);
    if (gx >= 0 && gx < 7) {
      const glyph = STUDIO_SUB_GLYPHS[ch];
      if (glyph && ((glyph[row] >> (6 - gx)) & 1)) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Tailored circular Pocket Watch Studio medallion rug centered in the custom atrium rotunda
 * (ci=20.0, cj=14.6, R=5.0) rendered at full 3x UHD rug pixel resolution (444x162).
 */
function drawCenterLogoRug(pb) {
  const ci = 20.0;
  const cj = 14.6;
  const R = 5.0;
  const pad = 0.14;

  pb.fillIsoParallelogram(ci - R - pad, cj - R - pad, R * 2 + pad * 2, R * 2 + pad * 2, 0, (px, py, u, v) => {
    const i = ci - R - pad + u * (R * 2 + pad * 2);
    const j = cj - R - pad + v * (R * 2 + pad * 2);
    const di = i - ci;
    const dj = j - cj;
    const dist = Math.hypot(di, dj);

    if (dist > R) return null;
    if (dist > R - 0.1) return PALETTE.outlineSoft;
    if (dist > R - 0.35) return (py % 3 === 0) ? ROTUNDA_GOLD_WEAVE : PALETTE.rugGold;
    if (dist > R - 0.47) return PALETTE.rugCream;
    if (dist > R - 0.64) return (py % 3 === 0) ? PALETTE.rugTerraDark : PALETTE.rugTerra;
    if (dist > R - 0.72) return PALETTE.outlineSoft;

    // Viewer-aligned isometric plane coords (left->right, top->bottom on rug surface)
    const rx = (di - dj) * 0.7071;
    const ry = (di + dj) * 0.7071;

    // Map to 3x UHD space (444x162) for razor-sharp close-up readability
    const lx = (rx + 3.55) * (444 / 7.1);
    const ly = (ry + 2.45) * (162 / 4.9);

    let hitRed = false;
    let hitWhite = false;

    if (lx >= 0 && lx <= 444 && ly >= 0 && ly <= 162) {
      if (lx <= 174) {
        const scx = 90.0;
        const scy = 91.5;

        // Top stem + T-crown button
        if (Math.abs(lx - scx) <= 6.9 && ly >= 19.5 && ly <= 42.6) hitRed = true;
        if (Math.abs(lx - scx) <= 18.6 && ly >= 11.4 && ly <= 21.6) hitRed = true;

        // Upper-right angled side pusher centered cleanly in upper-right dial gap (-45 deg)
        const pr = (lx - scx) * 0.7071 - (ly - scy) * 0.7071;
        const pt = (lx - scx) * 0.7071 + (ly - scy) * 0.7071;
        if (pr >= 56.4 && pr <= 68.4 && Math.abs(pt) <= 5.4) hitRed = true;
        if (pr >= 64.2 && pr <= 73.2 && Math.abs(pt) <= 10.8) hitRed = true;

        // Split red / white circular stopwatch ring with crisp negative-space gaps
        const sd = Math.hypot(lx - scx, ly - scy);
        if (sd >= 34.2 && sd <= 52.2) {
          const deg = Math.atan2(ly - scy, lx - scx) * (180 / Math.PI);
          if (deg >= -24 && deg <= 115) {
            hitWhite = true;
          } else if (deg >= 135 || deg <= -64) {
            hitRed = true;
          }
        }

        // Solid red right-pointing play triangle inside dial
        if (lx >= 73.5 && lx <= 118.5) {
          const frac = (lx - 73.5) / 45.0;
          const halfH = 25.2 * (1 - frac);
          if (Math.abs(ly - scy) <= halfH) {
            hitRed = true;
          }
        }
      } else {
        if (sampleBoldWordMask('POCKET', lx, ly, 186.0, 15.0, 9.0, 6, 6)) {
          hitWhite = true;
        } else if (sampleBoldWordMask('WATCH', lx, ly, 199.5, 66.0, 9.0, 6, 6)) {
          hitWhite = true;
        } else if (sampleMiniStudioMask(lx, ly, 213.0, 117.0, 30.0, 3)) {
          hitWhite = true;
        }
      }
    }

    if (hitRed) return (py % 3 === 0) ? RUG_LOGO_RED_DEEP : RUG_LOGO_RED;
    if (hitWhite) return (py % 3 === 0) ? RUG_LOGO_WHITE_WARM : RUG_LOGO_WHITE;

    return (py % 3 === 0) ? RUG_FIELD_TUFT : (py % 3 === 1) ? RUG_FIELD_DARK : RUG_FIELD_WEAVE;
  });
}

function drawLobbyRunnerRug(pb) {
  pb.fillIsoParallelogram(1.9, 8.2, 3.0, 4.0, 0, (_px, py, u, v) => {
    const edge = Math.min(u, 1 - u, v, 1 - v);
    if (edge < 0.028) return PALETTE.outlineSoft;
    if (edge < 0.095) return PALETTE.rugGold;
    if (edge < 0.135) return PALETTE.rugCream;
    return (py % 3 === 0) ? PALETTE.rugTerraDark : PALETTE.rugTerra;
  });
}

function drawManagementRug(pb) {
  pb.fillIsoParallelogram(31.1, 5.6, 7.8, 6.2, 0, (_px, py, u, v) => {
    const edge = Math.min(u, 1 - u, v, 1 - v);
    if (edge < 0.02) return PALETTE.outlineSoft;
    if (edge < 0.068) return PALETTE.rugGold;
    if (edge < 0.105) return PALETTE.rugCream;
    const diamond = Math.abs(u - 0.5) + Math.abs(v - 0.5);
    if (diamond > 0.28 && diamond < 0.315) return PALETTE.rugGold;
    return (py % 3 === 0) ? PALETTE.slab.left : PALETTE.rugNavy;
  });
}

function drawWritersRug(pb) {
  pb.fillIsoParallelogram(2.8, 21.6, 8.2, 2.5, 0, (_px, py, u, v) => {
    const edge = Math.min(u, 1 - u, v, 1 - v);
    if (edge < 0.028) return PALETTE.outlineSoft;
    if (edge < 0.088) return PALETTE.rugCream;
    if (Math.abs(v - 0.5) < 0.07) return PALETTE.rugGold;
    return (py % 3 === 0) ? PALETTE.rugTeal : PALETTE.rugSage;
  });
}

function drawStudioFloorMat(pb) {
  pb.fillIsoParallelogram(17.5, 23.2, 1.5, 1.4, 0, (_px, py, u, v) => {
    const edge = Math.min(u, 1 - u, v, 1 - v);
    if (edge < 0.04) return PALETTE.outlineSoft;
    if (edge < 0.1) return PALETTE.rugGold;
    return (py % 3 === 0) ? PALETTE.charcoalMetal.left : PALETTE.rugNavy;
  });
}

function drawBreakRoomCatRug(pb) {
  const rI = 33.0;
  const rJ = 23.4;
  const rW = 5.4;
  const rD = 4.9;
  pb.fillIsoParallelogram(rI, rJ, rW, rD, 0, (_px, py, u, v) => {
    const edge = Math.min(u, 1 - u, v, 1 - v);
    if (edge < 0.025) return PALETTE.outlineSoft;
    if (edge < 0.082) return (py % 3 === 0) ? PALETTE.rugGold : PALETTE.rugCream;
    if (edge < 0.125) return PALETTE.rugTerraDark;
    const diamond = Math.abs(u - 0.5) + Math.abs(v - 0.5);
    if (diamond < 0.165) return (py % 3 === 0) ? PALETTE.rugGold : PALETTE.rugTeal;
    if (diamond < 0.225) return PALETTE.rugCream;
    if (diamond > 0.36 && diamond < 0.395) return PALETTE.rugGold;
    return (py % 3 === 0) ? PALETTE.rugTerraDark : PALETTE.rugTerra;
  });

  // Crisp woven tassels at 3x resolution
  const s = SCALE_REF;
  for (let k = 0; k <= 28; k++) {
    const p1 = gridToScreen(rI + (k / 28) * rW, rJ + rD + 0.06, 0);
    pb.drawLine(p1.x, p1.y, p1.x - Math.round(2 * s), p1.y + Math.round(2 * s), PALETTE.rugCream);
    pb.setPixel(p1.x - Math.round(2 * s), p1.y + Math.round(3 * s), PALETTE.paperShade);
    const p2 = gridToScreen(rI + rW + 0.06, rJ + (k / 28) * rD, 0);
    pb.drawLine(p2.x, p2.y, p2.x + Math.round(2 * s), p2.y + Math.round(2 * s), PALETTE.rugCream);
    pb.setPixel(p2.x + Math.round(2 * s), p2.y + Math.round(3 * s), PALETTE.paperShade);
  }
}

/**
 * Smooth diagonal sunlight shafts from the 4 tall windows with crisp mullion shadow bars.
 */
function drawWindowLightShafts(pb, glowColor, alpha) {
  const shafts = [
    { i0: 0.2, i1: 9.2, j0: 1.9, j1: 6.0 },
    { i0: 0.2, i1: 11.0, j0: 7.9, j1: 11.8 },
    { i0: 0.2, i1: 12.2, j0: 17.7, j1: 21.8 },
    { i0: 0.2, i1: 12.5, j0: 23.7, j1: 27.8 },
  ];
  for (const s of shafts) {
    pb.fillIsoParallelogram(s.i0, s.j0, s.i1 - s.i0, s.j1 - s.j0, 0, (px, py, u, v) => {
      if (Math.abs(v - 0.5) < 0.042) return null;
      const fadeU = Math.max(0, 1 - u * 0.88);
      const edgeV = Math.min(1, Math.min(v, 1 - v) * 4.2);
      const mask = fadeU * edgeV;
      if (mask > 0.05) {
        pb.blendPixel(px, py, glowColor, alpha * mask);
      }
      return null;
    });
  }
}

/**
 * Warm brass wall sconces + smooth overhead pendant pools across all 6 departments.
 */
function drawStaticWarmLighting(pb, wc) {
  const boost = wc.lampBoost;

  // 1. Brass wall sconces on back-right wall (j = 0)
  for (const sc of SCONCE_POSITIONS) {
    const p = gridToScreen(sc.i, sc.j, sc.z);
    const rx = 16 * WORLD_SCALE;
    const ry = 18 * WORLD_SCALE;
    for (let dy = -ry + 4; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d < 1) {
          const falloff = (1 - d) * (1 - d);
          pb.addGlowPixel(p.x + dx, p.y + dy, PALETTE.sconceGlow, 0.14 * boost * falloff);
        }
      }
    }
    // High-detail 3x brass sconce fixture with glass globe
    const s = SCALE_REF;
    pb.fillRoundedRect(p.x - 4 * s, p.y - 7 * s, 9 * s, 13 * s, 2 * s, PALETTE.brass.outline);
    pb.fillRect(p.x - 3 * s, p.y - 6 * s, 7 * s, 11 * s, PALETTE.brass.left);
    pb.fillRect(p.x - 2 * s, p.y - 6 * s, 5 * s, 5 * s, PALETTE.brass.topHi);
    pb.fillRoundedRect(p.x - 2 * s, p.y - 5 * s, 5 * s, 4 * s, s, PALETTE.lampCore);
    pb.fillRect(p.x - 1 * s, p.y + 1 * s, 3 * s, 3 * s, PALETTE.brass.top);
  }

  // 2. Smooth cozy department floor light pools
  const pools = [
    { i: 3.5, j: 9.2, rx: 38 * WORLD_SCALE, ry: 20 * WORLD_SCALE, str: 0.11 },
    { i: 20.0, j: 14.6, rx: 98 * WORLD_SCALE, ry: 52 * WORLD_SCALE, str: 0.14 },
    { i: 34.0, j: 8.6, rx: 46 * WORLD_SCALE, ry: 24 * WORLD_SCALE, str: 0.12 },
    { i: 7.0, j: 22.8, rx: 48 * WORLD_SCALE, ry: 25 * WORLD_SCALE, str: 0.11 },
    { i: 21.5, j: 24.4, rx: 44 * WORLD_SCALE, ry: 23 * WORLD_SCALE, str: 0.1 },
    { i: 35.8, j: 25.8, rx: 50 * WORLD_SCALE, ry: 26 * WORLD_SCALE, str: 0.15 },
  ];

  for (const pl of pools) {
    const c = gridToScreen(pl.i, pl.j, 0);
    for (let dy = -pl.ry; dy <= pl.ry; dy++) {
      for (let dx = -pl.rx; dx <= pl.rx; dx++) {
        const d = Math.hypot(dx / pl.rx, dy / pl.ry);
        if (d < 1) {
          pb.addGlowPixel(c.x + dx, c.y + dy, PALETTE.lampGlow, pl.str * boost * (1 - d));
        }
      }
    }
  }
}

function drawBackLeftWallStatic(pb) {
  const inWin = (j, z) =>
    STUDIO_WINDOWS.some((w) => j >= w.j0 && j <= w.j1 && z >= w.z0 && z <= w.z1);

  pb.fillIsoFrontRightFace(0, 0, GRID_ROWS, 0, WALL_HEIGHT, (px, py, v, hr) => {
    const j = v * GRID_ROWS;
    const z = hr * WALL_HEIGHT;

    if (inWin(j, z)) return null;

    if (z > WALL_HEIGHT - 5) return PALETTE.wallTrim.left;
    if (z > WALL_HEIGHT - 8) return PALETTE.deskWalnut.left;
    if (z > WALL_HEIGHT - 14) return PLASTER_SHADOW_L;

    // Architectural 2nd-story mezzanine girder belt (z = 83..92)
    if (z >= 83 && z <= 92) {
      if (z >= 90) return PALETTE.deskOak.topHi;
      if (z < 85) return PALETTE.deskWalnut.outline;
      if (Math.abs(z - 87) < 0.8 && (j * 2) % 1 < 0.14) return PALETTE.brass.left;
      return PALETTE.deskWalnut.left;
    }

    // Ground-floor transfer pilasters stop cleanly under the mezzanine girder;
    // central chimney breast & outer loft corner piers continue to cornice
    const inBrickGround =
      z >= 22 &&
      z < 83 &&
      ((j >= 6.4 && j <= 7.4) || (j >= 12.6 && j <= 16.4) || (j >= 22.2 && j <= 23.2));
    const inBrickUpper =
      z >= 92 &&
      (j < 1.35 || (j >= 12.6 && j <= 16.4) || j > 28.25);

    if (inBrickGround || inBrickUpper) {
      const br = Math.floor(z / 4.5);
      const shift = (br & 1) * 0.25;
      const bc = Math.floor((j * 2.4 + shift) * 2);
      if (z % 4.5 < 0.7 || ((j * 4.8 + shift * 2) % 1) < 0.1) return PALETTE.brickMortar;
      const mod = (br * 5 + bc * 3) % 5;
      return mod === 0 ? PALETTE.brickC : mod < 3 ? PALETTE.brickA : PALETTE.brickB;
    }

    // Custom 2nd-story loft gallery apron beneath clerestory sills (z = 92..114)
    if (z >= 92 && z < 114) {
      if (z > 111.2) return PALETTE.charcoalMetal.left;
      const batten = (j * 1.4) % 1;
      if (batten < 0.1 || batten > 0.9) return PALETTE.deskWalnut.outline;
      if (z > 95 && z < 109 && batten > 0.22 && batten < 0.78) return LOFT_SIDE_L;
      return LOFT_WALL_A;
    }

    // Ground-floor wainscoting with top highlight & shadow groove
    if (z < 4) return PALETTE.slab.left;
    if (z < 22) {
      const mod = (j * 1.8) % 1;
      if (z > 19.5) return PALETTE.wainscotBeadLeft;
      if (z < 7) return PALETTE.slab.left;
      if (mod < 0.1 || mod > 0.9) return PALETTE.wainscotBeadLeft;
      return PALETTE.wainscotLeft;
    }
    if (z < 25) return PALETTE.wallTrim.topHi;

    if (j < 0.26 || z < 28 || (z >= 146 && z < 149)) return PLASTER_SHADOW_L;
    return PALETTE.wallPlasterLeft;
  });

  // Heavy angled walnut timber knee-braces supporting the 2nd-story roof cornice along brick piers
  const s = SCALE_REF;
  for (const bj of [1.45, 12.45, 16.55, 28.15]) {
    const dir = bj === 1.45 || bj === 16.55 ? 1 : -1;
    const pBot = gridToScreen(0.06, bj, 134);
    const pTop = gridToScreen(0.06, bj + dir * 1.2, 150);
    pb.drawCapsuleLine(pBot.x, pBot.y + 1.5, pTop.x, pTop.y + 1.5, 1.5 * s, PALETTE.deskWalnut.outline);
    pb.drawCapsuleLine(pBot.x, pBot.y + 2, pTop.x, pTop.y + 2, s, PALETTE.deskWalnut.left);
    pb.drawLine(pBot.x, pBot.y + 2, pTop.x, pTop.y + 2, PALETTE.deskWalnut.top);
    pb.fillRoundedRect(pBot.x - 2 * s, pBot.y - 2 * s, 4 * s, 4 * s, s, PALETTE.brass.left);
  }

  // Circular Brass Loft Louver / Rose Vent mounted on the central 2nd-story brick chimney breast (j = 14.5, z = 130)
  const ventC = gridToScreen(0.06, 14.5, 130);
  pb.fillEllipse(ventC.x, ventC.y, 16 * s, 18 * s, PALETTE.charcoalMetal.outline);
  pb.fillEllipse(ventC.x, ventC.y, 14 * s, 16 * s, PALETTE.brass.left);
  pb.fillEllipse(ventC.x, ventC.y, 11 * s, 13 * s, PALETTE.charcoalMetal.outline);
  for (let row = -8 * s; row <= 8 * s; row += 4 * s) {
    pb.drawLine(ventC.x - 8 * s, ventC.y + row - 2 * s, ventC.x + 8 * s, ventC.y + row + 2 * s, PALETTE.brass.top);
    pb.drawLine(ventC.x - 8 * s, ventC.y + row - 2 * s + 1, ventC.x + 8 * s, ventC.y + row + 2 * s + 1, PALETTE.brass.topHi);
  }

  // Small framed loft gallery print beneath the central brick vent (j = 13.4..15.6, z = 95..111)
  pb.fillIsoFrontRightFace(0.05, 13.4, 2.2, 95, 16, (_px, _py, v, hr) => {
    if (v < 0.08 || v > 0.92 || hr < 0.09 || hr > 0.91) return PALETTE.brass.outline;
    if (v < 0.16 || v > 0.84 || hr < 0.17 || hr > 0.83) return PALETTE.paperWhite;
    if (Math.hypot(v - 0.5, hr - 0.55) < 0.18) return CLAUDE_BODY;
    return PALETTE.screenDark;
  });

  // Trailing loft ivy planter boxes mounted beneath the 2nd-story clerestory windows
  for (const lj of [4.2, 9.6, 20.0, 25.4]) {
    const sp = gridToScreen(0.14, lj, 113);
    pb.fillRoundedRect(sp.x - 5 * s, sp.y - 4 * s, 10 * s, 5 * s, s, PALETTE.charcoalMetal.outline);
    pb.fillRect(sp.x - 4 * s, sp.y - 3 * s, 8 * s, 3 * s, PALETTE.potTerra.left);
    pb.fillEllipse(sp.x - 2 * s, sp.y - 6 * s, 3 * s, 2 * s, PALETTE.leafDark);
    pb.fillEllipse(sp.x + 1 * s, sp.y - 7 * s, 3 * s, 2 * s, PALETTE.leafLight);
    pb.fillEllipse(sp.x + 3 * s, sp.y - 4 * s, 2 * s, 2 * s, PALETTE.leafMid);
    pb.fillRect(sp.x + 2 * s, sp.y + 1 * s, 2 * s, 4 * s, PALETTE.leafMid);
    pb.fillRect(sp.x + 3 * s, sp.y + 4 * s, 2 * s, 4 * s, PALETTE.leafDark);
  }

  // Window sills + potted herbs on ground-floor window sills; industrial steel sills under upper clerestories
  for (const w of STUDIO_WINDOWS) {
    const sA = gridToScreen(0, w.j0 - 0.08, w.z0);
    const sB = gridToScreen(0, w.j1 + 0.08, w.z0);
    if (w.isClerestory) {
      pb.drawCapsuleLine(sA.x, sA.y, sB.x, sB.y, 1.5, PALETTE.charcoalMetal.left);
      pb.drawLine(sA.x, sA.y - 2, sB.x, sB.y - 2, PALETTE.charcoalMetal.top);
      pb.drawLine(sA.x, sA.y + 2, sB.x, sB.y + 2, PALETTE.deskWalnut.outline);
    } else {
      pb.drawCapsuleLine(sA.x, sA.y + 1, sB.x, sB.y + 1, 2, PALETTE.deskOak.left);
      pb.drawLine(sA.x, sA.y - 2, sB.x, sB.y - 2, PALETTE.deskOak.topHi);
      pb.drawLine(sA.x, sA.y + 4, sB.x, sB.y + 4, PALETTE.deskOak.outline);

      for (const frac of [0.28, 0.74]) {
        const sp = gridToScreen(0.14, w.j0 + (w.j1 - w.j0) * frac, w.z0 + 1);
        pb.fillRoundedRect(sp.x - 4 * s, sp.y - 6 * s, 9 * s, 7 * s, s, PALETTE.outline);
        pb.fillRect(sp.x - 3 * s, sp.y - 5 * s, 7 * s, 5 * s, frac < 0.5 ? PALETTE.potTerra.left : PALETTE.potCream.left);
        pb.fillRect(sp.x - 3 * s, sp.y - 5 * s, 7 * s, s, frac < 0.5 ? PALETTE.potTerra.topHi : PALETTE.potCream.topHi);
        pb.fillEllipse(sp.x - 2 * s, sp.y - 8 * s, 2.2 * s, 2.2 * s, PALETTE.leafDark);
        pb.fillEllipse(sp.x, sp.y - 10 * s, 3 * s, 2.2 * s, PALETTE.leafLight);
        pb.fillEllipse(sp.x + 2 * s, sp.y - 8 * s, 2.2 * s, 2.2 * s, PALETTE.leafMid);
        if (frac > 0.5) {
          pb.fillRect(sp.x + 3 * s, sp.y - 3 * s, 2 * s, 3 * s, PALETTE.leafMid);
          pb.fillRect(sp.x + 4 * s, sp.y, 2 * s, 3 * s, PALETTE.leafDark);
        }
      }
    }
  }
}

const SKY_BAND_CACHE = new Map();
function getSkyBands(weather, wc) {
  let bands = SKY_BAND_CACHE.get(weather);
  if (!bands) {
    bands = [];
    for (let b = 0; b <= 12; b++) {
      bands.push(mixRgb(wc.skyTop, wc.skyBottom, b / 12));
    }
    SKY_BAND_CACHE.set(weather, bands);
  }
  return bands;
}

const RAIN_A = hexToRgb('#d7ecff');
const RAIN_B = hexToRgb('#9cc4e6');

const NIGHT_STAR_CACHE = new Map();

function isWindowFrameOrMullion(v, hr, isClerestory) {
  if (isClerestory) {
    if (v < 0.018 || v > 0.982 || hr < 0.048 || hr > 0.952) return 1;
    const bayFrac = (v * 6) % 1;
    if (bayFrac < 0.045 || bayFrac > 0.955 || Math.abs(hr - 0.5) < 0.032) return 2;
    return 0;
  }
  if (v < 0.042 || v > 0.958 || hr < 0.042 || hr > 0.958) return 1;
  if (
    Math.abs(v - 0.5) < 0.022 ||
    Math.abs(hr - 0.35) < 0.018 ||
    Math.abs(hr - 0.72) < 0.018
  ) {
    return 2;
  }
  return 0;
}

function drawWindowStatic(pb, win, weather) {
  const wc = getWeatherColors(weather);
  const skyBands = getSkyBands(weather, wc);
  const { j0, j1, z0, z1, seed, isClerestory } = win;
  const jSpan = j1 - j0;
  const zSpan = z1 - z0;
  const frameOuter = isClerestory ? PALETTE.charcoalMetal.outline : PALETTE.deskWalnut.outline;
  const frameInner = isClerestory ? PALETTE.charcoalMetal.left : PALETTE.deskWalnut.left;
  const stars = wc.isNight ? [] : null;

  pb.fillIsoFrontRightFace(0, j0, jSpan, z0, zSpan, (px, py, v, hr) => {
    const frameKind = isWindowFrameOrMullion(v, hr, isClerestory);
    if (frameKind === 1) return frameOuter;
    if (frameKind === 2) return frameInner;

    const bHash = Math.floor(v * (isClerestory ? 16 : 8) + seed * 3);
    const nearH = (isClerestory ? 0.05 : 0.16) + ((bHash * 13) % 5) * (isClerestory ? 0.022 : 0.04);
    const farH = (isClerestory ? 0.14 : 0.27) + ((bHash * 7 + 2) % 4) * (isClerestory ? 0.03 : 0.045);

    if (seed === 1 || (isClerestory && seed === 4)) {
      const sx = v - (isClerestory ? 0.82 : 0.7);
      const sy = hr - 0.78;
      if (sx * sx * (isClerestory ? 4 : 1) + sy * sy < 0.0072) return wc.sunGlow;
    }

    if (hr < nearH) {
      const wx = Math.floor(v * (isClerestory ? 56 : 28));
      const wy = Math.floor(hr * 36);
      if (
        (wc.isNight || wc.isRain || weather === 'golden') &&
        (wx * 11 + wy * 17) % 7 === 0 &&
        (wx & 1) === 1 &&
        (wy & 1) === 1
      ) {
        return wc.windowLit;
      }
      return wc.buildingNear;
    }
    if (hr < farH) return wc.buildingFar;

    if (stars && hr > 0.35 && (((px >> 1) * 73 + (py >> 1) * 139) & 127) === 7) {
      stars.push({ px, py });
    }

    const bandIdx = Math.min(12, Math.max(0, Math.floor((1 - hr) * 12)));
    return skyBands[bandIdx];
  });

  if (stars) {
    NIGHT_STAR_CACHE.set(`${weather}:${seed}`, stars);
  }
}

function drawAnimatedWindow(pb, win, timeSec, weather) {
  const wc = getWeatherColors(weather);
  const { j0, j1, z0, z1, seed, isClerestory } = win;
  const jSpan = j1 - j0;
  const zSpan = z1 - z0;

  if (!wc.isNight) {
    // Only visit the tiny horizontal interval currently occupied by the drifting cloud
    const rV = 0.19 / (isClerestory ? 1.8 : 1.1);
    const shift = (timeSec * 0.018 + seed * 0.31) % 1.35;
    const baseMid = 0.63 - shift;
    const mids = [baseMid, baseMid + 1.35];
    const zCloud0 = z0 + 0.52 * zSpan;
    const zCloudH = 0.24 * zSpan;

    for (const vMid of mids) {
      const va = Math.max(0, vMid - rV);
      const vb = Math.min(1, vMid + rV);
      if (vb <= va + 0.002) continue;

      const subJ0 = j0 + va * jSpan;
      const subSpan = (vb - va) * jSpan;
      pb.fillIsoFrontRightFace(0, subJ0, subSpan, zCloud0, zCloudH, (_px, _py, vSub, hrSub) => {
        const v = va + vSub * (vb - va);
        const hr = 0.52 + hrSub * 0.24;
        if (isWindowFrameOrMullion(v, hr, isClerestory) !== 0) return null;

        if (seed === 1 || (isClerestory && seed === 4)) {
          const sx = v - (isClerestory ? 0.82 : 0.7);
          const sy = hr - 0.78;
          if (sx * sx * (isClerestory ? 4 : 1) + sy * sy < 0.0072) return null;
        }

        const cloudDrift = ((v + shift) % 1.35) - 0.18;
        const cDx = (cloudDrift - 0.45) * (isClerestory ? 1.8 : 1.1);
        const cDy = (hr - 0.64) * 2.2;
        if (cDx * cDx + cDy * cDy < 0.036) return wc.cloud;
        return null;
      });
    }
  } else {
    const stars = NIGHT_STAR_CACHE.get(`${weather}:${seed}`);
    if (stars) {
      for (let k = 0; k < stars.length; k++) {
        const st = stars[k];
        if (Math.sin(timeSec * 2.4 + st.px) > -0.2) {
          pb.setPixel(st.px, st.py, wc.sunGlow);
        }
      }
    }
  }

  if (wc.isRain) {
    const s = SCALE_REF;
    const drops = isClerestory ? 34 : 20;
    for (let i = 0; i < drops; i++) {
      const rFrac = ((i * 0.23 + seed * 0.13) % 0.88) + 0.06;
      const fall = ((timeSec * 1.45 + i * 0.31) % 0.88) + 0.06;
      const pTop = gridToScreen(0, j0 + rFrac * jSpan, z0 + fall * zSpan);
      pb.drawLine(pTop.x, pTop.y, pTop.x - Math.round(2 * s), pTop.y + Math.round(4 * s), RAIN_B);
      pb.drawLine(pTop.x + 1, pTop.y, pTop.x - Math.round(2 * s) + 1, pTop.y + Math.round(4 * s), RAIN_B);
      pb.fillRect(pTop.x, pTop.y, 2, 2, RAIN_A);
    }
  }
}

const LOFT_WIN_I0 = 8.2;
const LOFT_WIN_I1 = 32.8;
const LOFT_WIN_W = LOFT_WIN_I1 - LOFT_WIN_I0;
const LOFT_WIN_Z0 = 95;
const LOFT_WIN_Z1 = 155;
const LOFT_WIN_H = LOFT_WIN_Z1 - LOFT_WIN_Z0;

function drawBackRightWallStatic(pb, weather) {
  const isNight = weather === 'night';
  const wc = getWeatherColors(weather);

  pb.fillIsoFrontLeftFace(0, 0, GRID_COLS, 0, WALL_HEIGHT, (px, py, u, hr) => {
    const i = u * GRID_COLS;
    const z = hr * WALL_HEIGHT;

    if (z > WALL_HEIGHT - 5) return PALETTE.wallTrim.right;
    if (z > WALL_HEIGHT - 8) return PALETTE.wallTrim.top;
    if (z > WALL_HEIGHT - 14) return PLASTER_SHADOW_R;
    if (z > WALL_HEIGHT - 16 && z <= WALL_HEIGHT - 14) return PALETTE.wainscotBeadRight;

    // 2nd-story panoramic executive office opening handled with warm interior right after
    if (i >= LOFT_WIN_I0 && i <= LOFT_WIN_I1 && z >= LOFT_WIN_Z0 && z <= LOFT_WIN_Z1) {
      return null;
    }

    // Heavy structural mezzanine floor girder between Story 1 & Story 2 (z = 83..92)
    if (z >= 83 && z <= 92) {
      if (z >= 90) return PALETTE.deskOak.topHi;
      if (z < 85) return PALETTE.deskWalnut.outline;
      if (Math.abs(z - 87) < 0.8 && (i * 1.5) % 1 < 0.14) return PALETTE.brass.topHi;
      return PALETTE.deskWalnut.left;
    }

    const inBrick =
      (i >= 0.0 && i <= 0.65) ||
      (i >= 6.6 && i <= 7.6) ||
      (i >= 23.4 && i <= 24.2 && z < 84) ||
      (i >= 27.2 && i <= 29.6 && z < 84) ||
      (i >= 33.2 && i <= 34.4 && z >= 92) ||
      (i >= 39.3 && i <= 40.0);

    if (inBrick && z >= 22) {
      const br = Math.floor(z / 4.5);
      const shift = (br & 1) * 0.25;
      const bc = Math.floor((i * 2.4 + shift) * 2);
      if (z % 4.5 < 0.7 || ((i * 4.8 + shift * 2) % 1) < 0.1) return PALETTE.brickMortar;
      const mod = (br * 5 + bc * 3) % 5;
      return mod === 0 ? PALETTE.brickC : mod < 3 ? PALETTE.brickA : PALETTE.brickB;
    }

    if (z < 4) return PALETTE.slab.right;
    if (z < 22) {
      const mod = (i * 1.5) % 1;
      if (z > 19.5) return PALETTE.wainscotBeadRight;
      if (z < 7) return PALETTE.slab.right;
      if (mod < 0.1 || mod > 0.9) return PALETTE.wainscotBeadRight;
      if (mod > 0.2 && mod < 0.8 && z > 9.5 && z < 17.5) {
        return WAINSCOT_INSET;
      }
      return PALETTE.wainscotRight;
    }
    if (z < 25) return PALETTE.wallTrim.left;

    const base = isNight ? PLASTER_NIGHT : PALETTE.wallPlasterRight;
    if (i > 7.6 && i < 23.4 && z < 40 && ((i * 2) % 1) < 0.12) {
      return isNight ? PLASTER_NIGHT_BATTEN : PLASTER_BATTEN;
    }
    if (i < 0.28 || z < 28 || (z >= 92 && z < 95)) {
      return PLASTER_SHADOW_R;
    }
    return base;
  });

  // 1st-Floor Top Corner Framed Campaign Posters above filing cabinet bank
  drawPosterFrame(pb, 1.3, 38, 2.0, 34, PALETTE.sofaMustard.top, PALETTE.screenCoral);
  drawPosterFrame(pb, 3.8, 38, 2.0, 34, PALETTE.sofaTeal.left, PALETTE.screenAmber);

  // 1st-Floor Records + Stock Pantone Matrix beside marquee bay
  drawWallPantoneBoard(pb, 24.5, 38, 2.3, 36);

  // 1st-Floor Management Corkboard & Bookshelves cleanly beneath mezzanine girder
  drawCorkboard(pb, 30.5, 34, 3.3, 36);
  drawWallBookshelf(pb, 34.6, 34, 3.8, true);
  drawWallBookshelf(pb, 34.6, 54, 3.8, false);

  // 2nd-Floor Left Brick Loft Framed Architectural Poster & Shelf
  drawPosterFrame(pb, 2.2, 108, 2.6, 34, CLAUDE_BODY, PALETTE.paperWhite);

  // 2nd-Story Panoramic Executive Office Interior (behind the big glass window)
  drawSecondStoryOfficeInteriorStatic(pb, wc);

  // Brass Wall Clocks (1st floor center pier + 2nd floor Management brick loft)
  const s = SCALE_REF;
  for (const clk of CLOCK_POSITIONS) {
    const center = gridToScreen(clk.i, clk.j, clk.z);
    pb.fillEllipse(center.x, center.y, 19 * s, 19 * s, PALETTE.outline);
    pb.fillEllipse(center.x, center.y, 17 * s, 17 * s, PALETTE.brass.left);
    pb.fillEllipse(center.x - s, center.y - s, 15 * s, 15 * s, PALETTE.brass.topHi);
    pb.fillEllipse(center.x, center.y, 13 * s, 13 * s, PALETTE.paperWhite);
    for (let t = 0; t < 12; t++) {
      const a = (t / 12) * Math.PI * 2;
      const r0 = (t % 3 === 0 ? 10 : 11) * s;
      const r1 = 12 * s;
      pb.drawLine(
        center.x + Math.cos(a) * r0,
        center.y + Math.sin(a) * r0,
        center.x + Math.cos(a) * r1,
        center.y + Math.sin(a) * r1,
        PALETTE.outline
      );
    }
  }
}

const LOFT_STRIP_CACHE = new Map();

/**
 * Warm lit 2nd-story executive office interior behind the panoramic glass window:
 * recessed 3D side return walls, hardwood floor & runner rug, oak bookshelves,
 * Anthropic Claude starburst emblem wall plaque, executive desk/monitor, lounge plant,
 * and warm hanging brass ceiling pendants.
 */
function drawSecondStoryOfficeInteriorStatic(pb, wc) {
  pb.fillIsoFrontLeftFace(LOFT_WIN_I0, 0.0, LOFT_WIN_W, LOFT_WIN_Z0, LOFT_WIN_H, (px, py, u, hr) => {
    const i = LOFT_WIN_I0 + u * LOFT_WIN_W;
    const z = LOFT_WIN_Z0 + hr * LOFT_WIN_H;

    // Outer walnut window jamb & recessed structural ceiling soffit
    if (u < 0.012 || u > 0.988 || hr < 0.025 || hr > 0.975) return PALETTE.deskWalnut.outline;
    if (z > LOFT_WIN_Z1 - 5) return PALETTE.deskWalnut.left;
    // Recessed isometric side walls inside the upstairs office
    if (i < LOFT_WIN_I0 + 0.95) {
      if (z < LOFT_WIN_Z0 + 9) return PALETTE.slab.left;
      return LOFT_SIDE_L;
    }
    if (i > LOFT_WIN_I1 - 0.95) {
      if (z < LOFT_WIN_Z0 + 9) return PALETTE.slab.right;
      return LOFT_SIDE_R;
    }

    // Elevated upstairs mezzanine hardwood walkway & runner rug (visible floor z = 95..104)
    if (z < LOFT_WIN_Z0 + 9) {
      if (i > 10.4 && i < 30.6 && z > LOFT_WIN_Z0 + 3 && z < LOFT_WIN_Z0 + 8) {
        return i < 11.1 || i > 29.9 ? PALETTE.rugGold : PALETTE.rugNavy;
      }
      return ((Math.floor(i * 2) + Math.floor(z * 0.5)) & 1) === 0 ? LOFT_FLOOR_A : LOFT_FLOOR_B;
    }

    // Crisp walnut & brass baseboard trim along upstairs walkway
    if (z < LOFT_WIN_Z0 + 11) return z < LOFT_WIN_Z0 + 10 ? PALETTE.deskWalnut.left : PALETTE.brass.left;

    // Rich dark slate acoustic wood-slat accent wall (high-contrast backdrop for terracotta Claude)
    if (i >= 16.5 && i <= 26.8 && z < LOFT_WIN_Z1 - 5) {
      return (i * 2.5) % 1 < 0.28 ? LOFT_SLAT : LOFT_WALL_B;
    }

    // Subtle paneled dark architectural slate interior wall
    return z > LOFT_WIN_Z1 - 12 ? LOFT_WALL_B : LOFT_WALL_A;
  });

  // 1. Tall Mahogany Library Bookshelf on left interior wall (i = 9.6..13.0)
  pb.fillIsoFrontLeftFace(9.6, 0.02, 3.4, LOFT_WIN_Z0 + 11, 34, (_px, _py, u, hr) => {
    if (u < 0.05 || u > 0.95 || hr < 0.05 || hr > 0.95) return PALETTE.deskWalnut.outline;
    if (Math.abs(hr - 0.34) < 0.06 || Math.abs(hr - 0.68) < 0.06) return PALETTE.deskWalnut.top;
    const slot = Math.floor(u * 10);
    const shelf = Math.floor(hr * 3);
    if ((u * 10) % 1 < 0.14) return PALETTE.deskWalnut.outline;
    if (hr % 0.34 > 0.25) return PALETTE.charcoalMetal.left;
    const cols = [PALETTE.sofaTeal.top, PALETTE.sofaMustard.top, PALETTE.paperWhite, PALETTE.rugGold, CLAUDE_SHADE];
    return cols[(slot + shelf * 2) % cols.length];
  });

  // 2. Framed Terracotta Anthropic Starburst Wall Emblem (i = 13.8..16.0, z = 124..144)
  pb.fillIsoFrontLeftFace(13.8, 0.02, 2.2, 124, 20, (_px, _py, u, hr) => {
    if (u < 0.06 || u > 0.94 || hr < 0.07 || hr > 0.93) return PALETTE.brass.outline;
    if (u < 0.14 || u > 0.86 || hr < 0.15 || hr > 0.85) return PALETTE.paperWhite;
    const dx = u - 0.5;
    const dy = hr - 0.5;
    const r = Math.hypot(dx, dy);
    if (r < 0.09) return CLAUDE_BODY;
    const ang = Math.atan2(dy, dx);
    if (r < 0.3 && Math.abs(Math.cos(ang * 4)) > 0.82) return CLAUDE_HI;
    return CLAUDE_EYE;
  });

  // 3. Executive Desk & Dual Glowing Monitors inside upstairs office (i = 19.0..24.4)
  pb.fillIsoFrontLeftFace(19.0, 0.02, 5.2, LOFT_WIN_Z0 + 10, 12, (_px, _py, u, hr) => {
    if (hr > 0.78) return PALETTE.deskWalnut.topHi;
    if (u < 0.08 || u > 0.92) return PALETTE.charcoalMetal.left;
    if (u > 0.25 && u < 0.75 && hr > 0.2 && hr < 0.65) return PALETTE.deskWalnut.outline;
    return PALETTE.deskWalnut.left;
  });
  pb.fillIsoFrontLeftFace(19.9, 0.03, 1.5, LOFT_WIN_Z0 + 23, 11, (_px, _py, u, hr) => {
    if (u < 0.08 || u > 0.92 || hr < 0.1 || hr > 0.9) return PALETTE.screenBezel.outline;
    if (hr > 0.72) return PALETTE.screenAmber;
    if ((Math.floor(hr * 6) & 1) === 0 && u > 0.18 && u < 0.8) return PALETTE.screenGlowA;
    return PALETTE.screenDark;
  });
  pb.fillIsoFrontLeftFace(21.7, 0.03, 1.5, LOFT_WIN_Z0 + 23, 11, (_px, _py, u, hr) => {
    if (u < 0.08 || u > 0.92 || hr < 0.1 || hr > 0.9) return PALETTE.screenBezel.outline;
    if (hr > 0.72) return PALETTE.screenMint;
    if ((Math.floor(hr * 5) & 1) === 0 && u > 0.2 && u < 0.75) return PALETTE.paperWhite;
    return PALETTE.screenDark;
  });

  // 4. Right-bay Lounge Plant & Brass Floor Lamp inside upstairs office (i = 27.6..30.6)
  const s = SCALE_REF;
  const lp = gridToScreen(28.0, 0.04, LOFT_WIN_Z0 + 10);
  pb.fillRect(lp.x - 1 * s, lp.y - 34 * s, 3 * s, 34 * s, PALETTE.brass.left);
  pb.fillRoundedRect(lp.x - 6 * s, lp.y - 40 * s, 13 * s, 8 * s, 2, PALETTE.lampCore);
  pb.fillRect(lp.x - 6 * s, lp.y - 41 * s, 13 * s, 2 * s, PALETTE.brass.outline);

  const pp = gridToScreen(29.8, 0.04, LOFT_WIN_Z0 + 10);
  pb.fillRoundedRect(pp.x - 6 * s, pp.y - 10 * s, 12 * s, 10 * s, 2, PALETTE.potTerra.left);
  pb.fillEllipse(pp.x, pp.y - 18 * s, 9 * s, 6 * s, PALETTE.leafDark);
  pb.fillEllipse(pp.x - 4 * s, pp.y - 23 * s, 6 * s, 4 * s, PALETTE.leafMid);
  pb.fillEllipse(pp.x + 4 * s, pp.y - 22 * s, 6 * s, 4 * s, PALETTE.leafLight);

  // 5. Warm Hanging Brass Pendant Fixtures & Cozy Interior Glow along office ceiling
  for (const pi of [11.6, 17.4, 23.4, 29.2]) {
    const pendTop = gridToScreen(pi, 0.03, LOFT_WIN_Z1 - 3);
    const pendBulb = gridToScreen(pi, 0.03, LOFT_WIN_Z1 - 11);
    pb.drawLine(pendTop.x, pendTop.y, pendBulb.x, pendBulb.y, PALETTE.charcoalMetal.outline);
    pb.fillRoundedRect(pendBulb.x - 5 * s, pendBulb.y - 2 * s, 11 * s, 5 * s, 2, PALETTE.brass.outline);
    pb.fillRect(pendBulb.x - 4 * s, pendBulb.y - 1 * s, 9 * s, 3 * s, PALETTE.brass.topHi);
    pb.fillRoundedRect(pendBulb.x - 3 * s, pendBulb.y + 3 * s, 7 * s, 3 * s, s, PALETTE.lampCore);

    const glowRx = Math.round(34 * s);
    const glowRy = Math.round(28 * s);
    const invRx2 = 1 / (glowRx * glowRx);
    const invRy2 = 1 / (glowRy * glowRy);
    for (let dy = 0; dy <= glowRy; dy++) {
      const ny2 = dy * dy * invRy2;
      for (let dx = -glowRx; dx <= glowRx; dx++) {
        const d2 = dx * dx * invRx2 + ny2;
        if (d2 < 1) {
          pb.addGlowPixel(pendBulb.x + dx, pendBulb.y + 10 * s + dy, PALETTE.lampGlow, 0.12 * wc.lampBoost * (1 - Math.sqrt(d2)));
        }
      }
    }
  }
}

function cacheLoftInteriorStrip(pb, weather) {
  const tl = gridToScreen(LOFT_WIN_I0, 0.0, LOFT_WIN_Z1);
  const br = gridToScreen(LOFT_WIN_I1, 0.0, LOFT_WIN_Z0);
  const x0 = Math.max(0, tl.x - 6);
  const y0 = Math.max(0, tl.y - 6);
  const x1 = Math.min(pb.width, br.x + 8);
  const y1 = Math.min(pb.height, br.y + 8);
  const sw = Math.max(1, x1 - x0);
  const sh = Math.max(1, y1 - y0);
  const stripBuf = new Uint8ClampedArray(sw * sh * 4);
  const rowBytes = sw * 4;
  for (let row = 0; row < sh; row++) {
    const srcOff = ((y0 + row) * pb.width + x0) * 4;
    stripBuf.set(pb.data.subarray(srcOff, srcOff + rowBytes), row * rowBytes);
  }
  LOFT_STRIP_CACHE.set(weather, { x0, y0, sw, sh, data: stripBuf });
}

/**
 * Translucent panoramic 2nd-story observation glass, steel mullions, transom bar, and brass balustrade.
 * Can be scoped to a narrow horizontal `[iStart..iEnd]` slice around Claude per frame for speed.
 */
function drawSecondStoryGlassOverlay(pb, iStart, iEnd, clipX0 = -Infinity, clipX1 = Infinity) {
  const glassTint = PALETTE.glassPane;
  const glassSheen = PALETTE.glassHighlight;
  const sillColor = PALETTE.deskWalnut.left;
  const railBrass = PALETTE.brass.top;
  const railBrassHi = PALETTE.brass.topHi;
  const mullionCol = PALETTE.charcoalMetal.outline;
  const mullionEdge = PALETTE.charcoalMetal.top;
  const spanW = iEnd - iStart;
  if (spanW <= 0.01) return;

  pb.fillIsoFrontLeftFace(iStart, 0.05, spanW, LOFT_WIN_Z0, LOFT_WIN_H, (px, py, uLocal, hr) => {
    if (px < clipX0 || px > clipX1) return null;
    const u = (iStart - LOFT_WIN_I0 + uLocal * spanW) / LOFT_WIN_W;
    const z = LOFT_WIN_Z0 + hr * LOFT_WIN_H;

    // Outer architectural steel/walnut window border
    if (u < 0.008 || u > 0.992 || hr < 0.022 || hr > 0.978) return mullionCol;

    // 3 slim vertical steel mullions dividing panoramic window into 4 grand viewing bays
    const bayPhase = (u * 4) % 1;
    if (u > 0.02 && u < 0.98 && (bayPhase < 0.015 || bayPhase > 0.985)) {
      return bayPhase < 0.007 ? mullionEdge : mullionCol;
    }

    // High transom bar cleanly above Claude's crown (z = 148..150)
    if (z >= 148 && z <= 150) return mullionCol;

    // Brass safety handrail at knee height (z = 105.5..107.2) so Claude's full torso & head stand cleanly above
    if (z >= 106.2 && z <= 107.2) return railBrassHi;
    if (z >= 105.2 && z < 106.2) return railBrass;
    if (z < 96.8) return sillColor;

    // Subtle glass reflection streaks & light crystal-clear pane tint
    const sheen1 = Math.abs((u * 4) % 1 + hr * 0.75 - 1.05) < 0.04;
    const sheen2 = Math.abs((u * 4) % 1 + hr * 0.75 - 0.85) < 0.016;
    if (sheen1 || sheen2) {
      pb.blendPixel(px, py, glassSheen, sheen1 ? 0.1 : 0.06);
    } else if (z < 105.2) {
      pb.blendPixel(px, py, glassTint, 0.13);
    } else {
      pb.blendPixel(px, py, glassTint, 0.04);
    }
    return null;
  });
}

/**
 * Computes Claude's smooth pacing path and pause-to-look-down behavior inside the 2nd-story office.
 * Pauses cleanly centered inside Bay 2 (i=17.4), Bay 3 (i=23.6), and Bay 4 (i=29.6).
 */
function sampleClaudeSupervisorPose(timeSec) {
  const stops = [
    { t: 0.0, i: 11.4, dir: 1, moving: true },
    { t: 2.6, i: 17.4, dir: 1, moving: false },
    { t: 5.4, i: 17.4, dir: 1, moving: true },
    { t: 7.8, i: 23.6, dir: 1, moving: false },
    { t: 10.8, i: 23.6, dir: 1, moving: true },
    { t: 13.0, i: 29.6, dir: 1, moving: false },
    { t: 14.6, i: 29.6, dir: -1, moving: true },
    { t: 18.0, i: 11.4, dir: -1, moving: false },
  ];

  const cycleT = ((timeSec % 18.0) + 18.0) % 18.0;
  for (let k = 0; k < stops.length - 1; k++) {
    const a = stops[k];
    const b = stops[k + 1];
    if (cycleT >= a.t && cycleT <= b.t) {
      const frac = (cycleT - a.t) / Math.max(0.001, b.t - a.t);
      const ease = frac * frac * (3 - 2 * frac);
      return {
        i: a.moving ? a.i + (b.i - a.i) * ease : a.i,
        dir: a.dir,
        walking: a.moving,
        lookingDown: !a.moving,
      };
    }
  }
  return { i: 17.4, dir: 1, walking: false, lookingDown: true };
}

/**
 * Draws a large, unmistakable Anthropic Claude character icon walking/pacing across the 2nd-story office,
 * pausing at the brass balustrade to look down at the factory floor, then overlays the translucent glass slice.
 */
function drawSecondStoryExecutiveOfficeAnimated(pb, timeSec, weather) {
  const wc = getWeatherColors(weather);
  const pose = sampleClaudeSupervisorPose(timeSec);
  const s = SCALE_REF;

  // Feet stand high on elevated observation platform (z = 105) so crisp 3x Claude fills center of window
  const footBase = gridToScreen(pose.i, 0.03, LOFT_WIN_Z0 + 10);
  const halfExtent = Math.round(46 * s);
  const rx0 = footBase.x - halfExtent;
  const rx1 = footBase.x + halfExtent;
  const sliceI0 = Math.max(LOFT_WIN_I0, (rx0 - 4 - ORIGIN_X) / HALF_W);
  const sliceI1 = Math.min(LOFT_WIN_I1, (rx1 + 4 - ORIGIN_X) / HALF_W);

  // 1. Restore clean ambient-graded dark slate interior strictly inside `[rx0..rx1]` for Claude's column
  const strip = LOFT_STRIP_CACHE.get(weather);
  if (strip) {
    const cx0 = Math.max(strip.x0, rx0);
    const cx1 = Math.min(strip.x0 + strip.sw - 1, rx1);
    const stripEndY = strip.y0 + strip.sh - 1;
    for (let px = cx0; px <= cx1; px++) {
      const yFloor = ORIGIN_Y + (px - ORIGIN_X) * 0.5;
      const cy0 = Math.max(strip.y0, Math.floor(yFloor - LOFT_WIN_Z1 * WORLD_SCALE) - 1);
      const cy1 = Math.min(stripEndY, Math.ceil(yFloor - LOFT_WIN_Z0 * WORLD_SCALE) + 1);
      for (let py = cy0; py <= cy1; py++) {
        const sOff = ((py - strip.y0) * strip.sw + (px - strip.x0)) * 4;
        const dOff = (py * pb.width + px) * 4;
        pb.data[dOff] = strip.data[sOff];
        pb.data[dOff + 1] = strip.data[sOff + 1];
        pb.data[dOff + 2] = strip.data[sOff + 2];
        pb.data[dOff + 3] = 255;
      }
    }
  }

  const walkSin = pose.walking ? Math.sin(timeSec * 8.4) : 0;
  const walkAbs = Math.abs(walkSin);
  const bobY = pose.walking ? -Math.round(walkAbs * 3 * s) : Math.sin(timeSec * 1.9) > 0.35 ? Math.round(s) : 0;
  const cx = footBase.x;
  const fy = footBase.y + bobY;

  // Soft floor shadow underneath Claude
  pb.fillDitheredShadowEllipse(footBase.x, footBase.y + Math.round(1.5 * s), 24 * s, 5 * s, 0.36);

  // Warm executive rim halo behind Claude inside the dark slate office
  const haloY0 = Math.round(-66 * s);
  const haloY1 = Math.round(6 * s);
  const haloX = Math.round(38 * s);
  const haloOff = Math.round(30 * s);
  for (let dy = haloY0; dy <= haloY1; dy++) {
    const ny2 = ((dy + haloOff) / haloX) * ((dy + haloOff) / haloX);
    for (let dx = -haloX; dx <= haloX; dx++) {
      const d2 = (dx / haloX) * (dx / haloX) + ny2;
      if (d2 < 1) {
        pb.addGlowPixel(cx + dx, fy + dy, PALETTE.lampGlow, 0.085 * wc.lampBoost * (1 - d2));
      }
    }
  }

  // 2. 4 iconic pixel legs (pair A & pair B scuttle cleanly while pacing)
  const liftA = pose.walking ? Math.max(0, Math.round(walkSin * 5 * s)) : 0;
  const liftB = pose.walking ? Math.max(0, Math.round(-walkSin * 5 * s)) : 0;
  const legDefs = [
    { dx: -21 * s, lift: liftA },
    { dx: -10 * s, lift: liftB },
    { dx: 3 * s, lift: liftA },
    { dx: 14 * s, lift: liftB },
  ];
  for (const lg of legDefs) {
    const lx = Math.round(cx + lg.dx);
    const ly = Math.round(fy - 17 * s - lg.lift);
    pb.fillRoundedRect(lx, ly, Math.round(7 * s), Math.round(17 * s), 2, CLAUDE_EYE);
    pb.fillRoundedRect(lx + 2, ly + 2, Math.round(5 * s - 1), Math.round(14 * s), 1, lg.dx > 0 ? CLAUDE_SHADE : CLAUDE_BODY);
    pb.fillRect(lx + 2, ly + 2, Math.round(2 * s), Math.round(12 * s), CLAUDE_HI);
  }

  // 3. Crisp 3x rounded-corner Anthropic Claude terracotta mascot body & stepped side arms (105x111 px)
  const bodyW = Math.round(52 * s);
  const bodyH = Math.round(44 * s);
  const bodyX = cx - (bodyW >> 1);
  const bodyY = Math.round(fy - 59 * s + (pose.lookingDown ? 3 * s : 0));

  const leftArmY = Math.round(bodyY + 14 * s + (pose.walking ? walkSin * 3 * s : 0));
  const rightArmY = Math.round(bodyY + 14 * s - (pose.walking ? walkSin * 3 * s : 0));
  const armW = Math.round(11 * s);
  const armH = Math.round(15 * s);
  // Left stepped arm
  pb.fillRoundedRect(bodyX - Math.round(10 * s), leftArmY, armW, armH, 3, CLAUDE_EYE);
  pb.fillRoundedRect(bodyX - Math.round(8 * s), leftArmY + 3, Math.round(7 * s), Math.round(11 * s), 2, CLAUDE_BODY);
  pb.fillRect(bodyX - Math.round(8 * s), leftArmY + 3, Math.round(7 * s), Math.round(3 * s), CLAUDE_HI);
  // Right stepped arm
  pb.fillRoundedRect(bodyX + bodyW - 2, rightArmY, armW, armH, 3, CLAUDE_EYE);
  pb.fillRoundedRect(bodyX + bodyW + 2, rightArmY + 3, Math.round(7 * s), Math.round(11 * s), 2, CLAUDE_SHADE);
  pb.fillRect(bodyX + bodyW + 2, rightArmY + 3, Math.round(7 * s), Math.round(3 * s), CLAUDE_BODY);

  // Core rounded-corner terracotta rectangular mascot body with crisp dark contour
  pb.fillRoundedRect(bodyX, bodyY, bodyW, bodyH, 5, CLAUDE_EYE);
  pb.fillRoundedRect(bodyX + 4, bodyY + 4, bodyW - 8, bodyH - 8, 3, CLAUDE_BODY);
  // Crisp highlight top/left bevel & shaded right/bottom edge
  pb.fillRoundedRect(bodyX + 6, bodyY + 4, bodyW - 15, Math.round(5 * s), 2, CLAUDE_HI);
  pb.fillRoundedRect(bodyX + 4, bodyY + 6, Math.round(5 * s), bodyH - 15, 2, CLAUDE_HI);
  pb.fillRect(bodyX + bodyW - Math.round(9 * s), bodyY + Math.round(6 * s), Math.round(5 * s), bodyH - Math.round(9 * s), CLAUDE_SHADE);
  pb.fillRect(bodyX + Math.round(6 * s), bodyY + bodyH - Math.round(8 * s), bodyW - Math.round(12 * s), Math.round(4 * s), CLAUDE_SHADE);

  // 4. Big expressive dark rectangular Claude pixel eyes (glancing in walk direction OR looking down!)
  const blink = (timeSec % 3.4) > 3.25;
  const eyeShiftX = Math.round(pose.walking ? pose.dir * 3 * s : 0);
  const eyeShiftY = Math.round(pose.lookingDown ? 6 * s : 0);
  const eyeY = bodyY + Math.round(14 * s) + eyeShiftY;
  const leftEyeX = cx - Math.round(15 * s) + eyeShiftX;
  const rightEyeX = cx + Math.round(7 * s) + eyeShiftX;

  for (const ex of [leftEyeX, rightEyeX]) {
    if (blink) {
      pb.fillRoundedRect(ex, eyeY + Math.round(6 * s), Math.round(8 * s), Math.round(3 * s), 1, CLAUDE_EYE);
    } else {
      pb.fillRoundedRect(ex, eyeY, Math.round(8 * s), Math.round(11 * s), 2, CLAUDE_EYE);
      pb.fillRect(ex + 3, pose.lookingDown ? eyeY + Math.round(7 * s) : eyeY + 3, 3, 3, PALETTE.paperWhite);
    }
  }

  // 5. Re-blend translucent panoramic glass, diagonal sheen & brass balustrade ONLY inside `[rx0..rx1]`
  drawSecondStoryGlassOverlay(pb, sliceI0, sliceI1, rx0, rx1);
}

function drawClockHands(pb, i, j, z, timeSec) {
  const s = SCALE_REF;
  const center = gridToScreen(i, j, z);
  const cx = center.x;
  const cy = center.y;
  pb.fillEllipse(cx, cy, 9 * s, 9 * s, PALETTE.paperWhite);

  const secAngle = (Math.floor(timeSec % 60) / 60) * Math.PI * 2 - Math.PI / 2;
  const minAngle = ((timeSec / 60) % 60) / 60 * Math.PI * 2 - Math.PI / 2 + 1.1;
  const hrAngle = ((timeSec / 3600) % 12) / 12 * Math.PI * 2 - Math.PI / 2 + 2.3;

  pb.drawCapsuleLine(cx, cy, cx + Math.cos(hrAngle) * 6 * s, cy + Math.sin(hrAngle) * 6 * s, 1, PALETTE.outline);
  pb.drawLine(cx, cy, cx + Math.cos(minAngle) * 8.5 * s, cy + Math.sin(minAngle) * 8.5 * s, PALETTE.charcoalMetal.left);
  pb.drawLine(cx, cy, cx + Math.cos(secAngle) * 9.5 * s, cy + Math.sin(secAngle) * 9.5 * s, PALETTE.screenCoral);
  pb.fillEllipse(cx, cy, 1.5 * s, 1.5 * s, PALETTE.brass.outline);
}

function drawPosterFrame(pb, i0, z0, w, h, topCol, accentCol) {
  pb.fillIsoFrontLeftFace(i0, 0.05, w, z0, h, (_px, _py, u, hr) => {
    if (u < 0.07 || u > 0.93 || hr < 0.05 || hr > 0.95) return PALETTE.deskWalnut.outline;
    if (u < 0.14 || u > 0.86 || hr < 0.11 || hr > 0.89) return PALETTE.paperWhite;
    if (Math.hypot(u - 0.5, hr - 0.62) < 0.18) return accentCol;
    if (hr > 0.24 && hr < 0.3 && u > 0.26 && u < 0.74) return PALETTE.paperWhite;
    return hr > 0.42 ? topCol : PALETTE.screenDark;
  });
}

function drawWallPantoneBoard(pb, i0, z0, w, h) {
  pb.fillIsoFrontLeftFace(i0, 0.05, w, z0, h, (_px, _py, u, hr) => {
    if (u < 0.03 || u > 0.97 || hr < 0.04 || hr > 0.96) return PALETTE.deskOak.outline;
    const gx = Math.floor(u * 6);
    const gy = Math.floor(hr * 4);
    const swatchColors = [
      PALETTE.screenCoral,
      PALETTE.sofaMustard.top,
      PALETTE.sofaTeal.top,
      PALETTE.screenGlowA,
      PALETTE.screenViolet,
      PALETTE.mugCoral,
    ];
    if ((u * 6) % 1 < 0.16 || (hr * 4) % 1 < 0.18) return PALETTE.paperWhite;
    return swatchColors[(gx + gy * 2) % swatchColors.length];
  });
}

function drawCorkboard(pb, i0, z0, w, h) {
  pb.fillIsoFrontLeftFace(i0, 0.05, w, z0, h, (px, py, u, hr) => {
    if (u < 0.04 || u > 0.96 || hr < 0.05 || hr > 0.95) return PALETTE.deskOak.left;
    return ((px * 3 + py * 5) & 7) === 0 ? CORK_B : CORK_A;
  });

  const cards = [
    { di: 0.35, z: z0 + 22, w: 0.75, h: 10, bg: PALETTE.paperWhite, ac: PALETTE.screenCoral },
    { di: 1.35, z: z0 + 23, w: 0.8, h: 10, bg: PALETTE.stickyYellow, ac: PALETTE.sofaTeal.top },
    { di: 2.35, z: z0 + 21, w: 0.7, h: 10, bg: PALETTE.paperWhite, ac: PALETTE.screenGlowA },
    { di: 0.6, z: z0 + 6, w: 0.85, h: 10, bg: PALETTE.stickyCyan, ac: PALETTE.screenDark },
    { di: 1.8, z: z0 + 7, w: 0.95, h: 10, bg: PALETTE.paperWhite, ac: PALETTE.sofaMustard.top },
  ];
  for (const c of cards) {
    pb.fillIsoFrontLeftFace(i0 + c.di, 0.09, c.w, c.z, c.h, (_px, _py, u, hr) => {
      if (hr > 0.8 && u > 0.42 && u < 0.58) return PALETTE.screenCoral;
      if (hr > 0.25 && hr < 0.68 && u > 0.15 && u < 0.85) return c.ac;
      return c.bg;
    });
  }
}

function drawWallBookshelf(pb, i0, z0, w, withIvy) {
  pb.drawIsoBox(i0, 0.05, w, 0.45, z0, 3, PALETTE.deskWalnut);
  const colors = [
    PALETTE.screenCoral,
    PALETTE.sofaMustard.top,
    PALETTE.sofaTeal.top,
    PALETTE.paperWhite,
    PALETTE.screenViolet,
    PALETTE.brass.top,
  ];
  const count = Math.floor(w * 2.8);
  for (let k = 0; k < count; k++) {
    const col = i0 + 0.15 + k * 0.28;
    const bh = 9 + (k % 3) * 2;
    pb.fillIsoFrontLeftFace(col, 0.26, 0.2, z0 + 3, bh, (_px, _py, u, hr) => {
      if (hr > 0.88 || hr < 0.07 || u < 0.1 || u > 0.9) return PALETTE.outline;
      if (hr > 0.68 && hr < 0.76) return PALETTE.brass.topHi;
      return colors[k % colors.length];
    });
  }
  if (withIvy) {
    const s = SCALE_REF;
    const p = gridToScreen(i0 + w - 0.35, 0.28, z0 + 6);
    pb.fillEllipse(p.x, p.y - 4 * s, 8 * s, 5 * s, PALETTE.leafDark);
    pb.fillEllipse(p.x - 2 * s, p.y - 6 * s, 4 * s, 3 * s, PALETTE.leafLight);
    pb.fillEllipse(p.x + 4 * s, p.y + 4 * s, 3 * s, 2 * s, PALETTE.leafMid);
    pb.fillEllipse(p.x + 6 * s, p.y + 10 * s, 3 * s, 2 * s, PALETTE.leafDark);
    pb.fillEllipse(p.x + 4 * s, p.y + 15 * s, 2 * s, 2 * s, PALETTE.leafLight);
  }
}

function drawWallCaps(pb) {
  pb.drawIsoBox(-WALL_THICK, -WALL_THICK, GRID_COLS + WALL_THICK, WALL_THICK, WALL_HEIGHT, 3, PALETTE.wallTrim, {
    ditherFaces: false,
  });
  pb.drawIsoBox(-WALL_THICK, 0, WALL_THICK, GRID_ROWS, WALL_HEIGHT, 3, PALETTE.wallTrim, {
    ditherFaces: false,
  });

  pb.fillIsoFrontLeftFace(-WALL_THICK, GRID_ROWS, WALL_THICK, -SLAB_HEIGHT, WALL_HEIGHT + SLAB_HEIGHT, () => PALETTE.slab.left);
  pb.fillIsoFrontRightFace(GRID_COLS, -WALL_THICK, WALL_THICK, -SLAB_HEIGHT, WALL_HEIGHT + SLAB_HEIGHT, () => PALETTE.slab.right);

  const cTop = gridToScreen(0, 0, WALL_HEIGHT);
  const cBot = gridToScreen(0, 0, 0);
  pb.drawLine(cTop.x, cTop.y, cBot.x, cBot.y, PALETTE.outlineSoft);
  pb.drawLine(cTop.x + 1, cTop.y, cBot.x + 1, cBot.y, PALETTE.outlineSoft);
  pb.drawLine(cTop.x + 2, cTop.y, cBot.x + 2, cBot.y, PALETTE.outlineSoft);
}

function drawDepartmentPartitions(pb) {
  pb.setDepthMode(true);
  // Row j = 12.65 cleanly flanking the i=13..16 cross-corridor and central atrium rotunda
  drawGlassDivider(pb, 5.4, 12.65, 7.2, 0.22);
  drawPartitionEndPost(pb, 12.55, 12.58);
  drawGlassDivider(pb, 30.2, 12.65, 4.2, 0.22);
  drawPartitionEndPost(pb, 30.05, 12.58);
  drawGlassDivider(pb, 36.6, 12.65, 3.0, 0.22);

  drawGlassDivider(pb, 12.8, 0.4, 0.22, 6.2);
  drawGlassDivider(pb, 26.8, 0.4, 0.22, 6.8);
  drawGlassDivider(pb, 30.0, 0.4, 0.22, 7.2);

  // Row j = 16.2 cleanly flanking the central atrium rotunda
  drawGlassDivider(pb, 0.4, 16.2, 5.2, 0.22);
  drawGlassDivider(pb, 8.2, 16.2, 4.4, 0.22);
  drawPartitionEndPost(pb, 12.55, 16.13);
  drawPartitionEndPost(pb, 26.65, 16.13);
  drawGlassDivider(pb, 26.8, 16.2, 2.4, 0.22);
  drawGlassDivider(pb, 31.6, 16.2, 3.8, 0.22);
  drawGlassDivider(pb, 37.6, 16.2, 2.0, 0.22);
  pb.setDepthMode(false);
}

function drawPartitionEndPost(pb, i0, j0) {
  pb.drawIsoBox(i0, j0, 0.34, 0.34, 0, 27, PALETTE.deskWalnut);
  pb.drawIsoBox(i0 + 0.04, j0 + 0.04, 0.26, 0.26, 27, 2, PALETTE.brass);
}

/**
 * Translucent tempered studio glass partition with warm oak lower kickboard,
 * brushed aluminum mullions, frosted modesty strip, and subtle diagonal specular reflection.
 */
function drawGlassDivider(pb, i0, j0, w, d) {
  pb.drawIsoBox(i0, j0, w, d, 0, 11, PALETTE.deskOak);
  if (w > d) {
    const segs = Math.max(2, Math.round(w / 1.8));
    pb.fillIsoFrontLeftFace(i0 + 0.08, j0 + d, w - 0.16, 11, 13, (px, py, u, hr) => {
      if ((u * segs) % 1 < 0.045) return PALETTE.charcoalMetal.left;
      const inFrost = hr > 0.38 && hr < 0.56;
      const inSheen = Math.abs(((u * segs) % 1) + hr * 0.7 - 0.95) < 0.09;
      const col = inFrost ? GLASS_FROST : inSheen ? PALETTE.glassHighlight : PALETTE.glassPane;
      const alpha = inFrost ? 0.36 : inSheen ? 0.42 : 0.22;
      pb.blendPixel(px, py, col, alpha);
      const idx = py * pb.width + px;
      if (idx >= 0 && idx < pb.depthBuf.length) {
        pb.depthBuf[idx] = Math.max(pb.depthBuf[idx], i0 + 0.08 + u * (w - 0.16) + j0 + d);
      }
      return null;
    });
  } else {
    const segs = Math.max(2, Math.round(d / 1.8));
    pb.fillIsoFrontRightFace(i0 + w, j0 + 0.08, d - 0.16, 11, 13, (px, py, v, hr) => {
      if ((v * segs) % 1 < 0.045) return PALETTE.charcoalMetal.right;
      const inFrost = hr > 0.38 && hr < 0.56;
      const inSheen = Math.abs(((v * segs) % 1) + hr * 0.7 - 0.95) < 0.09;
      const col = inFrost ? GLASS_FROST : inSheen ? PALETTE.glassHighlight : PALETTE.glassPane;
      const alpha = inFrost ? 0.34 : inSheen ? 0.38 : 0.2;
      pb.blendPixel(px, py, col, alpha);
      const idx = py * pb.width + px;
      if (idx >= 0 && idx < pb.depthBuf.length) {
        pb.depthBuf[idx] = Math.max(pb.depthBuf[idx], i0 + w + j0 + 0.08 + v * (d - 0.16));
      }
      return null;
    });
  }
  pb.drawIsoBox(i0, j0, w, d, 24, 2, PALETTE.deskOak);
}

function drawStaticDepartmentFixtures(pb) {
  pb.setDepthMode(true);

  const s = SCALE_REF;

  // 0. Row of 3 tall steel/slate filing cabinets in the top (0, 0) corner against the back wall
  for (let k = 0; k < 3; k++) {
    const fi = 0.7 + k * 1.7;
    const fj = 0.5;
    const fw = 1.5;
    const fd = 0.85;
    const fh = 31;
    const isMiddleOpen = k === 1;

    pb.drawIsoBox(fi, fj, fw, fd, 0, fh, PALETTE.deskSlate, { ditherFaces: false });
    pb.currentDepth = fi + fj + fd + 0.05;

    for (let row = 0; row < 4; row++) {
      const zBot = 2 + row * 7;
      pb.fillIsoFrontLeftFace(fi + 0.12, fj + fd + 0.01, fw - 0.24, zBot, 6, (_px, _py, u, hr) => {
        if (hr < 0.1 || hr > 0.9 || u < 0.04 || u > 0.96) return PALETTE.deskSlate.outline;
        if (u > 0.34 && u < 0.66 && hr > 0.52 && hr < 0.78) return PALETTE.paperWhite;
        return hr > 0.82 ? PALETTE.deskSlate.top : PALETTE.deskSlate.left;
      });
      const pull = gridToScreen(fi + fw * 0.5, fj + fd + 0.02, zBot + 3);
      pb.fillRoundedRect(pull.x - 4 * s, pull.y - 1.5 * s, 8 * s, 2.5 * s, 1, PALETTE.brass.outline);
      pb.fillRect(pull.x - 3 * s, pull.y - 0.5 * s, 6 * s, s, PALETTE.brass.topHi);
    }

    if (isMiddleOpen) {
      pb.drawIsoBox(fi + 0.12, fj + fd, fw - 0.24, 0.36, 16, 6, PALETTE.deskSlate, { ditherFaces: false });
      pb.drawIsoBox(fi + 0.22, fj + fd + 0.05, fw - 0.44, 0.26, 20, 3, PALETTE.paperWhite, { ditherFaces: false });
      pb.drawIsoBox(fi + 0.32, fj + fd + 0.1, 0.35, 0.12, 22, 2, PALETTE.stickyYellow, { ditherFaces: false });
      pb.drawIsoBox(fi + 0.78, fj + fd + 0.1, 0.35, 0.12, 22, 2, PALETTE.cushionCoral, { ditherFaces: false });
    }

    if (k === 0) {
      pb.drawIsoBox(fi + 0.2, fj + 0.12, 0.55, 0.55, fh, 5, PALETTE.cardboard);
      pb.drawIsoBox(fi + 0.85, fj + 0.15, 0.45, 0.45, fh, 3, PALETTE.creamMetal);
    } else if (k === 1) {
      pb.drawIsoBox(fi + 0.3, fj + 0.18, 0.65, 0.45, fh, 2, PALETTE.paperWhite);
      pb.drawIsoBox(fi + 0.35, fj + 0.22, 0.55, 0.35, fh + 2, 2, PALETTE.stickyYellow);
    } else {
      pb.drawIsoBox(fi + 0.25, fj + 0.18, 0.34, 0.34, fh, 3, PALETTE.potTerra);
      const plantTop = gridToScreen(fi + 0.42, fj + 0.35, fh + 5);
      pb.fillEllipse(plantTop.x, plantTop.y, 6 * s, 4 * s, PALETTE.leafDark);
      pb.fillEllipse(plantTop.x - 2 * s, plantTop.y - 2 * s, 2.5 * s, 2 * s, PALETTE.leafLight);
      pb.drawIsoBox(fi + 0.75, fj + 0.12, 0.55, 0.55, fh, 6, PALETTE.cushionCoral);
    }
  }

  // 1. Lobby waiting sofa + magazine table with glossy magazines
  drawSofaStatic(pb, 0.75, 8.8, 1.0, 2.8, PALETTE.sofaTeal, 'east');
  pb.drawIsoBox(2.2, 9.6, 1.0, 1.2, 0, 7, PALETTE.deskBirch);
  pb.drawIsoBox(2.4, 9.8, 0.35, 0.45, 7, 1, PALETTE.cushionCoral);
  pb.drawIsoBox(2.6, 10.3, 0.35, 0.4, 7, 1, PALETTE.creamMetal);

  // 2. Records + Stock tall archive filing banks + rolling wooden library ladder
  for (let k = 0; k < 4; k++) {
    const ci = 16.6 + k * 2.4;
    pb.drawIsoBox(ci, 0.65, 1.9, 0.9, 0, 34, PALETTE.deskSlate, { ditherFaces: false });
    pb.currentDepth = ci + 1.56;
    for (let row = 0; row < 3; row++) {
      const pull = gridToScreen(ci + 0.95, 1.56, 8 + row * 10);
      pb.fillRoundedRect(pull.x - 4 * s, pull.y - 1.5 * s, 8 * s, 2.5 * s, 1, PALETTE.brass.outline);
      pb.fillRect(pull.x - 3 * s, pull.y - 0.5 * s, 6 * s, s, PALETTE.brass.topHi);
    }
    pb.drawIsoBox(ci + 0.2, 0.78, 0.5, 0.65, 34, 6, PALETTE.cardboard);
    pb.drawIsoBox(ci + 0.9, 0.78, 0.5, 0.65, 34, 5, PALETTE.cushionCoral);
  }
  pb.currentDepth = 20.1 + 2.2;
  const ladTop = gridToScreen(20.1, 1.5, 34);
  const ladBot = gridToScreen(20.1, 2.2, 0);
  pb.fillRect(ladTop.x - 5 * s, ladTop.y, 2 * s, s, PALETTE.deskOak.outline);
  pb.drawLine(ladTop.x - 4 * s, ladTop.y, ladBot.x - 4 * s, ladBot.y, PALETTE.deskOak.outline);
  pb.drawLine(ladTop.x - 3 * s, ladTop.y, ladBot.x - 3 * s, ladBot.y, PALETTE.deskOak.top);
  pb.drawLine(ladTop.x + 5 * s, ladTop.y, ladBot.x + 5 * s, ladBot.y, PALETTE.deskOak.outline);
  pb.drawLine(ladTop.x + 6 * s, ladTop.y, ladBot.x + 6 * s, ladBot.y, PALETTE.deskOak.top);
  for (let r = 1; r <= 6; r++) {
    const t = r / 7;
    const rx = Math.round(ladTop.x + (ladBot.x - ladTop.x) * t);
    const ry = Math.round(ladTop.y + (ladBot.y - ladTop.y) * t);
    pb.fillRect(rx - 4 * s, ry, 10 * s, 2 * s, PALETTE.deskOak.topHi);
  }

  // Stock cardboard crates neatly stacked in Records corner
  pb.drawIsoBox(15.6, 5.6, 1.1, 1.0, 0, 10, PALETTE.cardboard);
  pb.drawIsoBox(15.8, 5.7, 0.8, 0.8, 10, 8, PALETTE.cardboard);

  // 3. Management central pitch conference table + storyboards + brass trophy centerpiece
  pb.drawIsoBox(32.5, 7.8, 3.2, 1.6, 0, 11, PALETTE.deskWalnut);
  pb.drawIsoBox(33.2, 8.2, 0.7, 0.5, 11, 1, PALETTE.creamMetal);
  pb.drawIsoBox(34.3, 8.2, 0.6, 0.5, 11, 1, PALETTE.sofaMustard);
  pb.drawIsoBox(34.9, 8.8, 0.35, 0.35, 11, 3, PALETTE.brass);

  // 4. Writers Room freestanding tagline whiteboard + bookcase
  pb.drawIsoBox(0.9, 17.0, 0.45, 3.4, 0, 30, PALETTE.deskOak);
  pb.drawIsoBox(1.0, 17.2, 0.25, 3.0, 8, 20, PALETTE.creamMetal);
  pb.currentDepth = 1.26 + 17.8;
  const wb1 = gridToScreen(1.26, 17.8, 20);
  pb.fillRoundedRect(wb1.x, wb1.y, 8 * s, 6 * s, 1, PALETTE.stickyYellow);
  pb.fillRoundedRect(wb1.x - 10 * s, wb1.y + 8 * s, 8 * s, 6 * s, 1, PALETTE.stickyPink);
  pb.drawCapsuleLine(wb1.x - 8 * s, wb1.y + 18 * s, wb1.x + 6 * s, wb1.y + 10 * s, 1, PALETTE.screenCoral);

  pb.drawIsoBox(0.65, 22.4, 0.9, 3.0, 0, 32, PALETTE.deskWalnut);
  pb.currentDepth = 1.56 + 24.0;
  for (let b = 0; b < 5; b++) {
    const bp = gridToScreen(1.56, 22.8 + b * 0.48, 18);
    pb.fillRoundedRect(bp.x - 4 * s, bp.y - 8 * s, 6 * s, 12 * s, 1, PALETTE.outline);
    pb.fillRect(bp.x - 3 * s, bp.y - 7 * s, 4 * s, 10 * s, b % 2 === 0 ? PALETTE.screenCoral : PALETTE.sofaTeal.top);
  }

  // 5. Shipping Dock wooden pallets & taped parcel stacks
  pb.drawIsoBox(27.8, 21.0, 1.2, 1.2, 0, 3, PALETTE.deskOak);
  pb.drawIsoBox(27.9, 21.1, 1.0, 1.0, 3, 9, PALETTE.cardboard);
  pb.drawIsoBox(28.0, 21.2, 0.75, 0.75, 12, 7, PALETTE.cardboard);

  pb.drawIsoBox(27.8, 26.8, 1.2, 1.3, 0, 3, PALETTE.deskOak);
  pb.drawIsoBox(27.9, 26.9, 0.95, 1.0, 3, 10, PALETTE.cardboard);

  // 6. Break Room Mustard Lounge Sofa & Birch Coffee Table
  drawSofaStatic(pb, 38.2, 23.6, 1.05, 3.6, PALETTE.sofaMustard, 'west');
  pb.drawIsoBox(35.6, 24.4, 1.2, 1.4, 0, 7, PALETTE.deskBirch);
  pb.drawIsoBox(35.9, 24.7, 0.5, 0.55, 7, 1, PALETTE.creamMetal);

  // Water cooler with an inverted jug, drip tray and twin taps.
  pb.drawIsoBox(32.6, 23.2, 0.86, 0.8, 0, 17, PALETTE.creamMetal);
  pb.drawIsoBox(32.7, 23.98, 0.66, 0.18, 7, 1, PALETTE.charcoalMetal);
  pb.drawIsoBox(32.8, 24, 0.12, 0.14, 11, 2, PALETTE.sofaTeal);
  pb.drawIsoBox(33.1, 24, 0.12, 0.14, 11, 2, PALETTE.charcoalMetal);
  pb.drawIsoBox(32.88, 23.45, 0.3, 0.3, 17, 2, PALETTE.sofaTeal);
  pb.drawIsoBox(32.7, 23.3, 0.66, 0.6, 19, 9, PALETTE.sofaTeal);

  // Break Room Glass Beverage Fridge stocked with colorful soda cans inside
  pb.drawIsoBox(38.0, 16.8, 1.1, 1.3, 0, 34, PALETTE.creamMetal);
  pb.fillIsoFrontLeftFace(38.15, 18.12, 0.8, 6, 24, (_px, _py, u, hr) => {
    if (hr > 0.74 && hr < 0.79) return PALETTE.paperWhite;
    if (hr > 0.4 && hr < 0.45) return PALETTE.paperWhite;
    if (hr > 0.14 && hr < 0.36 && u > 0.15 && u < 0.85) {
      const can = Math.floor(u * 6);
      if ((u * 6) % 1 > 0.82) return PALETTE.glassPane;
      return can % 3 === 0 ? PALETTE.screenCoral : can % 3 === 1 ? PALETTE.screenAmber : PALETTE.screenMint;
    }
    if (hr > 0.48 && hr < 0.7 && u > 0.15 && u < 0.85) {
      const can = Math.floor(u * 5);
      if ((u * 5) % 1 > 0.82) return PALETTE.glassPane;
      return can % 2 === 0 ? PALETTE.screenGlowA : PALETTE.stickyPink;
    }
    return PALETTE.glassPane;
  });

  pb.setDepthMode(false);
}

function drawSofaStatic(pb, i0, j0, w, d, ramp, facing) {
  pb.drawIsoBox(i0, j0, w, d, 2, 7, ramp);
  if (facing === 'east') {
    pb.drawIsoBox(i0, j0, 0.28, d, 9, 10, ramp);
  } else {
    pb.drawIsoBox(i0 + w - 0.28, j0, 0.28, d, 9, 10, ramp);
  }
  pb.drawIsoBox(i0, j0, w, 0.24, 9, 5, ramp);
  pb.drawIsoBox(i0, j0 + d - 0.24, w, 0.24, 9, 5, ramp);
  pb.drawIsoBox(i0 + 0.32, j0 + 0.4, 0.3, 0.45, 9, 5, PALETTE.cushionCoral);
}

// ============================================================================
// BACK-WALL DATA MARQUEE + 2x ISOMETRIC 4x6 BITMAP FONT
// ============================================================================

const FONT_4X6 = {
  A: [0b0110, 0b1001, 0b1111, 0b1001, 0b1001, 0b0000],
  B: [0b1110, 0b1001, 0b1110, 0b1001, 0b1110, 0b0000],
  C: [0b0111, 0b1000, 0b1000, 0b1000, 0b0111, 0b0000],
  D: [0b1110, 0b1001, 0b1001, 0b1001, 0b1110, 0b0000],
  E: [0b1111, 0b1000, 0b1110, 0b1000, 0b1111, 0b0000],
  F: [0b1111, 0b1000, 0b1110, 0b1000, 0b1000, 0b0000],
  G: [0b0111, 0b1000, 0b1011, 0b1001, 0b0111, 0b0000],
  H: [0b1001, 0b1001, 0b1111, 0b1001, 0b1001, 0b0000],
  I: [0b1110, 0b0100, 0b0100, 0b0100, 0b1110, 0b0000],
  J: [0b0011, 0b0001, 0b0001, 0b1001, 0b0110, 0b0000],
  K: [0b1001, 0b1010, 0b1100, 0b1010, 0b1001, 0b0000],
  L: [0b1000, 0b1000, 0b1000, 0b1000, 0b1111, 0b0000],
  M: [0b1001, 0b1111, 0b1111, 0b1001, 0b1001, 0b0000],
  N: [0b1001, 0b1101, 0b1011, 0b1001, 0b1001, 0b0000],
  O: [0b0110, 0b1001, 0b1001, 0b1001, 0b0110, 0b0000],
  P: [0b1110, 0b1001, 0b1110, 0b1000, 0b1000, 0b0000],
  Q: [0b0110, 0b1001, 0b1001, 0b1010, 0b0101, 0b0000],
  R: [0b1110, 0b1001, 0b1110, 0b1010, 0b1001, 0b0000],
  S: [0b0111, 0b1000, 0b0110, 0b0001, 0b1110, 0b0000],
  T: [0b1111, 0b0100, 0b0100, 0b0100, 0b0100, 0b0000],
  U: [0b1001, 0b1001, 0b1001, 0b1001, 0b0110, 0b0000],
  V: [0b1001, 0b1001, 0b1001, 0b0110, 0b0110, 0b0000],
  W: [0b1001, 0b1001, 0b1111, 0b1111, 0b1001, 0b0000],
  X: [0b1001, 0b0110, 0b0110, 0b0110, 0b1001, 0b0000],
  Y: [0b1001, 0b1001, 0b0110, 0b0100, 0b0100, 0b0000],
  Z: [0b1111, 0b0010, 0b0100, 0b1000, 0b1111, 0b0000],
  0: [0b0110, 0b1011, 0b1101, 0b1001, 0b0110, 0b0000],
  1: [0b0100, 0b1100, 0b0100, 0b0100, 0b1110, 0b0000],
  2: [0b1110, 0b0001, 0b0110, 0b1000, 0b1111, 0b0000],
  3: [0b1110, 0b0001, 0b0110, 0b0001, 0b1110, 0b0000],
  4: [0b1001, 0b1001, 0b1111, 0b0001, 0b0001, 0b0000],
  5: [0b1111, 0b1000, 0b1110, 0b0001, 0b1110, 0b0000],
  6: [0b0111, 0b1000, 0b1110, 0b1001, 0b0110, 0b0000],
  7: [0b1111, 0b0001, 0b0010, 0b0100, 0b0100, 0b0000],
  8: [0b0110, 0b1001, 0b0110, 0b1001, 0b0110, 0b0000],
  9: [0b0110, 0b1001, 0b0111, 0b0001, 0b1110, 0b0000],
  ':': [0b0000, 0b0100, 0b0000, 0b0100, 0b0000, 0b0000],
  '.': [0b0000, 0b0000, 0b0000, 0b0000, 0b0100, 0b0000],
  ',': [0b0000, 0b0000, 0b0000, 0b0100, 0b1000, 0b0000],
  '-': [0b0000, 0b0000, 0b1110, 0b0000, 0b0000, 0b0000],
  '+': [0b0000, 0b0100, 0b1110, 0b0100, 0b0000, 0b0000],
  '/': [0b0001, 0b0010, 0b0100, 0b1000, 0b0000, 0b0000],
  '%': [0b1001, 0b0010, 0b0100, 0b1001, 0b0000, 0b0000],
  '!': [0b0100, 0b0100, 0b0100, 0b0000, 0b0100, 0b0000],
  '?': [0b1110, 0b0001, 0b0110, 0b0000, 0b0100, 0b0000],
  $: [0b0111, 0b1100, 0b0110, 0b0011, 0b1110, 0b0000],
  '#': [0b1010, 0b1111, 0b1010, 0b1111, 0b1010, 0b0000],
  '>': [0b1000, 0b0100, 0b0010, 0b0100, 0b1000, 0b0000],
  '·': [0b0000, 0b0000, 0b0100, 0b0000, 0b0000, 0b0000],
  '|': [0b0100, 0b0100, 0b0100, 0b0100, 0b0100, 0b0000],
  '(': [0b0010, 0b0100, 0b0100, 0b0100, 0b0010, 0b0000],
  ')': [0b0100, 0b0010, 0b0010, 0b0010, 0b0100, 0b0000],
  ' ': [0b0000, 0b0000, 0b0000, 0b0000, 0b0000, 0b0000],
};

function drawIsoMarqueeText(
  pb,
  originX,
  originY,
  text,
  color,
  startPx,
  maxWidthPx,
  scrollOffsetPx = 0,
  depth = 12,
  pxScale = WORLD_SCALE
) {
  const str = String(text ?? '').toUpperCase();
  const minX = originX + startPx;
  const maxX = originX + startPx + maxWidthPx;

  let cursorX = minX - Math.round(scrollOffsetPx);
  for (let idx = 0; idx < str.length; idx++) {
    const ch = str[idx];
    const glyph = FONT_4X6[ch] ?? FONT_4X6[' '];
    for (let col = 0; col < 4; col++) {
      const gx = cursorX + col * pxScale;
      if (gx < minX || gx + pxScale > maxX) continue;
      const slopeY = Math.round((gx - originX) * 0.5);
      const mask = 1 << (3 - col);
      for (let row = 0; row < 5; row++) {
        if (glyph[row] & mask) {
          pb.fillRect(gx, originY + slopeY + row * pxScale, pxScale, pxScale, color);
        }
      }
    }
    cursorX += 5 * pxScale;
  }
}

function drawBackWallMarqueeStatic(pb, wc) {
  const i0 = 8.2;
  const w = 14.8;
  const jFront = 0.46;
  const zBottom = 36;
  const hPx = 44;
  const marqueeDepth = i0 + w * 0.5 + jFront;

  pb.setDepthMode(true, marqueeDepth, marqueeDepth);
  for (const bi of [9.6, 15.6, 21.6]) {
    pb.drawIsoBox(bi - 0.25, 0.02, 0.5, 0.2, zBottom + 8, 28, PALETTE.charcoalMetal, { depth: marqueeDepth });
  }
  pb.drawIsoBox(i0, 0.06, w, 0.4, zBottom, hPx, PALETTE.deskWalnut, { depth: marqueeDepth });

  // Bake blank matte backlit slate + brass trim so idle frames skip full marquee rasterization
  const trimBrass = PALETTE.brass.topHi;
  const trimBrassDark = PALETTE.brass.left;
  pb.fillIsoFrontLeftFace(i0 + 0.18, jFront + 0.02, w - 0.36, zBottom + 3, hPx - 6, (_px, py, u, hr) => {
    if (u < 0.014 || u > 0.986 || hr < 0.045 || hr > 0.955) return trimBrassDark;
    if (u < 0.025 || u > 0.975 || hr < 0.085 || hr > 0.915) return trimBrass;
    if (Math.abs(u * 1.4 + hr - 1.2) < 0.042) return MARQUEE_SHEEN;
    return (py % 3 === 0) ? MARQUEE_GRID : MARQUEE_DARK;
  });

  const glowCenter = gridToScreen(i0 + w * 0.5, jFront + 0.1, zBottom + 18);
  const gxLim = Math.round(180 * SCALE_REF);
  const gyLim = Math.round(28 * SCALE_REF);
  for (let dy = -gyLim; dy <= gyLim; dy++) {
    const ny2 = (dy / gyLim) * (dy / gyLim);
    for (let dx = -gxLim; dx <= gxLim; dx++) {
      const d2 = (dx / gxLim) * (dx / gxLim) + ny2;
      if (d2 < 1) {
        pb.addGlowPixel(glowCenter.x + dx, glowCenter.y + dy, PALETTE.lampGlow, 0.036 * wc.lampBoost * (1 - Math.sqrt(d2)));
      }
    }
  }
  pb.setDepthMode(false);
}

/**
 * Grand studio marquee mounted on the 1st-story back wall beneath the 2nd-story glass loft (i = 8.2..23.0, j = 0.46, z = 36..80).
 * Renders cleanly blank matte backlit slate when `marqueeData` is null/empty,
 * or renders custom data whenever `scene.setMarquee(data)` supplies text or metrics.
 */
export function drawBackWallMarquee(pb, marqueeData, timeSec, weather, includeStatic = true) {
  const wc = getWeatherColors(weather);
  const s = SCALE_REF;
  const i0 = 8.2;
  const w = 14.8;
  const jFront = 0.46;
  const zBottom = 36;
  const hPx = 44;
  const marqueeDepth = i0 + w * 0.5 + jFront;

  if (includeStatic) {
    drawBackWallMarqueeStatic(pb, wc);
  }

  pb.setDepthMode(true, marqueeDepth, marqueeDepth);

  const trimBrass = PALETTE.brass.topHi;
  const trimBrassDark = PALETTE.brass.left;

  const hasContent = Boolean(
    marqueeData &&
      (marqueeData.title ||
        marqueeData.subtitle ||
        marqueeData.ticker ||
        (Array.isArray(marqueeData.metrics) && marqueeData.metrics.length > 0) ||
        (Array.isArray(marqueeData.lines) && marqueeData.lines.length > 0))
  );

  const themeKey = marqueeData?.theme ?? 'amber';
  const accentPrimary =
    themeKey === 'mint'
      ? PALETTE.screenMint
      : themeKey === 'coral'
        ? PALETTE.screenCoral
        : themeKey === 'cyan'
          ? PALETTE.screenGlowA
          : PALETTE.screenAmber;

  if (hasContent) {
    pb.fillIsoFrontLeftFace(i0 + 0.18, jFront + 0.02, w - 0.36, zBottom + 3, hPx - 6, (_px, py, u, hr) => {
      if (u < 0.014 || u > 0.986 || hr < 0.045 || hr > 0.955) return trimBrassDark;
      if (u < 0.025 || u > 0.975 || hr < 0.085 || hr > 0.915) return trimBrass;
      if (Math.abs(hr - 0.67) < 0.024 || Math.abs(hr - 0.34) < 0.024) {
        return MARQUEE_DIVIDER;
      }
      return (py % 3 === 0) ? MARQUEE_GRID : MARQUEE_DARK;
    });
  }

  // 52 chasing theater bulbs along top & bottom marquee borders
  const topLeft = gridToScreen(i0 + 0.25, jFront + 0.04, zBottom + hPx - 2);
  const topRight = gridToScreen(i0 + w - 0.25, jFront + 0.04, zBottom + hPx - 2);
  const botLeft = gridToScreen(i0 + 0.25, jFront + 0.04, zBottom + 2);
  const bulbCount = 52;
  for (let b = 0; b <= bulbCount; b++) {
    const t = b / bulbCount;
    const bx = Math.round(topLeft.x + (topRight.x - topLeft.x) * t);
    const byTop = Math.round(topLeft.y + (topRight.y - topLeft.y) * t);
    const byBot = Math.round(botLeft.y + (topRight.y - topLeft.y) * t);
    const lit = (Math.floor(timeSec * 4.5) + b) % 3 === 0;
    const bulbCol = lit ? PALETTE.lampCore : PALETTE.brass.left;
    pb.fillRoundedRect(bx - 1 * s, byTop - 1 * s, 2.2 * s, 2.2 * s, 1, bulbCol);
    pb.fillRoundedRect(bx - 1 * s, byBot - 1 * s, 2.2 * s, 2.2 * s, 1, bulbCol);
    if (lit) {
      pb.addGlowPixel(bx, byTop - Math.round(2 * s), PALETTE.lampGlow, 0.14 * wc.lampBoost);
      pb.addGlowPixel(bx, byBot + Math.round(2 * s), PALETTE.lampGlow, 0.14 * wc.lampBoost);
    }
  }

  if (hasContent) {
    const screenTopLeft = gridToScreen(i0 + 0.5, jFront + 0.04, zBottom + hPx - 7);
    const screenTopRight = gridToScreen(i0 + w - 0.5, jFront + 0.04, zBottom + hPx - 7);
    const screenWidth = Math.max(210, screenTopRight.x - screenTopLeft.x);

    const title = marqueeData.title ?? '';
    const subtitle = marqueeData.subtitle ?? '';
    const metrics = marqueeData.metrics ?? [];
    const customLines = marqueeData.lines;
    const row1Off = Math.round(24 * s);
    const row2Off = Math.round(48 * s);

    if (title) {
      drawIsoMarqueeText(
        pb,
        screenTopLeft.x,
        screenTopLeft.y,
        title,
        accentPrimary,
        0,
        Math.floor(screenWidth * 0.6),
        0,
        marqueeDepth
      );
    }
    if (subtitle) {
      const subWidth = subtitle.length * 5 * WORLD_SCALE;
      drawIsoMarqueeText(
        pb,
        screenTopLeft.x,
        screenTopLeft.y,
        subtitle,
        PALETTE.paperWhite,
        Math.max(0, screenWidth - subWidth),
        subWidth,
        0,
        marqueeDepth
      );
    }

    if (Array.isArray(customLines) && customLines.length > 0) {
      drawIsoMarqueeText(pb, screenTopLeft.x, screenTopLeft.y + row1Off, customLines[0], PALETTE.screenGlowB, 0, screenWidth, 0, marqueeDepth);
      if (customLines[1]) {
        drawIsoMarqueeText(pb, screenTopLeft.x, screenTopLeft.y + row2Off, customLines[1], PALETTE.paperWhite, 0, screenWidth, 0, marqueeDepth);
      }
    } else {
      const slots = metrics.slice(0, 4);
      const colSpan = Math.floor(screenWidth / Math.max(1, slots.length));
      slots.forEach((m, idx) => {
        const colColor =
          m.color === 'mint'
            ? PALETTE.screenMint
            : m.color === 'coral'
              ? PALETTE.screenCoral
              : m.color === 'cyan'
                ? PALETTE.screenGlowA
                : accentPrimary;
        const cellText = `${m.label}:${m.value}`;
        drawIsoMarqueeText(pb, screenTopLeft.x, screenTopLeft.y + row1Off, cellText, colColor, idx * colSpan, colSpan - Math.round(8 * s), 0, marqueeDepth);
      });

      if (marqueeData.ticker) {
        const ticker = String(marqueeData.ticker);
        const padded = `${ticker}   ·   ${ticker}   ·   `;
        const loopPx = Math.max(1, (ticker.length + 7) * 5 * WORLD_SCALE);
        const scrollPx = (timeSec * 26 * WORLD_SCALE) % loopPx;
        drawIsoMarqueeText(pb, screenTopLeft.x, screenTopLeft.y + row2Off, padded, PALETTE.paperWhite, 0, screenWidth, scrollPx, marqueeDepth);
      }
    }
  }

  pb.setDepthMode(false);
}

function drawVoiceRecordingBoothStatic(pb, wc) {
  const bi = 15.6;
  const bj = 25.0;
  const bw = 3.2;
  const bd = 2.8;
  const boothCenterDepth = bi + bw * 0.5 + (bj + bd * 0.5);

  pb.setDepthMode(true);

  pb.drawIsoBox(bi, bj, bw, bd, 0, 2, PALETTE.charcoalMetal);
  pb.fillIsoParallelogram(bi + 0.24, bj + 0.24, bw - 0.48, bd - 0.48, 2, (_px, py, u, v) => {
    const edge = Math.min(u, 1 - u, v, 1 - v);
    if (edge < 0.05) return PALETTE.outlineSoft;
    if (edge < 0.12) return PALETTE.rugGold;
    return (py % 3 === 0) ? PALETTE.rugTerraDark : PALETTE.rugTerra;
  });

  pb.drawIsoBox(bi, bj, 0.22, bd, 2, 36, PALETTE.deskWalnut);
  pb.drawIsoBox(bi + 0.22, bj, bw - 0.22, 0.22, 2, 36, PALETTE.deskWalnut);

  const foamTeal = PALETTE.sofaTeal.left;
  pb.fillIsoFrontLeftFace(bi + 0.24, bj + 0.23, bw - 0.48, 4, 32, (_px, py, u, hr) => {
    const wx = Math.floor(u * 16);
    const wy = Math.floor(hr * 8);
    if ((u * 16) % 1 < 0.12 || (hr * 8) % 1 < 0.12) return PALETTE.charcoalMetal.outline;
    if ((wx + wy) % 5 === 0) return foamTeal;
    return (py % 3 === 0) ? FOAM_A : FOAM_B;
  });
  pb.fillIsoFrontRightFace(bi + 0.23, bj + 0.24, bd - 0.48, 4, 32, (_px, py, v, hr) => {
    const wx = Math.floor(v * 14);
    const wy = Math.floor(hr * 8);
    if ((v * 14) % 1 < 0.12 || (hr * 8) % 1 < 0.12) return PALETTE.charcoalMetal.outline;
    if ((wx + wy) % 4 === 0) return foamTeal;
    return (py % 3 === 0) ? FOAM_B : FOAM_A;
  });

  pb.drawIsoBox(bi + 0.24, bj + 0.24, 0.36, 0.36, 2, 34, PALETTE.charcoalMetal);

  const floorDepth = boothCenterDepth - 0.25;
  pb.currentDepth = floorDepth;

  pb.drawIsoBox(16.5, 25.85, 0.45, 0.45, 2, 1, PALETTE.charcoalMetal, { depth: floorDepth });
  pb.drawIsoBox(16.67, 26.02, 0.12, 0.12, 3, 10, PALETTE.creamMetal, { depth: floorDepth });
  pb.drawIsoBox(16.47, 25.82, 0.52, 0.52, 13, 3, PALETTE.cushionCoral, { depth: floorDepth });

  pb.drawIsoBox(16.85, 26.68, 0.38, 0.38, 2, 1, PALETTE.charcoalMetal, { depth: floorDepth });
  pb.drawIsoBox(16.99, 26.82, 0.1, 0.1, 3, 14, PALETTE.charcoalMetal, { depth: floorDepth });
  pb.drawIsoBox(16.81, 26.66, 0.48, 0.55, 17, 2, PALETTE.deskSlate, { depth: floorDepth });
  pb.drawIsoBox(16.87, 26.72, 0.36, 0.42, 19, 1, PALETTE.paperWhite, { depth: floorDepth });

  pb.drawIsoBox(bi + 1.45, bj + bd - 0.22, 0.42, 0.42, 2, 1, PALETTE.charcoalMetal, { depth: floorDepth });
  const s = SCALE_REF;
  const micBase = gridToScreen(17.66, 26.36, 3);
  const micArm = gridToScreen(17.66, 26.36, 25);
  const micTip = gridToScreen(17.25, 26.22, 22);
  pb.currentDepth = floorDepth;
  pb.drawLine(micBase.x, micBase.y, micArm.x, micArm.y, PALETTE.charcoalMetal.outline);
  pb.drawLine(micBase.x + 2 * s, micBase.y, micArm.x + 2 * s, micArm.y, PALETTE.paperWhite);
  pb.drawCapsuleLine(micArm.x, micArm.y, micTip.x, micTip.y, 1.2, PALETTE.brass.topHi);
  pb.fillRoundedRect(micTip.x - 4 * s, micTip.y - 6 * s, 8 * s, 10 * s, 2 * s, PALETTE.outline);
  pb.fillRoundedRect(micTip.x - 3 * s, micTip.y - 5 * s, 6 * s, 8 * s, s, PALETTE.creamMetal.topHi);
  pb.fillRect(micTip.x - 3 * s, micTip.y - 4 * s, 6 * s, 3 * s, PALETTE.brass.topHi);
  pb.fillRect(micTip.x - s, micTip.y + 2 * s, 2 * s, 2 * s, PALETTE.screenCoral);
  pb.fillEllipse(micTip.x - 6 * s, micTip.y, 4 * s, 4 * s, PALETTE.charcoalMetal.outline);
  pb.fillEllipse(micTip.x - 6 * s, micTip.y, 2 * s, 2 * s, PALETTE.charcoalMetal.topHi);
  const hp = gridToScreen(17.66, 26.36, 15);
  pb.fillRoundedRect(hp.x + 2 * s, hp.y - 2 * s, 6 * s, 6 * s, s, PALETTE.outline);
  pb.fillRect(hp.x + 3 * s, hp.y - s, 4 * s, 4 * s, PALETTE.screenCoral);

  const intGlow = gridToScreen(17.2, 26.3, 14);
  const gDy = Math.round(28 * s);
  const gDx = Math.round(32 * s);
  for (let dy = -Math.round(24 * s); dy <= gDy; dy++) {
    const ny2 = (dy / gDy) * (dy / gDy);
    for (let dx = -gDx; dx <= gDx; dx++) {
      const d2 = (dx / gDx) * (dx / gDx) + ny2;
      if (d2 < 1) {
        pb.addGlowPixel(intGlow.x + dx, intGlow.y + dy, PALETTE.lampGlow, 0.12 * wc.lampBoost * (1 - Math.sqrt(d2)));
      }
    }
  }

  pb.drawIsoBox(bi, bj + bd - 0.22, bw, 0.22, 2, 9, PALETTE.deskWalnut);
  pb.drawIsoBox(bi + bw - 0.22, bj, 0.22, bd - 0.22, 2, 9, PALETTE.deskWalnut);

  pb.drawIsoBox(bi, bj + bd - 0.22, 0.22, 0.22, 11, 27, PALETTE.deskWalnut);
  pb.drawIsoBox(bi + 1.4, bj + bd - 0.22, 0.18, 0.22, 11, 27, PALETTE.deskWalnut);
  pb.drawIsoBox(bi + bw - 0.22, bj + bd - 0.22, 0.22, 0.22, 11, 27, PALETTE.deskWalnut);
  pb.drawIsoBox(bi + bw - 0.22, bj + bd * 0.5, 0.22, 0.18, 11, 27, PALETTE.deskWalnut);
  pb.drawIsoBox(bi + bw - 0.22, bj, 0.22, 0.22, 11, 27, PALETTE.deskWalnut);

  const handleP = gridToScreen(bi + 1.28, bj + bd + 0.02, 18);
  pb.currentDepth = bi + 1.3 + (bj + bd);
  pb.fillRoundedRect(handleP.x - 2 * s, handleP.y - 4 * s, 4 * s, 8 * s, 1, PALETTE.brass.outline);
  pb.fillRect(handleP.x - s, handleP.y - 3 * s, 2 * s, 6 * s, PALETTE.brass.topHi);

  const glassCol = PALETTE.glassHighlight;
  const glassTint = PALETTE.glassPane;
  pb.fillIsoFrontLeftFace(bi + 0.22, bj + bd - 0.02, 1.18, 11, 27, (px, py, u, hr) => {
    const diag = Math.abs(u + hr * 0.7 - 0.85) < 0.07;
    pb.blendPixel(px, py, diag ? glassCol : glassTint, diag ? 0.36 : 0.2);
    const ix = py * pb.width + px;
    if (ix >= 0 && ix < pb.depthBuf.length) {
      pb.depthBuf[ix] = Math.max(pb.depthBuf[ix], bi + 0.22 + u * 1.18 + (bj + bd));
    }
    return null;
  });
  pb.fillIsoFrontLeftFace(bi + 1.58, bj + bd - 0.02, bw - 1.8, 11, 27, (px, py, u, hr) => {
    const diag = Math.abs(u + hr * 0.7 - 0.95) < 0.07;
    pb.blendPixel(px, py, diag ? glassCol : glassTint, diag ? 0.36 : 0.2);
    const ix = py * pb.width + px;
    if (ix >= 0 && ix < pb.depthBuf.length) {
      pb.depthBuf[ix] = Math.max(pb.depthBuf[ix], bi + 1.58 + u * (bw - 1.8) + (bj + bd));
    }
    return null;
  });
  pb.fillIsoFrontRightFace(bi + bw - 0.02, bj + 0.22, bd - 0.44, 11, 27, (px, py, v, hr) => {
    if (Math.abs(v - 0.5) < 0.05) return PALETTE.charcoalMetal.right;
    const diag = Math.abs(v + hr * 0.7 - 0.9) < 0.07;
    pb.blendPixel(px, py, diag ? glassCol : glassTint, diag ? 0.32 : 0.18);
    const ix = py * pb.width + px;
    if (ix >= 0 && ix < pb.depthBuf.length) {
      pb.depthBuf[ix] = Math.max(pb.depthBuf[ix], bi + bw + (bj + 0.22 + v * (bd - 0.44)));
    }
    return null;
  });

  pb.drawIsoBox(bi - 0.06, bj - 0.06, bw + 0.12, bd + 0.12, 38, 5, PALETTE.deskWalnut);
  pb.fillIsoParallelogram(bi + 0.2, bj + 0.2, bw - 0.4, bd - 0.4, 43, (_px, _py, u, v) => {
    const seam = (u * 4) % 1 < 0.06 || (v * 4) % 1 < 0.06;
    if (seam) return PALETTE.charcoalMetal.outline;
    return PALETTE.charcoalMetal.top;
  });

  const onAirDepth = bi + bw + bj + bd;
  pb.drawIsoBox(bi + 0.35, bj + bd - 0.04, 1.35, 0.18, 39, 6, PALETTE.charcoalMetal, { depth: onAirDepth });
  pb.setDepthMode(false);
}

const ON_AIR_LIT = hexToRgb('#d93b34');
const ON_AIR_DIM = hexToRgb('#592020');

/**
 * Soundproof acoustic glass-front Voice Recording Booth in Studio (i = 15.6..18.8, j = 25.0..27.8, z = 0..44).
 */
export function drawVoiceRecordingBooth(pb, timeSec, weather, includeStatic = true) {
  const wc = getWeatherColors(weather);
  const bi = 15.6;
  const bj = 25.0;
  const bw = 3.2;
  const bd = 2.8;

  if (includeStatic) {
    drawVoiceRecordingBoothStatic(pb, wc);
  }

  const s = SCALE_REF;
  const onAirDepth = bi + bw + bj + bd;
  pb.setDepthMode(true, onAirDepth, onAirDepth);
  const onAirLit = Math.sin(timeSec * 2.4) > -0.35;
  const onAirBg = onAirLit ? ON_AIR_LIT : ON_AIR_DIM;
  pb.fillIsoFrontLeftFace(bi + 0.38, bj + bd + 0.15, 1.29, 40, 4, (_px, _py, u, hr) => {
    if (hr < 0.14 || hr > 0.86 || u < 0.04 || u > 0.96) return PALETTE.charcoalMetal.outline;
    return onAirBg;
  });
  const signOrigin = gridToScreen(bi + 0.43, bj + bd + 0.16, 43.3);
  drawIsoMarqueeText(pb, signOrigin.x, signOrigin.y, 'ON AIR', onAirLit ? PALETTE.paperWhite : PALETTE.paperShade, 0, 60, 0, onAirDepth, 2);

  if (onAirLit) {
    const signCenter = gridToScreen(bi + 1.0, bj + bd + 0.16, 42);
    const sDx = Math.round(24 * s);
    const sDy = Math.round(12 * s);
    for (let dy = -sDy; dy <= sDy; dy++) {
      const ny2 = (dy / sDy) * (dy / sDy);
      for (let dx = -sDx; dx <= sDx; dx++) {
        const d2 = (dx / sDx) * (dx / sDx) + ny2;
        if (d2 < 1) {
          pb.addGlowPixel(signCenter.x + dx, signCenter.y + dy, PALETTE.screenCoral, 0.2 * wc.lampBoost * (1 - Math.sqrt(d2)));
        }
      }
    }
  }

  const vuP = gridToScreen(bi + bw - 0.02, bj + bd - 0.35, 22);
  pb.fillRoundedRect(vuP.x - 4 * s, vuP.y - 12 * s, 8 * s, 16 * s, 1, PALETTE.outline);
  pb.fillRect(vuP.x - 3 * s, vuP.y - 11 * s, 6 * s, 14 * s, PALETTE.screenDark);
  const vuLevel = Math.floor(3 + Math.abs(Math.sin(timeSec * 8.4)) * 7.5);
  for (let l = 0; l < vuLevel; l++) {
    const col = l >= 7 ? PALETTE.screenCoral : l >= 4 ? PALETTE.screenAmber : PALETTE.screenMint;
    pb.fillRect(vuP.x - 2 * s, vuP.y - l * 1.3 * s, 4 * s, Math.max(1, Math.round(s)), col);
  }

  pb.setDepthMode(false);
}
