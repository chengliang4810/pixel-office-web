import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { OfficeWorkspace } from './OfficeWorkspace';

const layout = {
  cols: 4,
  rows: 3,
  tiles: [
    { col: 0, row: 0, kind: 'floor' as const },
    { col: 1, row: 0, kind: 'floor' as const },
    { col: 2, row: 0, kind: 'accent' as const },
    { col: 3, row: 0, kind: 'floor' as const },
    { col: 0, row: 1, kind: 'floor' as const },
    { col: 1, row: 1, kind: 'floor' as const },
    { col: 2, row: 1, kind: 'floor' as const },
    { col: 3, row: 1, kind: 'floor' as const },
    { col: 0, row: 2, kind: 'floor' as const },
    { col: 1, row: 2, kind: 'wall' as const },
    { col: 2, row: 2, kind: 'floor' as const },
    { col: 3, row: 2, kind: 'floor' as const },
  ],
  desks: [{ id: 'd1', col: 1, row: 1, label: 'Build Desk' }],
};

const agents = [
  {
    id: 'a1',
    name: 'Ari',
    title: 'Lead Builder',
    seatId: 'd1',
    status: 'active' as const,
    focus: 'write' as const,
    toolLabel: 'Writing app shell',
    accent: '#5cf2b5',
  },
];

describe('OfficeWorkspace', () => {
  it('renders a canvas-based scene and an agent roster for accessibility', () => {
    render(
      <OfficeWorkspace
        layout={layout}
        agents={agents}
        selectedAgentId="a1"
        zoom={2}
        showGrid={true}
        editMode={false}
        onSelectAgent={vi.fn()}
        onAssignDesk={vi.fn()}
        onCycleTile={vi.fn()}
      />,
    );

    expect(screen.getByLabelText(/office workspace canvas/i)).toBeInTheDocument();
    expect(screen.getByRole('list', { name: /agent roster/i })).toBeInTheDocument();
    expect(screen.getByText(/writing app shell/i)).toBeInTheDocument();
  });
});
