import mongoose, { Schema } from "mongoose";
const schema = new Schema(
  {
    updateCode: { type: String, unique: true, index: true },
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },
    activityId: {
      type: Schema.Types.ObjectId,
      ref: "Activity",
      required: true,
      index: true,
    },
    date: { type: Date, required: true, index: true },
    floor: String,
    description: String,
    workDone: { type: String, required: true },
    quantityCompleted: { type: Number, default: 0 },
    unit: String,
    progressPercentage: { type: Number, min: 0, max: 100 },
    workersCount: { type: Number, default: 0 },
    engineer: String,
    supervisor: String,
    weather: String,
    remarks: String,
    photos: [{ url: String, publicId: String, caption: String }],
    documents: [{ url: String, name: String }],
    status: { type: String, default: "Pending Approval", index: true },
    approvedBy: { type: Schema.Types.ObjectId, ref: "User" },
    approvedAt: Date,
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: Date,
    deletedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);
schema.index({ projectId: 1, date: -1 });
schema.index({ projectId: 1, activityId: 1, date: -1 });
export const WorkUpdate = mongoose.model("WorkUpdate", schema);
