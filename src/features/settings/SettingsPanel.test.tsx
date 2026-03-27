import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { SettingsPanel } from './SettingsPanel';

describe('SettingsPanel', () => {
  it('exposes import and export controls for local layout json', async () => {
    const user = userEvent.setup();
    const onImportLayout = vi.fn();
    const onExportLayout = vi.fn();

    render(
      <SettingsPanel
        settings={{
          soundEnabled: false,
          zoom: 2,
          motionMode: 'full',
          showGrid: true,
          theme: 'signal-dawn',
        }}
        editMode={false}
        savedLayoutAvailable={true}
        onSettingsChange={vi.fn()}
        onToggleEditMode={vi.fn()}
        onSaveLayout={vi.fn()}
        onResetLayout={vi.fn()}
        onExportLayout={onExportLayout}
        onImportLayout={onImportLayout}
      />,
    );

    await user.click(screen.getByRole('button', { name: /export layout json/i }));
    expect(onExportLayout).toHaveBeenCalledTimes(1);

    const input = screen.getByLabelText(/import layout json/i);
    const file = new File(['{"cols":1,"rows":1,"tiles":[],"desks":[]}'], 'layout.json', {
      type: 'application/json',
    });

    await user.upload(input, file);
    expect(onImportLayout).toHaveBeenCalledWith(file);
  });
});
