import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Mail, Users, BarChart3, Settings,
  Send, Clock, FileText, CheckCircle, PlayCircle, Target, Menu, X, Home, Zap,
} from 'lucide-react'
import { Badge } from '../ui/Badge.jsx'
import { LogoMark } from '../ui/Logo.jsx'
import { useAuth } from '../../hooks/useAuth.js'

const mainNavItems = [
  { title: 'Dashboard', url: '/dashboard', icon: Home },
  { title: 'Overview', url: '/campaigns', icon: LayoutDashboard },
  { title: 'All Campaigns', url: '/campaigns/list', icon: Mail },
  { title: 'Subscribers', url: '/campaigns/subscribers', icon: Users },
  { title: 'Audiences', url: '/audience', icon: Target },
  { title: 'Analytics', url: '/analytics', icon: BarChart3 },
]

const campaignStatusItems = [
  { title: 'Drafts', url: '/campaigns?status=draft', icon: FileText, key: 'draft' },
  { title: 'Scheduled', url: '/campaigns?status=scheduled', icon: Clock, key: 'scheduled' },
  { title: 'Active', url: '/campaigns?status=active', icon: PlayCircle, key: 'active' },
  { title: 'Completed', url: '/campaigns?status=completed', icon: CheckCircle, key: 'completed' },
]

const automationItems = [
  { title: 'Drip Campaigns', url: '/campaigns/automation', icon: Send },
  { title: 'Triggers', url: '/campaigns/automation', icon: Zap },
]

export function Sidebar({ campaignCounts = {}, mobileOpen = false, onMobileClose }) {
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(false)
  const { user } = useAuth()

  const isActive = (url) => {
    if (url.includes('?')) {
      const [path, query] = url.split('?')
      return location.pathname === path && location.search.includes(query.split('=')[1])
    }
    return location.pathname === url
  }

  const handleNavClick = () => {
    if (onMobileClose) onMobileClose()
  }

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
      <div className="sidebar-header">
        <Link to="/" className="sidebar-logo" onClick={handleNavClick}>
          <div className="sidebar-logo-icon"><LogoMark /></div>
          {!collapsed && (
            <span className="sidebar-wordmark">
              <span className="sidebar-wordmark-light">Market</span>
              <span className="sidebar-wordmark-bold">Flow</span>
            </span>
          )}
        </Link>
        <button
          className="btn btn-ghost btn-icon btn-sm"
          style={{ marginLeft: 'auto', flexShrink: 0 }}
          onClick={() => {
            if (window.innerWidth < 1024) {
              if (onMobileClose) onMobileClose()
            } else {
              setCollapsed((c) => !c)
            }
          }}
          title={collapsed ? 'Expand' : 'Collapse'}
        >
          {mobileOpen ? <X size={16} /> : collapsed ? <Menu size={16} /> : <X size={16} />}
        </button>
      </div>

      <div className="sidebar-content">
        <div className="sidebar-group">
          {!collapsed && <div className="sidebar-group-label">Main</div>}
          <ul className="sidebar-menu">
            {mainNavItems.map((item) => (
              <li key={item.title} className="sidebar-menu-item">
                <Link to={item.url} className={`sidebar-menu-btn ${isActive(item.url) ? 'active' : ''}`} title={item.title} onClick={handleNavClick}>
                  <item.icon size={16} />
                  {!collapsed && <span className="sidebar-label">{item.title}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="sidebar-group">
          {!collapsed && <div className="sidebar-group-label">Campaigns</div>}
          <ul className="sidebar-menu">
            {campaignStatusItems.map((item) => {
              const count = campaignCounts[item.key] || 0
              return (
                <li key={item.title} className="sidebar-menu-item">
                  <Link to={item.url} className={`sidebar-menu-btn ${isActive(item.url) ? 'active' : ''}`} title={item.title} onClick={handleNavClick}>
                    <item.icon size={16} />
                    {!collapsed && <span className="sidebar-label">{item.title}</span>}
                    {!collapsed && count > 0 && (
                      <span className="sidebar-badge"><Badge variant="secondary" style={{ fontSize: '0.6875rem', padding: '0 0.375rem' }}>{count}</Badge></span>
                    )}
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>

        <div className="sidebar-group">
          {!collapsed && <div className="sidebar-group-label">Automation</div>}
          <ul className="sidebar-menu">
            {automationItems.map((item) => (
              <li key={item.title} className="sidebar-menu-item">
                <Link to={item.url} className={`sidebar-menu-btn ${isActive(item.url) ? 'active' : ''}`} title={item.title} onClick={handleNavClick}>
                  <item.icon size={16} />
                  {!collapsed && <span className="sidebar-label">{item.title}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="sidebar-footer">
        {user && !collapsed && (
          <div className="sidebar-user">
            <div className="sidebar-user-avatar">
              {(user.email?.[0] || 'U').toUpperCase()}
            </div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user.email?.split('@')[0]}</div>
              <div className="sidebar-role-label">Administrator</div>
            </div>
          </div>
        )}
        <ul className="sidebar-menu">
          <li className="sidebar-menu-item">
            <Link to="/campaigns/settings" className="sidebar-menu-btn" title="Settings" onClick={handleNavClick}>
              <Settings size={16} />
              {!collapsed && <span className="sidebar-label">Settings</span>}
            </Link>
          </li>
        </ul>
      </div>
    </aside>
  )
}
