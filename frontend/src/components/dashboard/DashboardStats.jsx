import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Mail, Users, MousePointer, Eye, TrendingUp, TrendingDown, Zap } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth.js'

function useCountUp(target, duration = 1300, delay = 0) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (target === 0) return
    const timer = setTimeout(() => {
      const start = Date.now()
      const tick = () => {
        const progress = Math.min((Date.now() - start) / duration, 1)
        const eased = 1 - Math.pow(1 - progress, 3)
        setCount(Math.floor(eased * target))
        if (progress < 1) requestAnimationFrame(tick)
        else setCount(target)
      }
      requestAnimationFrame(tick)
    }, delay)
    return () => clearTimeout(timer)
  }, [target, duration, delay])
  return count
}

function GoalRing({ percent }) {
  const size = 108
  const sw = 9
  const r = (size - sw) / 2
  const circ = 2 * Math.PI * r
  const offset = circ - (percent / 100) * circ
  return (
    <div className="bento-ring-wrapper">
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke="rgba(255,255,255,0.08)" strokeWidth={sw} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke="white" strokeWidth={sw} strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.34,1.56,0.64,1)' }} />
      </svg>
      <div className="bento-ring-pct">{percent}<span>%</span></div>
    </div>
  )
}

export function DashboardStats({ campaigns, subscribers }) {
  const { user } = useAuth()
  const username = user?.email?.split('@')[0] || 'User'

  const totalSent      = campaigns.reduce((a, c) => a + (c.sent_count  || 0), 0)
  const totalOpens     = campaigns.reduce((a, c) => a + (c.open_count  || 0), 0)
  const totalClicks    = campaigns.reduce((a, c) => a + (c.click_count || 0), 0)
  const activeSubscribers = subscribers.filter(s => s.status === 'active').length
  const openRate  = totalSent > 0 ? +((totalOpens  / totalSent) * 100).toFixed(1) : 0
  const clickRate = totalSent > 0 ? +((totalClicks / totalSent) * 100).toFixed(1) : 0
  const completed = campaigns.filter(c => c.status === 'completed').length
  const goalPct   = campaigns.length > 0
    ? Math.min(Math.round((completed / campaigns.length) * 100), 100)
    : 0

  const activePct = subscribers.length > 0
    ? Math.round((activeSubscribers / subscribers.length) * 100)
    : 0

  const animSubs      = useCountUp(subscribers.length, 1400, 80)
  const animSent      = useCountUp(totalSent, 1200, 160)
  const animActive    = useCountUp(activeSubscribers, 1300, 320)
  const animCampaigns = useCountUp(campaigns.length, 1000, 240)

  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

  const statusCounts = {
    draft:     campaigns.filter(c => c.status === 'draft').length,
    active:    campaigns.filter(c => c.status === 'active').length,
    completed: completed,
  }

  const card = (delay) => ({
    initial:    { opacity: 0, y: 14 },
    animate:    { opacity: 1, y: 0 },
    transition: { delay, duration: 0.38, ease: [0.22, 1, 0.36, 1] },
  })

  return (
    <div className="bento-grid">

      {/* Greeting */}
      <motion.div className="bento-card bento-greeting" {...card(0)}>
        <div className="bento-live-dot">
          <span />
          {time}
        </div>
        <div className="bento-greeting-name">
          Hello,<br />{username}.
        </div>
        <p className="bento-greeting-sub">
          Your campaigns are running — here's the pulse.
        </p>
        <div className="bento-greeting-bg-text" aria-hidden="true">MF</div>
      </motion.div>

      {/* Goal */}
      <motion.div className="bento-card bento-goal" {...card(0.07)}>
        <div className="bento-label">Campaign Goal</div>
        <GoalRing percent={goalPct} />
        <div className="bento-goal-sub">
          {completed} / {campaigns.length} complete
        </div>
      </motion.div>

      {/* Emails Sent */}
      <motion.div className="bento-card bento-sent" {...card(0.12)}>
        <div className="bento-label"><Mail size={11} /> Emails Sent</div>
        <div className="bento-number">{animSent.toLocaleString()}</div>
        <div className="bento-delta positive"><TrendingUp size={11} /> +8%</div>
        <div className="bento-bg-icon" aria-hidden="true"><Mail size={80} /></div>
      </motion.div>

      {/* Subscribers — tall gradient */}
      <motion.div className="bento-card bento-subs" {...card(0.16)}>
        <div className="bento-label"><Users size={11} /> Total Subscribers</div>
        <div className="bento-number-xl">{animSubs.toLocaleString()}</div>
        <div className="bento-delta positive"><TrendingUp size={11} /> +12%</div>
        <div className="bento-subs-footer">
          <div className="bento-subs-bar">
            <div className="bento-subs-bar-fill" style={{ width: `${activePct}%` }} />
          </div>
          <div className="bento-subs-ratio">{activePct}% active</div>
        </div>
      </motion.div>

      {/* Open Rate */}
      <motion.div className="bento-card bento-open" {...card(0.2)}>
        <div className="bento-label"><Eye size={11} /> Open Rate</div>
        <div className="bento-pct">{openRate}<span>%</span></div>
        <div className="bento-delta positive"><TrendingUp size={11} /> +3.2%</div>
      </motion.div>

      {/* Click Rate */}
      <motion.div className="bento-card bento-click" {...card(0.24)}>
        <div className="bento-label"><MousePointer size={11} /> Click Rate</div>
        <div className="bento-pct">{clickRate}<span>%</span></div>
        <div className="bento-delta positive"><TrendingUp size={11} /> +1.8%</div>
      </motion.div>

      {/* Campaigns — wide */}
      <motion.div className="bento-card bento-campaigns" {...card(0.28)}>
        <div className="bento-label"><Mail size={11} /> Total Campaigns</div>
        <div className="bento-campaigns-inner">
          <div className="bento-number">{animCampaigns}</div>
          <div className="bento-campaigns-pills">
            {[
              { label: 'Draft',  count: statusCounts.draft,     color: '#f59e0b' },
              { label: 'Active', count: statusCounts.active,    color: '#00d4a0' },
              { label: 'Done',   count: statusCounts.completed, color: '#22c55e' },
            ].map(s => (
              <div key={s.label} className="bento-pill" style={{ '--pill-color': s.color }}>
                <span className="bento-pill-dot" />
                {s.label} {s.count}
              </div>
            ))}
          </div>
        </div>
        <div className="bento-campaigns-stripe" aria-hidden="true" />
      </motion.div>

      {/* Active subscribers */}
      <motion.div className="bento-card bento-active" {...card(0.32)}>
        <div className="bento-label"><Zap size={11} /> Active Now</div>
        <div className="bento-number">{animActive.toLocaleString()}</div>
        <div className="bento-delta positive"><TrendingUp size={11} /> +5.2%</div>
      </motion.div>

    </div>
  )
}
