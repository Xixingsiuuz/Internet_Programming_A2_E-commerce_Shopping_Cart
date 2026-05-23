import { getAuthToken } from './auth.js'

export async function apiRequest(path, options = {}) {
  const token = getAuthToken()
  const response = await fetch(path, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    ...options,
  })
  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.message ?? 'Request failed')
  }

  return data
}
