export function BookingCard({ booking, latest, canConfirm, loading, onConfirm, onCancel }) {
  return (
    <article className="card booking-card">
      <div className="stack-sm">
        <h3>{booking.id}</h3>
        <p>Event: {booking.event_id}</p>
        <p>Seats: {booking.seat_numbers.join(', ')}</p>
        <p>Status: {booking.status}</p>
        {latest ? <p className="muted">Most recent booking</p> : null}
      </div>

      <div className="row">
        <button
          className="button primary"
          onClick={() => onConfirm(booking.id)}
          disabled={loading || !canConfirm || booking.status !== 'pending'}
        >
          Confirm
        </button>
        <button
          className="button secondary"
          onClick={() => onCancel(booking.id)}
          disabled={loading || booking.status === 'cancelled'}
        >
          Cancel
        </button>
      </div>
    </article>
  )
}
