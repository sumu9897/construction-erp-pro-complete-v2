import mongoose, { Schema } from "mongoose";
const line = new Schema(
  {
    boqItemId: { type: Schema.Types.ObjectId, ref: "BoqItem" },
    description: String,
    unit: String,
    boqQuantity: Number,
    previousQuantity: Number,
    currentQuantity: Number,
    totalQuantity: Number,
    rate: Number,
    previousAmount: Number,
    currentAmount: Number,
    cumulativeAmount: Number,
  },
  { _id: false },
);
const schema = new Schema(
  {
    invoiceNumber: { type: String, required: true, unique: true, index: true },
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
    billType: { type: String, required: true, index: true },
    billDate: { type: Date, required: true, index: true },
    dueDate: Date,
    items: [line],
    subtotal: { type: Number, required: true },
    vat: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    advanceRecovery: { type: Number, default: 0 },
    retention: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    otherDeduction: { type: Number, default: 0 },
    netPayable: { type: Number, required: true },
    status: { type: String, default: "Draft", index: true },
    approvedBy: { type: Schema.Types.ObjectId, ref: "User" },
    approvedAt: Date,
    paidAmount: { type: Number, default: 0 },
    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: Date,
    deletedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);
schema.index({ projectId: 1, billDate: -1, status: 1 });
export const Bill = mongoose.model("Bill", schema);
