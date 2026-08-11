import mongoose, { Schema } from "mongoose";

const PlanSessionSchema = new Schema({
  // References into Subject.topics — since topics are embedded in Subject,
  // we store both ids so the scheduler and UI don't need extra lookups.
  subjectId: { type: Schema.Types.ObjectId, required: true },
  topicId: { type: Schema.Types.ObjectId, required: true },

  // Denormalized display fields — avoids a join just to render a session card.
  // These are snapshotted at generation time; if a topic gets renamed later,
  // past plan days still show what it was called when the session was made.
  subjectName: { type: String, required: true },
  topicName: { type: String, required: true },

  complexity: { type: String, enum: ["easy", "medium", "hard"], required: true },
  durationMinutes: { type: Number, required: true, min: 5 },

  status: {
    type: String,
    enum: ["planned", "done", "carried_over"],
    default: "planned",
  },

  // Track calibration and progress feedback
  timeFeedback: { type: String, enum: ["too_short", "perfect", "too_long"], default: null },
  timeAdjustment: { type: Number, default: 0 },
  subtopicsSnapshot: [{ name: String, completed: Boolean }],

  // Plain-language explanation for why this session was scheduled here —
  // generated via template strings in the scheduler, never free text from an LLM.
  reasonNote: { type: String, default: "" },
});

const PlanDaySchema = new Schema({
  userId: { type: String, required: true },
  date: { type: Date, required: true },

  capacityScore: { type: Number, min: 0, max: 100, required: true },
  capacitySource: { type: String, enum: ["heuristic", "model"], required: true },

  // The one-line banner shown at the top of the dashboard (Phase 4d rules)
  dailyRecommendation: { type: String, default: "" },

  sessions: [PlanSessionSchema],
}, { timestamps: true });

// One PlanDay per user per date — the scheduler upserts against this,
// so generating twice for the same day updates in place rather than duplicating.
PlanDaySchema.index({ userId: 1, date: 1 }, { unique: true });

export default mongoose.models.PlanDay || mongoose.model("PlanDay", PlanDaySchema);