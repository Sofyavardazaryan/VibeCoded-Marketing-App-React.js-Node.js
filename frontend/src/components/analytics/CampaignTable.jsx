import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { format } from 'date-fns'
import { Search, ListFilter, Mail, MousePointer, Eye, MoreHorizontal, Pencil, Trash2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card.jsx'
import { Badge } from '../ui/Badge.jsx'
import { Input } from '../ui/Input.jsx'
import { Select } from '../ui/Select.jsx'
import { SimpleDropdown } from '../ui/DropdownMenu.jsx'
import { AlertModal } from '../ui/Modal.jsx'
import { useCampaigns } from '../../hooks/useCampaigns.js'
import { useToast } from '../../context/ToastContext.jsx'

const STATUS_BADGE = {
  draft: { variant: 'secondary', label: 'Draft' },
  active: { variant: 'success', label: 'Active' },
  scheduled: { variant: 'primary', label: 'Scheduled' },
  completed: { variant: 'accent', label: 'Completed' },
}

export function CampaignTable({ campaigns, onEdit }) {
  const { deleteCampaign } = useCampaigns()
  const { toast } = useToast()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [deleteId, setDeleteId] = useState(null)

  const filtered = useMemo(() => {
    return campaigns.filter((c) => {
      const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
        (c.subject || '').toLowerCase().includes(search.toLowerCase())
      const matchesStatus = statusFilter === 'all' || c.status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [campaigns, search, statusFilter])

  const calculateROI = (c) => {
    const sent = c.sent_count || 0
    const clicked = c.click_count || 0
    if (sent === 0) return '—'
    const roi = ((clicked * 2.5) / (sent * 0.01) - 1) * 100
    return roi > 0 ? `+${roi.toFixed(0)}%` : `${roi.toFixed(0)}%`
  }

  const handleDelete = async () => {
    try {
      await deleteCampaign.mutateAsync(deleteId)
      toast.success('Campaign deleted')
    } catch {
      toast.error('Failed to delete campaign')
    }
  }

  return (
    <>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
        <Card>
          <CardHeader>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ background: 'rgba(59,79,248,0.1)', borderRadius: 'var(--radius)', padding: '0.5rem' }}>
                  <ListFilter size={16} style={{ color: 'var(--color-primary)' }} />
                </div>
                <div>
                  <CardTitle className="card-title-sm">Campaign Overview</CardTitle>
                  <CardDescription>{filtered.length} of {campaigns.length} campaigns</CardDescription>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <div style={{ position: 'relative' }}>
                  <Search size={14} style={{ position: 'absolute', left: '0.625rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-muted-foreground)' }} />
                  <Input placeholder="Search campaigns..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ paddingLeft: '2rem', width: '14rem' }} />
                </div>
                <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ width: '9rem' }}>
                  <option value="all">All Status</option>
                  <option value="draft">Draft</option>
                  <option value="active">Active</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="completed">Completed</option>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent style={{ padding: 0 }}>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th style={{ paddingLeft: '1.5rem', width: '17.5rem' }}>Campaign</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'center' }}><div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.375rem' }}><Mail size={14} /> Sent</div></th>
                    <th style={{ textAlign: 'center' }}><div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.375rem' }}><Eye size={14} /> Opens</div></th>
                    <th style={{ textAlign: 'center' }}><div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.375rem' }}><MousePointer size={14} /> Clicks</div></th>
                    <th style={{ textAlign: 'center' }}>CTR</th>
                    <th style={{ textAlign: 'center' }}>ROI</th>
                    <th style={{ textAlign: 'right', paddingRight: '1.5rem' }}>Created</th>
                    <th style={{ textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr><td colSpan={9} style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-muted-foreground)' }}>
                      {campaigns.length === 0 ? 'No campaigns yet.' : 'No campaigns match your filters.'}
                    </td></tr>
                  ) : filtered.map((c) => {
                    const sent = c.sent_count || 0
                    const opened = c.open_count || 0
                    const clicked = c.click_count || 0
                    const ctr = opened > 0 ? ((clicked / opened) * 100).toFixed(1) : '0.0'
                    const roi = calculateROI(c)
                    const badge = STATUS_BADGE[c.status] || STATUS_BADGE.draft
                    return (
                      <tr key={c.id}>
                        <td style={{ paddingLeft: '1.5rem' }}>
                          <div>
                            <p style={{ fontWeight: '500' }}>{c.name}</p>
                            {c.subject && <p style={{ fontSize: '0.8125rem', color: 'var(--color-muted-foreground)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '16rem' }}>{c.subject}</p>}
                          </div>
                        </td>
                        <td><Badge variant={badge.variant}>{badge.label}</Badge></td>
                        <td style={{ textAlign: 'center', fontWeight: '500' }}>{sent.toLocaleString()}</td>
                        <td style={{ textAlign: 'center' }}>
                          <span style={{ fontWeight: '500' }}>{opened.toLocaleString()}</span>
                          {sent > 0 && <span style={{ fontSize: '0.8125rem', color: 'var(--color-muted-foreground)', marginLeft: '0.25rem' }}>({((opened/sent)*100).toFixed(1)}%)</span>}
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <span style={{ fontWeight: '500' }}>{clicked.toLocaleString()}</span>
                          {sent > 0 && <span style={{ fontSize: '0.8125rem', color: 'var(--color-muted-foreground)', marginLeft: '0.25rem' }}>({((clicked/sent)*100).toFixed(1)}%)</span>}
                        </td>
                        <td style={{ textAlign: 'center', fontWeight: '500' }}>{ctr}%</td>
                        <td style={{ textAlign: 'center', fontWeight: '500', color: roi.startsWith('+') ? 'var(--color-success)' : roi === '—' ? 'var(--color-muted-foreground)' : 'var(--color-destructive)' }}>{roi}</td>
                        <td style={{ textAlign: 'right', paddingRight: '1.5rem', color: 'var(--color-muted-foreground)' }}>{format(new Date(c.created_at), 'MMM d, yyyy')}</td>
                        <td style={{ textAlign: 'center' }}>
                          <SimpleDropdown
                            trigger={
                              <button className="btn btn-ghost btn-icon btn-sm">
                                <MoreHorizontal size={16} />
                              </button>
                            }
                          >
                            <button className="dropdown-item" onClick={() => onEdit?.(c)}>
                              <Pencil size={14} /> Edit
                            </button>
                            <div className="dropdown-separator" />
                            <button className="dropdown-item text-destructive" onClick={() => setDeleteId(c.id)}>
                              <Trash2 size={14} /> Delete
                            </button>
                          </SimpleDropdown>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </motion.div>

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
