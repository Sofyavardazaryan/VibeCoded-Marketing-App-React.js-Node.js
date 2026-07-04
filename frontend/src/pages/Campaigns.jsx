import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Zap, LayoutDashboard, Mail, Calendar, Users, Upload, UserPlus, FileText, Save, X } from 'lucide-react'
import { useAuth } from '../hooks/useAuth.js'
import { useCampaigns } from '../hooks/useCampaigns.js'
import { useSubscribers } from '../hooks/useSubscribers.js'
import { useToast } from '../context/ToastContext.jsx'
import { Skeleton } from '../components/ui/Skeleton.jsx'
import { Button } from '../components/ui/Button.jsx'
import { CampaignsLayout } from '../components/campaigns/CampaignsLayout.jsx'
import { CampaignOverviewCards } from '../components/campaigns/CampaignOverviewCards.jsx'
import { CampaignStatusCards } from '../components/campaigns/CampaignStatusCards.jsx'
import { CreateCampaignWizard } from '../components/campaigns/CreateCampaignWizard.jsx'
import { EmailEditorPreview } from '../components/campaigns/EmailEditorPreview.jsx'
import { AutomationPanel } from '../components/campaigns/AutomationPanel.jsx'
import { SchedulingPanel } from '../components/campaigns/SchedulingPanel.jsx'
import { CampaignTable } from '../components/analytics/CampaignTable.jsx'
import { SubscriberList } from '../components/dashboard/SubscriberList.jsx'
import { CampaignDialog } from '../components/dashboard/CampaignDialog.jsx'
import { SubscriberDialog } from '../components/dashboard/SubscriberDialog.jsx'
import { CSVImportDialog } from '../components/dashboard/CSVImportDialog.jsx'

function getTabFromPath(pathname) {
  if (pathname === '/campaigns' || pathname === '/campaigns/') return 'overview'
  if (pathname === '/campaigns/list') return 'campaigns'
  if (pathname === '/campaigns/subscribers') return 'subscribers'
  if (pathname === '/campaigns/editor') return 'editor'
  if (pathname.startsWith('/campaigns/automation')) return 'automation'
  if (pathname === '/campaigns/scheduling') return 'scheduling'
  return 'overview'
}

const tabs = [
  { value: 'overview', label: 'Overview', icon: LayoutDashboard },
  { value: 'campaigns', label: 'All Campaigns', icon: Mail },
  { value: 'subscribers', label: 'Subscribers', icon: Users },
  { value: 'editor', label: 'Email Editor', icon: FileText },
  { value: 'automation', label: 'Automation', icon: Zap },
  { value: 'scheduling', label: 'Scheduling', icon: Calendar },
]

