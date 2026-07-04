# MarketFlow × Vision Design Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Apply the Vision Figma dashboard design onto the existing MarketFlow frontend across three independently-shippable phases: design tokens, layout chrome, and dashboard panels.

**Architecture:** Phase 1 lays down CSS custom property tokens and updates four UI kit atoms (Badge, Button, Input, Avatar). Phase 2 extracts the existing `CampaignsLayout` app-header into a standalone `TopHeader` component and tightens the Sidebar. Phase 3 refines DashboardStats, AnalyticsCharts, CampaignList, and SubscriberList to match Figma fidelity.

**Tech Stack:** React 18, Vite, CSS custom properties (no Tailwind), Recharts, Framer Motion, Lucide React

---

## File Map

| File | Role | Phase |
|---|---|---|
| `src/css/global.css` | CSS token source of truth | 1 |
| `src/css/ui/badge.css` | Badge variant styles | 1 |
| `src/css/ui/button.css` | Button variant styles | 1 |
| `src/css/ui/input.css` | Input search variant | 1 |
| `src/components/ui/Badge.jsx` | Badge React component | 1 |
| `src/components/ui/Button.jsx` | Button React component — no change needed | 1 |
| `src/components/ui/Input.jsx` | Input + search wrapper | 1 |
| `src/components/ui/Avatar.jsx` | Avatar + gradient helper | 1 |
| `src/components/layout/TopHeader.jsx` | **NEW** — extracted app header | 2 |
| `src/css/layout/top-header.css` | **NEW** — TopHeader styles | 2 |
| `src/css/global.css` | Import top-header.css | 2 |
| `src/components/campaigns/CampaignsLayout.jsx` | Use `<TopHeader>`, remove inline header JSX | 2 |
| `src/components/layout/Sidebar.jsx` | Add role label | 2 |
| `src/css/layout/sidebar.css` | Width 220px, dark bg, role label | 2 |
| `src/components/dashboard/DashboardStats.jsx` | Teal delta chips, goal ring 160px | 3 |
| `src/css/components/dashboard-stats.css` | Hero card dark mode, goal CTA, teal-delta | 3 |
| `src/components/dashboard/AnalyticsCharts.jsx` | Period toggle, custom tooltip, 3rd series | 3 |
| `src/components/dashboard/CampaignList.jsx` | Checkbox col, status map, Detail btn | 3 |
| `src/css/components/campaign-list.css` | Row hover dark mode | 3 |
| `src/components/dashboard/SubscriberList.jsx` | Gradient avatars, teal badge, title | 3 |
| `src/css/components/subscriber-list.css` | Avatar 36px, row layout | 3 |

---

## Phase 1 — Foundation: Tokens & Atoms

---

### Task 1: CSS Tokens

**Files:**
- Modify: `frontend/src/css/global.css`

- [ ] **Step 1: Add new tokens to `:root` in `global.css`**

Find the existing `:root` block that contains `--brand-primary: #c0392b;`. Add these lines right after `--radius: 0.875rem;`:

```css
  --brand-teal:        #00d4a0;
  --color-hero-card:   #1c1c24;
  --color-teal-muted:  rgba(0, 212, 160, 0.12);
  --chart-teal:        #00d4a0;
  --shadow-hero:       0 8px 32px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.06);
  --shadow-teal-glow:  0 0 32px -8px rgba(0,212,160,0.25);
```

Also change `--radius: 0.875rem;` to `--radius: 0.75rem;`.

- [ ] **Step 2: Update dark mode tokens in `[data-theme="dark"]`**

In the `[data-theme="dark"]` block, change:
```css
  --color-background:  #0f0f13;   /* → #0c0c10 */
  --color-card:        #18181d;   /* → #16161e */
```

- [ ] **Step 3: Commit**

```bash
git add frontend/src/css/global.css
git commit -m "feat(tokens): add teal, hero-card, shadow tokens; tighten radius to 0.75rem"
```

