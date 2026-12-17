"use client";

import { useEffect, useState } from "react";

interface GuruStats {
  jumlahSiswa: number;
  kelasDiajar: number;
  jadwal: {
    hari: string;
    jamKe: string;
    pukul: string;
    kelas: string;
    mapel: string;
  }[];
  jumlahMateri: number;
  jumlahKuis: number;
  jumlahUjian: number;
  jumlahTugas: number;
  jumlahPenilaian: number;
}

interface LogItem {
  _id: string;
  aktivitas: string;
  tipe: string;
  createdAt: string;
}

export default function GuruDashboardPage() {
  const [stats, setStats] = useState<GuruStats | null>(null);
  const [userName, setUserName] = useState("");
  const [userMapel, setUserMapel] = useState("");
  const [logs, setLogs] = useState<LogItem[]>([]);

  const fetchData = async () => {
    try {
      const res = await fetch("/api/guru-stats");
      if (!res.ok) return;
      setStats(await res.json());
    } catch {
      // gagal fetch sesaat, aman diabaikan
    }
  };

  const fetchLogs = async (nama: string) => {
    if (!nama) return;
    try {
      const res = await fetch(`/api/logs?nama=${encodeURIComponent(nama)}`);
      if (!res.ok) return;
      const data = await res.json();
      setLogs(data.slice(0, 5));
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
      .then((s) => {
        setUserName(s?.user?.name || "");
      });
  }, []);

  useEffect(() => {
    if (!userName) return;
    fetchLogs(userName);
    const interval = setInterval(() => fetchLogs(userName), 10000);
    return () => clearInterval(interval);
  }, [userName]);

  useEffect(() => {
    fetch("/api/guru")
      .then((r) => r.json())
      .then((list) => {
        const me = list.find((g: { name: string }) => g.name === userName);
        if (me) setUserMapel(me.mapel);
      })
      .catch(() => {});
  }, [userName]);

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
    { label: "Jumlah Siswa", value: stats?.jumlahSiswa ?? "-" },
    { label: "Kelas diajar", value: stats?.kelasDiajar ?? "-" },
    { label: "Ujian Online", value: stats?.jumlahUjian ?? "-" },
    { label: "Tugas", value: stats?.jumlahTugas ?? "-" },
    { label: "Materi", value: stats?.jumlahMateri ?? "-" },
    { label: "Penilaian", value: stats?.jumlahPenilaian ?? "-" },
  ];

  return (
    <>
      <h1 className="text-2xl font-bold text-[#1c3d34]">
        Selamat Datang {userName}
      </h1>
      <p className="text-gray-500 mb-6">
        {userMapel ? `Guru ${userMapel}` : "Dashboard Guru"}
      </p>

      <div className="grid grid-cols-5 gap-4 mb-4">
        {STATS_ROW_1.map((stat) => (
          <div key={stat.label} className="bg-[#eaf3fb] rounded-xl p-4">
            <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
            <p className="text-2xl font-bold text-[#1c3d34]">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 bg-[#e3f2fd] rounded-2xl p-6">
          <h2 className="text-xl font-bold text-[#1c3d34] mb-4">Aktivitas</h2>
          <div className="flex flex-col gap-3">
            {logs.length === 0 ? (
              <p className="text-gray-400 text-sm">Belum ada aktivitas tercatat.</p>
            ) : (
              logs.map((log) => (
                <div key={log._id} className="flex items-start justify-between">
                  <p className="text-[#1c3d34] font-medium text-sm">{log.aktivitas}</p>
                  <p className="text-xs text-gray-500 whitespace-nowrap ml-4">{waktuLalu(log.createdAt)}</p>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-6">
          <h2 className="text-sm font-semibold text-[#1c3d34] mb-3 pb-2 border-b border-gray-200">
            📅 Jadwal Mengajar Anda
          </h2>
          <div className="flex flex-col gap-2">
            {stats?.jadwal.length === 0 || !stats ? (
              <p className="text-gray-400 text-sm">
                Belum ada jadwal mengajar.
              </p>
            ) : (
              stats.jadwal.map((j, i) => (
                <p key={i} className="text-sm text-[#1c3d34]">
                  {i + 1}. {j.hari}, Jam {j.jamKe} ({j.pukul}) | {j.kelas} |{" "}
                  {j.mapel}
                </p>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
}