import { useState } from 'react'
import { Sidebar } from '../layout/Sidebar.jsx'
import { TopHeader } from '../layout/TopHeader.jsx'
import { useCampaigns } from '../../hooks/useCampaigns.js'

export function CampaignsLayout({ children, title, subtitle, showCreateButton = true, onCreateClick }) {
  const { campaigns } = useCampaigns()
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)

  const campaignCounts = {
    draft:     campaigns.filter((c) => c.status === 'draft').length,
    scheduled: campaigns.filter((c) => c.status === 'scheduled').length,
    active:    campaigns.filter((c) => c.status === 'active').length,
    completed: campaigns.filter((c) => c.status === 'completed').length,
  }

  return (
    <div className="campaigns-layout">
      {mobileSidebarOpen && (
        <div className="sidebar-backdrop" onClick={() => setMobileSidebarOpen(false)} />
      )}

      <Sidebar
        campaignCounts={campaignCounts}
        mobileOpen={mobileSidebarOpen}
        onMobileClose={() => setMobileSidebarOpen(false)}
      />

      <div className="campaigns-main">
        <TopHeader
          title={title}
          subtitle={subtitle}
          showCreateButton={showCreateButton}
          onCreateClick={onCreateClick}
          onMobileMenuOpen={() => setMobileSidebarOpen(true)}
        />
        <main className="campaigns-page-content">{children}</main>
      </div>
    </div>
  )
}
