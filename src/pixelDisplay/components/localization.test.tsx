import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { BottomToolbar } from './BottomToolbar';
import { DebugView } from './DebugView';
import { SettingsModal } from './SettingsModal';
import { ZoomControls } from './ZoomControls';

describe('pixel display localization', () => {
  it('renders the bottom toolbar buttons in Chinese', () => {
    render(
      <BottomToolbar
        isEditMode={false}
        onOpenClaude={vi.fn()}
        onToggleEditMode={vi.fn()}
        isDebugMode={false}
        onToggleDebugMode={vi.fn()}
        alwaysShowOverlay={false}
        onToggleAlwaysShowOverlay={vi.fn()}
        workspaceFolders={[]}
        externalAssetDirectories={[]}
        availableSeats={[]}
      />,
    );

    expect(screen.getByRole('button', { name: /\+ 智能体/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /布局/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /设置/i })).toBeInTheDocument();
  });

  it('renders the settings modal actions in Chinese', async () => {
    const user = userEvent.setup();

    render(
      <SettingsModal
        isOpen={true}
        onClose={vi.fn()}
        isDebugMode={false}
        onToggleDebugMode={vi.fn()}
        alwaysShowOverlay={false}
        onToggleAlwaysShowOverlay={vi.fn()}
        externalAssetDirectories={[]}
      />,
    );

    expect(screen.getByRole('button', { name: /打开会话目录/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /导出布局/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /导入布局/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /添加素材目录/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /调试视图/i }));
  });

  it('uses Chinese tooltip text for zoom controls', () => {
    render(<ZoomControls zoom={2} onZoomChange={vi.fn()} />);

    expect(screen.getByTitle(/放大/i)).toBeInTheDocument();
    expect(screen.getByTitle(/缩小/i)).toBeInTheDocument();
  });

  it('renders debug panel diagnostics in Chinese', async () => {
    render(
      <DebugView
        agents={[1]}
        selectedAgent={1}
        agentTools={{}}
        agentStatuses={{ 1: 'waiting' }}
        subagentTools={{}}
        onSelectAgent={vi.fn()}
      />,
    );

    window.dispatchEvent(
      new MessageEvent('message', {
        data: {
          type: 'agentDiagnostics',
          agents: [
            {
              id: 1,
              projectDir: 'D:/demo',
              projectDirExists: true,
              jsonlFile: 'D:/demo/1.jsonl',
              jsonlExists: true,
              fileSize: 120,
              fileOffset: 10,
              lastDataAt: Date.now(),
              linesProcessed: 4,
            },
          ],
        },
      }),
    );

    expect(await screen.findByText(/智能体 #1/i)).toBeInTheDocument();
    expect(screen.getByText(/可能正在等待输入/i)).toBeInTheDocument();
    expect(screen.getByText(/JSONL 已连接/i)).toBeInTheDocument();
    expect(screen.getByText(/行数：4/i)).toBeInTheDocument();
  });
});
