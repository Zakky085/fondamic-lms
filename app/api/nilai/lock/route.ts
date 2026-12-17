import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/mongodb";
import Nilai from "@/models/Nilai";
import { logActivity } from "@/lib/logActivity";

export async function POST() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "guru") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  await Nilai.updateMany({ guru: session.user.name }, { locked: true });

  await logActivity(
    session.user.name || "Guru",
    "guru",
    "Mengunci rekap nilai dan mengirim ke Kurikulum",
    "ubah"
  );

  return NextResponse.json({ message: "Rekap nilai berhasil dikunci dan dikirim" });
}