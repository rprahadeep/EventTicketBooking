import { EventCard } from '../components/EventCard'
import { Loader } from '../components/Loader'

export function Events({ events, selectedEventId, loading, onRefresh, onSelectEvent, onOpenDetails }) {
  return (
    <section className="panel">
      <div className="panel-head">
        <div className="stack-sm">
          <h2>Events</h2>
          <p className="muted">Choose an event to inspect seats and bookings.</p>
        </div>
        <div className="row">
          <button className="button secondary" onClick={onRefresh} disabled={loading}>
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
          <button className="button primary" onClick={onOpenDetails} disabled={!selectedEventId}>
            Open details
          </button>
        </div>
      </div>

      <div className="stack">
        {loading && events.length === 0 ? <Loader label="Loading events..." /> : null}
        {!loading && events.length === 0 ? <p className="muted">No events found.</p> : null}

        {events.map((event) => (
          <EventCard
            key={event.id}
            event={event}
            active={selectedEventId === event.id}
            onSelect={onSelectEvent}
          />
        ))}
      </div>
    </section>
  )
}
