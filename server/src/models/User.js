import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, select: false },
    authProvider: { type: String, enum: ["local", "google"], default: "local" },
    googleId: { type: String, index: true, sparse: true },
    avatarUrl: { type: String, default: "" },
    avatarPublicId: { type: String, select: false },
    role: { type: String, enum: ["student", "admin"], default: "student" },
    isActive: { type: Boolean, default: true },
    isEmailVerified: { type: Boolean, default: false },
    university: { type: String, default: "" },
    bio: { type: String, default: "", maxlength: 280 },
    timezone: { type: String, default: "UTC" },
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

userSchema.methods.comparePassword = function comparePassword(candidate) {
  if (!this.passwordHash) return false;
  return bcrypt.compare(candidate, this.passwordHash);
};

userSchema.methods.toPublicJSON = function toPublicJSON() {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    avatarUrl: this.avatarUrl,
    role: this.role,
    authProvider: this.authProvider,
    isActive: this.isActive,
    isEmailVerified: this.isEmailVerified,
    university: this.university,
    bio: this.bio,
    timezone: this.timezone,
    createdAt: this.createdAt,
  };
};

export default mongoose.model("User", userSchema);
