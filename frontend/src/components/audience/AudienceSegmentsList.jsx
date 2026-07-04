import { useState } from 'react'
import { Search, Plus, Filter, Users, Sparkles } from 'lucide-react'
import { Input } from '../ui/Input.jsx'
import { Button } from '../ui/Button.jsx'
import { Skeleton } from '../ui/Skeleton.jsx'
import { Select } from '../ui/Select.jsx'
import { Card, CardContent } from '../ui/Card.jsx'
import { SegmentCard } from './SegmentCard.jsx'
import { SegmentDialog } from './SegmentDialog.jsx'
import { useAudienceSegments } from '../../hooks/useAudienceSegments.js'
import { useToast } from '../../context/ToastContext.jsx'

const filterOptions = [
  { value: 'all', label: 'All' },
  { value: 'dynamic', label: 'Dynamic' },
  { value: 'static', label: 'Static' },
]

export function AudienceSegmentsList() {
  const { segments, isLoading, deleteSegment, createSegment } = useAudienceSegments()
  const { toast } = useToast()
  const [searchQuery, setSearchQuery] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingSegment, setEditingSegment] = useState(null)

  const filteredSegments = segments.filter((segment) => {
    const matchesSearch =
      segment.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      segment.description?.toLowerCase().includes(searchQuery.toLowerCase())
    if (filterType === 'dynamic') return matchesSearch && segment.is_dynamic
    if (filterType === 'static') return matchesSearch && !segment.is_dynamic
    return matchesSearch
  })

  const handleEdit = (segment) => {
    setEditingSegment(segment)
    setDialogOpen(true)
  }

  const handleDelete = async (id) => {
    try {
      await deleteSegment.mutateAsync(id)
      toast.success('Segment deleted')
    } catch {
      toast.error('Failed to delete segment')
    }
  }

  const handleDuplicate = async (segment) => {
    try {
      await createSegment.mutateAsync({
        name: `${segment.name} (Copy)`,
        description: segment.description,
        criteria: segment.criteria,
        logic_operator: segment.logic_operator,
        is_dynamic: segment.is_dynamic,
      })
      toast.success('Segment duplicated')
    } catch {
      toast.error('Failed to duplicate segment')
    }
  }

  const handleCloseDialog = () => {
    setDialogOpen(false)
    setEditingSegment(null)
  }

  if (isLoading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Skeleton style={{ height: '2.5rem', width: '16rem', borderRadius: 'var(--radius)' }} />
          <Skeleton style={{ height: '2.5rem', width: '10rem', borderRadius: 'var(--radius)' }} />
        </div>
        <div className="segments-grid">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} style={{ height: '12rem', borderRadius: 'var(--radius)' }} />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1, minWidth: '16rem' }}>
          <div style={{ position: 'relative', flex: 1, maxWidth: '18rem' }}>
            <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-muted-foreground)' }} />
            <Input
              placeholder="Search segments..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ paddingLeft: '2.25rem' }}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Filter size={16} style={{ color: 'var(--color-muted-foreground)' }} />
            <Select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              options={filterOptions}
              style={{ width: '8rem' }}
            />
          </div>
        </div>
        <Button onClick={() => setDialogOpen(true)} style={{ gap: '0.5rem' }}>
          <Plus size={16} /> Create Segment
        </Button>
      </div>

      {/* Segments grid */}
      {filteredSegments.length > 0 ? (
        <div className="segments-grid">
          {filteredSegments.map((segment) => (
            <SegmentCard
              key={segment.id}
              segment={segment}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onDuplicate={handleDuplicate}
            />
          ))}
        </div>
      ) : (
        <Card style={{ border: '1px dashed var(--color-border)' }}>
          <CardContent style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '3rem', textAlign: 'center' }}>
            <div style={{ borderRadius: '50%', background: 'rgba(59,79,248,0.1)', padding: '1rem', marginBottom: '1rem' }}>
              <Sparkles size={32} style={{ color: 'var(--color-primary)' }} />
            </div>
            <h3 style={{ fontWeight: '600', fontSize: '1.0625rem', marginBottom: '0.5rem' }}>
              {searchQuery ? 'No segments found' : 'Create your first segment'}
            </h3>
            <p style={{ color: 'var(--color-muted-foreground)', maxWidth: '28rem', marginBottom: '1rem' }}>
              {searchQuery
                ? 'Try adjusting your search or filter criteria.'
                : 'Build targeted audience segments to personalize your campaigns and reach the right subscribers.'}
            </p>
            {!searchQuery && (
              <Button onClick={() => setDialogOpen(true)} style={{ gap: '0.5rem' }}>
                <Plus size={16} /> Create Segment
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Stats footer */}
      {segments.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1.5rem', fontSize: '0.875rem', color: 'var(--color-muted-foreground)', paddingTop: '1rem', borderTop: '1px solid var(--color-border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Users size={16} />
            <span>{segments.length} total segments</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Sparkles size={16} />
            <span>{segments.filter((s) => s.is_dynamic).length} dynamic</span>
          </div>
        </div>
      )}

      <SegmentDialog open={dialogOpen} onOpenChange={handleCloseDialog} segment={editingSegment} />
    </div>
  )
}
