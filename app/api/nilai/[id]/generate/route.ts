import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/mongodb";
import Nilai from "@/models/Nilai";
import { hitungNilaiTugas, hitungNilaiKuisUjian, hitungAkhir, KKM } from "@/lib/hitungNilai";

export async function POST(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "guru") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  await connectDB();

  const nilaiRecord = await Nilai.findById(id);
  if (!nilaiRecord) {
    return NextResponse.json({ error: "Data tidak ditemukan" }, { status: 404 });
  }
  if (nilaiRecord.locked) {
    return NextResponse.json({ error: "Rekap nilai sudah dikunci" }, { status: 403 });
  }

  const guru = session.user.name || "";
  const nilaiTugas = await hitungNilaiTugas(nilaiRecord.namaSiswa, guru);
  const nilaiKuis = await hitungNilaiKuisUjian(nilaiRecord.namaSiswa, guru, "kuis");
  const nilaiUjian = await hitungNilaiKuisUjian(nilaiRecord.namaSiswa, guru, "ujian");
  const nilaiAkhir = hitungAkhir(nilaiTugas, nilaiKuis, nilaiUjian);
  const status = nilaiAkhir !== undefined && nilaiAkhir >= KKM ? "Lulus" : "Tidak Lulus";

  await Nilai.findByIdAndUpdate(id, { nilaiTugas, nilaiKuis, nilaiUjian, nilaiAkhir, status });

  return NextResponse.json({ message: "Nilai berhasil diperbarui dari sistem" });
}