import mongoose from "mongoose";

const milestoneSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 150 },
    done: { type: Boolean, default: false },
  },
  { _id: true }
);

const goalSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, default: "", maxlength: 2000 },
    category: { type: String, default: "Academic", trim: true, maxlength: 80 },
    targetDate: { type: Date, default: null },
    progress: { type: Number, min: 0, max: 100, default: 0 },
    milestones: { type: [milestoneSchema], default: [] },
    status: { type: String, enum: ["active", "completed", "archived"], default: "active" },
  },
  { timestamps: true }
);

goalSchema.index({ user: 1, status: 1 });

export default mongoose.model("Goal", goalSchema);
