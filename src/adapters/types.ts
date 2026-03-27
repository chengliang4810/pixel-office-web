import type { DisplayEvent, DisplaySnapshot } from '../domain/display';

export type DisplayAdapterMode = 'mock' | 'http' | 'websocket';
export type DisplayAdapterTransport = 'local' | 'http' | 'websocket';

export type DisplayAdapterConfig =
  | { mode?: 'mock' }
  | { mode: 'http'; snapshotUrl: string; pollIntervalMs?: number }
  | { mode: 'websocket'; snapshotUrl: string; websocketUrl: string };

export interface DisplayAdapterInfo {
  mode: DisplayAdapterMode;
  label: string;
  transport: DisplayAdapterTransport;
  supportsPlayback: boolean;
  supportsRealtime: boolean;
  supportsManualRefresh: boolean;
}

export interface DisplayTimelineState {
  currentMs: number;
  durationMs: number;
  playbackRate: number;
  isPlaying: boolean;
  supportsPlayback: boolean;
}

export type DisplayConnectionPhase =
  | 'idle'
  | 'loading'
  | 'connecting'
  | 'ready'
  | 'error'
  | 'disconnected';

export interface DisplayConnectionState {
  phase: DisplayConnectionPhase;
  message?: string;
  lastSyncedAt?: number;
}

export interface DisplayAdapter {
  getInitialSnapshot(): Promise<DisplaySnapshot>;
  subscribe(listener: (event: DisplayEvent) => void): () => void;
  subscribeTimeline(listener: (state: DisplayTimelineState) => void): () => void;
  subscribeConnection(listener: (state: DisplayConnectionState) => void): () => void;
  getInfo(): DisplayAdapterInfo;
  getTimelineState(): DisplayTimelineState;
  getConnectionState(): DisplayConnectionState;
  play(): void;
  pause(): void;
  reset(): void;
  refresh(): Promise<void> | void;
  setPlaybackRate(rate: number): void;
  setScenario(scenarioId: string): Promise<void> | void;
}
