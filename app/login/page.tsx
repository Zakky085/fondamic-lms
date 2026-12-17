"use client";

import { signIn, getSession } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, LogIn } from "lucide-react";
import ContactAdminModal from "./ContactAdminModal";

const REDIRECT_MAP: Record<string, string> = {
  admin: "/admin",
  guru: "/guru",
  siswa: "/siswa",
  kurikulum: "/kurikulum",
  "kepala-sekolah": "/kepala-sekolah",
};

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await signIn("credentials", {
      email: username,
      password,
      redirect: false,
    });

    if (res?.error) {
      setError(res.error);
      setLoading(false);
      return;
    }

    const session = await getSession();
    const role = session?.user?.role;

    router.push(REDIRECT_MAP[role ?? ""] ?? "/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F9] text-[#1E293B]">
      <div className="flex flex-1 flex-col md:flex-row">
        {/* Panel kiri */}
        <div className="md:w-[50%] bg-[#2F4B75] flex flex-col justify-between p-8 sm:p-10 text-[#FBFBFD]">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#FBFBFD]/85 hover:text-[#E2B94B] transition"
            >
              <ArrowLeft size={16} />
              Kembali ke beranda
            </Link>
          </div>

          <div className="my-auto py-8 flex items-center justify-center">
            <div className="bg-[#FBFBFD] border border-[#E2E8F0] rounded-2xl px-8 sm:px-10 py-12 max-w-sm w-full flex flex-col items-center text-center shadow-xs">
              <div className="w-28 h-28 rounded-full bg-[#2F4B75] flex items-center justify-center mb-6">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M4 5c3 -1.5 6 -1.5 8 0c2 -1.5 5 -1.5 8 0v13c-3 -1.5 -6 -1.5 -8 0c-2 -1.5 -5 -1.5 -8 0Z"
                    stroke="#FBFBFD"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                  <path d="M12 5v13" stroke="#E2B94B" strokeWidth="1.75" />
                </svg>
              </div>

              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#2F4B75]">
                Fondamic
              </h1>
              <p className="tracking-[0.25em] text-[11px] font-semibold text-[#475569] mt-2">
                LEARNING MANAGEMENT SYSTEM
              </p>

              <div className="w-14 h-1 rounded-full bg-[#E2B94B] my-4" />

              <p className="italic text-[#475569] text-sm leading-relaxed">
                Fundamental yang kokoh
                <br />
                adalah kunci kesuksesan
              </p>
            </div>
          </div>

          <div className="text-xs text-[#FBFBFD]/70 text-center md:text-left">
            Fondamic
          </div>
        </div>

        {/* Panel kanan */}
        <div className="flex-1 flex items-center justify-center bg-[#FBFBFD] p-6 sm:p-10">
          <form onSubmit={handleSubmit} className="w-full max-w-md space-y-1">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F4F6F9] border border-[#E2E8F0] text-xs font-semibold text-[#2F4B75] mb-3">
              <span className="w-2 h-2 rounded-full bg-[#E2B94B]" />
              Portal Masuk
            </span>

            <h2 className="text-2xl font-bold text-[#2F4B75]">
              Masuk ke akun kamu
            </h2>
            <p className="text-[#475569] text-sm mt-1 mb-6">
              Masukkan username dan password kamu
            </p>

            <label className="text-sm font-medium text-[#2F4B75] block">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Masukkan username pengguna"
              required
              className="w-full mt-1.5 mb-4 px-4 py-3 rounded-xl bg-[#F4F6F9] text-[#1E293B] border border-[#CBD5E1] focus:outline-none focus:border-[#2F4B75] focus:ring-2 focus:ring-[#E2B94B]/40 text-sm transition"
            />

            <label className="text-sm font-medium text-[#2F4B75] block">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 8 karakter atau kata"
              required
              className="w-full mt-1.5 mb-6 px-4 py-3 rounded-xl bg-[#F4F6F9] text-[#1E293B] border border-[#CBD5E1] focus:outline-none focus:border-[#2F4B75] focus:ring-2 focus:ring-[#E2B94B]/40 text-sm transition"
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#2F4B75] hover:bg-[#243B5E] text-[#FBFBFD] font-semibold py-3 rounded-xl flex items-center justify-center gap-2 shadow-xs transition disabled:opacity-60 cursor-pointer"
            >
              {loading ? "Memproses..." : "Login"}
              <LogIn size={18} />
            </button>

            {error && (
              <p className="text-red-600 text-sm text-center mt-3">{error}</p>
            )}

            <button
              type="button"
              onClick={() => setShowContactModal(true)}
              className="w-full text-center text-sm font-medium text-[#2F4B75] mt-4 hover:underline cursor-pointer"
            >
              Lupa password? Hubungi admin sekolah
            </button>
          </form>

          {showContactModal && (
            <ContactAdminModal onClose={() => setShowContactModal(false)} />
          )}
        </div>
      </div>
    </div>
  );
}