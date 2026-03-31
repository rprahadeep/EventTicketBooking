import { Loader } from './Loader'

export function SeatGrid({ seats, selectedSeats, loading, onToggleSeat }) {
  if (loading) {
    return <Loader label="Loading seats..." />
  }

  return (
    <div className="seat-grid">
      {seats.map((seat) => {
        const isSelected = selectedSeats.includes(seat.seat_number)
        const disabled = seat.status === 'booked' || seat.status === 'locked'

        return (
          <button
            key={seat.id}
            className={`seat ${seat.status}${isSelected ? ' is-selected' : ''}`}
            onClick={() => onToggleSeat(seat)}
            disabled={disabled}
          >
            {seat.seat_number}
          </button>
        )
      })}
    </div>
  )
}
