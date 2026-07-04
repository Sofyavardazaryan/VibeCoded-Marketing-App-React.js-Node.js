import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { FileText, Clock, PlayCircle, CheckCircle, ChevronRight } from 'lucide-react'
import { format } from 'date-fns'
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card.jsx'
import { Badge } from '../ui/Badge.jsx'

const statusConfig = [
  { status: 'draft', label: 'Drafts', icon: FileText, color: 'var(--color-muted-foreground)', bg: 'rgba(240,241,245,0.5)', border: 'var(--color-border)' },
  { status: 'scheduled', label: 'Scheduled', icon: Clock, color: 'var(--color-primary)', bg: 'rgba(59,79,248,0.05)', border: 'rgba(59,79,248,0.2)' },
  { status: 'active', label: 'Active', icon: PlayCircle, color: 'var(--color-success)', bg: 'rgba(22,163,74,0.05)', border: 'rgba(22,163,74,0.2)' },
  { status: 'completed', label: 'Completed', icon: CheckCircle, color: 'var(--color-accent)', bg: 'rgba(249,115,22,0.05)', border: 'rgba(249,115,22,0.2)' },
]

export function CampaignStatusCards({ campaigns }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(14rem, 1fr))', gap: '1rem' }}>
      {statusConfig.map((config, index) => {
        const statusCampaigns = campaigns.filter((c) => c.status === config.status)
        const recentCampaigns = statusCampaigns.slice(0, 3)

        return (
          <motion.div key={config.status} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + index * 0.05 }}>
            <Card style={{ background: config.bg, border: `1px solid ${config.border}`, height: '100%' }}>
              <CardHeader>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <config.icon size={18} style={{ color: config.color }} />
                    <CardTitle className="card-title-sm">{config.label}</CardTitle>
                  </div>
                  <Badge variant="secondary">{statusCampaigns.length}</Badge>
                </div>
              </CardHeader>
              <CardContent style={{ paddingTop: 0 }}>
                {recentCampaigns.length === 0 ? (
                  <p style={{ fontSize: '0.875rem', color: 'var(--color-muted-foreground)', textAlign: 'center', padding: '1rem 0' }}>
                    No {config.label.toLowerCase()} campaigns
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {recentCampaigns.map((campaign) => (
                      <div key={campaign.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.5rem 0.625rem', borderRadius: 'var(--radius)', background: 'rgba(255,255,255,0.5)', transition: 'background 0.1s' }}>
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <p style={{ fontSize: '0.875rem', fontWeight: '500', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{campaign.name}</p>
                          <p style={{ fontSize: '0.75rem', color: 'var(--color-muted-foreground)' }}>{format(new Date(campaign.created_at), 'MMM d')}</p>
                        </div>
                        <ChevronRight size={14} style={{ color: 'var(--color-muted-foreground)', flexShrink: 0 }} />
                      </div>
                    ))}
                    {statusCampaigns.length > 3 && (
                      <Link to={`/campaigns?status=${config.status}`} style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--color-primary)', paddingTop: '0.5rem', textDecoration: 'underline' }}>
                        View all {statusCampaigns.length} campaigns
                      </Link>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )
      })}
    </div>
  )
}
