import mongoose, { Schema } from "mongoose";
const employeeSchema = new Schema(
  {
    employeeCode: { type: String, unique: true, index: true },
    name: { type: String, required: true, index: true },
    type: { type: String, default: "Employee" },
    designation: String,
    phone: String,
    email: String,
    dailyWage: { type: Number, default: 0 },
    status: { type: String, default: "Active", index: true },
  },
  { timestamps: true },
);
const laborSchema = new Schema(
  {
    laborCode: { type: String, unique: true, index: true },
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },
    activityId: { type: Schema.Types.ObjectId, ref: "Activity", index: true },
    date: { type: Date, required: true, index: true },
    workerCount: { type: Number, required: true, min: 0 },
    regularHours: { type: Number, default: 8, min: 0 },
    overtimeHours: { type: Number, default: 0, min: 0 },
    rate: { type: Number, default: 0, min: 0 },
    total: { type: Number, default: 0 },
    remarks: String,
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: Date,
    deletedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);
const subcontractorSchema = new Schema(
  {
    subcontractorCode: { type: String, unique: true, index: true },
    name: { type: String, required: true, index: true },
    company: String,
    phone: String,
    address: String,
    workType: String,
    status: { type: String, default: "Active", index: true },
  },
  { timestamps: true },
);
const subcontractBillSchema = new Schema(
  {
    billCode: { type: String, unique: true, index: true },
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },
    subcontractorId: {
      type: Schema.Types.ObjectId,
      ref: "Subcontractor",
      required: true,
      index: true,
    },
    date: { type: Date, required: true, index: true },
    description: String,
    grossAmount: { type: Number, required: true, min: 0 },
    retention: { type: Number, default: 0, min: 0 },
    advanceRecovery: { type: Number, default: 0, min: 0 },
    netPayable: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      default: "Draft",
      enum: ["Draft", "Approved", "Paid", "Cancelled"],
      index: true,
    },
    approvedAt: Date,
    approvedBy: { type: Schema.Types.ObjectId, ref: "User" },
    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: Date,
    deletedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);
export const Employee = mongoose.model("Employee", employeeSchema);
export const LaborEntry = mongoose.model("LaborEntry", laborSchema);
export const Subcontractor = mongoose.model(
  "Subcontractor",
  subcontractorSchema,
);
export const SubcontractorBill = mongoose.model(
  "SubcontractorBill",
  subcontractBillSchema,
);
