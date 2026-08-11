import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Subject from "@/models/Subject";
import { DEMO_USER_ID } from "@/lib/constants";
import { PREDEFINED_SHEETS } from "@/lib/predefinedSheets";
import { SCHOOL_PREDEFINED_SUBJECTS } from "@/lib/schoolPredefined";

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const { sheetId, action, classLevel = "all", userId = DEMO_USER_ID } = await req.json();

    if (!sheetId || !action) {
      return NextResponse.json(
        { error: "sheetId and action are required." },
        { status: 400 }
      );
    }

    // Search in both PREDEFINED_SHEETS and SCHOOL_PREDEFINED_SUBJECTS
    const standardSheet = PREDEFINED_SHEETS.find((s) => s.id === sheetId);
    const schoolSheet = SCHOOL_PREDEFINED_SUBJECTS.find((s) => s.id === sheetId);

    const sheet = standardSheet || schoolSheet;

    if (!sheet) {
      return NextResponse.json(
        { error: `Preset with ID "${sheetId}" not found.` },
        { status: 404 }
      );
    }

    if (action === "track") {
      // Formulate subject name if class specific (or keep base name)
      const targetSubjectName = classLevel !== "all" ? `${sheet.name} (${classLevel})` : sheet.name;

      // Check if already tracked for this userId
      const existing = await Subject.findOne({ userId, name: targetSubjectName });
      if (existing) {
        return NextResponse.json({ message: "Already tracked", subject: existing });
      }

      // Map topics based on preset type
      let topicsPayload: any[] = [];

      if (schoolSheet) {
        let filteredChapters = schoolSheet.chapters;
        if (classLevel === "Class 11" || classLevel === "Class 12") {
          filteredChapters = schoolSheet.chapters.filter((ch) => ch.classLevel === classLevel);
        }

        topicsPayload = filteredChapters.flatMap((ch) =>
          ch.topics.map((t) => ({
            chapter: `${ch.classLevel} - Chapter ${ch.chapterNumber}: ${ch.title}`,
            name: `${t.code} ${t.name}`,
            selfDifficulty: 3,
            selfConfidence: 2,
            customDurationMinutes: t.estimatedMinutes || 90,
            status: "not_started",
          }))
        );
      } else if (standardSheet) {
        topicsPayload = standardSheet.topics.map((t) => ({
          name: t.name,
          selfDifficulty: t.selfDifficulty,
          selfConfidence: t.selfConfidence,
          status: "not_started",
          subtopics: (t.subtopics || []).map((subName) => ({
            name: subName,
            status: "not_started",
          })),
        }));
      }

      // Create new subject from preset definition
      const subject = await Subject.create({
        userId,
        name: targetSubjectName,
        color: sheet.accentColor,
        weightage: 4,
        topics: topicsPayload,
      });

      return NextResponse.json({ message: "Tracked successfully", subject });
    } else if (action === "untrack") {
      // Remove subject for this userId (matches either base name or class specific name)
      const deleted = await Subject.deleteMany({
        userId,
        $or: [
          { name: sheet.name },
          { name: `${sheet.name} (Class 11)` },
          { name: `${sheet.name} (Class 12)` },
        ],
      });
      return NextResponse.json({ message: "Untracked successfully", deleted });
    } else {
      return NextResponse.json(
        { error: 'Invalid action. Must be "track" or "untrack".' },
        { status: 400 }
      );
    }
  } catch (err) {
    console.error("Error in tracking API:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Internal Server Error" },
      { status: 500 }
    );
  }
}
