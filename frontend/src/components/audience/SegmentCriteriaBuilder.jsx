import { useState } from 'react'
import { Plus, Trash2, GripVertical } from 'lucide-react'
import { Button } from '../ui/Button.jsx'
import { Select } from '../ui/Select.jsx'
import { Input } from '../ui/Input.jsx'
import { Badge } from '../ui/Badge.jsx'
import { Card } from '../ui/Card.jsx'

const CRITERIA_OPTIONS = {
  demographics: [
    { field: 'name', label: 'Name', operators: ['contains', 'not_contains', 'starts_with', 'ends_with', 'is_empty', 'is_not_empty'] },
    { field: 'email', label: 'Email', operators: ['contains', 'not_contains', 'ends_with', 'is_empty'] },
  ],
  location: [
    { field: 'country', label: 'Country', operators: ['equals', 'not_equals', 'in', 'not_in'] },
    { field: 'location', label: 'City/Region', operators: ['contains', 'not_contains', 'equals'] },
  ],
  behavior: [
    { field: 'open_count', label: 'Email Opens', operators: ['greater_than', 'less_than', 'equals', 'between'] },
    { field: 'click_count', label: 'Email Clicks', operators: ['greater_than', 'less_than', 'equals', 'between'] },
  ],
  engagement: [
    { field: 'status', label: 'Status', operators: ['equals', 'not_equals'] },
    { field: 'last_engaged_at', label: 'Last Engaged', operators: ['within_days', 'more_than_days', 'is_empty'] },
    { field: 'created_at', label: 'Signup Date', operators: ['within_days', 'more_than_days', 'before', 'after'] },
  ],
  custom: [
    { field: 'tags', label: 'Tags', operators: ['contains_any', 'contains_all', 'not_contains'] },
    { field: 'custom_attributes', label: 'Custom Attribute', operators: ['has_key', 'key_equals'] },
  ],
}

const OPERATOR_LABELS = {
  equals: 'equals',
  not_equals: 'does not equal',
  contains: 'contains',
  not_contains: 'does not contain',
  starts_with: 'starts with',
  ends_with: 'ends with',
  greater_than: 'is greater than',
  less_than: 'is less than',
  between: 'is between',
  in: 'is one of',
  not_in: 'is not one of',
  within_days: 'within last X days',
  more_than_days: 'more than X days ago',
  before: 'is before',
  after: 'is after',
  is_empty: 'is empty',
  is_not_empty: 'is not empty',
  contains_any: 'contains any of',
  contains_all: 'contains all of',
  has_key: 'has attribute',
  key_equals: 'attribute equals',
}

const CATEGORY_COLORS = {
  demographics: { background: 'rgba(59,130,246,0.1)', color: '#1d4ed8' },
  location: { background: 'rgba(34,197,94,0.1)', color: '#15803d' },
  behavior: { background: 'rgba(168,85,247,0.1)', color: '#7e22ce' },
  engagement: { background: 'rgba(249,115,22,0.1)', color: '#c2410c' },
  custom: { background: 'rgba(236,72,153,0.1)', color: '#be185d' },
}

const categoryOptions = [
  { value: 'demographics', label: 'Demographics' },
  { value: 'location', label: 'Location' },
  { value: 'behavior', label: 'Behavior' },
  { value: 'engagement', label: 'Engagement' },
  { value: 'custom', label: 'Custom' },
]

