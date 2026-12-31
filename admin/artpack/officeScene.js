import { createFloorMotion } from './floorMotion.js';
import {
  drawAndCompositeHandsOverlay,
  drawAndCompositeWorker,
  drawSleepingCat,
  getChairAnchor,
} from './drawCharacters.js';
import {
  drawAtriumCornerPlinth,
  drawCeilingFan,
  drawEspressoBar,
  drawFloorPlant,
  drawOfficeChair,
  drawRenderServer,
  drawStringLights,
  drawStudioCameraRig,
  drawVinylTurntable,
  drawWorkerDesk,
} from './drawProps.js';
import {
  drawAnimatedWallDetails,
  drawBackWallMarquee,
  drawStaticBuildingShell,
  drawVoiceRecordingBooth,
} from './drawRoom.js';
import {
  BUFFER_HEIGHT,
  BUFFER_WIDTH,
  LOGICAL_HEIGHT,
  LOGICAL_WIDTH,
  SCALE_REF,
  WORLD_SCALE,
  gridToScreen,
} from './isoMath.js';
import { getWeatherColors } from './palette.js';
import { PixelBuffer } from './pixelBuffer.js';
import { WORKERS_DATA } from './workersData.js';

const VALID_STATES = new Set(['working', 'asleep', 'idle', 'walking', 'carrying']);

/**
 * Samples a closed corridor waypoint loop at `timeSec`, returning current (i, j)
 * and 4-way isometric facing ('frontLeft' | 'frontRight' | 'backLeft' | 'backRight').
 */
