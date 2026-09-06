"use client";

import { useEffect, useState } from "react";

interface Stats {
  totalPengguna: number;
  totalSiswa: number;
  totalGuru: number;
  totalPetugas: number;
  kelasAktif: number;
  mataPelajaran: number;
  peranAktif: number;
}

interface LogItem {
  _id: string;
  namaPengguna: string;
  aktivitas: string;
  createdAt: string;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentLogs, setRecentLogs] = useState<LogItem[]>([]);
  const [userName, setUserName] = useState("");

  const fetchData = async () => {
    const [statsRes, logsRes] = await Promise.all([
      fetch("/api/stats"),
      fetch("/api/logs"),
    ]);
    setStats(await statsRes.json());
    const logs = await logsRes.json();
    setRecentLogs(logs.slice(0, 3));
  };

  useEffect(() => {
    fetchData();
    // refresh otomatis tiap 10 detik biar terasa realtime
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    fetch("/api/auth/session")
      .then((r) => r.json())
      .then((s) => setUserName(s?.user?.name || ""));
  }, []);

  const waktuLalu = (iso: string) => {
    const diffMs = Date.now() - new Date(iso).getTime();
    const menit = Math.floor(diffMs / 60000);
    if (menit < 1) return "baru saja";
    if (menit < 60) return `${menit} menit yang lalu`;
    const jam = Math.floor(menit / 60);
    if (jam < 24) return `${jam} jam yang lalu`;
    return "kemarin";
  };

  const STATS_ROW_1 = [
    { label: "Total Pengguna", value: stats?.totalPengguna ?? "-" },
    { label: "Total Siswa", value: stats?.totalSiswa ?? "-" },
    { label: "Total Guru", value: stats?.totalGuru ?? "-" },
    { label: "Total Petugas", value: stats?.totalPetugas ?? "-" },
    { label: "Kelas Aktif", value: stats?.kelasAktif ?? "-" },
  ];

  const STATS_ROW_2 = [
    { label: "Mata Pelajaran", value: stats?.mataPelajaran ?? "-" },
    { label: "Peran Aktif", value: stats?.peranAktif ?? "-" },
    { label: "Tugas", value: "Segera" },
    { label: "Akun Nonaktif", value: "Segera" },
    { label: "Materi Diunggah", value: "Segera" },
  ];

  return (
    <>
      <h1 className="text-2xl font-bold text-[#1c3d34]">Halo {userName}!</h1>
      <p className="text-gray-500 mb-6">Statistik sistem keseluruhan</p>

      <div className="grid grid-cols-5 gap-4 mb-4">
        {STATS_ROW_1.map((stat) => (
          <div key={stat.label} className="bg-[#eaf3fb] rounded-xl p-4">
            <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
            <p className="text-2xl font-bold text-[#1c3d34]">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-5 gap-4 mb-8">
        {STATS_ROW_2.map((stat) => (
          <div key={stat.label} className="bg-[#eaf3fb] rounded-xl p-4">
            <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
            <p className="text-2xl font-bold text-[#1c3d34]">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-[#e3f2fd] rounded-2xl p-6">
        <h2 className="text-xl font-bold text-[#1c3d34] mb-4">Aktivitas terbaru</h2>
        <div className="flex flex-col gap-4">
          {recentLogs.map((log) => (
            <div key={log._id} className="flex items-start justify-between">
              <p className="text-[#1c3d34] font-medium">{log.aktivitas}</p>
              <p className="text-sm text-gray-500 whitespace-nowrap ml-6">{waktuLalu(log.createdAt)}</p>
            </div>
          ))}
          {recentLogs.length === 0 && (
            <p className="text-gray-400 text-sm">Belum ada aktivitas tercatat</p>
          )}
        </div>
      </div>
    </>
  );
}