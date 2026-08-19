import mongoose, { Schema } from "mongoose";
const schema = new Schema(
  {
    paymentCode: { type: String, unique: true, index: true },
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },
    clientId: { type: Schema.Types.ObjectId, ref: "Client", index: true },
    invoiceId: { type: Schema.Types.ObjectId, ref: "Bill", index: true },
    amount: { type: Number, required: true, min: 0 },
    paymentDate: { type: Date, required: true, index: true },
    paymentMethod: String,
    transactionReference: String,
    bankAccount: String,
    remarks: String,
    receivedBy: { type: Schema.Types.ObjectId, ref: "User" },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: Date,
    deletedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);
schema.index({ projectId: 1, paymentDate: -1 });
export const Payment = mongoose.model("Payment", schema);
