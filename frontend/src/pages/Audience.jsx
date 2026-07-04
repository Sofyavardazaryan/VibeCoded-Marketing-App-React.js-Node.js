import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Zap } from 'lucide-react'
import { useAuth } from '../hooks/useAuth.js'
import { CampaignsLayout } from '../components/campaigns/CampaignsLayout.jsx'
import { AudienceSegmentsList } from '../components/audience/AudienceSegmentsList.jsx'

export default function Audience() {
  const navigate = useNavigate()
  const { user, loading: authLoading } = useAuth()

  useEffect(() => {
    if (!authLoading && !user) navigate('/auth')
  }, [user, authLoading, navigate])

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

  return (
    <CampaignsLayout
      title="Audience Targeting"
      subtitle="Build, save, and manage advanced audience segments"
      showCreateButton={false}
    >
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <AudienceSegmentsList />
      </motion.div>
    </CampaignsLayout>
  )
}
