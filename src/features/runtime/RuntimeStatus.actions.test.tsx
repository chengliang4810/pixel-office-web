import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { RuntimeStatus } from './RuntimeStatus';

describe('RuntimeStatus retry actions', () => {
  it('shows a retry button when the connection is in error state', async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();

    render(
      <RuntimeStatus
        adapterInfo={{
          mode: 'http',
          label: 'HTTP snapshot adapter',
          transport: 'http',
          supportsPlayback: false,
          supportsRealtime: false,
          supportsManualRefresh: true,
        }}
        connectionState={{
          phase: 'error',
          message: 'Snapshot request failed with 500',
          lastSyncedAt: 1740000000000,
        }}
        selectedScenarioId="demo-loop"
        hasSavedLayout={false}
        hasUnsavedLayoutChanges={false}
        latestEvent={null}
        activityMessage="Waiting for retry."
        onRetryConnection={onRetry}
        onRefresh={vi.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: /retry connection/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('shows last sync info and a refresh action when the adapter supports manual refresh', async () => {
    const user = userEvent.setup();
    const onRefresh = vi.fn();

    render(
      <RuntimeStatus
        adapterInfo={{
          mode: 'http',
          label: 'HTTP snapshot adapter',
          transport: 'http',
          supportsPlayback: false,
          supportsRealtime: false,
          supportsManualRefresh: true,
        }}
        connectionState={{
          phase: 'ready',
          message: 'Snapshot loaded successfully',
          lastSyncedAt: 1740000000000,
        }}
        selectedScenarioId="demo-loop"
        hasSavedLayout={true}
        hasUnsavedLayoutChanges={false}
        latestEvent={null}
        activityMessage="Ready."
        onRefresh={onRefresh}
      />,
    );

    const statusRegions = screen.getAllByRole('region', { name: /runtime status/i });
    const currentStatus = statusRegions[statusRegions.length - 1]!;
    expect(within(currentStatus).getByText(/last sync/i)).toBeInTheDocument();
    await user.click(within(currentStatus).getByRole('button', { name: /refresh snapshot/i }));
    expect(onRefresh).toHaveBeenCalledTimes(1);
  });
});
