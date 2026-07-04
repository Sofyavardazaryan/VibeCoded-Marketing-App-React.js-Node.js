import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight, Zap } from 'lucide-react'
import { Button } from '../ui/Button.jsx'

const stats = [
  { value: '10M+', label: 'Emails Sent' },
  { value: '45%',  label: 'Avg Open Rate' },
  { value: '10K+', label: 'Happy Users' },
]

export function HeroSection() {
  return (
    <section className="hero-section">
      <div className="hero-inner">

        {/* Left: main content */}
        <div className="hero-left">
          <motion.div
            className="hero-badge"
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45 }}
          >
            <Zap size={13} />
            <span>Trusted by 10,000+ marketers worldwide</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08, duration: 0.5 }}
          >
            Email Marketing That{' '}
            <span className="text-gradient">Actually Converts</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18, duration: 0.5 }}
          >
            Create stunning email campaigns, automate your outreach, and grow your revenue with MarketFlow's powerful platform.
          </motion.p>

          <motion.div
            className="hero-actions"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.28, duration: 0.5 }}
          >
            <Link to="/auth">
              <Button size="lg" style={{ background: 'var(--gradient-primary)', color: 'white', border: 'none' }}>
                Start for Free <ArrowRight size={17} />
              </Button>
            </Link>
            <Link to="/auth">
              <Button variant="outline" size="lg">View Demo</Button>
            </Link>
          </motion.div>
        </div>

        {/* Right: stat cards */}
        <div className="hero-right">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              className="hero-stat-card"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + i * 0.1, duration: 0.45 }}
            >
              <div className="value">{stat.value}</div>
              <div className="label">{stat.label}</div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  )
}
