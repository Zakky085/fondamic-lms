import { connectDB } from "@/lib/mongodb";
import ActivityLog from "@/models/ActivityLog";

export async function logActivity(
  namaPengguna: string,
  role: string,
  aktivitas: string,
  tipe: "tambah" | "ubah" | "hapus" | "lihat"
) {
  try {
    await connectDB();
    await ActivityLog.create({ namaPengguna, role, aktivitas, tipe });
  } catch (error) {
    console.error("Gagal mencatat log:", error);
  }
}