import { useEffect, useMemo, useState } from 'react'

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '')

const emptyLoginForm = { email: '', password: '' }
const emptyRegisterForm = { email: '', password: '', role: 'customer' }
const emptyEventForm = { title: '', venue: '', date: '', total_seats: 50 }

function App() {
  const [events, setEvents] = useState([])
  const [selectedEventId, setSelectedEventId] = useState('')
  const [seats, setSeats] = useState([])
  const [selectedSeats, setSelectedSeats] = useState([])
  const [bookingId, setBookingId] = useState('')
  const [bookings, setBookings] = useState([])
  const [authMode, setAuthMode] = useState('login')
  const [loginForm, setLoginForm] = useState(emptyLoginForm)
  const [registerForm, setRegisterForm] = useState(emptyRegisterForm)
  const [eventForm, setEventForm] = useState(emptyEventForm)
  const [token, setToken] = useState(() => localStorage.getItem('ticket_token') || '')
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState({
    events: false,
    seats: false,
    auth: false,
    booking: false,
    createEvent: false,
    bookings: false,
  })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const selectedEvent = useMemo(
    () => events.find((event) => event.id === selectedEventId) || null,
    [events, selectedEventId],
  )

  useEffect(() => {
    fetchEvents()
  }, [])

  useEffect(() => {
    if (!token) {
      setUser(null)
      setBookings([])
      return
    }

    localStorage.setItem('ticket_token', token)
    fetchMe()
  }, [token])

  useEffect(() => {
    if (!selectedEventId) {
      setSeats([])
      setSelectedSeats([])
      return
    }

    fetchSeats(selectedEventId)
  }, [selectedEventId])

  useEffect(() => {
    if (!user) {
      return
    }

    fetchBookings()
  }, [user])

  async function apiFetch(path, options = {}) {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
      ...options,
    })

    if (!response.ok) {
      let detail = 'Something went wrong'
      try {
        const data = await response.json()
        detail = data.detail || data.message || detail
      } catch {
        detail = response.statusText || detail
      }
      throw new Error(detail)
    }

    if (response.status === 204) {
      return null
    }

    return response.json()
  }

  function clearFeedback() {
    setError('')
    setMessage('')
  }

  async function fetchEvents() {
    clearFeedback()
    setLoading((current) => ({ ...current, events: true }))
    try {
      const data = await apiFetch('/events')
      setEvents(data)
      if (!selectedEventId && data.length > 0) {
        setSelectedEventId(data[0].id)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading((current) => ({ ...current, events: false }))
    }
  }

  async function fetchSeats(eventId) {
    setLoading((current) => ({ ...current, seats: true }))
    setSelectedSeats([])
    try {
      const data = await apiFetch(`/events/${eventId}/seats`)
      setSeats(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading((current) => ({ ...current, seats: false }))
    }
  }

  async function fetchMe() {
    try {
      const data = await apiFetch('/auth/me')
      setUser(data)
    } catch (err) {
      localStorage.removeItem('ticket_token')
      setToken('')
      setUser(null)
      setError(err.message)
    }
  }

  async function fetchBookings() {
    setLoading((current) => ({ ...current, bookings: true }))
    try {
      const data = await apiFetch('/bookings/my')
      setBookings(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading((current) => ({ ...current, bookings: false }))
    }
  }

  async function handleLogin(event) {
    event.preventDefault()
    clearFeedback()
    setLoading((current) => ({ ...current, auth: true }))
    try {
      const data = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify(loginForm),
      })
      setToken(data.access_token)
      setLoginForm(emptyLoginForm)
      setMessage('Signed in successfully.')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading((current) => ({ ...current, auth: false }))
    }
  }

  async function handleRegister(event) {
    event.preventDefault()
    clearFeedback()
    setLoading((current) => ({ ...current, auth: true }))
    try {
      await apiFetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify(registerForm),
      })
      setRegisterForm(emptyRegisterForm)
      setAuthMode('login')
      setMessage('Account created. You can sign in now.')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading((current) => ({ ...current, auth: false }))
    }
  }

  function handleLogout() {
    localStorage.removeItem('ticket_token')
    setToken('')
    setUser(null)
    setBookings([])
    setBookingId('')
    setSelectedSeats([])
    setMessage('Signed out.')
    setError('')
  }

  function toggleSeatSelection(seat) {
    if (seat.status === 'booked' || seat.status === 'locked') {
      return
    }

    setSelectedSeats((current) =>
      current.includes(seat.seat_number)
        ? current.filter((seatNumber) => seatNumber !== seat.seat_number)
        : [...current, seat.seat_number],
    )
  }

  async function handleLockSeats() {
    if (!selectedEventId || selectedSeats.length === 0) {
      setError('Select at least one available seat.')
      return
    }

    clearFeedback()
    setLoading((current) => ({ ...current, booking: true }))
    try {
      await apiFetch('/seats/lock', {
        method: 'POST',
        body: JSON.stringify({
          event_id: selectedEventId,
          seat_numbers: selectedSeats,
        }),
      })
      setMessage('Seats locked for 5 minutes.')
      await fetchSeats(selectedEventId)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading((current) => ({ ...current, booking: false }))
    }
  }

  async function handleReleaseSeats() {
    if (!selectedEventId || selectedSeats.length === 0) {
      setError('Select seats to release.')
      return
    }

    clearFeedback()
    setLoading((current) => ({ ...current, booking: true }))
    try {
      await apiFetch('/seats/release', {
        method: 'POST',
        body: JSON.stringify({
          event_id: selectedEventId,
          seat_numbers: selectedSeats,
        }),
      })
      setSelectedSeats([])
      setMessage('Seat locks released.')
      await fetchSeats(selectedEventId)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading((current) => ({ ...current, booking: false }))
    }
  }

  async function handleCreateBooking() {
    if (!selectedEventId || selectedSeats.length === 0) {
      setError('Select seats before creating a booking.')
      return
    }

    clearFeedback()
    setLoading((current) => ({ ...current, booking: true }))
    try {
      const data = await apiFetch('/bookings', {
        method: 'POST',
        body: JSON.stringify({
          event_id: selectedEventId,
          seat_numbers: selectedSeats,
        }),
      })
      setBookingId(data.booking_id)
      setSelectedSeats([])
      setMessage(`Booking created: ${data.booking_id}`)
      await Promise.all([fetchSeats(selectedEventId), fetchBookings()])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading((current) => ({ ...current, booking: false }))
    }
  }

  async function handleConfirmBooking(id) {
    clearFeedback()
    setLoading((current) => ({ ...current, booking: true }))
    try {
      await apiFetch(`/bookings/${id}/confirm`, { method: 'PUT' })
      setMessage('Booking confirmed.')
      setBookingId(id)
      await Promise.all([fetchSeats(selectedEventId), fetchBookings()])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading((current) => ({ ...current, booking: false }))
    }
  }

  async function handleCancelBooking(id) {
    clearFeedback()
    setLoading((current) => ({ ...current, booking: true }))
    try {
      await apiFetch(`/bookings/${id}`, { method: 'DELETE' })
      setMessage('Booking cancelled.')
      if (bookingId === id) {
        setBookingId('')
      }
      await Promise.all([fetchSeats(selectedEventId), fetchBookings()])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading((current) => ({ ...current, booking: false }))
    }
  }

  async function handleCreateEvent(event) {
    event.preventDefault()
    clearFeedback()
    setLoading((current) => ({ ...current, createEvent: true }))
    try {
      const payload = {
        ...eventForm,
        total_seats: Number(eventForm.total_seats),
        date: new Date(eventForm.date).toISOString(),
      }
      await apiFetch('/events', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
      setEventForm(emptyEventForm)
      setMessage('Event created.')
      await fetchEvents()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading((current) => ({ ...current, createEvent: false }))
    }
  }

  return (
    <div className="page-shell">
      <header className="hero">
        <div>
          <p className="eyebrow">Mini Project</p>
          <h1>Ticket Booking Dashboard</h1>
          <p className="hero-copy">
            Browse events, lock seats, create bookings, and confirm purchases from one simple interface.
          </p>
        </div>
        <div className="hero-status">
          <p>API: {API_BASE_URL}</p>
          {user ? (
            <>
              <p>
                Signed in as <strong>{user.email}</strong> ({user.role})
              </p>
              <button className="secondary-button" onClick={handleLogout}>
                Sign out
              </button>
            </>
          ) : (
            <p>Sign in to lock seats, book tickets, or create events.</p>
          )}
        </div>
      </header>

      {(message || error) && (
        <div className={`feedback ${error ? 'error' : 'success'}`}>{error || message}</div>
      )}

      <main className="grid-layout">
        <section className="panel">
          <div className="section-heading">
            <div>
              <h2>Events</h2>
              <p>Choose an event to view seats and bookings.</p>
            </div>
            <button className="secondary-button" onClick={fetchEvents} disabled={loading.events}>
              {loading.events ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>

          <div className="event-list">
            {events.length === 0 && !loading.events && <p className="muted">No events found.</p>}
            {events.map((event) => (
              <button
                key={event.id}
                className={`event-card ${selectedEventId === event.id ? 'active' : ''}`}
                onClick={() => setSelectedEventId(event.id)}
              >
                <strong>{event.title}</strong>
                <span>{event.venue}</span>
                <span>{new Date(event.date).toLocaleString()}</span>
                <span>{event.total_seats} seats</span>
              </button>
            ))}
          </div>
        </section>

        <section className="panel">
          <div className="section-heading">
            <div>
              <h2>Account</h2>
              <p>Customer accounts can book. Organizer accounts can create events.</p>
            </div>
          </div>

          {!user ? (
            <>
              <div className="tab-row">
                <button
                  className={authMode === 'login' ? 'tab active' : 'tab'}
                  onClick={() => setAuthMode('login')}
                >
                  Login
                </button>
                <button
                  className={authMode === 'register' ? 'tab active' : 'tab'}
                  onClick={() => setAuthMode('register')}
                >
                  Register
                </button>
              </div>

              {authMode === 'login' ? (
                <form className="stack" onSubmit={handleLogin}>
                  <label>
                    Email
                    <input
                      type="email"
                      value={loginForm.email}
                      onChange={(event) =>
                        setLoginForm((current) => ({ ...current, email: event.target.value }))
                      }
                      required
                    />
                  </label>
                  <label>
                    Password
                    <input
                      type="password"
                      value={loginForm.password}
                      onChange={(event) =>
                        setLoginForm((current) => ({ ...current, password: event.target.value }))
                      }
                      required
                    />
                  </label>
                  <button className="primary-button" type="submit" disabled={loading.auth}>
                    {loading.auth ? 'Signing in...' : 'Sign in'}
                  </button>
                </form>
              ) : (
                <form className="stack" onSubmit={handleRegister}>
                  <label>
                    Email
                    <input
                      type="email"
                      value={registerForm.email}
                      onChange={(event) =>
                        setRegisterForm((current) => ({ ...current, email: event.target.value }))
                      }
                      required
                    />
                  </label>
                  <label>
                    Password
                    <input
                      type="password"
                      value={registerForm.password}
                      onChange={(event) =>
                        setRegisterForm((current) => ({ ...current, password: event.target.value }))
                      }
                      required
                    />
                  </label>
                  <label>
                    Role
                    <select
                      value={registerForm.role}
                      onChange={(event) =>
                        setRegisterForm((current) => ({ ...current, role: event.target.value }))
                      }
                    >
                      <option value="customer">Customer</option>
                      <option value="organizer">Organizer</option>
                    </select>
                  </label>
                  <button className="primary-button" type="submit" disabled={loading.auth}>
                    {loading.auth ? 'Creating...' : 'Create account'}
                  </button>
                </form>
              )}
            </>
          ) : (
            <div className="account-summary">
              <p>
                <strong>Email:</strong> {user.email}
              </p>
              <p>
                <strong>Role:</strong> {user.role}
              </p>
              <p className="muted">
                Customers can create and confirm bookings. Organizers can add new events.
              </p>
            </div>
          )}

          {user?.role === 'organizer' && (
            <div className="subsection">
              <h3>Create Event</h3>
              <form className="stack" onSubmit={handleCreateEvent}>
                <label>
                  Title
                  <input
                    type="text"
                    value={eventForm.title}
                    onChange={(event) =>
                      setEventForm((current) => ({ ...current, title: event.target.value }))
                    }
                    required
                  />
                </label>
                <label>
                  Venue
                  <input
                    type="text"
                    value={eventForm.venue}
                    onChange={(event) =>
                      setEventForm((current) => ({ ...current, venue: event.target.value }))
                    }
                    required
                  />
                </label>
                <label>
                  Date & time
                  <input
                    type="datetime-local"
                    value={eventForm.date}
                    onChange={(event) =>
                      setEventForm((current) => ({ ...current, date: event.target.value }))
                    }
                    required
                  />
                </label>
                <label>
                  Total seats
                  <input
                    type="number"
                    min="1"
                    value={eventForm.total_seats}
                    onChange={(event) =>
                      setEventForm((current) => ({ ...current, total_seats: event.target.value }))
                    }
                    required
                  />
                </label>
                <button className="primary-button" type="submit" disabled={loading.createEvent}>
                  {loading.createEvent ? 'Creating event...' : 'Create event'}
                </button>
              </form>
            </div>
          )}
        </section>

        <section className="panel wide-panel">
          <div className="section-heading">
            <div>
              <h2>Seat Map</h2>
              <p>
                {selectedEvent
                  ? `Viewing seats for ${selectedEvent.title}`
                  : 'Select an event to load seats.'}
              </p>
            </div>
            <div className="legend">
              <span><i className="seat-dot available"></i>Available</span>
              <span><i className="seat-dot selected"></i>Selected</span>
              <span><i className="seat-dot locked"></i>Locked</span>
              <span><i className="seat-dot booked"></i>Booked</span>
            </div>
          </div>

          {selectedEventId ? (
            <>
              <div className="seat-grid">
                {loading.seats ? <p className="muted">Loading seats...</p> : null}
                {!loading.seats &&
                  seats.map((seat) => {
                    const isSelected = selectedSeats.includes(seat.seat_number)
                    return (
                      <button
                        key={seat.id}
                        className={`seat ${seat.status} ${isSelected ? 'selected' : ''}`}
                        onClick={() => toggleSeatSelection(seat)}
                        disabled={seat.status === 'booked' || seat.status === 'locked'}
                      >
                        {seat.seat_number}
                      </button>
                    )
                  })}
              </div>

              <div className="subsection">
                <h3>Selected seats</h3>
                <p>{selectedSeats.length > 0 ? selectedSeats.join(', ') : 'None selected yet.'}</p>
                <div className="action-row">
                  <button
                    className="secondary-button"
                    onClick={handleLockSeats}
                    disabled={!user || loading.booking}
                  >
                    Lock seats
                  </button>
                  <button
                    className="secondary-button"
                    onClick={handleReleaseSeats}
                    disabled={!user || loading.booking}
                  >
                    Release seats
                  </button>
                  <button
                    className="primary-button"
                    onClick={handleCreateBooking}
                    disabled={!user || user?.role !== 'customer' || loading.booking}
                  >
                    Create booking
                  </button>
                </div>
                {!user && <p className="muted">Sign in first to manage seat locks and bookings.</p>}
              </div>
            </>
          ) : (
            <p className="muted">No event selected.</p>
          )}
        </section>

        <section className="panel wide-panel">
          <div className="section-heading">
            <div>
              <h2>My Bookings</h2>
              <p>Pending bookings can be confirmed or cancelled.</p>
            </div>
          </div>

          {!user ? (
            <p className="muted">Sign in to view your bookings.</p>
          ) : bookings.length === 0 && !loading.bookings ? (
            <p className="muted">No bookings yet.</p>
          ) : (
            <div className="booking-list">
              {bookings.map((booking) => (
                <article className="booking-card" key={booking.id}>
                  <div>
                    <h3>{booking.id}</h3>
                    <p>Event: {booking.event_id}</p>
                    <p>Seats: {booking.seat_numbers.join(', ')}</p>
                    <p>Status: {booking.status}</p>
                    {bookingId === booking.id && <p className="muted">Most recent booking</p>}
                  </div>
                  <div className="action-row">
                    <button
                      className="primary-button"
                      onClick={() => handleConfirmBooking(booking.id)}
                      disabled={loading.booking || booking.status !== 'pending' || user.role !== 'customer'}
                    >
                      Confirm
                    </button>
                    <button
                      className="secondary-button"
                      onClick={() => handleCancelBooking(booking.id)}
                      disabled={loading.booking || booking.status === 'cancelled'}
                    >
                      Cancel
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default App
