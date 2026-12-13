import mongoose from "mongoose";

const weeklyReportSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  weekStart: { type: Date, required: true },
  weekEnd: { type: Date, required: true },
  metrics: { type: mongoose.Schema.Types.Mixed, required: true },
  narrative: { type: String, required: true, maxlength: 5000 },
}, { timestamps: true });

weeklyReportSchema.index({ user: 1, weekStart: -1 }, { unique: true });
export default mongoose.model("WeeklyReport", weeklyReportSchema);
