import mongoose, { Schema } from "mongoose";
const schema = new Schema(
  {
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },
    floorNumber: { type: String, required: true, index: true },
    castingDate: Date,
    plannedCastingDate: Date,
    actualCastingDate: Date,
    area: Number,
    concreteQuantity: Number,
    cementQuantity: Number,
    sandQuantity: Number,
    stoneQuantity: Number,
    rodQuantity: Number,
    manpower: Number,
    equipment: String,
    supervisor: String,
    engineer: String,
    weather: String,
    remarks: String,
    photos: [{ url: String, caption: String }],
    approvalStatus: { type: String, default: "Pending", index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
    approvedBy: { type: Schema.Types.ObjectId, ref: "User" },
    approvedAt: Date,
    isDeleted: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);
schema.index({ projectId: 1, floorNumber: 1, actualCastingDate: -1 });
export const FloorCasting = mongoose.model("FloorCasting", schema);
