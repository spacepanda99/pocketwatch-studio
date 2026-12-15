export const LOGICAL_WIDTH = 1160;
export const LOGICAL_HEIGHT = 760;

export const TILE_W = 32;
export const TILE_H = 16;
export const HALF_W = 16;
export const HALF_H = 8;

export const GRID_COLS = 40; // i axis (down-right)
export const GRID_ROWS = 30; // j axis (down-left)
export const WALL_HEIGHT = 124;
export const SLAB_HEIGHT = 14;

export const ORIGIN_X = 500;
export const ORIGIN_Y = 148;

/**
 * Projects 2:1 isometric grid coordinates (i, j, z in pixels) to integer world pixels.
 * +i goes down-right, +j goes down-left, +z goes up.
 */
export function gridToScreen(i, j, z = 0) {
  return {
    x: Math.round(ORIGIN_X + (i - j) * HALF_W),
    y: Math.round(ORIGIN_Y + (i + j) * HALF_H - z),
  };
}

/**
 * Inverse projection on z = 0 floor plane.
 */
export function screenToGrid(sx, sy) {
  const dx = sx - ORIGIN_X;
  const dy = sy - ORIGIN_Y;
  return {
    i: (dx / HALF_W + dy / HALF_H) * 0.5,
    j: (dy / HALF_H - dx / HALF_W) * 0.5,
  };
}
