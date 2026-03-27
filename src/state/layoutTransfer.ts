import type { Desk, OfficeLayout, OfficeTile, TileKind } from '../domain/layout';

const LAYOUT_FILE_NAME = 'pixel-office-layout.json';

function isTileKind(value: unknown): value is TileKind {
  return value === 'floor' || value === 'accent' || value === 'wall';
}

function isOfficeTile(value: unknown): value is OfficeTile {
  if (!value || typeof value !== 'object') return false;
  const tile = value as Record<string, unknown>;
  return (
    typeof tile.col === 'number' &&
    typeof tile.row === 'number' &&
    isTileKind(tile.kind)
  );
}

function isDesk(value: unknown): value is Desk {
  if (!value || typeof value !== 'object') return false;
  const desk = value as Record<string, unknown>;
  return (
    typeof desk.id === 'string' &&
    typeof desk.col === 'number' &&
    typeof desk.row === 'number' &&
    typeof desk.label === 'string'
  );
}

function isOfficeLayout(value: unknown): value is OfficeLayout {
  if (!value || typeof value !== 'object') return false;
  const layout = value as Record<string, unknown>;
  return (
    typeof layout.cols === 'number' &&
    typeof layout.rows === 'number' &&
    Array.isArray(layout.tiles) &&
    layout.tiles.every(isOfficeTile) &&
    Array.isArray(layout.desks) &&
    layout.desks.every(isDesk)
  );
}

export function serializeLayout(layout: OfficeLayout): string {
  return JSON.stringify(layout, null, 2);
}

export function parseLayoutJson(raw: string): OfficeLayout {
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!isOfficeLayout(parsed)) {
      throw new Error('invalid');
    }
    return parsed;
  } catch {
    throw new Error('Invalid layout JSON');
  }
}

export function downloadLayoutJson(layout: OfficeLayout, fileName = LAYOUT_FILE_NAME): void {
  const blob = new Blob([serializeLayout(layout)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
