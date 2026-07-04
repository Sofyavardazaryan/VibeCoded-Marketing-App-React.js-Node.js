import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckCircle, ArrowRight } from 'lucide-react'
import { Button } from '../components/ui/Button.jsx'
import { motion } from 'framer-motion'

export default function SubscriptionSuccess() {
  const navigate = useNavigate()

  useEffect(() => {
    const timer = setTimeout(() => navigate('/dashboard'), 5000)
    return () => clearTimeout(timer)
  }, [navigate])

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-background)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', position: 'relative' }}>
      {/* Background decorations */}
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
        <div style={{ position: 'absolute', top: '25%', left: '25%', width: '37.5rem', height: '37.5rem', background: 'var(--gradient-primary)', opacity: 0.08, borderRadius: '50%', filter: 'blur(4rem)' }} />
        <div style={{ position: 'absolute', bottom: '25%', right: '25%', width: '25rem', height: '25rem', background: 'var(--gradient-accent)', opacity: 0.08, borderRadius: '50%', filter: 'blur(4rem)' }} />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        style={{ position: 'relative', zIndex: 1, textAlign: 'center', maxWidth: '28rem' }}
      >
        <div style={{ width: '5rem', height: '5rem', margin: '0 auto 1.5rem', borderRadius: '50%', background: 'rgba(34,197,94,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <CheckCircle size={40} style={{ color: 'var(--color-success, #22c55e)' }} />
        </div>

        <h1 style={{ fontSize: '1.875rem', fontWeight: '700', marginBottom: '1rem' }}>Welcome to MarketFlow!</h1>
        <p style={{ color: 'var(--color-muted-foreground)', marginBottom: '2rem' }}>
          Your subscription is now active. You have full access to all features in your plan.
        </p>

        <Button
          size="lg"
          onClick={() => navigate('/dashboard')}
          style={{ background: 'var(--gradient-primary)', border: 'none', color: 'white', gap: '0.5rem' }}
        >
          Go to Dashboard <ArrowRight size={18} />
        </Button>

        <p style={{ fontSize: '0.875rem', color: 'var(--color-muted-foreground)', marginTop: '1.5rem' }}>
          Redirecting to dashboard in 5 seconds...
        </p>
      </motion.div>
    </div>
  )
}
