import mongoose, { Schema, Document } from "mongoose";

export interface ISubmission extends Document {
  asesmenId: mongoose.Types.ObjectId;
  namaSiswa: string;
  fileName?: string;
  fileUrl?: string;
  nilai?: number;
  jawabanSiswa?: string[];
}

const SubmissionSchema = new Schema<ISubmission>(
  {
    asesmenId: { type: Schema.Types.ObjectId, ref: "Asesmen", required: true },
    namaSiswa: { type: String, required: true },
    fileName: { type: String },
    fileUrl: { type: String },
    nilai: { type: Number },
    jawabanSiswa: { type: [String] },
  },
  { timestamps: true }
);

const Submission = mongoose.models.Submission || mongoose.model<ISubmission>("Submission", SubmissionSchema);
export default Submission;