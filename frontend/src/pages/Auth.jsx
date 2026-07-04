import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { Logo } from '../components/ui/Logo.jsx'
import { z } from 'zod'
import { Button } from '../components/ui/Button.jsx'
import { Input } from '../components/ui/Input.jsx'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { api } from '../api/client.js'
import { useToast } from '../context/ToastContext.jsx'

const emailSchema = z.string().trim().email({ message: 'Invalid email address' })
const passwordSchema = z.string().min(6, { message: 'Password must be at least 6 characters' })

export default function Auth() {
  const navigate = useNavigate()
  const { user, loading: authLoading, signIn, signUp } = useAuth()
  const { toast } = useToast()
  const [tab, setTab] = useState('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!authLoading && user) {
      // Check for pending plan
      const selectedPlan = sessionStorage.getItem('selectedPlan')
      if (selectedPlan) {
        sessionStorage.removeItem('selectedPlan')
        setTimeout(async () => {
          try {
            const data = await api.post('/api/stripe/checkout', { plan: selectedPlan })
            if (data?.url) window.open(data.url, '_blank')
          } catch {
            // ignore checkout error, still navigate
          }
          navigate('/dashboard')
        }, 0)
      } else {
        navigate('/dashboard')
      }
    }
  }, [user, authLoading, navigate])

  if (authLoading) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--color-background)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Loader2 size={32} style={{ color: 'var(--color-primary)', animation: 'spin 1s linear infinite' }} />
      </div>
    )
  }

  const validate = () => {
    const emailResult = emailSchema.safeParse(email)
    if (!emailResult.success) {
      toast.error('Invalid email', emailResult.error.errors[0].message)
      return false
    }
    const pwResult = passwordSchema.safeParse(password)
    if (!pwResult.success) {
      toast.error('Invalid password', pwResult.error.errors[0].message)
      return false
    }
    return true
  }

  const handleSignIn = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      await signIn(email.trim(), password)
    } catch (err) {
      toast.error('Sign in failed', err.message)
    }
    setLoading(false)
  }

  const handleSignUp = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      await signUp(email.trim(), password)
      toast.success('Account created!', 'You are now signed in.')
    } catch (err) {
      const msg = (err.message?.includes('already registered') || err.message?.includes('already in use'))
        ? 'This email is already registered. Please sign in instead.'
        : err.message
      toast.error('Sign up failed', msg)
    }
    setLoading(false)
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-background)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', position: 'relative' }}>
      {/* Background decorations */}
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
        <div style={{ position: 'absolute', top: '25%', left: '25%', width: '37.5rem', height: '37.5rem', background: 'var(--gradient-primary)', opacity: 0.08, borderRadius: '50%', filter: 'blur(4rem)' }} />
        <div style={{ position: 'absolute', bottom: '25%', right: '25%', width: '25rem', height: '25rem', background: 'var(--gradient-accent)', opacity: 0.08, borderRadius: '50%', filter: 'blur(4rem)' }} />
      </div>

      <div style={{ width: '100%', maxWidth: '28rem', position: 'relative', zIndex: 1 }}>
        {/* Logo */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2rem' }}>
          <Logo />
        </div>

        <Card className="glass" style={{ border: '1px solid var(--color-border)' }}>
          <CardHeader style={{ textAlign: 'center' }}>
            <CardTitle style={{ fontSize: '1.5rem' }}>Welcome</CardTitle>
            <CardDescription>Sign in to your account or create a new one</CardDescription>
          </CardHeader>
          <CardContent>
            {/* Tab switcher */}
            <div className="tabs-list" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', marginBottom: '1.5rem' }}>
              <button className={`tabs-trigger ${tab === 'signin' ? 'active' : ''}`} onClick={() => setTab('signin')}>Sign In</button>
              <button className={`tabs-trigger ${tab === 'signup' ? 'active' : ''}`} onClick={() => setTab('signup')}>Sign Up</button>
            </div>

            {tab === 'signin' ? (
              <form onSubmit={handleSignIn} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="form-item">
                  <label className="label" htmlFor="signin-email">Email</label>
                  <Input id="signin-email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required disabled={loading} />
                </div>
                <div className="form-item">
                  <label className="label" htmlFor="signin-password">Password</label>
                  <Input id="signin-password" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required disabled={loading} />
                </div>
                <Button type="submit" style={{ width: '100%', background: 'var(--gradient-primary)', border: 'none', color: 'white', marginTop: '0.5rem' }} disabled={loading}>
                  {loading ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : 'Sign In'}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleSignUp} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="form-item">
                  <label className="label" htmlFor="signup-email">Email</label>
                  <Input id="signup-email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required disabled={loading} />
                </div>
                <div className="form-item">
                  <label className="label" htmlFor="signup-password">Password</label>
                  <Input id="signup-password" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required disabled={loading} />
                </div>
                <Button type="submit" style={{ width: '100%', background: 'var(--gradient-primary)', border: 'none', color: 'white', marginTop: '0.5rem' }} disabled={loading}>
                  {loading ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : 'Create Account'}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
