import { describe, expect, it, vi } from 'vitest';

import { createBrowserHost } from './browserHost';

describe('createBrowserHost', () => {
  it('creates and closes browser-mode agents from vscode postMessage events', () => {
    const dispatch = vi.fn();
    const host = createBrowserHost(dispatch);

    host.handleMessage({ type: 'openClaude' });
    host.handleMessage({ type: 'openClaude' });
    host.handleMessage({ type: 'closeAgent', id: 1 });

    expect(dispatch).toHaveBeenCalledWith(expect.objectContaining({ type: 'agentCreated', id: 1 }));
    expect(dispatch).toHaveBeenCalledWith(expect.objectContaining({ type: 'agentCreated', id: 2 }));
    expect(dispatch).toHaveBeenCalledWith({ type: 'agentClosed', id: 1 });
  });

  it('starts new browser-mode agents after any seeded ids', () => {
    const dispatch = vi.fn();
    const host = createBrowserHost(dispatch, [1, 2, 3, 4]);

    host.handleMessage({ type: 'openClaude' });

    expect(dispatch).toHaveBeenCalledWith(expect.objectContaining({ type: 'agentCreated', id: 5 }));
  });
});
