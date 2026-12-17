import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  role: "admin" | "guru" | "siswa" | "kepala-sekolah" | "kurikulum";
  kelas?: string;
  mapel?: string;
  aktif?: boolean;
}

const UserSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["admin", "guru", "siswa", "kepala-sekolah", "kurikulum"],
      default: "siswa",
    },
    kelas: {
      type: String,
    },
    mapel: {
      type: String,
      aktif: { type: Boolean, default: true },
    },
  },
  {
    timestamps: true,
  },
);

const User = mongoose.models.User || mongoose.model<IUser>("User", UserSchema);

export default User;
