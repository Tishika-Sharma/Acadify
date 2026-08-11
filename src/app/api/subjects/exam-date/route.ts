import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Subject from "@/models/Subject";

export async function POST(req: Request) {
  try {
    const { subjectId, examDate, targetScore, examNotes, userId } = await req.json();

    if (!subjectId) {
      return NextResponse.json({ error: "subjectId is required" }, { status: 400 });
    }

    await connectDB();

    const subject = await Subject.findById(subjectId);
    if (!subject) {
      return NextResponse.json({ error: "Subject not found" }, { status: 404 });
    }

    if (examDate !== undefined) {
      subject.examDate = examDate ? new Date(examDate) : null;
    }
    if (targetScore !== undefined) {
      subject.targetScore = targetScore;
    }
    if (examNotes !== undefined) {
      subject.examNotes = examNotes;
    }

    await subject.save();

    return NextResponse.json({
      success: true,
      message: "Exam date and target planner updated",
      subject,
    });
  } catch (err: any) {
    console.error("Error updating exam date:", err);
    return NextResponse.json(
      { error: err.message || "Failed to update exam date" },
      { status: 500 }
    );
  }
}
