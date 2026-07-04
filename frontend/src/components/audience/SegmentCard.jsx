import { formatDistanceToNow } from 'date-fns'
import { Users, Pencil, Trash2, Copy, Zap, Clock, MoreHorizontal } from 'lucide-react'
import { Card, CardContent, CardHeader } from '../ui/Card.jsx'
import { Badge } from '../ui/Badge.jsx'
import { Button } from '../ui/Button.jsx'
import { SimpleDropdown } from '../ui/DropdownMenu.jsx'
import { AlertModal } from '../ui/Modal.jsx'
import { useState } from 'react'

const CATEGORY_LABELS = {
  demographics: 'Demographics',
  location: 'Location',
  behavior: 'Behavior',
  engagement: 'Engagement',
  custom: 'Custom',
}

export function SegmentCard({ segment, onEdit, onDelete, onDuplicate }) {
  const [confirmOpen, setConfirmOpen] = useState(false)
  const criteria = segment.criteria || []
  const categories = [...new Set(criteria.map((c) => c.category))]

  const menuItems = [
    { label: 'Edit', icon: <Pencil size={14} />, onClick: () => onEdit(segment) },
    { label: 'Duplicate', icon: <Copy size={14} />, onClick: () => onDuplicate(segment) },
    { separator: true },
    { label: 'Delete', icon: <Trash2 size={14} />, danger: true, onClick: () => setConfirmOpen(true) },
  ]

  return (
    <>
      <Card style={{ transition: 'box-shadow 0.15s, border-color 0.15s' }} className="segment-card">
        <CardHeader style={{ paddingBottom: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <h3 style={{ fontWeight: '600', fontSize: '1.0625rem' }}>{segment.name}</h3>
                {segment.is_dynamic && (
                  <Badge variant="secondary" style={{ gap: '0.25rem', fontSize: '0.6875rem', display: 'flex', alignItems: 'center' }}>
                    <Zap size={11} /> Dynamic
                  </Badge>
                )}
              </div>
              {segment.description && (
                <p style={{ fontSize: '0.875rem', color: 'var(--color-muted-foreground)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {segment.description}
                </p>
              )}
            </div>

            <SimpleDropdown
              trigger={
                <button className="btn btn-ghost btn-icon btn-sm">
                  <MoreHorizontal size={16} />
                </button>
              }
              align="end"
            >
              {menuItems.map((item, i) =>
                item.separator ? (
                  <div key={i} className="dropdown-separator" />
                ) : (
                  <button
                    key={i}
                    className={`dropdown-item${item.danger ? ' text-destructive' : ''}`}
                    onClick={item.onClick}
                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                  >
                    {item.icon} {item.label}
                  </button>
                )
              )}
            </SimpleDropdown>
          </div>
        </CardHeader>

        <CardContent style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem' }}>
            {categories.map((cat) => (
              <Badge key={cat} variant="outline" style={{ fontSize: '0.75rem' }}>
                {CATEGORY_LABELS[cat] || cat}
              </Badge>
            ))}
            {criteria.length > 0 && (
              <Badge variant="outline" style={{ fontSize: '0.75rem', background: 'var(--color-muted)' }}>
                {criteria.length} condition{criteria.length !== 1 ? 's' : ''}
              </Badge>
            )}
            {criteria.length > 1 && (
              <Badge variant="outline" style={{ fontSize: '0.75rem' }}>{segment.logic_operator}</Badge>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '0.5rem', borderTop: '1px solid var(--color-border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.875rem' }}>
              <Users size={16} style={{ color: 'var(--color-primary)' }} />
              <span style={{ fontWeight: '500' }}>{segment.cached_count?.toLocaleString() ?? '—'}</span>
              <span style={{ color: 'var(--color-muted-foreground)' }}>subscribers</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.75rem', color: 'var(--color-muted-foreground)' }}>
              <Clock size={13} />
              {segment.last_calculated_at
                ? formatDistanceToNow(new Date(segment.last_calculated_at), { addSuffix: true })
                : formatDistanceToNow(new Date(segment.created_at), { addSuffix: true })}
            </div>
          </div>
        </CardContent>
      </Card>

      <AlertModal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => { onDelete(segment.id); setConfirmOpen(false) }}
        title="Delete Segment"
        description={`Are you sure you want to delete "${segment.name}"? This action cannot be undone.`}
        confirmText="Delete"
      />
    </>
  )
}
