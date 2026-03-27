import type { AgentSnapshot } from '../../domain/agent';
import type { DisplayEvent, DisplaySnapshot } from '../../domain/display';

function createEventId(prefix: string, at: number, suffix: string): string {
  return `${prefix}-${at.toString()}-${suffix}`;
}

function agentChanged(left: AgentSnapshot, right: AgentSnapshot): boolean {
  return JSON.stringify(left) !== JSON.stringify(right);
}

export function diffSnapshots(
  previous: DisplaySnapshot,
  next: DisplaySnapshot,
  at: number,
): DisplayEvent[] {
  const events: DisplayEvent[] = [];

  if (JSON.stringify(previous.layout) !== JSON.stringify(next.layout)) {
    events.push({
      id: createEventId('layout', at, 'updated'),
      at,
      type: 'layout.updated',
      payload: next.layout,
    });
  }

  if (JSON.stringify(previous.settings) !== JSON.stringify(next.settings)) {
    events.push({
      id: createEventId('settings', at, 'updated'),
      at,
      type: 'settings.updated',
      payload: next.settings,
    });
  }

  const previousAgents = new Map(previous.agents.map((agent) => [agent.id, agent]));
  const nextAgents = new Map(next.agents.map((agent) => [agent.id, agent]));

  for (const [id, agent] of nextAgents) {
    const existing = previousAgents.get(id);
    if (!existing) {
      events.push({
        id: createEventId('agent', at, `created-${id}`),
        at,
        type: 'agent.created',
        payload: agent,
      });
      continue;
    }

    if (agentChanged(existing, agent)) {
      events.push({
        id: createEventId('agent', at, `updated-${id}`),
        at,
        type: 'agent.updated',
        payload: agent,
      });
    }
  }

  for (const [id] of previousAgents) {
    if (!nextAgents.has(id)) {
      events.push({
        id: createEventId('agent', at, `removed-${id}`),
        at,
        type: 'agent.removed',
        payload: { id },
      });
    }
  }

  return events;
}
