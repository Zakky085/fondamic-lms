import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import ActivityLog from "@/models/ActivityLog";

export async function GET(req: NextRequest) {
  await connectDB();

  const role = req.nextUrl.searchParams.get("role");
  const nama = req.nextUrl.searchParams.get("nama");

  const filter: Record<string, string> = {};
  if (nama) filter.namaPengguna = nama;
  else if (role) filter.role = role;

  const logs = await ActivityLog.find(filter).sort({ createdAt: -1 }).limit(100);
  return NextResponse.json(logs);
}