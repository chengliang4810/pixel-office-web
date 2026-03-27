import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { TimelineControls } from './TimelineControls';

describe('TimelineControls', () => {
  it('renders progress and playback speed controls', async () => {
    const user = userEvent.setup();
    const onPlaybackRateChange = vi.fn();

    render(
      <TimelineControls
        isPlaying={true}
        scenarios={[{ id: 'demo-loop', label: 'Demo Loop' }]}
        selectedScenarioId="demo-loop"
        timelineState={{
          currentMs: 1200,
          durationMs: 3000,
          playbackRate: 1.5,
          isPlaying: true,
          supportsPlayback: true,
        }}
        onPlayToggle={vi.fn()}
        onReset={vi.fn()}
        onScenarioChange={vi.fn()}
        onPlaybackRateChange={onPlaybackRateChange}
      />,
    );

    expect(screen.getByRole('progressbar', { name: /timeline progress/i })).toHaveAttribute(
      'aria-valuenow',
      '40',
    );
    expect(screen.getByLabelText(/playback speed/i)).toHaveValue('1.5');

    await user.selectOptions(screen.getByLabelText(/playback speed/i), '2');
    expect(onPlaybackRateChange).toHaveBeenCalledWith(2);
  });
});
