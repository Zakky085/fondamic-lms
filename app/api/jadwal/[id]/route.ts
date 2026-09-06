import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/mongodb";
import Jadwal from "@/models/Jadwal";
import { logActivity } from "@/lib/logActivity";

export async function PUT(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const { hari, jamKe, pukul, kelas, mapel, guru } = await req.json();

    await connectDB();
    await Jadwal.findByIdAndUpdate(id, { hari, jamKe, pukul, kelas, mapel, guru });

    const session = await getServerSession(authOptions);
    await logActivity(
      session?.user?.name || "Admin",
      session?.user?.role || "admin",
      `Memperbarui jadwal kelas: ${kelas}`,
      "ubah"
    );

    return NextResponse.json({ message: "Jadwal berhasil diperbarui" });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    await connectDB();
    await Jadwal.findByIdAndDelete(id);

    const session = await getServerSession(authOptions);
    await logActivity(
      session?.user?.name || "Admin",
      session?.user?.role || "admin",
      "Menghapus jadwal kelas",
      "hapus"
    );

    return NextResponse.json({ message: "Jadwal berhasil dihapus" });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}