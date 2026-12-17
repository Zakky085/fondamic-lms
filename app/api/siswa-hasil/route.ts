import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Asesmen from "@/models/Asesmen";
import Submission from "@/models/Submission";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "siswa") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();

  const siswaData = await User.findById(session.user.id);
  const kelasSiswa = siswaData?.kelas || "";
  const namaSiswa = session.user.name || "";

  const semuaAsesmen = await Asesmen.find({ kelas: kelasSiswa }).lean();
  const semuaSubmission = await Submission.find({ namaSiswa });

  const riwayat = semuaSubmission
    .map((sub) => {
      const asesmen = semuaAsesmen.find(
        (a) => a._id.toString() === sub.asesmenId.toString(),
      );
      if (!asesmen) return null;

      let skor: number | undefined = sub.nilai;
      if (
        (asesmen.type === "kuis" || asesmen.type === "ujian") &&
        sub.jawabanSiswa &&
        asesmen.soalList?.length
      ) {
        let benar = 0;
        asesmen.soalList.forEach(
          (soal: { jawabanBenar: string }, i: number) => {
            if (sub.jawabanSiswa?.[i] === soal.jawabanBenar) benar++;
          },
        );
        skor = Math.round((benar / asesmen.soalList.length) * 100);
      }

      return {
        judul: asesmen.judul,
        jenis: asesmen.type,
        tanggal: sub.createdAt,
        skor,
      };
    })
    .filter(
      (r): r is NonNullable<typeof r> => r !== null && r.skor !== undefined,
    );

  const nilaiValid = riwayat.map((r) => r.skor!);
  const nilaiRerata =
    nilaiValid.length > 0
      ? Math.round(nilaiValid.reduce((a, b) => a + b, 0) / nilaiValid.length)
      : 0;

  const totalKuis = semuaAsesmen.filter((a) => a.type === "kuis").length;
  const kuisSelesai = riwayat.filter((r) => r.jenis === "kuis").length;

  const totalUjian = semuaAsesmen.filter((a) => a.type === "ujian").length;
  const ujianSelesai = riwayat.filter((r) => r.jenis === "ujian").length;

  const totalTugas = semuaAsesmen.filter((a) => a.type === "tugas").length;
  const tugasSelesai = riwayat.filter((r) => r.jenis === "tugas").length;

  return NextResponse.json({
    nilaiRerata,
    kuisSelesai,
    totalKuis,
    ujianSelesai,
    totalUjian,
    tugasSelesai,
    totalTugas,
    riwayat: riwayat.sort(
      (a, b) => new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime(),
    ),
  });
}
