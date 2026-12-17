"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";

export default function LogoutButton({ collapsed }: { collapsed?: boolean }) {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/login" })}
      title={collapsed ? "Log Out" : undefined}
      className={`flex items-center justify-center gap-2 bg-[#c0392b] hover:bg-[#a83226] text-white font-medium py-2.5 rounded-lg transition ${
        collapsed ? "px-2" : ""
      }`}
    >
      {!collapsed && "Log Out"}
      <LogOut size={16} />
    </button>
  );
}
