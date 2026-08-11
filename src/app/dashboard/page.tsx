import { connectDB } from "@/lib/mongodb";
import Subject from "@/models/Subject";
import PlanDay from "@/models/PlanDay";
import User from "@/models/User";
import { getSessionUser } from "@/lib/auth";
import DashboardClient from "./DashboardClient";

function startOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

export default async function DashboardPage() {
  await connectDB();
  const today = startOfToday();

  const session = await getSessionUser();
  let initialUser = null;
  let userIdToLoad = "demo-school-student";

  if (session) {
    const userDoc = await User.findById(session.userId).lean();
    if (userDoc) {
      initialUser = {
        id: userDoc._id.toString(),
        email: userDoc.email,
        userType: userDoc.userType || "school",
        name: userDoc.name || "",
      };
      userIdToLoad = initialUser.id;
    }
  }

  // Load user specific subjects & plan
  const subjectsRaw = await Subject.find({ userId: userIdToLoad }).lean();
  const planDayRaw = await PlanDay.findOne({ userId: userIdToLoad, date: today }).lean();

  const initialSubjects = JSON.parse(JSON.stringify(subjectsRaw));
  const initialPlanDay = planDayRaw ? JSON.parse(JSON.stringify(planDayRaw)) : null;

  return (
    <DashboardClient
      initialUser={initialUser}
      initialSubjects={initialSubjects}
      initialPlanDay={initialPlanDay}
    />
  );
}