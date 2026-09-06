import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import ActivityLog from "@/models/ActivityLog";

export async function GET() {
  await connectDB();
  const logs = await ActivityLog.find().sort({ createdAt: -1 }).limit(100);
  return NextResponse.json(logs);
}