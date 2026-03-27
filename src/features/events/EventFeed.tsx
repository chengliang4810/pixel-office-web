import type { DisplayEvent } from '../../domain/display';
import { formatDisplayEvent } from './eventFeedUtils';

interface EventFeedProps {
  events: DisplayEvent[];
}

export function EventFeed({ events }: EventFeedProps) {
  return (
    <section aria-label="Event feed" className="event-feed">
      <div>
        <p className="eyebrow">Data surface</p>
        <h2>Event feed</h2>
      </div>
      {events.length === 0 ? (
        <p className="event-feed__empty">No events yet. Start playback or switch scenarios.</p>
      ) : (
        <ol className="event-feed__list">
          {events.map((event) => (
            <li key={event.id} className="event-feed__item">
              <span className="event-feed__type">{event.type}</span>
              <span className="event-feed__summary">{formatDisplayEvent(event)}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
