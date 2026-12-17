"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface TugasItem {
  _id: string;
  judul: string;
  subtitle: string;
  kelas: string;
  tenggat?: string;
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
  fileName?: string;
  fileUrl?: string;
  nilai?: number;
}

export default function TugasDetailPage() {
  const [tugasList, setTugasList] = useState<TugasItem[]>([]);
  const [kelasList, setKelasList] = useState<KelasItem[]>([]);
  const [selectedTugas, setSelectedTugas] = useState<TugasItem | null>(null);
  const [submissions, setSubmissions] = useState<SubmissionItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTugas = async () => {
    setLoading(true);

    const [tugasRes, kelasRes] = await Promise.all([
      fetch("/api/asesmen?type=tugas"),
      fetch("/api/kelas"),
    ]);

    setTugasList(await tugasRes.json());
    setKelasList(await kelasRes.json());
    setLoading(false);
  };

  useEffect(() => {
    fetchTugas();
  }, []);

  const fetchSubmissions = async (tugas: TugasItem) => {
    setSelectedTugas(tugas);

    const res = await fetch(
      `/api/submission?asesmenId=${tugas._id}`
    );

    setSubmissions(await res.json());
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Yakin mau hapus tugas ini?")) return;

    await fetch(`/api/asesmen/${id}`, {
      method: "DELETE",
    });

    if (selectedTugas?._id === id) {
      setSelectedTugas(null);
      setSubmissions([]);
    }

    fetchTugas();
  };

  const handleNilaiSave = async (
    submissionId: string,
    nilai: number
  ) => {
    if (isNaN(nilai)) return;

    await fetch(`/api/submission/${submissionId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ nilai }),
    });
  };

  const getKapasitas = (kelasStr: string) => {
    const match = kelasList.find(
      (k) =>
        `${k.tingkat} ${k.jurusan} ${k.nomorKelas}` === kelasStr
    );

    return match?.kapasitas ?? "-";
  };

  return (
    <div>
      <div className="flex items-center gap-2 mb-6">
        <Link
          href="/guru/asesmen"
          className="text-gray-500 hover:text-[#1c3d34]"
        >
          <ArrowLeft size={20} />
        </Link>

        <h1 className="text-2xl font-bold text-[#1c3d34]">
          Tugas
        </h1>
      </div>

      {loading ? (
        <p className="text-gray-500">Memuat data...</p>
      ) : (
        <table className="w-full text-left mb-10">
          <thead>
            <tr className="border-b border-gray-300 text-gray-700">
              <th className="pb-2 pr-4 font-medium">
                Judul tugas
              </th>
              <th className="pb-2 pr-4 font-medium">Kelas</th>
              <th className="pb-2 pr-4 font-medium">Tenggat</th>
              <th className="pb-2 pr-4 font-medium">
                Terkumpul
              </th>
              <th className="pb-2 font-medium">Aksi</th>
            </tr>
          </thead>

          <tbody>
            {tugasList.map((t) => (
              <tr
                key={t._id}
                onClick={() => fetchSubmissions(t)}
                className={`border-b border-gray-100 cursor-pointer hover:bg-gray-50 ${
                  selectedTugas?._id === t._id
                    ? "bg-blue-50"
                    : ""
                }`}
              >
                <td className="py-3 pr-4">{t.judul}</td>

                <td className="py-3 pr-4">{t.kelas}</td>

                <td className="py-3 pr-4">
                  {t.tenggat || "-"}
                </td>

                <td className="py-3 pr-4">
                  {t.terkumpul}/{getKapasitas(t.kelas)}
                </td>

                <td
                  className="py-3 flex gap-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    onClick={() => handleDelete(t._id)}
                    className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded font-medium text-sm"
                  >
                    Hapus
                  </button>
                </td>
              </tr>
            ))}

            {tugasList.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="py-6 text-center text-gray-400"
                >
                  Belum ada tugas dibuat
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}

      {selectedTugas && (
        <div>
          <h2 className="text-lg font-bold text-[#1c3d34] mb-3">
            Tugas terkumpul: {selectedTugas.judul}
          </h2>

          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-300 text-gray-700">
                <th className="pb-2 pr-4 font-medium">
                  Nama siswa
                </th>
                <th className="pb-2 pr-4 font-medium">
                  File
                </th>
                <th className="pb-2 pr-4 font-medium">
                  Nilai
                </th>
                <th className="pb-2 font-medium">
                  Aksi
                </th>
              </tr>
            </thead>

            <tbody>
              {submissions.map((s) => (
                <tr
                  key={s._id}
                  className="border-b border-gray-100"
                >
                  <td className="py-3 pr-4">
                    {s.namaSiswa}
                  </td>

                  <td className="py-3 pr-4">
                    {s.fileName || "-"}
                  </td>

                  <td className="py-3 pr-4">
                    <input
                      type="number"
                      defaultValue={s.nilai}
                      onBlur={(e) =>
                        handleNilaiSave(
                          s._id,
                          Number(e.target.value)
                        )
                      }
                      className="w-20 border border-gray-300 rounded px-2 py-1 text-sm"
                    />
                  </td>

                  <td className="py-3">
                    {s.fileUrl ? (
                      <a
                        href={s.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#3a7fd6] font-medium hover:underline"
                      >
                        Lihat File
                      </a>
                    ) : (
                      <span className="text-gray-400">
                        -
                      </span>
                    )}
                  </td>
                </tr>
              ))}

              {submissions.length === 0 && (
                <tr>
                  <td
                    colSpan={4}
                    className="py-6 text-center text-gray-400"
                  >
                    Belum ada tugas terkumpul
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