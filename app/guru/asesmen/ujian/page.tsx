"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface UjianItem {
  _id: string;
  judul: string;
  subtitle: string;
  kelas: string;
  durasi?: string;
  tanggalBuka?: string;
  tanggalTutup?: string;
  terkumpul: number;
}

interface KelasItem {
  tingkat: string;
  jurusan: string;
  nomorKelas: string;
  kapasitas: number;
}

interface SubmissionItem {
  _id: string;
  namaSiswa: string;
  skor?: number;
}

export default function UjianDetailPage() {
  const [ujianList, setUjianList] = useState<UjianItem[]>([]);
  const [kelasList, setKelasList] = useState<KelasItem[]>([]);
  const [selectedUjian, setSelectedUjian] = useState<UjianItem | null>(null);
  const [submissions, setSubmissions] = useState<SubmissionItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUjian = async () => {
    setLoading(true);
    const [ujianRes, kelasRes] = await Promise.all([fetch("/api/asesmen?type=ujian"), fetch("/api/kelas")]);
    setUjianList(await ujianRes.json());
    setKelasList(await kelasRes.json());
    setLoading(false);
  };

  useEffect(() => {
    fetchUjian();
  }, []);

  const fetchSubmissions = async (ujian: UjianItem) => {
    setSelectedUjian(ujian);
    const res = await fetch(`/api/submission?asesmenId=${ujian._id}`);
    setSubmissions(await res.json());
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Yakin mau hapus ujian ini?")) return;
    await fetch(`/api/asesmen/${id}`, { method: "DELETE" });
    if (selectedUjian?._id === id) {
      setSelectedUjian(null);
      setSubmissions([]);
    }
    fetchUjian();
  };

  const getKapasitas = (kelasStr: string) => {
    const match = kelasList.find((k) => `${k.tingkat} ${k.jurusan} ${k.nomorKelas}` === kelasStr);
    return match?.kapasitas ?? "-";
  };

  return (
    <div>
      <div className="flex items-center gap-2 mb-6">
        <Link href="/guru/asesmen" className="text-gray-500 hover:text-[#1c3d34]">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-2xl font-bold text-[#1c3d34]">Ujian Online</h1>
      </div>

      {loading ? (
        <p className="text-gray-500">Memuat data...</p>
      ) : (
        <table className="w-full text-left mb-10">
          <thead>
            <tr className="border-b border-gray-300 text-gray-700">
              <th className="pb-2 pr-4 font-medium">Judul ujian</th>
              <th className="pb-2 pr-4 font-medium">Kelas</th>
              <th className="pb-2 pr-4 font-medium">Buka - Tutup</th>
              <th className="pb-2 pr-4 font-medium">Terkumpul</th>
              <th className="pb-2 font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {ujianList.map((u) => (
              <tr
                key={u._id}
                onClick={() => fetchSubmissions(u)}
                className={`border-b border-gray-100 cursor-pointer hover:bg-gray-50 ${
                  selectedUjian?._id === u._id ? "bg-blue-50" : ""
                }`}
              >
                <td className="py-3 pr-4">{u.judul}</td>
                <td className="py-3 pr-4">{u.kelas}</td>
                <td className="py-3 pr-4">
                  {u.tanggalBuka || "-"} s/d {u.tanggalTutup || "-"}
                </td>
                <td className="py-3 pr-4">
                  {u.terkumpul}/{getKapasitas(u.kelas)}
                </td>
                <td className="py-3 flex gap-2" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => handleDelete(u._id)}
                    className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded font-medium text-sm"
                  >
                    Hapus
                  </button>
                </td>
              </tr>
            ))}
            {ujianList.length === 0 && (
              <tr>
                <td colSpan={5} className="py-6 text-center text-gray-400">
                  Belum ada ujian dibuat
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}

      {selectedUjian && (
        <div>
          <h2 className="text-lg font-bold text-[#1c3d34] mb-3">Hasil ujian: {selectedUjian.judul}</h2>
          <p className="text-xs text-gray-500 mb-3">
            Skor dihitung otomatis oleh sistem berdasarkan jawaban siswa, tidak bisa diubah manual.
          </p>
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-300 text-gray-700">
                <th className="pb-2 pr-4 font-medium">Nama siswa</th>
                <th className="pb-2 font-medium">Skor (Otomatis)</th>
              </tr>
            </thead>
            <tbody>
              {submissions.map((s) => (
                <tr key={s._id} className="border-b border-gray-100">
                  <td className="py-3 pr-4">{s.namaSiswa}</td>
                  <td className="py-3">
                    {s.skor !== undefined ? (
                      <span className="font-semibold text-[#1c3d34]">{s.skor}</span>
                    ) : (
                      <span className="text-gray-400 text-xs">Belum dinilai sistem</span>
                    )}
                  </td>
                </tr>
              ))}
              {submissions.length === 0 && (
                <tr>
                  <td colSpan={2} className="py-6 text-center text-gray-400">
                    Belum ada siswa yang mengerjakan
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}