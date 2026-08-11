import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import PlanDay from "@/models/PlanDay";
import Subject from "@/models/Subject";

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();

    const { sessionId, status, timeFeedback, timeAdjustment, completedSubtopics } = body;

    if (!sessionId || !status) {
      return NextResponse.json(
        { error: "sessionId and status are required." },
        { status: 400 }
      );
    }

    // 1. Find the PlanDay document containing this session ID
    const planDay = await PlanDay.findOne({ "sessions._id": sessionId });
    if (!planDay) {
      return NextResponse.json({ error: "Session plan day not found." }, { status: 404 });
    }

    // Find the specific session subdocument
    const session = planDay.sessions.id(sessionId);
    if (!session) {
      return NextResponse.json({ error: "Session not found." }, { status: 404 });
    }

    // Update session stats
    session.status = status;
    session.timeFeedback = timeFeedback || null;
    session.timeAdjustment = Number(timeAdjustment) || 0;

    // Snapshot the subtopics for this session logs
    if (completedSubtopics && Array.isArray(completedSubtopics)) {
      session.subtopicsSnapshot = completedSubtopics.map((subName: string) => ({
        name: subName,
        completed: true,
      }));
    }

    await planDay.save();

    // 2. Find the corresponding Subject document to sync progress and adjust prediction timings
    const subject = await Subject.findById(session.subjectId);
    if (subject) {
      const topic = subject.topics.id(session.topicId);
      if (topic) {
        // Sync subtopics completed state
        if (completedSubtopics && Array.isArray(completedSubtopics)) {
          for (const sub of topic.subtopics) {
            sub.status = completedSubtopics.includes(sub.name) ? "done" : "not_started";
          }

          // Check if all subtopics are completed to set overall topic completion status
          const totalSubtopics = topic.subtopics.length;
          const completedCount = topic.subtopics.filter((st: any) => st.status === "done").length;

          if (completedCount === totalSubtopics && totalSubtopics > 0) {
            topic.status = "done";
          } else if (completedCount > 0) {
            topic.status = "in_progress";
          } else {
            topic.status = "not_started";
          }
        } else {
          // If no subtopic data provided but status is marked done, complete overall topic
          if (status === "done") {
            topic.status = "done";
            for (const sub of topic.subtopics) {
              sub.status = "done";
            }
          }
        }

        // Apply Time-prediction calibration: calculate new perfect slot duration
        if (Number(timeAdjustment) !== 0) {
          const scheduledDuration = session.durationMinutes;
          // Capped between 5 minutes minimum and 180 minutes maximum
          const calibratedDuration = Math.min(
            180,
            Math.max(5, scheduledDuration + Number(timeAdjustment))
          );
          topic.customDurationMinutes = calibratedDuration;
        }

        // Update last studied timestamp
        topic.lastStudiedDate = new Date();

        await subject.save();
      }
    }

    return NextResponse.json({
      success: true,
      message: "Session logged and calibrated successfully!",
    });
  } catch (err) {
    console.error("Error in session logging API:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Internal Server Error" },
      { status: 500 }
    );
  }
}
