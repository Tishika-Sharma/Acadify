import { connectDB } from "./src/lib/mongodb.js";
import Subject from "./src/models/Subject.js";
import { DEMO_USER_ID } from "./src/lib/constants.js";

async function run() {
  await connectDB();
  const subjects = await Subject.find({ userId: DEMO_USER_ID }).lean();
  console.log("Subjects in DB:", JSON.stringify(subjects, null, 2));
  process.exit(0);
}

run().catch(console.error);
