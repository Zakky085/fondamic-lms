import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/mongodb";
import Nilai from "@/models/Nilai";
import { logActivity } from "@/lib/logActivity";
import { hitungNilaiTugas, hitungNilaiKuisUjian, hitungAkhir, KKM } from "@/lib/hitungNilai";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "guru") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const list = await Nilai.find({ guru: session.user.name }).sort({ createdAt: -1 });
  return NextResponse.json(list);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "guru") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { namaSiswa, kelas } = await req.json();

    if (!namaSiswa || !kelas) {
      return NextResponse.json({ error: "Nama siswa dan kelas wajib diisi" }, { status: 400 });
    }

    await connectDB();
    const guru = session.user.name || "";

    const nilaiTugas = await hitungNilaiTugas(namaSiswa, guru);
    const nilaiKuis = await hitungNilaiKuisUjian(namaSiswa, guru, "kuis");
    const nilaiUjian = await hitungNilaiKuisUjian(namaSiswa, guru, "ujian");
    const nilaiAkhir = hitungAkhir(nilaiTugas, nilaiKuis, nilaiUjian);
    const status = nilaiAkhir !== undefined && nilaiAkhir >= KKM ? "Lulus" : "Tidak Lulus";

    const newItem = await Nilai.create({
      namaSiswa,
      kelas,
      nilaiTugas,
      nilaiKuis,
      nilaiUjian,
      nilaiAkhir,
      status,
      guru,
    });

    await logActivity(guru || "Guru", "guru", `Menambahkan nilai untuk siswa: ${namaSiswa}`, "tambah");

    return NextResponse.json({ message: "Nilai berhasil disimpan", id: newItem._id }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}