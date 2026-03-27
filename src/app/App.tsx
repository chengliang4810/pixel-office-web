import type { DisplayAdapter } from '../adapters/types';
import { DisplayPage } from '../features/display/DisplayPage';
import { ManagePage } from './ManagePage';

interface AppProps {
  adapterOverride?: DisplayAdapter;
}

export function App({ adapterOverride }: AppProps = {}) {
  const pathname = window.location.pathname;

  if (pathname === '/manage') {
    return <ManagePage adapterOverride={adapterOverride} />;
  }

  return <DisplayPage />;
}
