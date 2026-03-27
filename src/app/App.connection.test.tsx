import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import type {
  DisplayAdapter,
  DisplayAdapterInfo,
  DisplayConnectionState,
  DisplayTimelineState,
} from '../adapters/types';
import type { DisplayEvent, DisplaySnapshot } from '../domain/display';
import { App } from './App';

function createSnapshot(): DisplaySnapshot {
  return {
    layout: {
      cols: 1,
      rows: 1,
      tiles: [{ col: 0, row: 0, kind: 'floor' }],
      desks: [{ id: 'd1', col: 0, row: 0, label: 'Desk 1' }],
    },
    agents: [
      {
        id: 'a1',
        name: 'Ari',
        title: 'Lead Builder',
        seatId: 'd1',
        status: 'active',
        focus: 'write',
        toolLabel: 'Retrying startup',
        accent: '#5cf2b5',
      },
    ],
    assets: { themes: ['signal-dawn'] },
    settings: {
      soundEnabled: false,
      zoom: 2,
      motionMode: 'full',
      showGrid: true,
      theme: 'signal-dawn',
    },
    scenarios: [{ id: 'demo-loop', label: 'Demo Loop' }],
  };
}

class RetryableAdapter implements DisplayAdapter {
  private attempts = 0;
  private connectionState: DisplayConnectionState = {
    phase: 'idle',
    message: 'Waiting for snapshot request',
  };
  private readonly connectionListeners = new Set<(state: DisplayConnectionState) => void>();

  async getInitialSnapshot(): Promise<DisplaySnapshot> {
    this.attempts += 1;
    if (this.attempts === 1) {
      this.connectionState = {
        phase: 'error',
        message: 'Snapshot request failed with 500',
      };
      this.emitConnection();
      throw new Error('Snapshot request failed with 500');
    }

    this.connectionState = {
      phase: 'ready',
      message: 'Snapshot loaded successfully',
    };
    this.emitConnection();
    return createSnapshot();
  }

  subscribe(_listener: (event: DisplayEvent) => void): () => void {
    return () => undefined;
  }

  subscribeTimeline(_listener: (state: DisplayTimelineState) => void): () => void {
    return () => undefined;
  }

  subscribeConnection(listener: (state: DisplayConnectionState) => void): () => void {
    this.connectionListeners.add(listener);
    listener(this.getConnectionState());
    return () => {
      this.connectionListeners.delete(listener);
    };
  }

  getInfo(): DisplayAdapterInfo {
      return {
        mode: 'http',
        label: 'HTTP snapshot adapter',
        transport: 'http',
        supportsPlayback: false,
        supportsRealtime: false,
        supportsManualRefresh: true,
      };
    }

  getTimelineState(): DisplayTimelineState {
    return {
      currentMs: 0,
      durationMs: 0,
      playbackRate: 1,
      isPlaying: false,
      supportsPlayback: false,
    };
  }

  getConnectionState(): DisplayConnectionState {
    return { ...this.connectionState };
  }

  play(): void {}
  pause(): void {}
  reset(): void {}
  refresh(): void {}
  setPlaybackRate(_rate: number): void {}
  setScenario(_scenarioId: string): void {}

  private emitConnection(): void {
    const state = this.getConnectionState();
    for (const listener of this.connectionListeners) {
      listener(state);
    }
  }
}

describe('App connection recovery', () => {
  it('shows a retry action after bootstrap failure and recovers on retry', async () => {
    const user = userEvent.setup();
    const adapter = new RetryableAdapter();

    window.history.replaceState({}, '', '/manage');
    render(<App adapterOverride={adapter} />);

    expect((await screen.findAllByText(/snapshot request failed with 500/i)).length).toBeGreaterThan(
      0,
    );
    const emptyState = screen.getByRole('region', { name: /connection empty state/i });
    expect(emptyState).toBeInTheDocument();
    await user.click(within(emptyState).getByRole('button', { name: /retry connection/i }));

    await waitFor(() => {
      expect(screen.getByLabelText(/office workspace canvas/i)).toBeInTheDocument();
    });
  });
});