---

### Task 2: Badge teal variant

**Files:**
- Modify: `frontend/src/css/ui/badge.css`

The `Badge.jsx` component already dynamically maps `variant` → `badge-${variant}` class, so no JSX change is needed.

- [ ] **Step 1: Add `.badge-teal` to `badge.css`**

Append after the last existing variant (`.badge-warning`):

```css
.badge-teal {
  background: var(--color-teal-muted);
  color: var(--brand-teal);
  border-color: rgba(0, 212, 160, 0.25);
}
```

- [ ] **Step 2: Verify badge renders correctly**

Open `frontend/src/components/ui/Badge.jsx` — confirm it reads:
```jsx
export function Badge({ children, variant = 'default', className = '' }) {
  return (
    <span className={`badge badge-${variant} ${className}`.trim()}>
      {children}
    </span>
  )
}
```
No change needed. `<Badge variant="teal">Active</Badge>` will now work.

- [ ] **Step 3: Commit**

```bash
git add frontend/src/css/ui/badge.css
git commit -m "feat(badge): add teal variant"
```

---

### Task 3: Button teal variant

**Files:**
- Modify: `frontend/src/css/ui/button.css`

The `Button.jsx` already maps `variant` → `btn-${variant}` class, so no JSX change is needed.

- [ ] **Step 1: Add `.btn-teal` to `button.css`**

Find the Variants section. After `.btn-ghost { ... }`, append:

```css
.btn-teal {
  background: var(--brand-teal);
  color: #0c0c10;
  border-color: var(--brand-teal);
}

.btn-teal:hover:not(:disabled) {
  opacity: 0.88;
}
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/css/ui/button.css
git commit -m "feat(button): add teal variant"
```

---

### Task 4: Input search variant

**Files:**
- Modify: `frontend/src/components/ui/Input.jsx`
- Modify: `frontend/src/css/ui/input.css`

- [ ] **Step 1: Update `Input.jsx` to support `search` prop**

Replace the entire file with:

```jsx
import { Search } from 'lucide-react'

export function Input({ className = '', search = false, ...props }) {
  if (search) {
    return (
      <div className={`input-search-wrapper ${className}`.trim()}>
        <Search size={15} className="input-search-icon" />
        <input className="input input-search" {...props} />
      </div>
    )
  }
  return <input className={`input ${className}`.trim()} {...props} />
}

export function Textarea({ className = '', ...props }) {
  return <textarea className={`textarea ${className}`.trim()} {...props} />
}

export function Label({ children, className = '', ...props }) {
  return <label className={`label ${className}`.trim()} {...props}>{children}</label>
}
```

- [ ] **Step 2: Add search styles to `input.css`**

Append to `input.css`:

```css
.input-search-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.input-search-icon {
  position: absolute;
  left: 0.875rem;
  color: var(--color-muted-foreground);
  pointer-events: none;
  flex-shrink: 0;
}

.input-search {
  border-radius: 9999px;
  background: var(--color-muted);
  border-color: transparent;
  padding-left: 2.25rem;
  height: 2.125rem;
  font-size: 0.8125rem;
}

.input-search:focus {
  border-color: var(--color-ring);
  background: var(--color-card);
}
```

- [ ] **Step 3: Commit**

```bash
git add frontend/src/components/ui/Input.jsx frontend/src/css/ui/input.css
git commit -m "feat(input): add search pill variant with icon slot"
```

---

### Task 5: Avatar gradient generation

**Files:**
- Modify: `frontend/src/components/ui/Avatar.jsx`

- [ ] **Step 1: Add `getAvatarGradient` helper and update `Avatar`**

Replace the entire `Avatar.jsx` with:

