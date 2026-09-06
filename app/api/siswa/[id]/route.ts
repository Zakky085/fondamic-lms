import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { logActivity } from "@/lib/logActivity";

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const { name, email, kelas, password } = await req.json();

    await connectDB();

    const updateData: {
      name: string;
      email: string;
      kelas: string;
      password?: string;
    } = {
      name,
      email,
      kelas,
    };

    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    await User.findByIdAndUpdate(id, updateData);

    const session = await getServerSession(authOptions);
    await logActivity(
      session?.user?.name || "Admin",
      session?.user?.role || "admin",
      `Memperbarui data siswa: ${name}`,
      "ubah",
    );

    return NextResponse.json({ message: "Data siswa berhasil diperbarui" });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    await connectDB();
    await User.findByIdAndDelete(id);

    const session = await getServerSession(authOptions);
    await logActivity(
      session?.user?.name || "Admin",
      session?.user?.role || "admin",
      "Menghapus data siswa",
      "hapus",
    );

    return NextResponse.json({ message: "Siswa berhasil dihapus" });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 },
    );
  }
}
