import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { format } from 'date-fns'
import { Users, Mail, Sparkles, Clock, Check, ArrowRight, ArrowLeft, Zap } from 'lucide-react'
import { Modal, ModalHeader, ModalTitle, ModalBody, ModalFooter } from '../ui/Modal.jsx'
import { Button } from '../ui/Button.jsx'
import { Input, Textarea } from '../ui/Input.jsx'
import { Badge } from '../ui/Badge.jsx'
import { Checkbox } from '../ui/Checkbox.jsx'
import { Select } from '../ui/Select.jsx'
import { useCampaigns } from '../../hooks/useCampaigns.js'
import { useSubscribers } from '../../hooks/useSubscribers.js'
import { useToast } from '../../context/ToastContext.jsx'

const campaignSchema = z.object({
  name: z.string().min(1, 'Campaign name is required').max(100),
  subject: z.string().min(1, 'Subject line is required').max(150),
  content: z.string().min(1, 'Email content is required').max(10000),
  selectedTags: z.array(z.string()),
  scheduleType: z.enum(['now', 'scheduled']),
  scheduledDate: z.string().optional(),
  scheduledTime: z.string().optional(),
  timezone: z.string().default('UTC'),
  enableDrip: z.boolean().default(false),
  sendTimeOptimization: z.boolean().default(false),
})

const steps = [
  { id: 1, title: 'Audience', icon: Users, description: 'Select your recipients' },
  { id: 2, title: 'Content', icon: Mail, description: 'Design your email' },
  { id: 3, title: 'Personalize', icon: Sparkles, description: 'Add personal touches' },
  { id: 4, title: 'Schedule', icon: Clock, description: 'Set delivery time' },
]

const personalizationTokens = [
  { token: '{{first_name}}', label: 'First Name' },
  { token: '{{last_name}}', label: 'Last Name' },
  { token: '{{email}}', label: 'Email' },
  { token: '{{company}}', label: 'Company' },
  { token: '{{unsubscribe_link}}', label: 'Unsubscribe Link' },
]

const timezones = [
  'UTC', 'America/New_York', 'America/Los_Angeles', 'America/Chicago',
  'Europe/London', 'Europe/Paris', 'Asia/Tokyo', 'Asia/Singapore', 'Australia/Sydney',
]

