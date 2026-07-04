import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Home, LayoutDashboard, ArrowLeft, Eye, MousePointer, Target, DollarSign, Users, Mail, Sun, Moon, Zap } from 'lucide-react'
import { Button } from '../components/ui/Button.jsx'
import { Skeleton } from '../components/ui/Skeleton.jsx'
import { Logo } from '../components/ui/Logo.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useTheme } from '../context/ThemeContext.jsx'
import { useCampaigns } from '../hooks/useCampaigns.js'
import { useSubscribers } from '../hooks/useSubscribers.js'
import { MetricCard } from '../components/analytics/MetricCard.jsx'
import { PerformanceChart } from '../components/analytics/PerformanceChart.jsx'
import { CampaignBreakdown } from '../components/analytics/CampaignBreakdown.jsx'
import { ChannelMetrics } from '../components/analytics/ChannelMetrics.jsx'
import { CampaignTable } from '../components/analytics/CampaignTable.jsx'

export default function Analytics() {
  const { user, loading: authLoading } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const { campaigns, isLoading: campaignsLoading } = useCampaigns()
  const { subscribers, isLoading: subscribersLoading } = useSubscribers()
  const [timeRange, setTimeRange] = useState('7d')

  const metrics = useMemo(() => {
    const totalSent = campaigns.reduce((acc, c) => acc + (c.sent_count || 0), 0)
    const totalOpened = campaigns.reduce((acc, c) => acc + (c.open_count || 0), 0)
    const totalClicked = campaigns.reduce((acc, c) => acc + (c.click_count || 0), 0)
    const totalSubscribers = subscribers.length
    const activeSubscribers = subscribers.filter((s) => s.status === 'active').length
    const ctr = totalOpened > 0 ? (totalClicked / totalOpened) * 100 : 0
    const openRate = totalSent > 0 ? (totalOpened / totalSent) * 100 : 0
    const conversions = Math.round(totalClicked * 0.15)
    const roi = totalSent > 0 ? ((totalClicked * 2.5) / (totalSent * 0.01) - 1) * 100 : 0
    return {
      impressions: { value: totalSent.toLocaleString(), change: 12.5 },
      clicks: { value: totalClicked.toLocaleString(), change: 8.2 },
      conversions: { value: conversions.toLocaleString(), change: 15.3 },
      ctr: { value: `${ctr.toFixed(1)}%`, change: 3.1 },
      roi: { value: roi > 0 ? `+${roi.toFixed(0)}%` : `${roi.toFixed(0)}%`, change: roi > 0 ? 5.4 : -2.1 },
      subscribers: { value: totalSubscribers.toLocaleString(), change: 18.7 },
      openRate: { value: `${openRate.toFixed(1)}%`, change: 4.2 },
      activeSubs: { value: activeSubscribers.toLocaleString(), change: 6.8 },
    }
  }, [campaigns, subscribers])

  if (authLoading) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--color-background)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <Zap size={32} style={{ color: 'var(--color-primary)', margin: '0 auto 1rem' }} />
          <p style={{ color: 'var(--color-muted-foreground)' }}>Loading...</p>
        </div>
      </div>
    )
  }

  const isLoading = campaignsLoading || subscribersLoading

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-background)' }}>
      {/* Header */}
      <header className="analytics-header">
        <div className="analytics-header-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <Logo />
            <Link to="/"><Button variant="ghost" size="sm" style={{ gap: '0.375rem' }}><Home size={16} /> Home</Button></Link>
            {user && (
              <Link to="/dashboard"><Button variant="ghost" size="sm" style={{ gap: '0.375rem' }}><LayoutDashboard size={16} /> Dashboard</Button></Link>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Button variant="ghost" size="icon" onClick={toggleTheme} title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </Button>
            <Link to="/dashboard">
              <Button variant="outline" size="sm" style={{ gap: '0.375rem' }}><ArrowLeft size={14} /> Back to Dashboard</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main */}
      <main style={{ maxWidth: '72rem', margin: '0 auto', padding: '2rem 1.5rem' }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '1.875rem', fontWeight: '700', marginBottom: '0.5rem' }}>Analytics Dashboard</h1>
          <p style={{ color: 'var(--color-muted-foreground)' }}>Track your campaign performance and subscriber engagement in real-time.</p>
        </motion.div>

        {isLoading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
              {[...Array(4)].map((_, i) => <Skeleton key={i} style={{ height: '8rem', borderRadius: 'var(--radius)' }} />)}
            </div>
            <Skeleton style={{ height: '20rem', borderRadius: 'var(--radius)' }} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <Skeleton style={{ height: '20rem', borderRadius: 'var(--radius)' }} />
              <Skeleton style={{ height: '20rem', borderRadius: 'var(--radius)' }} />
            </div>
            <Skeleton style={{ height: '24rem', borderRadius: 'var(--radius)' }} />
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div className="analytics-metrics-grid">
              <MetricCard title="Total Impressions" value={metrics.impressions.value} change={metrics.impressions.change} icon={Eye} variant="primary" delay={0} />
              <MetricCard title="Total Clicks" value={metrics.clicks.value} change={metrics.clicks.change} icon={MousePointer} variant="success" delay={0.05} />
              <MetricCard title="Conversions" value={metrics.conversions.value} change={metrics.conversions.change} icon={Target} variant="accent" delay={0.1} />
              <MetricCard title="CTR" value={metrics.ctr.value} change={metrics.ctr.change} icon={DollarSign} delay={0.15} />
            </div>
            <div className="analytics-metrics-grid">
              <MetricCard title="Total Subscribers" value={metrics.subscribers.value} change={metrics.subscribers.change} icon={Users} delay={0.2} />
              <MetricCard title="Active Subscribers" value={metrics.activeSubs.value} change={metrics.activeSubs.change} icon={Users} delay={0.25} />
              <MetricCard title="Open Rate" value={metrics.openRate.value} change={metrics.openRate.change} icon={Mail} delay={0.3} />
              <MetricCard title="Campaign ROI" value={metrics.roi.value} change={metrics.roi.change} icon={DollarSign} variant={metrics.roi.change > 0 ? 'success' : 'default'} delay={0.35} />
            </div>
            <PerformanceChart campaigns={campaigns} timeRange={timeRange} onTimeRangeChange={setTimeRange} />
            <div className="analytics-charts-grid">
              <CampaignBreakdown campaigns={campaigns} />
              <ChannelMetrics campaigns={campaigns} />
            </div>
            <CampaignTable campaigns={campaigns} />
          </div>
        )}
      </main>
    </div>
  )
}
