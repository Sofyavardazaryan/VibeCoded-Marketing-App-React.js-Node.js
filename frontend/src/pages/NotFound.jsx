import { useEffect } from 'react'
import { useLocation, Link } from 'react-router-dom'

export default function NotFound() {
  const location = useLocation()

  useEffect(() => {
    console.error('404 Error: User attempted to access non-existent route:', location.pathname)
  }, [location.pathname])

  return (
    <div style={{ display: 'flex', minHeight: '100vh', alignItems: 'center', justifyContent: 'center', background: 'var(--color-muted)' }}>
      <div style={{ textAlign: 'center' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: '700', marginBottom: '1rem' }}>404</h1>
        <p style={{ fontSize: '1.25rem', color: 'var(--color-muted-foreground)', marginBottom: '1rem' }}>Oops! Page not found</p>
        <Link to="/" style={{ color: 'var(--color-primary)', textDecoration: 'underline' }}>Return to Home</Link>
      </div>
    </div>
  )
}
