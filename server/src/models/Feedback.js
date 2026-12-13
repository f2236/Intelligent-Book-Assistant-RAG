import mongoose from "mongoose";

const feedbackSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  category: { type: String, enum: ["idea", "bug", "praise"], default: "idea" },
  rating: { type: Number, min: 1, max: 5, default: null },
  message: { type: String, required: true, trim: true, maxlength: 3000 },
  status: { type: String, enum: ["new", "reviewing", "resolved"], default: "new", index: true },
}, { timestamps: true });

export default mongoose.model("Feedback", feedbackSchema);
