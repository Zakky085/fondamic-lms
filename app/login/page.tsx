"use client";

import { signIn, getSession } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogIn } from "lucide-react";



const ROLES = [
  { label: "Guru", value: "guru" },
  { label: "Siswa", value: "siswa" },
  { label: "Super Admin", value: "admin" },
  { label: "Kepala Sekolah", value: "kepala-sekolah" },
  { label: "Kurikulum", value: "kurikulum" },
];

const REDIRECT_MAP: Record<string, string> = {
  admin: "/admin",
  guru: "/guru",
  siswa: "/siswa",
  kurikulum: "/kurikulum",
  "kepala-sekolah": "/kepala-sekolah",
};


export default function LoginPage() {
  const [selectedRole, setSelectedRole] = useState("admin");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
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
  const actualRole = session?.user?.role;
    if (actualRole !== selectedRole) {
      setError("Role yang dipilih tidak sesuai dengan akun ini");
      setLoading(false);
      return;
    }

    router.push(REDIRECT_MAP[actualRole ?? ""] ?? "/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex flex-col">
     

      <div className="flex flex-1 flex-col md:flex-row">
        {/* Panel kiri */}
        <div className="md:w-[52%] bg-[#93ac9c] flex items-center justify-center p-10">
          <div className="bg-[#cfe0d3] rounded-2xl px-10 py-14 max-w-sm w-full flex flex-col items-center text-center">
            <div className="w-32 h-32 rounded-full bg-[#1c3d34] flex items-center justify-center mb-6">
              <svg width="52" height="52" viewBox="0 0 24 24" fill="none">
                <path
                  d="M4 5c3 -1.5 6 -1.5 8 0c2 -1.5 5 -1.5 8 0v13c-3 -1.5 -6 -1.5 -8 0c-2 -1.5 -5 -1.5 -8 0Z"
                  stroke="#e8efe9"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <path d="M12 5v13" stroke="#e8efe9" strokeWidth="1.5" />
              </svg>
            </div>
            <h1 className="text-4xl font-bold text-[#1c3d34]">Fondamic</h1>
            <p className="tracking-[0.3em] text-xs text-[#1c3d34] mt-2">
              LEARNING MANAGEMENT SYSTEM
            </p>
            <div className="w-16 h-px bg-[#1c3d34]/50 my-4" />
            <p className="italic text-[#1c3d34] text-sm leading-relaxed">
              Fundamental yang kokoh
              <br />
              adalah kunci kesuksesan
            </p>
          </div>
        </div>

        {/* Panel kanan */}
        <div className="flex-1 flex items-center justify-center bg-white p-10">
          <form onSubmit={handleSubmit} className="w-full max-w-md">
            <h2 className="text-2xl font-bold text-[#1c3d34]">Masuk ke akun kamu</h2>
            <p className="text-[#4d6b5c] text-sm mt-1 mb-6">
              Pilih peranmu, lalu masukkan username dan password
            </p>

            <div className="flex flex-wrap gap-2 bg-[#f3f4f2] p-2 rounded-xl mb-6">
              {ROLES.map((role) => (
                <button
                  key={role.value}
                  type="button"
                  onClick={() => setSelectedRole(role.value)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                    selectedRole === role.value
                      ? "bg-[#1c3d34] text-white"
                      : "bg-white text-gray-700 border border-gray-200"
                  }`}
                >
                  {role.label}
                </button>
              ))}
            </div>

            <label className="text-sm font-medium text-[#1c3d34]">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Masukkan username pengguna"
              required
              className="w-full mt-1 mb-4 px-4 py-3 rounded-xl bg-[#f7f8f6] border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#1c3d34]/40 text-sm"
            />

            <label className="text-sm font-medium text-[#1c3d34]">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 8 karakter atau kata"
              required
              className="w-full mt-1 mb-6 px-4 py-3 rounded-xl bg-[#f7f8f6] border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#1c3d34]/40 text-sm"
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#dbe9f5] hover:bg-[#cde0ef] text-[#1c3d34] font-semibold py-3 rounded-xl flex items-center justify-center gap-2 transition disabled:opacity-60"
            >
              {loading ? "Memproses..." : "Login"}
              <LogIn size={18} />
            </button>

            {error && (
              <p className="text-red-500 text-sm text-center mt-3">{error}</p>
            )}

            <p className="text-center text-sm text-[#1c3d34] mt-4">
              Lupa password? Hubungi admin sekolah
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}