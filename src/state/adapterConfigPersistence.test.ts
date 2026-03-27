import { beforeEach, describe, expect, it } from 'vitest';

import { loadDisplayAdapterConfig, saveDisplayAdapterConfig } from './localPersistence';

describe('adapter config persistence', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('round-trips a saved adapter config through localStorage', () => {
    const config = {
      mode: 'http' as const,
      snapshotUrl: '/api/display/snapshot',
      pollIntervalMs: 1500,
    };

    saveDisplayAdapterConfig(config);

    expect(loadDisplayAdapterConfig()).toEqual(config);
  });
});
