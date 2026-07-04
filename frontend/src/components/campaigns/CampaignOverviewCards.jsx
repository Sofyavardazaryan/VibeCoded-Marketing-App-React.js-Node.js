import { motion } from 'framer-motion'
import { Mail, Users, MousePointer, Eye, TrendingUp, TrendingDown, Send, AlertCircle } from 'lucide-react'
import { Card, CardContent } from '../ui/Card.jsx'

export function CampaignOverviewCards({ campaigns, subscribers }) {
  const totalSent = campaigns.reduce((acc, c) => acc + (c.sent_count || 0), 0)
  const totalOpens = campaigns.reduce((acc, c) => acc + (c.open_count || 0), 0)
  const totalClicks = campaigns.reduce((acc, c) => acc + (c.click_count || 0), 0)
  const activeSubscribers = subscribers.filter((s) => s.status === 'active').length
  const bouncedSubscribers = subscribers.filter((s) => s.status === 'bounced').length

  const openRate = totalSent > 0 ? ((totalOpens / totalSent) * 100).toFixed(1) : '0.0'
  const clickRate = totalSent > 0 ? ((totalClicks / totalSent) * 100).toFixed(1) : '0.0'
  const bounceRate = subscribers.length > 0 ? ((bouncedSubscribers / subscribers.length) * 100).toFixed(1) : '0.0'

  const metrics = [
    { label: 'Total Sent', value: totalSent.toLocaleString(), change: 12.5, icon: Send, color: 'primary' },
    { label: 'Open Rate', value: `${openRate}%`, change: 3.2, icon: Eye, color: 'success' },
    { label: 'Click Rate', value: `${clickRate}%`, change: 1.8, icon: MousePointer, color: 'accent' },
    { label: 'Bounce Rate', value: `${bounceRate}%`, change: -0.5, icon: AlertCircle, color: 'destructive', invertTrend: true },
    { label: 'Active Subscribers', value: activeSubscribers.toLocaleString(), change: 8.7, icon: Users, color: 'primary' },
    { label: 'Total Campaigns', value: campaigns.length.toString(), change: 5.0, icon: Mail, color: 'primary' },
  ]

  const colorMap = {
    primary: { bg: 'rgba(59,79,248,0.05)', text: 'var(--color-primary)', iconBg: 'rgba(59,79,248,0.1)' },
    success: { bg: 'rgba(22,163,74,0.05)', text: 'var(--color-success)', iconBg: 'rgba(22,163,74,0.1)' },
    accent: { bg: 'rgba(249,115,22,0.05)', text: 'var(--color-accent)', iconBg: 'rgba(249,115,22,0.1)' },
    destructive: { bg: 'rgba(239,68,68,0.05)', text: 'var(--color-destructive)', iconBg: 'rgba(239,68,68,0.1)' },
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(11rem, 1fr))', gap: '1rem' }}>
      {metrics.map((metric, index) => {
        const style = colorMap[metric.color]
        const isPositive = metric.invertTrend ? metric.change < 0 : metric.change > 0

        return (
          <motion.div key={metric.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}>
            <Card style={{ background: style.bg, border: '1px solid var(--color-border)', transition: 'box-shadow 0.2s' }}>
              <CardContent style={{ padding: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <div style={{ background: style.iconBg, borderRadius: 'var(--radius)', padding: '0.5rem' }}>
                    <metric.icon size={16} style={{ color: style.text }} />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', fontWeight: '500', color: isPositive ? 'var(--color-success)' : 'var(--color-destructive)' }}>
                    {isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                    {Math.abs(metric.change)}%
                  </div>
                </div>
                <p style={{ fontSize: '1.5rem', fontWeight: '700' }}>{metric.value}</p>
                <p style={{ fontSize: '0.75rem', color: 'var(--color-muted-foreground)', marginTop: '0.25rem' }}>{metric.label}</p>
              </CardContent>
            </Card>
          </motion.div>
        )
      })}
    </div>
  )
}
