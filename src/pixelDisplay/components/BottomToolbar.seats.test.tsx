import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { BottomToolbar } from './BottomToolbar';

describe('BottomToolbar seat picking', () => {
  it('opens a seat picker and passes the chosen seat id to onOpenClaude', async () => {
    const user = userEvent.setup();
    const onOpenClaude = vi.fn();

    render(
      <BottomToolbar
        isEditMode={false}
        onOpenClaude={onOpenClaude}
        onToggleEditMode={vi.fn()}
        isDebugMode={false}
        onToggleDebugMode={vi.fn()}
        alwaysShowOverlay={false}
        onToggleAlwaysShowOverlay={vi.fn()}
        workspaceFolders={[]}
        externalAssetDirectories={[]}
        availableSeats={[
          { id: 'chair-a', label: '座位 1（2,3）' },
          { id: 'chair-b', label: '座位 2（5,4）' },
        ]}
      />,
    );

    await user.click(screen.getByRole('button', { name: /\+ 智能体/i }));
    await user.click(screen.getByRole('button', { name: /座位 2（5,4）/i }));

    expect(onOpenClaude).toHaveBeenCalledWith({ preferredSeatId: 'chair-b' });
  });

  it('supports automatic seat assignment when no seat is chosen explicitly', async () => {
    const user = userEvent.setup();
    const onOpenClaude = vi.fn();

    render(
      <BottomToolbar
        isEditMode={false}
        onOpenClaude={onOpenClaude}
        onToggleEditMode={vi.fn()}
        isDebugMode={false}
        onToggleDebugMode={vi.fn()}
        alwaysShowOverlay={false}
        onToggleAlwaysShowOverlay={vi.fn()}
        workspaceFolders={[]}
        externalAssetDirectories={[]}
        availableSeats={[{ id: 'chair-a', label: '座位 1（2,3）' }]}
      />,
    );

    await user.click(screen.getByRole('button', { name: /\+ 智能体/i }));
    await user.click(screen.getByRole('button', { name: /自动分配/i }));

    expect(onOpenClaude).toHaveBeenCalledWith({ preferredSeatId: undefined });
  });
});
