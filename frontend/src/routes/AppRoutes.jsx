import { useEffect, useMemo, useState } from 'react'
import { Navbar } from '../components/Navbar'
import { ProtectedRoute } from '../components/ProtectedRoute'
import { Sidebar } from '../components/Sidebar'
import { useAuth } from '../hooks/useAuth'
import { useBooking } from '../hooks/useBooking'
import { AdminDashboard } from '../pages/AdminDashboard'
import { EventDetails } from '../pages/EventDetails'
import { Events } from '../pages/Events'
import { Login } from '../pages/Login'
import { MyBookings } from '../pages/MyBookings'
import { OrganizerDashboard } from '../pages/OrganizerDashboard'
import { Payment } from '../pages/Payment'
import { Register } from '../pages/Register'
import { SeatSelection } from '../pages/SeatSelection'
import { ROLES } from '../utils/constants'

function updateField(setter, field, value) {
  setter((current) => ({ ...current, [field]: value }))
}

function Notice({ type, children }) {
  if (!children) {
    return null
  }

  return <div className={`notice ${type}`}>{children}</div>
}

export function AppRoutes() {
  const [page, setPage] = useState('events')
  const [authScreen, setAuthScreen] = useState('login')
  const [loginForm, setLoginForm] = useState({ email: '', password: '' })
  const [registerForm, setRegisterForm] = useState({ email: '', password: '', role: 'customer' })

  const { user, authLoading, authError, authMessage, handleLogin, handleRegister, logout } = useAuth()
  const booking = useBooking()

  useEffect(() => {
    if (!user) {
      return
    }

    if (user.role === ROLES.ADMIN) {
      setPage('admin')
      return
    }

    if (user.role === ROLES.ORGANIZER && page === 'bookings') {
      setPage('organizer')
      return
    }

    if (user.role === ROLES.ORGANIZER && page === 'admin') {
      setPage('organizer')
      return
    }

    if (user.role === ROLES.CUSTOMER && (page === 'admin' || page === 'organizer')) {
      setPage('events')
    }
  }, [user, page])

  const navItems = useMemo(() => {
    if (!user) {
      return []
    }

    if (user.role === ROLES.ADMIN) {
      return [{ key: 'admin', label: 'Admin Dashboard' }]
    }

    if (user.role === ROLES.ORGANIZER) {
      return [
        { key: 'events', label: 'Events' },
        { key: 'details', label: 'Event Details' },
        { key: 'seats', label: 'Seat Selection' },
        { key: 'organizer', label: 'Organizer' },
      ]
    }

    return [
      { key: 'events', label: 'Events' },
      { key: 'details', label: 'Event Details' },
      { key: 'seats', label: 'Seat Selection' },
      { key: 'bookings', label: 'My Bookings' },
    ]
  }, [user])

  async function onLoginSubmit(event) {
    event.preventDefault()
    const ok = await handleLogin(loginForm)
    if (ok) {
      setLoginForm({ email: '', password: '' })
      setPage('events')
    }
  }

  async function onRegisterSubmit(event) {
    event.preventDefault()
    const ok = await handleRegister(registerForm)
    if (ok) {
      setRegisterForm({ email: '', password: '', role: 'customer' })
      setAuthScreen('login')
    }
  }

  function renderAuthenticatedPage() {
    switch (page) {
      case 'admin':
        return (
          <ProtectedRoute
            allow={user?.role === ROLES.ADMIN}
            fallback={<p className="muted">You do not have access to the admin dashboard.</p>}
          >
            <AdminDashboard />
          </ProtectedRoute>
        )
      case 'details':
        return <EventDetails event={booking.selectedEvent} onOpenSeats={() => setPage('seats')} />
      case 'seats':
        return (
          <SeatSelection
            event={booking.selectedEvent}
            seats={booking.seats}
            selectedSeats={booking.selectedSeats}
            loading={booking.loading}
            user={user}
            onToggleSeat={booking.toggleSeatSelection}
            onLockSeats={booking.handleLockSeats}
            onReleaseSeats={booking.handleReleaseSeats}
            onCreateBooking={booking.handleCreateBooking}
          />
        )
      case 'bookings':
        return (
          <MyBookings
            user={user}
            bookings={booking.bookings}
            bookingId={booking.bookingId}
            loading={booking.loading}
            onConfirm={booking.handleConfirmBooking}
            onCancel={booking.handleCancelBooking}
          />
        )
      case 'organizer':
        return (
          <ProtectedRoute
            allow={user?.role === ROLES.ORGANIZER}
            fallback={<p className="muted">You do not have access to organizer tools.</p>}
          >
            <OrganizerDashboard
              eventForm={booking.eventForm}
              loading={booking.loading.createEvent}
              events={booking.events}
              onChange={(field, value) => updateField(booking.setEventForm, field, value)}
              onSubmit={(event) => {
                event.preventDefault()
                booking.handleCreateEvent()
              }}
            />
          </ProtectedRoute>
        )
      case 'payment':
        return <Payment bookingId={booking.bookingId} />
      case 'events':
      default:
        return (
          <Events
            events={booking.events}
            selectedEventId={booking.selectedEventId}
            loading={booking.loading.events}
            onRefresh={booking.fetchEvents}
            onSelectEvent={booking.selectEvent}
            onOpenDetails={() => setPage('details')}
          />
        )
    }
  }

  return (
    <div className="app-shell">
      <Navbar user={user} onLogout={logout} />

      <Notice type="success">{authMessage || booking.message}</Notice>
      <Notice type="error">{authError || booking.error}</Notice>

      {!user ? (
        <main className="auth-layout auth-only">
          {authScreen === 'login' ? (
            <Login
              form={loginForm}
              loading={authLoading}
              onChange={(field, value) => updateField(setLoginForm, field, value)}
              onSubmit={onLoginSubmit}
              onSwitch={() => setAuthScreen('register')}
            />
          ) : (
            <Register
              form={registerForm}
              loading={authLoading}
              onChange={(field, value) => updateField(setRegisterForm, field, value)}
              onSubmit={onRegisterSubmit}
              onSwitch={() => setAuthScreen('login')}
            />
          )}
        </main>
      ) : (
        <main className="dashboard">
          <Sidebar items={navItems} currentPage={page} onNavigate={setPage} />
          <div className="content">{renderAuthenticatedPage()}</div>
        </main>
      )}
    </div>
  )
}
