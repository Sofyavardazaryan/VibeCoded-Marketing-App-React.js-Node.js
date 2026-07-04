import { Router } from 'express'
import Stripe from 'stripe'
import { authenticate } from '../middleware/auth.js'

const router = Router()
router.use(authenticate)

const PRICE_IDS = {
  starter: 'price_1Sy6Xh2RefYoI3elvygukJbG',
  professional: 'price_1Sy6Xr2RefYoI3el0ipY4fdF',
  enterprise: 'price_1Sy6Y02RefYoI3el5Jq2zgSm',
}

// POST /api/stripe/checkout
router.post('/checkout', async (req, res, next) => {
  try {
    const { plan } = req.body
    if (!plan || !PRICE_IDS[plan]) {
      return res.status(400).json({ error: `Invalid plan: ${plan}` })
    }

    const stripeKey = process.env.STRIPE_SECRET_KEY
    if (!stripeKey) throw new Error('STRIPE_SECRET_KEY is not set')

    const stripe = new Stripe(stripeKey, { apiVersion: '2025-08-27.basil' })

    const customers = await stripe.customers.list({ email: req.userEmail, limit: 1 })
    let customerId
    if (customers.data.length > 0) {
      customerId = customers.data[0].id
    }

    const origin = process.env.FRONTEND_URL || 'http://localhost:5173'

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      customer_email: customerId ? undefined : req.userEmail,
      line_items: [{ price: PRICE_IDS[plan], quantity: 1 }],
      mode: 'subscription',
      success_url: `${origin}/subscription-success`,
      cancel_url: `${origin}/#pricing`,
    })

    res.json({ url: session.url })
  } catch (err) {
    next(err)
  }
})

// POST /api/stripe/portal
router.post('/portal', async (req, res, next) => {
  try {
    const stripeKey = process.env.STRIPE_SECRET_KEY
    if (!stripeKey) throw new Error('STRIPE_SECRET_KEY is not set')

    const stripe = new Stripe(stripeKey, { apiVersion: '2025-08-27.basil' })

    const customers = await stripe.customers.list({ email: req.userEmail, limit: 1 })
    if (customers.data.length === 0) {
      return res.status(404).json({ error: 'No Stripe customer found. Please subscribe to a plan first.' })
    }

    const customerId = customers.data[0].id
    const origin = process.env.FRONTEND_URL || 'http://localhost:5173'

    const portalSession = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: `${origin}/dashboard`,
    })

    res.json({ url: portalSession.url })
  } catch (err) {
    next(err)
  }
})

export default router
