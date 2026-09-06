import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { logActivity } from "@/lib/logActivity";

export async function PUT(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const { name, email, role, password } = await req.json();

    if (role && !["kepala-sekolah", "kurikulum"].includes(role)) {
      return NextResponse.json({ error: "Jabatan tidak valid" }, { status: 400 });
    }

    await connectDB();

    const updateData: { name: string; email: string; role: string; password?: string } = {
      name,
      email,
      role,
    };

    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    await User.findByIdAndUpdate(id, updateData);

    const session = await getServerSession(authOptions);
    await logActivity(
      session?.user?.name || "Admin",
      session?.user?.role || "admin",
      `Memperbarui data petugas: ${name}`,
      "ubah"
    );

    return NextResponse.json({ message: "Data petugas berhasil diperbarui" });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    await connectDB();
    await User.findByIdAndDelete(id);

    const session = await getServerSession(authOptions);
    await logActivity(
      session?.user?.name || "Admin",
      session?.user?.role || "admin",
      "Menghapus data petugas",
      "hapus"
    );

    return NextResponse.json({ message: "Petugas berhasil dihapus" });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}