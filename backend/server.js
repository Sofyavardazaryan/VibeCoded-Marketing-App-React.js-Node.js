import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { connectDB } from './db/connection.js'
import authRoutes from './routes/auth.js'
import campaignsRoutes from './routes/campaigns.js'
import subscribersRoutes from './routes/subscribers.js'
import segmentsRoutes from './routes/segments.js'
import stripeRoutes from './routes/stripe.js'
import { errorHandler } from './middleware/errorHandler.js'

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }))
app.use(express.json())

app.use('/api/auth', authRoutes)
app.use('/api/campaigns', campaignsRoutes)
app.use('/api/subscribers', subscribersRoutes)
app.use('/api/segments', segmentsRoutes)
app.use('/api/stripe', stripeRoutes)

app.get('/api/health', (req, res) => res.json({ status: 'ok' }))

app.use(errorHandler)

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`MarketFlow backend running on port ${PORT}`)
    })
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB:', err.message)
    process.exit(1)
  })
