"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { Search, Bell, LogOut, Sun, Moon } from "lucide-react";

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
  admin: "Admin",
  guru: "Guru",
  siswa: "Siswa",
  "kepala-sekolah": "Kepala Sekolah",
  kurikulum: "Kurikulum",
};

async function safeJson<T>(res: Response, fallback: T): Promise<T> {
  if (!res.ok) return fallback;
  const ct = res.headers.get("content-type") || "";
  if (!ct.includes("application/json")) return fallback;
  try {
    return (await res.json()) as T;
  } catch {
    return fallback;
  }
}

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

  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("theme");
    const dark = saved === "dark";
    setIsDark(dark);
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    localStorage.setItem("theme", next ? "dark" : "light");
    document.documentElement.classList.toggle("dark", next);
    document.documentElement.setAttribute("data-theme", next ? "dark" : "light");
  };

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }
    const timeout = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const data = await safeJson<SearchResult[]>(res, []);
        setResults(Array.isArray(data) ? data : []);
        setShowDropdown(true);
      } catch {
        setResults([]);
      }
    }, 300);
    return () => clearTimeout(timeout);
  }, [query]);

  useEffect(() => {
    const fetchNotif = async () => {
      try {
        const res = await fetch("/api/logs", { cache: "no-store" });
        const logs = await safeJson<LogItem[]>(res, []);
        if (!Array.isArray(logs)) return;
        setNotifications(logs.slice(0, 5));

        const lastSeen = localStorage.getItem("notif-last-seen");
        const lastSeenTime = lastSeen ? new Date(lastSeen).getTime() : 0;
        const unread = logs.filter(
          (l) => new Date(l.createdAt).getTime() > lastSeenTime
        ).length;
        setUnreadCount(unread);
      } catch {
        // Aman, dicoba ulang pada interval berikutnya
      }
    };

    fetchNotif();
    const interval = setInterval(fetchNotif, 15000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    fetch("/api/auth/session", { cache: "no-store" })
      .then((r) => safeJson<{ user?: { name?: string; role?: string } } | null>(r, null))
      .then((s) => {
        setUserName(s?.user?.name || "");
        setUserRole(s?.user?.role || "");
      })
      .catch(() => {});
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

  const initial = userName ? userName.charAt(0).toUpperCase() : "?";

  return (
    <header
      style={{
        backgroundColor: "var(--topbar-bg)",
        color: "var(--topbar-text)",
        borderColor: "var(--border-color)",
      }}
      className="px-6 py-3.5 flex items-center justify-between gap-4 relative border-b"
    >
      <div ref={wrapperRef} className="relative w-full max-w-md">
        <div
          style={{
            backgroundColor: "var(--card-bg)",
            color: "var(--text-main)",
            borderColor: "var(--border-color)",
          }}
          className="flex items-center gap-2 rounded-full px-4 py-2 border"
        >
          <Search size={16} style={{ color: "var(--text-muted)" }} />
          <input
            type="text"
            placeholder="Cari log pengguna, kelas dsb..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => query.trim().length >= 2 && setShowDropdown(true)}
            style={{ color: "var(--text-main)" }}
            className="flex-1 outline-none text-sm bg-transparent"
          />
        </div>

        {showDropdown && (
          <div
            style={{
              backgroundColor: "var(--card-bg)",
              borderColor: "var(--border-color)",
            }}
            className="absolute top-full left-0 right-0 mt-2 rounded-xl shadow-lg overflow-hidden z-50 max-h-80 overflow-y-auto border"
          >
            {results.length === 0 ? (
              <p
                style={{ color: "var(--text-muted)" }}
                className="text-sm text-center py-4"
              >
                Tidak ada hasil ditemukan
              </p>
            ) : (
              results.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => handleSelect(r.href)}
                  style={{ borderColor: "var(--border-color)" }}
                  className="w-full text-left px-4 py-3 hover:opacity-80 border-b last:border-0 cursor-pointer"
                >
                  <p
                    style={{ color: "var(--text-main)" }}
                    className="text-sm font-medium"
                  >
                    {r.label}
                  </p>
                  <p
                    style={{ color: "var(--text-muted)" }}
                    className="text-xs"
                  >
                    {r.subtitle}
                  </p>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={toggleTheme}
          title={isDark ? "Ubah ke Light Mode" : "Ubah ke Dark Mode"}
          style={{
            backgroundColor: "var(--accent-soft)",
            color: "var(--accent)",
          }}
          className="px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
        >
          {isDark ? <Sun size={14} /> : <Moon size={14} />}
          <span className="hidden sm:inline">
            {isDark ? "Light Mode" : "Dark Mode"}
          </span>
        </button>

        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={handleOpenNotif}
            aria-label="Notifikasi"
            className="relative p-1.5 rounded-lg hover:opacity-80 cursor-pointer"
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span
                style={{ backgroundColor: "var(--danger)" }}
                className="absolute -top-0.5 -right-0.5 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center"
              >
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {showNotif && (
            <div
              style={{
                backgroundColor: "var(--card-bg)",
                borderColor: "var(--border-color)",
              }}
              className="absolute top-full right-0 mt-3 w-80 rounded-xl shadow-lg overflow-hidden z-50 text-left border"
            >
              <div
                style={{ borderColor: "var(--border-color)" }}
                className="px-4 py-3 border-b"
              >
                <p
                  style={{ color: "var(--text-main)" }}
                  className="font-semibold text-sm"
                >
                  Notifikasi
                </p>
              </div>
              <div className="max-h-72 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p
                    style={{ color: "var(--text-muted)" }}
                    className="text-sm text-center py-6"
                  >
                    Belum ada notifikasi
                  </p>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n._id}
                      style={{ borderColor: "var(--border-color)" }}
                      className="px-4 py-3 border-b last:border-0"
                    >
                      <p
                        style={{ color: "var(--text-main)" }}
                        className="text-sm"
                      >
                        {n.aktivitas}
                      </p>
                      <p
                        style={{ color: "var(--text-muted)" }}
                        className="text-xs mt-0.5"
                      >
                        {waktuLalu(n.createdAt)}
                      </p>
                    </div>
                  ))
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowNotif(false);
                  router.push("/admin/log");
                }}
                style={{
                  color: "var(--primary)",
                  borderColor: "var(--border-color)",
                }}
                className="w-full text-center py-2.5 text-sm font-medium hover:opacity-80 border-t cursor-pointer"
              >
                Lihat semua aktivitas
              </button>
            </div>
          )}
        </div>

        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => setShowProfile(!showProfile)}
            style={{
              backgroundColor: "var(--accent)",
              color: "#12151C",
            }}
            className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm cursor-pointer"
          >
            {initial}
          </button>

          {showProfile && (
            <div
              style={{
                backgroundColor: "var(--card-bg)",
                borderColor: "var(--border-color)",
              }}
              className="absolute top-full right-0 mt-3 w-56 rounded-xl shadow-lg overflow-hidden z-50 text-left border"
            >
              <div
                style={{ borderColor: "var(--border-color)" }}
                className="px-4 py-3 border-b flex items-center gap-3"
              >
                <div
                  style={{
                    backgroundColor: "var(--primary)",
                    color: "var(--topbar-text)",
                  }}
                  className="w-10 h-10 rounded-full flex items-center justify-center font-bold shrink-0"
                >
                  {initial}
                </div>
                <div className="min-w-0">
                  <p
                    style={{ color: "var(--text-main)" }}
                    className="text-sm font-semibold truncate"
                  >
                    {userName || "Pengguna"}
                  </p>
                  <p
                    style={{ color: "var(--text-muted)" }}
                    className="text-xs truncate"
                  >
                    {ROLE_LABEL[userRole] || userRole}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/login" })}
                style={{
                  color: "var(--danger)",
                  backgroundColor: "var(--danger-soft)",
                }}
                className="w-full flex items-center gap-2 px-4 py-3 text-sm font-medium hover:opacity-90 transition cursor-pointer"
              >
                <LogOut size={16} />
                Log Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}