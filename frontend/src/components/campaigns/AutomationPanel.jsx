import { useState } from 'react'
import { motion } from 'framer-motion'
import { Zap, Clock, Mail, MousePointer, Eye, UserPlus, ShoppingCart, Calendar, ArrowRight, Plus, Settings } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card.jsx'
import { Button } from '../ui/Button.jsx'
import { Badge } from '../ui/Badge.jsx'
import { Switch } from '../ui/Switch.jsx'

const automationTemplates = [
  { id: 'welcome', name: 'Welcome Series', description: 'Onboard new subscribers with a series of welcome emails', icon: UserPlus, steps: 3, color: 'primary' },
  { id: 'abandoned-cart', name: 'Abandoned Cart', description: 'Recover lost sales with targeted cart reminders', icon: ShoppingCart, steps: 2, color: 'accent' },
  { id: 're-engagement', name: 'Re-engagement', description: 'Win back inactive subscribers with special offers', icon: Mail, steps: 4, color: 'success' },
]

const triggerTypes = [
  { id: 'subscribe', label: 'New Subscriber', icon: UserPlus },
  { id: 'open', label: 'Email Opened', icon: Eye },
  { id: 'click', label: 'Link Clicked', icon: MousePointer },
  { id: 'date', label: 'Date-based', icon: Calendar },
]

const initialAutomations = [
  { id: '1', name: 'Welcome Series', trigger: 'New Subscriber', status: 'active', sent: 1234, opens: 892 },
  { id: '2', name: 'Weekly Digest', trigger: 'Every Monday 9AM', status: 'active', sent: 5678, opens: 3421 },
  { id: '3', name: 'Birthday Campaign', trigger: 'Date-based', status: 'paused', sent: 234, opens: 189 },
]

const colorMap = {
  primary: { background: 'rgba(59,79,248,0.08)', color: 'var(--color-primary)', borderColor: 'rgba(59,79,248,0.2)' },
  accent: { background: 'rgba(249,115,22,0.08)', color: 'var(--color-accent)', borderColor: 'rgba(249,115,22,0.2)' },
  success: { background: 'rgba(34,197,94,0.08)', color: 'var(--color-success)', borderColor: 'rgba(34,197,94,0.2)' },
}

