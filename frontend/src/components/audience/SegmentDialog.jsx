import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Save, Sparkles } from 'lucide-react'
import { Modal, ModalHeader, ModalTitle, ModalBody, ModalFooter } from '../ui/Modal.jsx'
import { Button } from '../ui/Button.jsx'
import { Input, Textarea } from '../ui/Input.jsx'
import { Switch } from '../ui/Switch.jsx'
import { SegmentCriteriaBuilder } from './SegmentCriteriaBuilder.jsx'
import { ReachEstimator } from './ReachEstimator.jsx'
import { useAudienceSegments } from '../../hooks/useAudienceSegments.js'
import { useSubscribers } from '../../hooks/useSubscribers.js'
import { useToast } from '../../context/ToastContext.jsx'

const segmentSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  description: z.string().max(500).optional(),
  is_dynamic: z.boolean(),
})

export function SegmentDialog({ open, onOpenChange, segment }) {
  const { createSegment, updateSegment } = useAudienceSegments()
  const { subscribers } = useSubscribers()
  const { toast } = useToast()
  const [criteria, setCriteria] = useState([])
  const [logicOperator, setLogicOperator] = useState('AND')

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm({
    resolver: zodResolver(segmentSchema),
    defaultValues: { name: '', description: '', is_dynamic: true },
  })

  const isDynamic = watch('is_dynamic')

  useEffect(() => {
    if (segment) {
      reset({ name: segment.name, description: segment.description || '', is_dynamic: segment.is_dynamic })
      setCriteria(segment.criteria || [])
      setLogicOperator(segment.logic_operator || 'AND')
    } else {
      reset({ name: '', description: '', is_dynamic: true })
      setCriteria([])
      setLogicOperator('AND')
    }
  }, [segment, open, reset])

  const onSubmit = async (data) => {
    try {
      if (segment) {
        await updateSegment.mutateAsync({ id: segment.id, name: data.name, description: data.description, is_dynamic: data.is_dynamic, criteria, logic_operator: logicOperator })
        toast.success('Segment updated successfully')
      } else {
        await createSegment.mutateAsync({ name: data.name, description: data.description, is_dynamic: data.is_dynamic, criteria, logic_operator: logicOperator })
        toast.success('Segment created successfully')
      }
      onOpenChange(false)
    } catch {
      toast.error('Failed to save segment')
    }
  }

  const isLoading = createSegment.isPending || updateSegment.isPending

  return (
    <Modal open={open} onClose={() => onOpenChange(false)} style={{ maxWidth: '56rem', width: '95vw' }}>
      <ModalHeader>
        <ModalTitle style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Sparkles size={18} style={{ color: 'var(--color-primary)' }} />
          {segment ? 'Edit Segment' : 'Create New Segment'}
        </ModalTitle>
        <p style={{ fontSize: '0.875rem', color: 'var(--color-muted-foreground)', marginTop: '0.25rem' }}>
          Build an audience segment with multi-criteria filtering
        </p>
      </ModalHeader>

      <ModalBody style={{ overflowY: 'auto', maxHeight: '65vh' }}>
        <form id="segment-form" onSubmit={handleSubmit(onSubmit)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '1rem', alignItems: 'start' }}>
              <div className="form-item">
                <label className="label">Segment Name</label>
                <Input {...register('name')} placeholder="e.g., Engaged VIP Customers" />
                {errors.name && <p className="form-error">{errors.name.message}</p>}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--color-border)', gap: '1rem', minWidth: '13rem', marginTop: '1.625rem' }}>
                <div>
                  <p style={{ fontSize: '0.875rem', fontWeight: '500' }}>Dynamic Segment</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--color-muted-foreground)' }}>Auto-updates as subscribers change</p>
                </div>
                <Switch
                  checked={isDynamic}
                  onChange={(e) => setValue('is_dynamic', e.target.checked)}
                />
              </div>
            </div>

            <div className="form-item">
              <label className="label">Description (optional)</label>
              <Textarea {...register('description')} placeholder="Describe what this segment represents..." rows={2} style={{ resize: 'none' }} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <label className="label">Targeting Criteria</label>
              <SegmentCriteriaBuilder
                criteria={criteria}
                logicOperator={logicOperator}
                onCriteriaChange={setCriteria}
                onLogicChange={setLogicOperator}
              />
            </div>

            <ReachEstimator subscribers={subscribers} criteria={criteria} logicOperator={logicOperator} />
          </div>
        </form>
      </ModalBody>

      <ModalFooter style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
        <Button type="submit" form="segment-form" disabled={isLoading} style={{ gap: '0.5rem' }}>
          <Save size={16} />
          {isLoading ? 'Saving...' : segment ? 'Update Segment' : 'Create Segment'}
        </Button>
      </ModalFooter>
    </Modal>
  )
}
