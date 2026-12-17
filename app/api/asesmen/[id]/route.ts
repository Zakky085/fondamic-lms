import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Asesmen from "@/models/Asesmen";
import Submission from "@/models/Submission";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { logActivity } from "@/lib/logActivity";

export async function PUT(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const { judul, subtitle, kelas, tenggat, durasi, tanggalBuka, tanggalTutup, lampiranName, lampiranUrl, soalList } =
      await req.json();

    await connectDB();
    await Asesmen.findByIdAndUpdate(id, {
      judul,
      subtitle,
      kelas,
      tenggat,
      durasi,
      tanggalBuka,
      tanggalTutup,
      lampiranName,
      lampiranUrl,
      soalList,
    });

    const session = await getServerSession(authOptions);
    await logActivity(
      session?.user?.name || "Guru",
      "guru",
      `Memperbarui asesmen: ${judul}`,
      "ubah"
    );

    return NextResponse.json({ message: "Berhasil diperbarui" });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    await connectDB();
    await Asesmen.findByIdAndDelete(id);
    await Submission.deleteMany({ asesmenId: id });

    const session = await getServerSession(authOptions);
    await logActivity(
      session?.user?.name || "Guru",
      "guru",
      "Menghapus asesmen",
      "hapus"
    );

    return NextResponse.json({ message: "Berhasil dihapus" });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}