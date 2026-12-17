import mongoose, { Schema, Document } from "mongoose";

export interface ISoal {
  pertanyaan: string;
  gambar?: string;
  pilihanA: string;
  pilihanB: string;
  pilihanC: string;
  pilihanD: string;
  pilihanE: string;
  jawabanBenar: "A" | "B" | "C" | "D" | "E";
}

export interface IAsesmen extends Document {
  type: "kuis" | "ujian" | "tugas";
  judul: string;
  subtitle: string;
  kelas: string;
  tenggat?: string;
  durasi?: string;
  tanggalBuka?: string;
  tanggalTutup?: string;
  guru: string;
  lampiranName?: string;
  lampiranUrl?: string;
  soalList?: ISoal[];
}

const SoalSchema = new Schema<ISoal>(
  {
    pertanyaan: { type: String, default: "" },
    gambar: { type: String },
    pilihanA: { type: String, default: "" },
    pilihanB: { type: String, default: "" },
    pilihanC: { type: String, default: "" },
    pilihanD: { type: String, default: "" },
    pilihanE: { type: String, default: "" },
    jawabanBenar: {
      type: String,
      enum: ["A", "B", "C", "D", "E"],
      default: "A",
    },
  },
  { _id: false },
);

const AsesmenSchema = new Schema<IAsesmen>(
  {
    type: { type: String, enum: ["kuis", "ujian", "tugas"], required: true },
    judul: { type: String, required: true },
    subtitle: { type: String, default: "" },
    kelas: { type: String, required: true },
    tenggat: { type: String },
    durasi: { type: String },
    tanggalBuka: { type: String },
    tanggalTutup: { type: String },
    guru: { type: String, required: true },
    lampiranName: { type: String },
    lampiranUrl: { type: String },
    soalList: { type: [SoalSchema], default: [] },
  },
  { timestamps: true },
);

AsesmenSchema.index({ guru: 1, createdAt: -1 });
const Asesmen =
  mongoose.models.Asesmen || mongoose.model<IAsesmen>("Asesmen", AsesmenSchema);
export default Asesmen;
