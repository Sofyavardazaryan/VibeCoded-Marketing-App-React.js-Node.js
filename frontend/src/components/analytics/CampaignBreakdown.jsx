import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card.jsx'
import { PieChart as PieChartIcon } from 'lucide-react'

const COLORS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)']

export function CampaignBreakdown({ campaigns }) {
  const statusData = useMemo(() => {
    const counts = { draft: 0, active: 0, scheduled: 0, completed: 0 }
    campaigns.forEach((c) => { if (c.status in counts) counts[c.status]++ })
    return Object.entries(counts)
      .filter(([, v]) => v > 0)
      .map(([name, value], i) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value,
        color: COLORS[i % COLORS.length],
      }))
  }, [campaigns])

  if (statusData.length === 0) {
    return (
      <Card>
        <CardContent style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '20rem' }}>
          <div style={{ textAlign: 'center', color: 'var(--color-muted-foreground)' }}>
            <PieChartIcon size={40} style={{ margin: '0 auto 0.75rem', opacity: 0.5 }} />
            <p>No campaign data available</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
      <Card>
        <CardHeader>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ background: 'rgba(249,115,22,0.1)', borderRadius: 'var(--radius)', padding: '0.5rem' }}>
              <PieChartIcon size={16} style={{ color: 'var(--color-accent)' }} />
            </div>
            <div>
              <CardTitle className="card-title-sm">Campaign Status</CardTitle>
              <CardDescription>Distribution by current status</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={statusData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={4} dataKey="value" labelLine={false} label={({ percent }) => percent >= 0.1 ? `${(percent * 100).toFixed(0)}%` : null}>
                {statusData.map((entry, i) => <Cell key={i} fill={entry.color} strokeWidth={0} />)}
              </Pie>
              <Tooltip contentStyle={{ background: 'var(--color-card)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius)', fontSize: '0.8125rem' }} />
              <Legend wrapperStyle={{ fontSize: '0.8125rem' }} />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </motion.div>
  )
}
