import mongoose, { Schema } from "mongoose";
const schema = new Schema(
  {
    contractCode: { type: String, unique: true, index: true },
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },
    clientId: {
      type: Schema.Types.ObjectId,
      ref: "Client",
      required: true,
      index: true,
    },
    title: { type: String, required: true },
    contractValue: { type: Number, required: true, min: 0 },
    startDate: Date,
    endDate: Date,
    advancePercentage: { type: Number, default: 0 },
    retentionPercentage: { type: Number, default: 0 },
    terms: String,
    status: { type: String, default: "Draft", index: true },
    isDeleted: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);
export const Contract = mongoose.model("Contract", schema);