```jsx
export function getAvatarGradient(id) {
  let hash = 0
  const str = String(id || '')
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash)
  }
  const h1 = Math.abs(hash) % 360
  const h2 = (h1 + 60) % 360
  return `linear-gradient(135deg, hsl(${h1},60%,52%) 0%, hsl(${h2},60%,52%) 100%)`
}

export function Avatar({ children, size = 'md', className = '', gradientId, ...props }) {
  const style = gradientId
    ? { background: getAvatarGradient(gradientId), ...props.style }
    : props.style
  return (
    <div
      className={`avatar avatar-${size} ${className}`.trim()}
      style={style}
      {...props}
    >
      {children}
    </div>
  )
}

export function AvatarFallback({ children, className = '' }) {
  return <div className={`avatar-fallback ${className}`.trim()}>{children}</div>
}
```

- [ ] **Step 2: Verify existing Avatar usages still work**

Existing callers pass no `gradientId` so `style` falls through unchanged. The `AvatarFallback` component is unchanged. No callers break.

- [ ] **Step 3: Commit**

```bash
git add frontend/src/components/ui/Avatar.jsx
git commit -m "feat(avatar): add getAvatarGradient helper and gradientId prop"
```

---

## Phase 2 — Layout Chrome: TopHeader & Sidebar

---

### Task 6: Create TopHeader component

**Files:**
- Create: `frontend/src/components/layout/TopHeader.jsx`
- Create: `frontend/src/css/layout/top-header.css`
- Modify: `frontend/src/css/global.css`

- [ ] **Step 1: Create `top-header.css`**

Create `frontend/src/css/layout/top-header.css`:

```css
.top-header {
  height: 56px;
  display: flex;
  align-items: center;
  padding: 0 1.5rem;
  gap: 1rem;
  border-bottom: 1px solid var(--color-border);
  background: var(--color-background);
  position: sticky;
  top: 0;
  z-index: 40;
  flex-shrink: 0;
  transition: background-color 0.25s, border-color 0.25s;
}

.top-header-left {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 0.1rem;
  min-width: 0;
}

.top-header-title {
  font-size: 1rem;
  font-weight: 700;
  color: var(--color-foreground);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.top-header-subtitle {
  font-size: 0.75rem;
  color: var(--color-muted-foreground);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.top-header-center {
  flex: 1;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 0.875rem;
}

.top-header-search {
  max-width: 320px;
  width: 100%;
}

.top-header-datetime {
  font-size: 0.8125rem;
  color: var(--color-muted-foreground);
  white-space: nowrap;
  font-weight: 500;
}

.top-header-bell {
  position: relative;
  background: none;
  border: none;
  cursor: pointer;
  color: var(--color-muted-foreground);
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  border-radius: var(--radius);
  transition: background-color 0.12s, color 0.12s;
}

.top-header-bell:hover {
  background: var(--color-muted);
  color: var(--color-foreground);
}

.top-header-bell-dot {
  position: absolute;
  top: 2px;
  right: 2px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--brand-primary);
  border: 1.5px solid var(--color-background);
}

/* Mobile hamburger — hidden on desktop */
.top-header-hamburger {
  display: none;
  align-items: center;
  justify-content: center;
  width: 2.25rem;
  height: 2.25rem;
  border: none;
  background: none;
  cursor: pointer;
  border-radius: calc(var(--radius) - 0.125rem);
  color: var(--color-foreground);
  flex-shrink: 0;
  transition: background-color 0.12s;
}

.top-header-hamburger:hover {
  background: var(--color-muted);
}

[data-theme="dark"] .top-header {
  background: #0d0d12;
  border-bottom-color: rgba(255, 255, 255, 0.07);
}

@media (max-width: 1024px) {
  .top-header-hamburger { display: flex; }
}

@media (max-width: 768px) {
  .top-header { padding: 0 0.875rem; }
  .top-header-search { display: none; }
  .top-header-datetime { display: none; }
}
```

- [ ] **Step 2: Create `TopHeader.jsx`**

Create `frontend/src/components/layout/TopHeader.jsx`:

