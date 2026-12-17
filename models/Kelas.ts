import mongoose, { Schema, Document } from "mongoose";

export interface IKelas extends Document {
  tingkat: string;
  jurusan: string;
  nomorKelas: string;
  waliKelas: string;
  kapasitas: number;
}

const KelasSchema = new Schema<IKelas>(
  {
    tingkat: { type: String, required: true },
    jurusan: { type: String, required: true },
    nomorKelas: { type: String, required: true },
    waliKelas: { type: String, required: true },
    kapasitas: { type: Number, required: true },
  },
  { timestamps: true },
);

const Kelas =
  mongoose.models.Kelas || mongoose.model<IKelas>("Kelas", KelasSchema);

export default Kelas;
