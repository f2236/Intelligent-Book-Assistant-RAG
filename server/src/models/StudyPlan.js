import mongoose from "mongoose";

const blockSchema = new mongoose.Schema({
  date: { type: Date, required: true },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  task: { type: mongoose.Schema.Types.ObjectId, ref: "Task", default: null },
  taskTitle: { type: String, required: true, maxlength: 200 },
  subject: { type: String, default: "General", maxlength: 80 },
  minutes: { type: Number, min: 15, max: 240, required: true },
  locked: { type: Boolean, default: false },
});

const studyPlanSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  weekStart: { type: Date, required: true },
  availableHours: { type: Number, min: 1, max: 12, default: 3 },
  prioritySubjects: { type: [String], default: [] },
  notes: { type: String, maxlength: 1000, default: "" },
  summary: { type: String, maxlength: 3000, default: "" },
  blocks: { type: [blockSchema], default: [] },
}, { timestamps: true });

studyPlanSchema.index({ user: 1, createdAt: -1 });
export default mongoose.model("StudyPlan", studyPlanSchema);
