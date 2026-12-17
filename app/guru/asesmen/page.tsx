"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface Soal {
  pertanyaan: string;
  gambar?: string;
  pilihanA: string;
  pilihanB: string;
  pilihanC: string;
  pilihanD: string;
  pilihanE: string;
  jawabanBenar: "A" | "B" | "C" | "D" | "E";
}

interface AsesmenItem {
  _id: string;
  type: "kuis" | "ujian" | "tugas";
  judul: string;
  subtitle: string;
  kelas: string;
  tenggat?: string;
  durasi?: string;
  tanggalBuka?: string;
  tanggalTutup?: string;
  lampiranName?: string;
  lampiranUrl?: string;
  soalList?: Soal[];
}

interface KelasItem {
  _id: string;
  tingkat: string;
  jurusan: string;
  nomorKelas: string;
}

const TYPE_CONFIG = {
  kuis: { label: "Kuis", tombol: "+ Buat Kuis", href: "/guru/asesmen/kuis" },
  ujian: {
    label: "Ujian Online",
    tombol: "+ Buat Ujian",
    href: "/guru/asesmen/ujian",
  },
  tugas: {
    label: "Tugas & Proyek",
    tombol: "+ Buat Tugas",
    href: "/guru/asesmen/tugas",
  },
};

const DURASI_OPTIONS = [5, 10, 15, 25, 30, 45, 60, 75, 90, 105, 120, 150, 180];
const SOAL_KOSONG = (): Soal => ({
  pertanyaan: "",
  gambar: "",
  pilihanA: "",
  pilihanB: "",
  pilihanC: "",
  pilihanD: "",
  pilihanE: "",
  jawabanBenar: "A",
});

