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
  { i: 14.5, j: 0.08, z: 86 },
  { i: 34.8, j: 0.08, z: 88 },
];

const SCONCE_POSITIONS = [
  { i: 1.2, j: 0.08, z: 68 },
  { i: 13.4, j: 0.08, z: 68 },
  { i: 21.8, j: 0.08, z: 96 },
  { i: 28.6, j: 0.08, z: 68 },
  { i: 38.8, j: 0.08, z: 68 },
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

  // 3. Cozy rugs (Lobby runner, Management rug, Writers rug, Studio mat, Break Room cat rug)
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
    const partAo =
      (j > 12.65 && j < 13.05 && i > 5.4) ||
      (j > 16.2 && j < 16.6);

    let base;
    const inSpine = j >= 13.0 && j <= 16.0;
    const inCrossLeft = i >= 13.0 && i <= 16.0;
    const inCrossRightBack = j < 13.0 && i >= 27.0 && i <= 30.0;
    const inCrossRightFront = j > 16.0 && i >= 29.5 && i <= 31.5;

    if (inSpine || inCrossLeft || inCrossRightBack || inCrossRightFront) {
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
  pb.fillIsoParallelogram(17.6, 20.6, 4.2, 2.4, 0, (px, py, u, v) => {
    const edge = Math.min(u, 1 - u, v, 1 - v);
    if (edge < 0.03) return PALETTE.outlineSoft;
    if (edge < 0.08) return PALETTE.rugGold;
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

  // 2. Cozy department floor light pools (Lobby, Management conference table, Writers rug, Studio center, Break Room cat rug)
  const pools = [
    { i: 3.5, j: 9.2, rx: 38, ry: 20, str: 0.14 },
    { i: 34.0, j: 8.6, rx: 46, ry: 24, str: 0.15 },
    { i: 7.0, j: 22.8, rx: 48, ry: 25, str: 0.14 },
    { i: 20.5, j: 21.8, rx: 44, ry: 23, str: 0.13 },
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

    if (z > WALL_HEIGHT - 5) return PALETTE.wallTrim.right;
    if (z > WALL_HEIGHT - 12) return mixRgb(PALETTE.wallPlasterRight, PALETTE.slab.left, 0.12);

    if (z < 4) return PALETTE.slab.right;
    if (z < 22) {
      const mod = (i * 1.8) % 1;
      if (z > 19.5) return PALETTE.wainscotBeadRight;
      if (z < 7) return PALETTE.slab.right;
      if (mod < 0.12 || mod > 0.88) return PALETTE.wainscotBeadRight;
      return PALETTE.wainscotRight;
    }
    if (z < 25) return PALETTE.wallTrim.left;

    const base = isNight
      ? mixRgb(PALETTE.wallPlasterRight, PALETTE.bgWarm, 0.18)
      : PALETTE.wallPlasterRight;
    if ((i < 0.3 || z < 29) && ((px + py) & 1) === 0) {
      return mixRgb(base, PALETTE.slab.left, 0.22);
    }
    return base;
  });

  // 1. Intake Lobby Marquee & Trio of Ad Campaign Posters
  drawWallSignage(pb, 2.4, 5.4, 56, 26);
  drawPosterFrame(pb, 8.6, 38, 2.0, 36, PALETTE.sofaMustard.top, PALETTE.screenCoral);
  drawPosterFrame(pb, 11.0, 38, 2.0, 36, PALETTE.sofaTeal.left, PALETTE.screenAmber);

  // 2. Records + Stock Pantone Matrix & Double Bookshelves with Trailing Ivy
  drawWallPantoneBoard(pb, 17.2, 42, 4.2, 40);
  drawWallBookshelf(pb, 22.4, 40, 3.8, true);
  drawWallBookshelf(pb, 22.4, 64, 3.8, false);

  // 3. Management Suite Campaign Corkboard, Award Trophy Shelf & Brass Clock
  drawCorkboard(pb, 30.6, 38, 3.6, 40);
  drawWallBookshelf(pb, 35.8, 42, 2.8, true);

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

function drawWallSignage(pb, i0, w, z0, h) {
  pb.fillIsoFrontLeftFace(i0, 0.06, w, z0, h, (_px, _py, u, hr) => {
    if (u < 0.03 || u > 0.97 || hr < 0.06 || hr > 0.94) return PALETTE.brass.outline;
    if (u < 0.06 || u > 0.94 || hr < 0.14 || hr > 0.86) return PALETTE.brass.topHi;
    if (hr > 0.36 && hr < 0.66 && u > 0.14 && u < 0.86) {
      if (u < 0.24) return PALETTE.screenCoral;
      if (Math.floor(u * 28) % 2 === 0 && hr > 0.44 && hr < 0.58) return PALETTE.paperWhite;
    }
    return PALETTE.charcoalMetal.right;
  });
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
  drawGlassDivider(pb, 5.4, 12.65, 7.2, 0.22);
  drawGlassDivider(pb, 16.2, 12.65, 4.4, 0.22);
  drawGlassDivider(pb, 22.8, 12.65, 3.8, 0.22);
  drawGlassDivider(pb, 30.2, 12.65, 4.2, 0.22);
  drawGlassDivider(pb, 36.6, 12.65, 3.0, 0.22);

  drawGlassDivider(pb, 12.8, 0.4, 0.22, 6.2);
  drawGlassDivider(pb, 26.8, 0.4, 0.22, 6.8);
  drawGlassDivider(pb, 30.0, 0.4, 0.22, 7.2);

  drawGlassDivider(pb, 0.4, 16.2, 5.2, 0.22);
  drawGlassDivider(pb, 8.2, 16.2, 4.4, 0.22);
  drawGlassDivider(pb, 16.2, 16.2, 5.0, 0.22);
  drawGlassDivider(pb, 23.8, 16.2, 5.4, 0.22);
  drawGlassDivider(pb, 31.6, 16.2, 3.8, 0.22);
  drawGlassDivider(pb, 37.6, 16.2, 2.0, 0.22);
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
  // 1. Lobby waiting sofa + magazine table with glossy magazines
  drawSofaStatic(pb, 0.75, 8.8, 1.0, 2.8, PALETTE.sofaTeal, 'east');
  pb.drawIsoBox(2.2, 9.6, 1.0, 1.2, 0, 7, PALETTE.deskBirch);
  pb.drawIsoBox(2.4, 9.8, 0.35, 0.45, 7, 1, PALETTE.cushionCoral);
  pb.drawIsoBox(2.6, 10.3, 0.35, 0.4, 7, 1, PALETTE.creamMetal);

  // 2. Records + Stock tall archive filing banks + rolling wooden library ladder!
  for (let k = 0; k < 4; k++) {
    const ci = 16.6 + k * 2.4;
    pb.drawIsoBox(ci, 0.65, 1.9, 0.9, 0, 34, PALETTE.deskSlate);
    // Individual drawer pulls on archive cabinets
    for (let row = 0; row < 3; row++) {
      const pull = gridToScreen(ci + 0.95, 1.56, 8 + row * 10);
      pb.fillRect(pull.x - 2, pull.y, 4, 1, PALETTE.brass.topHi);
    }
    pb.drawIsoBox(ci + 0.2, 0.78, 0.5, 0.65, 34, 6, PALETTE.cardboard);
    pb.drawIsoBox(ci + 0.9, 0.78, 0.5, 0.65, 34, 5, PALETTE.cushionCoral);
  }
  // Wooden library ladder leaning on bank 2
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

  // Stock cardboard crates in Records corner
  pb.drawIsoBox(16.6, 9.2, 1.1, 1.0, 0, 10, PALETTE.cardboard);
  pb.drawIsoBox(16.8, 9.3, 0.8, 0.8, 10, 8, PALETTE.cardboard);

  // 3. Management central pitch conference table + storyboards + brass trophy centerpiece
  pb.drawIsoBox(32.5, 7.8, 3.2, 1.6, 0, 11, PALETTE.deskWalnut);
  pb.drawIsoBox(33.2, 8.2, 0.7, 0.5, 11, 1, PALETTE.creamMetal);
  pb.drawIsoBox(34.3, 8.2, 0.6, 0.5, 11, 1, PALETTE.sofaMustard);
  pb.drawIsoBox(34.9, 8.8, 0.35, 0.35, 11, 3, PALETTE.brass);

  // 4. Writers Room freestanding tagline whiteboard (with sticky notes & red marker arrows!) + bookcase
  pb.drawIsoBox(0.9, 17.0, 0.45, 3.4, 0, 30, PALETTE.deskOak);
  pb.drawIsoBox(1.0, 17.2, 0.25, 3.0, 8, 20, PALETTE.creamMetal);
  const wb1 = gridToScreen(1.26, 17.8, 20);
  pb.fillRect(wb1.x, wb1.y, 4, 3, PALETTE.stickyYellow);
  pb.fillRect(wb1.x - 5, wb1.y + 4, 4, 3, PALETTE.stickyPink);
  pb.drawLine(wb1.x - 4, wb1.y + 9, wb1.x + 3, wb1.y + 5, PALETTE.screenCoral);

  pb.drawIsoBox(0.65, 22.4, 0.9, 3.0, 0, 32, PALETTE.deskWalnut);
  // Bookshelf colored rows inside Writers bookcase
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
