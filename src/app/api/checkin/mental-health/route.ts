import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import MentalHealthCheckin from "@/models/MentalHealthCheckin";
import Subject from "@/models/Subject";
import PlanDay from "@/models/PlanDay";

function startOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

export async function POST(req: Request) {
  try {
    const {
      userId,
      mood,
      stressLevel,
      sleepHours,
      completedTopicNames = [],
      revisionTopicNames = [],
      notes = "",
    } = await req.json();

    if (!userId) {
      return NextResponse.json({ error: "userId is required" }, { status: 400 });
    }

    await connectDB();
    const today = startOfToday();

    // Create or update today's mental health checkin
    let checkin = await MentalHealthCheckin.findOne({ userId, date: today });
    if (!checkin) {
      checkin = new MentalHealthCheckin({
        userId,
        date: today,
        mood,
        stressLevel,
        sleepHours,
        completedTopicNames,
        revisionTopicNames,
        notes,
      });
    } else {
      checkin.mood = mood;
      checkin.stressLevel = stressLevel;
      checkin.sleepHours = sleepHours;
      checkin.completedTopicNames = completedTopicNames;
      checkin.revisionTopicNames = revisionTopicNames;
      checkin.notes = notes;
    }
    await checkin.save();

    // Update topic statuses in Subject models for completed items
    if (completedTopicNames.length > 0) {
      const subjects = await Subject.find({ userId });
      for (const sub of subjects) {
        let modified = false;
        for (const topic of sub.topics) {
          if (completedTopicNames.includes(topic.name)) {
            topic.status = "done";
            topic.lastStudiedDate = new Date();
            modified = true;
          }
        }
        if (modified) {
          await sub.save();
        }
      }
    }

    // Also update today's plan sessions status if topic matches
    const planDay = await PlanDay.findOne({ userId, date: today });
    if (planDay && planDay.sessions) {
      let planModified = false;
      for (const sess of planDay.sessions) {
        if (completedTopicNames.includes(sess.topicName)) {
          sess.status = "done";
          planModified = true;
        }
      }
      if (planModified) {
        await planDay.save();
      }
    }

    return NextResponse.json({
      success: true,
      message: "Daily Mental Health & Progress Check-in saved successfully",
      checkin,
    });
  } catch (err: any) {
    console.error("Error saving mental health check-in:", err);
    return NextResponse.json(
      { error: err.message || "Failed to save mental health check-in" },
      { status: 500 }
    );
  }
}
