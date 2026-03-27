import { afterEach, describe, expect, it, vi } from 'vitest';

import { HttpDisplayAdapter } from './HttpDisplayAdapter';

const snapshot = {
  layout: { cols: 1, rows: 1, tiles: [{ col: 0, row: 0, kind: 'floor' }], desks: [] },
  agents: [
    {
      id: 'a1',
      name: 'Ari',
      title: 'Lead Builder',
      seatId: 'd1',
      status: 'active',
      focus: 'write',
      toolLabel: 'Initial snapshot',
      accent: '#5cf2b5',
    },
  ],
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

describe('HttpDisplayAdapter', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('loads the initial snapshot over fetch and keeps subscriptions as a no-op hook', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => snapshot,
    });
    vi.stubGlobal('fetch', fetchMock);

    const adapter = new HttpDisplayAdapter({
      mode: 'http',
      snapshotUrl: '/api/display/snapshot',
    });
    const connectionListener = vi.fn();
    const unsubscribe = adapter.subscribe(() => {
      throw new Error('http adapter should not emit events on its own');
    });
    const unsubscribeConnection = adapter.subscribeConnection(connectionListener);

    await expect(adapter.getInitialSnapshot()).resolves.toEqual(snapshot);
    expect(fetchMock).toHaveBeenCalledWith('/api/display/snapshot');
    expect(unsubscribe).toEqual(expect.any(Function));
    expect(connectionListener).toHaveBeenCalledWith(
      expect.objectContaining({ phase: 'loading' }),
    );
    expect(connectionListener).toHaveBeenCalledWith(
      expect.objectContaining({ phase: 'ready' }),
    );
    unsubscribeConnection();
  });

  it('publishes an error connection state when the snapshot request fails', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
    });
    vi.stubGlobal('fetch', fetchMock);

    const adapter = new HttpDisplayAdapter({
      mode: 'http',
      snapshotUrl: '/api/display/snapshot',
    });
    const connectionListener = vi.fn();
    adapter.subscribeConnection(connectionListener);

    await expect(adapter.getInitialSnapshot()).rejects.toThrow(/failed to load display snapshot/i);
    expect(connectionListener).toHaveBeenCalledWith(
      expect.objectContaining({ phase: 'error' }),
    );
  });

  it('polls the snapshot endpoint and emits diff events when data changes', async () => {
    vi.useFakeTimers();

    const secondSnapshot = {
      ...snapshot,
      agents: [
        {
          ...snapshot.agents[0]!,
          id: 'a1',
          name: 'Ari',
          title: 'Lead Builder',
          seatId: 'd1',
          status: 'active',
          focus: 'write',
          toolLabel: 'Polling update applied',
          accent: '#5cf2b5',
        },
      ],
    };
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => snapshot,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => secondSnapshot,
      });
    vi.stubGlobal('fetch', fetchMock);

    const adapter = new HttpDisplayAdapter({
      mode: 'http',
      snapshotUrl: '/api/display/snapshot',
      pollIntervalMs: 1000,
    });
    const eventListener = vi.fn();

    await adapter.getInitialSnapshot();
    const unsubscribe = adapter.subscribe(eventListener);

    await vi.advanceTimersByTimeAsync(1100);

    expect(eventListener).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'agent.updated',
      }),
    );

    unsubscribe();
  });

  it('refreshes on demand and emits diff events against the last snapshot', async () => {
    const secondSnapshot = {
      ...snapshot,
      agents: [
        {
          ...snapshot.agents[0]!,
          toolLabel: 'Manual refresh applied',
        },
      ],
    };
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => snapshot,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => secondSnapshot,
      });
    vi.stubGlobal('fetch', fetchMock);

    const adapter = new HttpDisplayAdapter({
      mode: 'http',
      snapshotUrl: '/api/display/snapshot',
    });
    const eventListener = vi.fn();
    const connectionListener = vi.fn();
    adapter.subscribeConnection(connectionListener);

    await adapter.getInitialSnapshot();
    adapter.subscribe(eventListener);
    await adapter.refresh();

    expect(eventListener).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'agent.updated',
      }),
    );
    expect(connectionListener).toHaveBeenCalledWith(
      expect.objectContaining({
        phase: 'ready',
        lastSyncedAt: expect.any(Number),
      }),
    );
  });
});
