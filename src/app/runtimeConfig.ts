import type { DisplayAdapterConfig } from '../adapters/types';

type RuntimeEnv = Record<string, string | undefined>;

export function resolveAdapterConfig(env: RuntimeEnv): DisplayAdapterConfig {
  const mode = env.VITE_DISPLAY_ADAPTER_MODE;
  const pollIntervalRaw = env.VITE_DISPLAY_POLL_INTERVAL_MS;
  const pollIntervalMs =
    pollIntervalRaw && Number.isFinite(Number(pollIntervalRaw))
      ? Number(pollIntervalRaw)
      : undefined;

  if (mode === 'http' && env.VITE_DISPLAY_SNAPSHOT_URL) {
    return {
      mode: 'http',
      snapshotUrl: env.VITE_DISPLAY_SNAPSHOT_URL,
      pollIntervalMs,
    };
  }

  if (
    mode === 'websocket' &&
    env.VITE_DISPLAY_SNAPSHOT_URL &&
    env.VITE_DISPLAY_WEBSOCKET_URL
  ) {
    return {
      mode: 'websocket',
      snapshotUrl: env.VITE_DISPLAY_SNAPSHOT_URL,
      websocketUrl: env.VITE_DISPLAY_WEBSOCKET_URL,
    };
  }

  return { mode: 'mock' };
}
