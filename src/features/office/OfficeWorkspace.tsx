import { useEffect, useRef } from 'react';

import type { AgentSnapshot } from '../../domain/agent';
import type { OfficeLayout } from '../../domain/layout';
import { getDeskRect, isInsideRect, pointToTile } from './sceneMath';

interface OfficeWorkspaceProps {
  layout: OfficeLayout;
  agents: AgentSnapshot[];
  selectedAgentId: string | null;
  zoom: number;
  showGrid: boolean;
  editMode: boolean;
  onSelectAgent: (agentId: string) => void;
  onAssignDesk: (deskId: string) => void;
  onCycleTile: (col: number, row: number) => void;
}

export function OfficeWorkspace({
  layout,
  agents,
  selectedAgentId,
  zoom,
  showGrid,
  editMode,
  onSelectAgent,
  onAssignDesk,
  onCycleTile,
}: OfficeWorkspaceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tileSize = 40 * zoom + 4;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let context: CanvasRenderingContext2D | null = null;
    try {
      context = canvas.getContext('2d');
    } catch {
      context = null;
    }
    if (!context) return;

    let frameId = 0;

    const draw = (time: number) => {
      const pulse = (Math.sin(time / 450) + 1) / 2;
      context.clearRect(0, 0, canvas.width, canvas.height);

      context.fillStyle = '#081018';
      context.fillRect(0, 0, canvas.width, canvas.height);

      for (const tile of layout.tiles) {
        const x = tile.col * tileSize;
        const y = tile.row * tileSize;

        if (tile.kind === 'accent') {
          context.fillStyle = '#123941';
        } else if (tile.kind === 'wall') {
          context.fillStyle = '#4b341d';
        } else {
          context.fillStyle = '#0f1b25';
        }

        context.fillRect(x, y, tileSize, tileSize);

        if (showGrid) {
          context.strokeStyle = 'rgba(255,255,255,0.05)';
          context.strokeRect(x + 0.5, y + 0.5, tileSize - 1, tileSize - 1);
        }
      }

      for (const desk of layout.desks) {
        const rect = getDeskRect(desk.col, desk.row, tileSize);
        context.fillStyle = '#243442';
        context.fillRect(rect.x, rect.y, rect.width, rect.height);
        context.fillStyle = 'rgba(255,255,255,0.65)';
        context.font = `${Math.max(10, Math.floor(tileSize * 0.16))}px monospace`;
        context.fillText(desk.label, rect.x + 6, rect.y + rect.height - 7);
      }

      for (const agent of agents) {
        const desk = layout.desks.find((candidate) => candidate.id === agent.seatId);
        if (!desk) continue;

        const rect = getDeskRect(desk.col, desk.row, tileSize);
        const bob = agent.status === 'active' ? Math.sin(time / 240 + desk.col) * 3 : 0;
        const width = tileSize * 0.52;
        const height = tileSize * 0.56;
        const x = rect.x + rect.width / 2 - width / 2;
        const y = rect.y - height / 2 + bob;

        context.fillStyle = agent.accent;
        context.fillRect(x, y, width, height);

        context.fillStyle = '#081018';
        context.fillRect(x + 5, y + 5, width - 10, 10);

        if (agent.status === 'waiting') {
          context.strokeStyle = `rgba(255, 191, 105, ${0.4 + pulse * 0.5})`;
          context.lineWidth = 2;
          context.strokeRect(x - 4, y - 4, width + 8, height + 8);
        }

        if (selectedAgentId === agent.id) {
          context.strokeStyle = '#73f1c0';
          context.lineWidth = 2;
          context.strokeRect(x - 6, y - 6, width + 12, height + 12);
        }

        context.fillStyle = '#f7f7f3';
        context.font = `${Math.max(11, Math.floor(tileSize * 0.18))}px monospace`;
        context.fillText(agent.name.slice(0, 3).toUpperCase(), x + 6, y + height - 7);
      }

      frameId = window.requestAnimationFrame(draw);
    };

    frameId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(frameId);
  }, [agents, layout, selectedAgentId, showGrid, tileSize]);

  const handleCanvasClick = (event: { currentTarget: HTMLCanvasElement; clientX: number; clientY: number }) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    for (const agent of agents) {
      const desk = layout.desks.find((candidate) => candidate.id === agent.seatId);
      if (!desk) continue;
      const deskRect = getDeskRect(desk.col, desk.row, tileSize);
      const agentRect = {
        x: deskRect.x + deskRect.width / 2 - (tileSize * 0.52) / 2,
        y: deskRect.y - (tileSize * 0.56) / 2,
        width: tileSize * 0.52,
        height: tileSize * 0.56,
      };
      if (isInsideRect(x, y, agentRect)) {
        onSelectAgent(agent.id);
        return;
      }
    }

    if (selectedAgentId) {
      for (const desk of layout.desks) {
        const deskRect = getDeskRect(desk.col, desk.row, tileSize);
        if (isInsideRect(x, y, deskRect)) {
          onAssignDesk(desk.id);
          return;
        }
      }
    }

    if (editMode) {
      const tile = pointToTile(x, y, tileSize);
      onCycleTile(tile.col, tile.row);
    }
  };

  return (
    <section aria-label="Office workspace" className="workspace">
      <div className="workspace__meta">
        <p>Scene canvas</p>
        <span>{editMode ? 'Tile edit mode' : 'Agent playback mode'}</span>
      </div>
      <div className="workspace__scene">
        <canvas
          ref={canvasRef}
          aria-label="Office workspace canvas"
          className="workspace__canvas"
          width={layout.cols * tileSize}
          height={layout.rows * tileSize}
          onClick={handleCanvasClick}
        />
        <div className="workspace__hud">
          <p>Selected desk routing stays local in the browser.</p>
          <span>{selectedAgentId ? 'Click a desk to reassign the selected agent.' : 'Select an agent to inspect or reassign.'}</span>
        </div>
      </div>
      <ul aria-label="Agent roster" className="workspace__roster">
        {agents.map((agent) => (
          <li key={agent.id} className={selectedAgentId === agent.id ? 'workspace__roster-item workspace__roster-item--selected' : 'workspace__roster-item'}>
            <button type="button" className="workspace__roster-button" onClick={() => onSelectAgent(agent.id)}>
              <span className="workspace__roster-name">{agent.name}</span>
              <span className="workspace__roster-status">{agent.status}</span>
              <span className="workspace__roster-tool">{agent.toolLabel}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
