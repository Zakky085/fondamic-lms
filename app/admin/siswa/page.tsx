"use client";

import { useEffect, useState } from "react";

interface Siswa {
  _id: string;
  name: string;
  email: string;
  kelas: string;
}

export default function ManajemenSiswaPage() {
  const [siswaList, setSiswaList] = useState<Siswa[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingSiswa, setEditingSiswa] = useState<Siswa | null>(null);
  const [form, setForm] = useState({ name: "", email: "", password: "", kelas: "" });
  const [error, setError] = useState("");

  const fetchSiswa = async () => {
    setLoading(true);
    const res = await fetch("/api/siswa");
    const data = await res.json();
    setSiswaList(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchSiswa();
  }, []);

  const openAddModal = () => {
    setEditingSiswa(null);
    setForm({ name: "", email: "", password: "", kelas: "" });
    setError("");
    setShowModal(true);
  };

  const openEditModal = (siswa: Siswa) => {
    setEditingSiswa(siswa);
    setForm({ name: siswa.name, email: siswa.email, password: "", kelas: siswa.kelas || "" });
    setError("");
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (editingSiswa) {
      const payload: { name: string; email: string; kelas: string; password?: string } = {
        name: form.name,
        email: form.email,
        kelas: form.kelas,
      };
      if (form.password) {
        payload.password = form.password;
      }

      const res = await fetch(`/api/siswa/${editingSiswa._id}`, {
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
      const res = await fetch("/api/siswa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menambahkan siswa");
        return;
      }
    }

    setShowModal(false);
    fetchSiswa();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Yakin mau hapus siswa ini?")) return;
    await fetch(`/api/siswa/${id}`, { method: "DELETE" });
    fetchSiswa();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#1c3d34]">Manajemen Siswa</h1>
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
              <th className="pb-2 pr-4 font-medium">Kelas</th>
              <th className="pb-2 font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {siswaList.map((siswa, i) => (
              <tr key={siswa._id} className="border-b border-gray-100">
                <td className="py-3 pr-4">{i + 1}.</td>
                <td className="py-3 pr-4">{siswa.name}</td>
                <td className="py-3 pr-4">{siswa.email}</td>
                <td className="py-3 pr-4">{siswa.kelas}</td>
                <td className="py-3 flex gap-2">
                  <button
                    onClick={() => openEditModal(siswa)}
                    className="bg-yellow-300 hover:bg-yellow-400 px-3 py-1 rounded font-medium text-sm"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(siswa._id)}
                    className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded font-medium text-sm"
                  >
                    Hapus
                  </button>
                </td>
              </tr>
            ))}
            {siswaList.length === 0 && (
              <tr>
                <td colSpan={5} className="py-6 text-center text-gray-400">
                  Belum ada data siswa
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
              {editingSiswa ? "Edit Siswa" : "Tambah Siswa"}
            </h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="text-sm font-semibold text-[#1c3d34] block mb-1">
                  Nama siswa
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
                  placeholder={editingSiswa ? "Kosongkan jika tidak diubah" : "Isi password..."}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required={!editingSiswa}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1c3d34]/30"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-[#1c3d34] block mb-1">
                  Kelas
                </label>
                <input
                  type="text"
                  placeholder="Isi kelas..."
                  value={form.kelas}
                  onChange={(e) => setForm({ ...form, kelas: e.target.value })}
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