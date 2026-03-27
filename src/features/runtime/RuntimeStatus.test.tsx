import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { RuntimeStatus } from './RuntimeStatus';

describe('RuntimeStatus', () => {
  it('renders connection state and runtime details', () => {
    render(
      <RuntimeStatus
        adapterInfo={{
          mode: 'websocket',
          label: 'Realtime websocket adapter',
          transport: 'websocket',
          supportsPlayback: false,
          supportsRealtime: true,
          supportsManualRefresh: true,
        }}
        connectionState={{
          phase: 'error',
          message: 'socket handshake failed',
        }}
        selectedScenarioId="demo-loop"
        hasSavedLayout={true}
        hasUnsavedLayoutChanges={false}
        latestEvent={null}
        activityMessage="Connection retry pending."
        onRefresh={() => undefined}
      />,
    );

    expect(screen.getByText(/socket handshake failed/i)).toBeInTheDocument();
    expect(screen.getByText(/error/i)).toBeInTheDocument();
    expect(screen.getByText(/realtime websocket adapter/i)).toBeInTheDocument();
  });
});
