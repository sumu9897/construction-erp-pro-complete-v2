import mongoose, { Schema } from "mongoose";
const schema = new Schema(
  {
    name: { type: String, required: true },
    code: { type: String, required: true, unique: true },
    logoUrl: String,
    address: String,
    phone: String,
    email: String,
    website: String,
    currency: { type: String, default: "BDT" },
    timezone: { type: String, default: "Asia/Dhaka" },
    numbering: Schema.Types.Mixed,
    vatConfiguration: Schema.Types.Mixed,
    taxConfiguration: Schema.Types.Mixed,
    retentionDefault: { type: Number, default: 5 },
    advanceDefault: { type: Number, default: 10 },
  },
  { timestamps: true },
);
export const Organization = mongoose.model("Organization", schema);
