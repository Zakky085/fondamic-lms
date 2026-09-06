"use client";

import { useEffect, useState } from "react";

interface Guru {
  _id: string;
  name: string;
  email: string;
  mapel: string;
}

export default function ManajemenGuruPage() {
  const [guruList, setGuruList] = useState<Guru[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingGuru, setEditingGuru] = useState<Guru | null>(null);
  const [form, setForm] = useState({ name: "", email: "", password: "", mapel: "" });
  const [error, setError] = useState("");

  const fetchGuru = async () => {
    setLoading(true);
    const res = await fetch("/api/guru");
    const data = await res.json();
    setGuruList(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchGuru();
  }, []);

  const openAddModal = () => {
    setEditingGuru(null);
    setForm({ name: "", email: "", password: "", mapel: "" });
    setError("");
    setShowModal(true);
  };

  const openEditModal = (guru: Guru) => {
    setEditingGuru(guru);
    setForm({ name: guru.name, email: guru.email, password: "", mapel: guru.mapel || "" });
    setError("");
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (editingGuru) {
      const payload: { name: string; email: string; mapel: string; password?: string } = {
        name: form.name,
        email: form.email,
        mapel: form.mapel,
      };
      if (form.password) {
        payload.password = form.password;
      }

      const res = await fetch(`/api/guru/${editingGuru._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal memperbarui data");
        return;
      }
    } else {
      const res = await fetch("/api/guru", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menambahkan guru");
        return;
      }
    }

    setShowModal(false);
    fetchGuru();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Yakin mau hapus guru ini?")) return;
    await fetch(`/api/guru/${id}`, { method: "DELETE" });
    fetchGuru();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#1c3d34]">Manajemen Guru Mapel</h1>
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
              <th className="pb-2 pr-4 font-medium">Nama</th>
              <th className="pb-2 pr-4 font-medium">Username</th>
              <th className="pb-2 pr-4 font-medium">Mapel</th>
              <th className="pb-2 font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {guruList.map((guru, i) => (
              <tr key={guru._id} className="border-b border-gray-100">
                <td className="py-3 pr-4">{i + 1}.</td>
                <td className="py-3 pr-4">{guru.name}</td>
                <td className="py-3 pr-4">{guru.email}</td>
                <td className="py-3 pr-4">{guru.mapel}</td>
                <td className="py-3 flex gap-2">
                  <button
                    onClick={() => openEditModal(guru)}
                    className="bg-yellow-300 hover:bg-yellow-400 px-3 py-1 rounded font-medium text-sm"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(guru._id)}
                    className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded font-medium text-sm"
                  >
                    Hapus
                  </button>
                </td>
              </tr>
            ))}
            {guruList.length === 0 && (
              <tr>
                <td colSpan={5} className="py-6 text-center text-gray-400">
                  Belum ada data guru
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
              {editingGuru ? "Edit Guru" : "Tambah Guru"}
            </h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="text-sm font-semibold text-[#1c3d34] block mb-1">
                  Nama guru
                </label>
                <input
                  type="text"
                  placeholder="Isi nama...."
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1c3d34]/30"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-[#1c3d34] block mb-1">
                  Username
                </label>
                <input
                  type="text"
                  placeholder="Isi username..."
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1c3d34]/30"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-[#1c3d34] block mb-1">
                  Password
                </label>
                <input
                  type="password"
                  placeholder={editingGuru ? "Kosongkan jika tidak diubah" : "Isi password..."}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required={!editingGuru}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1c3d34]/30"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-[#1c3d34] block mb-1">
                  Mata pelajaran
                </label>
                <input
                  type="text"
                  placeholder="Isi mata pelajaran..."
                  value={form.mapel}
                  onChange={(e) => setForm({ ...form, mapel: e.target.value })}
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1c3d34]/30"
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