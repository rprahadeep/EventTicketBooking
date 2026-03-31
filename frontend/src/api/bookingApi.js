import { request } from './axiosInstance'

export function createBooking(payload) {
  return request('/bookings', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function confirmBooking(bookingId) {
  return request(`/bookings/${bookingId}/confirm`, { method: 'PUT' })
}

export function cancelBooking(bookingId) {
  return request(`/bookings/${bookingId}`, { method: 'DELETE' })
}

export function getMyBookings() {
  return request('/bookings/my')
}
