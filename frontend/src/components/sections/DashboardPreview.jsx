import { motion } from 'framer-motion'
import { BarChart3, Mail, Users, TrendingUp } from 'lucide-react'

export function DashboardPreview() {
  return (
    <section className="dashboard-preview-section">
      <div style={{ maxWidth: '72rem', margin: '0 auto' }}>
        <div className="section-header">
          <h2>See MarketFlow in Action</h2>
          <p>A powerful dashboard that gives you complete visibility into your email marketing performance.</p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          style={{
            background: 'var(--color-card)',
            border: '1px solid var(--color-border)',
            borderRadius: 'calc(var(--radius) + 0.5rem)',
            boxShadow: 'var(--shadow-xl)',
            overflow: 'hidden',
          }}
        >
          {/* Mock browser chrome */}
          <div style={{ background: 'var(--color-muted)', padding: '0.75rem 1rem', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ width: '0.75rem', height: '0.75rem', borderRadius: '50%', background: 'var(--color-destructive)' }} />
            <div style={{ width: '0.75rem', height: '0.75rem', borderRadius: '50%', background: 'var(--color-accent)' }} />
            <div style={{ width: '0.75rem', height: '0.75rem', borderRadius: '50%', background: 'var(--color-success)' }} />
          </div>

          {/* Mock dashboard content */}
          <div style={{ padding: '2rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            {[
              { icon: Mail, label: 'Emails Sent', value: '24,521', color: 'var(--color-primary)' },
              { icon: TrendingUp, label: 'Open Rate', value: '42.3%', color: 'var(--color-success)' },
              { icon: Users, label: 'Subscribers', value: '8,940', color: 'var(--color-accent)' },
              { icon: BarChart3, label: 'Campaigns', value: '18', color: 'var(--color-primary)' },
            ].map((stat) => (
              <div
                key={stat.label}
                style={{
                  flex: '1',
                  minWidth: '10rem',
                  background: 'var(--color-background)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius)',
                  padding: '1.25rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <stat.icon size={16} style={{ color: stat.color }} />
                  <span style={{ fontSize: '0.8125rem', color: 'var(--color-muted-foreground)' }}>{stat.label}</span>
                </div>
                <div style={{ fontSize: '1.75rem', fontWeight: '700' }}>{stat.value}</div>
              </div>
            ))}
          </div>

          {/* Mock chart area */}
          <div style={{ padding: '0 2rem 2rem' }}>
            <div style={{ background: 'var(--color-background)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius)', padding: '1.5rem', height: '12rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.5rem', height: '8rem', width: '100%' }}>
                {[65, 80, 55, 90, 72, 88, 60, 95, 78, 85, 70, 92].map((h, i) => (
                  <div
                    key={i}
                    style={{
                      flex: 1,
                      background: i % 2 === 0 ? 'var(--color-primary)' : 'rgba(59,79,248,0.3)',
                      height: `${h}%`,
                      borderRadius: '0.25rem 0.25rem 0 0',
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
