import mongoose from 'mongoose'

const subscriberSchema = new mongoose.Schema(
  {
    user_id: { type: String, required: true },
    email: { type: String, required: true },
    name: { type: String },
    status: {
      type: String,
      enum: ['active', 'unsubscribed', 'bounced', 'complained'],
      default: 'active',
    },
    tags: [{ type: String }],
    location: { type: String },
    country: { type: String },
    last_engaged_at: { type: Date },
    open_count: { type: Number, default: 0 },
    click_count: { type: Number, default: 0 },
    custom_attributes: { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
)

subscriberSchema.index({ user_id: 1, email: 1 }, { unique: true })

export default mongoose.model('Subscriber', subscriberSchema)
