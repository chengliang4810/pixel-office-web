export type TileKind = 'floor' | 'accent' | 'wall';

export interface OfficeTile {
  col: number;
  row: number;
  kind: TileKind;
}

export interface Desk {
  id: string;
  col: number;
  row: number;
  label: string;
}

export interface OfficeLayout {
  cols: number;
  rows: number;
  tiles: OfficeTile[];
  desks: Desk[];
}

export function cloneLayout(layout: OfficeLayout): OfficeLayout {
  return {
    ...layout,
    tiles: layout.tiles.map((tile) => ({ ...tile })),
    desks: layout.desks.map((desk) => ({ ...desk })),
  };
}

export function cycleTileKind(kind: TileKind): TileKind {
  if (kind === 'floor') return 'accent';
  if (kind === 'accent') return 'wall';
  return 'floor';
}

export function updateTileKind(layout: OfficeLayout, col: number, row: number): OfficeLayout {
  const next = cloneLayout(layout);
  const existing = next.tiles.find((tile) => tile.col === col && tile.row === row);

  if (existing) {
    existing.kind = cycleTileKind(existing.kind);
  } else {
    next.tiles.push({ col, row, kind: 'accent' });
  }

  return next;
}
