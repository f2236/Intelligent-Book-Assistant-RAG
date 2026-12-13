import mongoose from "mongoose";

const focusSessionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  task: { type: mongoose.Schema.Types.ObjectId, ref: "Task", default: null },
  taskTitle: { type: String, trim: true, maxlength: 200, default: "Independent study" },
  subject: { type: String, trim: true, maxlength: 80, default: "General" },
  minutes: { type: Number, min: 1, max: 240, required: true },
  cycles: { type: Number, min: 1, max: 12, default: 1 },
  completedAt: { type: Date, default: Date.now, index: true },
}, { timestamps: true });

focusSessionSchema.index({ user: 1, completedAt: -1 });
export default mongoose.model("FocusSession", focusSessionSchema);
