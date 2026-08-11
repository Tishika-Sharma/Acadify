import mongoose, { Schema, Document, Model } from "mongoose";

export interface IMentalHealthCheckin extends Document {
  userId: string;
  date: Date;
  mood: "energized" | "focused" | "neutral" | "anxious" | "exhausted";
  stressLevel: number;
  sleepHours: number;
  completedTopicNames: string[];
  revisionTopicNames: string[];
  notes?: string;
  createdAt: Date;
}

const MentalHealthCheckinSchema = new Schema<IMentalHealthCheckin>(
  {
    userId: { type: String, required: true },
    date: { type: Date, required: true },
    mood: {
      type: String,
      enum: ["energized", "focused", "neutral", "anxious", "exhausted"],
      default: "focused",
    },
    stressLevel: { type: Number, min: 1, max: 5, default: 2 },
    sleepHours: { type: Number, default: 7 },
    completedTopicNames: [{ type: String }],
    revisionTopicNames: [{ type: String }],
    notes: { type: String, default: "" },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const MentalHealthCheckin: Model<IMentalHealthCheckin> =
  mongoose.models.MentalHealthCheckin ||
  mongoose.model<IMentalHealthCheckin>("MentalHealthCheckin", MentalHealthCheckinSchema);

export default MentalHealthCheckin;
