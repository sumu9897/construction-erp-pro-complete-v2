import mongoose, { Schema } from "mongoose";
const schema = new Schema(
  {
    changeOrderCode: { type: String, unique: true, index: true },
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },
    description: { type: String, required: true },
    reason: String,
    additionalQuantity: Number,
    additionalCost: { type: Number, default: 0 },
    revisedContractValue: Number,
    approvedBy: { type: Schema.Types.ObjectId, ref: "User" },
    approvalDate: Date,
    status: {
      type: String,
      enum: ["Draft", "Submitted", "Approved", "Rejected"],
      default: "Draft",
      index: true,
    },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);
export const ChangeOrder = mongoose.model("ChangeOrder", schema);
