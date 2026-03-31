import { formatCurrency } from '../utils/formatCurrency'

export function Payment({ bookingId }) {
  return (
    <section className="panel">
      <div className="stack">
        <div className="stack-sm">
          <h2>Payment</h2>
          <p className="muted">The backend has payment endpoints, but the current UI still stops at booking confirmation.</p>
        </div>

        <p>Latest booking: {bookingId || 'No booking selected'}</p>
        <p>Example amount display: {formatCurrency(99.5)}</p>
      </div>
    </section>
  )
}
