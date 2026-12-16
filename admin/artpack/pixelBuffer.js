import { HALF_H, HALF_W, WORLD_SCALE, gridToScreen } from './isoMath.js';
import { PALETTE } from './palette.js';

const BAYER_2X2 = [
  [0, 2],
  [3, 1],
];

const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

export class PixelBuffer {
  constructor(width, height, transparent = false) {
    this.width = width;
    this.height = height;
    this.imageData = new ImageData(width, height);
    this.data = this.imageData.data;
    this.depthBuf = new Float32Array(width * height);
    this.depthBuf.fill(-1e6);
    this.depthEnabled = false;
    this.currentDepth = -1e6;
    this.overrideDepth = null;
    if (transparent) {
      this.clearTransparent();
    }
  }

  clearTransparent() {
    this.data.fill(0);
    this.depthBuf.fill(-1e6);
  }

  setDepthMode(enabled, fixedDepth = -1e6, overrideDepth = null) {
    this.depthEnabled = enabled;
    this.currentDepth = fixedDepth;
    this.overrideDepth = overrideDepth;
  }

  createSnapshot() {
    return {
      pixels: new Uint8ClampedArray(this.data),
      depth: new Float32Array(this.depthBuf),
    };
  }

  restoreSnapshot(snap) {
    this.data.set(snap.pixels);
    this.depthBuf.set(snap.depth);
  }

  setPixel(x, y, c) {
    if (!c) return;
    const ix = x | 0;
    const iy = y | 0;
    if (ix < 0 || ix >= this.width || iy < 0 || iy >= this.height) return;
    const pIdx = iy * this.width + ix;
    const idx = pIdx * 4;
    this.data[idx] = c.r;
    this.data[idx + 1] = c.g;
    this.data[idx + 2] = c.b;
    this.data[idx + 3] = 255;
    if (this.depthEnabled) {
      this.depthBuf[pIdx] = this.overrideDepth !== null ? this.overrideDepth : this.currentDepth;
    }
  }

  setPixelWithDepth(x, y, c, depth) {
    if (!c) return;
    const ix = x | 0;
    const iy = y | 0;
    if (ix < 0 || ix >= this.width || iy < 0 || iy >= this.height) return;
    const pIdx = iy * this.width + ix;
    const idx = pIdx * 4;
    this.data[idx] = c.r;
    this.data[idx + 1] = c.g;
    this.data[idx + 2] = c.b;
    this.data[idx + 3] = 255;
    if (this.depthEnabled) {
      this.depthBuf[pIdx] = this.overrideDepth !== null ? this.overrideDepth : depth;
    }
  }

  blendPixel(x, y, c, alpha) {
    if (!c) return;
    const ix = x | 0;
    const iy = y | 0;
    if (ix < 0 || ix >= this.width || iy < 0 || iy >= this.height) return;
    const idx = (iy * this.width + ix) * 4;
    const inv = 1 - alpha;
    this.data[idx] = (this.data[idx] * inv + c.r * alpha + 0.5) | 0;
    this.data[idx + 1] = (this.data[idx + 1] * inv + c.g * alpha + 0.5) | 0;
    this.data[idx + 2] = (this.data[idx + 2] * inv + c.b * alpha + 0.5) | 0;
    this.data[idx + 3] = 255;
  }

  addGlowPixel(x, y, c, strength) {
    if (!c) return;
    const ix = x | 0;
    const iy = y | 0;
    if (ix < 0 || ix >= this.width || iy < 0 || iy >= this.height) return;
    const idx = (iy * this.width + ix) * 4;
    this.data[idx] = Math.min(255, (this.data[idx] + c.r * strength) | 0);
    this.data[idx + 1] = Math.min(255, (this.data[idx + 1] + c.g * strength) | 0);
    this.data[idx + 2] = Math.min(255, (this.data[idx + 2] + c.b * strength) | 0);
  }

  setDitheredPixel(x, y, a, b, t) {
    const ix = x | 0;
    const iy = y | 0;
    const threshold = (BAYER_4X4[iy & 3][ix & 3] + 0.5) / 16;
    this.setPixel(ix, iy, t > threshold ? b : a);
  }

