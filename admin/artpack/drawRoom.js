import {
  GRID_COLS,
  GRID_ROWS,
  LOGICAL_HEIGHT,
  LOGICAL_WIDTH,
  SLAB_HEIGHT,
  WALL_HEIGHT,
  gridToScreen,
} from './isoMath.js';
import { PALETTE, getWeatherColors, hexToRgb, mixRgb } from './palette.js';

const WALL_THICK = 0.26;

export const STUDIO_WINDOWS = [
  { j0: 1.8, j1: 6.0, z0: 32, z1: 104, seed: 0 },
  { j0: 7.8, j1: 11.8, z0: 32, z1: 104, seed: 1 },
  { j0: 17.6, j1: 21.8, z0: 32, z1: 104, seed: 2 },
  { j0: 23.6, j1: 27.8, z0: 32, z1: 104, seed: 3 },
];

const CLOCK_POSITIONS = [
  { i: 28.4, j: 0.14, z: 90 },
  { i: 35.0, j: 0.08, z: 90 },
];

const SCONCE_POSITIONS = [
  { i: 7.1, j: 0.1, z: 72 },
  { i: 23.8, j: 0.1, z: 72 },
  { i: 27.5, j: 0.1, z: 72 },
  { i: 38.9, j: 0.1, z: 72 },
];

/**
 * Renders the deeply shaded, high-detail static 40x30 building shell into `pb` for 1-time caching per weather:
 * - Warm radial backdrop vignette
 * - Detailed wood grain, inlaid lobby stone, herringbone walnut, shipping dock markings, and cozy rugs
 * - Architectural wall-to-floor ambient occlusion & directional cast shadows from partitions & shelving
 * - Tall 124px back walls with multi-tone brick pilasters, wainscoting bevels, detailed posters, Pantone board, library ladder
 * - Baked warm wall sconce pools, ceiling light pools, and dramatic window mullion sunbeams!
 */
export function drawStaticBuildingShell(pb, weather) {
  const wc = getWeatherColors(weather);

  // 1. Rich warm backdrop with subtle radial depth
  pb.fillRectDithered(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT, PALETTE.bgDeep, PALETTE.bgWarm);

  // 2. Floor & 6 department treatments + architectural AO near walls & partitions
  drawBuildingFloorAndSlab(pb);

  // 3. Cozy rugs (Center Circular Pocket Watch Logo Rug, Lobby runner, Management rug, Writers rug, Studio mat, Break Room cat rug)
  drawCenterLogoRug(pb);
  drawLobbyRunnerRug(pb);
  drawManagementRug(pb);
  drawWritersRug(pb);
  drawStudioFloorMat(pb);
  drawBreakRoomCatRug(pb);

  // 4. Tall back-left & back-right walls with rich plaster shading, brick pilasters, and art
  drawBackLeftWallStatic(pb);
  drawBackRightWallStatic(pb, weather);
  drawWallCaps(pb);

  // 5. Low glass-and-oak department partitions + heavy static fixtures
  drawDepartmentPartitions(pb);
  drawStaticDepartmentFixtures(pb);

  // 6. Apply atmospheric grade FIRST so warm indoor lights & sunbeams shine ON TOP of graded walls/floors!
  pb.applyAmbientGrade(wc.ambientTint, wc.ambientStrength);

  // 7. Dramatic window light shafts with mullion shadow bars (Sunny & Golden Hour)
  if (wc.sunbeamAlpha > 0) {
    drawWindowLightShafts(pb, wc.sunGlow, wc.sunbeamAlpha);
  }

  // 8. Warm glowing brass wall sconces & cozy department ambient light pools (stronger in Rain/Night!)
  drawStaticWarmLighting(pb, wc);
}

/**
 * Per-frame animated wall elements:
 * - Outdoor sky, drifting clouds, distant skyline lights, stars, and falling rain streaks
 * - Sweeping clock hands
 */
export function drawAnimatedWallDetails(pb, timeSec, weather) {
  for (const win of STUDIO_WINDOWS) {
    drawAnimatedWindow(pb, win, timeSec, weather);
  }
  for (const clk of CLOCK_POSITIONS) {
    drawClockHands(pb, clk.i, clk.j, clk.z, timeSec);
  }
}

