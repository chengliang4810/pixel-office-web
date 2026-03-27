import type { DisplayEvent, DisplaySnapshot } from '../../domain/display';
import type { DisplayConnectionState, DisplayTimelineState } from '../types';

export type RealtimeMessage =
  | { type: 'event'; event: DisplayEvent }
  | { type: 'timeline'; timeline: DisplayTimelineState }
  | { type: 'connection'; connection: DisplayConnectionState }
  | { type: 'snapshot'; snapshot: DisplaySnapshot };

function isObject(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object';
}

function isDisplayEvent(value: unknown): value is DisplayEvent {
  return (
    isObject(value) &&
    typeof value.id === 'string' &&
    typeof value.at === 'number' &&
    typeof value.type === 'string' &&
    'payload' in value
  );
}

function isTimelineState(value: unknown): value is DisplayTimelineState {
  return (
    isObject(value) &&
    typeof value.currentMs === 'number' &&
    typeof value.durationMs === 'number' &&
    typeof value.playbackRate === 'number' &&
    typeof value.isPlaying === 'boolean' &&
    typeof value.supportsPlayback === 'boolean'
  );
}

function isConnectionState(value: unknown): value is DisplayConnectionState {
  return isObject(value) && typeof value.phase === 'string';
}

function isDisplaySnapshot(value: unknown): value is DisplaySnapshot {
  return (
    isObject(value) &&
    isObject(value.layout) &&
    Array.isArray(value.agents) &&
    isObject(value.assets) &&
    isObject(value.settings) &&
    Array.isArray(value.scenarios)
  );
}

export function parseRealtimeMessage(raw: string): RealtimeMessage | null {
  try {
    const parsed = JSON.parse(raw) as unknown;

    if (isDisplayEvent(parsed)) {
      return { type: 'event', event: parsed };
    }

    if (!isObject(parsed) || typeof parsed.type !== 'string') {
      return null;
    }

    if (parsed.type === 'event' && isDisplayEvent(parsed.event)) {
      return { type: 'event', event: parsed.event };
    }

    if (parsed.type === 'timeline' && isTimelineState(parsed.timeline)) {
      return { type: 'timeline', timeline: parsed.timeline };
    }

    if (parsed.type === 'connection' && isConnectionState(parsed.connection)) {
      return { type: 'connection', connection: parsed.connection };
    }

    if (parsed.type === 'snapshot' && isDisplaySnapshot(parsed.snapshot)) {
      return { type: 'snapshot', snapshot: parsed.snapshot };
    }

    return null;
  } catch {
    return null;
  }
}
