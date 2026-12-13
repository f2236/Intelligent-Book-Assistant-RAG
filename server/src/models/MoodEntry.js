import mongoose from "mongoose";

const moodEntrySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  dayKey: { type: String, required: true },
  mood: { type: Number, min: 1, max: 5, default: null },
  stressLevel: { type: Number, min: 0, max: 100, default: null },
  factors: { type: [String], default: [] },
  note: { type: String, maxlength: 1000, default: "" },
  semanticAnalysis: { type: mongoose.Schema.Types.Mixed, default: null },
  loggedAt: { type: Date, default: Date.now },
}, { timestamps: true });

moodEntrySchema.index({ user: 1, dayKey: 1 }, { unique: true });
export default mongoose.model("MoodEntry", moodEntrySchema);
