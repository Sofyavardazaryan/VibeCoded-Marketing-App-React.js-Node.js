import { createContext, useState, useEffect } from 'react'
import { api } from '../api/client.js'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('auth_token')
    if (!token) {
      setLoading(false)
      return
    }
    api.get('/api/auth/me')
      .then((data) => {
        if (data?.user) setUser(data.user)
      })
      .catch((err) => {
        // Only clear token on auth failures, not network errors
        if (err.message !== 'Unable to reach the server. Please check your connection.') {
          localStorage.removeItem('auth_token')
        }
      })
      .finally(() => setLoading(false))
  }, [])

  async function signIn(email, password) {
    const data = await api.post('/api/auth/login', { email, password })
    localStorage.setItem('auth_token', data.token)
    setUser(data.user)
    return data
  }

  async function signUp(email, password) {
    const data = await api.post('/api/auth/register', { email, password })
    localStorage.setItem('auth_token', data.token)
    setUser(data.user)
    return data
  }

  function signOut() {
    localStorage.removeItem('auth_token')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}
