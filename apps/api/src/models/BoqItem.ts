import mongoose, { Schema } from "mongoose";
const schema = new Schema(
  {
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },
    itemCode: { type: String, required: true },
    description: { type: String, required: true },
    category: String,
    unit: { type: String, required: true },
    quantity: { type: Number, required: true, min: 0 },
    rate: { type: Number, required: true, min: 0 },
    amount: { type: Number, required: true },
    completedQuantity: { type: Number, default: 0 },
    remainingQuantity: { type: Number, default: 0 },
    approvedVariationQuantity: { type: Number, default: 0 },
    isDeleted: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);
schema.index(
  { projectId: 1, itemCode: 1 },
  { unique: true, partialFilterExpression: { isDeleted: false } },
);
export const BoqItem = mongoose.model("BoqItem", schema);
