"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { Search, Bell, LogOut } from "lucide-react";

interface SearchResult {
  id: string;
  label: string;
  subtitle: string;
  href: string;
}

interface LogItem {
  _id: string;
  namaPengguna: string;
  aktivitas: string;
  tipe: string;
  createdAt: string;
}

const ROLE_LABEL: Record<string, string> = {
  admin: "Super Admin",
  guru: "Guru",
  siswa: "Siswa",
  "kepala-sekolah": "Kepala Sekolah",
  kurikulum: "Kurikulum",
};

export default function Topbar() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const [notifications, setNotifications] = useState<LogItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotif, setShowNotif] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const [userName, setUserName] = useState("");
  const [userRole, setUserRole] = useState("");
  const [showProfile, setShowProfile] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }
    const timeout = setTimeout(async () => {
      const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
      setResults(await res.json());
      setShowDropdown(true);
    }, 300);
    return () => clearTimeout(timeout);
  }, [query]);

  useEffect(() => {
    const fetchNotif = async () => {
      const res = await fetch("/api/logs");
      const logs: LogItem[] = await res.json();
      setNotifications(logs.slice(0, 5));

      const lastSeen = localStorage.getItem("notif-last-seen");
      const lastSeenTime = lastSeen ? new Date(lastSeen).getTime() : 0;
      const unread = logs.filter(
        (l) => new Date(l.createdAt).getTime() > lastSeenTime,
      ).length;
      setUnreadCount(unread);
    };

    fetchNotif();
    const interval = setInterval(fetchNotif, 15000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    fetch("/api/auth/session")
      .then((r) => r.json())
      .then((s) => {
        setUserName(s?.user?.name || "");
        setUserRole(s?.user?.role || "");
      });
  }, []);

  const handleOpenNotif = () => {
    setShowNotif(!showNotif);
    if (!showNotif) {
      localStorage.setItem("notif-last-seen", new Date().toISOString());
      setUnreadCount(0);
    }
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node))
        setShowDropdown(false);
      if (notifRef.current && !notifRef.current.contains(e.target as Node))
        setShowNotif(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node))
        setShowProfile(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (href: string) => {
    setShowDropdown(false);
    setQuery("");
    router.push(href);
  };

  const waktuLalu = (iso: string) => {
    const diffMs = Date.now() - new Date(iso).getTime();
    const menit = Math.floor(diffMs / 60000);
    if (menit < 1) return "baru saja";
    if (menit < 60) return `${menit} menit yang lalu`;
    const jam = Math.floor(menit / 60);
    if (jam < 24) return `${jam} jam yang lalu`;
    return "kemarin";
  };

  const initial = userName ? userName.charAt(0).toUpperCase() : "?";

  return (
    <div className="bg-[#3a9fd6] px-6 py-4 flex items-center justify-between relative">
      <div ref={wrapperRef} className="relative w-full max-w-md">
        <div className="flex items-center gap-2 bg-white rounded-full px-4 py-2">
          <Search size={16} className="text-gray-400" />
          <input
            type="text"
            placeholder="Cari log pengguna, kelas dsb..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => query.trim().length >= 2 && setShowDropdown(true)}
            className="flex-1 outline-none text-sm"
          />
        </div>

        {showDropdown && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-lg overflow-hidden z-50 max-h-80 overflow-y-auto">
            {results.length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-4">
                Tidak ada hasil ditemukan
              </p>
            ) : (
              results.map((r) => (
                <button
                  key={r.id}
                  onClick={() => handleSelect(r.href)}
                  className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b border-gray-100 last:border-0"
                >
                  <p className="text-sm font-medium text-[#1c3d34]">
                    {r.label}
                  </p>
                  <p className="text-xs text-gray-500">{r.subtitle}</p>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-4 text-white">
        <div ref={notifRef} className="relative">
          <button onClick={handleOpenNotif} className="relative">
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {showNotif && (
            <div className="absolute top-full right-0 mt-3 w-80 bg-white rounded-xl shadow-lg overflow-hidden z-50 text-left">
              <div className="px-4 py-3 border-b border-gray-100">
                <p className="font-semibold text-[#1c3d34] text-sm">
                  Notifikasi
                </p>
              </div>
              <div className="max-h-72 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="text-gray-400 text-sm text-center py-6">
                    Belum ada notifikasi
                  </p>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n._id}
                      className="px-4 py-3 border-b border-gray-50 last:border-0"
                    >
                      <p className="text-sm text-[#1c3d34]">{n.aktivitas}</p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {waktuLalu(n.createdAt)}
                      </p>
                    </div>
                  ))
                )}
              </div>
              <button
                onClick={() => {
                  setShowNotif(false);
                  router.push("/admin/log");
                }}
                className="w-full text-center py-2.5 text-sm text-[#3a7fd6] font-medium hover:bg-gray-50 border-t border-gray-100"
              >
                Lihat semua aktivitas
              </button>
            </div>
          )}
        </div>

        <div ref={profileRef} className="relative">
          <button
            onClick={() => setShowProfile(!showProfile)}
            className="w-8 h-8 rounded-full bg-white/70 flex items-center justify-center text-[#1c3d34] font-bold text-sm"
          >
            {initial}
          </button>

          {showProfile && (
            <div className="absolute top-full right-0 mt-3 w-56 bg-white rounded-xl shadow-lg overflow-hidden z-50 text-left">
              <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#3a9fd6] flex items-center justify-center text-white font-bold">
                  {initial}
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#1c3d34]">
                    {userName || "Pengguna"}
                  </p>
                  <p className="text-xs text-gray-500">
                    {ROLE_LABEL[userRole] || userRole}
                  </p>
                </div>
              </div>
              <button
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="w-full flex items-center gap-2 px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition"
              >
                <LogOut size={16} />
                Log Out
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
