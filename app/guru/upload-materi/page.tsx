"use client";

import { useEffect, useState } from "react";
import { FileText, Video, Presentation, File, Search } from "lucide-react";

interface MateriItem {
  _id: string;
  judul: string;
  kelas: string;
  format: "PDF" | "Video" | "Slide" | "Dokumen";
  keterangan: string;
  fileName?: string;
  fileUrl?: string;
}

interface KelasItem {
  _id: string;
  tingkat: string;
  jurusan: string;
  nomorKelas: string;
}

const FORMAT_ICON = {
  PDF: <FileText size={22} className="text-red-500" />,
  Video: <Video size={22} className="text-gray-700" />,
  Slide: <Presentation size={22} className="text-orange-500" />,
  Dokumen: <File size={22} className="text-blue-500" />,
};

export default function UploadMateriPage() {
  const [materiList, setMateriList] = useState<MateriItem[]>([]);
  const [kelasList, setKelasList] = useState<KelasItem[]>([]);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<MateriItem | null>(null);
  const [form, setForm] = useState({
    judul: "",
    kelas: "",
    format: "PDF" as MateriItem["format"],
    keterangan: "",
    fileName: "",
    fileUrl: "",
  });
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  const fetchData = async () => {
    try {
      const materiRes = await fetch("/api/materi");
      if (materiRes.ok) setMateriList(await materiRes.json());
    } catch {
      // gagal fetch materi, aman diabaikan, list tetap kosong
    }

    try {
      const kelasRes = await fetch("/api/kelas");
      if (kelasRes.ok) setKelasList(await kelasRes.json());
    } catch {
      // gagal fetch kelas, aman diabaikan
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openAddModal = () => {
    setEditingItem(null);
    setForm({
      judul: "",
      kelas: "",
      format: "PDF",
      keterangan: "",
      fileName: "",
      fileUrl: "",
    });
    setError("");
    setShowModal(true);
  };

  const openEditModal = (item: MateriItem) => {
    setEditingItem(item);
    setForm({
      judul: item.judul,
      kelas: item.kelas,
      format: item.format,
      keterangan: item.keterangan,
      fileName: item.fileName || "",
      fileUrl: item.fileUrl || "",
    });
    setError("");
    setShowModal(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const reader = new FileReader();
    reader.onload = () => {
      setForm((f) => ({
        ...f,
        fileName: file.name,
        fileUrl: reader.result as string,
      }));
      setUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const url = editingItem ? `/api/materi/${editingItem._id}` : "/api/materi";
    const method = editingItem ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();

    if (!res.ok) {
      setError(data.error || "Gagal menyimpan");
      return;
    }

    setShowModal(false);
    fetchData();
  };

  const handleDelete = async () => {
    if (!editingItem) return;
    if (!confirm("Yakin mau hapus materi ini?")) return;
    await fetch(`/api/materi/${editingItem._id}`, { method: "DELETE" });
    setShowModal(false);
    fetchData();
  };

  const filtered = materiList.filter((m) =>
    m.judul.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2 bg-white border border-gray-300 rounded-full px-4 py-2 w-72">
          <Search size={16} className="text-gray-400" />
          <input
            type="text"
            placeholder="Cari materi..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 outline-none text-sm"
          />
        </div>
        <button
          onClick={openAddModal}
          className="border border-gray-300 rounded-lg px-4 py-2 font-medium text-[#1c3d34] hover:bg-gray-50 flex items-center gap-1"
        >
          + Buat Materi
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {filtered.map((item) => (
          <div key={item._id} className="bg-[#eaf3fb] rounded-xl p-4">
            <div className="mb-2">{FORMAT_ICON[item.format]}</div>
            <p className="text-sm font-semibold text-[#1c3d34]">{item.judul}</p>
            <p className="text-xs text-gray-500 mb-2">
              {item.format} {item.keterangan ? `- ${item.keterangan}` : ""}
            </p>
            <div className="flex gap-3 text-sm">
              <button
                onClick={() => openEditModal(item)}
                className="text-[#1c3d34] font-medium hover:underline"
              >
                Edit
              </button>
              <button
                onClick={async () => {
                  if (!confirm("Yakin mau hapus materi ini?")) return;
                  await fetch(`/api/materi/${item._id}`, { method: "DELETE" });
                  fetchData();
                }}
                className="text-red-600 font-medium hover:underline"
              >
                Hapus
              </button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="text-gray-400 text-sm col-span-3">
            Belum ada materi ditemukan
          </p>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-[#eaf3fb] rounded-2xl p-8 w-full max-w-md">
            <h2 className="text-2xl font-bold text-[#1c3d34] text-center mb-6">
              {editingItem ? "Edit" : "Buat"} Materi
            </h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="text-sm font-semibold text-[#1c3d34] block mb-1">
                  Judul materi
                </label>
                <input
                  type="text"
                  placeholder="isi dah"
                  value={form.judul}
                  onChange={(e) => setForm({ ...form, judul: e.target.value })}
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-[#1c3d34] block mb-1">
                    Kelas
                  </label>
                  <select
                    value={form.kelas}
                    onChange={(e) =>
                      setForm({ ...form, kelas: e.target.value })
                    }
                    required
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                  >
                    <option value="">isi dah</option>
                    {kelasList.map((k) => {
                      const label = `${k.tingkat} ${k.jurusan} ${k.nomorKelas}`;
                      return (
                        <option key={k._id} value={label}>
                          {label}
                        </option>
                      );
                    })}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-semibold text-[#1c3d34] block mb-1">
                    Format
                  </label>
                  <select
                    value={form.format}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        format: e.target.value as MateriItem["format"],
                      })
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                  >
                    <option value="PDF">PDF</option>
                    <option value="Video">Video</option>
                    <option value="Slide">Slide</option>
                    <option value="Dokumen">Dokumen</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-[#1c3d34] block mb-1">
                  Keterangan (contoh: 2,4 MB / 15 Menit / 30 halaman)
                </label>
                <input
                  type="text"
                  placeholder="isi dah"
                  value={form.keterangan}
                  onChange={(e) =>
                    setForm({ ...form, keterangan: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                />
              </div>

              <label className="border-2 border-dashed border-gray-300 rounded-xl h-28 flex flex-col items-center justify-center cursor-pointer bg-white text-center px-4">
                <span className="text-xs text-gray-400">
                  {uploading
                    ? "Mengunggah..."
                    : form.fileName ||
                      "Seret file ke sini atau klik untuk unggah"}
                </span>
                <input
                  type="file"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>

              {error && (
                <p className="text-red-500 text-sm text-center">{error}</p>
              )}

              <div className="flex justify-center gap-3 mt-2">
                {editingItem && (
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="bg-red-600 hover:bg-red-700 text-white font-semibold px-6 py-2 rounded-lg transition"
                  >
                    Hapus
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="bg-gray-300 hover:bg-gray-400 text-[#1c3d34] font-semibold px-8 py-2 rounded-lg transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="bg-[#1e7a3f] hover:bg-[#166831] text-white font-semibold px-8 py-2 rounded-lg transition disabled:opacity-60"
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
