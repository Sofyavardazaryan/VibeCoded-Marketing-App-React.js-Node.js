# MarketFlow × Vision Design Implementation

**Date:** 2026-04-25  
**Source:** `frontend/public/Implementation Plan.html` (Claude Design handoff bundle)  
**Codebase:** `frontend/` — React + Vite + CSS custom properties  
**Approach:** 3 independently-shippable phases, committed separately

---

## Overview

Apply the Vision Figma dashboard design onto the existing MarketFlow frontend. The codebase already shares the same typeface (Plus Jakarta Sans), color primitives (red `#c0392b` primary), and several component patterns (goal ring, white-pill active state, stat cards). The gaps are: a missing top header bar, darker hero card surfaces, a new teal accent token, richer list/table patterns, and a chart period toggle.

---

## Phase 1 — Foundation: Tokens & Atoms

### CSS Tokens (`src/css/global.css`)

Add to `:root`:
```css
--brand-teal:        #00d4a0;
--color-hero-card:   #1c1c24;
--color-teal-muted:  rgba(0, 212, 160, 0.12);
--chart-teal:        #00d4a0;
--shadow-hero:       0 8px 32px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.06);
--shadow-teal-glow:  0 0 32px -8px rgba(0,212,160,0.25);
```

Update in `[data-theme="dark"]`:
```css
--color-background: #0c0c10;   /* was #0f0f13 */
--color-card:       #16161e;   /* was #18181d */
```

Update in `:root` (both themes):
```css
--radius: 0.75rem;  /* was 0.875rem */
```

### Badge (`src/components/ui/Badge.jsx` + `src/css/ui/badge.css`)

Add `teal` variant:
- Background: `var(--color-teal-muted)`
- Color: `var(--brand-teal)`
- Same padding/radius as existing variants

### Button (`src/components/ui/Button.jsx` + `src/css/ui/button.css`)

Add `teal` variant:
- Background: `var(--brand-teal)`
- Color: `#0c0c10` (dark text on teal)
- Hover: slight opacity reduction

### Input (`src/components/ui/Input.jsx` + `src/css/ui/input.css`)

Add `search` prop (boolean):
- Pill shape: `border-radius: 9999px`
- Left-padded icon slot (Search icon from Lucide, 15px, muted color)
- Ghost background: `var(--color-muted)`, no border in default state
- Focus: border appears with `var(--color-ring)`

### Avatar (`src/components/ui/Avatar.jsx`)

Add deterministic gradient generation:
- Helper: `getAvatarGradient(id: string) → string` — derive two hue stops from the string's char codes, return a CSS `linear-gradient`
- Applied as `background` when no `src` image is provided
- Initials overlay on top (existing behavior, keep)

---

## Phase 2 — Layout Chrome: Header & Sidebar

### New: TopHeader (`src/components/layout/TopHeader.jsx` + `src/css/layout/top-header.css`)

**Structure:**
```
[Page title + subtitle]    [Search | Date/time | Bell | Avatar]
```

**Specs:**
- Height: `56px`, `position: sticky`, `top: 0`, `z-index: 40`
- Border-bottom: `1px solid var(--color-border)`
- Background: `var(--color-background)`
- Left: `<h1>` (page title, `1rem / 700`) + `<p>` (subtitle, `0.8125rem`, muted)
- Right section (`gap: 0.875rem`, `align-items: center`):
  - Search `<Input search />` — max-width `360px`, flex `1`
  - Date/time `<span>` — `0.8125rem`, muted, refreshed every 60s via `setInterval`
  - Bell icon (Lucide `Bell`, 18px) — wrapped in `<button>` with relative positioning; red dot badge (8px circle, `var(--brand-primary)`) shown when `unreadCount > 0` (read from `ToastContext` or hardcoded `1` as placeholder)
  - `<Avatar>` — 32px, shows user initials, gradient fallback

