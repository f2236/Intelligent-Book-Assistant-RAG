import mongoose from "mongoose";

const courseSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    classroomCourseId: { type: String, required: true },
    name: { type: String, required: true },
    section: { type: String, default: "" },
    room: { type: String, default: "" },
    courseState: { type: String, default: "ACTIVE" },
    alternateLink: { type: String, default: "" },
    lastSyncedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

courseSchema.index({ user: 1, classroomCourseId: 1 }, { unique: true });

export default mongoose.model("Course", courseSchema);
