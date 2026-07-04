import mongoose from 'mongoose'

const audienceSegmentSchema = new mongoose.Schema(
  {
    user_id: { type: String, required: true },
    name: { type: String, required: true },
    description: { type: String },
    criteria: { type: mongoose.Schema.Types.Mixed, default: [] },
    logic_operator: { type: String, default: 'AND' },
    is_dynamic: { type: Boolean, default: true },
    cached_count: { type: Number },
    last_calculated_at: { type: Date },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
)

export default mongoose.model('AudienceSegment', audienceSegmentSchema)
