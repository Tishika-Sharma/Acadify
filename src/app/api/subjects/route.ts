import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Subject from "@/models/Subject";
import { getSessionUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  await connectDB();
  const session = await getSessionUser();
  const paramUserId = req.nextUrl.searchParams.get("userId");
  const userId = session?.userId || paramUserId;

  if (!userId) {
    return NextResponse.json([]);
  }

  const subjects = await Subject.find({ userId });
  return NextResponse.json(subjects);
}

export async function POST(req: NextRequest) {
  await connectDB();
  const body = await req.json();
  const session = await getSessionUser();
  const userId = session?.userId || body?.userId;

  if (!userId) {
    return NextResponse.json({ error: "userId is required" }, { status: 400 });
  }

  const subject = await Subject.create({ ...body, userId });
  return NextResponse.json(subject);
}