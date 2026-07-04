import { useState } from 'react'
import { motion } from 'framer-motion'
import { Mail, Smartphone, Monitor, Eye, Code, Sparkles, Bold, Italic, AlignLeft, AlignCenter, AlignRight, List, Image } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card.jsx'
import { Button } from '../ui/Button.jsx'
import { Input, Textarea } from '../ui/Input.jsx'

const personalizationTokens = [
  { token: '{{first_name}}', label: 'First Name', preview: 'John' },
  { token: '{{last_name}}', label: 'Last Name', preview: 'Doe' },
  { token: '{{email}}', label: 'Email', preview: 'john@example.com' },
  { token: '{{company}}', label: 'Company', preview: 'Acme Inc' },
]

export function EmailEditorPreview({ subject = '', content = '', onSubjectChange, onContentChange, readOnly = false }) {
  const [viewMode, setViewMode] = useState('desktop')
  const [previewMode, setPreviewMode] = useState('edit')

  const renderPreview = (text) => {
    let rendered = text
    personalizationTokens.forEach((t) => {
      rendered = rendered.replace(new RegExp(t.token.replace(/[{}]/g, '\\$&'), 'g'), t.preview)
    })
    return rendered
  }

  return (
    <Card>
      <CardHeader style={{ paddingBottom: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ background: 'rgba(59,79,248,0.1)', borderRadius: 'var(--radius)', padding: '0.5rem' }}>
              <Mail size={16} style={{ color: 'var(--color-primary)' }} />
            </div>
            <CardTitle className="card-title-sm">Email Editor</CardTitle>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div className="tabs-list" style={{ height: '2rem' }}>
              <button className={`tabs-trigger tabs-trigger-xs ${previewMode === 'edit' ? 'active' : ''}`} onClick={() => setPreviewMode('edit')}>
                <Code size={12} style={{ marginRight: '0.25rem' }} /> Edit
              </button>
              <button className={`tabs-trigger tabs-trigger-xs ${previewMode === 'preview' ? 'active' : ''}`} onClick={() => setPreviewMode('preview')}>
                <Eye size={12} style={{ marginRight: '0.25rem' }} /> Preview
              </button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--color-border)', borderRadius: 'var(--radius)', padding: '0.125rem' }}>
              <Button variant={viewMode === 'desktop' ? 'secondary' : 'ghost'} size="sm" style={{ height: '1.75rem', padding: '0 0.5rem' }} onClick={() => setViewMode('desktop')}>
                <Monitor size={14} />
              </Button>
              <Button variant={viewMode === 'mobile' ? 'secondary' : 'ghost'} size="sm" style={{ height: '1.75rem', padding: '0 0.5rem' }} onClick={() => setViewMode('mobile')}>
                <Smartphone size={14} />
              </Button>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {previewMode === 'edit' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {!readOnly && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', padding: '0.5rem', background: 'var(--color-muted)', borderRadius: 'var(--radius)', overflowX: 'auto' }}>
                {[Bold, Italic, AlignLeft, AlignCenter, AlignRight, List, Image].map((Icon, i) => (
                  <Button key={i} variant="ghost" size="sm" style={{ height: '2rem', width: '2rem', padding: 0 }}>
                    <Icon size={15} />
                  </Button>
                ))}
                <div style={{ width: '1px', height: '1.25rem', background: 'var(--color-border)', margin: '0 0.25rem' }} />
                {personalizationTokens.slice(0, 3).map((token) => (
                  <Button key={token.token} variant="outline" size="sm" style={{ height: '1.75rem', fontSize: '0.75rem', gap: '0.25rem', flexShrink: 0 }} onClick={() => onContentChange?.(content + token.token)}>
                    <Sparkles size={12} /> {token.label}
                  </Button>
                ))}
              </div>
            )}
            <div className="form-item">
              <label className="label">Subject Line</label>
              <Input value={subject} onChange={(e) => onSubjectChange?.(e.target.value)} placeholder="Enter your email subject..." disabled={readOnly} />
            </div>
            <div className="form-item">
              <label className="label">Email Body</label>
              <Textarea value={content} onChange={(e) => onContentChange?.(e.target.value)} placeholder="Write your email content here..." disabled={readOnly} style={{ minHeight: '18.75rem', resize: 'none', fontFamily: 'monospace', fontSize: '0.875rem' }} />
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '1rem' }}>
            <motion.div layout style={{
              width: viewMode === 'desktop' ? '100%' : '23.4375rem',
              maxWidth: viewMode === 'desktop' ? '40rem' : '23.4375rem',
              border: '1px solid var(--color-border)',
              borderRadius: 'calc(var(--radius) + 0.25rem)',
              background: 'var(--color-background)',
              boxShadow: 'var(--shadow-lg)',
              overflow: 'hidden',
            }}>
              <div style={{ background: 'var(--color-muted)', padding: '0.75rem 1rem', borderBottom: '1px solid var(--color-border)' }}>
                <div style={{ display: 'flex', gap: '0.375rem', marginBottom: '0.5rem' }}>
                  {['var(--color-destructive)', 'var(--color-accent)', 'var(--color-success)'].map((c, i) => (
                    <div key={i} style={{ width: '0.75rem', height: '0.75rem', borderRadius: '50%', background: c }} />
                  ))}
                </div>
                {[['From:', 'MarketFlow <hello@marketflow.com>'], ['To:', 'john@example.com'], ['Subject:', renderPreview(subject) || 'Your subject line']].map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', gap: '0.5rem', fontSize: '0.75rem' }}>
                    <span style={{ color: 'var(--color-muted-foreground)' }}>{k}</span>
                    <span style={{ fontWeight: k === 'Subject:' ? '500' : 'normal' }}>{v}</span>
                  </div>
                ))}
              </div>
              <div style={{ padding: '1.5rem' }}>
                {content ? (
                  <div style={{ whiteSpace: 'pre-wrap', fontSize: '0.875rem', lineHeight: '1.6' }}>{renderPreview(content)}</div>
                ) : (
                  <p style={{ color: 'var(--color-muted-foreground)', fontStyle: 'italic' }}>Your email content will appear here...</p>
                )}
                <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
                  <button className="btn btn-default btn-md" style={{ padding: '0 2rem', background: 'var(--gradient-primary)', border: 'none' }}>Shop Now</button>
                </div>
              </div>
              <div style={{ background: 'rgba(240,241,245,0.3)', padding: '1rem 1.5rem', borderTop: '1px solid var(--color-border)', textAlign: 'center' }}>
                <p style={{ fontSize: '0.75rem', color: 'var(--color-muted-foreground)' }}>© 2024 MarketFlow. All rights reserved.</p>
                <p style={{ fontSize: '0.75rem', color: 'var(--color-muted-foreground)', marginTop: '0.25rem' }}>
                  <a href="#" style={{ color: 'var(--color-primary)' }}>Unsubscribe</a> · <a href="#" style={{ color: 'var(--color-primary)' }}>View in browser</a>
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