export function CreateCampaignWizard({ open, onOpenChange, preset }) {
  const [currentStep, setCurrentStep] = useState(1)
  const { createCampaign } = useCampaigns()
  const { subscribers } = useSubscribers()
  const { toast } = useToast()

  const { register, handleSubmit, watch, setValue, getValues, reset, formState: { errors } } = useForm({
    resolver: zodResolver(campaignSchema),
    defaultValues: {
      name: '',
      subject: '',
      content: '',
      selectedTags: [],
      scheduleType: 'now',
      timezone: 'UTC',
      enableDrip: false,
      sendTimeOptimization: false,
    },
  })

  useEffect(() => {
    if (open && preset) {
      setValue('scheduleType', 'scheduled')
      if (preset.scheduledDate) setValue('scheduledDate', preset.scheduledDate)
      if (preset.scheduledTime) setValue('scheduledTime', preset.scheduledTime)
      if (preset.timezone) setValue('timezone', preset.timezone)
    }
  }, [open, preset, setValue])

  const allTags = Array.from(new Set(subscribers.flatMap((s) => s.tags || []))).filter(Boolean)

  const selectedTags = watch('selectedTags') || []
  const scheduleType = watch('scheduleType')
  const content = watch('content') || ''
  const subject = watch('subject') || ''

  const recipientCount =
    selectedTags.length === 0
      ? subscribers.filter((s) => s.status === 'active').length
      : subscribers.filter((s) => s.status === 'active' && s.tags?.some((tag) => selectedTags.includes(tag))).length

  const insertToken = (token) => {
    const current = getValues('content')
    setValue('content', current + token)
  }

  const toggleTag = (tag) => {
    const current = getValues('selectedTags') || []
    if (current.includes(tag)) {
      setValue('selectedTags', current.filter((t) => t !== tag))
    } else {
      setValue('selectedTags', [...current, tag])
    }
  }

  const handleNext = () => { if (currentStep < 4) setCurrentStep(currentStep + 1) }
  const handleBack = () => { if (currentStep > 1) setCurrentStep(currentStep - 1) }

  const handleClose = () => {
    onOpenChange(false)
    reset()
    setCurrentStep(1)
  }

  const onSubmit = async (data) => {
    try {
      let scheduledAt = null
      let status = 'draft'

      if (data.scheduleType === 'scheduled' && data.scheduledDate) {
        const date = new Date(data.scheduledDate)
        if (data.scheduledTime) {
          const [hours, minutes] = data.scheduledTime.split(':').map(Number)
          date.setHours(hours, minutes)
        }
        scheduledAt = date.toISOString()
        status = 'scheduled'
      } else if (data.scheduleType === 'now') {
        status = 'active'
      }

      await createCampaign.mutateAsync({
        name: data.name,
        subject: data.subject,
        content: data.content,
        status,
        scheduled_at: scheduledAt,
      })

      toast.success(
        'Campaign created!',
        status === 'scheduled' && scheduledAt
          ? `Scheduled for ${format(new Date(scheduledAt), 'PPp')}`
          : 'Your campaign is now active.'
      )
      handleClose()
    } catch {
      toast.error('Error', 'Failed to create campaign. Please try again.')
    }
  }

  const timezoneOptions = timezones.map((tz) => ({ value: tz, label: tz.replace(/_/g, ' ') }))

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
            style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div>
              <h3 style={{ fontSize: '1.0625rem', fontWeight: '600', marginBottom: '0.375rem' }}>Select Your Audience</h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--color-muted-foreground)' }}>Choose which subscribers should receive this campaign</p>
            </div>

            <div style={{ padding: '1rem', borderRadius: 'var(--radius)', background: 'rgba(59,79,248,0.05)', border: '1px solid rgba(59,79,248,0.2)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Users size={32} style={{ color: 'var(--color-primary)' }} />
                <div>
                  <p style={{ fontSize: '1.5rem', fontWeight: '700' }}>{recipientCount}</p>
                  <p style={{ fontSize: '0.875rem', color: 'var(--color-muted-foreground)' }}>Active subscribers will receive this email</p>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label className="label">Filter by Tags (optional)</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {allTags.length === 0 ? (
                  <p style={{ fontSize: '0.875rem', color: 'var(--color-muted-foreground)' }}>No tags available. All active subscribers will be included.</p>
                ) : (
                  allTags.map((tag) => (
                    <Badge
                      key={tag}
                      variant={selectedTags.includes(tag) ? 'default' : 'outline'}
                      style={{ cursor: 'pointer' }}
                      onClick={() => toggleTag(tag)}
                    >
                      {tag}
                    </Badge>
                  ))
                )}
              </div>
            </div>
          </motion.div>
        )

      case 2:
        return (
          <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
            style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <h3 style={{ fontSize: '1.0625rem', fontWeight: '600', marginBottom: '0.375rem' }}>Email Content</h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--color-muted-foreground)' }}>Compose your email with subject line and body content</p>
            </div>

            <div className="form-item">
              <label className="label">Campaign Name</label>
              <Input {...register('name')} placeholder="e.g., Summer Sale Announcement" />
              {errors.name && <p className="form-error">{errors.name.message}</p>}
            </div>

            <div className="form-item">
              <label className="label">Subject Line</label>
              <Input {...register('subject')} placeholder="e.g., Don't miss our biggest sale of the year!" />
              {errors.subject && <p className="form-error">{errors.subject.message}</p>}
            </div>

            <div className="form-item">
              <label className="label">Email Body</label>
              <Textarea {...register('content')} placeholder="Write your email content here..." style={{ minHeight: '12.5rem', resize: 'none' }} />
              {errors.content && <p className="form-error">{errors.content.message}</p>}
            </div>
          </motion.div>
        )

      case 3:
        return (
          <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
            style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div>
              <h3 style={{ fontSize: '1.0625rem', fontWeight: '600', marginBottom: '0.375rem' }}>Personalization</h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--color-muted-foreground)' }}>Add personalization tokens to make your emails more engaging</p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label className="label">Insert Personalization Tokens</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {personalizationTokens.map((item) => (
                  <Button key={item.token} type="button" variant="outline" size="sm" onClick={() => insertToken(item.token)} style={{ gap: '0.375rem' }}>
                    <Sparkles size={12} /> {item.label}
                  </Button>
                ))}
              </div>
            </div>

            {/* Email preview */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label className="label">Preview</label>
              <div style={{ borderRadius: 'var(--radius)', border: '1px solid var(--color-border)', background: 'var(--color-card)', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--color-border)' }}>
                  <div style={{ width: '2rem', height: '2rem', borderRadius: '50%', background: 'rgba(59,79,248,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Mail size={16} style={{ color: 'var(--color-primary)' }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: '0.75rem', color: 'var(--color-muted-foreground)' }}>Subject</p>
                    <p style={{ fontSize: '0.875rem', fontWeight: '500' }}>{subject || 'Your subject line here...'}</p>
                  </div>
                </div>
                <div style={{ fontSize: '0.875rem', whiteSpace: 'pre-wrap', color: content ? 'inherit' : 'var(--color-muted-foreground)', fontStyle: content ? 'normal' : 'italic' }}>
                  {content || 'Your email content will appear here...'}
                </div>
              </div>
            </div>
          </motion.div>
        )

      case 4:
        return (
          <motion.div key="step4" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
            style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div>
              <h3 style={{ fontSize: '1.0625rem', fontWeight: '600', marginBottom: '0.375rem' }}>Schedule Delivery</h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--color-muted-foreground)' }}>Choose when to send your campaign</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              {[
                { value: 'now', icon: Zap, label: 'Send Now', desc: 'Deliver immediately' },
                { value: 'scheduled', icon: Clock, label: 'Schedule', desc: 'Set a specific time' },
              ].map(({ value, icon: Icon, label, desc }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setValue('scheduleType', value)}
                  style={{
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem',
                    padding: '1rem', borderRadius: 'var(--radius)',
                    border: scheduleType === value ? '2px solid var(--color-primary)' : '2px solid var(--color-border)',
                    background: scheduleType === value ? 'rgba(59,79,248,0.05)' : 'transparent',
                    cursor: 'pointer', transition: 'all 0.15s',
                  }}
                >
                  <Icon size={24} style={{ color: 'var(--color-primary)' }} />
                  <span style={{ fontWeight: '500' }}>{label}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--color-muted-foreground)' }}>{desc}</span>
                </button>
              ))}
            </div>

            {scheduleType === 'scheduled' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-item">
                    <label className="label">Date</label>
                    <Input type="date" {...register('scheduledDate')} min={new Date().toISOString().split('T')[0]} />
                  </div>
                  <div className="form-item">
                    <label className="label">Time</label>
                    <Input type="time" {...register('scheduledTime')} />
                  </div>
                </div>
                <div className="form-item">
                  <label className="label">Timezone</label>
                  <Select
                    {...register('timezone')}
                    options={timezoneOptions}
                    defaultValue="UTC"
                  />
                </div>
              </div>
            )}

            <div style={{ paddingTop: '1rem', borderTop: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <h4 style={{ fontWeight: '500' }}>Automation Options</h4>

              <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', padding: '1rem', borderRadius: 'var(--radius)', border: '1px solid var(--color-border)', cursor: 'pointer' }}>
                <Checkbox {...register('sendTimeOptimization')} style={{ marginTop: '0.125rem' }} />
                <div>
                  <p style={{ fontWeight: '500', fontSize: '0.875rem' }}>Send Time Optimization</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--color-muted-foreground)', marginTop: '0.25rem' }}>
                    Automatically send to each recipient at their optimal engagement time
                  </p>
                </div>
              </label>

              <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', padding: '1rem', borderRadius: 'var(--radius)', border: '1px solid var(--color-border)', cursor: 'pointer' }}>
                <Checkbox {...register('enableDrip')} style={{ marginTop: '0.125rem' }} />
                <div>
                  <p style={{ fontWeight: '500', fontSize: '0.875rem' }}>Enable Drip Campaign</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--color-muted-foreground)', marginTop: '0.25rem' }}>
                    Send follow-up emails automatically based on subscriber actions
                  </p>
                </div>
              </label>
            </div>
          </motion.div>
        )

      default:
        return null
    }
  }

  return (
    <Modal open={open} onClose={handleClose} style={{ maxWidth: '40rem' }}>
      <ModalHeader>
        <ModalTitle>Create New Campaign</ModalTitle>
      </ModalHeader>

      {/* Step indicator */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 1.5rem', borderBottom: '1px solid var(--color-border)' }}>
        {steps.map((step, index) => (
          <div key={step.id} style={{ display: 'flex', alignItems: 'center' }}>
            <div
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', color: currentStep >= step.id ? 'var(--color-foreground)' : 'var(--color-muted-foreground)' }}
              onClick={() => setCurrentStep(step.id)}
            >
              <div style={{
                width: '2rem', height: '2rem', borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.875rem', fontWeight: '500', transition: 'all 0.2s',
                background: currentStep === step.id ? 'var(--color-primary)' : currentStep > step.id ? 'var(--color-success, #22c55e)' : 'var(--color-muted)',
                color: currentStep === step.id || currentStep > step.id ? '#fff' : 'inherit',
              }}>
                {currentStep > step.id ? <Check size={16} /> : step.id}
              </div>
              <span style={{ display: 'none', fontSize: '0.875rem', fontWeight: '500' }} className="wizard-step-label">{step.title}</span>
            </div>
            {index < steps.length - 1 && (
              <div style={{
                width: '2rem', height: '2px', margin: '0 0.5rem',
                background: currentStep > step.id ? 'var(--color-success, #22c55e)' : 'var(--color-muted)',
              }} />
            )}
          </div>
        ))}
      </div>

      <ModalBody style={{ overflowY: 'auto', maxHeight: '60vh' }}>
        <form id="campaign-wizard-form" onSubmit={handleSubmit(onSubmit)}>
          <AnimatePresence mode="wait">{renderStep()}</AnimatePresence>
        </form>
      </ModalBody>

      <ModalFooter style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Button type="button" variant="outline" onClick={handleBack} disabled={currentStep === 1} style={{ gap: '0.5rem' }}>
          <ArrowLeft size={16} /> Back
        </Button>
        {currentStep < 4 ? (
          <Button type="button" onClick={handleNext} style={{ gap: '0.5rem' }}>
            Next <ArrowRight size={16} />
          </Button>
        ) : (
          <Button
            type="submit"
            form="campaign-wizard-form"
            disabled={createCampaign.isPending}
          >
            {createCampaign.isPending ? 'Creating...' : 'Create Campaign'}
          </Button>
        )}
      </ModalFooter>
    </Modal>
  )
}
