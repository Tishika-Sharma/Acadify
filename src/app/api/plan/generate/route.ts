import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Subject from "@/models/Subject";
import DailyLog from "@/models/DailyLog";
import PlanDay from "@/models/PlanDay";
import { DEFAULT_BASE_MAX_MINUTES } from "@/lib/constants";
import { computeHeuristicCapacity } from "@/lib/capacity";
import { generateDailySessions, TopicInput } from "@/lib/scheduler";
import { computeDailyRecommendation } from "@/lib/recommendation";
import { getSessionUser } from "@/lib/auth";

function startOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

export async function POST(req: Request) {
  try {
    await connectDB();
    const today = startOfToday();

    // 1. Resolve userId from session or request body
    const session = await getSessionUser();
    let bodyUserId = null;

    try {
      const body = await req.json();
      bodyUserId = body?.userId;
    } catch (e) {
      // JSON body may be empty
    }

    const userId = session?.userId || bodyUserId;

    if (!userId) {
      return NextResponse.json(
        { error: "User authentication required to generate study plan." },
        { status: 401 }
      );
    }

    // 2. Pull today's check-in for this user, or fall back to neutral defaults
    const todaysLog = await DailyLog.findOne({ userId, date: today });
    const capacityInputs = todaysLog
      ? {
          sleepHours: todaysLog.sleepHours,
          mood: todaysLog.mood,
          stressLevel: todaysLog.stressLevel,
          waterIntake: todaysLog.waterIntake,
          exercised: todaysLog.exercised,
        }
      : { sleepHours: 7, mood: 3, stressLevel: 3, waterIntake: 4, exercised: false };

    const capacityScore = computeHeuristicCapacity(capacityInputs);

    // 3. Pull real subjects for this user and flatten embedded topics into TopicInput[]
    const subjects = await Subject.find({ userId });

    if (subjects.length === 0) {
      return NextResponse.json(
        { error: "No active subjects found. Track or add subjects before generating a routine." },
        { status: 400 }
      );
    }

    const topics: TopicInput[] = subjects.flatMap((subject: any) =>
      subject.topics.map((topic: any) => ({
        topicId: topic.topicId ?? topic._id.toString(),
        subjectId: subject._id.toString(),
        subjectName: subject.name,
        topicName: topic.name,
        selfDifficulty: topic.selfDifficulty,
        selfConfidence: topic.selfConfidence,
        quizScore: topic.quizScore ?? null,
        status: topic.status ?? "not_started",
        lastStudiedDate: topic.lastStudiedDate ?? null,
        examDate: subject.examDate ?? null,
        weightage: subject.weightage ?? null,
        customDurationMinutes: topic.customDurationMinutes ?? null,
      }))
    );

    // 4. Run the deterministic scheduler
    const sessions = generateDailySessions(topics, capacityScore, DEFAULT_BASE_MAX_MINUTES);

    // 5. Compute recommendation banner
    const nearestExam = subjects
      .map((s: any) => s.examDate)
      .filter(Boolean)
      .map((d: Date) => Math.ceil((new Date(d).getTime() - Date.now()) / 86400000))
      .sort((a: number, b: number) => a - b)[0];

    const overdueCount = topics.filter((t) => {
      if (!t.lastStudiedDate) return true;
      const days = Math.floor((Date.now() - new Date(t.lastStudiedDate).getTime()) / 86400000);
      return days >= 3;
    }).length;

    const dailyRecommendation = computeDailyRecommendation({
      capacityScore,
      nearestExamDaysAway: nearestExam ?? null,
      overdueTopicsCount: overdueCount,
      recentPerceivedDifficulty: [],
    });

    // 6. Upsert today's PlanDay for this user
    const planDay = await PlanDay.findOneAndUpdate(
      { userId, date: today },
      {
        $set: {
          capacityScore,
          capacitySource: "heuristic",
          dailyRecommendation,
          sessions: sessions.map((s) => ({ ...s, status: "planned" })),
        },
      },
      { upsert: true, new: true }
    );

    return NextResponse.json({ planDay });
  } catch (err: any) {
    console.error("Error in plan generation API:", err);
    return NextResponse.json(
      { error: err.message || "Failed to generate study routine" },
      { status: 500 }
    );
  }
}