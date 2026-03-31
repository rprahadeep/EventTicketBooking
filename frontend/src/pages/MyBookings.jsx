import { ROLES } from '../utils/constants'
import { BookingCard } from '../components/BookingCard'
import { Loader } from '../components/Loader'

export function MyBookings({ user, bookings, bookingId, loading, onConfirm, onCancel }) {
  return (
    <section className="panel">
      <div className="stack-sm">
        <h2>My Bookings</h2>
        <p className="muted">Pending bookings can be confirmed or cancelled.</p>
      </div>

      {!user ? (
        <p className="muted">Sign in to view your bookings.</p>
      ) : user.role !== ROLES.CUSTOMER ? (
        <p className="muted">Only customers have a booking management view in this frontend.</p>
      ) : loading.bookings && bookings.length === 0 ? (
        <Loader label="Loading bookings..." />
      ) : bookings.length === 0 ? (
        <p className="muted">No bookings yet.</p>
      ) : (
        <div className="stack">
          {bookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              latest={bookingId === booking.id}
              canConfirm={user.role === 'customer'}
              loading={loading.booking}
              onConfirm={onConfirm}
              onCancel={onCancel}
            />
          ))}
        </div>
      )}
    </section>
  )
}
