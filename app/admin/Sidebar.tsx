"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Home,
  Users,
  UserSquare2,
  UserCog,
  School,
  CalendarDays,
  Database,
} from "lucide-react";
import LogoutButton from "./LogoutButton";

const ITEMS = [
  { icon: Home, label: "Dashboard", href: "/admin" },
  { icon: Users, label: "Manajemen Siswa", href: "/admin/siswa" },
  { icon: UserSquare2, label: "Manajemen Guru & Mapel", href: "/admin/guru" },
  { icon: UserCog, label: "Manajemen Petugas", href: "/admin/petugas" },
  { icon: School, label: "Kelola Kelas & Jurusan", href: "/admin/kelas" },
  {
    icon: CalendarDays,
    label: "Kelola Jadwal Pelajaran",
    href: "/admin/jadwal",
  },
  { icon: Database, label: "Log Sistem & Backup Data", href: "/admin/log" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      style={{
        backgroundColor: "var(--sidebar-bg)",
        borderColor: "var(--border-color)",
      }}
      className={`border-r flex flex-col justify-between p-4 transition-all duration-200 shrink-0 ${
        collapsed ? "w-20" : "w-64"
      }`}
    >
      <div>
        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          aria-label="Toggle Sidebar"
          style={{ color: "var(--text-main)" }}
          className={`mb-6 p-2 rounded-lg transition flex items-center hover:opacity-80 cursor-pointer ${
            collapsed ? "justify-center w-full" : ""
          }`}
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <nav className="flex flex-col gap-1">
          {ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.label}
                href={item.href}
                title={collapsed ? item.label : undefined}
                style={{
                  backgroundColor: active ? "var(--primary-soft)" : "transparent",
                  color: active ? "var(--primary)" : "var(--text-muted)",
                }}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                  collapsed ? "justify-center" : ""
                }`}
              >
                <Icon size={18} className="shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      <LogoutButton collapsed={collapsed} />
    </aside>
  );
}