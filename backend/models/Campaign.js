import mongoose from 'mongoose'

const campaignSchema = new mongoose.Schema(
  {
    user_id: { type: String, required: true },
    name: { type: String, required: true },
    subject: { type: String },
    content: { type: String },
    status: {
      type: String,
      enum: ['draft', 'scheduled', 'active', 'completed'],
      default: 'draft',
    },
    scheduled_at: { type: Date },
    sent_count: { type: Number, default: 0 },
    open_count: { type: Number, default: 0 },
    click_count: { type: Number, default: 0 },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
)

export default mongoose.model('Campaign', campaignSchema)
