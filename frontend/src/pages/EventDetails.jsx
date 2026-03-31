import { formatDate } from '../utils/formatDate'

export function EventDetails({ event, onOpenSeats }) {
  return (
    <section className="panel">
      {!event ? (
        <p className="muted">Select an event first.</p>
      ) : (
        <div className="stack">
          <div className="stack-sm">
            <h2>{event.title}</h2>
            <p>{event.venue}</p>
            <p>{formatDate(event.date)}</p>
            <p>{event.total_seats} seats</p>
          </div>

          <button className="button primary" onClick={onOpenSeats}>
            View seat selection
          </button>
        </div>
      )}
    </section>
  )
}
