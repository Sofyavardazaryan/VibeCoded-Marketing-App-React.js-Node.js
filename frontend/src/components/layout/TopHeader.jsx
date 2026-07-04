import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Bell, Menu, Plus, Sun, Moon, LogOut, CreditCard } from 'lucide-react'
import { Input } from '../ui/Input.jsx'
import { Button } from '../ui/Button.jsx'
import { Avatar, AvatarFallback } from '../ui/Avatar.jsx'
import { SimpleDropdown } from '../ui/DropdownMenu.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { useTheme } from '../../context/ThemeContext.jsx'
import { useToast } from '../../context/ToastContext.jsx'
import { api } from '../../api/client.js'

function formatDateTime(date) {
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function TopHeader({ title, subtitle, showCreateButton = false, onCreateClick, onMobileMenuOpen }) {
  const { user, signOut } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const { toast } = useToast()
  const [now, setNow] = useState(new Date())
  const [portalLoading, setPortalLoading] = useState(false)

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000)
    return () => clearInterval(id)
  }, [])

  const localPart = (user?.email || '').split('@')[0]
  const userInitials = (localPart || 'U').substring(0, 2).toUpperCase()

  const handleManageSubscription = async () => {
    setPortalLoading(true)
    try {
      const data = await api.post('/api/stripe/portal', {})
      if (data?.url) window.open(data.url, '_blank')
    } catch (err) {
      toast.error('Error', err.message || 'Failed to open subscription management')
    } finally {
      setPortalLoading(false)
    }
  }

  return (
    <header className="top-header">
      <button
        className="top-header-hamburger"
        onClick={() => onMobileMenuOpen?.()}
        title="Open menu"
      >
        <Menu size={20} />
      </button>

      {(title || subtitle) && (
        <div className="top-header-left">
          {title && <span className="top-header-title">{title}</span>}
          {subtitle && <span className="top-header-subtitle">{subtitle}</span>}
        </div>
      )}

      <div className="top-header-center">
        <div className="top-header-search">
          <Input
            search
            placeholder="Search campaigns, subscribers..."
            aria-label="Search"
            style={{ width: '100%' }}
          />
        </div>

        <span className="top-header-datetime">{formatDateTime(now)}</span>

        {showCreateButton && (
          <Button size="sm" onClick={onCreateClick} style={{ gap: '0.375rem', flexShrink: 0 }}>
            <Plus size={15} />
            <span>New Campaign</span>
          </Button>
        )}

        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </Button>

        <button className="top-header-bell" aria-label="Notifications">
          <Bell size={17} aria-hidden="true" />
          <span className="top-header-bell-dot" aria-hidden="true" />
        </button>

        <SimpleDropdown
          trigger={
            <button type="button" className="btn btn-ghost btn-icon" style={{ borderRadius: '50%' }}>
              <Avatar size="sm" gradientId={user?.id}>
                <AvatarFallback>{userInitials}</AvatarFallback>
              </Avatar>
            </button>
          }
        >
          <div className="dropdown-label">{user?.email}</div>
          <div className="dropdown-separator" />
          <Link to="/dashboard" className="dropdown-item">Dashboard</Link>
          <button
            className="dropdown-item"
            onClick={handleManageSubscription}
            disabled={portalLoading}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <CreditCard size={14} /> {portalLoading ? 'Loading...' : 'Manage Subscription'}
          </button>
          <button
            className="dropdown-item"
            onClick={signOut}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <LogOut size={14} /> Sign Out
          </button>
        </SimpleDropdown>
      </div>
    </header>
  )
}
