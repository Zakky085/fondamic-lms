"use client";

import { useEffect, useState } from "react";
import RealtimeClock from "../RealtimeClock";

interface JadwalItem {
  _id: string;
  hari: string;
  jamKe: string;
  pukul: string;
  kelas: string;
  mapel: string;
  guru: string;
}

interface Kelas {
  _id: string;
  tingkat: string;
  jurusan: string;
  nomorKelas: string;
}

interface Guru {
  _id: string;
  name: string;
  mapel: string;
}

const HARI_LIST = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const JAM_KE_LIST = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"];

export default function KelolaJadwalPage() {
  const [jadwalList, setJadwalList] = useState<JadwalItem[]>([]);
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [guruList, setGuruList] = useState<Guru[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingJadwal, setEditingJadwal] = useState<JadwalItem | null>(null);
  const [form, setForm] = useState({
    hari: HARI_LIST[0],
    jamKe: "1",
    pukul: "",
    kelas: "",
    mapel: "",
    guru: "",
  });
  const [error, setError] = useState("");

  const fetchData = async () => {
    setLoading(true);
    const [jadwalRes, kelasRes, guruRes] = await Promise.all([
      fetch("/api/jadwal"),
      fetch("/api/kelas"),
      fetch("/api/guru"),
    ]);
    setJadwalList(await jadwalRes.json());
    setKelasList(await kelasRes.json());
    setGuruList(await guruRes.json());
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Daftar mapel unik, diambil otomatis dari data guru yang sudah diinput
  const mapelUnik = Array.from(new Set(guruList.map((g) => g.mapel).filter(Boolean)));

  // Guru yang mapelnya cocok dengan mapel yang dipilih di form
  const guruSesuaiMapel = guruList.filter((g) => g.mapel === form.mapel);

  const openAddModal = () => {
    setEditingJadwal(null);
    setForm({ hari: HARI_LIST[0], jamKe: "1", pukul: "", kelas: "", mapel: "", guru: "" });
    setError("");
    setShowModal(true);
  };

  const openEditModal = (jadwal: JadwalItem) => {
    setEditingJadwal(jadwal);
    setForm({
      hari: jadwal.hari,
      jamKe: jadwal.jamKe,
      pukul: jadwal.pukul,
      kelas: jadwal.kelas,
      mapel: jadwal.mapel,
      guru: jadwal.guru,
    });
    setError("");
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const url = editingJadwal ? `/api/jadwal/${editingJadwal._id}` : "/api/jadwal";
    const method = editingJadwal ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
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
    if (!confirm("Yakin mau hapus jadwal ini?")) return;
    await fetch(`/api/jadwal/${id}`, { method: "DELETE" });
    fetchData();
  };

  return (
    <div>
      <RealtimeClock />

      <div className="flex items-center justify-end mb-4">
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
              <th className="pb-2 pr-4 font-medium">Hari</th>
              <th className="pb-2 pr-4 font-medium">Jam Ke-</th>
              <th className="pb-2 pr-4 font-medium">Pukul</th>
              <th className="pb-2 pr-4 font-medium">Kelas & Jurusan</th>
              <th className="pb-2 pr-4 font-medium">Mata Pelajaran</th>
              <th className="pb-2 pr-4 font-medium">Guru Pengampu</th>
              <th className="pb-2 font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {jadwalList.map((jadwal, i) => (
              <tr key={jadwal._id} className="border-b border-gray-100">
                <td className="py-3 pr-4">{i + 1}.</td>
                <td className="py-3 pr-4">{jadwal.hari}</td>
                <td className="py-3 pr-4">{jadwal.jamKe}</td>
                <td className="py-3 pr-4">{jadwal.pukul}</td>
                <td className="py-3 pr-4">{jadwal.kelas}</td>
                <td className="py-3 pr-4">{jadwal.mapel}</td>
                <td className="py-3 pr-4">{jadwal.guru}</td>
                <td className="py-3 flex gap-2">
                  <button
                    onClick={() => openEditModal(jadwal)}
                    className="bg-yellow-300 hover:bg-yellow-400 px-3 py-1 rounded font-medium text-sm"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(jadwal._id)}
                    className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded font-medium text-sm"
                  >
                    Hapus
                  </button>
                </td>
              </tr>
            ))}
            {jadwalList.length === 0 && (
              <tr>
                <td colSpan={8} className="py-6 text-center text-gray-400">
                  Belum ada data jadwal
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-[#eaf3fb] rounded-2xl p-8 w-full max-w-lg">
            <h2 className="text-2xl font-bold text-[#1c3d34] text-center mb-6">
              {editingJadwal ? "Edit Jadwal Pelajaran" : "Tambah Jadwal Pelajaran"}
            </h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-[#1c3d34] block mb-1">Hari</label>
                  <select
                    value={form.hari}
                    onChange={(e) => setForm({ ...form, hari: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                  >
                    {HARI_LIST.map((h) => (
                      <option key={h} value={h}>{h}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-sm font-semibold text-[#1c3d34] block mb-1">Jam Ke-</label>
                  <select
                    value={form.jamKe}
                    onChange={(e) => setForm({ ...form, jamKe: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                  >
                    {JAM_KE_LIST.map((j) => (
                      <option key={j} value={j}>{j}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-[#1c3d34] block mb-1">Pukul</label>
                  <input
                    type="text"
                    placeholder="06:30 - 08:30"
                    value={form.pukul}
                    onChange={(e) => setForm({ ...form, pukul: e.target.value })}
                    required
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-[#1c3d34] block mb-1">Kelas & Jurusan</label>
                  <select
                    value={form.kelas}
                    onChange={(e) => setForm({ ...form, kelas: e.target.value })}
                    required
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                  >
                    <option value="">Pilih kelas...</option>
                    {kelasList.map((k) => (
                      <option key={k._id} value={`${k.tingkat} ${k.jurusan} ${k.nomorKelas}`}>
                        {k.tingkat} {k.jurusan} {k.nomorKelas}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-[#1c3d34] block mb-1">Mata Pelajaran</label>
                <select
                  value={form.mapel}
                  onChange={(e) => setForm({ ...form, mapel: e.target.value, guru: "" })}
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                >
                  <option value="">Pilih mata pelajaran...</option>
                  {mapelUnik.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-semibold text-[#1c3d34] block mb-1">Guru Pengampu</label>
                <select
                  value={form.guru}
                  onChange={(e) => setForm({ ...form, guru: e.target.value })}
                  required
                  disabled={!form.mapel}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white disabled:bg-gray-100"
                >
                  <option value="">
                    {form.mapel ? "Pilih guru pengampu..." : "Pilih mata pelajaran dulu"}
                  </option>
                  {guruSesuaiMapel.map((g) => (
                    <option key={g._id} value={g.name}>{g.name}</option>
                  ))}
                </select>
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
                  {editingJadwal ? "Simpan Perubahan" : "Simpan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}