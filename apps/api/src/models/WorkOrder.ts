import mongoose, { Schema } from "mongoose";

const itemSchema = new Schema(
  {
    description: { type: String, default: "" },
    rate: { type: String, default: "" },
    unit: { type: String, default: "" },
  },
  { _id: false },
);

const paymentSchema = new Schema(
  {
    stage: { type: String, default: "" },
    progress: { type: String, default: "" },
    payment: { type: String, default: "" },
  },
  { _id: false },
);

const signatureSchema = new Schema(
  {
    name: { type: String, default: "" },
    designation: { type: String, default: "" },
    phone: { type: String, default: "" },
  },
  { _id: false },
);

const schema = new Schema(
  {
    workOrderCode: { type: String, required: true, unique: true, index: true },
    projectId: { type: Schema.Types.ObjectId, ref: "Project", required: true, index: true },
    date: { type: Date, required: true, default: Date.now },
    reference: { type: String, default: "" },
    subject: { type: String, required: true },
    items: { type: [itemSchema], default: [] },
    terms: { type: [String], default: [] },
    payments: { type: [paymentSchema], default: [] },
    specialNote: { type: String, default: "" },
    owner: { type: signatureSchema, default: () => ({}) },
    contractor: { type: signatureSchema, default: () => ({}) },
    status: { type: String, enum: ["Draft", "Issued", "Cancelled"], default: "Draft", index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User" },
    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: Date,
    deletedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

schema.index({ projectId: 1, createdAt: -1 });
schema.index({ workOrderCode: "text", reference: "text", subject: "text" });

export const WorkOrder = mongoose.model("WorkOrder", schema);
