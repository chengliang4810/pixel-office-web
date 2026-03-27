import { describe, expect, it } from 'vitest';

import { resolveAdapterConfig } from './runtimeConfig';

describe('resolveAdapterConfig', () => {
  it('falls back to mock mode when no env is provided', () => {
    expect(resolveAdapterConfig({})).toEqual({ mode: 'mock' });
  });

  it('builds an HTTP adapter config from env values', () => {
    expect(
      resolveAdapterConfig({
        VITE_DISPLAY_ADAPTER_MODE: 'http',
        VITE_DISPLAY_SNAPSHOT_URL: '/api/display/snapshot',
        VITE_DISPLAY_POLL_INTERVAL_MS: '1500',
      }),
    ).toEqual({
      mode: 'http',
      snapshotUrl: '/api/display/snapshot',
      pollIntervalMs: 1500,
    });
  });

  it('builds a websocket adapter config when both snapshot and socket urls exist', () => {
    expect(
      resolveAdapterConfig({
        VITE_DISPLAY_ADAPTER_MODE: 'websocket',
        VITE_DISPLAY_SNAPSHOT_URL: '/api/display/snapshot',
        VITE_DISPLAY_WEBSOCKET_URL: 'ws://localhost:3000/display',
      }),
    ).toEqual({
      mode: 'websocket',
      snapshotUrl: '/api/display/snapshot',
      websocketUrl: 'ws://localhost:3000/display',
    });
  });
});
