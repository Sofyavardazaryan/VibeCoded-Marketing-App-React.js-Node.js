import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Zap, Plus, Upload, UserPlus } from 'lucide-react'
import { Button } from '../components/ui/Button.jsx'
import { Skeleton } from '../components/ui/Skeleton.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useCampaigns } from '../hooks/useCampaigns.js'
import { useSubscribers } from '../hooks/useSubscribers.js'
import { CampaignsLayout } from '../components/campaigns/CampaignsLayout.jsx'
import { DashboardStats } from '../components/dashboard/DashboardStats.jsx'
import { CampaignList } from '../components/dashboard/CampaignList.jsx'
import { SubscriberList } from '../components/dashboard/SubscriberList.jsx'
import { AnalyticsCharts } from '../components/dashboard/AnalyticsCharts.jsx'
import { CampaignDialog } from '../components/dashboard/CampaignDialog.jsx'
import { SubscriberDialog } from '../components/dashboard/SubscriberDialog.jsx'
import { CSVImportDialog } from '../components/dashboard/CSVImportDialog.jsx'
import { CreateCampaignWizard } from '../components/campaigns/CreateCampaignWizard.jsx'

export default function Dashboard() {
  const navigate = useNavigate()
  const { user, loading: authLoading } = useAuth()
  const { campaigns, isLoading: campaignsLoading } = useCampaigns()
  const { subscribers, isLoading: subscribersLoading } = useSubscribers()

  const [createCampaignOpen, setCreateCampaignOpen] = useState(false)
  const [editingCampaign, setEditingCampaign] = useState(null)
  const [campaignDialogOpen, setCampaignDialogOpen] = useState(false)
  const [editingSubscriber, setEditingSubscriber] = useState(null)
  const [subscriberDialogOpen, setSubscriberDialogOpen] = useState(false)
  const [csvDialogOpen, setCsvDialogOpen] = useState(false)

  useEffect(() => {
    if (!authLoading && !user) navigate('/auth')
  }, [user, authLoading, navigate])

  if (authLoading) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--color-background)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <Zap size={32} style={{ color: 'var(--color-primary)', animation: 'pulse 2s cubic-bezier(0.4,0,0.6,1) infinite', margin: '0 auto 1rem' }} />
          <p style={{ color: 'var(--color-muted-foreground)' }}>Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) return null

  const isLoading = campaignsLoading || subscribersLoading

  return (
    <CampaignsLayout
      title="Dashboard"
      subtitle="Manage your campaigns and subscribers from one place."
      showCreateButton
      onCreateClick={() => setCreateCampaignOpen(true)}
    >
      {isLoading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
            {[...Array(4)].map((_, i) => <Skeleton key={i} style={{ height: '6rem', borderRadius: 'var(--radius)' }} />)}
          </div>
          <Skeleton style={{ height: '16rem', borderRadius: 'var(--radius)' }} />
          <Skeleton style={{ height: '16rem', borderRadius: 'var(--radius)' }} />
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <DashboardStats campaigns={campaigns} subscribers={subscribers} />
          </motion.div>

          {/* Quick Actions */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <Button size="sm" onClick={() => setCreateCampaignOpen(true)} style={{ gap: '0.375rem' }}>
                <Plus size={14} /> New Campaign
              </Button>
              <Button variant="outline" size="sm" onClick={() => setSubscriberDialogOpen(true)} style={{ gap: '0.375rem' }}>
                <UserPlus size={14} /> Add Subscriber
              </Button>
              <Button variant="outline" size="sm" onClick={() => setCsvDialogOpen(true)} style={{ gap: '0.375rem' }}>
                <Upload size={14} /> Import CSV
              </Button>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <AnalyticsCharts campaigns={campaigns} subscribers={subscribers} />
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
            <div className="dashboard-lists-grid">
              <CampaignList
                campaigns={campaigns}
                onEdit={(c) => { setEditingCampaign(c); setCampaignDialogOpen(true) }}
              />
              <SubscriberList
                subscribers={subscribers}
                onEdit={(s) => { setEditingSubscriber(s); setSubscriberDialogOpen(true) }}
              />
            </div>
          </motion.div>
        </div>
      )}

      <CreateCampaignWizard open={createCampaignOpen} onOpenChange={setCreateCampaignOpen} />
      <CampaignDialog
        open={campaignDialogOpen}
        onClose={() => { setCampaignDialogOpen(false); setEditingCampaign(null) }}
        campaign={editingCampaign}
      />
      <SubscriberDialog
        open={subscriberDialogOpen}
        onClose={() => { setSubscriberDialogOpen(false); setEditingSubscriber(null) }}
        subscriber={editingSubscriber}
      />
      <CSVImportDialog open={csvDialogOpen} onClose={() => setCsvDialogOpen(false)} />
    </CampaignsLayout>
  )
}
