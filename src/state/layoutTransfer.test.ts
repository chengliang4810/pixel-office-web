import { describe, expect, it } from 'vitest';

import type { OfficeLayout } from '../domain/layout';
import { parseLayoutJson, serializeLayout } from './layoutTransfer';

const layout: OfficeLayout = {
  cols: 2,
  rows: 2,
  tiles: [
    { col: 0, row: 0, kind: 'floor' },
    { col: 1, row: 0, kind: 'accent' },
  ],
  desks: [{ id: 'd1', col: 1, row: 1, label: 'Build Desk' }],
};

describe('layoutTransfer', () => {
  it('serializes layout json in a stable readable form', () => {
    const serialized = serializeLayout(layout);

    expect(serialized).toContain('"cols": 2');
    expect(serialized).toContain('"kind": "accent"');
    expect(serialized).toContain('"label": "Build Desk"');
  });

  it('parses valid layout json', () => {
    const parsed = parseLayoutJson(JSON.stringify(layout));

    expect(parsed).toEqual(layout);
  });

  it('rejects invalid layout payloads', () => {
    expect(() => parseLayoutJson('{"cols":"bad"}')).toThrow(/invalid layout json/i);
  });
});
