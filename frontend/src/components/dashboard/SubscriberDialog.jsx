import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Modal, ModalHeader, ModalTitle, ModalDescription, ModalBody, ModalFooter } from '../ui/Modal.jsx'
import { Input, Label } from '../ui/Input.jsx'
import { Button } from '../ui/Button.jsx'
import { Select } from '../ui/Select.jsx'
import { useSubscribers } from '../../hooks/useSubscribers.js'
import { useToast } from '../../context/ToastContext.jsx'

const schema = z.object({
  email: z.string().email('Valid email required'),
  name: z.string().optional(),
  status: z.enum(['active', 'unsubscribed', 'bounced']),
  tags: z.string().optional(),
})

export function SubscriberDialog({ open, onClose, subscriber }) {
  const { createSubscriber, updateSubscriber } = useSubscribers()
  const { toast } = useToast()

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: '', name: '', status: 'active', tags: '' },
  })

  useEffect(() => {
    if (subscriber) {
      reset({
        email: subscriber.email,
        name: subscriber.name || '',
        status: subscriber.status,
        tags: (subscriber.tags || []).join(', '),
      })
    } else {
      reset({ email: '', name: '', status: 'active', tags: '' })
    }
  }, [subscriber, open, reset])

  const onSubmit = async (data) => {
    const tags = data.tags ? data.tags.split(',').map((t) => t.trim()).filter(Boolean) : []
    try {
      if (subscriber) {
        await updateSubscriber.mutateAsync({ id: subscriber.id, ...data, tags })
        toast.success('Subscriber updated')
      } else {
        await createSubscriber.mutateAsync({ ...data, tags })
        toast.success('Subscriber added')
      }
      onClose()
    } catch (err) {
      toast.error(err.message || 'Failed to save subscriber')
    }
  }

  return (
    <Modal open={open} onClose={onClose}>
      <ModalHeader>
        <ModalTitle>{subscriber ? 'Edit Subscriber' : 'Add Subscriber'}</ModalTitle>
        <ModalDescription>Manage subscriber details and tags.</ModalDescription>
      </ModalHeader>
      <ModalBody>
        <form id="subscriber-form" onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="form-item">
            <Label htmlFor="email">Email *</Label>
            <Input id="email" type="email" placeholder="name@example.com" {...register('email')} />
            {errors.email && <p className="form-message">{errors.email.message}</p>}
          </div>
          <div className="form-item">
            <Label htmlFor="name">Name</Label>
            <Input id="name" placeholder="John Doe" {...register('name')} />
          </div>
          <div className="form-item">
            <Label htmlFor="status">Status</Label>
            <Select id="status" {...register('status')}>
              <option value="active">Active</option>
              <option value="unsubscribed">Unsubscribed</option>
              <option value="bounced">Bounced</option>
            </Select>
          </div>
          <div className="form-item">
            <Label htmlFor="tags">Tags</Label>
            <Input id="tags" placeholder="vip, customer, newsletter (comma-separated)" {...register('tags')} />
          </div>
        </form>
      </ModalBody>
      <ModalFooter>
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button type="submit" form="subscriber-form" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : subscriber ? 'Update' : 'Add'}
        </Button>
      </ModalFooter>
    </Modal>
  )
}
