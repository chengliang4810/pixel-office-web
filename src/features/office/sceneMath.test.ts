import { describe, expect, it } from 'vitest';

import { getDeskRect, pointToTile } from './sceneMath';

describe('sceneMath', () => {
  it('maps canvas coordinates to layout tile coordinates', () => {
    expect(pointToTile(95, 143, 48)).toEqual({ col: 1, row: 2 });
  });

  it('creates a centered desk rect inside a tile', () => {
    expect(getDeskRect(2, 3, 48)).toEqual({
      x: 2 * 48 + 6,
      y: 3 * 48 + 8,
      width: 36,
      height: 28,
    });
  });
});
