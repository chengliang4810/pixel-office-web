import type { DisplayEvent } from '../../domain/display';
import type { DisplayAdapterInfo, DisplayConnectionState } from '../../adapters/types';

interface RuntimeStatusProps {
  adapterInfo: DisplayAdapterInfo;
  connectionState: DisplayConnectionState;
  selectedScenarioId: string;
  hasSavedLayout: boolean;
  hasUnsavedLayoutChanges: boolean;
  latestEvent: DisplayEvent | null;
  activityMessage: string;
  onRetryConnection?: () => void;
  onRefresh?: () => void;
}

function formatLastSync(value: number | undefined): string {
  if (!value) return 'never';
  return new Date(value).toLocaleTimeString();
}

export function RuntimeStatus({
  adapterInfo,
  connectionState,
  selectedScenarioId,
  hasSavedLayout,
  hasUnsavedLayoutChanges,
  latestEvent,
  activityMessage,
  onRetryConnection,
  onRefresh,
}: RuntimeStatusProps) {
  return (
    <section aria-label="Runtime status" className="runtime-status">
      <div>
        <p className="eyebrow">Runtime</p>
        <h2>Runtime status</h2>
      </div>
      <dl className="runtime-status__grid">
        <div>
          <dt>Adapter</dt>
          <dd>{adapterInfo.label}</dd>
        </div>
        <div>
          <dt>Transport</dt>
          <dd>{adapterInfo.transport}</dd>
        </div>
        <div>
          <dt>Connection</dt>
          <dd>{connectionState.phase}</dd>
        </div>
        <div>
          <dt>Scenario</dt>
          <dd>{selectedScenarioId}</dd>
        </div>
        <div>
          <dt>Local layout</dt>
          <dd>{hasSavedLayout ? 'saved' : 'not saved yet'}</dd>
        </div>
        <div>
          <dt>Dirty state</dt>
          <dd>{hasUnsavedLayoutChanges ? 'unsaved changes' : 'clean'}</dd>
        </div>
        <div>
          <dt>Last sync</dt>
          <dd>{formatLastSync(connectionState.lastSyncedAt)}</dd>
        </div>
        <div>
          <dt>Last event</dt>
          <dd>{latestEvent ? latestEvent.type : 'none'}</dd>
        </div>
      </dl>
      {connectionState.message ? (
        <p className="runtime-status__connection">{connectionState.message}</p>
      ) : null}
      {connectionState.phase === 'error' && onRetryConnection ? (
        <button
          type="button"
          className="button--ghost runtime-status__retry"
          onClick={onRetryConnection}
        >
          Retry connection
        </button>
      ) : null}
      {adapterInfo.supportsManualRefresh && onRefresh ? (
        <button
          type="button"
          className="button--ghost runtime-status__retry"
          onClick={onRefresh}
        >
          Refresh snapshot
        </button>
      ) : null}
      <p className="runtime-status__message">{activityMessage}</p>
    </section>
  );
}
