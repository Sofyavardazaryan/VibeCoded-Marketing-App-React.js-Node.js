const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001'

// The backend serializes Mongoose documents with `_id`, but the app addresses
// entities by `id` everywhere (keys, edit, delete). Mirror `_id` -> `id` on
// every response so those references resolve instead of sending `undefined`.
function normalizeIds(value) {
  if (Array.isArray(value)) return value.map(normalizeIds)
  if (value && typeof value === 'object') {
    for (const key of Object.keys(value)) value[key] = normalizeIds(value[key])
    if (value._id !== undefined && value.id === undefined) value.id = value._id
  }
  return value
}

async function apiRequest(path, options = {}) {
  const token = localStorage.getItem('auth_token')
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  }
  let res
  try {
    res = await fetch(`${API_BASE}${path}`, { ...options, headers })
  } catch {
    throw new Error('Unable to reach the server. Please check your connection.')
  }
  if (res.status === 401) {
    const err = await res.json().catch(() => ({}))
    if (token && window.location.pathname !== '/auth') {
      // Session expired mid-session — clear token and redirect to auth
      localStorage.removeItem('auth_token')
      window.location.href = '/auth'
    }
    throw new Error(err.error || 'Unauthorized')
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.error || `HTTP ${res.status}`)
  }
  return normalizeIds(await res.json())
}

export const api = {
  get:    (path) => apiRequest(path),
  post:   (path, body) => apiRequest(path, { method: 'POST', body: JSON.stringify(body) }),
  patch:  (path, body) => apiRequest(path, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: (path) => apiRequest(path, { method: 'DELETE' }),
}
