import { useState } from 'react'
import { motion } from 'framer-motion'
import { format } from 'date-fns'
import { MoreHorizontal, Pencil, Trash2, Search, ExternalLink } from 'lucide-react'
import { Badge } from '../ui/Badge.jsx'
import { Button } from '../ui/Button.jsx'
import { Input } from '../ui/Input.jsx'
import { Checkbox } from '../ui/Checkbox.jsx'
import { SimpleDropdown } from '../ui/DropdownMenu.jsx'
import { AlertModal } from '../ui/Modal.jsx'
import { useCampaigns } from '../../hooks/useCampaigns.js'
import { useToast } from '../../context/ToastContext.jsx'

const STATUS_BADGE = {
  draft:     { variant: 'warning',     label: 'Draft' },
  active:    { variant: 'teal',        label: 'Active' },
  scheduled: { variant: 'primary',     label: 'Scheduled' },
  completed: { variant: 'success',     label: 'Completed' },
  failed:    { variant: 'destructive', label: 'Failed' },
}

export function CampaignList({ onEdit }) {
  const { campaigns, isLoading, deleteCampaign } = useCampaigns()
  const { toast } = useToast()
  const [search, setSearch] = useState('')
  const [deleteId, setDeleteId] = useState(null)
  const [selected, setSelected] = useState(new Set())

  const toggleSelect = (id) =>
    setSelected((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })

  const filtered = campaigns.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.subject || '').toLowerCase().includes(search.toLowerCase())
  )

  const handleDelete = async () => {
    try {
      await deleteCampaign.mutateAsync(deleteId)
      toast.success('Campaign deleted')
    } catch {
      toast.error('Failed to delete campaign')
    }
  }

  if (isLoading) {
    return (
      <div className="campaign-list">
        <div className="campaign-list-header">
          <h3 className="card-title-sm">Campaigns</h3>
        </div>
        {[...Array(3)].map((_, i) => (
          <div key={i} className="campaign-row">
            <div style={{ flex: 1 }}>
              <div className="skeleton" style={{ height: '1rem', width: '60%', marginBottom: '0.375rem' }} />
              <div className="skeleton" style={{ height: '0.75rem', width: '40%' }} />
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <>
      <div className="campaign-list">
        <div className="campaign-list-header">
          <h3 className="card-title-sm">Campaigns ({filtered.length})</h3>
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: '0.625rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-muted-foreground)' }} />
            <Input
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: '2rem', width: '14rem' }}
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-muted-foreground)', fontSize: '0.875rem' }}>
            {campaigns.length === 0 ? 'No campaigns yet. Create your first campaign!' : 'No campaigns match your search.'}
          </div>
        ) : (
          filtered.map((campaign, i) => {
            const badge = STATUS_BADGE[campaign.status] || STATUS_BADGE.draft
            return (
              <motion.div
                key={campaign.id}
                className="campaign-row"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
              >
                <div style={{ flexShrink: 0, paddingRight: '0.75rem' }}>
                  <Checkbox
                    checked={selected.has(campaign.id)}
                    onChange={() => toggleSelect(campaign.id)}
                  />
                </div>
                <div className="campaign-info">
                  <div className="campaign-name">{campaign.name}</div>
                  <div className="campaign-meta">
                    {campaign.subject && <span>{campaign.subject} · </span>}
                    {format(new Date(campaign.created_at), 'MMM d, yyyy')}
                  </div>
                </div>
                <div className="campaign-actions">
                  <Badge variant={badge.variant}>{badge.label}</Badge>
                  <Button variant="ghost" size="icon" className="btn-sm" title="View detail" style={{ width: '2rem', height: '2rem' }}>
                    <ExternalLink size={14} />
                  </Button>
                  <SimpleDropdown
                    trigger={
                      <button className="btn btn-ghost btn-icon btn-sm">
                        <MoreHorizontal size={16} />
                      </button>
                    }
                  >
                    <button className="dropdown-item" onClick={() => onEdit?.(campaign)}>
                      <Pencil size={14} /> Edit
                    </button>
                    <div className="dropdown-separator" />
                    <button className="dropdown-item text-destructive" onClick={() => setDeleteId(campaign.id)}>
                      <Trash2 size={14} /> Delete
                    </button>
                  </SimpleDropdown>
                </div>
              </motion.div>
            )
          })
        )}
      </div>

      <AlertModal
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        title="Delete Campaign"
        description="Are you sure? This action cannot be undone."
        onConfirm={handleDelete}
        confirmText="Delete"
      />
    </>
  )
}
