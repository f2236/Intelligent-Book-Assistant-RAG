import mongoose from "mongoose";

const wellnessResetSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  strategy: { type: String, enum: ["breathing", "brain-dump", "task-shrink"], required: true },
  beforeStress: { type: Number, min: 0, max: 100, required: true },
  afterStress: { type: Number, min: 0, max: 100, required: true },
  durationSeconds: { type: Number, min: 1, max: 900, required: true },
  semanticTheme: { type: String, maxlength: 40, default: "general" },
}, { timestamps: true });

wellnessResetSchema.index({ user: 1, createdAt: -1 });
export default mongoose.model("WellnessReset", wellnessResetSchema);
