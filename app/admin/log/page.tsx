"use client";

import { useEffect, useState, useRef } from "react";

interface LogItem {
  _id: string;
  namaPengguna: string;
  role: string;
  aktivitas: string;
  tipe: "tambah" | "ubah" | "hapus" | "lihat";
  createdAt: string;
}

const TIPE_COLOR: Record<string, string> = {
  tambah: "text-green-600",
  ubah: "text-orange-500",
  hapus: "text-red-600",
  lihat: "text-blue-500",
};

export default function LogSistemPage() {
  const [activeTab, setActiveTab] = useState<"log" | "backup">("log");
  const [logs, setLogs] = useState<LogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showBackupModal, setShowBackupModal] = useState(false);
  const [showRestoreModal, setShowRestoreModal] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchLogs = async () => {
    setLoading(true);
    const res = await fetch("/api/logs");
    setLogs(await res.json());
    setLoading(false);
  };

  useEffect(() => {
    if (activeTab === "log") fetchLogs();
  }, [activeTab]);

  const handleBackup = async () => {
    const res = await fetch("/api/backup");
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `backup-fondamic-${Date.now()}.json`;
    a.click();
    window.URL.revokeObjectURL(url);

    setShowBackupModal(true);
    setTimeout(() => setShowBackupModal(false), 2000);
  };

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (
      !confirm(
        "Restore akan MENGGANTI TOTAL data yang ada sekarang. Lanjutkan?",
      )
    ) {
      e.target.value = "";
      return;
    }

    setRestoring(true);
    const text = await file.text();
    const json = JSON.parse(text);

    const res = await fetch("/api/backup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(json),
    });

    setRestoring(false);
    e.target.value = "";

    if (res.ok) {
      setShowRestoreModal(true);
      setTimeout(() => setShowRestoreModal(false), 2000);
    } else {
      alert("Gagal memulihkan data. Pastikan file backup valid.");
    }
  };

  const formatWaktu = (iso: string) => {
    const d = new Date(iso);
    const tanggal = d.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
    const jam = d.toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
    return `${tanggal}, ${jam}`;
  };

  return (
    <div>
      <div className="flex gap-2 mb-4 border-b border-gray-200">
        <button
          onClick={() => setActiveTab("log")}
          className={`px-4 py-2 font-medium text-sm ${
            activeTab === "log"
              ? "text-[#1c3d34] border-b-2 border-[#1c3d34]"
              : "text-gray-500"
          }`}
        >
          Log Aktivitas Sistem
        </button>
        <button
          onClick={() => setActiveTab("backup")}
          className={`px-4 py-2 font-medium text-sm ${
            activeTab === "backup"
              ? "text-[#1c3d34] border-b-2 border-[#1c3d34]"
              : "text-gray-500"
          }`}
        >
          Backup Data Sistem
        </button>
      </div>

      {activeTab === "log" && (
        <div className="bg-[#a9b8c4] rounded-2xl p-4">
          {loading ? (
            <p className="text-white text-center py-6">Memuat data...</p>
          ) : (
            <div className="max-h-105 overflow-y-auto">
              <table className="w-full text-left">
                <thead className="sticky top-0 bg-[#a9b8c4]">
                  <tr className="border-b border-gray-400 text-[#1c3d34]">
                    <th className="pb-2 pr-4 font-semibold">No</th>
                    <th className="pb-2 pr-4 font-semibold">Waktu</th>
                    <th className="pb-2 pr-4 font-semibold">Nama Pengguna</th>
                    <th className="pb-2 pr-4 font-semibold">Role</th>
                    <th className="pb-2 font-semibold">
                      Aktivitas yang Dilakukan
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log, i) => (
                    <tr key={log._id} className="border-b border-gray-300/50">
                      <td className="py-2 pr-4 text-[#1c3d34]">{i + 1}.</td>
                      <td className="py-2 pr-4 text-[#1c3d34]">
                        {formatWaktu(log.createdAt)}
                      </td>
                      <td className="py-2 pr-4 text-[#1c3d34]">
                        {log.namaPengguna}
                      </td>
                      <td className="py-2 pr-4 text-[#1c3d34] capitalize">
                        {log.role}
                      </td>
                      <td
                        className={`py-2 font-medium ${TIPE_COLOR[log.tipe]}`}
                      >
                        {log.aktivitas}
                      </td>
                    </tr>
                  ))}
                  {logs.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-white">
                        Belum ada aktivitas tercatat
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
          <p className="text-center text-xs text-white/80 mt-2">
            Gulir ke bawah untuk melihat semua aktivitas!
          </p>
        </div>
      )}

      {activeTab === "backup" && (
        <div className="bg-white border border-gray-200 rounded-2xl p-10 flex flex-col items-center gap-8 max-w-md mx-auto">
          <div className="flex flex-col items-center gap-1">
            <button
              onClick={handleBackup}
              className="bg-[#1e7a3f] hover:bg-[#166831] text-white font-semibold px-6 py-3 rounded-xl flex items-center gap-2 transition"
            >
              📁 Cadangkan Database
            </button>
            <p className="text-xs text-gray-500 text-center">
              Klik untuk mengunduh salinan data sekolah terbaru.
            </p>
          </div>

          <div className="flex flex-col items-center gap-1 w-full">
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={restoring}
              className="bg-[#3a7fd6] hover:bg-[#2f6bb8] text-white font-semibold px-6 py-3 rounded-xl transition disabled:opacity-60 w-full max-w-55"
            >
              {restoring ? "Memulihkan..." : "Restore Data"}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleRestoreFile}
              className="hidden"
            />
            <p className="text-xs text-gray-500 text-center">
              Unggah file backup untuk mengembalikan data jika terjadi
              kerusakan.
            </p>
          </div>
        </div>
      )}

      {showBackupModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 text-center">
            <div className="text-4xl mb-2">✅</div>
            <p className="font-bold text-[#1c3d34]">
              Proses Cadangkan Data Berhasil!
            </p>
          </div>
        </div>
      )}

      {showRestoreModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 text-center">
            <div className="text-4xl mb-2">✅</div>
            <p className="font-bold text-[#1c3d34]">
              Data telah berhasil dipulihkan
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
