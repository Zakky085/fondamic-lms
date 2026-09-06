import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/mongodb";
import Kelas from "@/models/Kelas";
import { logActivity } from "@/lib/logActivity";

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const { nama, jurusan, waliKelas, kapasitas } = await req.json();

    await connectDB();
    await Kelas.findByIdAndUpdate(id, { nama, jurusan, waliKelas, kapasitas });

    const session = await getServerSession(authOptions);
    await logActivity(
      session?.user?.name || "Admin",
      session?.user?.role || "admin",
      `Memperbarui data kelas: ${nama} ${jurusan}`,
      "ubah",
    );

    return NextResponse.json({ message: "Data kelas berhasil diperbarui" });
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
    await Kelas.findByIdAndDelete(id);

    const session = await getServerSession(authOptions);
    await logActivity(
      session?.user?.name || "Admin",
      session?.user?.role || "admin",
      "Menghapus data kelas",
      "hapus",
    );

    return NextResponse.json({ message: "Kelas berhasil dihapus" });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 },
    );
  }
}