```jsx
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

  const userInitials = (user?.email || 'U').substring(0, 2).toUpperCase()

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
        onClick={onMobileMenuOpen}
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

        <button className="top-header-bell">
          <Bell size={17} />
          <span className="top-header-bell-dot" />
        </button>

        <SimpleDropdown
          trigger={
            <button className="btn btn-ghost btn-icon" style={{ borderRadius: '50%' }}>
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
```

- [ ] **Step 3: Import `top-header.css` in `global.css`**

In `frontend/src/css/global.css`, after `@import './layout/sidebar.css';`, add:

```css
@import './layout/top-header.css';
```

- [ ] **Step 4: Commit**

```bash
git add frontend/src/components/layout/TopHeader.jsx frontend/src/css/layout/top-header.css frontend/src/css/global.css
git commit -m "feat(layout): create TopHeader component with search, datetime, bell, avatar"
```

---

### Task 7: Wire TopHeader into CampaignsLayout

**Files:**
- Modify: `frontend/src/components/campaigns/CampaignsLayout.jsx`

- [ ] **Step 1: Replace `CampaignsLayout.jsx` contents**

The existing file has an `<header className="app-header">` block with inline logic. Replace the entire file with the version that delegates to `TopHeader`:

```jsx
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
```

- [ ] **Step 2: Verify the app still loads**

Start the dev server:
```bash
cd frontend && npm run dev
```
Navigate to `/dashboard` — the header should appear with title, search bar, date, bell, and avatar. No console errors.

- [ ] **Step 3: Commit**

```bash
git add frontend/src/components/campaigns/CampaignsLayout.jsx
git commit -m "refactor(layout): extract app header into TopHeader component"
```

---

### Task 8: Sidebar role label and CSS tweaks

**Files:**
- Modify: `frontend/src/components/layout/Sidebar.jsx`
- Modify: `frontend/src/css/layout/sidebar.css`

- [ ] **Step 1: Add role label to `Sidebar.jsx`**

In `Sidebar.jsx`, import `useAuth`:

```jsx
import { useAuth } from '../../hooks/useAuth.js'
```

Inside the component function body, add after the existing hooks:

```jsx
const { user } = useAuth()
```

Then, in the JSX, add the role label block immediately after the closing `</Link>` of `sidebar-logo` (before the toggle button):

```jsx
{user && !collapsed && (
  <div className="sidebar-role">
    <span className="sidebar-role-label">Administrator</span>
  </div>
)}
```

The full `sidebar-header` block should look like:

```jsx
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
  {user && !collapsed && (
    <div className="sidebar-role">
      <span className="sidebar-role-label">Administrator</span>
    </div>
  )}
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
```

- [ ] **Step 2: Update `sidebar.css`**

Make three targeted changes:

**a) Change expanded width from `15rem` → `220px`:**
```css
.sidebar {
  width: 220px;   /* was 15rem (240px) */
  ...
}
```

**b) Add role label styles** (append before the `/* Layout helpers */` comment):
```css
.sidebar-role {
  padding: 0 1rem 0.625rem;
}

.sidebar-role-label {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--color-muted-foreground);
}
```

**c) Update dark mode sidebar background** from `#13131a` → `#0d0d12`:
```css
[data-theme="dark"] .sidebar {
  background: #0d0d12;
  border-right-color: rgba(255, 255, 255, 0.07);
}
```

- [ ] **Step 3: Verify sidebar appearance**

Check `/dashboard` in both light and dark mode. The sidebar should show "ADMINISTRATOR" label below the logo. Collapsed state should hide it. Width is slightly narrower than before.

- [ ] **Step 4: Commit**

```bash
git add frontend/src/components/layout/Sidebar.jsx frontend/src/css/layout/sidebar.css
git commit -m "feat(sidebar): add role label, set width 220px, darken dark-mode bg"
```

---

## Phase 3 — Dashboard Panels

---

### Task 9: DashboardStats — teal delta chips + goal ring

**Files:**
- Modify: `frontend/src/components/dashboard/DashboardStats.jsx`

