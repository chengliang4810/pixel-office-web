import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { DataSourcePanel } from './DataSourcePanel';

describe('DataSourcePanel', () => {
  it('submits HTTP adapter settings with polling configuration', async () => {
    const user = userEvent.setup();
    const onApply = vi.fn();

    render(
      <DataSourcePanel
        value={{ mode: 'mock' }}
        defaultValue={{ mode: 'mock' }}
        onApply={onApply}
      />,
    );

    await user.selectOptions(screen.getByLabelText(/adapter mode/i), 'http');
    await user.type(screen.getByLabelText(/snapshot url/i), '/api/display/snapshot');
    await user.clear(screen.getByLabelText(/poll interval ms/i));
    await user.type(screen.getByLabelText(/poll interval ms/i), '1500');
    await user.click(screen.getByRole('button', { name: /apply data source/i }));

    expect(onApply).toHaveBeenCalledWith({
      mode: 'http',
      snapshotUrl: '/api/display/snapshot',
      pollIntervalMs: 1500,
    });
  });

  it('blocks apply when required source fields are missing', async () => {
    const user = userEvent.setup();
    const onApply = vi.fn();

    render(
      <DataSourcePanel value={{ mode: 'mock' }} defaultValue={{ mode: 'mock' }} onApply={onApply} />,
    );

    await user.selectOptions(screen.getByLabelText(/adapter mode/i), 'websocket');
    await user.type(screen.getByLabelText(/snapshot url/i), '/api/display/snapshot');
    await user.click(screen.getByRole('button', { name: /apply data source/i }));

    expect(screen.getByText(/websocket url is required/i)).toBeInTheDocument();
    expect(onApply).not.toHaveBeenCalled();
  });

  it('resets the draft back to the provided default config', async () => {
    const user = userEvent.setup();
    const onApply = vi.fn();

    render(
      <DataSourcePanel
        value={{ mode: 'http', snapshotUrl: '/saved', pollIntervalMs: 1500 }}
        defaultValue={{ mode: 'mock' }}
        onApply={onApply}
      />,
    );

    await user.click(screen.getByRole('button', { name: /reset source/i }));

    expect(onApply).toHaveBeenCalledWith({ mode: 'mock' });
  });
});