export function AutomationPanel({ onCreateAutomation }) {
  const [automations, setAutomations] = useState(initialAutomations)

  const toggleAutomation = (id) => {
    setAutomations((prev) =>
      prev.map((a) => a.id === id ? { ...a, status: a.status === 'active' ? 'paused' : 'active' } : a)
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '700' }}>Automation</h2>
          <p style={{ color: 'var(--color-muted-foreground)', marginTop: '0.25rem' }}>Set up automated email sequences and triggers</p>
        </div>
        <Button onClick={onCreateAutomation} style={{ gap: '0.5rem' }}>
          <Plus size={16} /> Create Automation
        </Button>
      </div>

      {/* Quick Start Templates */}
      <Card>
        <CardHeader>
          <CardTitle style={{ fontSize: '1.0625rem' }}>Quick Start Templates</CardTitle>
          <CardDescription>Get started quickly with pre-built automation workflows</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="automation-templates-grid">
            {automationTemplates.map((template, index) => {
              const colors = colorMap[template.color]
              return (
                <motion.div
                  key={template.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <div
                    className="automation-template-card"
                    style={{ background: colors.background, borderColor: colors.borderColor, color: colors.color }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                      <div style={{ borderRadius: 'var(--radius)', background: 'var(--color-background)', padding: '0.5rem', flexShrink: 0 }}>
                        <template.icon size={20} style={{ color: colors.color }} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <h4 style={{ fontWeight: '600', color: 'var(--color-foreground)' }}>{template.name}</h4>
                        <p style={{ fontSize: '0.75rem', color: 'var(--color-muted-foreground)', marginTop: '0.25rem' }}>{template.description}</p>
                        <Badge variant="secondary" style={{ marginTop: '0.5rem', fontSize: '0.6875rem' }}>{template.steps} steps</Badge>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Trigger Types */}
      <Card>
        <CardHeader>
          <CardTitle style={{ fontSize: '1.0625rem' }}>Available Triggers</CardTitle>
          <CardDescription>Choose what starts your automation workflow</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="automation-triggers-grid">
            {triggerTypes.map((trigger) => (
              <Button key={trigger.id} variant="outline" style={{ height: 'auto', flexDirection: 'column', gap: '0.5rem', padding: '1rem', display: 'flex', alignItems: 'center' }}>
                <trigger.icon size={20} style={{ color: 'var(--color-primary)' }} />
                <span style={{ fontSize: '0.875rem' }}>{trigger.label}</span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Active Automations */}
      <Card>
        <CardHeader>
          <CardTitle style={{ fontSize: '1.0625rem' }}>Active Automations</CardTitle>
          <CardDescription>Manage your running automation workflows</CardDescription>
        </CardHeader>
        <CardContent>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {automations.map((automation, index) => (
              <motion.div
                key={automation.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '1rem', borderRadius: 'var(--radius)',
                  border: '1px solid var(--color-border)',
                  background: 'var(--color-background)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{
                    width: '2.5rem', height: '2.5rem', borderRadius: 'var(--radius)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: automation.status === 'active' ? 'rgba(34,197,94,0.1)' : 'var(--color-muted)',
                  }}>
                    <Zap size={18} style={{ color: automation.status === 'active' ? 'var(--color-success)' : 'var(--color-muted-foreground)' }} />
                  </div>
                  <div>
                    <h4 style={{ fontWeight: '500' }}>{automation.name}</h4>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.125rem' }}>
                      <Clock size={12} style={{ color: 'var(--color-muted-foreground)' }} />
                      <span style={{ fontSize: '0.75rem', color: 'var(--color-muted-foreground)' }}>{automation.trigger}</span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                  <div style={{ textAlign: 'right' }} className="automation-stats-desktop">
                    <p style={{ fontSize: '0.875rem', fontWeight: '500' }}>{automation.sent.toLocaleString()} sent</p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--color-muted-foreground)' }}>
                      {automation.opens.toLocaleString()} opens ({((automation.opens / automation.sent) * 100).toFixed(1)}%)
                    </p>
                  </div>
                  <Switch checked={automation.status === 'active'} onChange={() => toggleAutomation(automation.id)} />
                  <Button variant="ghost" size="sm" style={{ height: '2rem', width: '2rem', padding: 0 }}>
                    <Settings size={16} />
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Drip Campaign Visual */}
      <Card>
        <CardHeader>
          <CardTitle style={{ fontSize: '1.0625rem' }}>Drip Campaign Builder</CardTitle>
          <CardDescription>Create multi-step email sequences with delays and conditions</CardDescription>
        </CardHeader>
        <CardContent>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: '1rem', padding: '2rem 0' }}>
            {[
              { label: 'Welcome Email', delay: 'Immediate' },
              { label: 'Follow-up', delay: '3 days' },
              { label: 'Offer Email', delay: '7 days' },
            ].map((step, index) => (
              <div key={index} style={{ display: 'flex', alignItems: 'center' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{ width: '4rem', height: '4rem', borderRadius: 'var(--radius)', background: 'rgba(59,79,248,0.1)', border: '2px solid rgba(59,79,248,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Mail size={24} style={{ color: 'var(--color-primary)' }} />
                  </div>
                  <p style={{ fontSize: '0.875rem', fontWeight: '500', marginTop: '0.5rem' }}>{step.label}</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--color-muted-foreground)' }}>{step.delay}</p>
                </div>
                {index < 2 && (
                  <div style={{ display: 'flex', alignItems: 'center', margin: '0 1rem' }}>
                    <div style={{ width: '2rem', height: '2px', background: 'var(--color-border)' }} />
                    <Clock size={16} style={{ color: 'var(--color-muted-foreground)', margin: '0 0.25rem' }} />
                    <div style={{ width: '2rem', height: '2px', background: 'var(--color-border)' }} />
                    <ArrowRight size={16} style={{ color: 'var(--color-muted-foreground)' }} />
                  </div>
                )}
              </div>
            ))}
            <Button variant="outline" size="sm" style={{ marginLeft: '1rem', gap: '0.25rem' }}>
              <Plus size={16} /> Add Step
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
