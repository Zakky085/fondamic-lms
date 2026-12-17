import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Asesmen from "@/models/Asesmen";
import Submission from "@/models/Submission";
import Jadwal from "@/models/Jadwal";
import Materi from "@/models/Materi";

const HARI_LIST = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "siswa") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();

  const siswaData = await User.findById(session.user.id);
  const kelasSiswa = siswaData?.kelas || "";
  const namaSiswa = session.user.name || "";

  const kuisList = await Asesmen.find({ type: "kuis", kelas: kelasSiswa });
  const ujianList = await Asesmen.find({ type: "ujian", kelas: kelasSiswa });
  const tugasList = await Asesmen.find({ type: "tugas", kelas: kelasSiswa }).sort({ createdAt: -1 });
  const materiList = await Materi.find({ kelas: kelasSiswa }).sort({ createdAt: -1 }).limit(3);

  const submissions = await Submission.find({ namaSiswa });
  const submittedMap = new Map(submissions.map((s) => [s.asesmenId.toString(), s]));

  const now = new Date();

  const kuisTersedia = kuisList.filter((k) => !submittedMap.has(k._id.toString())).length;

  const ujianTersedia = ujianList.filter((u) => {
    if (submittedMap.has(u._id.toString())) return false;
    const buka = u.tanggalBuka ? new Date(u.tanggalBuka) : null;
    const tutup = u.tanggalTutup ? new Date(u.tanggalTutup) : null;
    if (buka && now < buka) return false;
    if (tutup && now > tutup) return false;
    return true;
  }).length;

  let tugasBelum = 0;
  let tugasMenunggu = 0;
  let tugasDeadlineDekat = 0;
  const duaHariLagi = new Date();
  duaHariLagi.setDate(duaHariLagi.getDate() + 2);

  tugasList.forEach((t) => {
    const sub = submittedMap.get(t._id.toString());
    if (!sub) {
      tugasBelum++;
      if (t.tenggat) {
        const tgl = new Date(t.tenggat);
        if (tgl <= duaHariLagi && tgl >= now) tugasDeadlineDekat++;
      }
    } else if (sub.nilai === undefined || sub.nilai === null) {
      tugasMenunggu++;
    }
  });

  const tugasTerbaru = tugasList.slice(0, 3).map((t) => {
    const sub = submittedMap.get(t._id.toString());
    let status: "Belum" | "Menunggu Penilaian" | "Dinilai" = "Belum";
    let nilai: number | undefined = undefined;
    if (sub) {
      if (sub.nilai !== undefined && sub.nilai !== null) {
        status = "Dinilai";
        nilai = sub.nilai;
      } else {
        status = "Menunggu Penilaian";
      }
    }
    return { judul: t.judul, status, nilai };
  });

  const hariIni = HARI_LIST[now.getDay()];
  const jadwalHariIni = await Jadwal.find({ kelas: kelasSiswa, hari: hariIni }).sort({ jamKe: 1 });

  return NextResponse.json({
    kelas: kelasSiswa,
    kuisTersedia,
    ujianTersedia,
    tugasStats: {
      total: tugasList.length,
      belum: tugasBelum,
      menunggu: tugasMenunggu,
      deadlineDekat: tugasDeadlineDekat,
    },
    tugasTerbaru,
    materiTerbaru: materiList.map((m) => ({ judul: m.judul, format: m.format, keterangan: m.keterangan })),
    jadwalHariIni: jadwalHariIni.map((j) => ({ jamKe: j.jamKe, pukul: j.pukul, mapel: j.mapel, guru: j.guru })),
    hariIni,
  });
}