export default function Campaigns() {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const { user, loading: authLoading } = useAuth()
  const { campaigns, isLoading: campaignsLoading, createCampaign } = useCampaigns()
  const { subscribers, isLoading: subscribersLoading } = useSubscribers()
  const { toast } = useToast()

  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [wizardPreset, setWizardPreset] = useState(null)
  const [activeTab, setActiveTab] = useState(() => getTabFromPath(location.pathname))

  const [editorSubject, setEditorSubject] = useState('')
  const [editorContent, setEditorContent] = useState('')
  const [savingDraft, setSavingDraft] = useState(false)

  const [editingCampaign, setEditingCampaign] = useState(null)
  const [campaignDialogOpen, setCampaignDialogOpen] = useState(false)
  const [editingSubscriber, setEditingSubscriber] = useState(null)
  const [subscriberDialogOpen, setSubscriberDialogOpen] = useState(false)
  const [csvDialogOpen, setCsvDialogOpen] = useState(false)

  const statusFilter = searchParams.get('status')

  useEffect(() => {
    if (!authLoading && !user) navigate('/auth')
  }, [user, authLoading, navigate])

  useEffect(() => {
    setActiveTab(getTabFromPath(location.pathname))
  }, [location.pathname])

  const handleSaveDraft = async () => {
    setSavingDraft(true)
    try {
      await createCampaign.mutateAsync({
        name: editorSubject || 'Untitled Draft',
        subject: editorSubject,
        content: editorContent,
        status: 'draft',
      })
      toast.success('Draft saved')
    } catch (err) {
      toast.error('Failed to save draft', err.message)
    } finally {
      setSavingDraft(false)
    }
  }

  if (authLoading) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--color-background)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <Zap size={32} style={{ color: 'var(--color-primary)', margin: '0 auto 1rem' }} />
          <p style={{ color: 'var(--color-muted-foreground)' }}>Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) return null

  const isLoading = campaignsLoading || subscribersLoading
  const displayedCampaigns = statusFilter ? campaigns.filter((c) => c.status === statusFilter) : campaigns

  return (
    <CampaignsLayout
      title="Email Campaigns"
      subtitle="Create, schedule, and automate your email marketing"
      showCreateButton
      onCreateClick={() => { setWizardPreset(null); setCreateDialogOpen(true) }}
    >
      {isLoading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
            {[...Array(6)].map((_, i) => <Skeleton key={i} style={{ height: '7rem', borderRadius: 'var(--radius)' }} />)}
          </div>
          <Skeleton style={{ height: '20rem', borderRadius: 'var(--radius)' }} />
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Tab list */}
          <div className="tabs-list" style={{ height: 'auto', padding: '0.25rem' }}>
            {tabs.map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                className={`tabs-trigger ${activeTab === value ? 'active' : ''}`}
                onClick={() => setActiveTab(value)}
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
              >
                <Icon size={16} /> {label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          {activeTab === 'overview' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <CampaignOverviewCards campaigns={campaigns} subscribers={subscribers} />
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                <CampaignStatusCards campaigns={campaigns} />
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <CampaignTable
                  campaigns={displayedCampaigns}
                  onEdit={(c) => { setEditingCampaign(c); setCampaignDialogOpen(true) }}
                />
              </motion.div>
            </div>
          )}

          {activeTab === 'campaigns' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <CampaignTable
                campaigns={displayedCampaigns}
                onEdit={(c) => { setEditingCampaign(c); setCampaignDialogOpen(true) }}
              />
            </motion.div>
          )}

          {activeTab === 'subscribers' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                <Button variant="outline" size="sm" onClick={() => setCsvDialogOpen(true)} style={{ gap: '0.375rem' }}>
                  <Upload size={14} /> Import CSV
                </Button>
                <Button size="sm" onClick={() => setSubscriberDialogOpen(true)} style={{ gap: '0.375rem' }}>
                  <UserPlus size={14} /> Add Subscriber
                </Button>
              </div>
              <SubscriberList
                subscribers={subscribers}
                onEdit={(s) => { setEditingSubscriber(s); setSubscriberDialogOpen(true) }}
              />
            </motion.div>
          )}

          {activeTab === 'editor' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <EmailEditorPreview
                subject={editorSubject}
                content={editorContent}
                onSubjectChange={setEditorSubject}
                onContentChange={setEditorContent}
              />
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <Button variant="outline" size="sm" onClick={() => { setEditorSubject(''); setEditorContent('') }} style={{ gap: '0.375rem' }}>
                  <X size={14} /> Clear
                </Button>
                <Button variant="outline" size="sm" onClick={handleSaveDraft} disabled={savingDraft} style={{ gap: '0.375rem' }}>
                  <Save size={14} /> {savingDraft ? 'Saving...' : 'Save as Draft'}
                </Button>
                <Button size="sm" onClick={() => setCreateDialogOpen(true)} style={{ gap: '0.375rem' }}>
                  <Mail size={14} /> Create Campaign
                </Button>
              </div>
            </motion.div>
          )}

          {activeTab === 'automation' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <AutomationPanel onCreateAutomation={() => setCreateDialogOpen(true)} />
            </motion.div>
          )}

          {activeTab === 'scheduling' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <SchedulingPanel
                campaigns={campaigns}
                onCreateClick={(preset) => { setWizardPreset(preset || null); setCreateDialogOpen(true) }}
              />
            </motion.div>
          )}
        </div>
      )}

      <CreateCampaignWizard
        open={createDialogOpen}
        onOpenChange={(v) => { setCreateDialogOpen(v); if (!v) setWizardPreset(null) }}
        preset={wizardPreset}
      />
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
