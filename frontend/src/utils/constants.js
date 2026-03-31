export const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '')

export const EMPTY_EVENT_FORM = {
  title: '',
  venue: '',
  date: '',
  total_seats: 50,
}

export const ROLES = {
  ADMIN: 'admin',
  CUSTOMER: 'customer',
  ORGANIZER: 'organizer',
}

export const REGISTERABLE_ROLES = [ROLES.CUSTOMER, ROLES.ORGANIZER, ROLES.ADMIN]

export const SEAT_LEGEND = [
  { key: 'available', label: 'Available' },
  { key: 'selected', label: 'Selected' },
  { key: 'locked', label: 'Locked' },
  { key: 'booked', label: 'Booked' },
]
