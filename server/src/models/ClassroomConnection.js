import mongoose from "mongoose";

const classroomConnectionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
    accessTokenEnc: { type: String, required: true, select: false },
    refreshTokenEnc: { type: String, required: true, select: false },
    scopes: { type: [String], default: [] },
    googleEmail: { type: String, default: "" },
    status: { type: String, enum: ["connected", "disconnected", "error"], default: "connected" },
    lastSyncedAt: { type: Date, default: null },
    lastSyncError: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("ClassroomConnection", classroomConnectionSchema);
