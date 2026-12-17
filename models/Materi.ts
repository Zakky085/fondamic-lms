import mongoose, { Schema, Document } from "mongoose";

export interface IMateri extends Document {
  judul: string;
  kelas: string;
  format: "PDF" | "Video" | "Slide" | "Dokumen";
  keterangan: string;
  fileName?: string;
  fileUrl?: string;
  guru: string;
}

const MateriSchema = new Schema<IMateri>(
  {
    judul: { type: String, required: true },
    kelas: { type: String, required: true },
    format: { type: String, enum: ["PDF", "Video", "Slide", "Dokumen"], required: true },
    keterangan: { type: String, default: "" },
    fileName: { type: String },
    fileUrl: { type: String },
    guru: { type: String, required: true },
  },
  { timestamps: true }
);
MateriSchema.index({ guru: 1, createdAt: -1 });
MateriSchema.index({ kelas: 1, createdAt: -1 });
const Materi = mongoose.models.Materi || mongoose.model<IMateri>("Materi", MateriSchema);
export default Materi;