import mongoose, { Schema, Document } from "mongoose";

export interface IJadwal extends Document {
  hari: string;
  jamKe: string;
  pukul: string;
  kelas: string;
  mapel: string;
  guru: string;
}

const JadwalSchema = new Schema<IJadwal>(
  {
    hari: { type: String, required: true },
    jamKe: { type: String, required: true },
    pukul: { type: String, required: true },
    kelas: { type: String, required: true },
    mapel: { type: String, required: true },
    guru: { type: String, required: true },
  },
  { timestamps: true }
);

const Jadwal = mongoose.models.Jadwal || mongoose.model<IJadwal>("Jadwal", JadwalSchema);

export default Jadwal;