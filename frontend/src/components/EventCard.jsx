import { formatDate } from '../utils/formatDate'

export function EventCard({ event, active, onSelect }) {
  return (
    <button className={`card event-card${active ? ' active' : ''}`} onClick={() => onSelect(event.id)}>
      <strong>{event.title}</strong>
      <span>{event.venue}</span>
      <span>{formatDate(event.date)}</span>
      <span>{event.total_seats} seats</span>
    </button>
  )
}
