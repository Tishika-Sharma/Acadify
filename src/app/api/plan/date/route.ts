import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import PlanDay from "@/models/PlanDay";
import { getSessionUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  await connectDB();
  const dateStr = req.nextUrl.searchParams.get("date");
  if (!dateStr) {
    return NextResponse.json({ error: "date search parameter is required" }, { status: 400 });
  }

  const session = await getSessionUser();
  const paramUserId = req.nextUrl.searchParams.get("userId");
  const userId = session?.userId || paramUserId;

  if (!userId) {
    return NextResponse.json({ error: "userId is required" }, { status: 400 });
  }

  const date = new Date(dateStr);
  date.setHours(0, 0, 0, 0);

  const planDay = await PlanDay.findOne({ userId, date });
  return NextResponse.json({ planDay: planDay ?? null });
}