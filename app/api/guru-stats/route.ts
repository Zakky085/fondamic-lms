import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Jadwal from "@/models/Jadwal";
import Materi from "@/models/Materi";
import Asesmen from "@/models/Asesmen";
import Nilai from "@/models/Nilai";

export async function GET() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "guru") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();

  const namaGuru = session.user.name;

  const jadwalGuru = await Jadwal.find({ guru: namaGuru }).sort({
    hari: 1,
    jamKe: 1,
  });
  const kelasUnik = Array.from(new Set(jadwalGuru.map((j) => j.kelas)));

  const jumlahSiswa =
    kelasUnik.length > 0
      ? await User.countDocuments({ role: "siswa", kelas: { $in: kelasUnik } })
      : 0;

  const jumlahMateri = await Materi.countDocuments({ guru: namaGuru });
  const jumlahKuis = await Asesmen.countDocuments({
    guru: namaGuru,
    type: "kuis",
  });
  const jumlahUjian = await Asesmen.countDocuments({
    guru: namaGuru,
    type: "ujian",
  });
  const jumlahTugas = await Asesmen.countDocuments({
    guru: namaGuru,
    type: "tugas",
  });
  const jumlahPenilaian = await Nilai.countDocuments({ guru: namaGuru });

  return NextResponse.json({
    jumlahSiswa,
    kelasDiajar: kelasUnik.length,
    jadwal: jadwalGuru.map((j) => ({
      hari: j.hari,
      jamKe: j.jamKe,
      pukul: j.pukul,
      kelas: j.kelas,
      mapel: j.mapel,
    })),
    jumlahMateri,
    jumlahKuis,
    jumlahUjian,
    jumlahTugas,
    jumlahPenilaian,
  });
}
