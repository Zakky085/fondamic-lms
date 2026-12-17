import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/mongodb";
import Kelas from "@/models/Kelas";
import { logActivity } from "@/lib/logActivity";

export async function GET() {
  await connectDB();
  const kelas = await Kelas.find().sort({ createdAt: -1 });
  return NextResponse.json(kelas);
}

export async function POST(req: NextRequest) {
  try {
    const { tingkat, jurusan, nomorKelas, waliKelas, kapasitas } = await req.json();

    if (!tingkat || !jurusan || !nomorKelas || !waliKelas || !kapasitas) {
      return NextResponse.json({ error: "Semua field wajib diisi" }, { status: 400 });
    }

    await connectDB();
    const newKelas = await Kelas.create({ tingkat, jurusan, nomorKelas, waliKelas, kapasitas });

    const session = await getServerSession(authOptions);
    await logActivity(
      session?.user?.name || "Admin",
      session?.user?.role || "admin",
      `Menambahkan kelas baru: ${tingkat} ${jurusan} ${nomorKelas}`,
      "tambah"
    );

    return NextResponse.json({ message: "Kelas berhasil ditambahkan", id: newKelas._id }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}