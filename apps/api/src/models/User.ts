import mongoose, { Schema } from "mongoose";
import bcrypt from "bcryptjs";
import { ROLES } from "../constants/permissions.js";

const assignmentSchema = new Schema(
  {
    projectId: { type: Schema.Types.ObjectId, ref: "Project", required: true },
    roles: [{ type: String, enum: ROLES }],
    permissions: [String],
  },
  { _id: false },
);

const schema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, required: true, enum: ROLES, index: true },
    accessStatus: {
      type: String,
      enum: ["Pending", "Approved", "Rejected", "Suspended"],
      default: "Approved",
      index: true,
    },
    profession: { type: String, trim: true, maxlength: 120 },
    department: { type: String, trim: true, maxlength: 120 },
    phone: { type: String, trim: true, maxlength: 40 },
    contribution: { type: String, trim: true, maxlength: 500 },
    allProjects: { type: Boolean, default: false },
    projectIds: [{ type: Schema.Types.ObjectId, ref: "Project" }],
    projectAssignments: [assignmentSchema],
    refreshTokenHash: { type: String, select: false },
    passwordResetTokenHash: { type: String, select: false },
    passwordResetExpiresAt: { type: Date, select: false },
    passwordChangedAt: Date,
    failedLoginAttempts: { type: Number, default: 0, select: false },
    lockUntil: { type: Date, select: false },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true },
);

schema.index({ "projectAssignments.projectId": 1, isActive: 1 });
schema.methods.comparePassword = function (password: string) {
  return bcrypt.compare(password, this.passwordHash);
};
export const User = mongoose.model("User", schema);
