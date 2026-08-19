import mongoose, { Schema } from "mongoose";
const schema = new Schema(
  {
    projectCode: { type: String, required: true, unique: true, index: true },
    clientId: {
      type: Schema.Types.ObjectId,
      ref: "Client",
      required: true,
      index: true,
    },
    projectName: { type: String, required: true, index: true },
    projectType: String,
    location: String,
    address: String,
    projectManager: { type: Schema.Types.ObjectId, ref: "User" },
    siteEngineer: { type: Schema.Types.ObjectId, ref: "User" },
    siteSupervisor: { type: Schema.Types.ObjectId, ref: "User" },
    accountant: { type: Schema.Types.ObjectId, ref: "User" },
    startDate: { type: Date, index: true },
    plannedEndDate: Date,
    actualEndDate: Date,
    contractValue: { type: Number, default: 0 },
    originalBudget: { type: Number, default: 0 },
    revisedBudget: { type: Number, default: 0 },
    status: { type: String, default: "Planning", index: true },
    statusOverride: {
      value: String,
      reason: String,
      by: { type: Schema.Types.ObjectId, ref: "User" },
      at: Date,
    },
    priority: { type: String, default: "Medium" },
    description: String,
    notes: String,
    progressPercentage: { type: Number, default: 0 },
    plannedProgress: { type: Number, default: 0 },
    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: Date,
    deletedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);
schema.index({ clientId: 1, status: 1, createdAt: -1 });
schema.index({ projectName: "text", projectCode: "text", location: "text" });
export const Project = mongoose.model("Project", schema);
