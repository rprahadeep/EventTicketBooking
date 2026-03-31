import { Table } from '../components/Table'
import { formatDate } from '../utils/formatDate'

export function OrganizerDashboard({ eventForm, loading, events, onChange, onSubmit }) {
  const columns = [
    { key: 'title', label: 'Title' },
    { key: 'venue', label: 'Venue' },
    { key: 'date', label: 'Date', render: (row) => formatDate(row.date) },
    { key: 'total_seats', label: 'Seats' },
  ]

  return (
    <section className="panel">
      <div className="stack">
        <div className="stack-sm">
          <h2>Organizer Dashboard</h2>
          <p className="muted">Create events and review the current event list.</p>
        </div>

        <form className="stack" onSubmit={onSubmit}>
          <label>
            Title
            <input
              type="text"
              value={eventForm.title}
              onChange={(event) => onChange('title', event.target.value)}
              required
            />
          </label>

          <label>
            Venue
            <input
              type="text"
              value={eventForm.venue}
              onChange={(event) => onChange('venue', event.target.value)}
              required
            />
          </label>

          <label>
            Date & time
            <input
              type="datetime-local"
              value={eventForm.date}
              onChange={(event) => onChange('date', event.target.value)}
              required
            />
          </label>

          <label>
            Total seats
            <input
              type="number"
              min="1"
              value={eventForm.total_seats}
              onChange={(event) => onChange('total_seats', event.target.value)}
              required
            />
          </label>

          <button className="button primary" type="submit" disabled={loading}>
            {loading ? 'Creating event...' : 'Create event'}
          </button>
        </form>

        <Table columns={columns} rows={events} emptyMessage="No events available." />
      </div>
    </section>
  )
}