  setCheckerBlend(x, y, c, alpha, density = 0.5) {
    const ix = x | 0;
    const iy = y | 0;
    const threshold = (BAYER_2X2[iy & 1][ix & 1] + 0.5) / 4;
    if (density > threshold) {
      this.blendPixel(ix, iy, c, alpha);
    }
  }

  fillRect(x, y, w, h, c) {
    if (!c) return;
    const x0 = Math.max(0, x | 0);
    const y0 = Math.max(0, y | 0);
    const x1 = Math.min(this.width, (x + w) | 0);
    const y1 = Math.min(this.height, (y + h) | 0);
    const dVal = this.overrideDepth !== null ? this.overrideDepth : this.currentDepth;
    for (let py = y0; py < y1; py++) {
      for (let px = x0; px < x1; px++) {
        const pIdx = py * this.width + px;
        const idx = pIdx * 4;
        this.data[idx] = c.r;
        this.data[idx + 1] = c.g;
        this.data[idx + 2] = c.b;
        this.data[idx + 3] = 255;
        if (this.depthEnabled) {
          this.depthBuf[pIdx] = dVal;
        }
      }
    }
  }

  fillRectDithered(x, y, w, h, topColor, bottomColor) {
    const x0 = Math.max(0, x | 0);
    const y0 = Math.max(0, y | 0);
    const x1 = Math.min(this.width, (x + w) | 0);
    const y1 = Math.min(this.height, (y + h) | 0);
    const span = Math.max(1, h - 1);
    for (let py = y0; py < y1; py++) {
      const t = (py - y) / span;
      for (let px = x0; px < x1; px++) {
        this.setDitheredPixel(px, py, topColor, bottomColor, t);
      }
    }
  }

  fillEllipse(cx, cy, rx, ry, c) {
    if (!c) return;
    const minX = Math.floor(cx - rx);
    const maxX = Math.ceil(cx + rx);
    const minY = Math.floor(cy - ry);
    const maxY = Math.ceil(cy + ry);
    const rx2 = Math.max(0.5, rx);
    const ry2 = Math.max(0.5, ry);
    for (let py = minY; py <= maxY; py++) {
      for (let px = minX; px <= maxX; px++) {
        const nx = (px - cx) / rx2;
        const ny = (py - cy) / ry2;
        if (nx * nx + ny * ny <= 1.0) {
          this.setPixel(px, py, c);
        }
      }
    }
  }

  fillDitheredShadowEllipse(cx, cy, rx, ry, alpha = 0.28) {
    const minX = Math.floor(cx - rx);
    const maxX = Math.ceil(cx + rx);
    const minY = Math.floor(cy - ry);
    const maxY = Math.ceil(cy + ry);
    for (let py = minY; py <= maxY; py++) {
      for (let px = minX; px <= maxX; px++) {
        const nx = (px - cx) / rx;
        const ny = (py - cy) / ry;
        const dist = nx * nx + ny * ny;
        if (dist <= 0.65) {
          this.blendPixel(px, py, PALETTE.shadow, alpha);
        } else if (dist <= 1.0) {
          const edgeAlpha = alpha * (1 - (dist - 0.65) / 0.35) * 0.8;
          if (edgeAlpha > 0.03) this.blendPixel(px, py, PALETTE.shadow, edgeAlpha);
        }
      }
    }
  }

  drawLine(x0, y0, x1, y1, c) {
    if (!c) return;
    let ix0 = Math.round(x0);
    let iy0 = Math.round(y0);
    const ix1 = Math.round(x1);
    const iy1 = Math.round(y1);
    const dx = Math.abs(ix1 - ix0);
    const dy = Math.abs(iy1 - iy0);
    const sx = ix0 < ix1 ? 1 : -1;
    const sy = iy0 < iy1 ? 1 : -1;
    let err = dx - dy;

    while (true) {
      this.setPixel(ix0, iy0, c);
      if (ix0 === ix1 && iy0 === iy1) break;
      const e2 = 2 * err;
      if (e2 > -dy) {
        err -= dy;
        ix0 += sx;
      }
      if (e2 < dx) {
        err += dx;
        iy0 += sy;
      }
    }
  }

