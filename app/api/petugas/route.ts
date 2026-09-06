import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { logActivity } from "@/lib/logActivity";

export async function GET() {
  await connectDB();
  const petugas = await User.find({ role: { $in: ["kepala-sekolah", "kurikulum"] } })
    .select("-password")
    .sort({ createdAt: -1 });
  return NextResponse.json(petugas);
}

export async function POST(req: NextRequest) {
  try {
    const { name, email, password, role } = await req.json();

    if (!name || !email || !password || !role) {
      return NextResponse.json({ error: "Semua field wajib diisi" }, { status: 400 });
    }

    if (!["kepala-sekolah", "kurikulum"].includes(role)) {
      return NextResponse.json({ error: "Jabatan tidak valid" }, { status: 400 });
    }

    await connectDB();

    const existing = await User.findOne({ email });
    if (existing) {
      return NextResponse.json({ error: "Username sudah terdaftar" }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newPetugas = await User.create({ name, email, password: hashedPassword, role });

    const session = await getServerSession(authOptions);
    await logActivity(
      session?.user?.name || "Admin",
      session?.user?.role || "admin",
      `Menambahkan petugas baru: ${name}`,
      "tambah"
    );

    return NextResponse.json({ message: "Petugas berhasil ditambahkan", id: newPetugas._id }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}