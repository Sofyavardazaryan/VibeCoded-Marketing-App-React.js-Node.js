import { useState, useMemo } from 'react'
import { Users, TrendingUp, Activity, RefreshCw } from 'lucide-react'
import { Card, CardContent } from '../ui/Card.jsx'
import { Progress } from '../ui/Progress.jsx'
import { Button } from '../ui/Button.jsx'

const getFieldValue = (subscriber, field) => {
  switch (field) {
    case 'name': return subscriber.name
    case 'email': return subscriber.email
    case 'status': return subscriber.status
    case 'tags': return subscriber.tags
    case 'created_at': return subscriber.created_at
    case 'country': return subscriber.country
    case 'location': return subscriber.location
    case 'last_engaged_at': return subscriber.last_engaged_at
    case 'open_count': return subscriber.open_count
    case 'click_count': return subscriber.click_count
    case 'custom_attributes': return subscriber.custom_attributes
    default: return undefined
  }
}

const evaluateCriterion = (subscriber, criterion) => {
  const { field, operator, value } = criterion

  if (field === 'custom_attributes' && operator === 'has_key') {
    const attrs = subscriber.custom_attributes || {}
    return String(value) in attrs
  }
  if (field === 'custom_attributes' && operator === 'key_equals') {
    const [key, val] = String(value).split('=')
    const attrs = subscriber.custom_attributes || {}
    return attrs[key] === val
  }

  const fieldValue = getFieldValue(subscriber, field)
  const stringValue = String(fieldValue || '').toLowerCase()
  const compareValue = String(value).toLowerCase()

  switch (operator) {
    case 'equals': return stringValue === compareValue
    case 'not_equals': return stringValue !== compareValue
    case 'contains': return stringValue.includes(compareValue)
    case 'not_contains': return !stringValue.includes(compareValue)
    case 'starts_with': return stringValue.startsWith(compareValue)
    case 'ends_with': return stringValue.endsWith(compareValue)
    case 'is_empty': return !fieldValue || stringValue === ''
    case 'is_not_empty': return !!fieldValue && stringValue !== ''
    case 'greater_than': return Number(fieldValue || 0) > Number(value)
    case 'less_than': return Number(fieldValue || 0) < Number(value)
    case 'in':
    case 'contains_any': {
      const values = String(value).split(',').map((v) => v.trim().toLowerCase())
      if (Array.isArray(fieldValue)) return fieldValue.some((v) => values.includes(String(v).toLowerCase()))
      return values.includes(stringValue)
    }
    case 'not_in': {
      const excludeValues = String(value).split(',').map((v) => v.trim().toLowerCase())
      return !excludeValues.includes(stringValue)
    }
    case 'contains_all': {
      const allValues = String(value).split(',').map((v) => v.trim().toLowerCase())
      if (Array.isArray(fieldValue)) return allValues.every((v) => fieldValue.some((fv) => String(fv).toLowerCase() === v))
      return false
    }
    case 'within_days': {
      if (!fieldValue) return false
      const date = new Date(fieldValue)
      const daysAgo = new Date()
      daysAgo.setDate(daysAgo.getDate() - Number(value))
      return date >= daysAgo
    }
    case 'more_than_days': {
      if (!fieldValue) return false
      const date = new Date(fieldValue)
      const daysAgo = new Date()
      daysAgo.setDate(daysAgo.getDate() - Number(value))
      return date < daysAgo
    }
    default: return true
  }
}

export function ReachEstimator({ subscribers, criteria, logicOperator }) {
  const [isCalculating, setIsCalculating] = useState(false)

  const matchingSubscribers = useMemo(() => {
    if (criteria.length === 0) return subscribers
    return subscribers.filter((subscriber) => {
      const results = criteria.map((criterion) => evaluateCriterion(subscriber, criterion))
      return logicOperator === 'AND' ? results.every(Boolean) : results.some(Boolean)
    })
  }, [subscribers, criteria, logicOperator])

  const totalSubscribers = subscribers.length
  const matchedCount = matchingSubscribers.length
  const percentage = totalSubscribers > 0 ? (matchedCount / totalSubscribers) * 100 : 0
  const activeCount = matchingSubscribers.filter((s) => s.status === 'active').length

  const handleRefresh = () => {
    setIsCalculating(true)
    setTimeout(() => setIsCalculating(false), 500)
  }

  return (
    <Card style={{ border: '1px solid rgba(59,79,248,0.2)', background: 'linear-gradient(135deg, rgba(59,79,248,0.04) 0%, transparent 100%)' }}>
      <CardContent style={{ paddingTop: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <h3 style={{ fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Activity size={18} style={{ color: 'var(--color-primary)' }} />
            Real-time Reach Estimation
          </h3>
          <Button variant="ghost" size="sm" onClick={handleRefresh} disabled={isCalculating} style={{ height: '2rem', width: '2rem', padding: 0 }}>
            <RefreshCw size={16} style={{ animation: isCalculating ? 'spin 0.5s linear infinite' : 'none' }} />
          </Button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1rem' }}>
          {[
            { icon: Users, value: matchedCount.toLocaleString(), label: 'Matched', iconColor: 'var(--color-muted-foreground)' },
            { icon: TrendingUp, value: `${percentage.toFixed(1)}%`, label: 'Of Total', iconColor: 'var(--color-muted-foreground)' },
            { icon: Activity, value: activeCount.toLocaleString(), label: 'Active', iconColor: 'var(--color-primary)' },
          ].map(({ icon: Icon, value, label, iconColor }) => (
            <div key={label} style={{ textAlign: 'center', padding: '0.75rem', borderRadius: 'var(--radius)', background: 'rgba(255,255,255,0.6)' }}>
              <Icon size={18} style={{ color: iconColor, margin: '0 auto 0.25rem' }} />
              <div style={{ fontSize: '1.5rem', fontWeight: '700' }}>{value}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-muted-foreground)' }}>{label}</div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
            <span style={{ color: 'var(--color-muted-foreground)' }}>Audience reach</span>
            <span style={{ fontWeight: '500' }}>{matchedCount} of {totalSubscribers}</span>
          </div>
          <Progress value={percentage} />
        </div>

        {criteria.length === 0 && (
          <p style={{ fontSize: '0.875rem', color: 'var(--color-muted-foreground)', marginTop: '0.75rem', textAlign: 'center' }}>
            Add conditions to filter your audience
          </p>
        )}
      </CardContent>
    </Card>
  )
}
