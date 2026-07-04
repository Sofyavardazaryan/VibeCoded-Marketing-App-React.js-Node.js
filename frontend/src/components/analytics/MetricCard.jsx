import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

export function MetricCard({ title, value, change, changeLabel = 'vs last period', icon: Icon, variant = 'default', delay = 0 }) {
  const isPositive = change && change > 0
  const isNegative = change && change < 0
  const isNeutral = change === 0 || change === undefined

  return (
    <motion.div
      className={`metric-card variant-${variant}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.3 }}
    >
      <div className="metric-card-inner">
        <div>
          <p className="metric-title">{title}</p>
          <p className="metric-value">{value}</p>
          {change !== undefined && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
              <span className={`metric-change ${isPositive ? 'positive' : isNegative ? 'negative' : 'neutral'}`}>
                {isPositive && <TrendingUp size={14} />}
                {isNegative && <TrendingDown size={14} />}
                {isNeutral && <Minus size={14} />}
                {isPositive ? '+' : ''}{change}%
              </span>
              <span className="metric-change-label">{changeLabel}</span>
            </div>
          )}
        </div>
        {Icon && (
          <div className={`metric-icon ${variant}`}>
            <Icon size={20} />
          </div>
        )}
      </div>
    </motion.div>
  )
}
