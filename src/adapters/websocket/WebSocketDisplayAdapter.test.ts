import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { WebSocketDisplayAdapter } from './WebSocketDisplayAdapter';

const snapshot = {
  layout: { cols: 1, rows: 1, tiles: [{ col: 0, row: 0, kind: 'floor' }], desks: [] },
  agents: [],
  assets: { themes: ['signal-dawn'] },
  settings: {
    soundEnabled: false,
    zoom: 2,
    motionMode: 'full',
    showGrid: true,
    theme: 'signal-dawn',
  },
  scenarios: [{ id: 'demo-loop', label: 'Demo Loop' }],
};

class FakeSocket {
  static instances: FakeSocket[] = [];
  listeners = new Map<string, Array<(event?: unknown) => void>>();
  url: string;

  constructor(url: string) {
    this.url = url;
    FakeSocket.instances.push(this);
  }

  addEventListener(type: string, callback: (event?: unknown) => void) {
    const list = this.listeners.get(type) ?? [];
    list.push(callback);
    this.listeners.set(type, list);
  }

  close() {
    this.emit('close');
  }

  emit(type: string, event?: unknown) {
    for (const callback of this.listeners.get(type) ?? []) {
      callback(event);
    }
  }
}

describe('WebSocketDisplayAdapter', () => {
  beforeEach(() => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => snapshot,
    });
    vi.stubGlobal('fetch', fetchMock);
    vi.stubGlobal('WebSocket', FakeSocket as unknown as typeof WebSocket);
    FakeSocket.instances = [];
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('publishes connection transitions for websocket subscribe and close', async () => {
    const adapter = new WebSocketDisplayAdapter({
      mode: 'websocket',
      snapshotUrl: '/api/display/snapshot',
      websocketUrl: 'ws://localhost:3000/display',
    });
    const connectionListener = vi.fn();
    const eventListener = vi.fn();

    await adapter.getInitialSnapshot();
    const unsubscribeConnection = adapter.subscribeConnection(connectionListener);
    const unsubscribe = adapter.subscribe(eventListener);
    const socket = FakeSocket.instances[0]!;

    socket.emit('open');
    socket.emit('message', { data: JSON.stringify({ id: '1', at: 1, type: 'layout.updated', payload: snapshot.layout }) });
    socket.emit('close');

    expect(connectionListener).toHaveBeenCalledWith(
      expect.objectContaining({ phase: 'connecting' }),
    );
    expect(connectionListener).toHaveBeenCalledWith(
      expect.objectContaining({ phase: 'ready' }),
    );
    expect(connectionListener).toHaveBeenCalledWith(
      expect.objectContaining({ phase: 'disconnected' }),
    );
    expect(eventListener).toHaveBeenCalled();

    unsubscribe();
    unsubscribeConnection();
  });

  it('handles structured websocket messages for event, timeline, connection, and snapshot', async () => {
    const adapter = new WebSocketDisplayAdapter({
      mode: 'websocket',
      snapshotUrl: '/api/display/snapshot',
      websocketUrl: 'ws://localhost:3000/display',
    });
    const connectionListener = vi.fn();
    const eventListener = vi.fn();
    const timelineListener = vi.fn();

    await adapter.getInitialSnapshot();
    adapter.subscribeConnection(connectionListener);
    adapter.subscribeTimeline(timelineListener);
    adapter.subscribe(eventListener);
    const socket = FakeSocket.instances[0]!;

    socket.emit('open');
    socket.emit('message', {
      data: JSON.stringify({
        type: 'timeline',
        timeline: {
          currentMs: 900,
          durationMs: 3000,
          playbackRate: 1.5,
          isPlaying: true,
          supportsPlayback: false,
        },
      }),
    });
    socket.emit('message', {
      data: JSON.stringify({
        type: 'connection',
        connection: {
          phase: 'error',
          message: 'server overloaded',
        },
      }),
    });
    socket.emit('message', {
      data: JSON.stringify({
        type: 'event',
        event: {
          id: 'evt-1',
          at: 10,
          type: 'settings.updated',
          payload: snapshot.settings,
        },
      }),
    });
    socket.emit('message', {
      data: JSON.stringify({
        type: 'snapshot',
        snapshot: {
          ...snapshot,
          agents: [
            {
              id: 'a1',
              name: 'Ari',
              title: 'Lead Builder',
              seatId: 'd1',
              status: 'active',
              focus: 'write',
              toolLabel: 'Structured snapshot applied',
              accent: '#5cf2b5',
            },
          ],
        },
      }),
    });

    expect(timelineListener).toHaveBeenCalledWith(
      expect.objectContaining({
        currentMs: 900,
        playbackRate: 1.5,
      }),
    );
    expect(connectionListener).toHaveBeenCalledWith(
      expect.objectContaining({
        phase: 'error',
        message: 'server overloaded',
      }),
    );
    expect(eventListener).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'settings.updated',
      }),
    );
    expect(eventListener).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'agent.created',
      }),
    );
  });
});
