import type { DisplayEvent } from '../../domain/display';

export function formatDisplayEvent(event: DisplayEvent): string {
  switch (event.type) {
    case 'agent.updated':
    case 'agent.status.changed':
    case 'agent.tool.started':
    case 'agent.tool.finished': {
      const payload = event.payload as { id?: string; toolLabel?: string; status?: string };
      return `${event.type} · ${payload.id ?? 'agent'}${payload.toolLabel ? ` · ${payload.toolLabel}` : ''}${payload.status ? ` · ${payload.status}` : ''}`;
    }
    case 'layout.updated':
      return 'layout.updated · local layout changed';
    case 'settings.updated':
      return 'settings.updated · display settings changed';
    case 'timeline.reset':
      return 'timeline.reset · playback restarted';
    case 'agent.created':
      return 'agent.created · new mock agent';
    case 'agent.removed':
      return 'agent.removed · agent cleared';
    default:
      return event.type;
  }
}
