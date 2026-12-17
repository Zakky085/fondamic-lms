import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Jadwal from "@/models/Jadwal";
import Kelas from "@/models/Kelas";

export async function GET() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "guru") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();

  const namaGuru = session.user.name;

  const jadwalGuru = await Jadwal.find({ guru: namaGuru });
  const kelasUnik = Array.from(new Set(jadwalGuru.map((j) => j.kelas)));

  const semuaKelas = await Kelas.find();
  const jurusanMap: Record<string, string> = {};
  semuaKelas.forEach((k) => {
    jurusanMap[`${k.tingkat} ${k.jurusan} ${k.nomorKelas}`] = k.jurusan;
  });

  const jurusanSet = new Set<string>();
  kelasUnik.forEach((k) => {
    if (jurusanMap[k]) jurusanSet.add(jurusanMap[k]);
  });

  const guruData = await User.findOne({ name: namaGuru, role: "guru" });

  const siswaList =
    kelasUnik.length > 0
      ? await User.find({ role: "siswa", kelas: { $in: kelasUnik } }).select(
          "name email kelas",
        )
      : [];

  const siswaWithJurusan = siswaList.map((s) => ({
    name: s.name,
    email: s.email,
    kelas: s.kelas,
    jurusan: jurusanMap[s.kelas] || "-",
  }));

  return NextResponse.json({
    jumlahSiswa: siswaList.length,
    kelasDiajar: kelasUnik.length,
    mapel: guruData?.mapel || "-",
    jurusanList: Array.from(jurusanSet),
    siswa: siswaWithJurusan,
  });
}
