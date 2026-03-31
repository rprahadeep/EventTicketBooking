import { request } from './axiosInstance'

export function getUsers() {
  return request('/admin/users')
}

export function deleteUser(userId) {
  return request(`/admin/users/${userId}`, { method: 'DELETE' })
}

export function getRevenueReport() {
  return request('/admin/reports')
}
