import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Sun, Moon, Menu, X } from 'lucide-react'
import { Logo } from '../ui/Logo.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { useTheme } from '../../context/ThemeContext.jsx'
import { Button } from '../ui/Button.jsx'

export function Header() {
  const { user, signOut } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleSignOut = () => {
    signOut()
    navigate('/')
  }

  return (
    <header className="site-header">
      <Logo />

      {/* Desktop nav */}
      <nav className="site-header-nav">
        <a href="/#features" className="nav-link">Features</a>
        <a href="/#pricing" className="nav-link">Pricing</a>
        <a href="/#about" className="nav-link">About</a>
      </nav>

      {/* Desktop actions */}
      <div className="header-actions site-header-actions">
        <Button variant="ghost" size="icon" onClick={toggleTheme} title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </Button>
        {user ? (
          <>
            <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')}>Dashboard</Button>
            <Button variant="outline" size="sm" onClick={handleSignOut}>Sign Out</Button>
          </>
        ) : (
          <>
            <Button variant="ghost" size="sm" onClick={() => navigate('/auth')}>Sign In</Button>
            <Button size="sm" onClick={() => navigate('/auth')}>Get Started</Button>
          </>
        )}
      </div>

      {/* Mobile: theme toggle + hamburger */}
      <div className="site-header-mobile-actions">
        <Button variant="ghost" size="icon" onClick={toggleTheme}>
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </Button>
        <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen((o) => !o)}>
          {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
        </Button>
      </div>

      {/* Mobile menu dropdown */}
      {mobileMenuOpen && (
        <div className="site-header-mobile-menu">
          <a href="/#features" className="mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>Features</a>
          <a href="/#pricing" className="mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>Pricing</a>
          <a href="/#about" className="mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>About</a>
          <div className="mobile-nav-divider" />
          {user ? (
            <>
              <button className="mobile-nav-link" onClick={() => { navigate('/dashboard'); setMobileMenuOpen(false) }}>Dashboard</button>
              <button className="mobile-nav-link" onClick={() => { handleSignOut(); setMobileMenuOpen(false) }}>Sign Out</button>
            </>
          ) : (
            <>
              <button className="mobile-nav-link" onClick={() => { navigate('/auth'); setMobileMenuOpen(false) }}>Sign In</button>
              <button className="mobile-nav-link mobile-nav-cta" onClick={() => { navigate('/auth'); setMobileMenuOpen(false) }}>Get Started</button>
            </>
          )}
        </div>
      )}
    </header>
  )
}
