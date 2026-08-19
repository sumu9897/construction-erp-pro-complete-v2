import mongoose, { Schema } from "mongoose";
const advanceSchema = new Schema(
  {
    advanceCode: { type: String, unique: true, index: true },
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },
    clientId: { type: Schema.Types.ObjectId, ref: "Client", required: true },
    amount: { type: Number, required: true, min: 0 },
    date: { type: Date, required: true },
    paymentMethod: String,
    reference: String,
    recoveryPercentage: { type: Number, default: 0, min: 0, max: 100 },
    recoveredAmount: { type: Number, default: 0 },
    remainingAmount: { type: Number, required: true },
    status: { type: String, default: "Active" },
  },
  { timestamps: true },
);
const retentionSchema = new Schema(
  {
    retentionCode: { type: String, unique: true, index: true },
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },
    billId: {
      type: Schema.Types.ObjectId,
      ref: "Bill",
      required: true,
      index: true,
    },
    percentage: { type: Number, required: true, min: 0, max: 100 },
    amount: { type: Number, required: true },
    releasedAmount: { type: Number, default: 0 },
    remainingAmount: { type: Number, required: true },
    releaseDate: Date,
    status: { type: String, default: "Held" },
  },
  { timestamps: true },
);
export const Advance = mongoose.model("Advance", advanceSchema);
export const Retention = mongoose.model("Retention", retentionSchema);
