import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Subject from "@/models/Subject";
import { getSessionUser } from "@/lib/auth";

function durationFromDifficulty(diff: number): number {
  switch (Number(diff)) {
    case 1: return 30;
    case 2: return 45;
    case 3: return 60;
    case 4: return 90;
    case 5: return 120;
    default: return 60;
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const session = await getSessionUser();

    const {
      action,
      userId: bodyUserId,
      subjectId,
      subjectName,
      color,
      topicId,
      topicName,
      newTopicName,
      subtopicName,
      difficulty = 3,
      duration,
      subtopics = [],
    } = body;

    const userId = session?.userId || bodyUserId;

    if (!userId) {
      return NextResponse.json({ error: "User authentication required" }, { status: 401 });
    }

    if (!action) {
      return NextResponse.json({ error: "action is required." }, { status: 400 });
    }

    if (action === "add_subject") {
      if (!subjectName) {
        return NextResponse.json({ error: "subjectName is required for add_subject." }, { status: 400 });
      }

      const existing = await Subject.findOne({ userId, name: subjectName });
      if (existing) {
        return NextResponse.json({ error: "A subject with this name already exists." }, { status: 400 });
      }

      const calculatedDuration = duration || durationFromDifficulty(difficulty);

      const parsedSubtopics = Array.isArray(subtopics)
        ? subtopics.filter((st: string) => typeof st === "string" && st.trim() !== "").map((stName: string) => ({
            name: stName.trim(),
            status: "not_started",
          }))
        : [];

      const subject = await Subject.create({
        userId,
        name: subjectName,
        color: color || "#8B5CF6",
        difficulty: Number(difficulty) || 3,
        weightage: 4,
        topics: [
          {
            name: topicName || "General Introduction",
            selfDifficulty: Number(difficulty) || 3,
            selfConfidence: 3,
            customDurationMinutes: calculatedDuration,
            status: "not_started",
            subtopics: parsedSubtopics,
          },
        ],
      });

      return NextResponse.json({ message: "Custom subject created successfully", subject });
    }

    if (action === "add_topic") {
      if (!subjectId || !topicName) {
        return NextResponse.json({ error: "subjectId and topicName are required." }, { status: 400 });
      }

      const calculatedDuration = duration || durationFromDifficulty(difficulty);

      const parsedSubtopics = Array.isArray(subtopics)
        ? subtopics.filter((st: string) => typeof st === "string" && st.trim() !== "").map((stName: string) => ({
            name: stName.trim(),
            status: "not_started",
          }))
        : [];

      const newTopic = {
        name: topicName,
        selfDifficulty: Number(difficulty) || 3,
        selfConfidence: 3,
        customDurationMinutes: calculatedDuration,
        status: "not_started",
        subtopics: parsedSubtopics,
      };

      const updated = await Subject.findByIdAndUpdate(
        subjectId,
        { $push: { topics: newTopic } },
        { new: true }
      );

      return NextResponse.json({ message: "Topic added successfully", subject: updated });
    }

    if (action === "update_topic") {
      if (!subjectId || (!topicId && !topicName)) {
        return NextResponse.json({ error: "subjectId and topic identifier required." }, { status: 400 });
      }

      const subject = await Subject.findById(subjectId);
      if (!subject) {
        return NextResponse.json({ error: "Subject not found." }, { status: 404 });
      }

      const topic = topicId 
        ? subject.topics.id(topicId)
        : subject.topics.find((t: any) => t.name === topicName);

      if (!topic) {
        return NextResponse.json({ error: "Topic not found." }, { status: 404 });
      }

      if (newTopicName) topic.name = newTopicName;
      if (difficulty !== undefined) {
        topic.selfDifficulty = Number(difficulty);
        topic.customDurationMinutes = durationFromDifficulty(Number(difficulty));
      }

      if (Array.isArray(subtopics)) {
        const existingMap = new Map(topic.subtopics.map((st: any) => [st.name, st.status]));
        topic.subtopics = subtopics
          .filter((stName: string) => typeof stName === "string" && stName.trim() !== "")
          .map((stName: string) => ({
            name: stName.trim(),
            status: existingMap.get(stName.trim()) || "not_started",
          }));
      }

      await subject.save();
      return NextResponse.json({ message: "Topic updated successfully", subject });
    }

    if (action === "delete_topic") {
      if (!subjectId || !topicName) {
        return NextResponse.json({ error: "subjectId and topicName are required." }, { status: 400 });
      }

      const updated = await Subject.findByIdAndUpdate(
        subjectId,
        { $pull: { topics: { name: topicName } } },
        { new: true }
      );

      return NextResponse.json({ message: "Topic removed successfully", subject: updated });
    }

    if (action === "add_subtopic") {
      if (!subjectId || !topicName || !subtopicName) {
        return NextResponse.json({ error: "subjectId, topicName, and subtopicName are required." }, { status: 400 });
      }

      const updated = await Subject.findOneAndUpdate(
        { _id: subjectId, "topics.name": topicName },
        {
          $push: {
            "topics.$.subtopics": { name: subtopicName.trim(), status: "not_started" },
          },
        },
        { new: true }
      );

      return NextResponse.json({ message: "Subtopic added", subject: updated });
    }

    if (action === "delete_subtopic") {
      if (!subjectId || !topicName || !subtopicName) {
        return NextResponse.json({ error: "subjectId, topicName, and subtopicName are required." }, { status: 400 });
      }

      const updated = await Subject.findOneAndUpdate(
        { _id: subjectId, "topics.name": topicName },
        {
          $pull: {
            "topics.$.subtopics": { name: subtopicName },
          },
        },
        { new: true }
      );

      return NextResponse.json({ message: "Subtopic deleted", subject: updated });
    }

    if (action === "delete_subject") {
      if (!subjectId) {
        return NextResponse.json({ error: "subjectId is required for delete_subject." }, { status: 400 });
      }

      const deleted = await Subject.findOneAndDelete({ _id: subjectId, userId });
      return NextResponse.json({ message: "Subject removed successfully", deleted });
    }

    return NextResponse.json({ error: "Invalid action type." }, { status: 400 });
  } catch (err: any) {
    console.error("Error in custom subject API:", err);
    return NextResponse.json(
      { error: err.message || "Failed to process subject operation" },
      { status: 500 }
    );
  }
}
