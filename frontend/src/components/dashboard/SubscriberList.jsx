import { useState } from 'react'
import { motion } from 'framer-motion'
import { MoreHorizontal, Pencil, Trash2, Search } from 'lucide-react'
import { Badge } from '../ui/Badge.jsx'
import { getAvatarGradient } from '../ui/Avatar.jsx'
import { Input } from '../ui/Input.jsx'
import { SimpleDropdown } from '../ui/DropdownMenu.jsx'
import { AlertModal } from '../ui/Modal.jsx'
import { useSubscribers } from '../../hooks/useSubscribers.js'
import { useToast } from '../../context/ToastContext.jsx'

export function SubscriberList({ onEdit }) {
  const { subscribers, isLoading, deleteSubscriber } = useSubscribers()
  const { toast } = useToast()
  const [search, setSearch] = useState('')
  const [deleteId, setDeleteId] = useState(null)

  const filtered = subscribers.filter((s) =>
    s.email.toLowerCase().includes(search.toLowerCase()) ||
    (s.name || '').toLowerCase().includes(search.toLowerCase())
  )

  const handleDelete = async () => {
    try {
      await deleteSubscriber.mutateAsync(deleteId)
      toast.success('Subscriber deleted')
    } catch {
      toast.error('Failed to delete subscriber')
    }
  }

  if (isLoading) {
    return (
      <div className="subscriber-list">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="subscriber-row">
            <div className="skeleton" style={{ width: '2.25rem', height: '2.25rem', borderRadius: '50%' }} />
            <div style={{ flex: 1 }}>
              <div className="skeleton" style={{ height: '0.875rem', width: '50%', marginBottom: '0.375rem' }} />
              <div className="skeleton" style={{ height: '0.75rem', width: '70%' }} />
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <>
      <div className="subscriber-list">
        <div className="campaign-list-header">
          <h3 className="card-title-sm">Subscriber Activity ({filtered.length})</h3>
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
            {subscribers.length === 0 ? 'No subscribers yet.' : 'No subscribers match your search.'}
          </div>
        ) : (
          filtered.map((sub, i) => {
            const initials = (sub.name || sub.email).substring(0, 2).toUpperCase()
            const isActive = sub.status === 'active'
            return (
              <motion.div
                key={sub.id}
                className="subscriber-row"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
              >
                <div
                  className="subscriber-avatar"
                  style={{ background: getAvatarGradient(sub.id) }}
                >
                  {initials}
                </div>
                <div className="subscriber-info">
                  <div className="subscriber-name">{sub.name || sub.email}</div>
                  <div className="subscriber-email">{sub.name ? sub.email : sub.status}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Badge variant={isActive ? 'teal' : 'secondary'}>
                    {isActive ? 'Active' : 'Inactive'}
                  </Badge>
                  <SimpleDropdown
                    trigger={
                      <button className="btn btn-ghost btn-icon btn-sm">
                        <MoreHorizontal size={16} />
                      </button>
                    }
                  >
                    <button className="dropdown-item" onClick={() => onEdit?.(sub)}>
                      <Pencil size={14} /> Edit
                    </button>
                    <div className="dropdown-separator" />
                    <button className="dropdown-item text-destructive" onClick={() => setDeleteId(sub.id)}>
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
        title="Delete Subscriber"
        description="Are you sure? This action cannot be undone."
        onConfirm={handleDelete}
        confirmText="Delete"
      />
    </>
  )
}
