import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

const ROLE_LABEL: Record<string, string> = {
  siswa: "Siswa",
  guru: "Guru",
  "kepala-sekolah": "Kepala Sekolah",
  kurikulum: "Kurikulum",
};

const ROLE_PATH: Record<string, string> = {
  siswa: "/admin/siswa",
  guru: "/admin/guru",
  "kepala-sekolah": "/admin/petugas",
  kurikulum: "/admin/petugas",
};

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") || "";

  if (q.trim().length < 2) {
    return NextResponse.json([]);
  }

  await connectDB();

  const users = await User.find({
    role: { $ne: "admin" },
    $or: [
      { name: { $regex: q, $options: "i" } },
      { email: { $regex: q, $options: "i" } },
      { kelas: { $regex: q, $options: "i" } },
    ],
  })
    .select("name email role kelas")
    .limit(8);

  const results = users.map((u) => ({
    id: u._id.toString(),
    label: u.name,
    subtitle: `${ROLE_LABEL[u.role] || u.role}${u.kelas ? " · " + u.kelas : ""} · ${u.email}`,
    href: ROLE_PATH[u.role] || "/admin",
  }));

  return NextResponse.json(results);
}
