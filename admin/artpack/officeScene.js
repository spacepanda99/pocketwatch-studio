import {
  drawSleepingCat,
  drawWorkerBody,
  drawWorkerHandsOverlay,
  getChairAnchor,
} from './drawCharacters.js';
import {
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
import { drawAnimatedWallDetails, drawStaticBuildingShell } from './drawRoom.js';
import { LOGICAL_HEIGHT, LOGICAL_WIDTH, gridToScreen } from './isoMath.js';
import { getWeatherColors } from './palette.js';
import { PixelBuffer } from './pixelBuffer.js';
import { WORKERS_DATA } from './workersData.js';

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

  // Per-worker state map for all 23 workers ('working' | 'asleep' | 'idle')
  const workerStates = {};
  for (const w of WORKERS_DATA) {
    workerStates[w.id] = options.initialWorkerStates?.[w.id] ?? 'working';
  }

  const pb = new PixelBuffer(LOGICAL_WIDTH, LOGICAL_HEIGHT);
  const offscreen = document.createElement('canvas');
  offscreen.width = LOGICAL_WIDTH;
  offscreen.height = LOGICAL_HEIGHT;
  const offCtx = offscreen.getContext('2d');

  // Static room pixel cache keyed by weather mode
  const staticCache = new Map();
  let lastRenderBoxes = []; // depth-ordered worker boxes for getWorkerAt(x, y)

  let rafId = null;
  let lastNow = 0;
  let hoveredWorkerId = null;

  function getStaticSnapshot(wMode) {
    let snap = staticCache.get(wMode);
    if (!snap) {
      drawStaticBuildingShell(pb, wMode);
      snap = pb.createSnapshot();
      staticCache.set(wMode, snap);
    }
    return snap;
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

    // 1. Restore cached static 40x30 building shell in < 0.5ms
    const snap = getStaticSnapshot(weather);
    pb.restoreSnapshot(snap);

    // 2. Animated outdoor sky/clouds/rain inside windows & ticking wall clocks
    drawAnimatedWallDetails(pb, timeSec, weather);

    // 3. Depth-sorted dynamic entities: 23 chairs, 23 workers, 23 desks, props, cat
    const items = [];
    const nextBoxes = [];

    // Studio animated props & plants
    items.push(
      {
        depth: 16.5 + 28.4,
        draw: () => drawRenderServer(pb, 16.4, 28.2, timeSec, weather),
      },
      {
        depth: 20.0 + 21.8,
        draw: () => drawStudioCameraRig(pb, 20.0, 21.8, timeSec, weather),
      },
      {
        depth: 32.2 + 16.65,
        draw: () => drawEspressoBar(pb, timeSec, weather),
      },
      {
        depth: 37.6 + 27.6,
        draw: () => drawVinylTurntable(pb, 37.6, 27.6, timeSec),
      },
      // Plants across departments
      {
        depth: 1.2 + 6.4,
        draw: () => drawFloorPlant(pb, 1.2, 6.4, 'palm', timeSec),
      },
      {
        depth: 12.0 + 11.4,
        draw: () => drawFloorPlant(pb, 12.0, 11.4, 'monstera', timeSec),
      },
      {
        depth: 26.0 + 11.4,
        draw: () => drawFloorPlant(pb, 26.0, 11.4, 'palm', timeSec),
      },
      {
        depth: 38.6 + 11.4,
        draw: () => drawFloorPlant(pb, 38.6, 11.4, 'monstera', timeSec),
      },
      {
        depth: 11.8 + 27.8,
        draw: () => drawFloorPlant(pb, 11.8, 27.8, 'monstera', timeSec),
      },
      {
        depth: 32.4 + 27.8,
        draw: () => drawFloorPlant(pb, 32.4, 27.8, 'palm', timeSec),
      },
      // Mochi the sleeping cat on the Break Room rug
      {
        depth: 36.2 + 26.8,
        draw: () => drawSleepingCat(pb, timeSec),
      }
    );

    // All 23 workers + their chairs + their desks
    const showWorkers = staffMode === 'working';
    WORKERS_DATA.forEach((w, idx) => {
      const chair = getChairAnchor(w);
      const wState = workerStates[w.id] ?? 'working';

      items.push({
        depth: chair.i + chair.j - 0.1,
        draw: () => drawOfficeChair(pb, chair.i, chair.j, w.orientation, w.chairRamp),
      });

      if (showWorkers) {
        items.push({
          depth: chair.i + chair.j + 0.08,
          draw: () => {
            const box = drawWorkerBody(pb, w, wState, timeSec, idx);
            nextBoxes.push({ worker: w, state: wState, ...box });
          },
        });
      }

      items.push({
        depth: w.deskI + w.deskW * 0.5 + (w.deskJ + w.deskD * 0.5),
        draw: () => {
          drawWorkerDesk(pb, w, showWorkers ? wState : 'idle', timeSec, weather);
          if (showWorkers) {
            drawWorkerHandsOverlay(pb, w, wState, timeSec, idx);
          }
        },
      });
    });

    items.sort((a, b) => a.depth - b.depth);
    for (const item of items) {
      item.draw();
    }
    lastRenderBoxes = nextBoxes;

    // 4. Twinkling warm bistro string lights along department rails
    drawStringLights(pb, timeSec, weather);

    // 5. Sunlit dust motes across windows
    if (wc.sunbeamAlpha > 0.06) {
      drawSunbeamDustMotes(pb, timeSec, wc.sunGlow);
    }

    // 5. Two turning overhead ceiling fans
    drawCeilingFan(pb, 8.2, 21.8, 122, timeSec, 0.0);
    drawCeilingFan(pb, 34.8, 22.8, 122, timeSec, 1.1);

    // 6. Blit crisp 1160x760 buffer onto target canvas with current scale & pan
    if (offCtx) {
      offCtx.putImageData(pb.imageData, 0, 0);
      const xform = computeTransform();
      const ctx = targetCanvas.getContext('2d');
      if (ctx) {
        ctx.imageSmoothingEnabled = false;
        ctx.fillStyle = '#14100e';
        ctx.fillRect(0, 0, targetCanvas.width, targetCanvas.height);
        ctx.drawImage(offscreen, xform.drawX, xform.drawY, xform.drawW, xform.drawH);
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

  /**
   * Converts canvas-local CSS coordinates (x, y) into logical world coordinates (0..1160, 0..760)
   * and vice-versa.
   */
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
    // Search reverse render order (front-most worker first)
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
    setWorker(id, state) {
      if (!(id in workerStates)) return false;
      if (state !== 'working' && state !== 'asleep' && state !== 'idle') return false;
      workerStates[id] = state;
      if (rafId === null) renderFrame(simTime);
      return true;
    },
    getWorkerAt,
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
    setScale(n) {
      scaleOption = n === 'auto' ? 'auto' : Math.max(0.4, Math.min(4, Number(n) || 1));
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
  for (let k = 0; k < 28; k++) {
    const i = 1.2 + ((k * 2.13) % 14.0);
    const j = 2.0 + ((k * 3.17) % 25.0);
    const z = 10 + ((k * 9 + timeSec * 3.5) % 60);
    const drift = Math.sin(timeSec * 0.9 + k * 1.7) * 2.5;
    const p = gridToScreen(i, j, z);
    const alpha = 0.24 + 0.32 * Math.abs(Math.sin(timeSec * 1.3 + k));
    pb.blendPixel(p.x + Math.round(drift), p.y, glowColor, alpha);
  }
}
