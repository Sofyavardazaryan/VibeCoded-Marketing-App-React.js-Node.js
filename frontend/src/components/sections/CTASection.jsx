import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Button } from '../ui/Button.jsx'

export function CTASection() {
  return (
    <section className="cta-section">
      <motion.div
        className="cta-inner"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
      >
        <div className="cta-left">
          <h2>Ready to Grow<br />Your Business?</h2>
          <p>Join thousands of marketers who use MarketFlow to drive results. Start your free trial today — no credit card required.</p>
          <Link to="/auth">
            <Button size="lg" style={{ background: 'white', color: 'var(--color-primary)', border: 'none', fontWeight: 700 }}>
              Start Free Trial <ArrowRight size={17} />
            </Button>
          </Link>
        </div>

        <div className="cta-big-stat">
          <div className="cta-big-number">10K+</div>
          <div className="cta-big-label">Happy Users</div>
        </div>
      </motion.div>
    </section>
  )
}
