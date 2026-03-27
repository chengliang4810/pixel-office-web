interface BrowserHost {
  handleMessage(message: unknown): void;
}

interface BrowserMessage {
  type?: string;
  id?: number;
  folderPath?: string;
  preferredSeatId?: string;
}

function getFolderName(folderPath: string | undefined): string | undefined {
  if (!folderPath) return undefined;
  const normalized = folderPath.replace(/\\/g, '/');
  const parts = normalized.split('/');
  return parts[parts.length - 1] || undefined;
}

export function createBrowserHost(
  dispatch: (data: unknown) => void,
  initialIds: number[] = [],
): BrowserHost {
  let nextAgentId = initialIds.length > 0 ? Math.max(...initialIds) + 1 : 1;
  const openAgents = new Set<number>();

  for (const id of initialIds) {
    openAgents.add(id);
  }

  return {
    handleMessage(message: unknown) {
      const msg = (message ?? {}) as BrowserMessage;

      if (msg.type === 'openClaude') {
        const id = nextAgentId++;
        openAgents.add(id);
        dispatch({
          type: 'agentCreated',
          id,
          folderName: getFolderName(msg.folderPath),
          preferredSeatId: msg.preferredSeatId,
        });
        dispatch({ type: 'agentSelected', id });
        return;
      }

      if (msg.type === 'closeAgent' && typeof msg.id === 'number' && openAgents.has(msg.id)) {
        openAgents.delete(msg.id);
        dispatch({ type: 'agentClosed', id: msg.id });
      }
    },
  };
}
