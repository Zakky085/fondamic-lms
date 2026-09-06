import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Kelas from "@/models/Kelas";
import Jadwal from "@/models/Jadwal";
import { logActivity } from "@/lib/logActivity";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function GET() {
  await connectDB();

  const users = await User.find().lean();
  const kelas = await Kelas.find().lean();
  const jadwal = await Jadwal.find().lean();

  const backupData = {
    tanggal: new Date().toISOString(),
    users,
    kelas,
    jadwal,
  };

  const session = await getServerSession(authOptions);
  await logActivity(session?.user?.name || "Admin", session?.user?.role || "admin", "Mencadangkan database", "tambah");

  return new NextResponse(JSON.stringify(backupData, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="backup-fondamic-${Date.now()}.json"`,
    },
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    await connectDB();

    if (body.users) {
      await User.deleteMany({});
      await User.insertMany(body.users);
    }
    if (body.kelas) {
      await Kelas.deleteMany({});
      await Kelas.insertMany(body.kelas);
    }
    if (body.jadwal) {
      await Jadwal.deleteMany({});
      await Jadwal.insertMany(body.jadwal);
    }

    const session = await getServerSession(authOptions);
    await logActivity(session?.user?.name || "Admin", session?.user?.role || "admin", "Memulihkan data dari backup", "ubah");

    return NextResponse.json({ message: "Data berhasil dipulihkan" });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Gagal memulihkan data, pastikan file backup valid" }, { status: 500 });
  }
}