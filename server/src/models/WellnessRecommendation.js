import mongoose from "mongoose";

const wellnessRecommendationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  stressLevel: { type: String, enum: ["low", "moderate", "high"], required: true },
  score: { type: Number, min: 0, max: 100, required: true },
  title: { type: String, required: true, maxlength: 160 },
  message: { type: String, required: true, maxlength: 3000 },
  actions: { type: [String], default: [] },
  helpful: { type: Boolean, default: null },
}, { timestamps: true });

wellnessRecommendationSchema.index({ user: 1, createdAt: -1 });
export default mongoose.model("WellnessRecommendation", wellnessRecommendationSchema);