function sampleWalkPose(route, timeSec, phaseOffset, speed = 1.6) {
  if (!route || route.length < 2) {
    return { pos: { i: 14.5, j: 14.5 }, facing: 'frontLeft' };
  }

  let totalLen = 0;
  const segLens = [];
  for (let k = 0; k < route.length; k++) {
    const a = route[k];
    const b = route[(k + 1) % route.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    segLens.push(len);
    totalLen += len;
  }

  if (totalLen <= 0.001) {
    return { pos: { i: route[0][0], j: route[0][1] }, facing: 'frontLeft' };
  }

  let dist = (timeSec * speed + phaseOffset * 4.7) % totalLen;
  if (dist < 0) dist += totalLen;

  for (let k = 0; k < route.length; k++) {
    const len = segLens[k];
    if (dist <= len || k === route.length - 1) {
      const a = route[k];
      const b = route[(k + 1) % route.length];
      const t = len > 0.0001 ? dist / len : 0;
      const di = b[0] - a[0];
      const dj = b[1] - a[1];

      let facing = 'frontLeft';
      if (Math.abs(di) >= Math.abs(dj)) {
        facing = di >= 0 ? 'frontLeft' : 'backLeft';
      } else {
        facing = dj >= 0 ? 'frontRight' : 'backRight';
      }

      return {
        pos: { i: a[0] + di * t, j: a[1] + dj * t },
        facing,
      };
    }
    dist -= len;
  }

  return { pos: { i: route[0][0], j: route[0][1] }, facing: 'frontLeft' };
}

function normalizeState(state) {
  if (state === 'walking_papers') return 'carrying';
  return VALID_STATES.has(state) ? state : 'working';
}

/**
 * Creates a self-contained animated 40x30 isometric pixel-art ad studio scene
 * on an HTMLCanvasElement. Pure JavaScript, zero external libraries/images/network.
 */
export function createLiveOfficeScene(targetCanvas, options = {}) {
  let weather = options.weather ?? 'sunny';
  let staffMode = options.staffMode ?? 'working';
  let scaleOption = options.pixelScale ?? 'auto';
  let panX = options.panX ?? 0;
  let panY = options.panY ?? 0;
  let simTime = options.initialTime ?? 14.2;
  let marqueeOverride = options.marquee ?? null;

  // Per-worker state map for all 23 workers ('working' | 'asleep' | 'idle' | 'walking' | 'carrying')
  const motion = options.floorMotion && createFloorMotion(WORKERS_DATA);
  const workerStates = {};
  for (const w of WORKERS_DATA) {
    workerStates[w.id] = normalizeState(options.initialWorkerStates?.[w.id] ?? 'working');
  }

  const pb = new PixelBuffer(BUFFER_WIDTH, BUFFER_HEIGHT);
  const offscreen = document.createElement('canvas');
  offscreen.width = BUFFER_WIDTH;
  offscreen.height = BUFFER_HEIGHT;
  const offCtx = offscreen.getContext('2d');

  const staticCache = new Map();
  let lastRenderBoxes = [];

  let rafId = null;
  let lastNow = 0;
  let hoveredWorkerId = null;

  function getStaticSnapshot(wMode) {
    let snap = staticCache.get(wMode);
    if (!snap) {
      drawStaticBuildingShell(pb, wMode);

      // Bake all static 3x UHD furniture, plinths, plants, chairs, and workstation frames per weather
      const staticItems = [
        { depth: 15.5 + 9.4, draw: () => drawAtriumCornerPlinth(pb, 15.05, 8.95, 0, wMode, 'se', 'static') },
        { depth: 24.5 + 9.4, draw: () => drawAtriumCornerPlinth(pb, 24.05, 8.95, 0, wMode, 'sw', 'static') },
        { depth: 15.5 + 19.7, draw: () => drawAtriumCornerPlinth(pb, 15.05, 19.25, 0, wMode, 'ne', 'static') },
        { depth: 24.2 + 19.7, draw: () => drawAtriumCornerPlinth(pb, 23.75, 19.25, 0, wMode, 'nw', 'static') },
        { depth: 23.4 + 23.8, draw: () => drawRenderServer(pb, 23.4, 23.8, 0, wMode, 'static') },
        { depth: 18.2 + 23.5, draw: () => drawStudioCameraRig(pb, 18.2, 23.5, 0, wMode, 'static') },
        { depth: 32.2 + 16.65, draw: () => drawEspressoBar(pb, 0, wMode, 'static') },
        { depth: 37.6 + 27.6, draw: () => drawVinylTurntable(pb, 37.6, 27.6, 0, 'static') },
        { depth: 1.2 + 6.4, draw: () => drawFloorPlant(pb, 1.2, 6.4, 'palm', 0, 'static') },
        { depth: 11.5 + 11.0, draw: () => drawFloorPlant(pb, 11.5, 11.0, 'monstera', 0, 'static') },
        { depth: 26.2 + 8.2, draw: () => drawFloorPlant(pb, 26.2, 8.2, 'palm', 0, 'static') },
        { depth: 38.6 + 11.4, draw: () => drawFloorPlant(pb, 38.6, 11.4, 'monstera', 0, 'static') },
        { depth: 12.2 + 26.2, draw: () => drawFloorPlant(pb, 12.2, 26.2, 'monstera', 0, 'static') },
        { depth: 32.4 + 27.8, draw: () => drawFloorPlant(pb, 32.4, 27.8, 'palm', 0, 'static') },
      ];

      WORKERS_DATA.forEach((w) => {
        const chair = getChairAnchor(w);
        const chairDepth = chair.i + chair.j - 0.15;
        staticItems.push({
          depth: chairDepth,
          draw: () => drawOfficeChair(pb, chair.i, chair.j, w.orientation, w.chairRamp, chairDepth),
        });
        staticItems.push({
          depth: w.deskI + w.deskW * 0.5 + (w.deskJ + w.deskD * 0.5),
          draw: () => drawWorkerDesk(pb, w, 'working', 0, wMode, 'static'),
        });
      });

      staticItems.sort((a, b) => a.depth - b.depth);
      for (const item of staticItems) {
        item.draw();
      }

      snap = pb.createSnapshot();
      staticCache.set(wMode, snap);
    }
    return snap;
  }

  function computeEffectiveMarquee() {
    if (marqueeOverride === null || marqueeOverride === undefined || marqueeOverride === '') {
      return null;
    }

    let workingCount = 0;
    let walkingCount = 0;
    let carryingCount = 0;
    let sleepingCount = 0;
    let idleCount = 0;

    if (staffMode === 'working') {
      for (const w of WORKERS_DATA) {
        const st = workerStates[w.id];
        if (st === 'walking') walkingCount++;
        else if (st === 'carrying') carryingCount++;
        else if (st === 'asleep') sleepingCount++;
        else if (st === 'idle') idleCount++;
        else workingCount++;
      }
    }

    const pad2 = (n) => String(n).padStart(2, '0');
    const liveMetrics = [
      { label: 'WORK', value: pad2(workingCount), color: 'mint' },
      { label: 'WALK', value: pad2(walkingCount), color: 'cyan' },
      { label: 'PAPR', value: pad2(carryingCount), color: 'amber' },
      { label: 'REST', value: pad2(sleepingCount + idleCount), color: 'coral' },
    ];

    const liveTicker =
      staffMode === 'empty'
        ? 'AFTER HOURS · FLOOR STANDBY · 6 DEPARTMENTS CLEAR'
        : `LIVE FLOOR · ${workingCount} AT DESKS · ${carryingCount} PAPER RUNS · ${walkingCount} STROLLING · 6 DEPTS`;

    if (marqueeOverride === 'live') {
      return {
        title: 'LIVE AD STUDIO',
        subtitle: '40X30 · 23 STAFF',
        metrics: liveMetrics,
        ticker: liveTicker,
        theme: 'amber',
      };
    }

    if (typeof marqueeOverride === 'string') {
      return {
        title: 'LIVE AD STUDIO',
        subtitle: 'CUSTOM FEED',
        metrics: liveMetrics,
        ticker: marqueeOverride,
        theme: 'cyan',
      };
    }

    if (Array.isArray(marqueeOverride)) {
      return {
        title: 'LIVE AD STUDIO',
        subtitle: 'STUDIO BOARD',
        lines: marqueeOverride.map((l) => String(l)),
        theme: 'amber',
      };
    }

    return {
      title: marqueeOverride.title ?? 'LIVE AD STUDIO',
      subtitle: marqueeOverride.subtitle ?? '40X30 · 23 STAFF',
      metrics: marqueeOverride.metrics ?? liveMetrics,
      lines: marqueeOverride.lines,
      ticker: marqueeOverride.ticker ?? liveTicker,
      theme: marqueeOverride.theme ?? 'amber',
    };
  }

  function computeTransform() {
    const dpr = Math.max(1, Math.round(window.devicePixelRatio || 1));
    const rect = targetCanvas.getBoundingClientRect();
    const cssW = Math.max(320, Math.floor(rect.width || targetCanvas.clientWidth || LOGICAL_WIDTH));
    const cssH = Math.max(240, Math.floor(rect.height || targetCanvas.clientHeight || LOGICAL_HEIGHT));

    const targetW = cssW * dpr;
    const targetH = cssH * dpr;
    if (targetCanvas.width !== targetW || targetCanvas.height !== targetH) {
      targetCanvas.width = targetW;
      targetCanvas.height = targetH;
    }

    let effScale;
    if (typeof scaleOption === 'number' && scaleOption > 0) {
      effScale = scaleOption;
    } else {
      effScale = Math.min(cssW / LOGICAL_WIDTH, cssH / LOGICAL_HEIGHT);
    }

    const drawW = LOGICAL_WIDTH * effScale * dpr;
    const drawH = LOGICAL_HEIGHT * effScale * dpr;
    const drawX = Math.round((targetW - drawW) * 0.5 + panX * dpr);
    const drawY = Math.round((targetH - drawH) * 0.5 + panY * dpr);

    return { dpr, cssW, cssH, effScale, drawX, drawY, drawW, drawH };
  }

  function renderFrame(timeSec) {
    const wc = getWeatherColors(weather);

    // 1. Restore cached static 40x30 building shell pixels & depth buffer
    const snap = getStaticSnapshot(weather);
    pb.restoreSnapshot(snap);

    // 2. Animated outdoor sky/clouds/rain inside windows, ticking clocks, and back-wall marquee face
    drawAnimatedWallDetails(pb, timeSec, weather);
    drawBackWallMarquee(pb, computeEffectiveMarquee(), timeSec, weather, false);

    // 3. Gather depth-sorted dynamic world overlays + 9x character sprite jobs
    const worldItems = [
      {
        depth: 15.5 + 9.4,
        draw: () => drawAtriumCornerPlinth(pb, 15.05, 8.95, timeSec, weather, 'se', 'dynamic'),
      },
      {
        depth: 24.5 + 9.4,
        draw: () => drawAtriumCornerPlinth(pb, 24.05, 8.95, timeSec, weather, 'sw', 'dynamic'),
      },
      {
        depth: 15.5 + 19.7,
        draw: () => drawAtriumCornerPlinth(pb, 15.05, 19.25, timeSec, weather, 'ne', 'dynamic'),
      },
      {
        depth: 24.2 + 19.7,
        draw: () => drawAtriumCornerPlinth(pb, 23.75, 19.25, timeSec, weather, 'nw', 'dynamic'),
      },
      {
        depth: 17.2 + 26.4,
        draw: () => drawVoiceRecordingBooth(pb, timeSec, weather, false),
      },
      {
        depth: 23.4 + 23.8,
        draw: () => drawRenderServer(pb, 23.4, 23.8, timeSec, weather, 'dynamic'),
      },
      {
        depth: 18.2 + 23.5,
        draw: () => drawStudioCameraRig(pb, 18.2, 23.5, timeSec, weather, 'dynamic'),
      },
      {
        depth: 32.2 + 16.65,
        draw: () => drawEspressoBar(pb, timeSec, weather, 'dynamic'),
      },
      {
        depth: 37.6 + 27.6,
        draw: () => drawVinylTurntable(pb, 37.6, 27.6, timeSec, 'dynamic'),
      },
      {
        depth: 1.2 + 6.4,
        draw: () => drawFloorPlant(pb, 1.2, 6.4, 'palm', timeSec, 'dynamic'),
      },
      {
        depth: 11.5 + 11.0,
        draw: () => drawFloorPlant(pb, 11.5, 11.0, 'monstera', timeSec, 'dynamic'),
      },
      {
        depth: 26.2 + 8.2,
        draw: () => drawFloorPlant(pb, 26.2, 8.2, 'palm', timeSec, 'dynamic'),
      },
      {
        depth: 38.6 + 11.4,
        draw: () => drawFloorPlant(pb, 38.6, 11.4, 'monstera', timeSec, 'dynamic'),
      },
      {
        depth: 12.2 + 26.2,
        draw: () => drawFloorPlant(pb, 12.2, 26.2, 'monstera', timeSec, 'dynamic'),
      },
      {
        depth: 32.4 + 27.8,
        draw: () => drawFloorPlant(pb, 32.4, 27.8, 'palm', timeSec, 'dynamic'),
      },
      {
        depth: 36.2 + 26.8,
        draw: () => drawSleepingCat(pb, timeSec),
      },
    ];

    const spriteJobs = [];
    const showWorkers = staffMode === 'working';
    const poses = motion && motion(timeSec, workerStates);

    WORKERS_DATA.forEach((w, idx) => {
      const chair = getChairAnchor(w);
      const pose = poses && poses[w.id];
      const wState = pose?.state ?? workerStates[w.id] ?? 'working';
      const isWalking = !!pose || wState === 'walking' || wState === 'carrying';
      const seatedState = showWorkers && !isWalking ? wState : 'idle';

      worldItems.push({
        depth: w.deskI + w.deskW * 0.5 + (w.deskJ + w.deskD * 0.5),
        draw: () => drawWorkerDesk(pb, w, seatedState, timeSec, weather, 'dynamic'),
      });

      if (showWorkers) {
        if (isWalking) {
          const walkPose = pose || sampleWalkPose(w.walkRoute, timeSec, idx * 1.13);
          const walkDepth = walkPose.pos.i + walkPose.pos.j + 0.12;
          spriteJobs.push({
            depth: walkDepth,
            worker: w,
            state: wState,
            draw: (ctx, xform) =>
              drawAndCompositeWorker(pb, ctx, xform, w, wState, timeSec, idx, walkPose.pos, walkPose.facing),
          });
        } else {
          const seatDepth = chair.i + chair.j + 0.08;
          spriteJobs.push({
            depth: seatDepth,
            worker: w,
            state: wState,
            draw: (ctx, xform) => drawAndCompositeWorker(pb, ctx, xform, w, wState, timeSec, idx),
          });

          const handDepth = w.deskI + w.deskW + (w.deskJ + w.deskD) + 0.4;
          spriteJobs.push({
            depth: handDepth,
            worker: null,
            state: wState,
            draw: (ctx, xform) => drawAndCompositeHandsOverlay(pb, ctx, xform, w, wState, timeSec, idx),
          });
        }
      }
    });

    worldItems.sort((a, b) => a.depth - b.depth);
    for (const item of worldItems) {
      item.draw();
    }

    // 4. Twinkling warm bistro string lights, sunbeam dust motes, and overhead ceiling fans
    drawStringLights(pb, timeSec, weather);
    if (wc.sunbeamAlpha > 0.06) {
      drawSunbeamDustMotes(pb, timeSec, wc.sunGlow);
    }
    drawCeilingFan(pb, 8.2, 21.8, 122, timeSec, 0.0);
    drawCeilingFan(pb, 34.8, 22.8, 122, timeSec, 1.1);

    // 5. Blit crisp 3x UHD (3480x2280) room+props buffer onto target canvas, then composite depth-sorted 9x characters
    if (offCtx) {
      offCtx.putImageData(pb.imageData, 0, 0);
      const xform = computeTransform();
      const ctx = targetCanvas.getContext('2d');
      if (ctx) {
        ctx.imageSmoothingEnabled = false;
        ctx.fillStyle = '#14100e';
        ctx.fillRect(0, 0, targetCanvas.width, targetCanvas.height);
        ctx.drawImage(offscreen, xform.drawX, xform.drawY, xform.drawW, xform.drawH);

        spriteJobs.sort((a, b) => a.depth - b.depth);
        const nextBoxes = [];
        for (const job of spriteJobs) {
          const box = job.draw(ctx, xform);
          if (job.worker && box) {
            nextBoxes.push({ worker: job.worker, state: job.state, ...box });
          }
        }
        lastRenderBoxes = nextBoxes;
      }
    }
  }

  function loop(now) {
    if (!lastNow) lastNow = now;
    const dt = Math.min(0.1, (now - lastNow) / 1000);
    lastNow = now;
    simTime += dt;
    renderFrame(simTime);
    rafId = requestAnimationFrame(loop);
  }

  function cssToLogical(cssX, cssY) {
    const xform = computeTransform();
    const ox = xform.drawX / xform.dpr;
    const oy = xform.drawY / xform.dpr;
    return {
      lx: (cssX - ox) / xform.effScale,
      ly: (cssY - oy) / xform.effScale,
      xform,
    };
  }

  function logicalToCss(lx, ly, xform) {
    const ox = xform.drawX / xform.dpr;
    const oy = xform.drawY / xform.dpr;
    return {
      x: Math.round(ox + lx * xform.effScale),
      y: Math.round(oy + ly * xform.effScale),
    };
  }

  function getWorkerAt(x, y) {
    const { lx, ly, xform } = cssToLogical(x, y);
    for (let k = lastRenderBoxes.length - 1; k >= 0; k--) {
      const b = lastRenderBoxes[k];
      if (
        lx >= b.boundsX &&
        lx <= b.boundsX + b.boundsW &&
        ly >= b.boundsY &&
        ly <= b.boundsY + b.boundsH
      ) {
        const screenPos = logicalToCss(b.x, b.y, xform);
        return {
          id: b.worker.id,
          name: b.worker.name,
          department: b.worker.department,
          role: b.worker.role,
          deskItem: b.worker.deskItem,
          quirk: b.worker.quirk,
          state: b.state,
          x: screenPos.x,
          y: screenPos.y,
          worldX: b.x,
          worldY: b.y,
        };
      }
    }
    return null;
  }

  function onPointerMove(e) {
    if (!options.onWorkerHover) return;
    const rect = targetCanvas.getBoundingClientRect();
    const hit = getWorkerAt(e.clientX - rect.left, e.clientY - rect.top);
    const nextId = hit ? hit.id : null;
    if (nextId !== hoveredWorkerId) {
      hoveredWorkerId = nextId;
      options.onWorkerHover(hit);
    }
  }

  function onPointerLeave() {
    if (hoveredWorkerId !== null) {
      hoveredWorkerId = null;
      options.onWorkerHover?.(null);
    }
  }

  targetCanvas.addEventListener('pointermove', onPointerMove);
  targetCanvas.addEventListener('pointerleave', onPointerLeave);

  return {
    start() {
      if (rafId !== null) return;
      lastNow = 0;
      rafId = requestAnimationFrame(loop);
    },
    stop() {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    },
    setWorker(id, state, deferRender = false) {
      if (!(id in workerStates)) return false;
      const norm = normalizeState(state);
      if (!VALID_STATES.has(norm)) return false;
      workerStates[id] = norm;
      if (!deferRender && rafId === null) renderFrame(simTime);
      return true;
    },
    getWorkerAt,
    getWorkerHead(id) {
      const box = lastRenderBoxes.find(b => b.worker.id === id);
      return box && { x: box.x, y: box.boundsY };
    },
    getWorkers() {
      return WORKERS_DATA.map((w) => ({
        id: w.id,
        name: w.name,
        department: w.department,
        role: w.role,
        deskItem: w.deskItem,
        quirk: w.quirk,
        state: workerStates[w.id],
      }));
    },
    setMarquee(data) {
      marqueeOverride = data ?? null;
      if (rafId === null) renderFrame(simTime);
    },
    getMarquee() {
      return computeEffectiveMarquee();
    },
    setScale(n) {
      scaleOption = n === 'auto' ? 'auto' : Math.max(0.4, Math.min(6, Number(n) || 1));
      if (rafId === null) renderFrame(simTime);
    },
    getScale() {
      return scaleOption;
    },
    pan(dx, dy) {
      panX += dx;
      panY += dy;
      if (rafId === null) renderFrame(simTime);
    },
    setPan(x, y) {
      panX = x;
      panY = y;
      if (rafId === null) renderFrame(simTime);
    },
    resetView() {
      scaleOption = 'auto';
      panX = 0;
      panY = 0;
      if (rafId === null) renderFrame(simTime);
    },
    setWeather(next) {
      weather = next;
      if (rafId === null) renderFrame(simTime);
    },
    getWeather: () => weather,
    setStaffMode(next) {
      staffMode = next;
      if (rafId === null) renderFrame(simTime);
    },
    getStaffMode: () => staffMode,
    getLogicalSize: () => ({ width: LOGICAL_WIDTH, height: LOGICAL_HEIGHT }),
    renderOnce(t) {
      if (typeof t === 'number') simTime = t;
      renderFrame(simTime);
    },
    destroy() {
      this.stop();
      targetCanvas.removeEventListener('pointermove', onPointerMove);
      targetCanvas.removeEventListener('pointerleave', onPointerLeave);
      staticCache.clear();
    },
  };
}

function drawSunbeamDustMotes(pb, timeSec, glowColor) {
  const s = SCALE_REF;
  for (let k = 0; k < 34; k++) {
    const i = 1.2 + ((k * 2.13) % 14.0);
    const j = 2.0 + ((k * 3.17) % 25.0);
    const z = 10 + ((k * 9 + timeSec * 3.5) % 60);
    const drift = Math.sin(timeSec * 0.9 + k * 1.7) * 2.5 * WORLD_SCALE;
    const p = gridToScreen(i, j, z);
    const alpha = 0.24 + 0.32 * Math.abs(Math.sin(timeSec * 1.3 + k));
    const px = p.x + Math.round(drift);
    pb.blendPixel(px, p.y, glowColor, alpha);
    pb.blendPixel(px + 1, p.y, glowColor, alpha);
    pb.blendPixel(px, p.y + 1, glowColor, alpha);
    pb.blendPixel(px + Math.round(s), p.y + Math.round(s), glowColor, alpha * 0.65);
  }
}
