"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";

export default function LogoutButton({ collapsed }: { collapsed?: boolean }) {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/login" })}
      title={collapsed ? "Log Out" : undefined}
      style={{
        backgroundColor: "var(--danger-soft)",
        color: "var(--danger)",
      }}
      className={`flex items-center justify-center gap-2 font-medium py-2.5 rounded-lg transition cursor-pointer hover:opacity-90 ${
        collapsed ? "px-2" : "px-4"
      }`}
    >
      {!collapsed && <span>Log Out</span>}
      <LogOut size={16} />
    </button>
  );
}