function drawBuildingFloorAndSlab(pb) {
  pb.fillIsoParallelogram(0, 0, GRID_COLS, GRID_ROWS, 0, (px, py, u, v) => {
    const i = u * GRID_COLS;
    const j = v * GRID_ROWS;

    // Wall-to-floor ambient occlusion along back-left (i < 0.45) and back-right (j < 0.45)
    const wallAo = i < 0.45 || j < 0.45;
    // Slight partition floor shadow along j = 12.6..13.0 and j = 16.2..16.55
    // Slight partition floor shadow only where low dividers exist (clear around central rotunda plaza)
    const inCenterGap = i > 12.6 && i < 27.4;
    const partAo =
      (!inCenterGap && j > 12.65 && j < 13.05 && i > 5.4) ||
      (!inCenterGap && j > 16.2 && j < 16.6);

    let base;
    const distHub = Math.hypot(i - 20.0, j - 14.6);
    const inCenterHub = distHub <= 6.5;
    const inSpine = j >= 13.0 && j <= 16.0;
    const inCrossLeft = i >= 13.0 && i <= 16.0;
    const inCrossRightBack = j < 13.0 && i >= 27.0 && i <= 30.0;
    const inCrossRightFront = j > 16.0 && i >= 29.5 && i <= 31.5;

    if (inCenterHub) {
      // Custom-built circular atrium rotunda framing the Pocket Watch Studio rug
      const ang = Math.atan2(j - 14.6, i - 20.0);
      if (distHub > 6.32) {
        base = ((px + py) & 1) === 0 ? PALETTE.deskWalnut.left : PALETTE.deskWalnut.outline;
      } else if (distHub > 6.14) {
        base = ((px + py) & 1) === 0 ? PALETTE.rugGold : PALETTE.rugTerra;
      } else if (distHub > 5.96) {
        base = PALETTE.rugCream;
      } else if (Math.abs(Math.sin(ang * 4)) < 0.045 && distHub > 5.14) {
        base = PALETTE.rugGold;
      } else if (distHub > 5.06 && distHub <= 5.18) {
        base = PALETTE.lobbyInlay;
      } else {
        const ringSeg = Math.floor((ang + Math.PI) / (Math.PI / 4));
        const tileRing = Math.floor(distHub * 1.4);
        const radialCheck = (ringSeg + tileRing) & 1;
        const seam = Math.abs((distHub * 1.4) % 1) < 0.07;
        if (seam) {
          base = PALETTE.corridorTrim;
        } else {
          base = radialCheck === 0 ? PALETTE.corridorA : mixRgb(PALETTE.corridorB, PALETTE.lobbyInlay, 0.25);
          if (((px * 7 + py * 11) & 15) === 0) base = mixRgb(base, PALETTE.paperWhite, 0.16);
        }
      }
    } else if (inSpine || inCrossLeft || inCrossRightBack || inCrossRightFront) {
      const tileCheck = (Math.floor(i) + Math.floor(j)) & 1;
      const seam = i % 1 < 0.055 || j % 1 < 0.055;
      if (seam) {
        base = PALETTE.corridorTrim;
      } else if (inSpine && (Math.abs(j - 13.32) < 0.11 || Math.abs(j - 15.68) < 0.11)) {
        base = PALETTE.lobbyInlay;
      } else {
        base = tileCheck === 0 ? PALETTE.corridorA : PALETTE.corridorB;
        if (((px * 7 + py * 11) & 15) === 0) base = mixRgb(base, PALETTE.paperWhite, 0.16);
      }
    } else if (i < 13.0 && j < 13.0) {
      // Dept 1: Intake & Lobby
      if (i < 5.7 && j >= 5.0) {
        const check = (Math.floor(i * 1.5) + Math.floor(j * 1.5)) & 1;
        if (i > 5.42 || j < 5.26) base = PALETTE.lobbyInlay;
        else base = check === 0 ? PALETTE.lobbyStoneA : PALETTE.lobbyStoneB;
      } else {
        base = sampleOakPlanks(px, py, i, j, 0);
      }
    } else if (i >= 16.0 && i < 27.0 && j < 13.0) {
      // Dept 2: Records + Stock
      const plankIdx = Math.floor(j * 3);
      if ((j * 3) % 1 < 0.08) base = PALETTE.oakSeam;
      else {
        base = ((plankIdx + Math.floor(i)) & 1) === 0 ? PALETTE.recordsWoodA : PALETTE.recordsWoodB;
        if (((px + py * 3) & 7) === 0) base = mixRgb(base, PALETTE.oakSeam, 0.25);
      }
    } else if (i >= 30.0 && j < 13.0) {
      // Dept 3: Management
      const hx = Math.floor(i * 2);
      const hy = Math.floor(j * 2);
      if ((i * 2) % 1 < 0.06 || (j * 2) % 1 < 0.06) base = PALETTE.slab.left;
      else base = ((hx + hy) & 1) === 0 ? PALETTE.mgmtHerringA : PALETTE.mgmtHerringB;
    } else if (i < 13.0 && j > 16.0) {
      // Dept 4: Writers Room
      base = sampleOakPlanks(px, py, i, j, 1);
    } else if (i >= 16.0 && i < 29.5 && j > 16.0) {
      // Dept 5: Studio + Shipping
      if (i >= 25.0) {
        if (i < 25.25) base = PALETTE.shippingStripe;
        else if (i % 2 < 0.06 || j % 2 < 0.06) base = PALETTE.charcoalMetal.left;
        else base = ((px + py) & 3) === 0 ? PALETTE.shippingSlabB : PALETTE.shippingSlabA;
      } else {
        base = sampleOakPlanks(px, py, i, j, 2);
      }
    } else {
      // Dept 6: Break Room
      const cx = Math.floor(i * 1.5);
      const cy = Math.floor(j * 1.5);
      if ((i * 1.5) % 1 < 0.06 || (j * 1.5) % 1 < 0.06) base = PALETTE.corridorTrim;
      else base = ((cx + cy) & 1) === 0 ? PALETTE.cafeTileA : PALETTE.cafeTileB;
    }

    // Apply soft dithered AO near walls and dividers
    if (wallAo && ((px + py) & 1) === 0) {
      base = mixRgb(base, PALETTE.warmAo, 0.38);
    } else if (partAo && ((px + py) & 1) === 0) {
      base = mixRgb(base, PALETTE.warmAo, 0.25);
    }

    // Subtle front-corner vignette falloff so center rooms feel warmly focused
    const edgeDist = Math.max(u - 0.88, v - 0.88);
    if (edgeDist > 0 && ((px + py) & 1) === 0) {
      base = mixRgb(base, PALETTE.warmAo, Math.min(0.32, edgeDist * 2.2));
    }

    return base;
  });

  // Cutaway floor slab with rich wood/concrete layers
  pb.fillIsoFrontLeftFace(0, GRID_ROWS, GRID_COLS, -SLAB_HEIGHT, SLAB_HEIGHT, (px, py, u, hr) => {
    if (hr > 0.88) return PALETTE.oakHighlight;
    if (hr > 0.76) return PALETTE.slab.top;
    if (hr > 0.56 && ((px + py) & 3) === 0) return PALETTE.slab.top;
    if (hr < 0.22 && ((px + py) & 1) === 0) return PALETTE.slab.right;
    // Vertical seam ticks every 4 tiles
    if ((u * 10) % 1 < 0.03) return PALETTE.slab.outline;
    return PALETTE.slab.left;
  });

  pb.fillIsoFrontRightFace(GRID_COLS, 0, GRID_ROWS, -SLAB_HEIGHT, SLAB_HEIGHT, (px, py, v, hr) => {
    if (hr > 0.88) return PALETTE.slab.left;
    if ((v * 8) % 1 < 0.03) return PALETTE.slab.outline;
    if (hr < 0.25 && ((px + py) & 1) === 0) return PALETTE.slab.outline;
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

function sampleOakPlanks(px, py, i, j, seed) {
  const plankIdx = Math.floor(j * 3.5);
  const plankFrac = j * 3.5 - plankIdx;
  const jointShift = ((plankIdx + seed) % 3) * 0.45;
  const lenPos = i * 0.65 + jointShift;
  const plankTile = Math.floor(lenPos);
  const endFrac = lenPos - plankTile;

  if (plankFrac < 0.08 || endFrac < 0.03) {
    return PALETTE.oakSeam;
  }
  const h = (plankIdx * 31 + plankTile * 17 + seed) & 7;
  let base = PALETTE.oakPlankB;
  if (h < 2) base = PALETTE.oakPlankA;
  else if (h === 3 || h === 4) base = PALETTE.oakPlankD;
  else if (h > 5) base = PALETTE.oakPlankC;

  // Nail dot at plank ends + subtle wood grain highlight
  if (endFrac < 0.08 && Math.abs(plankFrac - 0.5) < 0.14) {
    return PALETTE.oakSeam;
  }
  if (plankFrac < 0.2 && ((px + py) & 1) === 0) {
    base = mixRgb(base, PALETTE.oakHighlight, 0.34);
  }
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

function sampleBoldWordMask(word, lx, ly, startX, startY, gap, stepX = 2, stepY = 2) {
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

function sampleMiniStudioMask(lx, ly, startX, startY, advance = 10) {
  if (ly < startY || ly >= startY + 8) return false;
  const row = Math.floor(ly - startY);
  const word = 'STUDIO';
  for (let k = 0; k < word.length; k++) {
    const ch = word[k];
    const gx = Math.floor(lx - (startX + k * advance));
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
 * (ci=20.0, cj=14.6, R=5.0 -> ~226x113 px, ~1.6x original area) with true 1:1 crisp logo pixel art.
 */
function drawCenterLogoRug(pb) {
  const ci = 20.0;
  const cj = 14.6;
  const R = 5.0;
  const pad = 0.14;

  const fieldDark = hexToRgb('#17161d');
  const fieldWeave = hexToRgb('#201f28');
  const logoRed = hexToRgb('#ea2d25');
  const logoRedShade = hexToRgb('#cf241d');
  const logoWhite = hexToRgb('#f5f1ea');
  const logoWhiteShade = hexToRgb('#e2ddd4');

  pb.fillIsoParallelogram(ci - R - pad, cj - R - pad, R * 2 + pad * 2, R * 2 + pad * 2, 0, (px, py, u, v) => {
    const i = ci - R - pad + u * (R * 2 + pad * 2);
    const j = cj - R - pad + v * (R * 2 + pad * 2);
    const di = i - ci;
    const dj = j - cj;
    const dist = Math.hypot(di, dj);

    if (dist > R) return null;
    if (dist > R - 0.11) return PALETTE.outlineSoft;
    if (dist > R - 0.36) return ((px + py) & 1) === 0 ? PALETTE.rugGold : mixRgb(PALETTE.rugGold, PALETTE.rugCream, 0.45);
    if (dist > R - 0.48) return PALETTE.rugCream;
    if (dist > R - 0.64) return ((px + py) & 1) === 0 ? PALETTE.rugTerraDark : PALETTE.rugTerra;
    if (dist > R - 0.72) return PALETTE.outlineSoft;

    // Viewer-aligned isometric plane coords (left->right, top->bottom on the rug surface)
    const rx = (di - dj) * 0.7071;
    const ry = (di + dj) * 0.7071;

    // Map 1:1 to true screen-pixel density (148x54) so no glyph row/column is ever dropped
    const lx = (rx + 3.55) * (148 / 7.1);
    const ly = (ry + 2.45) * (54 / 4.9);

    let hitRed = false;
    let hitWhite = false;

    if (lx >= 0 && lx <= 148 && ly >= 0 && ly <= 54) {
      // Stopwatch icon (left half)
      if (lx <= 58) {
        const scx = 30.0;
        const scy = 30.5;

        // Top stem + T-crown button
        if (Math.abs(lx - scx) <= 2.3 && ly >= 6.5 && ly <= 14.2) hitRed = true;
        if (Math.abs(lx - scx) <= 6.2 && ly >= 3.8 && ly <= 7.2) hitRed = true;

        // Upper-right angled side pusher centered cleanly in upper-right dial gap (-45 deg)
        const pr = (lx - scx) * 0.7071 - (ly - scy) * 0.7071;
        const pt = (lx - scx) * 0.7071 + (ly - scy) * 0.7071;
        if (pr >= 18.8 && pr <= 22.8 && Math.abs(pt) <= 1.8) hitRed = true;
        if (pr >= 21.4 && pr <= 24.4 && Math.abs(pt) <= 3.6) hitRed = true;

        // Split red / white circular stopwatch ring with crisp negative-space gaps
        const sd = Math.hypot(lx - scx, ly - scy);
        if (sd >= 11.4 && sd <= 17.4) {
          const deg = Math.atan2(ly - scy, lx - scx) * (180 / Math.PI);
          if (deg >= -24 && deg <= 115) {
            hitWhite = true;
          } else if (deg >= 135 || deg <= -64) {
            hitRed = true;
          }
        }

        // Solid red right-pointing play triangle inside dial
        if (lx >= 24.5 && lx <= 39.5) {
          const frac = (lx - 24.5) / 15.0;
          const halfH = 8.4 * (1 - frac);
          if (Math.abs(ly - scy) <= halfH) {
            hitRed = true;
          }
        }
      } else {
        // Right side stacked crisp condensed typography: POCKET / WATCH / STUDIO
        if (sampleBoldWordMask('POCKET', lx, ly, 62.0, 5.0, 3.0, 2, 2)) {
          hitWhite = true;
        } else if (sampleBoldWordMask('WATCH', lx, ly, 66.5, 22.0, 3.0, 2, 2)) {
          hitWhite = true;
        } else if (sampleMiniStudioMask(lx, ly, 71.0, 39.0, 10.0)) {
          hitWhite = true;
        }
      }
    }

    if (hitRed) return ((px + py) & 1) === 0 ? logoRed : logoRedShade;
    if (hitWhite) return ((px + py) & 1) === 0 ? logoWhite : logoWhiteShade;

    // Tactile charcoal-velvet inner pile with subtle diagonal woven grain
    if (((px * 3 + py * 5) & 7) === 0) return hexToRgb('#131218');
    return ((px + py) & 1) === 0 ? fieldDark : fieldWeave;
  });
}

function drawLobbyRunnerRug(pb) {
  pb.fillIsoParallelogram(1.9, 8.2, 3.0, 4.0, 0, (px, py, u, v) => {
    const edge = Math.min(u, 1 - u, v, 1 - v);
    if (edge < 0.03) return PALETTE.outlineSoft;
    if (edge < 0.1) return PALETTE.rugGold;
    if (edge < 0.14) return PALETTE.rugCream;
    return ((px + py) & 1) === 0 ? PALETTE.rugTerra : PALETTE.rugTerraDark;
  });
}

function drawManagementRug(pb) {
  pb.fillIsoParallelogram(31.1, 5.6, 7.8, 6.2, 0, (px, py, u, v) => {
    const edge = Math.min(u, 1 - u, v, 1 - v);
    if (edge < 0.02) return PALETTE.outlineSoft;
    if (edge < 0.07) return PALETTE.rugGold;
    if (edge < 0.11) return PALETTE.rugCream;
    const diamond = Math.abs(u - 0.5) + Math.abs(v - 0.5);
    if (diamond > 0.28 && diamond < 0.32) return PALETTE.rugGold;
    return ((px + py) & 3) === 0 ? PALETTE.slab.left : PALETTE.rugNavy;
  });
}

function drawWritersRug(pb) {
  pb.fillIsoParallelogram(2.8, 21.6, 8.2, 2.5, 0, (px, py, u, v) => {
    const edge = Math.min(u, 1 - u, v, 1 - v);
    if (edge < 0.03) return PALETTE.outlineSoft;
    if (edge < 0.09) return PALETTE.rugCream;
    if (Math.abs(v - 0.5) < 0.08 && ((px + py) & 1) === 0) return PALETTE.rugGold;
    return ((px + py) & 1) === 0 ? PALETTE.rugSage : PALETTE.rugTeal;
  });
}

function drawStudioFloorMat(pb) {
  pb.fillIsoParallelogram(17.5, 23.2, 1.5, 1.4, 0, (px, py, u, v) => {
    const edge = Math.min(u, 1 - u, v, 1 - v);
    if (edge < 0.04) return PALETTE.outlineSoft;
    if (edge < 0.1) return PALETTE.rugGold;
    return ((px + py) & 3) === 0 ? PALETTE.charcoalMetal.left : PALETTE.rugNavy;
  });
}

function drawBreakRoomCatRug(pb) {
  const rI = 33.0;
  const rJ = 23.4;
  const rW = 5.4;
  const rD = 4.9;
  pb.fillIsoParallelogram(rI, rJ, rW, rD, 0, (px, py, u, v) => {
    const edge = Math.min(u, 1 - u, v, 1 - v);
    if (edge < 0.025) return PALETTE.outlineSoft;
    if (edge < 0.085) return ((px + py) & 1) === 0 ? PALETTE.rugCream : PALETTE.rugGold;
    if (edge < 0.13) return PALETTE.rugTerraDark;
    const diamond = Math.abs(u - 0.5) + Math.abs(v - 0.5);
    if (diamond < 0.17) return ((px + py) & 1) === 0 ? PALETTE.rugTeal : PALETTE.rugGold;
    if (diamond < 0.23) return PALETTE.rugCream;
    if (diamond > 0.36 && diamond < 0.4) return PALETTE.rugGold;
    return ((px + py) & 3) === 0 ? PALETTE.rugTerraDark : PALETTE.rugTerra;
  });

  for (let k = 0; k <= 18; k++) {
    const p1 = gridToScreen(rI + (k / 18) * rW, rJ + rD + 0.06, 0);
    pb.setPixel(p1.x, p1.y, PALETTE.rugCream);
    pb.setPixel(p1.x - 1, p1.y + 1, PALETTE.paperShade);
    const p2 = gridToScreen(rI + rW + 0.06, rJ + (k / 18) * rD, 0);
    pb.setPixel(p2.x, p2.y, PALETTE.rugCream);
    pb.setPixel(p2.x + 1, p2.y + 1, PALETTE.paperShade);
  }
}

/**
 * Dramatic diagonal sunlight shafts from the 4 tall windows with crisp mullion shadow bars!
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
      // Mullion shadow stripe across center of shaft
      if (Math.abs(v - 0.5) < 0.045) return null;
      const fadeU = Math.max(0, 1 - u * 0.88);
      const edgeV = Math.min(1, Math.min(v, 1 - v) * 4.2);
      const mask = fadeU * edgeV;
      if (mask > 0.1) {
        pb.setCheckerBlend(px, py, glowColor, alpha * mask, mask * 0.85);
      }
      return null;
    });
  }
}

/**
 * Warm brass wall sconces + cozy overhead pendant pools across all 6 departments.
 * Stronger in Rain/Night so the studio glows warmly against the dark weather!
 */
function drawStaticWarmLighting(pb, wc) {
  const boost = wc.lampBoost;

  // 1. Brass wall sconces on back-right wall (j = 0)
  for (const sc of SCONCE_POSITIONS) {
    const p = gridToScreen(sc.i, sc.j, sc.z);
    // Warm dithered halo on the plaster wall around the sconce
    for (let dy = -14; dy <= 18; dy++) {
      for (let dx = -16; dx <= 16; dx++) {
        const d = Math.hypot(dx / 16, dy / 16);
        if (d < 1 && ((p.x + dx + p.y + dy) & 1) === 0) {
          pb.addGlowPixel(p.x + dx, p.y + dy, PALETTE.sconceGlow, 0.16 * boost * (1 - d));
        }
      }
    }
    // Brass sconce fixture
    pb.fillRect(p.x - 2, p.y - 3, 5, 6, PALETTE.brass.outline);
    pb.fillRect(p.x - 1, p.y - 2, 3, 4, PALETTE.brass.topHi);
    pb.fillRect(p.x - 1, p.y - 2, 3, 2, PALETTE.lampCore);
  }

  // 2. Cozy department floor light pools (Lobby, Atrium Rotunda Logo Rug, Management conference table, Writers rug, Studio, Break Room cat rug)
  const pools = [
    { i: 3.5, j: 9.2, rx: 38, ry: 20, str: 0.14 },
    { i: 20.0, j: 14.6, rx: 98, ry: 52, str: 0.17 },
    { i: 34.0, j: 8.6, rx: 46, ry: 24, str: 0.15 },
    { i: 7.0, j: 22.8, rx: 48, ry: 25, str: 0.14 },
    { i: 21.5, j: 24.4, rx: 44, ry: 23, str: 0.13 },
    { i: 35.8, j: 25.8, rx: 50, ry: 26, str: 0.18 },
  ];

  for (const pl of pools) {
    const c = gridToScreen(pl.i, pl.j, 0);
    for (let dy = -pl.ry; dy <= pl.ry; dy++) {
      for (let dx = -pl.rx; dx <= pl.rx; dx++) {
        const d = Math.hypot(dx / pl.rx, dy / pl.ry);
        if (d < 1 && ((c.x + dx + c.y + dy) & 1) === 0) {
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
    if (z > WALL_HEIGHT - 12) return PALETTE.wallPlasterRight;

    // Multi-tone exposed brick accent pilasters
    const inBrick =
      (j >= 6.4 && j <= 7.4) ||
      (j >= 12.6 && j <= 16.4) ||
      (j >= 22.2 && j <= 23.2);
    if (inBrick && z >= 22) {
      const br = Math.floor(z / 5);
      const shift = (br & 1) * 0.25;
      const bc = Math.floor((j * 2.4 + shift) * 2);
      if (z % 5 < 1 || ((j * 4.8 + shift * 2) % 1) < 0.12) return PALETTE.brickMortar;
      const mod = (br * 5 + bc * 3) % 5;
      return mod === 0 ? PALETTE.brickC : mod < 3 ? PALETTE.brickA : PALETTE.brickB;
    }

    // Wainscoting with top highlight & shadow groove
    if (z < 4) return PALETTE.slab.left;
    if (z < 22) {
      const mod = (j * 1.8) % 1;
      if (z > 19.5) return PALETTE.wainscotBeadLeft;
      if (z < 7) return PALETTE.slab.left;
      if (mod < 0.12 || mod > 0.88) return PALETTE.wainscotBeadLeft;
      return PALETTE.wainscotLeft;
    }
    if (z < 25) return PALETTE.wallTrim.topHi;

    if ((j < 0.3 || z < 29) && ((px + py) & 1) === 0) return PALETTE.wallPlasterRight;
    return PALETTE.wallPlasterLeft;
  });

  // Sill ledges + double potted window herbs/trailing ivy per window
  for (const w of STUDIO_WINDOWS) {
    const sA = gridToScreen(0, w.j0 - 0.08, w.z0);
    const sB = gridToScreen(0, w.j1 + 0.08, w.z0);
    pb.drawLine(sA.x, sA.y, sB.x, sB.y, PALETTE.deskOak.topHi);
    pb.drawLine(sA.x, sA.y + 1, sB.x, sB.y + 1, PALETTE.deskOak.left);
    pb.drawLine(sA.x, sA.y + 2, sB.x, sB.y + 2, PALETTE.deskOak.outline);

    for (const frac of [0.28, 0.74]) {
      const sp = gridToScreen(0.14, w.j0 + (w.j1 - w.j0) * frac, w.z0 + 1);
      pb.fillRect(sp.x - 2, sp.y - 3, 5, 4, PALETTE.outline);
      pb.fillRect(sp.x - 1, sp.y - 2, 3, 2, frac < 0.5 ? PALETTE.potTerra.left : PALETTE.potCream.left);
      pb.setPixel(sp.x - 1, sp.y - 4, PALETTE.leafDark);
      pb.setPixel(sp.x, sp.y - 5, PALETTE.leafLight);
      pb.setPixel(sp.x + 1, sp.y - 4, PALETTE.leafMid);
      if (frac > 0.5) {
        pb.setPixel(sp.x + 2, sp.y - 1, PALETTE.leafMid);
        pb.setPixel(sp.x + 2, sp.y + 1, PALETTE.leafDark);
      }
    }
  }
}

function drawAnimatedWindow(pb, win, timeSec, weather) {
  const wc = getWeatherColors(weather);
  const { j0, j1, z0, z1, seed } = win;
  const jSpan = j1 - j0;
  const zSpan = z1 - z0;

  pb.fillIsoFrontRightFace(0, j0, jSpan, z0, zSpan, (px, py, v, hr) => {
    const isBorder = v < 0.045 || v > 0.955 || hr < 0.045 || hr > 0.955;
    const isMullion =
      Math.abs(v - 0.5) < 0.025 ||
      Math.abs(hr - 0.35) < 0.022 ||
      Math.abs(hr - 0.72) < 0.022;
    if (isBorder || isMullion) {
      return isBorder ? PALETTE.deskWalnut.outline : PALETTE.deskWalnut.left;
    }

    const bHash = Math.floor(v * 8 + seed * 3);
    const nearH = 0.16 + ((bHash * 13) % 5) * 0.04;
    const farH = 0.27 + ((bHash * 7 + 2) % 4) * 0.045;

    const cloudDrift = ((v + timeSec * 0.018 + seed * 0.31) % 1.35) - 0.18;
    const inCloud =
      hr > 0.58 &&
      hr < 0.74 &&
      Math.abs(cloudDrift - 0.45) < 0.18 &&
      ((px + py) & 1) === 0;

    if (seed === 1 && Math.hypot(v - 0.7, hr - 0.8) < 0.085) {
      return wc.sunGlow;
    }

    if (wc.isNight && hr > 0.42) {
      const starSeed = (px * 73 + py * 139) & 127;
      if (starSeed === 7 && Math.sin(timeSec * 2.4 + px) > -0.2) return wc.sunGlow;
    }

    if (hr < nearH) {
      const wx = Math.floor(v * 26);
      const wy = Math.floor(hr * 34);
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
    if (inCloud && !wc.isNight) return wc.cloud;

    const skyT = 1 - hr;
    const baseSky = mixRgb(wc.skyTop, wc.skyBottom, skyT);
    if (((px + py) & 1) === 0 && skyT > 0.25 && skyT < 0.75) {
      return mixRgb(wc.skyTop, wc.skyBottom, Math.min(1, skyT + 0.1));
    }
    return baseSky;
  });

  if (wc.isRain) {
    for (let i = 0; i < 16; i++) {
      const rFrac = ((i * 0.27 + seed * 0.13) % 0.86) + 0.07;
      const fall = ((timeSec * 1.45 + i * 0.31) % 0.88) + 0.06;
      const pTop = gridToScreen(0, j0 + rFrac * jSpan, z0 + fall * zSpan);
      pb.setPixel(pTop.x, pTop.y, hexToRgb('#d7ecff'));
      pb.setPixel(pTop.x - 1, pTop.y + 1, hexToRgb('#9cc4e6'));
      pb.setPixel(pTop.x - 1, pTop.y + 2, hexToRgb('#9cc4e6'));
    }
  }
}

function drawBackRightWallStatic(pb, weather) {
  const isNight = weather === 'night';

  pb.fillIsoFrontLeftFace(0, 0, GRID_COLS, 0, WALL_HEIGHT, (px, py, u, hr) => {
    const i = u * GRID_COLS;
    const z = hr * WALL_HEIGHT;

    // Crown cornice + upper frieze rail
    if (z > WALL_HEIGHT - 5) return PALETTE.wallTrim.right;
    if (z > WALL_HEIGHT - 8) return PALETTE.wallTrim.top;
    if (z > WALL_HEIGHT - 14) return mixRgb(PALETTE.wallPlasterRight, PALETTE.slab.left, 0.16);
    if (z > WALL_HEIGHT - 16 && z <= WALL_HEIGHT - 14) return PALETTE.wainscotBeadRight;

    // Architectural brick pilasters framing top corner, back marquee bay, and Management corridor
    const inBrick =
      (i >= 0.0 && i <= 0.65) ||
      (i >= 6.6 && i <= 7.6) ||
      (i >= 23.4 && i <= 24.2) ||
      (i >= 27.2 && i <= 29.6) ||
      (i >= 39.3 && i <= 40.0);

    if (inBrick && z >= 22) {
      const br = Math.floor(z / 5);
      const shift = (br & 1) * 0.25;
      const bc = Math.floor((i * 2.4 + shift) * 2);
      if (z % 5 < 1 || ((i * 4.8 + shift * 2) % 1) < 0.12) return PALETTE.brickMortar;
      const mod = (br * 5 + bc * 3) % 5;
      return mod === 0 ? PALETTE.brickC : mod < 3 ? PALETTE.brickA : PALETTE.brickB;
    }

    // Wainscoting base + recessed coffered panels + oak dado rail
    if (z < 4) return PALETTE.slab.right;
    if (z < 22) {
      const mod = (i * 1.5) % 1;
      if (z > 19.5) return PALETTE.wainscotBeadRight;
      if (z < 7) return PALETTE.slab.right;
      if (mod < 0.11 || mod > 0.89) return PALETTE.wainscotBeadRight;
      if (mod > 0.2 && mod < 0.8 && z > 9.5 && z < 17.5) {
        return mixRgb(PALETTE.wainscotRight, PALETTE.slab.right, 0.18);
      }
      return PALETTE.wainscotRight;
    }
    if (z < 25) return PALETTE.wallTrim.left;

    // Subtle vertical studio acoustic wall battens behind marquee bay (i = 7.6..23.4, z = 25..48)
    const base = isNight
      ? mixRgb(PALETTE.wallPlasterRight, PALETTE.bgWarm, 0.18)
      : PALETTE.wallPlasterRight;
    if (i > 7.6 && i < 23.4 && z < 48 && ((i * 2) % 1) < 0.14) {
      return mixRgb(base, PALETTE.wallTrim.left, 0.22);
    }
    if ((i < 0.3 || z < 29) && ((px + py) & 1) === 0) {
      return mixRgb(base, PALETTE.slab.left, 0.22);
    }
    return base;
  });

  // 1. Top Corner Framed Campaign Posters above the new (0,0) filing cabinet bank
  drawPosterFrame(pb, 1.3, 44, 2.0, 36, PALETTE.sofaMustard.top, PALETTE.screenCoral);
  drawPosterFrame(pb, 3.8, 44, 2.0, 36, PALETTE.sofaTeal.left, PALETTE.screenAmber);

  // 2. Records + Stock Pantone Matrix beside marquee bay (above filing banks z > 42)
  drawWallPantoneBoard(pb, 24.5, 44, 2.3, 38);

  // 3. Management Suite Corkboard, Bookshelves with Trailing Ivy & Brass Clocks
  drawCorkboard(pb, 30.5, 40, 3.3, 38);
  drawWallBookshelf(pb, 34.6, 42, 3.8, true);
  drawWallBookshelf(pb, 34.6, 64, 3.8, false);

  for (const clk of CLOCK_POSITIONS) {
    const center = gridToScreen(clk.i, clk.j, clk.z);
    pb.fillEllipse(center.x, center.y, 10, 10, PALETTE.outline);
    pb.fillEllipse(center.x, center.y, 9, 9, PALETTE.brass.left);
    pb.fillEllipse(center.x - 1, center.y - 1, 8, 8, PALETTE.brass.topHi);
    pb.fillEllipse(center.x, center.y, 7, 7, PALETTE.paperWhite);
    pb.setPixel(center.x, center.y - 6, PALETTE.outline);
    pb.setPixel(center.x, center.y + 6, PALETTE.outline);
    pb.setPixel(center.x - 6, center.y, PALETTE.outline);
    pb.setPixel(center.x + 6, center.y, PALETTE.outline);
  }
}

function drawClockHands(pb, i, j, z, timeSec) {
  const center = gridToScreen(i, j, z);
  const cx = center.x;
  const cy = center.y;
  pb.fillEllipse(cx, cy, 5, 5, PALETTE.paperWhite);

  const secAngle = (Math.floor(timeSec % 60) / 60) * Math.PI * 2 - Math.PI / 2;
  const minAngle = ((timeSec / 60) % 60) / 60 * Math.PI * 2 - Math.PI / 2 + 1.1;
  const hrAngle = ((timeSec / 3600) % 12) / 12 * Math.PI * 2 - Math.PI / 2 + 2.3;

  pb.drawLine(cx, cy, cx + Math.cos(hrAngle) * 3, cy + Math.sin(hrAngle) * 3, PALETTE.outline);
  pb.drawLine(cx, cy, cx + Math.cos(minAngle) * 4.5, cy + Math.sin(minAngle) * 4.5, PALETTE.charcoalMetal.left);
  pb.drawLine(cx, cy, cx + Math.cos(secAngle) * 5.2, cy + Math.sin(secAngle) * 5.2, PALETTE.screenCoral);
  pb.setPixel(cx, cy, PALETTE.brass.outline);
}

function drawPosterFrame(pb, i0, z0, w, h, topCol, accentCol) {
  pb.fillIsoFrontLeftFace(i0, 0.05, w, z0, h, (_px, _py, u, hr) => {
    if (u < 0.08 || u > 0.92 || hr < 0.06 || hr > 0.94) return PALETTE.deskWalnut.outline;
    if (u < 0.15 || u > 0.85 || hr < 0.12 || hr > 0.88) return PALETTE.paperWhite;
    if (Math.hypot(u - 0.5, hr - 0.6) < 0.18) return accentCol;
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
    if ((u * 6) % 1 < 0.18 || (hr * 4) % 1 < 0.2) return PALETTE.paperWhite;
    return swatchColors[(gx + gy * 2) % swatchColors.length];
  });
}

function drawCorkboard(pb, i0, z0, w, h) {
  pb.fillIsoFrontLeftFace(i0, 0.05, w, z0, h, (px, py, u, hr) => {
    if (u < 0.04 || u > 0.96 || hr < 0.05 || hr > 0.95) return PALETTE.deskOak.left;
    const corkA = hexToRgb('#c98e5b');
    const corkB = hexToRgb('#b67c4b');
    return ((px * 3 + py * 5) & 3) === 0 ? corkB : corkA;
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
      if (hr > 0.8 && u > 0.4 && u < 0.6) return PALETTE.screenCoral;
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
    pb.fillIsoFrontLeftFace(col, 0.26, 0.2, z0 + 3, bh, (_px, _py, _u, hr) => {
      if (hr > 0.86 || hr < 0.08) return PALETTE.outline;
      return colors[k % colors.length];
    });
  }
  if (withIvy) {
    const p = gridToScreen(i0 + w - 0.35, 0.28, z0 + 6);
    pb.fillEllipse(p.x, p.y - 2, 4, 3, PALETTE.leafDark);
    pb.setPixel(p.x - 1, p.y - 3, PALETTE.leafLight);
    pb.setPixel(p.x + 2, p.y + 2, PALETTE.leafMid);
    pb.setPixel(p.x + 3, p.y + 5, PALETTE.leafDark);
    pb.setPixel(p.x + 2, p.y + 8, PALETTE.leafLight);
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

function drawGlassDivider(pb, i0, j0, w, d) {
  pb.drawIsoBox(i0, j0, w, d, 0, 11, PALETTE.deskOak);
  if (w > d) {
    pb.fillIsoFrontLeftFace(i0 + 0.08, j0 + d, w - 0.16, 11, 13, (px, py, u, _hr) => {
      if ((u * 4) % 1 < 0.08) return PALETTE.charcoalMetal.left;
      return ((px + py) & 1) === 0 ? PALETTE.glassHighlight : PALETTE.glassPane;
    });
  } else {
    pb.fillIsoFrontRightFace(i0 + w, j0 + 0.08, d - 0.16, 11, 13, (px, py, v, _hr) => {
      if ((v * 4) % 1 < 0.08) return PALETTE.charcoalMetal.right;
      return ((px + py) & 1) === 0 ? PALETTE.glassHighlight : PALETTE.glassPane;
    });
  }
  pb.drawIsoBox(i0, j0, w, d, 24, 2, PALETTE.deskOak);
}

function drawStaticDepartmentFixtures(pb) {
  pb.setDepthMode(true);

  // 0. Row of 3 tall steel/slate filing cabinets in the top (0, 0) corner against the back wall!
  for (let k = 0; k < 3; k++) {
    const fi = 0.7 + k * 1.7;
    const fj = 0.5;
    const fw = 1.5;
    const fd = 0.85;
    const fh = 31;
    const isMiddleOpen = k === 1;

    pb.drawIsoBox(fi, fj, fw, fd, 0, fh, PALETTE.deskSlate);
    pb.currentDepth = fi + fj + fd + 0.05;

    // 4 vertical filing drawer fronts, seams, brass label holders & pulls
    for (let row = 0; row < 4; row++) {
      const zBot = 2 + row * 7;
      pb.fillIsoFrontLeftFace(fi + 0.12, fj + fd + 0.01, fw - 0.24, zBot, 6, (_px, _py, u, hr) => {
        if (hr < 0.14 || hr > 0.88 || u < 0.06 || u > 0.94) return PALETTE.deskSlate.outline;
        if (u > 0.32 && u < 0.68 && hr > 0.45 && hr < 0.75) return PALETTE.paperWhite;
        return PALETTE.deskSlate.left;
      });
      const pull = gridToScreen(fi + fw * 0.5, fj + fd + 0.02, zBot + 3);
      pb.fillRect(pull.x - 2, pull.y, 4, 1, PALETTE.brass.topHi);
    }

    // Middle cabinet has drawer #2 slid slightly open with tabbed Manila/Coral folders peeking out
    if (isMiddleOpen) {
      pb.drawIsoBox(fi + 0.12, fj + fd, fw - 0.24, 0.36, 16, 6, PALETTE.deskSlate);
      pb.drawIsoBox(fi + 0.22, fj + fd + 0.05, fw - 0.44, 0.26, 20, 3, PALETTE.paperWhite);
      pb.drawIsoBox(fi + 0.32, fj + fd + 0.1, 0.35, 0.12, 22, 2, PALETTE.stickyYellow);
      pb.drawIsoBox(fi + 0.78, fj + fd + 0.1, 0.35, 0.12, 22, 2, PALETTE.cushionCoral);
    }

    // Top clutter on the (0,0) filing cabinet bank: archive box, document tray & potted cactus
    if (k === 0) {
      pb.drawIsoBox(fi + 0.2, fj + 0.12, 0.55, 0.55, fh, 5, PALETTE.cardboard);
      pb.drawIsoBox(fi + 0.85, fj + 0.15, 0.45, 0.45, fh, 3, PALETTE.creamMetal);
    } else if (k === 1) {
      pb.drawIsoBox(fi + 0.3, fj + 0.18, 0.65, 0.45, fh, 2, PALETTE.paperWhite);
      pb.drawIsoBox(fi + 0.35, fj + 0.22, 0.55, 0.35, fh + 2, 2, PALETTE.stickyYellow);
    } else {
      pb.drawIsoBox(fi + 0.25, fj + 0.18, 0.34, 0.34, fh, 3, PALETTE.potTerra);
      const plantTop = gridToScreen(fi + 0.42, fj + 0.35, fh + 5);
      pb.fillEllipse(plantTop.x, plantTop.y, 3, 2, PALETTE.leafDark);
      pb.setPixel(plantTop.x - 1, plantTop.y - 1, PALETTE.leafLight);
      pb.drawIsoBox(fi + 0.75, fj + 0.12, 0.55, 0.55, fh, 6, PALETTE.cushionCoral);
    }
  }

  // 1. Lobby waiting sofa + magazine table with glossy magazines
  drawSofaStatic(pb, 0.75, 8.8, 1.0, 2.8, PALETTE.sofaTeal, 'east');
  pb.drawIsoBox(2.2, 9.6, 1.0, 1.2, 0, 7, PALETTE.deskBirch);
  pb.drawIsoBox(2.4, 9.8, 0.35, 0.45, 7, 1, PALETTE.cushionCoral);
  pb.drawIsoBox(2.6, 10.3, 0.35, 0.4, 7, 1, PALETTE.creamMetal);

  // 2. Records + Stock tall archive filing banks + rolling wooden library ladder!
  for (let k = 0; k < 4; k++) {
    const ci = 16.6 + k * 2.4;
    pb.drawIsoBox(ci, 0.65, 1.9, 0.9, 0, 34, PALETTE.deskSlate);
    pb.currentDepth = ci + 1.56;
    for (let row = 0; row < 3; row++) {
      const pull = gridToScreen(ci + 0.95, 1.56, 8 + row * 10);
      pb.fillRect(pull.x - 2, pull.y, 4, 1, PALETTE.brass.topHi);
    }
    pb.drawIsoBox(ci + 0.2, 0.78, 0.5, 0.65, 34, 6, PALETTE.cardboard);
    pb.drawIsoBox(ci + 0.9, 0.78, 0.5, 0.65, 34, 5, PALETTE.cushionCoral);
  }
  pb.currentDepth = 20.1 + 2.2;
  const ladTop = gridToScreen(20.1, 1.5, 34);
  const ladBot = gridToScreen(20.1, 2.2, 0);
  pb.drawLine(ladTop.x - 2, ladTop.y, ladBot.x - 2, ladBot.y, PALETTE.deskOak.outline);
  pb.drawLine(ladTop.x + 3, ladTop.y, ladBot.x + 3, ladBot.y, PALETTE.deskOak.outline);
  for (let r = 1; r <= 5; r++) {
    const t = r / 6;
    const rx = Math.round(ladTop.x + (ladBot.x - ladTop.x) * t);
    const ry = Math.round(ladTop.y + (ladBot.y - ladTop.y) * t);
    pb.drawLine(rx - 2, ry, rx + 3, ry, PALETTE.deskOak.topHi);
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
  pb.fillRect(wb1.x, wb1.y, 4, 3, PALETTE.stickyYellow);
  pb.fillRect(wb1.x - 5, wb1.y + 4, 4, 3, PALETTE.stickyPink);
  pb.drawLine(wb1.x - 4, wb1.y + 9, wb1.x + 3, wb1.y + 5, PALETTE.screenCoral);

  pb.drawIsoBox(0.65, 22.4, 0.9, 3.0, 0, 32, PALETTE.deskWalnut);
  pb.currentDepth = 1.56 + 24.0;
  for (let b = 0; b < 5; b++) {
    const bp = gridToScreen(1.56, 22.8 + b * 0.48, 18);
    pb.fillRect(bp.x - 2, bp.y - 4, 3, 6, b % 2 === 0 ? PALETTE.screenCoral : PALETTE.sofaTeal.top);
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

  // Break Room Glass Beverage Fridge stocked with colorful soda cans inside!
  pb.drawIsoBox(38.0, 16.8, 1.1, 1.3, 0, 34, PALETTE.creamMetal);
  pb.fillIsoFrontLeftFace(38.15, 18.12, 0.8, 6, 24, (_px, _py, u, hr) => {
    if (hr > 0.74 && hr < 0.79) return PALETTE.paperWhite;
    if (hr > 0.4 && hr < 0.45) return PALETTE.paperWhite;
    if (hr > 0.14 && hr < 0.36 && u > 0.15 && u < 0.85) {
      const can = Math.floor(u * 6);
      return can % 3 === 0 ? PALETTE.screenCoral : can % 3 === 1 ? PALETTE.screenAmber : PALETTE.screenMint;
    }
    if (hr > 0.48 && hr < 0.7 && u > 0.15 && u < 0.85) {
      const can = Math.floor(u * 5);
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
// BIG FRONT-OF-ROOM DATA MARQUEE + ISOMETRIC 4x6 BITMAP FONT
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
  '$': [0b0111, 0b1100, 0b0110, 0b0011, 0b1110, 0b0000],
  '#': [0b1010, 0b1111, 0b1010, 0b1111, 0b1010, 0b0000],
  '>': [0b1000, 0b0100, 0b0010, 0b0100, 0b1000, 0b0000],
  '·': [0b0000, 0b0000, 0b0100, 0b0000, 0b0000, 0b0000],
  '|': [0b0100, 0b0100, 0b0100, 0b0100, 0b0100, 0b0000],
  '(': [0b0010, 0b0100, 0b0100, 0b0100, 0b0010, 0b0000],
  ')': [0b0100, 0b0010, 0b0010, 0b0010, 0b0100, 0b0000],
  ' ': [0b0000, 0b0000, 0b0000, 0b0000, 0b0000, 0b0000],
};

function drawIsoMarqueeText(pb, originX, originY, text, color, startPx, maxWidthPx, scrollOffsetPx = 0, depth = 12) {
  const str = String(text ?? '').toUpperCase();
  const minX = originX + startPx;
  const maxX = originX + startPx + maxWidthPx;

  let cursorX = minX - Math.round(scrollOffsetPx);
  for (let idx = 0; idx < str.length; idx++) {
    const ch = str[idx];
    const glyph = FONT_4X6[ch] ?? FONT_4X6[' '];
    for (let col = 0; col < 4; col++) {
      const gx = cursorX + col;
      if (gx < minX || gx >= maxX) continue;
      const slopeY = Math.round((gx - originX) * 0.5);
      const mask = 1 << (3 - col);
      for (let row = 0; row < 5; row++) {
        if (glyph[row] & mask) {
          pb.setPixelWithDepth(gx, originY + slopeY + row, color, depth);
        }
      }
    }
    cursorX += 5;
  }
}

/**
 * Grand studio marquee mounted high on the redesigned back wall (i = 8.2..23.0, j = 0.45, z = 54..102).
 * Renders cleanly blank dark backlit slate with chasing perimeter bulbs when `marqueeData` is null/empty,
 * or renders custom data whenever `scene.setMarquee(data)` supplies text or metrics.
 */
export function drawBackWallMarquee(pb, marqueeData, timeSec, weather) {
  const wc = getWeatherColors(weather);
  const i0 = 8.2;
  const w = 14.8;
  const jFront = 0.46;
  const zBottom = 54;
  const hPx = 48;
  const marqueeDepth = i0 + w * 0.5 + jFront;

  pb.setDepthMode(true, marqueeDepth, marqueeDepth);

  // Steel wall standoff mounts
  for (const bi of [9.6, 15.6, 21.6]) {
    pb.drawIsoBox(bi - 0.25, 0.02, 0.5, 0.2, zBottom + 10, 28, PALETTE.charcoalMetal, { depth: marqueeDepth });
  }

  // Main walnut & brass theater marquee housing mounted to back wall
  pb.drawIsoBox(i0, 0.06, w, 0.4, zBottom, hPx, PALETTE.deskWalnut, { depth: marqueeDepth });

  const boardDark = hexToRgb('#151219');
  const boardGrid = hexToRgb('#1f1a26');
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

  // Inner dark recessed slate / LED board with beveled brass frame and subtle scanlines
  pb.fillIsoFrontLeftFace(i0 + 0.18, jFront + 0.02, w - 0.36, zBottom + 3, hPx - 6, (px, py, u, hr) => {
    if (u < 0.015 || u > 0.985 || hr < 0.05 || hr > 0.95) return trimBrassDark;
    if (u < 0.026 || u > 0.974 || hr < 0.09 || hr > 0.91) return trimBrass;
    if (hasContent && (Math.abs(hr - 0.67) < 0.026 || Math.abs(hr - 0.34) < 0.026)) {
      return hexToRgb('#352d42');
    }
    // Subtle diagonal glass highlight across blank matte slate
    if (!hasContent && Math.abs(u * 1.4 + hr - 1.2) < 0.045) {
      return hexToRgb('#282230');
    }
    return (py & 1) === 0 ? boardDark : boardGrid;
  });

  // Animated chasing theater bulbs along top & bottom marquee borders
  const topLeft = gridToScreen(i0 + 0.25, jFront + 0.04, zBottom + hPx - 2);
  const topRight = gridToScreen(i0 + w - 0.25, jFront + 0.04, zBottom + hPx - 2);
  const botLeft = gridToScreen(i0 + 0.25, jFront + 0.04, zBottom + 2);
  const bulbCount = 26;
  for (let b = 0; b <= bulbCount; b++) {
    const t = b / bulbCount;
    const bx = Math.round(topLeft.x + (topRight.x - topLeft.x) * t);
    const byTop = Math.round(topLeft.y + (topRight.y - topLeft.y) * t);
    const byBot = Math.round(botLeft.y + (topRight.y - topLeft.y) * t);
    const lit = (Math.floor(timeSec * 4.5) + b) % 3 === 0;
    const bulbCol = lit ? PALETTE.lampCore : PALETTE.brass.left;
    pb.setPixelWithDepth(bx, byTop, bulbCol, marqueeDepth);
    pb.setPixelWithDepth(bx, byBot, bulbCol, marqueeDepth);
    if (lit) {
      pb.addGlowPixel(bx, byTop - 1, PALETTE.lampGlow, 0.14 * wc.lampBoost);
      pb.addGlowPixel(bx, byBot + 1, PALETTE.lampGlow, 0.14 * wc.lampBoost);
    }
  }

  // Only render text/metrics when data is explicitly provided (blank by default!)
  if (hasContent) {
    const screenTopLeft = gridToScreen(i0 + 0.5, jFront + 0.04, zBottom + hPx - 7);
    const screenTopRight = gridToScreen(i0 + w - 0.5, jFront + 0.04, zBottom + hPx - 7);
    const screenWidth = Math.max(70, screenTopRight.x - screenTopLeft.x);

    const title = marqueeData.title ?? '';
    const subtitle = marqueeData.subtitle ?? '';
    const metrics = marqueeData.metrics ?? [];
    const customLines = marqueeData.lines;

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
      const subWidth = subtitle.length * 5;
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
      drawIsoMarqueeText(pb, screenTopLeft.x, screenTopLeft.y + 12, customLines[0], PALETTE.screenGlowB, 0, screenWidth, 0, marqueeDepth);
      if (customLines[1]) {
        drawIsoMarqueeText(pb, screenTopLeft.x, screenTopLeft.y + 24, customLines[1], PALETTE.paperWhite, 0, screenWidth, 0, marqueeDepth);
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
        drawIsoMarqueeText(pb, screenTopLeft.x, screenTopLeft.y + 12, cellText, colColor, idx * colSpan, colSpan - 4, 0, marqueeDepth);
      });

      if (marqueeData.ticker) {
        const ticker = String(marqueeData.ticker);
        const padded = `${ticker}   ·   ${ticker}   ·   `;
        const loopPx = Math.max(1, (ticker.length + 7) * 5);
        const scrollPx = (timeSec * 26) % loopPx;
        drawIsoMarqueeText(pb, screenTopLeft.x, screenTopLeft.y + 24, padded, PALETTE.paperWhite, 0, screenWidth, scrollPx, marqueeDepth);
      }
    }
  }

  // Warm ambient spill along the wall below the marquee
  const glowCenter = gridToScreen(i0 + w * 0.5, jFront + 0.1, zBottom + 20);
  for (let dy = -12; dy <= 16; dy++) {
    for (let dx = -90; dx <= 90; dx += 2) {
      const dist = Math.hypot(dx / 90, dy / 16);
      if (dist < 1 && ((glowCenter.x + dx + glowCenter.y + dy) & 1) === 0) {
        pb.addGlowPixel(glowCenter.x + dx, glowCenter.y + dy, PALETTE.lampGlow, 0.045 * wc.lampBoost * (1 - dist));
      }
    }
  }

  pb.setDepthMode(false);
}

/**
 * Soundproof acoustic glass-front Voice Recording Booth in Studio (i = 15.6..18.8, j = 25.0..27.8, z = 0..44).
 * Includes acoustic wedge foam back walls, swivel barstool, studio condenser mic + mesh pop filter,
 * illuminated script stand, hanging headphones, translucent glass panes, audio VU meter, and pulsing ON AIR sign.
 */
export function drawVoiceRecordingBooth(pb, timeSec, weather) {
  const wc = getWeatherColors(weather);
  const bi = 15.6;
  const bj = 25.0;
  const bw = 3.2;
  const bd = 2.8;
  const boothCenterDepth = bi + bw * 0.5 + (bj + bd * 0.5);

  pb.setDepthMode(true);

  // 1. Heavy steel isolation step plinth + inner acoustic burgundy carpet
  pb.drawIsoBox(bi, bj, bw, bd, 0, 2, PALETTE.charcoalMetal);
  pb.fillIsoParallelogram(bi + 0.24, bj + 0.24, bw - 0.48, bd - 0.48, 2, (px, py, u, v) => {
    const edge = Math.min(u, 1 - u, v, 1 - v);
    if (edge < 0.05) return PALETTE.outlineSoft;
    if (edge < 0.12) return PALETTE.rugGold;
    return ((px + py) & 1) === 0 ? PALETTE.rugTerraDark : PALETTE.rugTerra;
  });

  // 2. Solid acoustic back-left & back-right outer walls + walnut framing + interior pyramid foam panels
  pb.drawIsoBox(bi, bj, 0.22, bd, 2, 36, PALETTE.deskWalnut);
  pb.drawIsoBox(bi + 0.22, bj, bw - 0.22, 0.22, 2, 36, PALETTE.deskWalnut);

  const foamA = hexToRgb('#2b333d');
  const foamB = hexToRgb('#394857');
  const foamTeal = PALETTE.sofaTeal.left;
  // Back-right interior acoustic wedge foam (visible inside booth at j = 25.23)
  pb.fillIsoFrontLeftFace(bi + 0.24, bj + 0.23, bw - 0.48, 4, 32, (px, py, u, hr) => {
    const wx = Math.floor(u * 16);
    const wy = Math.floor(hr * 8);
    if ((u * 16) % 1 < 0.14 || (hr * 8) % 1 < 0.14) return PALETTE.charcoalMetal.outline;
    if ((wx + wy) % 5 === 0) return foamTeal;
    return ((px + py) & 1) === 0 ? foamA : foamB;
  });
  // Back-left interior acoustic wedge foam (visible inside booth at i = 15.83)
  pb.fillIsoFrontRightFace(bi + 0.23, bj + 0.24, bd - 0.48, 4, 32, (px, py, v, hr) => {
    const wx = Math.floor(v * 14);
    const wy = Math.floor(hr * 8);
    if ((v * 14) % 1 < 0.14 || (hr * 8) % 1 < 0.14) return PALETTE.charcoalMetal.outline;
    if ((wx + wy) % 4 === 0) return foamTeal;
    return ((px + py) & 1) === 0 ? foamB : foamA;
  });

  // Corner acoustic bass-trap wedge
  pb.drawIsoBox(bi + 0.24, bj + 0.24, 0.36, 0.36, 2, 34, PALETTE.charcoalMetal);

  // 3. Interior vocal booth furnishings (stool, condenser mic, pop filter, script stand, headphones)
  const floorDepth = boothCenterDepth - 0.25;
  pb.currentDepth = floorDepth;

  // Swivel acoustic barstool
  pb.drawIsoBox(16.5, 25.85, 0.45, 0.45, 2, 1, PALETTE.charcoalMetal, { depth: floorDepth });
  pb.drawIsoBox(16.67, 26.02, 0.12, 0.12, 3, 10, PALETTE.creamMetal, { depth: floorDepth });
  pb.drawIsoBox(16.47, 25.82, 0.52, 0.52, 13, 3, PALETTE.cushionCoral, { depth: floorDepth });

  // Vocalist script stand with glowing parchment cue sheet
  pb.drawIsoBox(16.85, 26.68, 0.38, 0.38, 2, 1, PALETTE.charcoalMetal, { depth: floorDepth });
  pb.drawIsoBox(16.99, 26.82, 0.1, 0.1, 3, 14, PALETTE.charcoalMetal, { depth: floorDepth });
  pb.drawIsoBox(16.81, 26.66, 0.48, 0.55, 17, 2, PALETTE.deskSlate, { depth: floorDepth });
  pb.drawIsoBox(16.87, 26.72, 0.36, 0.42, 19, 1, PALETTE.paperWhite, { depth: floorDepth });

  // Vintage studio condenser microphone stand + boom + brass capsule + circular pop filter + coiled headphones
  pb.drawIsoBox(17.45, 26.15, 0.42, 0.42, 2, 1, PALETTE.charcoalMetal, { depth: floorDepth });
  const micBase = gridToScreen(17.66, 26.36, 3);
  const micArm = gridToScreen(17.66, 26.36, 25);
  const micTip = gridToScreen(17.25, 26.22, 22);
  pb.currentDepth = floorDepth;
  pb.drawLine(micBase.x, micBase.y, micArm.x, micArm.y, PALETTE.charcoalMetal.outline);
  pb.drawLine(micBase.x + 1, micBase.y, micArm.x + 1, micArm.y, PALETTE.paperWhite);
  pb.drawLine(micArm.x, micArm.y, micTip.x, micTip.y, PALETTE.brass.topHi);
  // Condenser mic capsule + red record ring
  pb.fillRect(micTip.x - 2, micTip.y - 3, 4, 5, PALETTE.outline);
  pb.fillRect(micTip.x - 1, micTip.y - 2, 2, 3, PALETTE.creamMetal.topHi);
  pb.setPixel(micTip.x - 1, micTip.y - 2, PALETTE.brass.topHi);
  pb.setPixel(micTip.x, micTip.y + 1, PALETTE.screenCoral);
  // Circular mesh pop filter just in front of mic
  pb.fillEllipse(micTip.x - 3, micTip.y, 2, 2, PALETTE.charcoalMetal.outline);
  pb.setPixel(micTip.x - 3, micTip.y, PALETTE.charcoalMetal.topHi);
  // Coiled black studio headphones hanging from stand mid-arm
  const hp = gridToScreen(17.66, 26.36, 15);
  pb.fillRect(hp.x + 1, hp.y - 1, 3, 3, PALETTE.outline);
  pb.setPixel(hp.x + 2, hp.y, PALETTE.screenCoral);

  // Subtle warm interior ceiling spotlight spill onto stool & mic
  const intGlow = gridToScreen(17.2, 26.3, 14);
  for (let dy = -12; dy <= 14; dy++) {
    for (let dx = -16; dx <= 16; dx += 2) {
      const dist = Math.hypot(dx / 16, dy / 14);
      if (dist < 1 && ((intGlow.x + dx + intGlow.y + dy) & 1) === 0) {
        pb.addGlowPixel(intGlow.x + dx, intGlow.y + dy, PALETTE.lampGlow, 0.14 * wc.lampBoost * (1 - dist));
      }
    }
  }

  // 4. Front solid acoustic lower skirt (z = 2..11) + walnut window/door framing posts (z = 11..38)
  pb.drawIsoBox(bi, bj + bd - 0.22, bw, 0.22, 2, 9, PALETTE.deskWalnut);
  pb.drawIsoBox(bi + bw - 0.22, bj, 0.22, bd - 0.22, 2, 9, PALETTE.deskWalnut);

  // Corner & door mullion posts
  pb.drawIsoBox(bi, bj + bd - 0.22, 0.22, 0.22, 11, 27, PALETTE.deskWalnut);
  pb.drawIsoBox(bi + 1.4, bj + bd - 0.22, 0.18, 0.22, 11, 27, PALETTE.deskWalnut);
  pb.drawIsoBox(bi + bw - 0.22, bj + bd - 0.22, 0.22, 0.22, 11, 27, PALETTE.deskWalnut);
  pb.drawIsoBox(bi + bw - 0.22, bj + bd * 0.5, 0.22, 0.18, 11, 27, PALETTE.deskWalnut);
  pb.drawIsoBox(bi + bw - 0.22, bj, 0.22, 0.22, 11, 27, PALETTE.deskWalnut);

  // Brass door handle on booth entry door
  const handleP = gridToScreen(bi + 1.28, bj + bd + 0.02, 18);
  pb.currentDepth = bi + 1.3 + (bj + bd);
  pb.fillRect(handleP.x - 1, handleP.y - 2, 2, 4, PALETTE.brass.outline);
  pb.fillRect(handleP.x, handleP.y - 1, 1, 2, PALETTE.brass.topHi);

  // 5. Translucent double-glazed studio glass windows (preserving visibility of mic/stool/foam inside!)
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
    if (Math.abs(v - 0.5) < 0.06) return PALETTE.charcoalMetal.right;
    const diag = Math.abs(v + hr * 0.7 - 0.9) < 0.07;
    pb.blendPixel(px, py, diag ? glassCol : glassTint, diag ? 0.32 : 0.18);
    const ix = py * pb.width + px;
    if (ix >= 0 && ix < pb.depthBuf.length) {
      pb.depthBuf[ix] = Math.max(pb.depthBuf[ix], bi + bw + (bj + 0.22 + v * (bd - 0.44)));
    }
    return null;
  });

  // 6. Baffled acoustic roof cap (z = 38..43)
  pb.drawIsoBox(bi - 0.06, bj - 0.06, bw + 0.12, bd + 0.12, 38, 5, PALETTE.deskWalnut);
  pb.fillIsoParallelogram(bi + 0.2, bj + 0.2, bw - 0.4, bd - 0.4, 43, (px, py, u, v) => {
    const seam = (u * 4) % 1 < 0.08 || (v * 4) % 1 < 0.08;
    if (seam) return PALETTE.charcoalMetal.outline;
    return ((px + py) & 1) === 0 ? PALETTE.charcoalMetal.top : PALETTE.charcoalMetal.topHi;
  });

  // 7. Pulsing red "ON AIR" studio sign above door + animated exterior audio VU meter
  const onAirDepth = bi + bw + bj + bd;
  pb.setDepthMode(true, onAirDepth, onAirDepth);
  pb.drawIsoBox(bi + 0.35, bj + bd - 0.04, 1.35, 0.18, 39, 6, PALETTE.charcoalMetal, { depth: onAirDepth });
  const onAirLit = Math.sin(timeSec * 2.4) > -0.35;
  const onAirBg = onAirLit ? hexToRgb('#d93b34') : hexToRgb('#592020');
  pb.fillIsoFrontLeftFace(bi + 0.43, bj + bd + 0.15, 1.19, 40, 4, (_px, _py, u, hr) => {
    if (hr < 0.15 || hr > 0.85 || u < 0.06 || u > 0.94) return PALETTE.charcoalMetal.outline;
    // Tiny illuminated "ON AIR" letter pixels in warm cream
    if (hr > 0.3 && hr < 0.72 && Math.floor(u * 14) % 2 === 1 && u > 0.16 && u < 0.86) {
      return onAirLit ? PALETTE.paperWhite : PALETTE.paperShade;
    }
    return onAirBg;
  });
  if (onAirLit) {
    const signCenter = gridToScreen(bi + 1.0, bj + bd + 0.16, 42);
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -12; dx <= 12; dx += 2) {
        const dist = Math.hypot(dx / 12, dy / 6);
        if (dist < 1 && ((signCenter.x + dx + signCenter.y + dy) & 1) === 0) {
          pb.addGlowPixel(signCenter.x + dx, signCenter.y + dy, PALETTE.screenCoral, 0.24 * wc.lampBoost * (1 - dist));
        }
      }
    }
  }

  // Exterior animated VU level meter beside glass window
  const vuP = gridToScreen(bi + bw - 0.02, bj + bd - 0.35, 22);
  pb.fillRect(vuP.x - 2, vuP.y - 6, 4, 8, PALETTE.outline);
  pb.fillRect(vuP.x - 1, vuP.y - 5, 2, 6, PALETTE.screenDark);
  const vuLevel = Math.floor(2 + Math.abs(Math.sin(timeSec * 8.4)) * 4.5);
  for (let l = 0; l < vuLevel; l++) {
    const col = l >= 4 ? PALETTE.screenCoral : l >= 2 ? PALETTE.screenAmber : PALETTE.screenMint;
    pb.fillRect(vuP.x - 1, vuP.y - l, 2, 1, col);
  }

  pb.setDepthMode(false);
}