**CSS file** `src/css/layout/top-header.css`:
```css
.top-header { height: 56px; display: flex; align-items: center; justify-content: space-between; padding: 0 1.5rem; border-bottom: 1px solid var(--color-border); background: var(--color-background); position: sticky; top: 0; z-index: 40; }
.top-header-left { display: flex; flex-direction: column; gap: 0.1rem; }
.top-header-title { font-size: 1rem; font-weight: 700; color: var(--color-foreground); }
.top-header-subtitle { font-size: 0.8125rem; color: var(--color-muted-foreground); }
.top-header-right { display: flex; align-items: center; gap: 0.875rem; }
.top-header-search { max-width: 360px; flex: 1; }
.top-header-datetime { font-size: 0.8125rem; color: var(--color-muted-foreground); white-space: nowrap; }
.top-header-bell { position: relative; background: none; border: none; cursor: pointer; color: var(--color-muted-foreground); display: flex; align-items: center; }
.top-header-bell-dot { position: absolute; top: -2px; right: -2px; width: 8px; height: 8px; border-radius: 50%; background: var(--brand-primary); border: 2px solid var(--color-background); }
```

Import `./layout/top-header.css` in `src/css/global.css`.

### CampaignsLayout (`src/components/campaigns/CampaignsLayout.jsx`)

- Import `TopHeader`
- Replace the existing inline page-header `<div>` (title + subtitle + optional create button) with `<TopHeader title={title} subtitle={subtitle} onCreateClick={onCreateClick} showCreateButton={showCreateButton} />`
- Remove the old `.page-header` div and its associated CSS from `dashboard.css` / `campaigns.css`

### Sidebar (`src/components/layout/Sidebar.jsx` + `src/css/layout/sidebar.css`)

**JSX change** — add role label after logo block:
```jsx
{user && !collapsed && (
  <div className="sidebar-role">
    <span className="sidebar-role-label">Administrator</span>
  </div>
)}
```

**CSS changes:**
```css
/* Expanded width */
.sidebar { width: 220px; }

/* Role label */
.sidebar-role { padding: 0 1rem 0.75rem; }
.sidebar-role-label { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: var(--color-muted-foreground); }

/* Dark mode background */
[data-theme="dark"] .sidebar { background: #0d0d12; }
```

---

## Phase 3 — Dashboard Panels

### DashboardStats (`src/components/dashboard/DashboardStats.jsx` + `src/css/components/dashboard-stats.css`)

**Hero stat cards (CSS only, dark mode):**
```css
[data-theme="dark"] .vision-hero-stat {
  background: var(--color-hero-card);
  box-shadow: var(--shadow-hero);
  border-color: rgba(255,255,255,0.05);
}
```

**Teal delta chip** — add to each hero stat's sub-label area:
```jsx
<span className="teal-delta">↑ +{delta}%</span>
```
Use hardcoded deltas (e.g. `+12%` subscribers, `+8%` sent) — no backend change needed.

```css
.teal-delta { display: inline-flex; align-items: center; gap: 0.2rem; font-size: 0.6875rem; font-weight: 700; color: var(--brand-teal); background: var(--color-teal-muted); padding: 0.15rem 0.4rem; border-radius: 4px; }
```

