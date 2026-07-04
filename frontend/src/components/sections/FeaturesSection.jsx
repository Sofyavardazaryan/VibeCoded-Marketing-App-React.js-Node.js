import { motion } from 'framer-motion'
import { Mail, BarChart3, Users, Zap, Target, Shield } from 'lucide-react'

const features = [
  { icon: Mail,     title: 'Smart Campaigns',   description: 'Create beautiful email campaigns with our intuitive editor. Personalize content with dynamic tokens for every subscriber.' },
  { icon: BarChart3,title: 'Deep Analytics',    description: 'Track opens, clicks, conversions and ROI in real-time. Make data-driven decisions that grow revenue.' },
  { icon: Users,    title: 'Audience Segments', description: 'Build targeted segments based on behavior, demographics, and engagement. Reach the right people every time.' },
  { icon: Zap,      title: 'Automation',        description: 'Set up automated drip campaigns, welcome sequences, and behavioral triggers. Work smarter, not harder.' },
  { icon: Target,   title: 'A/B Testing',       description: 'Test subject lines, content, and send times. Optimize campaigns based on real performance data.' },
  { icon: Shield,   title: 'Deliverability',    description: 'Industry-leading deliverability rates ensure your emails land in inboxes, not spam folders.' },
]

export function FeaturesSection() {
  return (
    <section className="features-section" id="features">
      <div className="section-inner">
        <div className="section-header">
          <span className="section-label">Features</span>
          <h2>Everything You Need<br />to Succeed</h2>
          <p>Powerful tools designed to help you create, send, and optimize email campaigns at scale.</p>
        </div>

        <div className="features-bento">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              className="feature-card"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.07 }}
            >
              <div className="feature-icon">
                <feature.icon size={20} />
              </div>
              <div className="feature-body">
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
