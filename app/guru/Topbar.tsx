"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { Bell, LogOut } from "lucide-react";

interface LogItem {
  _id: string;
  aktivitas: string;
  createdAt: string;
}

export default function Topbar() {
  const router = useRouter();

  const [notifications, setNotifications] = useState<LogItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotif, setShowNotif] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const [userName, setUserName] = useState("");
  const [showProfile, setShowProfile] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
    if (!userName) return;

    const fetchNotif = async () => {
      try {
        const res = await fetch(`/api/logs?nama=${encodeURIComponent(userName)}`);
        if (!res.ok) return;
        const logs: LogItem[] = await res.json();
        setNotifications(logs.slice(0, 5));

        const lastSeen = localStorage.getItem("notif-last-seen-guru");
        const lastSeenTime = lastSeen ? new Date(lastSeen).getTime() : 0;
        const unread = logs.filter(
          (l) => new Date(l.createdAt).getTime() > lastSeenTime,
        ).length;
        setUnreadCount(unread);
      } catch {
        // gagal fetch sesaat, aman diabaikan
      }
    };

    fetchNotif();
    const interval = setInterval(fetchNotif, 15000);
    return () => clearInterval(interval);
  }, [userName]);

    useEffect(() => {
    fetch("/api/auth/session")
      .then((r) => r.json())
      .then((s) => setUserName(s?.user?.name || ""));
  }, []);

  const handleOpenNotif = () => {
    setShowNotif(!showNotif);
    if (!showNotif) {
      localStorage.setItem("notif-last-seen-guru", new Date().toISOString());
      setUnreadCount(0);
    }
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setShowNotif(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setShowProfile(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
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

  const initial = userName ? userName.charAt(0).toUpperCase() : "?";

  return (
    <div className="bg-[#3a9fd6] px-6 py-4 flex items-center justify-end relative">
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
                <p className="font-semibold text-[#1c3d34] text-sm">Notifikasi</p>
              </div>
              <div className="max-h-72 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="text-gray-400 text-sm text-center py-6">Belum ada notifikasi</p>
                ) : (
                  notifications.map((n) => (
                    <div key={n._id} className="px-4 py-3 border-b border-gray-50 last:border-0">
                      <p className="text-sm text-[#1c3d34]">{n.aktivitas}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{waktuLalu(n.createdAt)}</p>
                    </div>
                  ))
                )}
              </div>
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
                <p className="text-sm font-semibold text-[#1c3d34]">{userName || "Guru"}</p>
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