import { request } from './axiosInstance'

export function listEvents() {
  return request('/events')
}

export function createEvent(payload) {
  return request('/events', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function getEventSeats(eventId) {
  return request(`/events/${eventId}/seats`)
}

export function lockSeats(payload) {
  return request('/seats/lock', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function releaseSeats(payload) {
  return request('/seats/release', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}
