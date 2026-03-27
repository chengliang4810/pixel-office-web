import type { AgentSnapshot } from '../../domain/agent';

interface AgentInspectorProps {
  agent: AgentSnapshot | null;
}

export function AgentInspector({ agent }: AgentInspectorProps) {
  return (
    <section aria-label="Agent inspector" className="inspector">
      <p className="eyebrow">Inspector</p>
      {agent ? (
        <>
          <h2>{agent.name}</h2>
          <p className="inspector__title">{agent.title}</p>
          <dl className="inspector__list">
            <div>
              <dt>Status</dt>
              <dd>{agent.status}</dd>
            </div>
            <div>
              <dt>Focus</dt>
              <dd>{agent.focus}</dd>
            </div>
            <div>
              <dt>Current task</dt>
              <dd>{agent.toolLabel}</dd>
            </div>
            <div>
              <dt>Assigned desk</dt>
              <dd>{agent.seatId}</dd>
            </div>
          </dl>
        </>
      ) : (
        <>
          <h2>No agent selected</h2>
          <p className="inspector__empty">
            Choose a character in the workspace to inspect its current mock state.
          </p>
        </>
      )}
    </section>
  );
}
