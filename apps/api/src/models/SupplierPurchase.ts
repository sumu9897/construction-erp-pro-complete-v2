import mongoose, { Schema } from "mongoose";
const supplierSchema = new Schema(
  {
    supplierCode: { type: String, unique: true, index: true },
    name: { type: String, required: true, index: true },
    company: String,
    phone: String,
    email: String,
    address: String,
    tin: String,
    bin: String,
    bankDetails: String,
    status: { type: String, default: "Active" },
  },
  { timestamps: true },
);
const purchaseItem = new Schema(
  {
    materialId: { type: Schema.Types.ObjectId, ref: "Material" },
    description: String,
    quantity: Number,
    unit: String,
    rate: Number,
    amount: Number,
  },
  { _id: false },
);
const purchaseSchema = new Schema(
  {
    purchaseCode: { type: String, unique: true, index: true },
    supplierId: {
      type: Schema.Types.ObjectId,
      ref: "Supplier",
      required: true,
      index: true,
    },
    projectId: { type: Schema.Types.ObjectId, ref: "Project", index: true },
    warehouseId: {
      type: Schema.Types.ObjectId,
      ref: "Warehouse",
      required: true,
      index: true,
    },
    date: { type: Date, required: true, index: true },
    items: [purchaseItem],
    subtotal: Number,
    vat: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    total: Number,
    paymentStatus: { type: String, default: "Unpaid" },
    invoiceDocument: String,
    isDeleted: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);
export const Supplier = mongoose.model("Supplier", supplierSchema);
export const Purchase = mongoose.model("Purchase", purchaseSchema);
