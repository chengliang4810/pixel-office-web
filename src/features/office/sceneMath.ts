export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function pointToTile(x: number, y: number, tileSize: number): { col: number; row: number } {
  return {
    col: Math.floor(x / tileSize),
    row: Math.floor(y / tileSize),
  };
}

export function getDeskRect(col: number, row: number, tileSize: number): Rect {
  return {
    x: col * tileSize + 6,
    y: row * tileSize + 8,
    width: tileSize - 12,
    height: tileSize - 20,
  };
}

export function isInsideRect(x: number, y: number, rect: Rect): boolean {
  return x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height;
}
