import { beforeEach, describe, expect, it } from 'vitest';

import { createDefaultDisplaySettings } from '../domain/display';
import { loadDisplaySettings, saveDisplaySettings } from './localPersistence';

describe('local display persistence', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('round-trips display settings through localStorage', () => {
    const settings = createDefaultDisplaySettings();
    settings.zoom = 3;
    settings.showGrid = false;

    saveDisplaySettings(settings);

    expect(loadDisplaySettings()).toEqual(settings);
  });
});
