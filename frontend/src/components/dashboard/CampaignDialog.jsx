import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Modal, ModalHeader, ModalTitle, ModalDescription, ModalBody, ModalFooter } from '../ui/Modal.jsx'
import { Input, Textarea, Label } from '../ui/Input.jsx'
import { Button } from '../ui/Button.jsx'
import { Select } from '../ui/Select.jsx'
import { useCampaigns } from '../../hooks/useCampaigns.js'
import { useToast } from '../../context/ToastContext.jsx'

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  subject: z.string().optional(),
  content: z.string().optional(),
  status: z.enum(['draft', 'scheduled', 'active', 'completed']),
})

export function CampaignDialog({ open, onClose, campaign }) {
  const { createCampaign, updateCampaign } = useCampaigns()
  const { toast } = useToast()

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: '', subject: '', content: '', status: 'draft' },
  })

  useEffect(() => {
    if (campaign) {
      reset({ name: campaign.name, subject: campaign.subject || '', content: campaign.content || '', status: campaign.status })
    } else {
      reset({ name: '', subject: '', content: '', status: 'draft' })
    }
  }, [campaign, open, reset])

  const onSubmit = async (data) => {
    try {
      if (campaign) {
        await updateCampaign.mutateAsync({ id: campaign.id, ...data })
        toast.success('Campaign updated')
      } else {
        await createCampaign.mutateAsync(data)
        toast.success('Campaign created')
      }
      onClose()
    } catch (err) {
      toast.error(err.message || 'Failed to save campaign')
    }
  }

  return (
    <Modal open={open} onClose={onClose}>
      <ModalHeader>
        <ModalTitle>{campaign ? 'Edit Campaign' : 'Create Campaign'}</ModalTitle>
        <ModalDescription>Fill in the details for your email campaign.</ModalDescription>
      </ModalHeader>
      <ModalBody>
        <form id="campaign-form" onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="form-item">
            <Label htmlFor="name">Campaign Name</Label>
            <Input id="name" placeholder="e.g., Summer Sale 2024" {...register('name')} />
            {errors.name && <p className="form-message">{errors.name.message}</p>}
          </div>
          <div className="form-item">
            <Label htmlFor="subject">Subject Line</Label>
            <Input id="subject" placeholder="Email subject..." {...register('subject')} />
          </div>
          <div className="form-item">
            <Label htmlFor="content">Email Content</Label>
            <Textarea id="content" placeholder="Your email content..." rows={4} {...register('content')} />
          </div>
          <div className="form-item">
            <Label htmlFor="status">Status</Label>
            <Select id="status" {...register('status')}>
              <option value="draft">Draft</option>
              <option value="scheduled">Scheduled</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
            </Select>
          </div>
        </form>
      </ModalBody>
      <ModalFooter>
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button type="submit" form="campaign-form" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : campaign ? 'Update' : 'Create'}
        </Button>
      </ModalFooter>
    </Modal>
  )
}
