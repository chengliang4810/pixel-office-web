import { describe, expect, it } from 'vitest';

import { parseRealtimeMessage } from './protocol';

describe('parseRealtimeMessage', () => {
  it('parses structured event, timeline, connection, and snapshot messages', () => {
    expect(
      parseRealtimeMessage(
        JSON.stringify({
          type: 'event',
          event: { id: 'evt-1', at: 1, type: 'settings.updated', payload: { zoom: 2 } },
        }),
      ),
    ).toEqual({
      type: 'event',
      event: { id: 'evt-1', at: 1, type: 'settings.updated', payload: { zoom: 2 } },
    });

    expect(
      parseRealtimeMessage(
        JSON.stringify({
          type: 'timeline',
          timeline: {
            currentMs: 500,
            durationMs: 3000,
            playbackRate: 1,
            isPlaying: true,
            supportsPlayback: false,
          },
        }),
      ),
    ).toEqual({
      type: 'timeline',
      timeline: {
        currentMs: 500,
        durationMs: 3000,
        playbackRate: 1,
        isPlaying: true,
        supportsPlayback: false,
      },
    });

    expect(
      parseRealtimeMessage(
        JSON.stringify({
          type: 'connection',
          connection: { phase: 'ready', message: 'ok' },
        }),
      ),
    ).toEqual({
      type: 'connection',
      connection: { phase: 'ready', message: 'ok' },
    });

    expect(
      parseRealtimeMessage(
        JSON.stringify({
          type: 'snapshot',
          snapshot: {
            layout: { cols: 1, rows: 1, tiles: [], desks: [] },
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
          },
        }),
      ),
    ).toEqual({
      type: 'snapshot',
      snapshot: {
        layout: { cols: 1, rows: 1, tiles: [], desks: [] },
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
      },
    });
  });

  it('returns a fallback event for raw display-event payloads', () => {
    expect(
      parseRealtimeMessage(
        JSON.stringify({
          id: 'evt-raw',
          at: 1,
          type: 'layout.updated',
          payload: { cols: 1, rows: 1, tiles: [], desks: [] },
        }),
      ),
    ).toEqual({
      type: 'event',
      event: {
        id: 'evt-raw',
        at: 1,
        type: 'layout.updated',
        payload: { cols: 1, rows: 1, tiles: [], desks: [] },
      },
    });
  });

  it('returns null for invalid payloads', () => {
    expect(parseRealtimeMessage('{"type":"unknown"}')).toBeNull();
    expect(parseRealtimeMessage('not-json')).toBeNull();
  });
});