- [ ] **Step 1: Add teal delta chips to hero stat sub-labels**

In `DashboardStats.jsx`, update the two `vision-hero-stat` cards inside the `vision-hero-stats` div. Add a `<span className="teal-delta">` after the sub-label text in each card:

**Total Subscribers card** — change the sub-label from:
```jsx
<div className="vision-hero-stat-sub">All Time</div>
```
to:
```jsx
<div className="vision-hero-stat-sub">
  All Time <span className="teal-delta">↑ +12%</span>
</div>
```

**Emails Sent card** — change:
```jsx
<div className="vision-hero-stat-sub">Total Sent</div>
```
to:
```jsx
<div className="vision-hero-stat-sub">
  Total Sent <span className="teal-delta">↑ +8%</span>
</div>
```

- [ ] **Step 2: Increase goal ring size from 144 → 160**

In the `GoalRing` component inside the same file, change:
```jsx
const size = 144
```
to:
```jsx
const size = 160
```

Also update the wrapper CSS reference — the `.vision-goal-ring-wrapper` in the JSX style should match. The existing CSS sets `width: 144px; height: 144px;` — those will be fixed in the next task via CSS.

- [ ] **Step 3: Commit**

```bash
git add frontend/src/components/dashboard/DashboardStats.jsx
git commit -m "feat(dashboard): teal delta chips on hero stats, goal ring 160px"
```

---

### Task 10: dashboard-stats.css — hero card dark mode, goal CTA, teal-delta

**Files:**
- Modify: `frontend/src/css/components/dashboard-stats.css`

- [ ] **Step 1: Add hero card dark mode styles**

Append to `dashboard-stats.css`:

```css
/* ── Vision hero cards — dark mode ── */
[data-theme="dark"] .vision-hero-stat {
  background: var(--color-hero-card);
  box-shadow: var(--shadow-hero);
  border-color: rgba(255, 255, 255, 0.05);
}

/* ── Goal ring — 160px ── */
.vision-goal-ring-wrapper {
  width: 160px;
  height: 160px;
}

/* ── Goal CTA — dark mode white pill ── */
[data-theme="dark"] .vision-goal-cta {
  background: white;
  color: #0c0c10;
  font-weight: 700;
}

[data-theme="dark"] .vision-goal-cta:hover {
  background: rgba(255, 255, 255, 0.9);
}

/* ── Teal delta chip ── */
.teal-delta {
  display: inline-flex;
  align-items: center;
  gap: 0.2rem;
  font-size: 0.6875rem;
  font-weight: 700;
  color: var(--brand-teal);
  background: var(--color-teal-muted);
  padding: 0.1rem 0.375rem;
  border-radius: 4px;
  margin-left: 0.375rem;
  vertical-align: middle;
}
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/css/components/dashboard-stats.css
git commit -m "feat(dashboard): hero card dark styles, 160px ring, teal-delta chip, white goal CTA"
```

---

### Task 11: AnalyticsCharts — period toggle, custom tooltip, third series

**Files:**
- Modify: `frontend/src/components/dashboard/AnalyticsCharts.jsx`

- [ ] **Step 1: Replace `AnalyticsCharts.jsx` with the full updated version**

