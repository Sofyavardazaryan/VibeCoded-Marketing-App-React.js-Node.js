import { useState } from 'react'
import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { Button } from '../ui/Button.jsx'
import { api } from '../../api/client.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useNavigate } from 'react-router-dom'

const plans = [
  {
    key: 'starter',
    name: 'Starter',
    price: 29,
    description: 'Perfect for small businesses and solo creators',
    features: ['Up to 2,500 subscribers', '25,000 emails/month', 'Basic analytics', 'Email templates', '24/7 support'],
  },
  {
    key: 'professional',
    name: 'Professional',
    price: 79,
    description: 'For growing businesses that need more power',
    featured: true,
    features: ['Up to 10,000 subscribers', '100,000 emails/month', 'Advanced analytics', 'A/B testing', 'Automation', 'Priority support'],
  },
  {
    key: 'enterprise',
    name: 'Enterprise',
    price: 199,
    description: 'For large teams with advanced requirements',
    features: ['Unlimited subscribers', 'Unlimited emails', 'Custom analytics', 'Dedicated manager', 'SLA guarantee', 'Custom integrations'],
  },
]

export function PricingSection() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(null)

  const handleSubscribe = async (plan) => {
    if (!user) { navigate('/auth'); return }
    setLoading(plan)
    try {
      const data = await api.post('/api/stripe/checkout', { plan })
      if (data?.url) window.location.href = data.url
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(null)
    }
  }

  return (
    <section className="pricing-section" id="pricing">
      <div className="section-inner">
        <div className="section-header">
          <span className="section-label">Pricing</span>
          <h2>Simple, Transparent<br />Pricing</h2>
          <p>Choose the plan that fits your needs. Upgrade or downgrade anytime.</p>
        </div>

        <div className="pricing-grid">
          {plans.map((plan, index) => (
            <motion.div
              key={plan.key}
              className={`pricing-card ${plan.featured ? 'featured' : ''}`}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
            >
              {plan.featured && <div className="pricing-badge">Most Popular</div>}

              <h3 className="pricing-name">{plan.name}</h3>
              <p className="pricing-description">{plan.description}</p>

              <div className="pricing-price">
                <span className="amount">${plan.price}</span>
                <span className="period">/month</span>
              </div>

              <ul className="pricing-features">
                {plan.features.map((feature) => (
                  <li key={feature}>
                    <Check size={16} />
                    {feature}
                  </li>
                ))}
              </ul>

              <Button
                variant={plan.featured ? 'default' : 'outline'}
                className={`pricing-btn${plan.featured ? ' pricing-btn-featured' : ''}`}
                onClick={() => handleSubscribe(plan.key)}
                disabled={loading === plan.key}
              >
                {loading === plan.key ? 'Loading...' : 'Get Started'}
              </Button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