**Goal ring** — increase SVG size from `144` → `160` (update both the `size` constant and the component's wrapper CSS).

**Dark-mode "View All" CTA:**
```css
[data-theme="dark"] .vision-goal-cta { background: white; color: #0c0c10; font-weight: 700; }
```

### AnalyticsCharts (`src/components/dashboard/AnalyticsCharts.jsx`)

**Period toggle** — add state `const [period, setPeriod] = useState('weekly')`. Render pill button group (`Weekly | Monthly | Yearly`) right-aligned in the card header. Map period to days: `weekly=7`, `monthly=30`, `yearly=365`. Pass `days` to the existing data generator.

**Custom tooltip** — replace default Recharts tooltip with a `<CustomTooltip>` component:
- White card (dark: `#1e1e2a`), `box-shadow: var(--shadow-md)`
- Date label at top, then each series: colored dot + label + value
- Teal accent left-border on the card

**Third series** — add a Clicks `<Area>` using `--chart-teal` / `var(--chart-teal)`, seeded from `c.click_count`.

### CampaignList (`src/components/dashboard/CampaignList.jsx` + `src/css/components/campaign-list.css`)

**Checkbox column** — add `<Checkbox>` as the first `<td>` in each row and `<th>` in the header. Manage selection state locally with `useState<Set<string>>`.

**Status color map:**
| Status | Badge variant |
|---|---|
| `completed` | `success` |
| `active` | `teal` |
| `draft` | `warning` |
| `failed` | `destructive` |
| anything else | `secondary` |

**Detail button** — add an icon-only `<Button variant="ghost" size="icon">` with Lucide `ExternalLink` (14px) as the last column action alongside existing edit/delete.

**Row hover (dark):**
```css
[data-theme="dark"] .campaign-row:hover td { background: rgba(255,255,255,0.02); }
```

### SubscriberList (`src/components/dashboard/SubscriberList.jsx` + `src/css/components/subscriber-list.css`)

**Card title** — change from "Recent Subscribers" → "Subscriber Activity".

**Row layout** — each row: `[Avatar 36px] [name + sub-label flex-1] [teal badge]`
- Avatar: 36px, use `getAvatarGradient(subscriber.id)` for background, white initials
- Sub-label: subscriber email (truncated) or `status` label, `0.75rem`, muted
- Teal badge: `<Badge variant="teal">Active</Badge>` when `subscriber.status === 'active'`; `<Badge variant="secondary">Inactive</Badge>` otherwise

**CSS:**
```css
.subscriber-row { display: flex; align-items: center; gap: 0.75rem; padding: 0.625rem 0; border-bottom: 1px solid var(--color-border); }
.subscriber-avatar { width: 36px; height: 36px; border-radius: 50%; flex-shrink: 0; display: flex; align-items: center; justify-content: center; font-size: 0.75rem; font-weight: 700; color: white; }
.subscriber-info { flex: 1; min-width: 0; }
.subscriber-name { font-size: 0.875rem; font-weight: 600; }
.subscriber-sub { font-size: 0.75rem; color: var(--color-muted-foreground); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
```

---

## File Index

| File | Action | Phase |
|---|---|---|
| `src/css/global.css` | Add 6 tokens, update 2 dark values, tighten radius | 1 |
| `src/css/ui/badge.css` | Add `.badge-teal` | 1 |
| `src/css/ui/button.css` | Add `.btn-teal` | 1 |
| `src/css/ui/input.css` | Add `.input-search` pill style | 1 |
| `src/components/ui/Badge.jsx` | Add `teal` to variant map | 1 |
| `src/components/ui/Button.jsx` | Add `teal` to variant map | 1 |
| `src/components/ui/Avatar.jsx` | Add `getAvatarGradient` helper | 1 |
| `src/components/ui/Input.jsx` | Add `search` prop + icon slot | 1 |
| `src/components/layout/TopHeader.jsx` | **CREATE** | 2 |
| `src/css/layout/top-header.css` | **CREATE** | 2 |
| `src/components/campaigns/CampaignsLayout.jsx` | Add TopHeader, remove inline title | 2 |
| `src/css/pages/dashboard.css` | Remove `.page-header` styles (moved to TopHeader) | 2 |
| `src/css/pages/campaigns.css` | Remove `.page-header` styles (moved to TopHeader) | 2 |
| `src/components/layout/Sidebar.jsx` | Role label | 2 |
| `src/css/layout/sidebar.css` | Width 220px (down from 240px/15rem), dark bg `#0d0d12`, role label style | 2 |
| `src/components/dashboard/DashboardStats.jsx` | Teal delta chip, goal ring 160px | 3 |
| `src/css/components/dashboard-stats.css` | Hero card dark mode, goal CTA, teal-delta | 3 |
| `src/components/dashboard/AnalyticsCharts.jsx` | Period toggle, custom tooltip, 3rd series | 3 |
| `src/components/dashboard/CampaignList.jsx` | Checkbox col, status map, Detail action | 3 |
| `src/css/components/campaign-list.css` | Row hover dark, status color | 3 |
| `src/components/dashboard/SubscriberList.jsx` | Gradient avatars, teal badge, title | 3 |
| `src/css/components/subscriber-list.css` | Avatar size, row layout | 3 |

**Total: 2 new files, 20 modified files**

---

## Constraints & Non-Goals

- Non-dashboard pages (Analytics, Campaigns, Audience, Auth) inherit token updates automatically but receive no bespoke layout changes
- No backend changes — all deltas and counts are derived from existing data or hardcoded
- Teal (`#00d4a0`) is scoped to dashboard chrome; confirm with stakeholders before expanding to brand-wide use
- Dark mode remains opt-in (toggle in sidebar); making it the default is a one-line change in `ThemeContext.jsx` but is out of scope here
