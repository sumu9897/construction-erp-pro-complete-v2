import mongoose, { Schema } from "mongoose";
const schema = new Schema(
  {
    measurementCode: { type: String, unique: true, index: true },
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },
    boqItemId: {
      type: Schema.Types.ObjectId,
      ref: "BoqItem",
      required: true,
      index: true,
    },
    date: { type: Date, required: true, index: true },
    description: String,
    length: Number,
    width: Number,
    height: Number,
    quantity: { type: Number, required: true },
    unit: String,
    location: String,
    floor: String,
    remarks: String,
    measuredBy: { type: Schema.Types.ObjectId, ref: "User" },
    approvedBy: { type: Schema.Types.ObjectId, ref: "User" },
    status: { type: String, default: "Pending", index: true },
    approvedAt: Date,
    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: Date,
    deletedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);
schema.index({ projectId: 1, boqItemId: 1, date: -1 });
export const Measurement = mongoose.model("Measurement", schema);