```jsx
import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend
} from 'recharts'
import { TrendingUp } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card.jsx'

const PERIODS = [
  { label: 'Weekly',  days: 7  },
  { label: 'Monthly', days: 30 },
  { label: 'Yearly',  days: 365 },
]

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: 'var(--color-card)',
      border: '1px solid var(--color-border)',
      borderLeft: '3px solid var(--chart-teal)',
      borderRadius: 'var(--radius)',
      padding: '0.625rem 0.875rem',
      boxShadow: 'var(--shadow-md)',
      fontSize: '0.8125rem',
      minWidth: '10rem',
    }}>
      <div style={{ fontWeight: 600, marginBottom: '0.375rem', color: 'var(--color-muted-foreground)' }}>
        {label}
      </div>
      {payload.map((entry) => (
        <div key={entry.dataKey} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.2rem' }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: entry.color, flexShrink: 0 }} />
          <span style={{ color: 'var(--color-muted-foreground)' }}>{entry.name}:</span>
          <span style={{ fontWeight: 600, color: 'var(--color-foreground)' }}>{entry.value.toLocaleString()}</span>
        </div>
      ))}
    </div>
  )
}

export function AnalyticsCharts({ campaigns }) {
  const [period, setPeriod] = useState('Monthly')

  const days = PERIODS.find((p) => p.label === period)?.days ?? 30

  const chartData = useMemo(() => {
    const data = []
    const now = new Date()
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now)
      date.setDate(date.getDate() - i)
      const dateStr = days <= 7
        ? date.toLocaleDateString('en-US', { weekday: 'short' })
        : days <= 31
          ? date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
          : date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
      const baseSent   = campaigns.reduce((acc, c) => acc + (c.sent_count   || 0), 0)
      const baseOpened = campaigns.reduce((acc, c) => acc + (c.open_count   || 0), 0)
      const baseClicks = campaigns.reduce((acc, c) => acc + (c.click_count  || 0), 0)
      const v = 0.7 + Math.random() * 0.6
      data.push({
        date: dateStr,
        sent:   Math.round((baseSent   * v) / days) || Math.round(50 * v),
        opens:  Math.round((baseOpened * v) / days) || Math.round(20 * v),
        clicks: Math.round((baseClicks * v) / days) || Math.round(10 * v),
      })
    }
    return data
  }, [campaigns, days])

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
      <Card>
        <CardHeader>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ background: 'rgba(192,57,43,0.1)', borderRadius: 'var(--radius)', padding: '0.5rem' }}>
                <TrendingUp size={16} style={{ color: 'var(--color-primary)' }} />
              </div>
              <div>
                <CardTitle className="card-title-sm">Email Performance</CardTitle>
                <CardDescription>Last {days} days</CardDescription>
              </div>
            </div>

            {/* Period toggle */}
            <div style={{ display: 'flex', gap: '0.25rem', background: 'var(--color-muted)', borderRadius: '9999px', padding: '0.2rem' }}>
              {PERIODS.map(({ label }) => (
                <button
                  key={label}
                  onClick={() => setPeriod(label)}
                  style={{
                    padding: '0.25rem 0.75rem',
                    borderRadius: '9999px',
                    border: 'none',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    transition: 'background 0.15s, color 0.15s',
                    background: period === label ? 'var(--color-card)' : 'transparent',
                    color: period === label ? 'var(--color-foreground)' : 'var(--color-muted-foreground)',
                    boxShadow: period === label ? 'var(--shadow-sm)' : 'none',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="sentGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="var(--chart-1)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="opensGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="var(--chart-2)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="var(--chart-2)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="clicksGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="var(--chart-teal)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="var(--chart-teal)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'var(--color-muted-foreground)' }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--color-muted-foreground)' }} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ paddingTop: 16, fontSize: '0.8125rem' }} />
              <Area type="monotone" dataKey="sent"   name="Sent"   stroke="var(--chart-1)"    strokeWidth={2} fill="url(#sentGrad)" />
              <Area type="monotone" dataKey="opens"  name="Opens"  stroke="var(--chart-2)"    strokeWidth={2} fill="url(#opensGrad)" />
              <Area type="monotone" dataKey="clicks" name="Clicks" stroke="var(--chart-teal)" strokeWidth={2} fill="url(#clicksGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </motion.div>
  )
}
```

- [ ] **Step 2: Verify chart renders**

Start dev server and open `/dashboard`. The chart should have three area series (Sent, Opens, Clicks) and a Weekly/Monthly/Yearly pill toggle in the header. Switching periods should regenerate data.

- [ ] **Step 3: Commit**

