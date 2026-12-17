"use client";

import { useEffect, useState } from "react";

interface TugasTerbaru {
  judul: string;
  status: "Belum" | "Menunggu Penilaian" | "Dinilai";
  nilai?: number;
}

interface MateriTerbaru {
  judul: string;
  format: string;
  keterangan: string;
}

interface JadwalItem {
  jamKe: string;
  pukul: string;
  mapel: string;
  guru: string;
}

interface TugasStats {
  total: number;
  belum: number;
  menunggu: number;
  deadlineDekat: number;
}

interface SiswaStats {
  kelas: string;
  kuisTersedia: number;
  ujianTersedia: number;
  tugasStats: TugasStats;
  tugasTerbaru: TugasTerbaru[];
  materiTerbaru: MateriTerbaru[];
  jadwalHariIni: JadwalItem[];
  hariIni: string;
}

const STATUS_BADGE: Record<string, string> = {
  Belum: "bg-orange-100 text-orange-700",
  "Menunggu Penilaian": "bg-blue-100 text-blue-700",
  Dinilai: "bg-green-100 text-green-700",
};

export default function SiswaDashboardPage() {
  const [stats, setStats] = useState<SiswaStats | null>(null);
  const [userName, setUserName] = useState("");

  const fetchData = async () => {
    try {
      const res = await fetch("/api/siswa-stats");
      if (res.ok) setStats(await res.json());
    } catch {
      // gagal fetch sesaat, aman diabaikan
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    fetch("/api/auth/session")
      .then((r) => r.json())
      .then((s) => setUserName(s?.user?.name || ""));
  }, []);

  return (
    <>
      <h1 className="text-2xl font-bold text-[#1c3d34] mb-1">Dashboard</h1>
      <p className="text-gray-500 mb-6">
        {stats?.kelas ? `Halo, ${userName} — Kelas ${stats.kelas}` : `Halo, ${userName}`}
      </p>

      <div className="grid grid-cols-4 gap-4 mb-8">
        <div className="bg-[#0284C7] rounded-xl p-4 text-white">
          <p className="text-sm opacity-90 mb-1">Kuis</p>
          <p className="text-2xl font-bold">{stats?.kuisTersedia ?? "-"}</p>
          <p className="text-xs opacity-80 mt-1">belum dikerjakan</p>
        </div>

        <div className="bg-[#0284C7] rounded-xl p-4 text-white">
          <p className="text-sm opacity-90 mb-1">Ujian Online</p>
          <p className="text-2xl font-bold">{stats?.ujianTersedia ?? "-"}</p>
          <p className="text-xs opacity-80 mt-1">siap dikerjakan</p>
        </div>

        <div className="bg-[#0284C7] rounded-xl p-4 text-white">
          <p className="text-sm opacity-90 mb-1">Tugas</p>
          <p className="text-2xl font-bold">{stats?.tugasStats.belum ?? "-"}</p>
          <p className="text-xs opacity-80 mt-1">
            {stats?.tugasStats.menunggu ?? 0} menunggu nilai
            {stats && stats.tugasStats.deadlineDekat > 0 && `, ${stats.tugasStats.deadlineDekat} deadline dekat`}
          </p>
        </div>

        <div className="bg-[#0284C7] rounded-xl p-4 text-white">
          <p className="text-sm opacity-90 mb-1">Jadwal KBM</p>
          <p className="text-2xl font-bold">{stats?.jadwalHariIni.length ?? "-"}</p>
          <p className="text-xs opacity-80 mt-1">mapel hari {stats?.hariIni || "ini"}</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="bg-[#E0F2FE] rounded-2xl p-6">
          <h2 className="text-lg font-bold text-[#1c3d34] mb-4">Tugas terbaru</h2>
          <div className="flex flex-col gap-3">
            {!stats || stats.tugasTerbaru.length === 0 ? (
              <p className="text-gray-400 text-sm">Belum ada tugas.</p>
            ) : (
              stats.tugasTerbaru.map((t, i) => (
                <div key={i} className="bg-white rounded-lg px-4 py-3">
                  <p className="text-sm font-medium text-[#1c3d34] mb-1">{t.judul}</p>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${STATUS_BADGE[t.status]}`}>
                    {t.status === "Dinilai" ? `Dinilai - ${t.nilai}` : t.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-[#E0F2FE] rounded-2xl p-6">
          <h2 className="text-lg font-bold text-[#1c3d34] mb-4">Materi terbaru</h2>
          <div className="flex flex-col gap-3">
            {!stats || stats.materiTerbaru.length === 0 ? (
              <p className="text-gray-400 text-sm">Belum ada materi.</p>
            ) : (
              stats.materiTerbaru.map((m, i) => (
                <div key={i} className="bg-white rounded-lg px-4 py-3">
                  <p className="text-sm font-medium text-[#1c3d34]">{m.judul}</p>
                  <p className="text-xs text-gray-500">
                    {m.format} {m.keterangan ? `- ${m.keterangan}` : ""}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-[#E0F2FE] rounded-2xl p-6">
          <h2 className="text-lg font-bold text-[#1c3d34] mb-4">Jadwal KBM hari {stats?.hariIni || ""}</h2>
          <div className="flex flex-col gap-3">
            {!stats || stats.jadwalHariIni.length === 0 ? (
              <p className="text-gray-400 text-sm">Tidak ada jadwal hari ini.</p>
            ) : (
              stats.jadwalHariIni.map((j, i) => (
                <div key={i} className="bg-white rounded-lg px-4 py-3">
                  <p className="text-sm font-medium text-[#1c3d34]">
                    Jam {j.jamKe} ({j.pukul})
                  </p>
                  <p className="text-xs text-gray-500">
                    {j.mapel} - {j.guru}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
}