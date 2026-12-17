import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/mongodb";
import Materi from "@/models/Materi";
import { logActivity } from "@/lib/logActivity";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "guru") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const list = await Materi.find({ guru: session.user.name }).sort({
    createdAt: -1,
  });

  return NextResponse.json(list);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "guru") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { judul, kelas, format, keterangan, fileName, fileUrl } =
      await req.json();

    if (!judul || !kelas || !format) {
      return NextResponse.json(
        { error: "Judul, kelas, dan format wajib diisi" },
        { status: 400 },
      );
    }

    await connectDB();
    const newItem = await Materi.create({
      judul,
      kelas,
      format,
      keterangan,
      fileName,
      fileUrl,
      guru: session.user.name,
    });

    await logActivity(
      session.user.name || "Guru",
      "guru",
      `Mengunggah materi baru: ${judul}`,
      "tambah",
    );

    return NextResponse.json(
      { message: "Materi berhasil dibuat", id: newItem._id },
      { status: 201 },
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 },
    );
  }
}
