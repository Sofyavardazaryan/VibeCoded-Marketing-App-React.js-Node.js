import { Router } from 'express'
import AudienceSegment from '../models/AudienceSegment.js'
import { authenticate } from '../middleware/auth.js'

const router = Router()
router.use(authenticate)

// GET /api/segments
router.get('/', async (req, res, next) => {
  try {
    const segments = await AudienceSegment.find({ user_id: req.userId }).sort({ created_at: -1 })
    res.json(segments)
  } catch (err) {
    next(err)
  }
})

// POST /api/segments
router.post('/', async (req, res, next) => {
  try {
    const { name, description, criteria, logic_operator, is_dynamic } = req.body
    if (!name) return res.status(400).json({ error: 'Name is required' })

    const segment = await new AudienceSegment({
      user_id: req.userId,
      name,
      description,
      criteria: criteria || [],
      logic_operator: logic_operator || 'AND',
      is_dynamic: is_dynamic !== undefined ? is_dynamic : true,
    }).save()
    res.status(201).json(segment)
  } catch (err) {
    next(err)
  }
})

// PATCH /api/segments/:id
router.patch('/:id', async (req, res, next) => {
  try {
    const { id } = req.params
    const { name, description, criteria, logic_operator, is_dynamic } = req.body

    const update = {}
    if (name !== undefined) update.name = name
    if (description !== undefined) update.description = description
    if (criteria !== undefined) update.criteria = criteria
    if (logic_operator !== undefined) update.logic_operator = logic_operator
    if (is_dynamic !== undefined) update.is_dynamic = is_dynamic

    const segment = await AudienceSegment.findOneAndUpdate(
      { _id: id, user_id: req.userId },
      { $set: update },
      { new: true }
    )
    if (!segment) return res.status(404).json({ error: 'Segment not found' })
    res.json(segment)
  } catch (err) {
    next(err)
  }
})

// DELETE /api/segments/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params
    const segment = await AudienceSegment.findOneAndDelete({ _id: id, user_id: req.userId })
    if (!segment) return res.status(404).json({ error: 'Segment not found' })
    res.json({ success: true })
  } catch (err) {
    next(err)
  }
})

export default router
