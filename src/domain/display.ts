import type { AgentSnapshot } from './agent';
import type { OfficeLayout } from './layout';

export type MotionMode = 'full' | 'reduced';

export interface DisplaySettings {
  soundEnabled: boolean;
  zoom: number;
  motionMode: MotionMode;
  showGrid: boolean;
  theme: string;
}

export interface ScenarioSummary {
  id: string;
  label: string;
}

export interface AssetBundle {
  themes: string[];
}

export interface DisplaySnapshot {
  layout: OfficeLayout;
  agents: AgentSnapshot[];
  assets: AssetBundle;
  settings: DisplaySettings;
  scenarios: ScenarioSummary[];
}

export interface DisplayEvent {
  id: string;
  at: number;
  type:
    | 'agent.created'
    | 'agent.updated'
    | 'agent.removed'
    | 'agent.tool.started'
    | 'agent.tool.finished'
    | 'agent.status.changed'
    | 'layout.updated'
    | 'settings.updated'
    | 'timeline.reset';
  payload: unknown;
}

export function createDefaultDisplaySettings(): DisplaySettings {
  return {
    soundEnabled: false,
    zoom: 2,
    motionMode: 'full',
    showGrid: true,
    theme: 'signal-dawn',
  };
}

export function applyDisplayEvent(
  snapshot: DisplaySnapshot,
  event: DisplayEvent,
): DisplaySnapshot {
  switch (event.type) {
    case 'agent.updated':
    case 'agent.status.changed':
    case 'agent.tool.started':
    case 'agent.tool.finished': {
      const payload = event.payload as Partial<AgentSnapshot> & { id: string };
      return {
        ...snapshot,
        agents: snapshot.agents.map((agent) =>
          agent.id === payload.id ? { ...agent, ...payload } : agent,
        ),
      };
    }
    case 'layout.updated':
      return { ...snapshot, layout: event.payload as OfficeLayout };
    case 'settings.updated':
      return { ...snapshot, settings: event.payload as DisplaySettings };
    case 'timeline.reset':
      return event.payload as DisplaySnapshot;
    case 'agent.created':
      return {
        ...snapshot,
        agents: [...snapshot.agents, event.payload as AgentSnapshot],
      };
    case 'agent.removed': {
      const payload = event.payload as { id: string };
      return {
        ...snapshot,
        agents: snapshot.agents.filter((agent) => agent.id !== payload.id),
      };
    }
    default:
      return snapshot;
  }
}
