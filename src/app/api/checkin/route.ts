import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import DailyLog from "@/models/DailyLog";
import { getSessionUser } from "@/lib/auth";

function startOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

// GET — fetch today's existing check-in
export async function GET(req: NextRequest) {
  await connectDB();
  const session = await getSessionUser();
  const paramUserId = req.nextUrl.searchParams.get("userId");
  const userId = session?.userId || paramUserId;

  if (!userId) {
    return NextResponse.json({ log: null });
  }

  const log = await DailyLog.findOne({ userId, date: startOfToday() });
  return NextResponse.json({ log: log ?? null });
}

// POST — upsert today's DailyLog with morning check-in fields
export async function POST(req: NextRequest) {
  await connectDB();
  const body = await req.json();

  const { sleepHours, mood, stressLevel, waterIntake, exercised, userId: bodyUserId } = body;

  const session = await getSessionUser();
  const userId = session?.userId || bodyUserId;

  if (!userId) {
    return NextResponse.json({ error: "User authentication required" }, { status: 401 });
  }

  if (sleepHours == null || mood == null || stressLevel == null) {
    return NextResponse.json(
      { error: "sleepHours, mood, and stressLevel are required." },
      { status: 400 }
    );
  }

  const today = startOfToday();

  const log = await DailyLog.findOneAndUpdate(
    { userId, date: today },
    {
      $set: {
        sleepHours,
        mood,
        stressLevel,
        waterIntake: waterIntake ?? null,
        exercised: !!exercised,
      },
    },
    { upsert: true, new: true }
  );

  return NextResponse.json({ log });
}