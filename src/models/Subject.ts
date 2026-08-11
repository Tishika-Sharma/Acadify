import mongoose, { Schema } from "mongoose";

const SubtopicSchema = new Schema({
  name: { type: String, required: true },
  status: { type: String, enum: ["not_started", "done"], default: "not_started" },
});

const TopicSchema = new Schema({
  chapter: { type: String, default: "" },
  name: { type: String, required: true },
  selfDifficulty: { type: Number, min: 1, max: 5, default: 3 },
  selfConfidence: { type: Number, min: 1, max: 5, default: 3 },
  quizScore: { type: Number, min: 0, max: 100, default: null },
  status: { type: String, enum: ["not_started", "in_progress", "done"], default: "not_started" },
  subtopics: [SubtopicSchema],
  customDurationMinutes: { type: Number, default: null },
  lastStudiedDate: { type: Date, default: null },
});

const SubjectSchema = new Schema({
  userId: { type: String, required: true },
  name: { type: String, required: true },
  color: { type: String, default: "#7B6EF6" },
  difficulty: { type: Number, min: 1, max: 5, default: 3 },
  weightage: { type: Number, default: null },
  examDate: { type: Date, default: null },
  targetScore: { type: String, default: "" },
  examNotes: { type: String, default: "" },
  topics: [TopicSchema],
});

export default mongoose.models.Subject || mongoose.model("Subject", SubjectSchema);