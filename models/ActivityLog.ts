import mongoose, { Schema, Document } from "mongoose";

export interface IActivityLog extends Document {
  namaPengguna: string;
  role: string;
  aktivitas: string;
  tipe: "tambah" | "ubah" | "hapus" | "lihat";
  createdAt: Date;
}

const ActivityLogSchema = new Schema<IActivityLog>(
  {
    namaPengguna: { type: String, required: true },
    role: { type: String, required: true },
    aktivitas: { type: String, required: true },
    tipe: { type: String, enum: ["tambah", "ubah", "hapus", "lihat"], required: true },
  },
  { timestamps: true }
);

const ActivityLog =
  mongoose.models.ActivityLog || mongoose.model<IActivityLog>("ActivityLog", ActivityLogSchema);

export default ActivityLog;