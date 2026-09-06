"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Users, UserSquare2, UserCog, School, CalendarDays, Database } from "lucide-react";
import LogoutButton from "./LogoutButton";

const ITEMS = [
  { icon: Home, label: "Dashboard", href: "/admin" },
  { icon: Users, label: "Manajemen Siswa", href: "/admin/siswa" },
  { icon: UserSquare2, label: "Manajemen Guru & Mapel", href: "/admin/guru" },
  { icon: UserCog, label: "Manajemen Petugas", href: "/admin/petugas" },
  { icon: School, label: "Kelola Kelas & Jurusan", href: "/admin/kelas" },
  { icon: CalendarDays, label: "Kelola Jadwal Pelajaran", href: "/admin/jadwal" },
  { icon: Database, label: "Log Sistem & Backup Data", href: "/admin/log" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-[#dcedf9] flex flex-col justify-between p-4">
      <div>
        <button className="mb-6 p-1">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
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
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                  active ? "bg-[#b8d4ea] text-[#1c3d34]" : "text-[#1c3d34]/80 hover:bg-[#c9e0f2]"
                }`}
              >
                <Icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
      <LogoutButton />
    </aside>
  );
}