```bash
git add frontend/src/components/dashboard/AnalyticsCharts.jsx
git commit -m "feat(charts): period toggle, custom teal tooltip, clicks series"
```

---

### Task 12: CampaignList — checkbox, status map, Detail button

**Files:**
- Modify: `frontend/src/components/dashboard/CampaignList.jsx`

- [ ] **Step 1: Update `STATUS_BADGE` map**

Replace the existing `STATUS_BADGE` constant at the top of the file:

```js
const STATUS_BADGE = {
  draft:     { variant: 'warning',     label: 'Draft' },
  active:    { variant: 'teal',        label: 'Active' },
  scheduled: { variant: 'primary',     label: 'Scheduled' },
  completed: { variant: 'success',     label: 'Completed' },
  failed:    { variant: 'destructive', label: 'Failed' },
}
```

- [ ] **Step 2: Add checkbox selection state and import**

Add to the imports at the top:

```jsx
import { Checkbox } from '../ui/Checkbox.jsx'
import { ExternalLink } from 'lucide-react'
```

Add selection state inside the `CampaignList` function body, after the existing state declarations:

```jsx
const [selected, setSelected] = useState(new Set())

const toggleSelect = (id) =>
  setSelected((prev) => {
    const next = new Set(prev)
    next.has(id) ? next.delete(id) : next.add(id)
    return next
  })

const toggleAll = () =>
  setSelected(selected.size === filtered.length ? new Set() : new Set(filtered.map((c) => c.id)))
```

- [ ] **Step 3: Add checkbox column to the list header and rows**

In the `campaign-list-header` div, no change needed (this is the card header, not a table header).

In each `campaign-row`, add the checkbox as the first child and the Detail button as the last action. Replace the `filtered.map(...)` block:

```jsx
filtered.map((campaign, i) => {
  const badge = STATUS_BADGE[campaign.status] || STATUS_BADGE.draft
  return (
    <motion.div
      key={campaign.id}
      className="campaign-row"
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: i * 0.03 }}
    >
      <div style={{ flexShrink: 0, paddingRight: '0.75rem' }}>
        <Checkbox
          checked={selected.has(campaign.id)}
          onChange={() => toggleSelect(campaign.id)}
        />
      </div>
      <div className="campaign-info">
        <div className="campaign-name">{campaign.name}</div>
        <div className="campaign-meta">
          {campaign.subject && <span>{campaign.subject} · </span>}
          {format(new Date(campaign.created_at), 'MMM d, yyyy')}
        </div>
      </div>
      <div className="campaign-actions">
        <Badge variant={badge.variant}>{badge.label}</Badge>
        <Button variant="ghost" size="icon" className="btn-sm" title="View detail" style={{ width: '2rem', height: '2rem' }}>
          <ExternalLink size={14} />
        </Button>
        <SimpleDropdown
          trigger={
            <button className="btn btn-ghost btn-icon btn-sm">
              <MoreHorizontal size={16} />
            </button>
          }
        >
          <button className="dropdown-item" onClick={() => onEdit?.(campaign)}>
            <Pencil size={14} /> Edit
          </button>
          <div className="dropdown-separator" />
          <button className="dropdown-item text-destructive" onClick={() => setDeleteId(campaign.id)}>
            <Trash2 size={14} /> Delete
          </button>
        </SimpleDropdown>
      </div>
    </motion.div>
  )
})
```

- [ ] **Step 4: Commit**

```bash
git add frontend/src/components/dashboard/CampaignList.jsx
git commit -m "feat(campaign-list): checkbox col, updated status badge map, Detail action"
```

---

### Task 13: campaign-list.css — dark hover

**Files:**
- Modify: `frontend/src/css/components/campaign-list.css`

- [ ] **Step 1: Add dark mode row hover**

Append to `campaign-list.css`:

```css
[data-theme="dark"] .campaign-row:hover {
  background: rgba(255, 255, 255, 0.02);
}
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/css/components/campaign-list.css
git commit -m "feat(campaign-list): dark mode subtle row hover"
```

