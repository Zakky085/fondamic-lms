import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Submission from "@/models/Submission";
import Asesmen from "@/models/Asesmen";

type SoalItem = {
  jawabanBenar?: unknown;
  [key: string]: unknown;
};

export async function GET(req: NextRequest) {
  const asesmenId = req.nextUrl.searchParams.get("asesmenId");
  if (!asesmenId) {
    return NextResponse.json({ error: "asesmenId wajib diisi" }, { status: 400 });
  }

  await connectDB();
  const asesmen = await Asesmen.findById(asesmenId);
  const list = await Submission.find({ asesmenId }).sort({ createdAt: -1 }).lean();

  if (asesmen && (asesmen.type === "kuis" || asesmen.type === "ujian") && asesmen.soalList?.length) {
    const withSkor = list.map((sub) => {
      let skor: number | undefined = undefined;
      if (sub.jawabanSiswa && sub.jawabanSiswa.length > 0) {
        let benar = 0;
        (asesmen.soalList as SoalItem[]).forEach((soal, i: number) => {
          if (sub.jawabanSiswa?.[i] === soal.jawabanBenar) benar++;
        });
        skor = Math.round((benar / asesmen.soalList!.length) * 100);
      }
      return { ...sub, skor };
    });
    return NextResponse.json(withSkor);
  }

  return NextResponse.json(list);
}