import type {
  DisplayAdapter,
  DisplayConnectionState,
  DisplayTimelineState,
} from '../types';
import type { DisplayEvent, DisplaySnapshot } from '../../domain/display';
import { scenarios, type MockScenario } from './scenarios';

export class MockDisplayAdapter implements DisplayAdapter {
  private listeners = new Set<(event: DisplayEvent) => void>();
  private timelineListeners = new Set<(state: DisplayTimelineState) => void>();
  private connectionListeners = new Set<(state: DisplayConnectionState) => void>();
  private intervalId: number | null = null;
  private emitted = new Set<string>();
  private scenario: MockScenario = scenarios[0]!;
  private timelineState: DisplayTimelineState = {
    currentMs: 0,
    durationMs: this.getScenarioDuration(this.scenario),
    playbackRate: 1,
    isPlaying: false,
    supportsPlayback: true,
  };
  private connectionState: DisplayConnectionState = {
    phase: 'ready',
    message: 'Local mock timeline active',
  };

  async getInitialSnapshot(): Promise<DisplaySnapshot> {
    return structuredClone(this.scenario.snapshot);
  }

  subscribe(listener: (event: DisplayEvent) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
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
    listener(this.getConnectionState());
    return () => {
      this.connectionListeners.delete(listener);
    };
  }

  getInfo() {
    return {
      mode: 'mock' as const,
      label: 'Mock timeline adapter',
      transport: 'local' as const,
      supportsPlayback: true,
      supportsRealtime: false,
      supportsManualRefresh: false,
    };
  }

  getTimelineState(): DisplayTimelineState {
    return { ...this.timelineState };
  }

  getConnectionState(): DisplayConnectionState {
    return { ...this.connectionState };
  }

  play(): void {
    if (this.intervalId !== null) return;
    this.timelineState = { ...this.timelineState, isPlaying: true };
    this.emitTimeline();
    this.intervalId = window.setInterval(() => {
      const nextCurrent = Math.min(
        this.timelineState.durationMs,
        this.timelineState.currentMs + 200 * this.timelineState.playbackRate,
      );
      this.timelineState = { ...this.timelineState, currentMs: nextCurrent };

      for (const event of this.scenario.events) {
        if (event.at <= this.timelineState.currentMs && !this.emitted.has(event.id)) {
          this.emitted.add(event.id);
          this.emit(event);
        }
      }

      this.emitTimeline();

      if (this.timelineState.currentMs >= this.timelineState.durationMs) {
        this.pause();
      }
    }, 200);
  }

  pause(): void {
    if (this.intervalId === null) return;
    window.clearInterval(this.intervalId);
    this.intervalId = null;
    this.timelineState = { ...this.timelineState, isPlaying: false };
    this.emitTimeline();
  }

  reset(): void {
    this.pause();
    this.emitted.clear();
    this.timelineState = { ...this.timelineState, currentMs: 0, isPlaying: false };
    this.emit({
      id: `${this.scenario.id}-reset`,
      at: 0,
      type: 'timeline.reset',
      payload: structuredClone(this.scenario.snapshot),
    });
    this.emitTimeline();
  }

  refresh(): void {}

  setPlaybackRate(rate: number): void {
    this.timelineState = { ...this.timelineState, playbackRate: rate };
    this.emitTimeline();
  }

  async setScenario(scenarioId: string): Promise<void> {
    const next = scenarios.find((scenario) => scenario.id === scenarioId);
    if (!next) return;
    this.scenario = next;
    this.timelineState = {
      ...this.timelineState,
      currentMs: 0,
      durationMs: this.getScenarioDuration(next),
      isPlaying: false,
    };
    this.reset();
  }

  private emit(event: DisplayEvent): void {
    for (const listener of this.listeners) {
      listener(structuredClone(event));
    }
  }

  private emitTimeline(): void {
    const next = this.getTimelineState();
    for (const listener of this.timelineListeners) {
      listener(next);
    }
  }

  private getScenarioDuration(scenario: MockScenario): number {
    const eventDuration = Math.max(0, ...scenario.events.map((event) => event.at));
    return Math.max(eventDuration, 3000);
  }
}
