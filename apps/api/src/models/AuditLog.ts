import mongoose, { Schema } from "mongoose";
const schema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    projectId: { type: Schema.Types.ObjectId, ref: "Project", index: true },
    action: { type: String, required: true, index: true },
    entityType: { type: String, required: true, index: true },
    entityId: { type: Schema.Types.ObjectId, index: true },
    before: Schema.Types.Mixed,
    after: Schema.Types.Mixed,
    metadata: Schema.Types.Mixed,
    ip: String,
    userAgent: String,
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false },
);
schema.index({ projectId: 1, createdAt: -1 });
schema.index({ entityType: 1, entityId: 1, createdAt: -1 });
export const AuditLog = mongoose.model("AuditLog", schema);
