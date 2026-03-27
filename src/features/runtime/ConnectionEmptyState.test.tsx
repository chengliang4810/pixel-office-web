import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { ConnectionEmptyState } from './ConnectionEmptyState';

describe('ConnectionEmptyState', () => {
  it('renders an actionable error state with retry button', async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();

    render(
      <ConnectionEmptyState
        title="Display source unavailable"
        message="Snapshot request failed with 500"
        onRetry={onRetry}
      />,
    );

    expect(screen.getByText(/display source unavailable/i)).toBeInTheDocument();
    expect(screen.getByText(/snapshot request failed with 500/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /retry connection/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