export default function AsesmenPage() {
  const router = useRouter();
  const [dataByType, setDataByType] = useState<Record<string, AsesmenItem[]>>({
    kuis: [],
    ujian: [],
    tugas: [],
  });
  const [kelasList, setKelasList] = useState<KelasItem[]>([]);

  // Modal Tugas
  const [showTugasModal, setShowTugasModal] = useState<null | "tugas">(null);
  const [editingTugas, setEditingTugas] = useState<AsesmenItem | null>(null);
  const [tugasForm, setTugasForm] = useState({
    judul: "",
    subtitle: "",
    kelas: "",
    tenggat: "",
    lampiranName: "",
    lampiranUrl: "",
  });
  const [uploading, setUploading] = useState(false);

  // Modal Kuis/Ujian
  const [showSoalModal, setShowSoalModal] = useState<null | "kuis" | "ujian">(
    null,
  );
  const [editingSoalItem, setEditingSoalItem] = useState<AsesmenItem | null>(
    null,
  );
  const [soalHeader, setSoalHeader] = useState({
    judul: "",
    kelas: "",
    durasi: "",
    tanggalBuka: "",
    tanggalTutup: "",
  });
  const [soalList, setSoalList] = useState<Soal[]>([SOAL_KOSONG()]);
  const [soalIndex, setSoalIndex] = useState(0);

  const [error, setError] = useState("");

  const fetchAll = async () => {
    const types: ("kuis" | "ujian" | "tugas")[] = ["kuis", "ujian", "tugas"];
    const results = await Promise.all(
      types.map((t) => fetch(`/api/asesmen?type=${t}`).then((r) => r.json())),
    );
    setDataByType({ kuis: results[0], ujian: results[1], tugas: results[2] });
  };

  const fetchKelas = async () => {
    const res = await fetch("/api/kelas");
    setKelasList(await res.json());
  };

  useEffect(() => {
    fetchAll();
    fetchKelas();
  }, []);

  // ---------- Tugas handlers ----------
  const openAddTugas = () => {
    setEditingTugas(null);
    setTugasForm({
      judul: "",
      subtitle: "",
      kelas: "",
      tenggat: "",
      lampiranName: "",
      lampiranUrl: "",
    });
    setError("");
    setShowTugasModal("tugas");
  };

  const openEditTugas = (item: AsesmenItem, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingTugas(item);
    setTugasForm({
      judul: item.judul,
      subtitle: item.subtitle || "",
      kelas: item.kelas,
      tenggat: item.tenggat || "",
      lampiranName: item.lampiranName || "",
      lampiranUrl: item.lampiranUrl || "",
    });
    setError("");
    setShowTugasModal("tugas");
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const reader = new FileReader();
    reader.onload = () => {
      setTugasForm((f) => ({
        ...f,
        lampiranName: file.name,
        lampiranUrl: reader.result as string,
      }));
      setUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const handleTugasSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const url = editingTugas
      ? `/api/asesmen/${editingTugas._id}`
      : "/api/asesmen";
    const method = editingTugas ? "PUT" : "POST";
    const payload = editingTugas ? tugasForm : { ...tugasForm, type: "tugas" };

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();

    if (!res.ok) {
      setError(data.error || "Gagal menyimpan");
      return;
    }

    setShowTugasModal(null);
    fetchAll();
  };

  const handleDeleteTugas = async () => {
    if (!editingTugas) return;
    if (!confirm("Yakin mau hapus tugas ini?")) return;
    await fetch(`/api/asesmen/${editingTugas._id}`, { method: "DELETE" });
    setShowTugasModal(null);
    fetchAll();
  };

  // ---------- Kuis/Ujian handlers ----------
  const openAddSoal = (type: "kuis" | "ujian") => {
    setEditingSoalItem(null);
    setSoalHeader({
      judul: "",
      kelas: "",
      durasi: "",
      tanggalBuka: "",
      tanggalTutup: "",
    });
    setSoalList([SOAL_KOSONG()]);
    setSoalIndex(0);
    setError("");
    setShowSoalModal(type);
  };

  const openEditSoal = (item: AsesmenItem, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingSoalItem(item);
    setSoalHeader({
      judul: item.judul,
      kelas: item.kelas,
      durasi: item.durasi || "",
      tanggalBuka: item.tanggalBuka || "",
      tanggalTutup: item.tanggalTutup || "",
    });
    setSoalList(
      item.soalList && item.soalList.length > 0
        ? item.soalList
        : [SOAL_KOSONG()],
    );
    setSoalIndex(0);
    setError("");
    setShowSoalModal(item.type as "kuis" | "ujian");
  };

  const updateCurrentSoal = (field: keyof Soal, value: string) => {
    setSoalList((list) => {
      const copy = [...list];
      copy[soalIndex] = { ...copy[soalIndex], [field]: value };
      return copy;
    });
  };

  const handleSoalImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      updateCurrentSoal("gambar", reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const tambahSoal = () => {
    setSoalList((list) => [...list, SOAL_KOSONG()]);
    setSoalIndex(soalList.length);
  };

  const handleSoalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!soalHeader.judul || !soalHeader.kelas) {
      setError("Judul dan kelas wajib diisi");
      return;
    }

    const url = editingSoalItem
      ? `/api/asesmen/${editingSoalItem._id}`
      : "/api/asesmen";
    const method = editingSoalItem ? "PUT" : "POST";
    const payload = {
      judul: soalHeader.judul,
      kelas: soalHeader.kelas,
      durasi: soalHeader.durasi,
      tanggalBuka: soalHeader.tanggalBuka,
      tanggalTutup: soalHeader.tanggalTutup,
      subtitle: `${soalList.length} soal pilihan ganda - ${soalHeader.durasi || "-"} menit`,
      soalList,
      ...(editingSoalItem ? {} : { type: showSoalModal }),
    };

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();

    if (!res.ok) {
      setError(data.error || "Gagal menyimpan");
      return;
    }

    setShowSoalModal(null);
    fetchAll();
  };

  const handleDeleteSoal = async () => {
    if (!editingSoalItem) return;
    if (!confirm("Yakin mau hapus data ini?")) return;
    await fetch(`/api/asesmen/${editingSoalItem._id}`, { method: "DELETE" });
    setShowSoalModal(null);
    fetchAll();
  };

  const currentSoal = soalList[soalIndex];
  const soalLabel = showSoalModal === "ujian" ? "Ujian" : "Kuis";

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#1c3d34] mb-6">Asesmen</h1>

      <div className="flex flex-col gap-6">
        {(["kuis", "ujian", "tugas"] as const).map((type) => {
          const config = TYPE_CONFIG[type];
          return (
            <div
              key={type}
              className="bg-white rounded-2xl border border-gray-200 overflow-hidden"
            >
              <div className="bg-[#eaf3fb] px-6 py-4 flex items-center justify-between">
                <h2 className="font-bold text-[#1c3d34]">{config.label}</h2>
                <button
                  onClick={() =>
                    type === "tugas" ? openAddTugas() : openAddSoal(type)
                  }
                  className="bg-white border border-gray-300 rounded-lg px-4 py-1.5 text-sm font-medium text-[#1c3d34] hover:bg-gray-50"
                >
                  {config.tombol}
                </button>
              </div>

              <div
                onClick={() => router.push(config.href)}
                className="cursor-pointer"
              >
                {dataByType[type].length === 0 ? (
                  <p className="text-gray-400 text-sm px-6 py-4">
                    Belum ada data
                  </p>
                ) : (
                  dataByType[type].map((item) => (
                    <div
                      key={item._id}
                      className="px-6 py-3 border-t border-gray-100 flex items-center justify-between hover:bg-gray-50"
                    >
                      <div>
                        <p className="text-sm font-medium text-[#1c3d34]">
                          {item.judul}
                        </p>
                        <p className="text-xs text-gray-500">{item.subtitle}</p>
                      </div>
                      <button
                        onClick={(e) =>
                          type === "tugas"
                            ? openEditTugas(item, e)
                            : openEditSoal(item, e)
                        }
                        className="text-sm text-[#3a7fd6] font-medium hover:underline"
                      >
                        Edit
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* MODAL TUGAS */}
      {showTugasModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-[#eaf3fb] rounded-2xl p-8 w-full max-w-md">
            <h2 className="text-2xl font-bold text-[#1c3d34] text-center mb-6">
              {editingTugas ? "Edit" : "Buat"} Tugas
            </h2>
            <form onSubmit={handleTugasSubmit} className="flex flex-col gap-4">
              <div>
                <label className="text-sm font-semibold text-[#1c3d34] block mb-1">
                  Judul tugas
                </label>
                <input
                  type="text"
                  placeholder="Isi judul tugas"
                  value={tugasForm.judul}
                  onChange={(e) =>
                    setTugasForm({ ...tugasForm, judul: e.target.value })
                  }
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-[#1c3d34] block mb-1">
                  Kelas
                </label>
                <select
                  value={tugasForm.kelas}
                  onChange={(e) =>
                    setTugasForm({ ...tugasForm, kelas: e.target.value })
                  }
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                >
                  <option value="">Pilih kelas</option>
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
                  Deskripsi/instruksi
                </label>
                <input
                  type="text"
                  placeholder="Isi deskripsi atau instruksi tugas..."
                  value={tugasForm.subtitle}
                  onChange={(e) =>
                    setTugasForm({ ...tugasForm, subtitle: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-[#1c3d34] block mb-1">
                  Tenggat pengumpulan
                </label>
                <input
                  type="date"
                  value={tugasForm.tenggat}
                  onChange={(e) =>
                    setTugasForm({ ...tugasForm, tenggat: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-[#1c3d34] block mb-1">
                  Lampiran (opsional)
                </label>
                <div className="flex items-center gap-2">
                  <label className="bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm cursor-pointer hover:bg-gray-50">
                    Choose File
                    <input
                      type="file"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                  <span className="text-xs text-gray-500 truncate">
                    {uploading
                      ? "Mengunggah..."
                      : tugasForm.lampiranName || "Belum ada file"}
                  </span>
                </div>
              </div>

              {error && (
                <p className="text-red-500 text-sm text-center">{error}</p>
              )}

              <div className="flex justify-center gap-3 mt-2">
                {editingTugas && (
                  <button
                    type="button"
                    onClick={handleDeleteTugas}
                    className="bg-red-600 hover:bg-red-700 text-white font-semibold px-6 py-2 rounded-lg transition"
                  >
                    Hapus
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowTugasModal(null)}
                  className="bg-gray-300 hover:bg-gray-400 text-[#1c3d34] font-semibold px-8 py-2 rounded-lg transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="bg-[#1e7a3f] hover:bg-[#166831] text-white font-semibold px-8 py-2 rounded-lg transition disabled:opacity-60"
                >
                  Upload
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL KUIS / UJIAN */}
      {showSoalModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-[#eaf3fb] rounded-2xl p-8 w-full max-w-2xl">
            <h2 className="text-2xl font-bold text-[#1c3d34] text-center mb-6">
              {editingSoalItem ? "Edit" : "Buat"} {soalLabel}
            </h2>

            <form onSubmit={handleSoalSubmit} className="flex flex-col gap-4">
              <div>
                <label className="text-sm font-semibold text-[#1c3d34] block mb-1">
                  Judul {soalLabel}
                </label>
                <input
                  type="text"
                  placeholder="Isi judul kuis/ujian..."
                  value={soalHeader.judul}
                  onChange={(e) =>
                    setSoalHeader({ ...soalHeader, judul: e.target.value })
                  }
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                />
              </div>

              <div
                className={`grid gap-4 ${showSoalModal === "ujian" ? "grid-cols-4" : "grid-cols-2"}`}
              >
                <div>
                  <label className="text-sm font-semibold text-[#1c3d34] block mb-1">
                    Kelas
                  </label>
                  <select
                    value={soalHeader.kelas}
                    onChange={(e) =>
                      setSoalHeader({ ...soalHeader, kelas: e.target.value })
                    }
                    required
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                  >
                    <option value="">Pilih kelas</option>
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
                    Durasi (menit)
                  </label>
                  <select
                    value={soalHeader.durasi}
                    onChange={(e) =>
                      setSoalHeader({ ...soalHeader, durasi: e.target.value })
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                  >
                    <option value="">Pilih durasi...</option>
                    {DURASI_OPTIONS.map((menit) => (
                      <option key={menit} value={menit}>
                        {menit} menit
                      </option>
                    ))}
                  </select>
                </div>

                {showSoalModal === "ujian" && (
                  <>
                    <div>
                      <label className="text-sm font-semibold text-[#1c3d34] block mb-1">
                        Tanggal buka
                      </label>
                      <input
                        type="date"
                        value={soalHeader.tanggalBuka}
                        onChange={(e) =>
                          setSoalHeader({
                            ...soalHeader,
                            tanggalBuka: e.target.value,
                          })
                        }
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-[#1c3d34] block mb-1">
                        Tanggal tutup
                      </label>
                      <input
                        type="date"
                        value={soalHeader.tanggalTutup}
                        onChange={(e) =>
                          setSoalHeader({
                            ...soalHeader,
                            tanggalTutup: e.target.value,
                          })
                        }
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                      />
                    </div>
                  </>
                )}
              </div>

              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-[#1c3d34]">
                  Soal {soalIndex + 1} dari {soalList.length}
                </p>
                <div className="flex gap-1">
                  {soalList.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setSoalIndex(i)}
                      className={`w-7 h-7 rounded-full text-xs font-semibold ${
                        i === soalIndex
                          ? "bg-[#1c3d34] text-white"
                          : "bg-white border border-gray-300 text-[#1c3d34]"
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2 flex flex-col gap-3">
                  <input
                    type="text"
                    placeholder="Tulis pertanyaan Soal disini"
                    value={currentSoal.pertanyaan}
                    onChange={(e) =>
                      updateCurrentSoal("pertanyaan", e.target.value)
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                  />

                  <p className="text-sm font-semibold text-[#1c3d34]">
                    Pilihan jawaban (tandai yang benar)
                  </p>

                  {(["A", "B", "C", "D", "E"] as const).map((huruf) => (
                    <label
                      key={huruf}
                      className="flex items-center gap-2 border border-gray-300 rounded-lg px-3 py-2 bg-white"
                    >
                      <input
                        type="radio"
                        name={`jawaban-${soalIndex}`}
                        checked={currentSoal.jawabanBenar === huruf}
                        onChange={() =>
                          updateCurrentSoal("jawabanBenar", huruf)
                        }
                      />
                      <input
                        type="text"
                        placeholder={`Pilihan ${huruf}`}
                        value={
                          currentSoal[`pilihan${huruf}` as keyof Soal] as string
                        }
                        onChange={(e) =>
                          updateCurrentSoal(
                            `pilihan${huruf}` as keyof Soal,
                            e.target.value,
                          )
                        }
                        className="flex-1 text-sm outline-none bg-transparent"
                      />
                    </label>
                  ))}
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-sm font-semibold text-[#1c3d34]">
                    Gambar soal (opsional)
                  </label>
                  <label className="border border-dashed border-gray-400 rounded-lg h-32 flex items-center justify-center cursor-pointer bg-white overflow-hidden">
                    {currentSoal.gambar ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={currentSoal.gambar}
                        alt="Gambar soal"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-xs text-gray-400 text-center px-2">
                        Klik untuk unggah gambar
                      </span>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleSoalImageChange}
                      className="hidden"
                    />
                  </label>
                  {currentSoal.gambar && (
                    <button
                      type="button"
                      onClick={() => updateCurrentSoal("gambar", "")}
                      className="text-xs text-red-500 hover:underline"
                    >
                      Hapus gambar
                    </button>
                  )}
                </div>
              </div>

              {error && (
                <p className="text-red-500 text-sm text-center">{error}</p>
              )}

              <div className="flex items-center justify-between mt-2">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSoalIndex((i) => Math.max(0, i - 1))}
                    disabled={soalIndex === 0}
                    className="flex items-center gap-1 bg-white border border-gray-300 rounded-lg px-4 py-2 text-sm font-medium text-[#1c3d34] disabled:opacity-40"
                  >
                    &lt; Previous
                  </button>
                  <button
                    type="button"
                    onClick={tambahSoal}
                    className="flex items-center gap-1 bg-white border border-gray-300 rounded-lg px-4 py-2 text-sm font-medium text-[#1c3d34]"
                  >
                    + Tambah
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSoalIndex((i) => Math.min(soalList.length - 1, i + 1))
                    }
                    disabled={soalIndex === soalList.length - 1}
                    className="flex items-center gap-1 bg-white border border-gray-300 rounded-lg px-4 py-2 text-sm font-medium text-[#1c3d34] disabled:opacity-40"
                  >
                    Next &gt;
                  </button>
                </div>

                <div className="flex gap-3">
                  {editingSoalItem && (
                    <button
                      type="button"
                      onClick={handleDeleteSoal}
                      className="bg-red-600 hover:bg-red-700 text-white font-semibold px-6 py-2 rounded-lg transition"
                    >
                      Hapus
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowSoalModal(null)}
                    className="bg-gray-300 hover:bg-gray-400 text-[#1c3d34] font-semibold px-6 py-2 rounded-lg transition"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="bg-[#1e7a3f] hover:bg-[#166831] text-white font-semibold px-6 py-2 rounded-lg transition"
                  >
                    Simpan
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
