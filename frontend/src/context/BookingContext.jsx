import { createContext, useEffect, useMemo, useState } from 'react'
import {
  cancelBooking,
  confirmBooking,
  createBooking,
  getMyBookings,
} from '../api/bookingApi'
import {
  createEvent,
  getEventSeats,
  listEvents,
  lockSeats,
  releaseSeats,
} from '../api/eventApi'
import { useAuth } from '../hooks/useAuth'
import { EMPTY_EVENT_FORM, ROLES } from '../utils/constants'

export const BookingContext = createContext(null)

export function BookingProvider({ children }) {
  const { user } = useAuth()
  const [events, setEvents] = useState([])
  const [selectedEventId, setSelectedEventId] = useState('')
  const [seats, setSeats] = useState([])
  const [selectedSeats, setSelectedSeats] = useState([])
  const [bookings, setBookings] = useState([])
  const [bookingId, setBookingId] = useState('')
  const [eventForm, setEventForm] = useState(EMPTY_EVENT_FORM)
  const [loading, setLoading] = useState({
    events: false,
    seats: false,
    bookings: false,
    booking: false,
    createEvent: false,
  })
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const selectedEvent = useMemo(
    () => events.find((event) => event.id === selectedEventId) || null,
    [events, selectedEventId],
  )

  useEffect(() => {
    fetchEvents()
  }, [])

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
      setBookings([])
      return
    }

    fetchBookings()
  }, [user])

  function clearBookingFeedback() {
    setError('')
    setMessage('')
  }

  async function fetchEvents() {
    clearBookingFeedback()
    setLoading((current) => ({ ...current, events: true }))

    try {
      const data = await listEvents()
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
      const data = await getEventSeats(eventId)
      setSeats(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading((current) => ({ ...current, seats: false }))
    }
  }

  async function fetchBookings() {
    setLoading((current) => ({ ...current, bookings: true }))

    try {
      const data = await getMyBookings()
      setBookings(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading((current) => ({ ...current, bookings: false }))
    }
  }

  function selectEvent(eventId) {
    setSelectedEventId(eventId)
  }

  function toggleSeatSelection(seat) {
    if (!user || user.role !== ROLES.CUSTOMER) {
      setError('Only customers can select seats for booking.')
      return
    }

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
    if (!user || user.role !== ROLES.CUSTOMER) {
      setError('Only customers can lock seats.')
      return
    }

    if (!selectedEventId || selectedSeats.length === 0) {
      setError('Select at least one available seat.')
      return
    }

    clearBookingFeedback()
    setLoading((current) => ({ ...current, booking: true }))

    try {
      await lockSeats({
        event_id: selectedEventId,
        seat_numbers: selectedSeats,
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
    if (!user || user.role !== ROLES.CUSTOMER) {
      setError('Only customers can release seats.')
      return
    }

    if (!selectedEventId || selectedSeats.length === 0) {
      setError('Select seats to release.')
      return
    }

    clearBookingFeedback()
    setLoading((current) => ({ ...current, booking: true }))

    try {
      await releaseSeats({
        event_id: selectedEventId,
        seat_numbers: selectedSeats,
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
    if (!user || user.role !== ROLES.CUSTOMER) {
      setError('Only customers can create bookings.')
      return
    }

    if (!selectedEventId || selectedSeats.length === 0) {
      setError('Select seats before creating a booking.')
      return
    }

    clearBookingFeedback()
    setLoading((current) => ({ ...current, booking: true }))

    try {
      const data = await createBooking({
        event_id: selectedEventId,
        seat_numbers: selectedSeats,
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

  async function handleConfirmBooking(bookingIdToConfirm) {
    if (!user || user.role !== ROLES.CUSTOMER) {
      setError('Only customers can confirm bookings.')
      return
    }

    clearBookingFeedback()
    setLoading((current) => ({ ...current, booking: true }))

    try {
      await confirmBooking(bookingIdToConfirm)
      setBookingId(bookingIdToConfirm)
      setMessage('Booking confirmed.')
      await Promise.all([fetchSeats(selectedEventId), fetchBookings()])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading((current) => ({ ...current, booking: false }))
    }
  }

  async function handleCancelBooking(bookingIdToCancel) {
    if (!user || user.role !== ROLES.CUSTOMER) {
      setError('Only customers can cancel bookings from this frontend.')
      return
    }

    clearBookingFeedback()
    setLoading((current) => ({ ...current, booking: true }))

    try {
      await cancelBooking(bookingIdToCancel)
      if (bookingIdToCancel === bookingId) {
        setBookingId('')
      }
      setMessage('Booking cancelled.')
      await Promise.all([fetchSeats(selectedEventId), fetchBookings()])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading((current) => ({ ...current, booking: false }))
    }
  }

  async function handleCreateEvent() {
    if (!user || user.role !== ROLES.ORGANIZER) {
      setError('Only organizers can create events.')
      return
    }

    clearBookingFeedback()
    setLoading((current) => ({ ...current, createEvent: true }))

    try {
      await createEvent({
        ...eventForm,
        total_seats: Number(eventForm.total_seats),
        date: new Date(eventForm.date).toISOString(),
      })
      setEventForm(EMPTY_EVENT_FORM)
      setMessage('Event created.')
      await fetchEvents()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading((current) => ({ ...current, createEvent: false }))
    }
  }

  const value = useMemo(
    () => ({
      bookingId,
      bookings,
      error,
      eventForm,
      events,
      loading,
      message,
      seats,
      selectedEvent,
      selectedEventId,
      selectedSeats,
      clearBookingFeedback,
      fetchEvents,
      handleCancelBooking,
      handleConfirmBooking,
      handleCreateBooking,
      handleCreateEvent,
      handleLockSeats,
      handleReleaseSeats,
      selectEvent,
      setEventForm,
      toggleSeatSelection,
    }),
    [
      bookingId,
      bookings,
      error,
      eventForm,
      events,
      loading,
      message,
      seats,
      selectedEvent,
      selectedEventId,
      selectedSeats,
    ],
  )

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>
}
