import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: {
      type: String,
      enum: ["task-due", "task-completed", "goal-progress", "classroom-sync", "system"],
      default: "system",
    },
    title: { type: String, required: true, trim: true, maxlength: 150 },
    message: { type: String, default: "", maxlength: 500 },
    isRead: { type: Boolean, default: false, index: true },
    relatedEntity: {
      kind: { type: String, enum: ["task", "goal", "course", null], default: null },
      id: { type: mongoose.Schema.Types.ObjectId, default: null },
    },
  },
  { timestamps: true }
);

notificationSchema.index({ user: 1, isRead: 1, createdAt: -1 });

export default mongoose.model("Notification", notificationSchema);
