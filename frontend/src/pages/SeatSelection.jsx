import { SeatGrid } from '../components/SeatGrid'
import { ROLES, SEAT_LEGEND } from '../utils/constants'

export function SeatSelection({
  event,
  seats,
  selectedSeats,
  loading,
  user,
  onToggleSeat,
  onLockSeats,
  onReleaseSeats,
  onCreateBooking,
}) {
  const canBook = user?.role === ROLES.CUSTOMER

  return (
    <section className="panel">
      <div className="panel-head">
        <div className="stack-sm">
          <h2>Seat Selection</h2>
          <p className="muted">{event ? `Viewing seats for ${event.title}` : 'Select an event first.'}</p>
        </div>
        <div className="row muted">
          {SEAT_LEGEND.map((item) => (
            <span key={item.key} className="row">
              <i className={`dot ${item.key}`}></i>
              {item.label}
            </span>
          ))}
        </div>
      </div>

      {!event ? (
        <p className="muted">No event selected.</p>
      ) : (
        <div className="stack">
          <SeatGrid
            seats={seats}
            selectedSeats={selectedSeats}
            loading={loading.seats}
            onToggleSeat={canBook ? onToggleSeat : () => {}}
          />

          <div className="section">
            <h3>Selected seats</h3>
            <p>{selectedSeats.length ? selectedSeats.join(', ') : 'None selected yet.'}</p>

            {canBook ? (
              <div className="row">
                <button className="button secondary" onClick={onLockSeats} disabled={loading.booking}>
                  Lock seats
                </button>
                <button className="button secondary" onClick={onReleaseSeats} disabled={loading.booking}>
                  Release seats
                </button>
                <button className="button primary" onClick={onCreateBooking} disabled={loading.booking}>
                  Create booking
                </button>
              </div>
            ) : (
              <p className="muted">Seat booking is available only for customer accounts.</p>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
