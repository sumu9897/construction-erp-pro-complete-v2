import mongoose, { Schema } from "mongoose";
const schema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    projectId: { type: Schema.Types.ObjectId, ref: "Project", index: true },
    category: { type: String, required: true, index: true },
    title: { type: String, required: true },
    message: String,
    entityType: String,
    entityId: { type: Schema.Types.ObjectId },
    isRead: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);
schema.index({ userId: 1, isRead: 1, createdAt: -1 });
export const Notification = mongoose.model("Notification", schema);
