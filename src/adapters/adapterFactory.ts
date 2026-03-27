import { HttpDisplayAdapter } from './http/HttpDisplayAdapter';
import { MockDisplayAdapter } from './mock/MockDisplayAdapter';
import type { DisplayAdapter, DisplayAdapterConfig } from './types';
import { WebSocketDisplayAdapter } from './websocket/WebSocketDisplayAdapter';

export function createDisplayAdapter(
  config: DisplayAdapterConfig = { mode: 'mock' },
): DisplayAdapter {
  switch (config.mode) {
    case undefined:
    case 'mock':
      return new MockDisplayAdapter();
    case 'http':
      return new HttpDisplayAdapter(config);
    case 'websocket':
      return new WebSocketDisplayAdapter(config);
  }
}
