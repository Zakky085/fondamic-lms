"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";

interface SiswaItem {
  name: string;
  email: string;
  kelas: string;
  jurusan: string;
}

interface DataGuru {
  jumlahSiswa: number;
  kelasDiajar: number;
  mapel: string;
  jurusanList: string[];
  siswa: SiswaItem[];
}

export default function ViewSiswaKelasPage() {
  const [data, setData] = useState<DataGuru | null>(null);
  const [search, setSearch] = useState("");
  const [filterJurusan, setFilterJurusan] = useState("All");

  const fetchData = async () => {
    try {
      const res = await fetch("/api/guru-siswa");
      if (!res.ok) return;
      setData(await res.json());
    } catch {
      // gagal fetch sesaat, aman diabaikan
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  const siswaTersaring = (data?.siswa || []).filter((s) => {
    const cocokNama = s.name.toLowerCase().includes(search.toLowerCase());
    const cocokJurusan = filterJurusan === "All" || s.jurusan === filterJurusan;
    return cocokNama && cocokJurusan;
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#1c3d34]">View siswa & kelas</h1>
        <div className="flex items-center gap-2 bg-gray-100 rounded-full px-4 py-2 w-72">
          <Search size={16} className="text-gray-400" />
          <input
            type="text"
            placeholder="Cari nama siswa...."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 outline-none text-sm bg-transparent"
          />
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-[#eaf3fb] rounded-xl p-4">
          <p className="text-sm text-gray-600 mb-1">Jumlah Siswa</p>
          <p className="text-2xl font-bold text-[#1c3d34]">{data?.jumlahSiswa ?? "-"}</p>
        </div>
        <div className="bg-[#eaf3fb] rounded-xl p-4">
          <p className="text-sm text-gray-600 mb-1">Kelas diajar</p>
          <p className="text-2xl font-bold text-[#1c3d34]">{data?.kelasDiajar ?? "-"}</p>
        </div>
        <div className="bg-[#eaf3fb] rounded-xl p-4">
          <p className="text-sm text-gray-600 mb-1">Mata Pelajaran</p>
          <p className="text-2xl font-bold text-[#1c3d34]">{data?.mapel ?? "-"}</p>
        </div>
        <div className="bg-[#eaf3fb] rounded-xl p-4">
          <p className="text-sm text-gray-600 mb-1">Jurusan</p>
          <p className="text-2xl font-bold text-[#1c3d34]">
            {data?.jurusanList.length ? data.jurusanList.join(", ") : "-"}
          </p>
        </div>
      </div>

      <div className="flex justify-end mb-4">
        <select
          value={filterJurusan}
          onChange={(e) => setFilterJurusan(e.target.value)}
          className="border border-gray-300 rounded-lg px-4 py-2 text-sm bg-white"
        >
          <option value="All">All</option>
          {data?.jurusanList.map((j) => (
            <option key={j} value={j}>
              {j}
            </option>
          ))}
        </select>
      </div>

      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-gray-300 text-gray-700">
            <th className="pb-2 pr-4 font-medium">Nama</th>
            <th className="pb-2 pr-4 font-medium">NIS</th>
            <th className="pb-2 pr-4 font-medium">Kelas</th>
            <th className="pb-2 font-medium">Nilai rata-rata</th>
          </tr>
        </thead>
        <tbody>
          {siswaTersaring.map((s, i) => (
            <tr key={i} className="border-b border-gray-100">
              <td className="py-3 pr-4">{s.name}</td>
              <td className="py-3 pr-4">{s.email}</td>
              <td className="py-3 pr-4">{s.kelas}</td>
              <td className="py-3 text-gray-400">-</td>
            </tr>
          ))}
          {siswaTersaring.length === 0 && (
            <tr>
              <td colSpan={4} className="py-6 text-center text-gray-400">
                Tidak ada siswa ditemukan
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}