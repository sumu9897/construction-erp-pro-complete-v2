import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { AppError } from "../utils/api.js";
import { User } from "../models/User.js";
import {
  hasPermission,
  rolesHavePermission,
} from "../constants/permissions.js";

const projectIdFrom = (req: any) =>
  String(
    req.params?.projectId ??
      req.params?.id ??
      req.body?.projectId ??
      req.query?.projectId ??
      "",
  );

export const authenticate: RequestHandler = async (req, _res, next) => {
  try {
    const raw = req.headers.authorization;
    if (!raw?.startsWith("Bearer "))
      throw new AppError(401, "Authentication required");
    const payload = jwt.verify(raw.slice(7), env.JWT_ACCESS_SECRET) as any;
    const user: any = await User.findById(payload.sub)
      .select("role accessStatus allProjects projectIds projectAssignments isActive")
      .lean();
    if (!user || !user.isActive || (user.accessStatus && user.accessStatus !== "Approved"))
      throw new AppError(401, "This account is not authorized for ERP access");
    req.user = {
      id: String(user._id),
      role: String(user.role),
      allProjects: Boolean(user.allProjects),
      projectIds: (user.projectIds ?? []).map(String),
      projectAssignments: (user.projectAssignments ?? []).map((a: any) => ({
        projectId: String(a.projectId),
        roles: (a.roles ?? []).map(String),
        permissions: (a.permissions ?? []).map(String),
      })),
    };
    next();
  } catch (e) {
    next(
      e instanceof AppError
        ? e
        : new AppError(401, "Invalid or expired access token"),
    );
  }
};

export const authorize =
  (permission: string): RequestHandler =>
  (req, _res, next) => {
    if (!req.user) return next(new AppError(401, "Authentication required"));
    if (hasPermission(req.user.role, permission)) return next();
    const projectId = projectIdFrom(req);
    if (projectId) {
      const assignment = req.user.projectAssignments.find(
        (a) => a.projectId === projectId,
      );
      if (
        assignment &&
        rolesHavePermission(
          assignment.roles,
          permission,
          assignment.permissions,
        )
      )
        return next();
    }
    return next(
      new AppError(403, "You do not have permission for this action"),
    );
  };

export const projectScope: RequestHandler = (req, _res, next) => {
  if (!req.user) return next(new AppError(401, "Authentication required"));
  const projectId = projectIdFrom(req);
  if (
    !projectId ||
    req.user.allProjects ||
    req.user.projectIds.includes(projectId) ||
    req.user.projectAssignments.some((a) => a.projectId === projectId)
  )
    return next();
  next(new AppError(403, "You do not have access to this project"));
};

export const authorizeEntity =
  (permission: string, model: any): RequestHandler =>
  async (req, _res, next) => {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      if (hasPermission(req.user.role, permission)) return next();
      const doc: any = await model
        .findById(req.params.id)
        .select("projectId")
        .lean();
      if (!doc) throw new AppError(404, "Record not found");
      const projectId = String(doc.projectId ?? "");
      if (!projectId)
        throw new AppError(403, "You do not have permission for this action");
      const assignment = req.user.projectAssignments.find(
        (a) => a.projectId === projectId,
      );
      if (
        !assignment ||
        !rolesHavePermission(
          assignment.roles,
          permission,
          assignment.permissions,
        )
      )
        throw new AppError(
          403,
          "You do not have permission for this project action",
        );
      return next();
    } catch (e) {
      next(
        e instanceof AppError
          ? e
          : new AppError(500, "Permission check failed"),
      );
    }
  };