export function SegmentCriteriaBuilder({ criteria, logicOperator, onCriteriaChange, onLogicChange }) {
  const [selectedCategory, setSelectedCategory] = useState('demographics')

  const addCriterion = () => {
    const firstOption = CRITERIA_OPTIONS[selectedCategory][0]
    const newCriterion = {
      id: crypto.randomUUID(),
      field: firstOption.field,
      operator: firstOption.operators[0],
      value: '',
      category: selectedCategory,
    }
    onCriteriaChange([...criteria, newCriterion])
  }

  const updateCriterion = (id, updates) => {
    onCriteriaChange(criteria.map((c) => (c.id === id ? { ...c, ...updates } : c)))
  }

  const removeCriterion = (id) => {
    onCriteriaChange(criteria.filter((c) => c.id !== id))
  }

  const getFieldOptions = (category) =>
    (CRITERIA_OPTIONS[category] || []).map((o) => ({ value: o.field, label: o.label }))

  const getOperatorOptions = (category, field) => {
    const opts = CRITERIA_OPTIONS[category] || []
    const fieldOpt = opts.find((o) => o.field === field)
    return (fieldOpt?.operators || []).map((op) => ({ value: op, label: OPERATOR_LABELS[op] || op }))
  }

  const renderValueInput = (criterion) => {
    const { operator, field } = criterion
    if (['is_empty', 'is_not_empty'].includes(operator)) return null

    if (field === 'status') {
      return (
        <Select
          value={criterion.value}
          onChange={(e) => updateCriterion(criterion.id, { value: e.target.value })}
          options={[
            { value: 'active', label: 'Active' },
            { value: 'unsubscribed', label: 'Unsubscribed' },
            { value: 'bounced', label: 'Bounced' },
          ]}
          style={{ width: '10rem' }}
        />
      )
    }

    if (['open_count', 'click_count'].includes(field) || ['greater_than', 'less_than', 'within_days', 'more_than_days'].includes(operator)) {
      return (
        <Input
          type="number"
          placeholder="Enter number"
          value={criterion.value}
          onChange={(e) => updateCriterion(criterion.id, { value: e.target.value })}
          style={{ width: '8rem' }}
        />
      )
    }

    if (field === 'tags' || ['in', 'not_in', 'contains_any', 'contains_all'].includes(operator)) {
      return (
        <Input
          placeholder="value1, value2, ..."
          value={Array.isArray(criterion.value) ? criterion.value.join(', ') : criterion.value}
          onChange={(e) => updateCriterion(criterion.id, { value: e.target.value })}
          style={{ width: '12rem' }}
        />
      )
    }

    return (
      <Input
        placeholder="Enter value"
        value={criterion.value}
        onChange={(e) => updateCriterion(criterion.id, { value: e.target.value })}
        style={{ width: '12rem' }}
      />
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* Logic toggle */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <span style={{ fontSize: '0.875rem', color: 'var(--color-muted-foreground)' }}>Match</span>
        <div style={{ display: 'flex', borderRadius: 'var(--radius)', border: '1px solid var(--color-border)', background: 'var(--color-muted)', padding: '0.25rem' }}>
          <Button
            variant={logicOperator === 'AND' ? 'default' : 'ghost'}
            size="sm"
            style={{ height: '1.75rem', padding: '0 0.75rem' }}
            onClick={() => onLogicChange('AND')}
          >
            ALL conditions
          </Button>
          <Button
            variant={logicOperator === 'OR' ? 'default' : 'ghost'}
            size="sm"
            style={{ height: '1.75rem', padding: '0 0.75rem' }}
            onClick={() => onLogicChange('OR')}
          >
            ANY condition
          </Button>
        </div>
      </div>

      {/* Criteria list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {criteria.map((criterion, index) => {
          const catColors = CATEGORY_COLORS[criterion.category] || {}
          return (
            <div key={criterion.id}>
              <div style={{ padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--color-border)', background: 'var(--color-card)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <GripVertical size={16} style={{ color: 'var(--color-muted-foreground)', cursor: 'move', flexShrink: 0 }} />

                  <Badge style={{ background: catColors.background, color: catColors.color, fontSize: '0.75rem' }}>
                    {criterion.category}
                  </Badge>

                  <Select
                    value={criterion.field}
                    onChange={(e) => {
                      const ops = getOperatorOptions(criterion.category, e.target.value)
                      updateCriterion(criterion.id, { field: e.target.value, operator: ops[0]?.value || '', value: '' })
                    }}
                    options={getFieldOptions(criterion.category)}
                    style={{ width: '9rem' }}
                  />

                  <Select
                    value={criterion.operator}
                    onChange={(e) => updateCriterion(criterion.id, { operator: e.target.value, value: '' })}
                    options={getOperatorOptions(criterion.category, criterion.field)}
                    style={{ width: '11rem' }}
                  />

                  {renderValueInput(criterion)}

                  <Button
                    variant="ghost"
                    size="sm"
                    style={{ height: '2rem', width: '2rem', padding: 0, marginLeft: 'auto', color: 'var(--color-muted-foreground)' }}
                    onClick={() => removeCriterion(criterion.id)}
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
              </div>
              {index < criteria.length - 1 && (
                <div style={{ display: 'flex', justifyContent: 'center', padding: '0.25rem 0' }}>
                  <Badge variant="outline" style={{ fontSize: '0.75rem' }}>{logicOperator}</Badge>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Add criterion */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', paddingTop: '0.5rem' }}>
        <Select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          options={categoryOptions}
          style={{ width: '10rem' }}
        />
        <Button variant="outline" onClick={addCriterion} style={{ gap: '0.5rem' }}>
          <Plus size={16} /> Add Condition
        </Button>
      </div>
    </div>
  )
}
