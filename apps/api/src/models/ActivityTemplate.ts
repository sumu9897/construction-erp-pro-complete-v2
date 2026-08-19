import mongoose, { Schema } from "mongoose";
const schema = new Schema(
  {
    name: { type: String, required: true },
    category: String,
    defaultUnit: String,
    defaultDurationDays: Number,
    sequence: { type: Number, default: 0 },
    dependencies: [String],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);
schema.index({ name: 1 }, { unique: true });
export const ActivityTemplate = mongoose.model("ActivityTemplate", schema);
