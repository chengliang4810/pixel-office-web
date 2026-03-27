import type { ScenarioSummary } from '../../domain/display';
import type { DisplayTimelineState } from '../../adapters/types';

interface TimelineControlsProps {
  isPlaying: boolean;
  scenarios: ScenarioSummary[];
  selectedScenarioId: string;
  timelineState: DisplayTimelineState;
  onPlayToggle: () => void;
  onReset: () => void;
  onScenarioChange: (scenarioId: string) => void;
  onPlaybackRateChange: (rate: number) => void;
}

function formatTimelineTime(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

export function TimelineControls({
  isPlaying,
  scenarios,
  selectedScenarioId,
  timelineState,
  onPlayToggle,
  onReset,
  onScenarioChange,
  onPlaybackRateChange,
}: TimelineControlsProps) {
  const progress =
    timelineState.durationMs > 0
      ? Math.round((timelineState.currentMs / timelineState.durationMs) * 100)
      : 0;

  return (
    <section aria-label="Timeline controls" className="timeline">
      <div>
        <p className="eyebrow">Playback</p>
        <h2>Mock agent timeline</h2>
        <div
          aria-label="Timeline progress"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          className="timeline__progress"
        >
          <div className="timeline__progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <p className="timeline__meta">
          <span>{formatTimelineTime(timelineState.currentMs)}</span>
          <span>{formatTimelineTime(timelineState.durationMs)}</span>
        </p>
      </div>
      <div className="timeline__controls">
        <button type="button" onClick={onPlayToggle} disabled={!timelineState.supportsPlayback}>
          {isPlaying ? 'Pause loop' : 'Play loop'}
        </button>
        <button
          type="button"
          className="button--ghost"
          onClick={onReset}
          disabled={!timelineState.supportsPlayback}
        >
          Reset scene
        </button>
        <label className="timeline__select">
          <span>Scenario</span>
          <select
            value={selectedScenarioId}
            onChange={(event) => onScenarioChange(event.target.value)}
          >
            {scenarios.map((scenario) => (
              <option key={scenario.id} value={scenario.id}>
                {scenario.label}
              </option>
            ))}
          </select>
        </label>
        <label className="timeline__select">
          <span>Playback speed</span>
          <select
            aria-label="Playback speed"
            value={timelineState.playbackRate.toString()}
            onChange={(event) => onPlaybackRateChange(Number(event.target.value))}
            disabled={!timelineState.supportsPlayback}
          >
            <option value="0.5">0.5x</option>
            <option value="1">1x</option>
            <option value="1.5">1.5x</option>
            <option value="2">2x</option>
          </select>
        </label>
      </div>
    </section>
  );
}
