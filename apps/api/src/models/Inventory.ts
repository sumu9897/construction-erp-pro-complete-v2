import mongoose, { Schema } from "mongoose";
const warehouseSchema = new Schema(
  {
    warehouseCode: { type: String, unique: true, index: true },
    name: { type: String, required: true },
    type: { type: String, enum: ["Central", "Project"], default: "Project" },
    projectId: { type: Schema.Types.ObjectId, ref: "Project", index: true },
    location: String,
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);
const materialSchema = new Schema(
  {
    materialCode: { type: String, unique: true, index: true },
    name: { type: String, required: true, index: true },
    category: String,
    unit: { type: String, required: true },
    reorderLevel: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);
const transactionSchema = new Schema(
  {
    transactionCode: { type: String, unique: true, index: true },
    materialId: {
      type: Schema.Types.ObjectId,
      ref: "Material",
      required: true,
      index: true,
    },
    warehouseId: {
      type: Schema.Types.ObjectId,
      ref: "Warehouse",
      required: true,
      index: true,
    },
    projectId: { type: Schema.Types.ObjectId, ref: "Project", index: true },
    type: {
      type: String,
      enum: [
        "Opening",
        "Receive",
        "Issue",
        "Return",
        "Waste",
        "Adjustment",
        "TransferIn",
        "TransferOut",
      ],
      required: true,
      index: true,
    },
    quantity: { type: Number, required: true },
    unitCost: { type: Number, default: 0 },
    referenceType: String,
    referenceId: { type: Schema.Types.ObjectId },
    date: { type: Date, required: true, index: true },
    remarks: String,
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true },
);
transactionSchema.index({ warehouseId: 1, materialId: 1, date: -1 });
export const Warehouse = mongoose.model("Warehouse", warehouseSchema);
export const Material = mongoose.model("Material", materialSchema);
export const MaterialTransaction = mongoose.model(
  "MaterialTransaction",
  transactionSchema,
);
