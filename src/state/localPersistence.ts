import type { DisplayAdapterConfig } from '../adapters/types';
import type { DisplaySettings } from '../domain/display';
import type { OfficeLayout } from '../domain/layout';
import { STORAGE_KEYS } from './storageKeys';

function loadJson<T>(key: string): T | null {
  const raw = localStorage.getItem(key);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function saveJson(key: string, value: unknown): void {
  localStorage.setItem(key, JSON.stringify(value));
}

export function loadDisplaySettings(): DisplaySettings | null {
  return loadJson<DisplaySettings>(STORAGE_KEYS.settings);
}

export function saveDisplaySettings(settings: DisplaySettings): void {
  saveJson(STORAGE_KEYS.settings, settings);
}

export function loadDisplayLayout(): OfficeLayout | null {
  return loadJson<OfficeLayout>(STORAGE_KEYS.layout);
}

export function saveDisplayLayout(layout: OfficeLayout): void {
  saveJson(STORAGE_KEYS.layout, layout);
}

export function clearDisplayLayout(): void {
  localStorage.removeItem(STORAGE_KEYS.layout);
}

export function loadSelectedScenario(): string | null {
  return localStorage.getItem(STORAGE_KEYS.scenario);
}

export function saveSelectedScenario(scenarioId: string): void {
  localStorage.setItem(STORAGE_KEYS.scenario, scenarioId);
}

export function loadDisplayAdapterConfig(): DisplayAdapterConfig | null {
  return loadJson<DisplayAdapterConfig>(STORAGE_KEYS.adapter);
}

export function saveDisplayAdapterConfig(config: DisplayAdapterConfig): void {
  saveJson(STORAGE_KEYS.adapter, config);
}
