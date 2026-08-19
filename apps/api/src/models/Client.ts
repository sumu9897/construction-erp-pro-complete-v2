import mongoose, { Schema } from "mongoose";
const schema = new Schema(
  {
    clientCode: { type: String, required: true, unique: true, index: true },
    clientType: { type: String, required: true, index: true },
    companyName: { type: String, required: true, index: true },
    contactPerson: String,
    phone: String,
    email: String,
    address: String,
    city: String,
    country: { type: String, default: "Bangladesh" },
    nid: String,
    tin: String,
    bin: String,
    tradeLicense: String,
    bankInformation: String,
    notes: String,
    status: { type: String, default: "Active", index: true },
    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: Date,
    deletedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);
schema.index({
  companyName: "text",
  clientCode: "text",
  contactPerson: "text",
});
export const Client = mongoose.model("Client", schema);
