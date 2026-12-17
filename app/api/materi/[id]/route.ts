import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Materi from "@/models/Materi";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { logActivity } from "@/lib/logActivity";

export async function PUT(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const { judul, kelas, format, keterangan, fileName, fileUrl } = await req.json();

    await connectDB();
    await Materi.findByIdAndUpdate(id, { judul, kelas, format, keterangan, fileName, fileUrl });

    const session = await getServerSession(authOptions);
    await logActivity(
      session?.user?.name || "Guru",
      "guru",
      `Memperbarui materi: ${judul}`,
      "ubah"
    );

    return NextResponse.json({ message: "Materi berhasil diperbarui" });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    await connectDB();
    await Materi.findByIdAndDelete(id);

    const session = await getServerSession(authOptions);
    await logActivity(
      session?.user?.name || "Guru",
      "guru",
      "Menghapus materi",
      "hapus"
    );

    return NextResponse.json({ message: "Materi berhasil dihapus" });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}