import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/mongodb";
import Asesmen from "@/models/Asesmen";
import Submission from "@/models/Submission";
import { logActivity } from "@/lib/logActivity";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "guru") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const type = req.nextUrl.searchParams.get("type");
  await connectDB();

  const filter: Record<string, string> = { guru: session.user.name || "" };
  if (type) filter.type = type;

  const list = await Asesmen.find(filter).sort({ createdAt: -1 }).lean();

  const withCount = await Promise.all(
    list.map(async (item) => {
      const terkumpul = await Submission.countDocuments({
        asesmenId: item._id,
      });
      return { ...item, terkumpul };
    }),
  );

  return NextResponse.json(withCount);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "guru") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const {
      type,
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
    } = await req.json();

    if (!type || !judul || !kelas) {
      return NextResponse.json(
        { error: "Judul dan kelas wajib diisi" },
        { status: 400 },
      );
    }

    await connectDB();
    const newItem = await Asesmen.create({
      type,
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
      guru: session.user.name,
    });

    await logActivity(
      session.user.name || "Guru",
      "guru",
      `Membuat ${type} baru: ${judul}`,
      "tambah",
    );

    return NextResponse.json(
      { message: "Berhasil dibuat", id: newItem._id },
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
