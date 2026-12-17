"use client";

import { useEffect, useState } from "react";

interface Kelas {
  _id: string;
  tingkat: string;
  jurusan: string;
  nomorKelas: string;
  waliKelas: string;
  kapasitas: number;
}

interface Guru {
  _id: string;
  name: string;
}

const TINGKAT_LIST = ["10", "11", "12"];
const JURUSAN_LIST = ["PPLG", "TJKT", "DKV", "MPLB", "PM", "Perhotelan"];

export default function KelolaKelasPage() {
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [guruList, setGuruList] = useState<Guru[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingKelas, setEditingKelas] = useState<Kelas | null>(null);
  const [form, setForm] = useState({
    tingkat: TINGKAT_LIST[0],
    jurusan: JURUSAN_LIST[0],
    nomorKelas: "",
    waliKelas: "",
    kapasitas: "",
  });
  const [error, setError] = useState("");

  const fetchData = async () => {
    setLoading(true);
    const [kelasRes, guruRes] = await Promise.all([fetch("/api/kelas"), fetch("/api/guru")]);
    setKelasList(await kelasRes.json());
    setGuruList(await guruRes.json());
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openAddModal = () => {
    setEditingKelas(null);
    setForm({ tingkat: TINGKAT_LIST[0], jurusan: JURUSAN_LIST[0], nomorKelas: "", waliKelas: "", kapasitas: "" });
    setError("");
    setShowModal(true);
  };

    const openEditModal = (kelas: Kelas) => {
    setEditingKelas(kelas);
    setForm({
      tingkat: kelas.tingkat || TINGKAT_LIST[0],
      jurusan: kelas.jurusan || JURUSAN_LIST[0],
      nomorKelas: kelas.nomorKelas || "",
      waliKelas: kelas.waliKelas || "",
      kapasitas: kelas.kapasitas ? String(kelas.kapasitas) : "",
    });
    setError("");
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const payload = { ...form, kapasitas: Number(form.kapasitas) };

    const url = editingKelas ? `/api/kelas/${editingKelas._id}` : "/api/kelas";
    const method = editingKelas ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();

    if (!res.ok) {
      setError(data.error || "Gagal menyimpan data");
      return;
    }

    setShowModal(false);
    fetchData();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Yakin mau hapus kelas ini?")) return;
    await fetch(`/api/kelas/${id}`, { method: "DELETE" });
    fetchData();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#1c3d34]">Kelola Kelas & Jurusan</h1>
        <button
          onClick={openAddModal}
          className="border border-gray-300 rounded-lg px-4 py-2 font-medium text-[#1c3d34] hover:bg-gray-50"
        >
          + Tambah
        </button>
      </div>

      {loading ? (
        <p className="text-gray-500">Memuat data...</p>
      ) : (
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-gray-300 text-gray-700">
              <th className="pb-2 pr-4 font-medium">No</th>
              <th className="pb-2 pr-4 font-medium">Jurusan & Kelas</th>
              <th className="pb-2 pr-4 font-medium">Wali Kelas</th>
              <th className="pb-2 pr-4 font-medium">Jumlah Siswa</th>
              <th className="pb-2 font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {kelasList.map((kelas, i) => (
              <tr key={kelas._id} className="border-b border-gray-100">
                <td className="py-3 pr-4">{i + 1}.</td>
                <td className="py-3 pr-4">
                  {kelas.tingkat} {kelas.jurusan} {kelas.nomorKelas}
                </td>
                <td className="py-3 pr-4">{kelas.waliKelas}</td>
                <td className="py-3 pr-4">{kelas.kapasitas}</td>
                <td className="py-3 flex gap-2">
                  <button
                    onClick={() => openEditModal(kelas)}
                    className="bg-yellow-300 hover:bg-yellow-400 px-3 py-1 rounded font-medium text-sm"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(kelas._id)}
                    className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded font-medium text-sm"
                  >
                    Hapus
                  </button>
                </td>
              </tr>
            ))}
            {kelasList.length === 0 && (
              <tr>
                <td colSpan={5} className="py-6 text-center text-gray-400">
                  Belum ada data kelas
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-[#eaf3fb] rounded-2xl p-8 w-full max-w-md">
            <h2 className="text-2xl font-bold text-[#1c3d34] text-center mb-6">
              {editingKelas ? "Edit Kelas & Jurusan" : "Tambah Kelas & Jurusan"}
            </h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-[#1c3d34] block mb-1">Tingkat</label>
                  <select
                    value={form.tingkat}
                    onChange={(e) => setForm({ ...form, tingkat: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                  >
                    {TINGKAT_LIST.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-sm font-semibold text-[#1c3d34] block mb-1">Jurusan</label>
                  <select
                    value={form.jurusan}
                    onChange={(e) => setForm({ ...form, jurusan: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                  >
                    {JURUSAN_LIST.map((j) => (
                      <option key={j} value={j}>{j}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-[#1c3d34] block mb-1">
                  Nomor Kelas / Rombel
                </label>
                <input
                  type="text"
                  placeholder="Contoh: 1, 2, 3"
                  value={form.nomorKelas}
                  onChange={(e) => setForm({ ...form, nomorKelas: e.target.value })}
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-[#1c3d34] block mb-1">Wali Kelas</label>
                <select
                  value={form.waliKelas}
                  onChange={(e) => setForm({ ...form, waliKelas: e.target.value })}
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                >
                  <option value="">Pilih wali kelas...</option>
                  {guruList.map((guru) => (
                    <option key={guru._id} value={guru.name}>
                      {guru.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-semibold text-[#1c3d34] block mb-1">Kapasitas</label>
                <input
                  type="number"
                  placeholder="Isi kapasitas..."
                  value={form.kapasitas}
                  onChange={(e) => setForm({ ...form, kapasitas: e.target.value })}
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                />
              </div>

              {error && <p className="text-red-500 text-sm text-center">{error}</p>}

              <div className="flex justify-center gap-3 mt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="bg-gray-300 hover:bg-gray-400 text-[#1c3d34] font-semibold px-8 py-2 rounded-lg transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="bg-[#1e7a3f] hover:bg-[#166831] text-white font-semibold px-8 py-2 rounded-lg transition"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}