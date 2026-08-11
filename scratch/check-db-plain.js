const mongoose = require("mongoose");

const MONGODB_URI = "mongodb://tishishar2_db_user:0MOZ9bkCKawhqnJK@ac-fdvl97h-shard-00-00.ualspu3.mongodb.net:27017,ac-fdvl97h-shard-00-01.ualspu3.mongodb.net:27017,ac-fdvl97h-shard-00-02.ualspu3.mongodb.net:27017/?ssl=true&replicaSet=atlas-ztufk6-shard-0&authSource=admin&appName=Cluster0";
const DEMO_USER_ID = "demo-user-1";

const TopicSchema = new mongoose.Schema({
  name: { type: String, required: true },
  selfDifficulty: { type: Number, min: 1, max: 5, default: 3 },
  selfConfidence: { type: Number, min: 1, max: 5, default: 3 },
  quizScore: { type: Number, min: 0, max: 100, default: null },
  status: { type: String, enum: ["not_started", "in_progress", "done"], default: "not_started" },
  lastStudiedDate: { type: Date, default: null },
});

const SubjectSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  name: { type: String, required: true },
  color: { type: String, default: "#7B6EF6" },
  weightage: { type: Number, default: null },
  examDate: { type: Date, default: null },
  topics: [TopicSchema],
});

const Subject = mongoose.models.Subject || mongoose.model("Subject", SubjectSchema);

async function run() {
  await mongoose.connect(MONGODB_URI);
  console.log("Connected to MongoDB successfully!");
  const subjects = await Subject.find({ userId: DEMO_USER_ID }).lean();
  console.log("Subjects found:", subjects.length);
  console.log(JSON.stringify(subjects, null, 2));
  process.exit(0);
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
