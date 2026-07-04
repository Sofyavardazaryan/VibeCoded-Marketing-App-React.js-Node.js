import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card.jsx'
import { BarChart3 } from 'lucide-react'

const COLORS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)']

export function ChannelMetrics({ campaigns }) {
  const data = useMemo(() => {
    return campaigns.filter((c) => (c.sent_count || 0) > 0).slice(0, 5).map((c, i) => {
      const sent = c.sent_count || 0
      const opened = c.open_count || 0
      const clicked = c.click_count || 0
      return {
        name: c.name.length > 12 ? c.name.substring(0, 12) + '…' : c.name,
        fullName: c.name,
        openRate: sent > 0 ? Math.round((opened / sent) * 100) : 0,
        clickRate: sent > 0 ? Math.round((clicked / sent) * 100) : 0,
        color: COLORS[i % COLORS.length],
      }
    })
  }, [campaigns])

  if (data.length === 0) {
    return (
      <Card>
        <CardContent style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '20rem' }}>
          <div style={{ textAlign: 'center', color: 'var(--color-muted-foreground)' }}>
            <BarChart3 size={40} style={{ margin: '0 auto 0.75rem', opacity: 0.5 }} />
            <p>No campaign performance data yet</p>
            <p style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>Send some campaigns to see metrics</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
      <Card>
        <CardHeader>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ background: 'rgba(22,163,74,0.1)', borderRadius: 'var(--radius)', padding: '0.5rem' }}>
              <BarChart3 size={16} style={{ color: 'var(--color-success)' }} />
            </div>
            <div>
              <CardTitle className="card-title-sm">Top Performing Campaigns</CardTitle>
              <CardDescription>Open rate comparison</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data} layout="vertical" margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 12, fill: 'var(--color-muted-foreground)' }} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}%`} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 12, fill: 'var(--color-muted-foreground)' }} tickLine={false} axisLine={false} width={90} />
              <Tooltip
                contentStyle={{ background: 'var(--color-card)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius)', fontSize: '0.8125rem' }}
                formatter={(val, name, props) => [`${val}%`, 'Open Rate']}
                labelFormatter={(label, payload) => payload?.[0]?.payload?.fullName || label}
              />
              <Bar dataKey="openRate" radius={[0, 6, 6, 0]} barSize={24}>
                {data.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </motion.div>
  )
}
