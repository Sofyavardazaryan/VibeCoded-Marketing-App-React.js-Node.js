import { useState } from 'react'

export function Tabs({ children, defaultValue, value, onValueChange, className = '' }) {
  const [active, setActive] = useState(defaultValue)
  const current = value !== undefined ? value : active

  const handleChange = (val) => {
    setActive(val)
    onValueChange?.(val)
  }

  return (
    <div className={`tabs ${className}`.trim()} data-active={current}>
      {typeof children === 'function' ? children(current, handleChange) : children}
    </div>
  )
}

export function TabsList({ children, className = '' }) {
  return <div className={`tabs-list ${className}`.trim()}>{children}</div>
}

export function TabsTrigger({ children, value, className = '' }) {
  return <div data-tabs-trigger={value} className={`tabs-trigger ${className}`.trim()}>{children}</div>
}

export function TabsContent({ children, value, className = '' }) {
  return <div data-tabs-content={value} className={`tabs-content ${className}`.trim()}>{children}</div>
}

// Simpler controlled tabs
export function ControlledTabs({ tabs, activeTab, onTabChange, size = 'default' }) {
  const sizeClass = size === 'sm' ? 'tabs-list-sm' : ''
  return (
    <div className="tabs-list-wrapper">
      <div className={`tabs-list ${sizeClass}`}>
        {tabs.map((tab) => (
          <button
            key={tab.value}
            className={`tabs-trigger ${activeTab === tab.value ? 'active' : ''}`}
            onClick={() => onTabChange(tab.value)}
          >
            {tab.icon && tab.icon}
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  )
}
