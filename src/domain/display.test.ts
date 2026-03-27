import { describe, expect, it } from 'vitest';

import { createDefaultDisplaySettings, type DisplaySnapshot } from './display';

describe('display domain contracts', () => {
  it('creates default display settings with local-persistence-safe values', () => {
    const settings = createDefaultDisplaySettings();

    expect(settings.soundEnabled).toBe(false);
    expect(settings.zoom).toBe(2);
    expect(settings.motionMode).toBe('full');
  });

  it('describes a snapshot shape that can carry layout, agents, assets, and scenarios', () => {
    const snapshot: DisplaySnapshot = {
      layout: { cols: 1, rows: 1, tiles: [{ col: 0, row: 0, kind: 'floor' }], desks: [] },
      agents: [],
      assets: { themes: ['signal-dawn'] },
      settings: createDefaultDisplaySettings(),
      scenarios: [{ id: 'demo', label: 'Demo Loop' }]
    };

    expect(snapshot.scenarios[0]?.id).toBe('demo');
    expect(snapshot.assets.themes).toContain('signal-dawn');
  });
});
