import { request } from './axiosInstance'

export function createPayment(payload) {
  return request('/payments', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function getPayment(paymentId) {
  return request(`/payments/${paymentId}`)
}
