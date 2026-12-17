import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Kelas from "@/models/Kelas";
import Asesmen from "@/models/Asesmen";
import Materi from "@/models/Materi";

export async function GET() {
  await connectDB();

  const totalSiswa = await User.countDocuments({ role: "siswa" });
  const totalGuru = await User.countDocuments({ role: "guru" });
  const totalPetugas = await User.countDocuments({ role: { $in: ["kepala-sekolah", "kurikulum"] } });
  const totalAdmin = await User.countDocuments({ role: "admin" });
  const kelasAktif = await Kelas.countDocuments();

  const mapelUnik = await User.distinct("mapel", { role: "guru", mapel: { $ne: null } });

  const totalTugas = await Asesmen.countDocuments({ type: "tugas" });
  const totalMateri = await Materi.countDocuments();
  const akunNonaktif = await User.countDocuments({ aktif: false });

  const totalPengguna = totalSiswa + totalGuru + totalPetugas + totalAdmin;

  return NextResponse.json({
    totalPengguna,
    totalSiswa,
    totalGuru,
    totalPetugas,
    kelasAktif,
    mataPelajaran: mapelUnik.length,
    peranAktif: 5,
    totalTugas,
    totalMateri,
    akunNonaktif,
  });
}