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
  totalTugas: number;
  totalMateri: number;
  akunNonaktif: number;
}

interface LogItem {
  _id: string;
  namaPengguna: string;
  aktivitas: string;
  createdAt: string;
}

async function safeJson<T>(res: Response, fallback: T): Promise<T> {
  if (!res.ok) return fallback;
  const contentType = res.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) return fallback;
  try {
    return (await res.json()) as T;
  } catch {
    return fallback;
  }
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentLogs, setRecentLogs] = useState<LogItem[]>([]);
  const [userName, setUserName] = useState("");

  const fetchData = async () => {
    try {
      const [statsRes, logsRes] = await Promise.all([
        fetch("/api/stats", { cache: "no-store" }),
        fetch("/api/logs", { cache: "no-store" }),
      ]);

      const statsData = await safeJson<Stats | null>(statsRes, null);
      if (statsData) {
        setStats(statsData);
      }

      const logsData = await safeJson<LogItem[] | { logs?: LogItem[] }>(
        logsRes,
        []
      );
      const list = Array.isArray(logsData)
        ? logsData
        : Array.isArray(logsData?.logs)
          ? logsData.logs
          : [];

      setRecentLogs(list.slice(0, 3));
    } catch {
      // Aman agar interval 10 detik tidak memicu unhandledRejection
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    fetch("/api/auth/session", { cache: "no-store" })
      .then((r) => safeJson<{ user?: { name?: string } } | null>(r, null))
      .then((s) => {
        if (s?.user?.name) {
          setUserName(s.user.name);
        }
      })
      .catch(() => {});
  }, []);

  const waktuLalu = (iso: string) => {
    const time = new Date(iso).getTime();
    if (Number.isNaN(time)) return "-";
    const diffMs = Date.now() - time;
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
    { label: "Tugas", value: stats?.totalTugas ?? "-" },
    { label: "Akun Nonaktif", value: stats?.akunNonaktif ?? "-" },
    { label: "Materi Diunggah", value: stats?.totalMateri ?? "-" },
  ];

  return (
    <div style={{ color: "var(--text-main)" }}>
      <h1
        className="text-2xl font-bold"
        style={{ color: "var(--primary)" }}
      >
        Halo {userName || "Admin"}!
      </h1>
      <p className="mb-6 text-sm" style={{ color: "var(--text-muted)" }}>
        Statistik sistem keseluruhan
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-4">
        {STATS_ROW_1.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl p-4 border transition-colors"
            style={{
              backgroundColor: "var(--card-bg)",
              borderColor: "var(--border-color)",
            }}
          >
            <p
              className="text-sm mb-1"
              style={{ color: "var(--text-muted)" }}
            >
              {stat.label}
            </p>
            <p
              className="text-2xl font-bold"
              style={{ color: "var(--primary)" }}
            >
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {STATS_ROW_2.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl p-4 border transition-colors"
            style={{
              backgroundColor: "var(--card-bg)",
              borderColor: "var(--border-color)",
            }}
          >
            <p
              className="text-sm mb-1"
              style={{ color: "var(--text-muted)" }}
            >
              {stat.label}
            </p>
            <p
              className="text-2xl font-bold"
              style={{ color: "var(--primary)" }}
            >
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <div
        className="rounded-2xl p-6 border transition-colors"
        style={{
          backgroundColor: "var(--card-bg)",
          borderColor: "var(--border-color)",
        }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2
            className="text-xl font-bold"
            style={{ color: "var(--primary)" }}
          >
            Aktivitas terbaru
          </h2>
          <span
            className="text-xs font-semibold px-2.5 py-1 rounded-full"
            style={{
              backgroundColor: "var(--accent-soft)",
              color: "var(--accent)",
            }}
          >
            Log Sistem
          </span>
        </div>

        <div className="flex flex-col gap-4">
          {recentLogs.map((log, idx) => (
            <div
              key={log._id || `${log.aktivitas}-${idx}`}
              className="flex items-start justify-between pb-3 last:pb-0 border-b last:border-b-0"
              style={{ borderColor: "var(--border-color)" }}
            >
              <div>
                <p
                  className="font-medium"
                  style={{ color: "var(--text-main)" }}
                >
                  {log.aktivitas}
                </p>
                <p
                  className="text-xs"
                  style={{ color: "var(--text-muted)" }}
                >
                  {log.namaPengguna}
                </p>
              </div>
              <p
                className="text-sm whitespace-nowrap ml-6"
                style={{ color: "var(--text-muted)" }}
              >
                {waktuLalu(log.createdAt)}
              </p>
            </div>
          ))}

          {recentLogs.length === 0 && (
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              Belum ada aktivitas tercatat
            </p>
          )}
        </div>
      </div>
    </div>
  );
}