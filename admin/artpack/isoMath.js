export const LOGICAL_WIDTH = 1160;
export const LOGICAL_HEIGHT = 760;

export const WORLD_SCALE = 3;
export const SCALE_REF = WORLD_SCALE / 2;
export const BUFFER_WIDTH = LOGICAL_WIDTH * WORLD_SCALE;
export const BUFFER_HEIGHT = LOGICAL_HEIGHT * WORLD_SCALE;

export const TILE_W = 32 * WORLD_SCALE;
export const TILE_H = 16 * WORLD_SCALE;
export const HALF_W = 16 * WORLD_SCALE;
export const HALF_H = 8 * WORLD_SCALE;

export const GRID_COLS = 40; // i axis (down-right)
export const GRID_ROWS = 30; // j axis (down-left)
export const WALL_HEIGHT = 162; // two-story wall height in logical z units
export const SLAB_HEIGHT = 14;

export const ORIGIN_X = 500 * WORLD_SCALE;
export const ORIGIN_Y = 174 * WORLD_SCALE;

/**
 * Projects 2:1 isometric grid coordinates (i, j, z in logical height units)
 * into integer 3x UHD buffer pixels (3480x2280).
 * +i goes down-right, +j goes down-left, +z goes up.
 */
export function gridToScreen(i, j, z = 0) {
  return {
    x: Math.round(ORIGIN_X + (i - j) * HALF_W),
    y: Math.round(ORIGIN_Y + (i + j) * HALF_H - z * WORLD_SCALE),
  };
}

/**
 * Inverse projection from logical (1160x760) screen coords onto z = 0 floor plane.
 */
export function screenToGrid(sx, sy) {
  const dx = sx * WORLD_SCALE - ORIGIN_X;
  const dy = sy * WORLD_SCALE - ORIGIN_Y;
  return {
    i: (dx / HALF_W + dy / HALF_H) * 0.5,
    j: (dy / HALF_H - dx / HALF_W) * 0.5,
  };
}
