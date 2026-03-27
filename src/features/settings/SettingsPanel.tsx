import type { DisplaySettings } from '../../domain/display';

interface SettingsPanelProps {
  settings: DisplaySettings;
  editMode: boolean;
  savedLayoutAvailable: boolean;
  onSettingsChange: (settings: DisplaySettings) => void;
  onToggleEditMode: () => void;
  onSaveLayout: () => void;
  onResetLayout: () => void;
  onExportLayout: () => void;
  onImportLayout: (file: File) => void;
}

export function SettingsPanel({
  settings,
  editMode,
  savedLayoutAvailable,
  onSettingsChange,
  onToggleEditMode,
  onSaveLayout,
  onResetLayout,
  onExportLayout,
  onImportLayout,
}: SettingsPanelProps) {
  return (
    <section aria-label="Display settings" className="settings">
      <div>
        <p className="eyebrow">Display tuning</p>
        <h2>Local browser controls</h2>
      </div>

      <label className="settings__row">
        <span>Zoom</span>
        <input
          type="range"
          min={1}
          max={3}
          step={1}
          value={settings.zoom}
          onChange={(event) =>
            onSettingsChange({ ...settings, zoom: Number(event.target.value) })
          }
        />
      </label>

      <label className="settings__row">
        <span>Theme</span>
        <select
          value={settings.theme}
          onChange={(event) => onSettingsChange({ ...settings, theme: event.target.value })}
        >
          <option value="signal-dawn">Signal Dawn</option>
          <option value="midnight-amber">Midnight Amber</option>
        </select>
      </label>

      <label className="settings__toggle">
        <input
          type="checkbox"
          checked={settings.showGrid}
          onChange={(event) => onSettingsChange({ ...settings, showGrid: event.target.checked })}
        />
        <span>Show tile grid</span>
      </label>

      <label className="settings__toggle">
        <input
          type="checkbox"
          checked={settings.motionMode === 'full'}
          onChange={(event) =>
            onSettingsChange({
              ...settings,
              motionMode: event.target.checked ? 'full' : 'reduced',
            })
          }
        />
        <span>Full motion mode</span>
      </label>

      <div className="settings__actions">
        <button type="button" onClick={onToggleEditMode}>
          {editMode ? 'Exit tile edit' : 'Edit tiles'}
        </button>
        <button type="button" className="button--ghost" onClick={onSaveLayout}>
          Save layout locally
        </button>
        <button type="button" className="button--ghost" onClick={onExportLayout}>
          Export layout JSON
        </button>
        <label className="button--ghost settings__import">
          Import layout JSON
          <input
            aria-label="Import layout JSON"
            type="file"
            accept="application/json,.json"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) {
                onImportLayout(file);
              }
              event.currentTarget.value = '';
            }}
          />
        </label>
        <button
          type="button"
          className="button--ghost"
          onClick={onResetLayout}
          disabled={!savedLayoutAvailable}
        >
          Clear local layout
        </button>
      </div>
    </section>
  );
}
