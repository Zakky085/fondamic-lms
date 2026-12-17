import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/mongodb";
import { hitungNilaiTugas, hitungNilaiKuisUjian, hitungAkhir, KKM } from "@/lib/hitungNilai";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "guru") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { namaSiswa } = await req.json();
  if (!namaSiswa) {
    return NextResponse.json({ error: "Nama siswa wajib diisi" }, { status: 400 });
  }

  await connectDB();
  const guru = session.user.name || "";

  const nilaiTugas = await hitungNilaiTugas(namaSiswa, guru);
  const nilaiKuis = await hitungNilaiKuisUjian(namaSiswa, guru, "kuis");
  const nilaiUjian = await hitungNilaiKuisUjian(namaSiswa, guru, "ujian");
  const nilaiAkhir = hitungAkhir(nilaiTugas, nilaiKuis, nilaiUjian);
  const status = nilaiAkhir !== undefined && nilaiAkhir >= KKM ? "Lulus" : "Tidak Lulus";

  return NextResponse.json({ nilaiTugas, nilaiKuis, nilaiUjian, nilaiAkhir, status });
}