  fillIsoParallelogram(i0, j0, wCols, dRows, z, pixelFn) {
    const pTop = gridToScreen(i0, j0, z);
    const pRight = gridToScreen(i0 + wCols, j0, z);
    const pBottom = gridToScreen(i0 + wCols, j0 + dRows, z);
    const pLeft = gridToScreen(i0, j0 + dRows, z);

    const minX = Math.max(0, Math.min(pLeft.x, pTop.x, pRight.x, pBottom.x) - 1);
    const maxX = Math.min(this.width - 1, Math.max(pLeft.x, pTop.x, pRight.x, pBottom.x) + 1);
    const minY = Math.max(0, Math.min(pTop.y, pLeft.y, pRight.y, pBottom.y) - 1);
    const maxY = Math.min(this.height - 1, Math.max(pBottom.y, pLeft.y, pRight.y, pTop.y) + 1);

    const originX = pTop.x;
    const originY = pTop.y;
    const invW = 1 / wCols;
    const invD = 1 / dRows;

    for (let py = minY; py <= maxY; py++) {
      const dy = py - originY;
      const dyH = dy / HALF_H;
      for (let px = minX; px <= maxX; px++) {
        const dxW = (px - originX) / HALF_W;
        const u = (dxW + dyH) * 0.5 * invW;
        const v = (dyH - dxW) * 0.5 * invD;
        if (u >= -0.001 && u <= 1.001 && v >= -0.001 && v <= 1.001) {
          const cu = u < 0 ? 0 : u > 1 ? 1 : u;
          const cv = v < 0 ? 0 : v > 1 ? 1 : v;
          const c = pixelFn(px, py, cu, cv);
          if (c) {
            const d = i0 + cu * wCols + (j0 + cv * dRows);
            this.setPixelWithDepth(px, py, c, d);
          }
        }
      }
    }
  }

  fillIsoFrontLeftFace(i0, jFront, wCols, zBottom, hPx, pixelFn) {
    const pStart = gridToScreen(i0, jFront, zBottom);
    const pEnd = gridToScreen(i0 + wCols, jFront, zBottom);
    const spanX = Math.max(1, pEnd.x - pStart.x);
    const scaledH = hPx <= 0 ? 0 : Math.max(1, Math.round(hPx * WORLD_SCALE));
    const hDenom = Math.max(1, scaledH - 1);
    for (let px = pStart.x; px <= pEnd.x; px++) {
      const u = (px - pStart.x) / spanX;
      const baseBottomY = Math.round(pStart.y + u * (pEnd.y - pStart.y));
      const d = i0 + u * wCols + jFront;
      for (let h = 0; h < scaledH; h++) {
        const py = baseBottomY - h;
        const c = pixelFn(px, py, u, h / hDenom);
        if (c) this.setPixelWithDepth(px, py, c, d);
      }
    }
  }

  fillIsoFrontRightFace(iRight, j0, dRows, zBottom, hPx, pixelFn) {
    const pStart = gridToScreen(iRight, j0, zBottom);
    const pEnd = gridToScreen(iRight, j0 + dRows, zBottom);
    const spanX = Math.max(1, pStart.x - pEnd.x);
    const scaledH = hPx <= 0 ? 0 : Math.max(1, Math.round(hPx * WORLD_SCALE));
    const hDenom = Math.max(1, scaledH - 1);
    for (let px = pEnd.x; px <= pStart.x; px++) {
      const v = (pStart.x - px) / spanX;
      const baseBottomY = Math.round(pStart.y + v * (pEnd.y - pStart.y));
      const d = iRight + (j0 + v * dRows);
      for (let h = 0; h < scaledH; h++) {
        const py = baseBottomY - h;
        const c = pixelFn(px, py, v, h / hDenom);
        if (c) this.setPixelWithDepth(px, py, c, d);
      }
    }
  }

