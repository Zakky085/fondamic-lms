import mongoose, { Schema, Document } from "mongoose";


export interface IKelas extends Document {
  nama: string;
  jurusan: string;
  waliKelas: string;
  kapasitas: number;
}

const KelasSchema = new Schema<IKelas>(
  {
    nama: { type: String, required: true, trim: true },
    jurusan: { type: String, required: true },
    waliKelas: { type: String, required: true },
    kapasitas: { type: Number, required: true },
  },
  { timestamps: true }
);

const Kelas = mongoose.models.Kelas || mongoose.model<IKelas>("Kelas", KelasSchema);

export default Kelas;