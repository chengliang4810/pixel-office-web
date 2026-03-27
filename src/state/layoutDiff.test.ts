import { describe, expect, it } from 'vitest';

import type { OfficeLayout } from '../domain/layout';
import { areLayoutsEqual } from './layoutDiff';

const baseLayout: OfficeLayout = {
  cols: 2,
  rows: 2,
  tiles: [
    { col: 0, row: 0, kind: 'floor' },
    { col: 1, row: 0, kind: 'accent' },
  ],
  desks: [{ id: 'd1', col: 1, row: 1, label: 'Build Desk' }],
};

describe('areLayoutsEqual', () => {
  it('returns true for structurally equal layouts', () => {
    expect(
      areLayoutsEqual(baseLayout, {
        cols: 2,
        rows: 2,
        tiles: [
          { col: 0, row: 0, kind: 'floor' },
          { col: 1, row: 0, kind: 'accent' },
        ],
        desks: [{ id: 'd1', col: 1, row: 1, label: 'Build Desk' }],
      }),
    ).toBe(true);
  });

  it('returns false when tile or desk content changes', () => {
    expect(
      areLayoutsEqual(baseLayout, {
        ...baseLayout,
        tiles: [
          { col: 0, row: 0, kind: 'wall' },
          { col: 1, row: 0, kind: 'accent' },
        ],
      }),
    ).toBe(false);
  });
});
