"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Home, Users, ClipboardList, Upload, FileText } from "lucide-react";
import LogoutButton from "./LogoutButton";

const ITEMS = [
  { icon: Home, label: "Dashboard", href: "/guru" },
  { icon: Users, label: "View Siswa & Kelas", href: "/guru/siswa-kelas" },
    { icon: ClipboardList, label: "Asesmen", href: "/guru/asesmen" },
  { icon: Upload, label: "Upload materi", href: "/guru/upload-materi" },
  { icon: FileText, label: "Rekap Nilai", href: "/guru/rekap-nilai" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`bg-[#dcedf9] flex flex-col justify-between p-4 transition-all duration-200 ${
        collapsed ? "w-20" : "w-64"
      }`}
    >
      <div>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={`mb-6 p-1 hover:bg-[#c9e0f2] rounded-lg transition flex ${
            collapsed ? "justify-center w-full" : ""
          }`}
        >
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

            if (!item.href) {
              return (
                <div
                  key={item.label}
                  title={collapsed ? `${item.label} (segera hadir)` : "Segera hadir"}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-[#1c3d34]/40 cursor-not-allowed ${
                    collapsed ? "justify-center" : ""
                  }`}
                >
                  <Icon size={18} className="shrink-0" />
                  {!collapsed && item.label}
                </div>
              );
            }

            return (
              <Link
                key={item.label}
                href={item.href}
                title={collapsed ? item.label : undefined}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                  active ? "bg-[#b8d4ea] text-[#1c3d34]" : "text-[#1c3d34]/80 hover:bg-[#c9e0f2]"
                } ${collapsed ? "justify-center" : ""}`}
              >
                <Icon size={18} className="shrink-0" />
                {!collapsed && item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <LogoutButton collapsed={collapsed} />
    </aside>
  );
}