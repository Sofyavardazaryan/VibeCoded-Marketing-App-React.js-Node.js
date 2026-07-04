import { Router } from 'express'
import Subscriber from '../models/Subscriber.js'
import { authenticate } from '../middleware/auth.js'

const router = Router()
router.use(authenticate)

// GET /api/subscribers
router.get('/', async (req, res, next) => {
  try {
    const subscribers = await Subscriber.find({ user_id: req.userId }).sort({ created_at: -1 })
    res.json(subscribers)
  } catch (err) {
    next(err)
  }
})

// POST /api/subscribers
router.post('/', async (req, res, next) => {
  try {
    const { email, name, status, tags } = req.body
    if (!email) return res.status(400).json({ error: 'Email is required' })

    const subscriber = await new Subscriber({
      user_id: req.userId,
      email: email.toLowerCase(),
      name: name || null,
      status: status || 'active',
      tags: tags || [],
    }).save()
    res.status(201).json(subscriber)
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'Subscriber with this email already exists' })
    }
    next(err)
  }
})

// PATCH /api/subscribers/:id
router.patch('/:id', async (req, res, next) => {
  try {
    const { id } = req.params
    const { email, name, status, tags } = req.body

    const update = {}
    if (email !== undefined) update.email = email.toLowerCase()
    if (name !== undefined) update.name = name
    if (status !== undefined) update.status = status
    if (tags !== undefined) update.tags = tags

    const subscriber = await Subscriber.findOneAndUpdate(
      { _id: id, user_id: req.userId },
      { $set: update },
      { new: true }
    )
    if (!subscriber) return res.status(404).json({ error: 'Subscriber not found' })
    res.json(subscriber)
  } catch (err) {
    next(err)
  }
})

// DELETE /api/subscribers/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params
    const subscriber = await Subscriber.findOneAndDelete({ _id: id, user_id: req.userId })
    if (!subscriber) return res.status(404).json({ error: 'Subscriber not found' })
    res.json({ success: true })
  } catch (err) {
    next(err)
  }
})

// POST /api/subscribers/import
router.post('/import', async (req, res, next) => {
  try {
    const { subscribers } = req.body
    if (!Array.isArray(subscribers) || subscribers.length === 0) {
      return res.status(400).json({ error: 'subscribers array is required' })
    }

    const validSubs = subscribers.filter(s => s.email)
    const skipped = subscribers.length - validSubs.length

    const ops = validSubs.map(sub => ({
      updateOne: {
        filter: { user_id: req.userId, email: sub.email.toLowerCase() },
        update: {
          $setOnInsert: {
            user_id: req.userId,
            email: sub.email.toLowerCase(),
            name: sub.name || null,
            status: sub.status || 'active',
            tags: sub.tags || [],
          },
        },
        upsert: true,
      },
    }))

    const result = await Subscriber.bulkWrite(ops)
    res.json({
      imported: result.upsertedCount,
      skipped: skipped + result.matchedCount,
      errors: [],
    })
  } catch (err) {
    next(err)
  }
})

export default router
