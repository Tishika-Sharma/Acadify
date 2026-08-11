import mongoose, { Schema } from "mongoose";

const DailyLogSchema = new Schema({
  userId: { type: String, required: true },

  // The date this log applies to — normalized to midnight so there's
  // exactly one DailyLog per user per calendar day (enforced below).
  date: { type: Date, required: true },

  // Morning check-in fields — today's state
  sleepHours: { type: Number, min: 0, max: 24, default: null },
  mood: { type: Number, min: 1, max: 5, default: null },
  stressLevel: { type: Number, min: 1, max: 5, default: null },
  waterIntake: { type: Number, min: 0, default: null }, // glasses of water
  exercised: { type: Boolean, default: false },

  // Morning check-in fields — reflecting on yesterday
  actualHoursStudied: { type: Number, min: 0, default: null },
  perceivedDifficulty: { type: Number, min: 1, max: 5, default: null },

  // Evening check-in field — fills in later the same day.
  // This is the ML training label (Phase 4b) — kept nullable since it's
  // only set once the user completes their evening check-in.
  actualProductivity: { type: Number, min: 1, max: 5, default: null },
}, { timestamps: true });

// One DailyLog per user per day — prevents accidental duplicate check-ins
// for the same date, and makes upsert-by-date straightforward.
DailyLogSchema.index({ userId: 1, date: 1 }, { unique: true });

export default mongoose.models.DailyLog || mongoose.model("DailyLog", DailyLogSchema);