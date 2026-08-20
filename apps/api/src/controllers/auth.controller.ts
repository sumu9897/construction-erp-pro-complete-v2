import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "node:crypto";
import mongoose from "mongoose";
import { User } from "../models/User.js";
import { Notification } from "../models/Notification.js";
import { env } from "../config/env.js";
import { AppError, ok } from "../utils/api.js";
import { audit } from "../services/audit.service.js";
import { sendPasswordResetEmail } from "../services/email.service.js";

const signAccess = (user: any) =>
  jwt.sign({ role: user.role }, env.JWT_ACCESS_SECRET, {
    subject: String(user._id),
    expiresIn: env.JWT_ACCESS_EXPIRES as any,
  });
const signRefresh = (user: any) =>
  jwt.sign({ type: "refresh" }, env.JWT_REFRESH_SECRET, {
    subject: String(user._id),
    expiresIn: env.JWT_REFRESH_EXPIRES as any,
  });
const publicUser = (user: any) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  accessStatus: user.accessStatus ?? "Approved",
  profession: user.profession,
  department: user.department,
  phone: user.phone,
  contribution: user.contribution,
  allProjects: user.allProjects,
  projectIds: user.projectIds ?? [],
  projectAssignments: user.projectAssignments ?? [],
});
const normalizeEmail = (value: string) =>
  String(value || "")
    .trim()
    .toLowerCase();
const tokenHash = (token: string) =>
  crypto.createHash("sha256").update(token).digest("hex");

export async function status(_req: Request, res: Response) {
  const databaseConnected = mongoose.connection.readyState === 1;
  let hasUsers = false,
    seedAdminExists = false;
  if (databaseConnected) {
    [hasUsers, seedAdminExists] = await Promise.all([
      User.exists({}).then(Boolean),
      User.exists({ email: "admin@abcconstruction.com", isActive: true }).then(
        Boolean,
      ),
    ]);
  }
  return ok(res, {
    databaseConnected,
    hasUsers,
    seedAdminExists,
    devBootstrapAvailable:
      env.NODE_ENV !== "production" && env.ALLOW_DEV_BOOTSTRAP,
    environment: env.NODE_ENV,
  });
}

export async function login(req: Request, res: Response) {
  const email = normalizeEmail(req.body.email);
  const user: any = await User.findOne({ email }).select(
    "+passwordHash +refreshTokenHash +failedLoginAttempts +lockUntil",
  );
  if (user && user.isActive === false)
    throw new AppError(403, "This account has been deactivated. Contact an administrator.");
  if (user && user.accessStatus === "Pending")
    throw new AppError(403, "Your account is awaiting administrator approval.");
  if (user && user.accessStatus === "Rejected")
    throw new AppError(403, "Your access request was not approved. Contact an administrator.");
  if (user && user.accessStatus === "Suspended")
    throw new AppError(403, "Your account access is suspended. Contact an administrator.");
  if (user?.lockUntil && user.lockUntil > new Date())
    throw new AppError(
      429,
      "Account temporarily locked. Try again later or reset your password.",
    );
  if (!user || !(await user.comparePassword(req.body.password))) {
    if (user) {
      user.failedLoginAttempts = (user.failedLoginAttempts ?? 0) + 1;
      if (user.failedLoginAttempts >= 5) {
        user.lockUntil = new Date(Date.now() + 15 * 60_000);
        user.failedLoginAttempts = 0;
      }
      await user.save();
    }
    throw new AppError(401, "Invalid email or password");
  }
  user.failedLoginAttempts = 0;
  user.lockUntil = undefined;
  const accessToken = signAccess(user),
    refreshToken = signRefresh(user);
  user.refreshTokenHash = await bcrypt.hash(refreshToken, 10);
  await user.save();
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 864e5,
  });
  return ok(res, { accessToken, user: publicUser(user) }, "Login successful");
}

export async function refresh(req: Request, res: Response) {
  const token = req.cookies.refreshToken;
  if (!token) throw new AppError(401, "Refresh token missing");
  let payload: any;
  try {
    payload = jwt.verify(token, env.JWT_REFRESH_SECRET);
  } catch {
    throw new AppError(401, "Invalid refresh token");
  }
  const user: any = await User.findById(payload.sub).select(
    "+refreshTokenHash",
  );
  if (
    !user ||
    !user.isActive ||
    (user.accessStatus && user.accessStatus !== "Approved") ||
    !user.refreshTokenHash ||
    !(await bcrypt.compare(token, user.refreshTokenHash))
  )
    throw new AppError(401, "Refresh token revoked");
  const nextRefresh = signRefresh(user);
  user.refreshTokenHash = await bcrypt.hash(nextRefresh, 10);
  await user.save();
  res.cookie("refreshToken", nextRefresh, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 864e5,
  });
  return ok(res, { accessToken: signAccess(user) });
}

export async function me(req: Request, res: Response) {
  const user = await User.findById(req.user!.id)
    .select("-passwordHash -refreshTokenHash -passwordResetTokenHash")
    .lean();
  return ok(res, user);
}
export async function logout(req: Request, res: Response) {
  if (req.user)
    await User.findByIdAndUpdate(req.user.id, {
      $unset: { refreshTokenHash: 1 },
    });
  res.clearCookie("refreshToken");
  return ok(res, null, "Logged out");
}

