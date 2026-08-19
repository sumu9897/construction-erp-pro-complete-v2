import mongoose, { Schema } from "mongoose";
const schema = new Schema(
  {
    documentCode: { type: String, unique: true, index: true },
    projectId: { type: Schema.Types.ObjectId, ref: "Project", index: true },
    category: { type: String, required: true, index: true },
    name: { type: String, required: true },
    url: { type: String, required: true },
    storageProvider: { type: String, default: "External/Cloudinary" },
    mimeType: String,
    size: Number,
    description: String,
    uploadedBy: { type: Schema.Types.ObjectId, ref: "User" },
    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: Date,
    deletedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);
schema.index({ projectId: 1, category: 1, createdAt: -1 });
export const Document = mongoose.model("Document", schema);
