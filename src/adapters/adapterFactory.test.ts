import { describe, expect, it } from 'vitest';

import { HttpDisplayAdapter } from './http/HttpDisplayAdapter';
import { MockDisplayAdapter } from './mock/MockDisplayAdapter';
import { createDisplayAdapter } from './adapterFactory';
import { WebSocketDisplayAdapter } from './websocket/WebSocketDisplayAdapter';

describe('createDisplayAdapter', () => {
  it('creates a mock adapter by default', () => {
    expect(createDisplayAdapter()).toBeInstanceOf(MockDisplayAdapter);
  });

  it('creates an HTTP adapter for snapshot-only integration', () => {
    expect(
      createDisplayAdapter({
        mode: 'http',
        snapshotUrl: '/api/display/snapshot',
      }),
    ).toBeInstanceOf(HttpDisplayAdapter);
  });

  it('creates a WebSocket adapter for realtime integration', () => {
    expect(
      createDisplayAdapter({
        mode: 'websocket',
        snapshotUrl: '/api/display/snapshot',
        websocketUrl: 'ws://localhost:3000/display',
      }),
    ).toBeInstanceOf(WebSocketDisplayAdapter);
  });
});
