import mongoose, { Schema } from "mongoose";
const schema = new Schema(
  {
    activityCode: { type: String, index: true },
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },
    activityName: { type: String, required: true },
    category: String,
    sequence: { type: Number, default: 0 },
    plannedStartDate: { type: Date, index: true },
    plannedEndDate: Date,
    actualStartDate: Date,
    actualEndDate: Date,
    status: { type: String, default: "Not Started", index: true },
    progressPercentage: { type: Number, default: 0 },
    quantity: Number,
    completedQuantity: { type: Number, default: 0 },
    unit: String,
    responsiblePerson: { type: Schema.Types.ObjectId, ref: "User" },
    description: String,
    remarks: String,
    dependency: [{ type: Schema.Types.ObjectId, ref: "Activity" }],
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User" },
    isDeleted: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);
schema.index({ projectId: 1, sequence: 1 });
schema.index({ projectId: 1, status: 1, plannedEndDate: 1 });
export const Activity = mongoose.model("Activity", schema);
