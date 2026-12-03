export const GRID_CONFIG = {
  gridCount: 10,     // 10 x 10 ô
  cellSize: 0.5,     // 1 ô = 0.5m (0.5 unit)
  wallHeight: 5,     // Tường cao 5 ô = 2.5m
};

export const ROOM_SIZE = GRID_CONFIG.gridCount * GRID_CONFIG.cellSize; // 5.0m
export const WALL_HEIGHT_WORLD = GRID_CONFIG.wallHeight * GRID_CONFIG.cellSize; // 2.5m
export const WALL_THICKNESS = 0.15;

// Chuyển tọa độ ô (gx: 0..9, gz: 0..9) sang tọa độ thế giới (x, z) tại tâm ô
export function gridToWorld(gx, gz) {
  const half = ROOM_SIZE / 2;
  const x = -half + (gx + 0.5) * GRID_CONFIG.cellSize;
  const z = -half + (gz + 0.5) * GRID_CONFIG.cellSize;
  return { x, z };
}

// Chuyển tọa độ thế giới (x, z) về chỉ số ô lưới (gx, gz)
export function worldToGrid(x, z) {
  const half = ROOM_SIZE / 2;
  const gx = Math.floor((x + half) / GRID_CONFIG.cellSize);
  const gz = Math.floor((z + half) / GRID_CONFIG.cellSize);
  return { gx, gz };
}

// Kiểm tra ô có nằm trong phạm vi 10x10 không
export function isInsideGrid(gx, gz, w = 1, d = 1) {
  return gx >= 0 && gz >= 0 && gx + w <= GRID_CONFIG.gridCount && gz + d <= GRID_CONFIG.gridCount;
}