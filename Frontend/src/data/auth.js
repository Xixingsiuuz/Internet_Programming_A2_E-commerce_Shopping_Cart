const USER_STORAGE_KEY = 'a2-current-user'
const TOKEN_STORAGE_KEY = 'a2-auth-token'

async function requestJson(path, options = {}) {
  const response = await fetch(path, {
    headers: {
      'Content-Type': 'application/json',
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

function saveSession({ user, token }) {
  window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user))
  window.localStorage.setItem(TOKEN_STORAGE_KEY, token)
  return user
}

export function getCurrentUser() {
  const storedUser = window.localStorage.getItem(USER_STORAGE_KEY)
  return storedUser ? JSON.parse(storedUser) : null
}

export function getAuthToken() {
  return window.localStorage.getItem(TOKEN_STORAGE_KEY)
}

export async function login({ email, password }) {
  const data = await requestJson('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })

  return saveSession(data)
}

export async function register({ name, email, password }) {
  const data = await requestJson('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  })

  return saveSession(data)
}

export function logout() {
  window.localStorage.removeItem(USER_STORAGE_KEY)
  window.localStorage.removeItem(TOKEN_STORAGE_KEY)
}
