interface ConnectionEmptyStateProps {
  title: string;
  message: string;
  onRetry: () => void;
}

export function ConnectionEmptyState({
  title,
  message,
  onRetry,
}: ConnectionEmptyStateProps) {
  return (
    <section aria-label="Connection empty state" className="connection-empty">
      <p className="eyebrow">Connection</p>
      <h2>{title}</h2>
      <p className="connection-empty__message">{message}</p>
      <button type="button" onClick={onRetry}>
        Retry connection
      </button>
    </section>
  );
}
