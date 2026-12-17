import Asesmen from "@/models/Asesmen";
import Submission from "@/models/Submission";

export const KKM = 75;

type SoalObjek = {
  jawabanBenar?: unknown;
};

export async function hitungNilaiTugas(namaSiswa: string, guru: string) {
  const tugasList = await Asesmen.find({ guru, type: "tugas" });
  const ids = tugasList.map((a) => a._id);
  if (ids.length === 0) return undefined;

  const subs = await Submission.find({
    asesmenId: { $in: ids },
    namaSiswa,
    nilai: { $exists: true, $ne: null },
  });
  if (subs.length === 0) return undefined;

  const total = subs.reduce((sum, s) => sum + (s.nilai || 0), 0);
  return Math.round(total / subs.length);
}

export async function hitungNilaiKuisUjian(
  namaSiswa: string,
  guru: string,
  type: "kuis" | "ujian"
) {
  const asesmenList = await Asesmen.find({ guru, type });
  if (asesmenList.length === 0) return undefined;

  const ids = asesmenList.map((a) => a._id);
  const subs = await Submission.find({ asesmenId: { $in: ids }, namaSiswa });
  if (subs.length === 0) return undefined;

  let totalSkor = 0;
  let jumlahDinilai = 0;

  for (const sub of subs) {
    const asesmen = asesmenList.find(
      (a) => a._id.toString() === sub.asesmenId.toString()
    );
    if (!asesmen || !asesmen.soalList || asesmen.soalList.length === 0) continue;
    if (!sub.jawabanSiswa || sub.jawabanSiswa.length === 0) continue;

    let benar = 0;
    (asesmen.soalList as SoalObjek[]).forEach((soal, i: number) => {
      if (sub.jawabanSiswa?.[i] === soal.jawabanBenar) benar++;
    });
    const skor = Math.round((benar / asesmen.soalList.length) * 100);
    totalSkor += skor;
    jumlahDinilai++;
  }

  if (jumlahDinilai === 0) return undefined;
  return Math.round(totalSkor / jumlahDinilai);
}

export function hitungAkhir(tugas?: number, kuis?: number, ujian?: number) {
  const nilai = [tugas, kuis, ujian].filter(
    (n): n is number => typeof n === "number" && !isNaN(n)
  );
  if (nilai.length === 0) return undefined;
  return Math.round(nilai.reduce((a, b) => a + b, 0) / nilai.length);
}