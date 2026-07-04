import { Router } from 'express'
import Campaign from '../models/Campaign.js'
import { authenticate } from '../middleware/auth.js'

const router = Router()
router.use(authenticate)

// GET /api/campaigns
router.get('/', async (req, res, next) => {
  try {
    const campaigns = await Campaign.find({ user_id: req.userId }).sort({ created_at: -1 })
    res.json(campaigns)
  } catch (err) {
    next(err)
  }
})

// POST /api/campaigns
router.post('/', async (req, res, next) => {
  try {
    const { name, subject, content, status, scheduled_at } = req.body
    if (!name) return res.status(400).json({ error: 'Name is required' })

    const campaign = await new Campaign({
      user_id: req.userId,
      name,
      subject,
      content,
      status: status || 'draft',
      scheduled_at: scheduled_at || null,
    }).save()
    res.status(201).json(campaign)
  } catch (err) {
    next(err)
  }
})

// PATCH /api/campaigns/:id
router.patch('/:id', async (req, res, next) => {
  try {
    const { id } = req.params
    const { name, subject, content, status, scheduled_at, sent_count, open_count, click_count } = req.body

    const update = {}
    if (name !== undefined) update.name = name
    if (subject !== undefined) update.subject = subject
    if (content !== undefined) update.content = content
    if (status !== undefined) update.status = status
    if (scheduled_at !== undefined) update.scheduled_at = scheduled_at
    if (sent_count !== undefined) update.sent_count = sent_count
    if (open_count !== undefined) update.open_count = open_count
    if (click_count !== undefined) update.click_count = click_count

    const campaign = await Campaign.findOneAndUpdate(
      { _id: id, user_id: req.userId },
      { $set: update },
      { new: true }
    )
    if (!campaign) return res.status(404).json({ error: 'Campaign not found' })
    res.json(campaign)
  } catch (err) {
    next(err)
  }
})

// DELETE /api/campaigns/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params
    const campaign = await Campaign.findOneAndDelete({ _id: id, user_id: req.userId })
    if (!campaign) return res.status(404).json({ error: 'Campaign not found' })
    res.json({ success: true })
  } catch (err) {
    next(err)
  }
})

export default router
