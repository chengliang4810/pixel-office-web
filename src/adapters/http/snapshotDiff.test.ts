import { describe, expect, it } from 'vitest';

import type { DisplaySnapshot } from '../../domain/display';
import { diffSnapshots } from './snapshotDiff';

function createSnapshot(): DisplaySnapshot {
  return {
    layout: {
      cols: 1,
      rows: 1,
      tiles: [{ col: 0, row: 0, kind: 'floor' }],
      desks: [{ id: 'd1', col: 0, row: 0, label: 'Desk 1' }],
    },
    agents: [
      {
        id: 'a1',
        name: 'Ari',
        title: 'Lead Builder',
        seatId: 'd1',
        status: 'active',
        focus: 'write',
        toolLabel: 'Drafting shell',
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
}

describe('diffSnapshots', () => {
  it('creates update, create, remove, layout, and settings events from snapshot changes', () => {
    const after = createSnapshot();
    after.layout.tiles = [{ col: 0, row: 0, kind: 'accent' }];
    after.settings.zoom = 3;
    after.agents[0] = {
      ...after.agents[0]!,
      toolLabel: 'Reviewing diff',
    };
    after.agents.push({
      id: 'a2',
      name: 'Mina',
      title: 'Research Agent',
      seatId: 'd1',
      status: 'waiting',
      focus: 'read',
      toolLabel: 'Waiting for API',
      accent: '#f2d45c',
    });

    const removedBefore = createSnapshot();
    removedBefore.agents.push({
      id: 'a3',
      name: 'Seth',
      title: 'QA Agent',
      seatId: 'd1',
      status: 'waiting',
      focus: 'review',
      toolLabel: 'Reviewing tests',
      accent: '#f27b7b',
    });

    const events = diffSnapshots(removedBefore, after, 1000);

    expect(events.map((event) => event.type)).toEqual(
      expect.arrayContaining([
        'layout.updated',
        'settings.updated',
        'agent.updated',
        'agent.created',
        'agent.removed',
      ]),
    );
  });

  it('returns no events when snapshots are equal', () => {
    const snapshot = createSnapshot();
    expect(diffSnapshots(snapshot, snapshot, 1000)).toEqual([]);
  });
});
