import mongoose, { Schema, Document } from "mongoose";

export interface INilai extends Document {
  namaSiswa: string;
  kelas: string;
  nilaiTugas?: number;
  nilaiKuis?: number;
  nilaiUjian?: number;
  nilaiAkhir?: number;
  status: "Lulus" | "Tidak Lulus";
  guru: string;
  locked: boolean;
}

const NilaiSchema = new Schema<INilai>(
  {
    namaSiswa: { type: String, required: true },
    kelas: { type: String, required: true },
    nilaiTugas: { type: Number },
    nilaiKuis: { type: Number },
    nilaiUjian: { type: Number },
    nilaiAkhir: { type: Number },
    status: { type: String, enum: ["Lulus", "Tidak Lulus"], default: "Tidak Lulus" },
    guru: { type: String, required: true },
    locked: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Nilai = mongoose.models.Nilai || mongoose.model<INilai>("Nilai", NilaiSchema);
export default Nilai;