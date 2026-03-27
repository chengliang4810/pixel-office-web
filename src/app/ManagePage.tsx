import { useCallback, useEffect, useRef, useState } from 'react';

import { createDisplayAdapter } from '../adapters/adapterFactory';
import type {
  DisplayAdapter,
  DisplayAdapterConfig,
  DisplayConnectionState,
  DisplayTimelineState,
} from '../adapters/types';
import type { AgentSnapshot } from '../domain/agent';
import {
  applyDisplayEvent,
  type DisplayEvent,
  createDefaultDisplaySettings,
  type DisplaySnapshot,
  type DisplaySettings,
} from '../domain/display';
import { EventFeed } from '../features/events/EventFeed';
import { resolveAdapterConfig } from './runtimeConfig';
import { updateTileKind } from '../domain/layout';
import { AgentInspector } from '../features/inspector/AgentInspector';
import { OfficeWorkspace } from '../features/office/OfficeWorkspace';
import { ConnectionEmptyState } from '../features/runtime/ConnectionEmptyState';
import { DataSourcePanel } from '../features/runtime/DataSourcePanel';
import { RuntimeStatus } from '../features/runtime/RuntimeStatus';
import { SettingsPanel } from '../features/settings/SettingsPanel';
import { TimelineControls } from '../features/timeline/TimelineControls';
import { areLayoutsEqual } from '../state/layoutDiff';
import { downloadLayoutJson, parseLayoutJson } from '../state/layoutTransfer';
import {
  clearDisplayLayout,
  loadDisplayAdapterConfig,
  loadDisplayLayout,
  loadDisplaySettings,
  loadSelectedScenario,
  saveDisplayAdapterConfig,
  saveDisplayLayout,
  saveDisplaySettings,
  saveSelectedScenario,
} from '../state/localPersistence';

function mergePersistedSnapshot(snapshot: DisplaySnapshot): DisplaySnapshot {
  const savedSettings = loadDisplaySettings();
  const savedLayout = loadDisplayLayout();

  return {
    ...snapshot,
    settings: savedSettings ?? snapshot.settings ?? createDefaultDisplaySettings(),
    layout: savedLayout ?? snapshot.layout,
  };
}

interface ManagePageProps {
  adapterOverride?: DisplayAdapter;
}

function getInitialAdapterConfig(): DisplayAdapterConfig {
  return loadDisplayAdapterConfig() ?? resolveAdapterConfig(import.meta.env);
}