---

### Task 14: SubscriberList — gradient avatars, teal badge, title

**Files:**
- Modify: `frontend/src/components/dashboard/SubscriberList.jsx`

- [ ] **Step 1: Update imports**

Change the Avatar import to include `getAvatarGradient`:

```jsx
import { getAvatarGradient } from '../ui/Avatar.jsx'
```

- [ ] **Step 2: Update card title**

In the `campaign-list-header` div, change:

```jsx
<h3 className="card-title-sm">Subscribers ({filtered.length})</h3>
```
to:
```jsx
<h3 className="card-title-sm">Subscriber Activity ({filtered.length})</h3>
```

- [ ] **Step 3: Update each subscriber row**

Replace the row JSX in the `filtered.map(...)` block. Change from the existing avatar + badge to gradient avatar + teal/secondary badge:

```jsx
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
```

- [ ] **Step 4: Commit**

```bash
git add frontend/src/components/dashboard/SubscriberList.jsx
git commit -m "feat(subscriber-list): gradient avatars, teal/inactive badge, 'Subscriber Activity' title"
```

---

### Task 15: subscriber-list.css — avatar size

**Files:**
- Modify: `frontend/src/css/components/subscriber-list.css`

- [ ] **Step 1: Update `.subscriber-avatar` to 36px and reset background**

Find the existing `.subscriber-avatar` rule and update it:

```css
.subscriber-avatar {
  width: 36px;
  height: 36px;
  border-radius: 9999px;
  background: rgba(59, 79, 248, 0.1);  /* overridden by inline gradient style */
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 700;
  flex-shrink: 0;
}
```

- [ ] **Step 2: Final verification**

Start dev server and walk through:
1. `/dashboard` light mode — hero cards look normal, goal ring is larger, chart has period toggle and 3 series, campaign rows have checkboxes, subscriber rows have gradient avatars and teal/inactive badges
2. Switch to dark mode — hero stat cards get darker (`#1c1c24`), "View All" CTA is white pill, sidebar is `#0d0d12`, header is dark

- [ ] **Step 3: Final commit**

```bash
git add frontend/src/css/components/subscriber-list.css
git commit -m "feat(subscriber-list): avatar 36px, color reset for gradient override"
```

---

## Self-Review Checklist

- [x] **Task 1** covers: `--brand-teal`, `--color-hero-card`, `--color-teal-muted`, `--chart-teal`, `--shadow-hero`, `--shadow-teal-glow`, dark background updates, radius tightening
- [x] **Tasks 2–5** cover: Badge teal, Button teal, Input search pill, Avatar gradient
- [x] **Tasks 6–7** cover: TopHeader created, wired into CampaignsLayout, subtitle displayed
- [x] **Task 8** covers: sidebar role label, width 220px, dark bg #0d0d12
- [x] **Tasks 9–10** cover: teal delta chips, goal ring 160px, hero dark styles, teal-delta CSS
- [x] **Task 11** covers: period toggle, custom tooltip with teal left border, third Clicks series
- [x] **Tasks 12–13** cover: CampaignList checkbox, status map (`active→teal`, `draft→warning`, `completed→success`, `failed→destructive`), Detail button, dark hover
- [x] **Tasks 14–15** cover: SubscriberList gradient avatars, `Active`/`Inactive` teal/secondary badge, "Subscriber Activity" title, 36px avatar

**Type consistency:**
- `getAvatarGradient(id)` defined in Task 5 → imported and used in Task 14 ✓
- `Badge variant="teal"` defined in Task 2 → used in Tasks 12, 14 ✓
- `Button variant="teal"` defined in Task 3 → available for future use ✓
- `Input search` prop defined in Task 4 → used in Task 6 (TopHeader) ✓
- `--brand-teal` / `--color-teal-muted` / `--chart-teal` defined in Task 1 → referenced in Tasks 2, 3, 10, 11 ✓
