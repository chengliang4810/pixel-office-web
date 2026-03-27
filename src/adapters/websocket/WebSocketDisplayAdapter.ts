import type { DisplayEvent, DisplaySnapshot } from '../../domain/display';
import type {
  DisplayAdapter,
  DisplayAdapterConfig,
  DisplayConnectionState,
  DisplayTimelineState,
} from '../types';
import { diffSnapshots } from '../http/snapshotDiff';
import { parseRealtimeMessage, type RealtimeMessage } from './protocol';

export class WebSocketDisplayAdapter implements DisplayAdapter {
  private socket: WebSocket | null = null;
  private eventListeners = new Set<(event: DisplayEvent) => void>();
  private timelineListeners = new Set<(state: DisplayTimelineState) => void>();
  private connectionListeners = new Set<(state: DisplayConnectionState) => void>();
  private timelineState: DisplayTimelineState = {
    currentMs: 0,
    durationMs: 0,
    playbackRate: 1,
    isPlaying: false,
    supportsPlayback: false,
  };
  private connectionState: DisplayConnectionState = {
    phase: 'idle',
    message: 'Waiting for websocket subscription',
  };
  private lastSnapshot: DisplaySnapshot | null = null;

  constructor(private readonly config: Extract<DisplayAdapterConfig, { mode: 'websocket' }>) {}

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
    };
    this.emitConnection();
    return snapshot;
  }

  subscribe(listener: (event: DisplayEvent) => void): () => void {
    this.eventListeners.add(listener);
    this.socket?.close();
    this.connectionState = {
      phase: 'connecting',
      message: `Opening websocket to ${this.config.websocketUrl}`,
    };
    this.emitConnection();
    this.socket = new WebSocket(this.config.websocketUrl);
    this.socket.addEventListener('open', () => {
      this.connectionState = {
        phase: 'ready',
        message: 'Realtime connection established',
      };
      this.emitConnection();
    });
    this.socket.addEventListener('message', (message) => {
      const parsed = parseRealtimeMessage(message.data as string);
      if (!parsed) return;
      this.handleSocketMessage(parsed);
    });
    this.socket.addEventListener('error', () => {
      this.connectionState = {
        phase: 'error',
        message: 'Realtime connection error',
      };
      this.emitConnection();
    });
    this.socket.addEventListener('close', () => {
      this.connectionState = {
        phase: 'disconnected',
        message: 'Realtime connection closed',
      };
      this.emitConnection();
    });

    return () => {
      this.eventListeners.delete(listener);
      this.socket?.close();
      this.socket = null;
    };
  }

  subscribeTimeline(listener: (state: DisplayTimelineState) => void): () => void {
    this.timelineListeners.add(listener);
    return () => {
      this.timelineListeners.delete(listener);
    };
  }

  subscribeConnection(listener: (state: DisplayConnectionState) => void): () => void {
    this.connectionListeners.add(listener);
    return () => {
      this.connectionListeners.delete(listener);
    };
  }

  getInfo() {
    return {
      mode: 'websocket' as const,
      label: 'Realtime websocket adapter',
      transport: 'websocket' as const,
      supportsPlayback: false,
      supportsRealtime: true,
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
    try {
      const snapshot = await this.getInitialSnapshot();
      if (!this.lastSnapshot) {
        this.lastSnapshot = snapshot;
        return;
      }

      const events = diffSnapshots(this.lastSnapshot, snapshot, Date.now());
      this.lastSnapshot = snapshot;
      for (const event of events) {
        this.emitEvent(event);
      }
    } catch {
      // connection state already updated by getInitialSnapshot
    }
  }

  setPlaybackRate(_rate: number): void {}

  setScenario(_scenarioId: string): void {}

  private emitConnection(): void {
    const next = this.getConnectionState();
    for (const listener of this.connectionListeners) {
      listener(next);
    }
  }

  private emitTimeline(): void {
    const next = this.getTimelineState();
    for (const listener of this.timelineListeners) {
      listener(next);
    }
  }

  private emitEvent(event: DisplayEvent): void {
    for (const listener of this.eventListeners) {
      listener(event);
    }
  }

  private handleSocketMessage(message: RealtimeMessage): void {
    if (message.type === 'event') {
      this.emitEvent(message.event);
      return;
    }

    if (message.type === 'timeline') {
      this.timelineState = message.timeline;
      this.emitTimeline();
      return;
    }

    if (message.type === 'connection') {
      this.connectionState = message.connection;
      this.emitConnection();
      return;
    }

    if (message.type === 'snapshot') {
      if (!this.lastSnapshot) {
        this.lastSnapshot = message.snapshot;
        return;
      }

      const events = diffSnapshots(this.lastSnapshot, message.snapshot, Date.now());
      this.lastSnapshot = message.snapshot;
      for (const event of events) {
        this.emitEvent(event);
      }
      return;
    }
  }
}