export function ManagePage({ adapterOverride }: ManagePageProps = {}) {
  const defaultAdapterConfigRef = useRef(resolveAdapterConfig(import.meta.env));
  const [adapterConfig, setAdapterConfig] = useState<DisplayAdapterConfig>(() => getInitialAdapterConfig());
  const adapterRef = useRef(adapterOverride ?? createDisplayAdapter(getInitialAdapterConfig()));
  const [adapterInfo, setAdapterInfo] = useState(() => adapterRef.current.getInfo());
  const [snapshot, setSnapshot] = useState<DisplaySnapshot | null>(null);
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedScenarioId, setSelectedScenarioId] = useState('demo-loop');
  const [events, setEvents] = useState<DisplayEvent[]>([]);
  const [timelineState, setTimelineState] = useState<DisplayTimelineState>(
    adapterRef.current.getTimelineState(),
  );
  const [connectionState, setConnectionState] = useState<DisplayConnectionState>(
    adapterRef.current.getConnectionState(),
  );
  const [savedLayoutBaseline, setSavedLayoutBaseline] = useState<DisplaySnapshot['layout'] | null>(null);
  const [activityMessage, setActivityMessage] = useState('Running in local-first mode.');
  const selectedScenarioRef = useRef(selectedScenarioId);

  useEffect(() => {
    selectedScenarioRef.current = selectedScenarioId;
  }, [selectedScenarioId]);

  const initializeSnapshot = useCallback(
    async (adapter: DisplayAdapter, targetScenarioId?: string) => {

      try {
        const scenarioId = targetScenarioId ?? loadSelectedScenario();
        if (scenarioId) {
          await adapter.setScenario(scenarioId);
          setSelectedScenarioId(scenarioId);
        }

        const initial = await adapter.getInitialSnapshot();
        const merged = mergePersistedSnapshot(initial);
        setSnapshot(merged);
        setSelectedAgentId(merged.agents[0]?.id ?? null);
        setSavedLayoutBaseline(merged.layout);
        setTimelineState(adapter.getTimelineState());
        setConnectionState(adapter.getConnectionState());
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to initialize display';
        setActivityMessage(message);
        setConnectionState(adapter.getConnectionState());
      }
    },
    [],
  );

  useEffect(() => {
    const adapter = adapterOverride ?? createDisplayAdapter(adapterConfig);
    adapterRef.current = adapter;
    setAdapterInfo(adapter.getInfo());
    setTimelineState(adapter.getTimelineState());
    setConnectionState(adapter.getConnectionState());
    setSnapshot(null);
    setEvents([]);
    setIsPlaying(false);

    if (!adapterOverride) {
      saveDisplayAdapterConfig(adapterConfig);
    }

    void initializeSnapshot(adapter, selectedScenarioRef.current);

    const unsubscribe = adapter.subscribe((event) => {
      setEvents((current) => [event, ...current].slice(0, 10));
      setActivityMessage(`Observed ${event.type}`);
      setSnapshot((current) => {
        if (!current) return current;
        return applyDisplayEvent(current, event);
      });
    });
    const unsubscribeTimeline = adapter.subscribeTimeline((state) => {
      setTimelineState(state);
      setIsPlaying(state.isPlaying);
    });
    const unsubscribeConnection = adapter.subscribeConnection((state) => {
      setConnectionState(state);
      if (state.phase === 'error' && state.message) {
        setActivityMessage(state.message);
      }
    });

    return () => {
      unsubscribe();
      unsubscribeTimeline();
      unsubscribeConnection();
    };
  }, [adapterConfig, adapterOverride, initializeSnapshot]);

  useEffect(() => {
    if (!snapshot) return;
    saveDisplaySettings(snapshot.settings);
  }, [snapshot]);

  const selectedAgent: AgentSnapshot | null =
    snapshot?.agents.find((agent) => agent.id === selectedAgentId) ?? null;

  const handleSettingsChange = (settings: DisplaySettings) => {
    if (!snapshot) return;
    setSnapshot({ ...snapshot, settings });
  };

  const handlePlayToggle = () => {
    const adapter = adapterRef.current;
    if (!timelineState.supportsPlayback) return;
    if (isPlaying) {
      adapter.pause();
    } else {
      adapter.play();
    }
    setIsPlaying((current) => !current);
  };

  const handleReset = () => {
    adapterRef.current.reset();
    setIsPlaying(false);
    setEvents([]);
    setActivityMessage('Playback reset.');
    setTimelineState(adapterRef.current.getTimelineState());
  };

  const handleScenarioChange = async (scenarioId: string) => {
    const adapter = adapterRef.current;
    await adapter.setScenario(scenarioId);
    const next = mergePersistedSnapshot(await adapter.getInitialSnapshot());
    setSnapshot(next);
    setSelectedScenarioId(scenarioId);
    setSelectedAgentId(next.agents[0]?.id ?? null);
    setIsPlaying(false);
    setEvents([]);
    setSavedLayoutBaseline(next.layout);
    setActivityMessage(`Scenario switched to ${scenarioId}.`);
    setTimelineState(adapter.getTimelineState());
    saveSelectedScenario(scenarioId);
  };

  const handleRetryConnection = async () => {
    setActivityMessage('Retrying connection...');
    await initializeSnapshot(adapterRef.current, selectedScenarioId);
  };

  const handleRefresh = async () => {
    setActivityMessage('Refreshing display snapshot...');
    await adapterRef.current.refresh();
    setConnectionState(adapterRef.current.getConnectionState());
  };

  const handleApplyDataSource = (config: DisplayAdapterConfig) => {
    if (adapterOverride) return;
    setActivityMessage('Switching data source...');
    setAdapterConfig(config);
  };

  const handlePlaybackRateChange = (rate: number) => {
    adapterRef.current.setPlaybackRate(rate);
    setTimelineState(adapterRef.current.getTimelineState());
    setActivityMessage(`Playback speed set to ${rate}x.`);
  };

  const handleAssignDesk = (deskId: string) => {
    if (!snapshot || !selectedAgentId) return;
    setSnapshot({
      ...snapshot,
      agents: snapshot.agents.map((agent) =>
        agent.id === selectedAgentId ? { ...agent, seatId: deskId } : agent,
      ),
    });
  };

  const handleCycleTile = (col: number, row: number) => {
    if (!snapshot || !editMode) return;
    setSnapshot({
      ...snapshot,
      layout: updateTileKind(snapshot.layout, col, row),
    });
  };

  const handleSaveLayout = () => {
    if (!snapshot) return;
    saveDisplayLayout(snapshot.layout);
    setSavedLayoutBaseline(snapshot.layout);
    setActivityMessage('Layout saved to local browser storage.');
  };

  const handleExportLayout = () => {
    if (!snapshot) return;
    downloadLayoutJson(snapshot.layout);
    setActivityMessage('Layout exported as JSON.');
  };

  const handleImportLayout = async (file: File) => {
    if (!snapshot) return;

    try {
      const text = await file.text();
      const layout = parseLayoutJson(text);
      saveDisplayLayout(layout);
      const importedEvent: DisplayEvent = {
        id: `layout-import-${Date.now()}`,
        at: Date.now(),
        type: 'layout.updated',
        payload: layout,
      };
      setSnapshot({
        ...snapshot,
        layout,
      });
      setSavedLayoutBaseline(layout);
      setEvents((current) => [importedEvent, ...current].slice(0, 10));
      setActivityMessage('Layout imported and stored locally.');
    } catch (error) {
      console.error(error);
      setActivityMessage('Layout import failed. Check JSON structure and try again.');
    }
  };

  const handleResetLayout = async () => {
    clearDisplayLayout();
    const next = mergePersistedSnapshot(await adapterRef.current.getInitialSnapshot());
    setSnapshot((current) =>
      current
        ? {
            ...next,
            settings: current.settings,
            agents: current.agents,
          }
        : next,
    );
    setSavedLayoutBaseline(next.layout);
    setActivityMessage('Local layout cleared. Baseline restored.');
  };

  const savedLayoutAvailable = loadDisplayLayout() !== null;
  const hasUnsavedLayoutChanges =
    snapshot && savedLayoutBaseline
      ? !areLayoutsEqual(snapshot.layout, savedLayoutBaseline)
      : false;

  return (
    <main className={`app theme-${snapshot?.settings.theme ?? 'signal-dawn'}`}>
      <header className="hero">
        <div>
          <p className="eyebrow">Pure browser display board</p>
          <h1>Pixel Office Web Display</h1>
        </div>
        <p className="hero__summary">
          A local-first agent operations board with mock playback today and adapter boundaries for
          real interfaces later.
        </p>
      </header>

      <RuntimeStatus
        adapterInfo={adapterInfo}
        connectionState={connectionState}
        selectedScenarioId={selectedScenarioId}
        hasSavedLayout={savedLayoutAvailable}
        hasUnsavedLayoutChanges={!!hasUnsavedLayoutChanges}
        latestEvent={events[0] ?? null}
        activityMessage={activityMessage}
        onRetryConnection={handleRetryConnection}
        onRefresh={handleRefresh}
      />

      <div className="surface">
        <div className="surface__main">
          <TimelineControls
            isPlaying={isPlaying}
            scenarios={snapshot?.scenarios ?? []}
            selectedScenarioId={selectedScenarioId}
            timelineState={timelineState}
            onPlayToggle={handlePlayToggle}
            onReset={handleReset}
            onScenarioChange={(scenarioId) => void handleScenarioChange(scenarioId)}
            onPlaybackRateChange={handlePlaybackRateChange}
          />

          {snapshot ? (
            <OfficeWorkspace
              layout={snapshot.layout}
              agents={snapshot.agents}
              selectedAgentId={selectedAgentId}
              zoom={snapshot.settings.zoom}
              showGrid={snapshot.settings.showGrid}
              editMode={editMode}
              onSelectAgent={setSelectedAgentId}
              onAssignDesk={handleAssignDesk}
              onCycleTile={handleCycleTile}
            />
          ) : connectionState.phase === 'error' ? (
            <ConnectionEmptyState
              title="Display source unavailable"
              message={connectionState.message ?? 'The display adapter could not load an initial snapshot.'}
              onRetry={() => void handleRetryConnection()}
            />
          ) : (
            <section aria-label="Office workspace" className="workspace workspace--loading">
              <p>Loading local display snapshot...</p>
            </section>
          )}
        </div>

        <aside className="surface__side">
          <EventFeed events={events} />
          {!adapterOverride ? (
            <DataSourcePanel
              value={adapterConfig}
              defaultValue={defaultAdapterConfigRef.current}
              onApply={handleApplyDataSource}
            />
          ) : null}
          {snapshot ? (
            <>
              <AgentInspector agent={selectedAgent} />
              <SettingsPanel
                settings={snapshot.settings}
                editMode={editMode}
                savedLayoutAvailable={savedLayoutAvailable}
                onSettingsChange={handleSettingsChange}
                onToggleEditMode={() => setEditMode((current) => !current)}
                onSaveLayout={handleSaveLayout}
                onExportLayout={handleExportLayout}
                onImportLayout={(file) => void handleImportLayout(file)}
                onResetLayout={() => void handleResetLayout()}
              />
            </>
          ) : (
            <section aria-label="Agent inspector" className="inspector">
              <h2>Preparing display shell</h2>
            </section>
          )}
        </aside>
      </div>
    </main>
  );
}
