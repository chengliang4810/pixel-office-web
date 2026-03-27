import type { AgentSnapshot } from '../../domain/agent';
import {
  createDefaultDisplaySettings,
  type DisplayEvent,
  type DisplaySnapshot,
} from '../../domain/display';
import type { OfficeLayout } from '../../domain/layout';

export interface MockScenario {
  id: string;
  label: string;
  snapshot: DisplaySnapshot;
  events: DisplayEvent[];
}

function createLayout(): OfficeLayout {
  const tiles: OfficeLayout['tiles'] = [];

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 12; col++) {
      const kind = row === 2 || row === 5 ? 'accent' : 'floor';
      tiles.push({ col, row, kind });
    }
  }

  return {
    cols: 12,
    rows: 8,
    tiles,
    desks: [
      { id: 'd1', col: 2, row: 1, label: 'North Relay' },
      { id: 'd2', col: 5, row: 1, label: 'Build Desk' },
      { id: 'd3', col: 8, row: 1, label: 'Review Bay' },
      { id: 'd4', col: 2, row: 6, label: 'Ops Desk' },
      { id: 'd5', col: 5, row: 6, label: 'Research Desk' },
      { id: 'd6', col: 8, row: 6, label: 'Launch Rail' },
    ],
  };
}

function createAgents(): AgentSnapshot[] {
  return [
    {
      id: 'a1',
      name: 'Ari',
      title: 'Lead Builder',
      seatId: 'd2',
      status: 'active',
      focus: 'write',
      toolLabel: 'Writing app shell',
      accent: '#5cf2b5',
    },
    {
      id: 'a2',
      name: 'Mina',
      title: 'Research Agent',
      seatId: 'd5',
      status: 'active',
      focus: 'read',
      toolLabel: 'Reviewing layout data',
      accent: '#f2d45c',
    },
    {
      id: 'a3',
      name: 'Seth',
      title: 'QA Agent',
      seatId: 'd3',
      status: 'waiting',
      focus: 'review',
      toolLabel: 'Awaiting approval',
      accent: '#f27b7b',
    },
  ];
}

function createSnapshot(labelA: string, labelB: string, labelC: string): DisplaySnapshot {
  const agents = createAgents();
  agents[0]!.toolLabel = labelA;
  agents[1]!.toolLabel = labelB;
  agents[2]!.toolLabel = labelC;

  return {
    layout: createLayout(),
    agents,
    assets: { themes: ['signal-dawn', 'midnight-amber'] },
    settings: createDefaultDisplaySettings(),
    scenarios: [
      { id: 'demo-loop', label: 'Demo Loop' },
      { id: 'handoff-cycle', label: 'Handoff Cycle' },
    ],
  };
}

export const scenarios: MockScenario[] = [
  {
    id: 'demo-loop',
    label: 'Demo Loop',
    snapshot: createSnapshot('Writing app shell', 'Reading API notes', 'Awaiting approval'),
    events: [
      {
        id: 'demo-1',
        at: 800,
        type: 'agent.status.changed',
        payload: { id: 'a3', status: 'active', focus: 'think', toolLabel: 'Reviewing changes' },
      },
      {
        id: 'demo-2',
        at: 1600,
        type: 'agent.updated',
        payload: {
          id: 'a1',
          status: 'waiting',
          focus: 'review',
          toolLabel: 'Need layout sign-off',
        },
      },
      {
        id: 'demo-3',
        at: 2400,
        type: 'agent.updated',
        payload: { id: 'a2', status: 'active', focus: 'write', toolLabel: 'Editing mock adapter' },
      },
    ],
  },
  {
    id: 'handoff-cycle',
    label: 'Handoff Cycle',
    snapshot: createSnapshot('Drafting scene board', 'Tracing event stream', 'Preparing notes'),
    events: [
      {
        id: 'handoff-1',
        at: 900,
        type: 'agent.updated',
        payload: { id: 'a1', seatId: 'd6', toolLabel: 'Shipping review package', focus: 'write' },
      },
      {
        id: 'handoff-2',
        at: 1700,
        type: 'agent.updated',
        payload: {
          id: 'a3',
          seatId: 'd2',
          status: 'active',
          toolLabel: 'Testing scene playback',
          focus: 'review',
        },
      },
      {
        id: 'handoff-3',
        at: 2600,
        type: 'agent.updated',
        payload: {
          id: 'a2',
          status: 'waiting',
          toolLabel: 'Ready for next scenario',
          focus: 'think',
        },
      },
    ],
  },
];
