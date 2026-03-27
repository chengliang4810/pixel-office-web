import { describe, expect, it } from 'vitest';

import { translateFurnitureLabel } from './translations';

describe('translateFurnitureLabel', () => {
  it('translates visible furniture labels into Chinese', () => {
    expect(translateFurnitureLabel('Desk', 'DESK_FRONT')).toBe('办公桌');
    expect(translateFurnitureLabel('Wooden Chair', 'WOODEN_CHAIR_FRONT')).toBe('木椅');
    expect(translateFurnitureLabel('Bookshelf', 'BOOKSHELF')).toBe('书架');
    expect(translateFurnitureLabel('Small Painting', 'SMALL_PAINTING')).toBe('小挂画');
    expect(translateFurnitureLabel('PC', 'PC_FRONT_OFF')).toBe('电脑');
    expect(translateFurnitureLabel('Table', 'TABLE_FRONT')).toBe('桌子');
  });
});
