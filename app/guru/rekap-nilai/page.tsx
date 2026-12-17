"use client";

import { useEffect, useState } from "react";

interface NilaiItem {
  _id: string;
  namaSiswa: string;
  kelas: string;
  nilaiTugas?: number;
  nilaiKuis?: number;
  nilaiUjian?: number;
  nilaiAkhir?: number;
  status: "Lulus" | "Tidak Lulus";
  locked: boolean;
}

interface SiswaOption {
  name: string;
  kelas: string;
}

interface Preview {
  nilaiTugas?: number;
  nilaiKuis?: number;
  nilaiUjian?: number;
  nilaiAkhir?: number;
  status: "Lulus" | "Tidak Lulus";
}

export default function RekapNilaiPage() {
  const [nilaiList, setNilaiList] = useState<NilaiItem[]>([]);
  const [siswaOptions, setSiswaOptions] = useState<SiswaOption[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<NilaiItem | null>(null);

  const [namaSiswa, setNamaSiswa] = useState("");
  const [kelasSiswa, setKelasSiswa] = useState("");
  const [preview, setPreview] = useState<Preview | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");
  const [showLockSuccess, setShowLockSuccess] = useState(false);
  const [locking, setLocking] = useState(false);

  const fetchData = async () => {
    const [nilaiRes, siswaRes] = await Promise.all([fetch("/api/nilai"), fetch("/api/guru-siswa")]);
    setNilaiList(await nilaiRes.json());
    const siswaData = await siswaRes.json();
    setSiswaOptions(siswaData.siswa || []);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openAddModal = () => {
    setEditingItem(null);
    setNamaSiswa("");
    setKelasSiswa("");
    setPreview(null);
    setError("");
    setShowModal(true);
  };

  const openEditModal = (item: NilaiItem) => {
    setEditingItem(item);
    setNamaSiswa(item.namaSiswa);
    setKelasSiswa(item.kelas);
    setPreview({
      nilaiTugas: item.nilaiTugas,
      nilaiKuis: item.nilaiKuis,
      nilaiUjian: item.nilaiUjian,
      nilaiAkhir: item.nilaiAkhir,
      status: item.status,
    });
    setError("");
    setShowModal(true);
  };

  const handlePilihSiswa = async (nama: string) => {
    const siswa = siswaOptions.find((s) => s.name === nama);
    setNamaSiswa(nama);
    setKelasSiswa(siswa?.kelas || "");
    setPreview(null);

    if (!nama) return;

    setLoadingPreview(true);
    const res = await fetch("/api/nilai/preview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ namaSiswa: nama }),
    });
    setPreview(await res.json());
    setLoadingPreview(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!namaSiswa) {
      setError("Pilih nama siswa terlebih dahulu");
      return;
    }

    const res = await fetch("/api/nilai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ namaSiswa, kelas: kelasSiswa }),
    });
    const data = await res.json();

    if (!res.ok) {
      setError(data.error || "Gagal menyimpan");
      return;
    }

    setShowModal(false);
    fetchData();
  };

  const handleRefreshDariSistem = async () => {
    if (!editingItem) return;
    setRefreshing(true);
    await fetch(`/api/nilai/${editingItem._id}/generate`, { method: "POST" });
    const res = await fetch("/api/nilai");
    const list: NilaiItem[] = await res.json();
    setNilaiList(list);
    const updated = list.find((n) => n._id === editingItem._id);
    if (updated) {
      setPreview({
        nilaiTugas: updated.nilaiTugas,
        nilaiKuis: updated.nilaiKuis,
        nilaiUjian: updated.nilaiUjian,
        nilaiAkhir: updated.nilaiAkhir,
        status: updated.status,
      });
    }
    setRefreshing(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Yakin mau hapus data nilai ini? Tindakan ini tidak bisa dibatalkan.")) return;
    const res = await fetch(`/api/nilai/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error || "Gagal menghapus");
      return;
    }
    fetchData();
  };

  const handleLock = async () => {
    if (
      !confirm(
        "Rekap nilai akan dikunci dan dikirim ke Kurikulum. Data tidak bisa diubah lagi setelah ini. Lanjutkan?"
      )
    )
      return;
    setLocking(true);
    await fetch("/api/nilai/lock", { method: "POST" });
    setLocking(false);
    setShowLockSuccess(true);
    setTimeout(() => setShowLockSuccess(false), 2500);
    fetchData();
  };

  const handleUnduh = (item: NilaiItem) => {
    const rows = [
      ["Nama Siswa", "Kelas", "Nilai Tugas", "Nilai Kuis", "Nilai Ujian", "Nilai Akhir", "Status"],
      [
        item.namaSiswa,
        item.kelas,
        item.nilaiTugas?.toString() || "-",
        item.nilaiKuis?.toString() || "-",
        item.nilaiUjian?.toString() || "-",
        item.nilaiAkhir?.toString() || "-",
        item.status,
      ],
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `nilai-${item.namaSiswa.replace(/\s+/g, "-")}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
  };

  const semuaTerkunci = nilaiList.length > 0 && nilaiList.every((n) => n.locked);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#1c3d34]">Nilai</h1>
        <div className="flex gap-2">
          <button
            onClick={handleLock}
            disabled={locking || semuaTerkunci || nilaiList.length === 0}
            className="bg-[#1e7a3f] hover:bg-[#166831] text-white font-semibold px-4 py-2 rounded-lg transition disabled:opacity-50"
          >
            {semuaTerkunci ? "Rekap Sudah Dikunci" : locking ? "Mengunci..." : "Kunci Rekap Nilai"}
          </button>
          <button
            onClick={openAddModal}
            className="border border-gray-300 rounded-lg px-4 py-2 font-medium text-[#1c3d34] hover:bg-gray-50"
          >
            + Tambah Nilai
          </button>
        </div>
      </div>

      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-gray-300 text-gray-700">
            <th className="pb-2 pr-4 font-medium">Nama</th>
            <th className="pb-2 pr-4 font-medium">Nilai Akhir</th>
            <th className="pb-2 font-medium">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {nilaiList.map((item) => (
            <tr key={item._id} className="border-b border-gray-100">
              <td className="py-3 pr-4">{item.namaSiswa}</td>
              <td className="py-3 pr-4">{item.nilaiAkhir ?? "-"}</td>
              <td className="py-3 flex gap-3">
                <button
                  onClick={() => openEditModal(item)}
                  className="text-[#3a7fd6] font-medium hover:underline text-sm"
                >
                  Edit
                </button>
                {!item.locked && (
                  <button
                    onClick={() => handleDelete(item._id)}
                    className="text-red-600 font-medium hover:underline text-sm"
                  >
                    Hapus
                  </button>
                )}
                {item.locked && <span className="text-xs text-gray-400 italic">Terkunci</span>}
              </td>
            </tr>
          ))}
          {nilaiList.length === 0 && (
            <tr>
              <td colSpan={3} className="py-6 text-center text-gray-400">
                Belum ada data nilai
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-[#eaf3fb] rounded-2xl p-8 w-full max-w-md">
            <h2 className="text-2xl font-bold text-[#1c3d34] text-center mb-2">
              {editingItem ? "Edit Nilai" : "Tambah Nilai"}
            </h2>

            <p className="text-xs text-gray-500 text-center mb-4">
              Nilai Tugas, Kuis, dan Ujian dihitung otomatis oleh sistem dari data asesmen — tidak bisa diketik
              manual.
            </p>

            {editingItem?.locked && (
              <p className="text-orange-600 text-sm text-center mb-4">
                Nilai ini sudah dikunci dan tidak bisa diubah.
              </p>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="text-sm font-semibold text-[#1c3d34] block mb-1">Nama siswa</label>
                {editingItem ? (
                  <input
                    type="text"
                    value={namaSiswa}
                    disabled
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-100"
                  />
                ) : (
                  <select
                    value={namaSiswa}
                    onChange={(e) => handlePilihSiswa(e.target.value)}
                    required
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                  >
                    <option value="">Pilih nama siswa...</option>
                    {siswaOptions.map((s) => (
                      <option key={s.name} value={s.name}>
                        {s.name} ({s.kelas})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {loadingPreview ? (
                <p className="text-sm text-gray-500 text-center">Mengambil nilai dari sistem...</p>
              ) : preview ? (
                <div className="bg-white rounded-lg border border-gray-200 p-4 flex flex-col gap-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Nilai Tugas</span>
                    <span className="font-semibold text-[#1c3d34]">{preview.nilaiTugas ?? "-"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Nilai Kuis</span>
                    <span className="font-semibold text-[#1c3d34]">{preview.nilaiKuis ?? "-"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Nilai Ujian</span>
                    <span className="font-semibold text-[#1c3d34]">{preview.nilaiUjian ?? "-"}</span>
                  </div>
                </div>
              ) : null}

              <div className="flex items-center justify-between border-t border-gray-300 pt-3">
                <span
                  className={`px-3 py-1 rounded-full text-white text-sm font-semibold ${
                    preview?.status === "Lulus" ? "bg-[#1e7a3f]" : "bg-red-600"
                  }`}
                >
                  {preview?.status ?? "---"}
                </span>
                <span className="text-lg font-bold text-[#1c3d34]">{preview?.nilaiAkhir ?? "-"}</span>
              </div>

              {error && <p className="text-red-500 text-sm text-center">{error}</p>}

              <div className="flex justify-center gap-3 mt-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="bg-gray-300 hover:bg-gray-400 text-[#1c3d34] font-semibold px-6 py-2 rounded-lg transition"
                >
                  Batal
                </button>

                {editingItem && !editingItem.locked && (
                  <button
                    type="button"
                    onClick={handleRefreshDariSistem}
                    disabled={refreshing}
                    className="bg-[#3a7fd6] hover:bg-[#2f6bb8] text-white font-semibold px-6 py-2 rounded-lg transition disabled:opacity-60"
                  >
                    {refreshing ? "Memuat..." : "Refresh dari Sistem"}
                  </button>
                )}

                {!editingItem && (
                  <button
                    type="submit"
                    className="bg-[#1e7a3f] hover:bg-[#166831] text-white font-semibold px-6 py-2 rounded-lg transition"
                  >
                    Simpan
                  </button>
                )}

                {editingItem && (
                  <button
                    type="button"
                    onClick={() => handleUnduh(editingItem)}
                    className="bg-[#1e7a3f] hover:bg-[#166831] text-white font-semibold px-6 py-2 rounded-lg transition"
                  >
                    Unduh
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {showLockSuccess && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 text-center">
            <div className="text-4xl mb-2">✅</div>
            <p className="font-bold text-[#1c3d34]">
              Data Rekap Nilai Sudah Terkirim ke
              <br />
              Server dan Kurikulum
            </p>
          </div>
        </div>
      )}
    </div>
  );
}