  drawIsoBox(i0, j0, wCols, dRows, zBottom, hPx, ramp, options = {}) {
    if (!ramp) return;
    const dither = options.ditherFaces ?? true;
    const outline = options.outline ?? true;
    const topHi = options.topHighlight ?? true;
    const zTop = zBottom + hPx;

    const prevOverride = this.overrideDepth;
    if (options.depth !== undefined) {
      this.overrideDepth = options.depth;
    }

    this.fillIsoParallelogram(i0, j0, wCols, dRows, zTop, (px, py, u, v) => {
      if (topHi && (u < 0.05 || v < 0.05)) return ramp.topHi;
      if (dither && (u > 0.84 || v > 0.84) && BAYER_4X4[py & 3][px & 3] < 4) return ramp.left;
      return ramp.top;
    });

    if (hPx > 0) {
      this.fillIsoFrontLeftFace(i0, j0 + dRows, wCols, zBottom, hPx, (px, py, u, hr) => {
        if (dither && hr > 0.88 && u > 0.06 && u < 0.94) return ramp.top;
        if (dither && hr < 0.16 && BAYER_4X4[py & 3][px & 3] < 5) return ramp.right;
        return ramp.left;
      });
      this.fillIsoFrontRightFace(i0 + wCols, j0, dRows, zBottom, hPx, (px, py, _v, hr) => {
        if (dither && hr < 0.18 && BAYER_4X4[py & 3][px & 3] < 5) return ramp.outline;
        return ramp.right;
      });
    }

    const tTop = gridToScreen(i0, j0, zTop);
    const tRight = gridToScreen(i0 + wCols, j0, zTop);
    const tBottom = gridToScreen(i0 + wCols, j0 + dRows, zTop);
    const tLeft = gridToScreen(i0, j0 + dRows, zTop);

    const bRight = gridToScreen(i0 + wCols, j0, zBottom);
    const bBottom = gridToScreen(i0 + wCols, j0 + dRows, zBottom);
    const bLeft = gridToScreen(i0, j0 + dRows, zBottom);

    const prevDepth = this.currentDepth;
    this.currentDepth = options.depth !== undefined ? options.depth : i0 + wCols * 0.5 + (j0 + dRows * 0.5);

    if (topHi) {
      this.drawLine(tLeft.x + 1, tLeft.y, tBottom.x, tBottom.y - 1, ramp.topHi);
      this.drawLine(tBottom.x, tBottom.y - 1, tRight.x - 1, tRight.y, ramp.topHi);
    }

    if (outline) {
      this.drawLine(tTop.x, tTop.y, tRight.x, tRight.y, ramp.outline);
      this.drawLine(tTop.x, tTop.y, tLeft.x, tLeft.y, ramp.outline);
      if (hPx > 0) {
        this.drawLine(tLeft.x, tLeft.y, bLeft.x, bLeft.y, ramp.outline);
        this.drawLine(tRight.x, tRight.y, bRight.x, bRight.y, ramp.outline);
        this.drawLine(bLeft.x, bLeft.y, bBottom.x, bBottom.y, ramp.outline);
        this.drawLine(bBottom.x, bBottom.y, bRight.x, bRight.y, ramp.outline);
        this.drawLine(tBottom.x, tBottom.y, bBottom.x, bBottom.y, ramp.right);
      } else {
        this.drawLine(tLeft.x, tLeft.y, tBottom.x, tBottom.y, ramp.outline);
        this.drawLine(tBottom.x, tBottom.y, tRight.x, tRight.y, ramp.outline);
      }
    }

    this.currentDepth = prevDepth;
    this.overrideDepth = prevOverride;
  }

  applyAmbientGrade(tint, strength) {
    if (strength <= 0) return;
    const d = this.data;
    const inv = 1 - strength;
    const tr = tint.r * strength;
    const tg = tint.g * strength;
    const tb = tint.b * strength;
    const len = d.length;
    for (let i = 0; i < len; i += 4) {
      d[i] = (d[i] * inv + tr + 0.5) | 0;
      d[i + 1] = (d[i + 1] * inv + tg + 0.5) | 0;
      d[i + 2] = (d[i + 2] * inv + tb + 0.5) | 0;
    }
  }
}
