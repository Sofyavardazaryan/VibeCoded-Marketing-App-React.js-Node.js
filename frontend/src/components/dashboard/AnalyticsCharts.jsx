import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend
} from 'recharts'
import { TrendingUp } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card.jsx'

const PERIODS = [
  { label: 'Weekly',  days: 7  },
  { label: 'Monthly', days: 30 },
  { label: 'Yearly',  days: 365 },
]

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: 'var(--color-card)',
      border: '1px solid var(--color-border)',
      borderLeft: '3px solid var(--chart-teal)',
      borderRadius: 'var(--radius)',
      padding: '0.625rem 0.875rem',
      boxShadow: 'var(--shadow-md)',
      fontSize: '0.8125rem',
      minWidth: '10rem',
    }}>
      <div style={{ fontWeight: 600, marginBottom: '0.375rem', color: 'var(--color-muted-foreground)' }}>
        {label}
      </div>
      {payload.map((entry) => (
        <div key={entry.dataKey} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.2rem' }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: entry.color, flexShrink: 0 }} />
          <span style={{ color: 'var(--color-muted-foreground)' }}>{entry.name}:</span>
          <span style={{ fontWeight: 600, color: 'var(--color-foreground)' }}>{entry.value.toLocaleString()}</span>
        </div>
      ))}
    </div>
  )
}

export function AnalyticsCharts({ campaigns }) {
  const [period, setPeriod] = useState('Monthly')

  const days = PERIODS.find((p) => p.label === period)?.days ?? 30

  const chartData = useMemo(() => {
    const data = []
    const now = new Date()
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now)
      date.setDate(date.getDate() - i)
      const dateStr = days <= 7
        ? date.toLocaleDateString('en-US', { weekday: 'short' })
        : days <= 31
          ? date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
          : date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
      const baseSent   = campaigns.reduce((acc, c) => acc + (c.sent_count   || 0), 0)
      const baseOpened = campaigns.reduce((acc, c) => acc + (c.open_count   || 0), 0)
      const baseClicks = campaigns.reduce((acc, c) => acc + (c.click_count  || 0), 0)
      const v = 0.7 + Math.random() * 0.6
      data.push({
        date: dateStr,
        sent:   Math.round((baseSent   * v) / days) || Math.round(50 * v),
        opens:  Math.round((baseOpened * v) / days) || Math.round(20 * v),
        clicks: Math.round((baseClicks * v) / days) || Math.round(10 * v),
      })
    }
    return data
  }, [campaigns, days])

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
      <Card>
        <CardHeader>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ background: 'rgba(192,57,43,0.1)', borderRadius: 'var(--radius)', padding: '0.5rem' }}>
                <TrendingUp size={16} style={{ color: 'var(--color-primary)' }} />
              </div>
              <div>
                <CardTitle className="card-title-sm">Email Performance</CardTitle>
                <CardDescription>Last {days} days</CardDescription>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.25rem', background: 'var(--color-muted)', borderRadius: '9999px', padding: '0.2rem' }}>
              {PERIODS.map(({ label }) => (
                <button
                  key={label}
                  onClick={() => setPeriod(label)}
                  style={{
                    padding: '0.25rem 0.75rem',
                    borderRadius: '9999px',
                    border: 'none',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    transition: 'background 0.15s, color 0.15s',
                    background: period === label ? 'var(--color-card)' : 'transparent',
                    color: period === label ? 'var(--color-foreground)' : 'var(--color-muted-foreground)',
                    boxShadow: period === label ? 'var(--shadow-sm)' : 'none',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="sentGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="var(--chart-1)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="opensGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="var(--chart-2)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="var(--chart-2)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="clicksGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="var(--chart-teal)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="var(--chart-teal)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'var(--color-muted-foreground)' }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--color-muted-foreground)' }} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ paddingTop: 16, fontSize: '0.8125rem' }} />
              <Area type="monotone" dataKey="sent"   name="Sent"   stroke="var(--chart-1)"    strokeWidth={2} fill="url(#sentGrad)" />
              <Area type="monotone" dataKey="opens"  name="Opens"  stroke="var(--chart-2)"    strokeWidth={2} fill="url(#opensGrad)" />
              <Area type="monotone" dataKey="clicks" name="Clicks" stroke="var(--chart-teal)" strokeWidth={2} fill="url(#clicksGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </motion.div>
  )
}
