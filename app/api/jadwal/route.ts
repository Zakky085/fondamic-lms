import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/mongodb";
import Jadwal from "@/models/Jadwal";
import { logActivity } from "@/lib/logActivity";

export async function GET() {
  await connectDB();
  const jadwal = await Jadwal.find().sort({ createdAt: -1 });
  return NextResponse.json(jadwal);
}

export async function POST(req: NextRequest) {
  try {
    const { hari, jamKe, pukul, kelas, mapel, guru } = await req.json();

    if (!hari || !jamKe || !pukul || !kelas || !mapel || !guru) {
      return NextResponse.json({ error: "Semua field wajib diisi" }, { status: 400 });
    }

    await connectDB();
    const newJadwal = await Jadwal.create({ hari, jamKe, pukul, kelas, mapel, guru });

    const session = await getServerSession(authOptions);
    await logActivity(
      session?.user?.name || "Admin",
      session?.user?.role || "admin",
      `Menambahkan jadwal baru: ${mapel} - ${kelas}`,
      "tambah"
    );

    return NextResponse.json({ message: "Jadwal berhasil ditambahkan", id: newJadwal._id }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}