export async function register(req: Request, res: Response) {
  const email = normalizeEmail(req.body.email);
  if (await User.exists({ email }))
    throw new AppError(409, "An account already exists for this email address");

  const existingUsers = await User.countDocuments();
  const isInitialAdministrator = existingUsers === 0;
  const passwordHash = await bcrypt.hash(req.body.password, 12);
  const user = await User.create({
    name: String(req.body.name).trim(),
    email,
    passwordHash,
    role: isInitialAdministrator ? "Super Admin" : "Viewer",
    accessStatus: isInitialAdministrator ? "Approved" : "Pending",
    profession: String(req.body.profession || "").trim(),
    department: String(req.body.department || "").trim() || undefined,
    phone: String(req.body.phone || "").trim() || undefined,
    contribution: String(req.body.contribution || "").trim() || undefined,
    allProjects: isInitialAdministrator,
    isActive: true,
  });

  await audit(req, {
    action: isInitialAdministrator ? "BOOTSTRAP_ADMIN_REGISTER" : "ACCESS_REQUEST",
    entityType: "User",
    entityId: user._id,
    after: {
      name: user.name,
      email: user.email,
      profession: user.profession,
      department: user.department,
      accessStatus: user.accessStatus,
    },
  });

  if (!isInitialAdministrator) {
    const administrators = await User.find({
      isActive: true,
      role: { $in: ["Super Admin", "Admin"] },
      $or: [{ accessStatus: "Approved" }, { accessStatus: { $exists: false } }],
    }).select("_id").lean();
    if (administrators.length) {
      await Notification.insertMany(
        administrators.map((administrator) => ({
          userId: administrator._id,
          category: "Access",
          title: "New access request",
          message: `${user.name} (${user.profession || "Applicant"}) requested ERP access.`,
          entityType: "User",
          entityId: user._id,
        })),
      );
    }
  }

  return res.status(201).json({
    success: true,
    message: isInitialAdministrator
      ? "Initial administrator account created"
      : "Registration received. An administrator must approve your access before you can sign in.",
    data: {
      id: user._id,
      name: user.name,
      email: user.email,
      accessStatus: user.accessStatus,
    },
  });
}

export async function forgotPassword(req: Request, res: Response) {
  const email = normalizeEmail(req.body.email);
  const user: any = await User.findOne({ email, isActive: true }).select(
    "+passwordResetTokenHash +passwordResetExpiresAt",
  );
  let resetToken: string | undefined,
    delivery: { delivered: boolean; resetUrl: string } | undefined;
  if (user) {
    resetToken = crypto.randomBytes(32).toString("hex");
    user.passwordResetTokenHash = tokenHash(resetToken);
    user.passwordResetExpiresAt = new Date(Date.now() + 30 * 60_000);
    await user.save();
    try {
      delivery = await sendPasswordResetEmail(user.email, resetToken);
    } catch (error) {
      console.error("Password reset email delivery failed:", error);
    }
  }
  const data: Record<string, unknown> = { expiresInMinutes: 30 };
  if (env.NODE_ENV !== "production")
    data.emailDeliveryConfigured = Boolean(
      env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS,
    );
  if (user && env.NODE_ENV !== "production" && env.EXPOSE_DEV_RESET_TOKEN) {
    data.resetToken = resetToken;
    data.resetUrl = delivery?.resetUrl;
    data.note =
      "Development reset token is exposed because EXPOSE_DEV_RESET_TOKEN=true. Disable this in production.";
  }
  return ok(
    res,
    data,
    "If that account exists, password reset instructions have been prepared.",
  );
}

export async function resetPassword(req: Request, res: Response) {
  const hash = tokenHash(String(req.body.token));
  const user: any = await User.findOne({
    passwordResetTokenHash: hash,
    passwordResetExpiresAt: { $gt: new Date() },
    isActive: true,
  }).select(
    "+passwordHash +passwordResetTokenHash +passwordResetExpiresAt +refreshTokenHash",
  );
  if (!user) throw new AppError(400, "Reset link is invalid or expired");
  user.passwordHash = await bcrypt.hash(req.body.password, 12);
  user.passwordChangedAt = new Date();
  user.passwordResetTokenHash = undefined;
  user.passwordResetExpiresAt = undefined;
  user.refreshTokenHash = undefined;
  user.failedLoginAttempts = 0;
  user.lockUntil = undefined;
  await user.save();
  return ok(res, null, "Password reset successfully. You can sign in now.");
}

export async function changePassword(req: Request, res: Response) {
  const user: any = await User.findById(req.user!.id).select(
    "+passwordHash +refreshTokenHash",
  );
  if (!user) throw new AppError(404, "User not found");
  if (!(await user.comparePassword(req.body.currentPassword)))
    throw new AppError(400, "Current password is incorrect");
  user.passwordHash = await bcrypt.hash(req.body.newPassword, 12);
  user.passwordChangedAt = new Date();
  user.refreshTokenHash = undefined;
  await user.save();
  await audit(req, {
    action: "PASSWORD_CHANGE",
    entityType: "User",
    entityId: user._id,
  });
  return ok(res, null, "Password changed successfully. Please sign in again.");
}

export async function bootstrapDemoAdmin(req: Request, res: Response) {
  if (env.NODE_ENV === "production" || !env.ALLOW_DEV_BOOTSTRAP)
    throw new AppError(404, "Route not found");
  const email = "admin@abcconstruction.com";
  const passwordHash = await bcrypt.hash("Admin@12345", 12);
  const user: any = await User.findOneAndUpdate(
    { email },
    {
      $set: {
        name: "System Administrator",
        passwordHash,
        role: "Super Admin",
        accessStatus: "Approved",
        allProjects: true,
        isActive: true,
        failedLoginAttempts: 0,
      },
      $unset: {
        lockUntil: 1,
        passwordResetTokenHash: 1,
        passwordResetExpiresAt: 1,
        refreshTokenHash: 1,
      },
    },
    { new: true, upsert: true, setDefaultsOnInsert: true },
  );
  return ok(
    res,
    { email, password: "Admin@12345" },
    "Development admin account repaired. Do not enable this endpoint in production.",
  );
}
