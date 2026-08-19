import mongoose, { Schema } from "mongoose";
const schema = new Schema(
  {
    expenseCode: { type: String, unique: true, index: true },
    projectId: { type: Schema.Types.ObjectId, ref: "Project", index: true },
    isCompanyLevel: { type: Boolean, default: false },
    category: { type: String, required: true, index: true },
    amount: { type: Number, required: true, min: 0 },
    date: { type: Date, required: true, index: true },
    paymentMethod: String,
    description: String,
    vendor: String,
    attachment: String,
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
    approvedBy: { type: Schema.Types.ObjectId, ref: "User" },
    status: { type: String, default: "Draft", index: true },
    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: Date,
    deletedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);
schema.index({ projectId: 1, date: -1, category: 1 });
export const Expense = mongoose.model("Expense", schema);
