import { API_BASE_URL } from '../utils/constants'
import { getToken } from '../utils/token'

export async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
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
