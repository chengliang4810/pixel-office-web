import { useEffect, useState } from 'react';

import type { DisplayAdapterConfig, DisplayAdapterMode } from '../../adapters/types';

interface AdapterDraft {
  mode: DisplayAdapterMode;
  snapshotUrl: string;
  websocketUrl: string;
  pollIntervalMs: string;
}

interface DataSourcePanelProps {
  value: DisplayAdapterConfig;
  defaultValue: DisplayAdapterConfig;
  onApply: (config: DisplayAdapterConfig) => void;
}

function toDraft(config: DisplayAdapterConfig): AdapterDraft {
  if (config.mode === 'http') {
    return {
      mode: 'http',
      snapshotUrl: config.snapshotUrl,
      websocketUrl: '',
      pollIntervalMs: config.pollIntervalMs?.toString() ?? '',
    };
  }

  if (config.mode === 'websocket') {
    return {
      mode: 'websocket',
      snapshotUrl: config.snapshotUrl,
      websocketUrl: config.websocketUrl,
      pollIntervalMs: '',
    };
  }

  return {
    mode: 'mock',
    snapshotUrl: '',
    websocketUrl: '',
    pollIntervalMs: '',
  };
}

function toConfig(draft: AdapterDraft): DisplayAdapterConfig {
  if (draft.mode === 'http') {
    return {
      mode: 'http',
      snapshotUrl: draft.snapshotUrl,
      ...(draft.pollIntervalMs ? { pollIntervalMs: Number(draft.pollIntervalMs) } : {}),
    };
  }

  if (draft.mode === 'websocket') {
    return {
      mode: 'websocket',
      snapshotUrl: draft.snapshotUrl,
      websocketUrl: draft.websocketUrl,
    };
  }

  return { mode: 'mock' };
}

function validateDraft(draft: AdapterDraft): string | null {
  if (draft.mode === 'http' && !draft.snapshotUrl.trim()) {
    return 'Snapshot URL is required.';
  }

  if (draft.mode === 'http' && draft.pollIntervalMs) {
    const interval = Number(draft.pollIntervalMs);
    if (!Number.isFinite(interval) || interval < 250) {
      return 'Poll interval must be at least 250 ms.';
    }
  }

  if (draft.mode === 'websocket' && !draft.snapshotUrl.trim()) {
    return 'Snapshot URL is required.';
  }

  if (draft.mode === 'websocket' && !draft.websocketUrl.trim()) {
    return 'WebSocket URL is required.';
  }

  return null;
}

export function DataSourcePanel({ value, defaultValue, onApply }: DataSourcePanelProps) {
  const [draft, setDraft] = useState<AdapterDraft>(() => toDraft(value));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDraft(toDraft(value));
    setError(null);
  }, [value]);

  const handleApply = () => {
    const validation = validateDraft(draft);
    if (validation) {
      setError(validation);
      return;
    }

    setError(null);
    onApply(toConfig(draft));
  };

  const handleReset = () => {
    setDraft(toDraft(defaultValue));
    setError(null);
    onApply(defaultValue);
  };

  return (
    <section aria-label="Data source" className="data-source">
      <div>
        <p className="eyebrow">Source config</p>
        <h2>Data source</h2>
      </div>

      <label className="settings__row">
        <span>Adapter mode</span>
        <select
          aria-label="Adapter mode"
          value={draft.mode}
          onChange={(event) =>
            setDraft((current) => ({
              ...current,
              mode: event.target.value as DisplayAdapterMode,
            }))
          }
        >
          <option value="mock">Mock</option>
          <option value="http">HTTP</option>
          <option value="websocket">WebSocket</option>
        </select>
      </label>

      {draft.mode !== 'mock' ? (
        <label className="settings__row">
          <span>Snapshot URL</span>
          <input
            aria-label="Snapshot URL"
            type="text"
            value={draft.snapshotUrl}
            onChange={(event) =>
              setDraft((current) => ({ ...current, snapshotUrl: event.target.value }))
            }
          />
        </label>
      ) : null}

      {draft.mode === 'http' ? (
        <label className="settings__row">
          <span>Poll interval ms</span>
          <input
            aria-label="Poll interval ms"
            type="number"
            min={250}
            step={50}
            value={draft.pollIntervalMs}
            onChange={(event) =>
              setDraft((current) => ({ ...current, pollIntervalMs: event.target.value }))
            }
          />
        </label>
      ) : null}

      {draft.mode === 'websocket' ? (
        <label className="settings__row">
          <span>WebSocket URL</span>
          <input
            aria-label="WebSocket URL"
            type="text"
            value={draft.websocketUrl}
            onChange={(event) =>
              setDraft((current) => ({ ...current, websocketUrl: event.target.value }))
            }
          />
        </label>
      ) : null}

      {error ? <p className="data-source__error">{error}</p> : null}

      <div className="settings__actions">
        <button type="button" onClick={handleApply}>
          Apply data source
        </button>
        <button type="button" className="button--ghost" onClick={handleReset}>
          Reset source
        </button>
      </div>
    </section>
  );
}
