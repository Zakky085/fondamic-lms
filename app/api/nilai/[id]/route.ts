import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/mongodb";
import Nilai from "@/models/Nilai";
import { logActivity } from "@/lib/logActivity";

const KKM = 75;

function hitungAkhir(tugas?: number, kuis?: number, ujian?: number) {
  const nilai = [tugas, kuis, ujian].filter(
    (n): n is number => typeof n === "number" && !isNaN(n),
  );
  if (nilai.length === 0) return undefined;
  return Math.round(nilai.reduce((a, b) => a + b, 0) / nilai.length);
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "guru") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;

    await connectDB();
    const existing = await Nilai.findById(id);
    if (!existing) {
      return NextResponse.json(
        { error: "Data tidak ditemukan" },
        { status: 404 },
      );
    }
    if (existing.locked) {
      return NextResponse.json(
        { error: "Rekap nilai sudah dikunci, tidak bisa diubah" },
        { status: 403 },
      );
    }

    const { namaSiswa, kelas, nilaiTugas, nilaiKuis, nilaiUjian } =
      await req.json();
    const nilaiAkhir = hitungAkhir(nilaiTugas, nilaiKuis, nilaiUjian);
    const status =
      nilaiAkhir !== undefined && nilaiAkhir >= KKM ? "Lulus" : "Tidak Lulus";

    await Nilai.findByIdAndUpdate(id, {
      namaSiswa,
      kelas,
      nilaiTugas,
      nilaiKuis,
      nilaiUjian,
      nilaiAkhir,
      status,
    });

    await logActivity(
      session.user.name || "Guru",
      "guru",
      `Memperbarui nilai siswa: ${namaSiswa}`,
      "ubah",
    );

    return NextResponse.json({ message: "Nilai berhasil diperbarui" });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "guru") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;

    await connectDB();
    const existing = await Nilai.findById(id);
    if (!existing) {
      return NextResponse.json(
        { error: "Data tidak ditemukan" },
        { status: 404 },
      );
    }
    if (existing.locked) {
      return NextResponse.json(
        { error: "Rekap nilai sudah dikunci, tidak bisa dihapus" },
        { status: 403 },
      );
    }

    await Nilai.findByIdAndDelete(id);

    await logActivity(
      session.user.name || "Guru",
      "guru",
      `Menghapus data nilai: ${existing.namaSiswa}`,
      "hapus",
    );

    return NextResponse.json({ message: "Nilai berhasil dihapus" });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 },
    );
  }
}
