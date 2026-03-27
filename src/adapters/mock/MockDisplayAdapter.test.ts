import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { MockDisplayAdapter } from './MockDisplayAdapter';

describe('MockDisplayAdapter', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('provides an initial snapshot and emits timeline events while playing', async () => {
    const adapter = new MockDisplayAdapter();
    const listener = vi.fn();
    const timelineListener = vi.fn();

    const snapshot = await adapter.getInitialSnapshot();
    const unsubscribe = adapter.subscribe(listener);
    const unsubscribeTimeline = adapter.subscribeTimeline(timelineListener);

    expect(snapshot.agents.length).toBeGreaterThan(0);
    expect(snapshot.scenarios.length).toBeGreaterThan(0);
    expect(adapter.getTimelineState().currentMs).toBe(0);

    adapter.play();
    await vi.advanceTimersByTimeAsync(2200);

    expect(listener).toHaveBeenCalled();
    expect(timelineListener).toHaveBeenCalled();
    expect(adapter.getTimelineState().currentMs).toBeGreaterThan(0);
    expect(adapter.getTimelineState().isPlaying).toBe(true);

    adapter.setPlaybackRate(2);
    expect(adapter.getTimelineState().playbackRate).toBe(2);

    adapter.reset();
    expect(adapter.getTimelineState().currentMs).toBe(0);
    expect(adapter.getTimelineState().isPlaying).toBe(false);
    unsubscribe();
    unsubscribeTimeline();
  });
});
