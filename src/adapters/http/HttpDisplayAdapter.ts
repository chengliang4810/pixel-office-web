import type { DisplayEvent, DisplaySnapshot } from '../../domain/display';
import type {
  DisplayAdapter,
  DisplayAdapterConfig,
  DisplayConnectionState,
  DisplayTimelineState,
} from '../types';
import { diffSnapshots } from './snapshotDiff';

export class HttpDisplayAdapter implements DisplayAdapter {
  private eventListeners = new Set<(event: DisplayEvent) => void>();
  private connectionListeners = new Set<(state: DisplayConnectionState) => void>();
  private pollTimer: number | null = null;
  private lastSnapshot: DisplaySnapshot | null = null;
  private readonly timelineState: DisplayTimelineState = {
    currentMs: 0,
    durationMs: 0,
    playbackRate: 1,
    isPlaying: false,
    supportsPlayback: false,
  };
  private connectionState: DisplayConnectionState = {
    phase: 'idle',
    message: 'Waiting for snapshot request',
  };

  constructor(private readonly config: Extract<DisplayAdapterConfig, { mode: 'http' }>) {}

  async getInitialSnapshot(): Promise<DisplaySnapshot> {
    this.connectionState = {
      phase: 'loading',
      message: `Loading snapshot from ${this.config.snapshotUrl}`,
    };
    this.emitConnection();
    const response = await fetch(this.config.snapshotUrl);
    if (!response.ok) {
      this.connectionState = {
        phase: 'error',
        message: `Snapshot request failed with ${response.status.toString()}`,
      };
      this.emitConnection();
      throw new Error(`Failed to load display snapshot from ${this.config.snapshotUrl}`);
    }

    const snapshot = (await response.json()) as DisplaySnapshot;
    this.lastSnapshot = snapshot;
    this.connectionState = {
      phase: 'ready',
      message: 'Snapshot loaded successfully',
      lastSyncedAt: Date.now(),
    };
    this.emitConnection();
    return snapshot;
  }

  subscribe(listener: (event: DisplayEvent) => void): () => void {
    this.eventListeners.add(listener);
    this.startPolling();
    return () => {
      this.eventListeners.delete(listener);
      if (this.eventListeners.size === 0) {
        this.stopPolling();
      }
    };
  }

  subscribeTimeline(_listener: (state: DisplayTimelineState) => void): () => void {
    return () => undefined;
  }

  subscribeConnection(listener: (state: DisplayConnectionState) => void): () => void {
    this.connectionListeners.add(listener);
    return () => {
      this.connectionListeners.delete(listener);
    };
  }

  getInfo() {
    return {
      mode: 'http' as const,
      label: 'HTTP snapshot adapter',
      transport: 'http' as const,
      supportsPlayback: false,
      supportsRealtime: false,
      supportsManualRefresh: true,
    };
  }

  getTimelineState(): DisplayTimelineState {
    return { ...this.timelineState };
  }

  getConnectionState(): DisplayConnectionState {
    return { ...this.connectionState };
  }

  play(): void {}

  pause(): void {}

  reset(): void {}

  async refresh(): Promise<void> {
    await this.pollSnapshot();
  }

  setPlaybackRate(_rate: number): void {}

  setScenario(_scenarioId: string): void {}

  private emitConnection(): void {
    const next = this.getConnectionState();
    for (const listener of this.connectionListeners) {
      listener(next);
    }
  }

  private emitEvent(event: DisplayEvent): void {
    for (const listener of this.eventListeners) {
      listener(event);
    }
  }

  private startPolling(): void {
    if (!this.config.pollIntervalMs || this.pollTimer !== null) return;

    this.pollTimer = window.setInterval(() => {
      void this.pollSnapshot();
    }, this.config.pollIntervalMs);
  }

  private stopPolling(): void {
    if (this.pollTimer === null) return;
    window.clearInterval(this.pollTimer);
    this.pollTimer = null;
  }

  private async pollSnapshot(): Promise<void> {
    if (!this.lastSnapshot) return;

    const response = await fetch(this.config.snapshotUrl);
    if (!response.ok) {
      this.connectionState = {
        phase: 'error',
        message: `Snapshot request failed with ${response.status.toString()}`,
      };
      this.emitConnection();
      return;
    }

    const nextSnapshot = (await response.json()) as DisplaySnapshot;
    const events = diffSnapshots(this.lastSnapshot, nextSnapshot, Date.now());
    this.lastSnapshot = nextSnapshot;

    if (events.length > 0) {
      this.connectionState = {
        phase: 'ready',
        message: 'Snapshot poll applied updates',
        lastSyncedAt: Date.now(),
      };
      this.emitConnection();
      for (const event of events) {
        this.emitEvent(event);
      }
    } else {
      this.connectionState = {
        phase: 'ready',
        message: 'Snapshot refresh completed with no changes',
        lastSyncedAt: Date.now(),
      };
      this.emitConnection();
    }
  }
}
