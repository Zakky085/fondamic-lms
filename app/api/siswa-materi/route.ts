import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Materi from "@/models/Materi";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "siswa") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();

  const siswaData = await User.findById(session.user.id);
  const kelasSiswa = siswaData?.kelas || "";

  const list = await Materi.find({ kelas: kelasSiswa }).sort({ createdAt: -1 });

  return NextResponse.json(list);
}
