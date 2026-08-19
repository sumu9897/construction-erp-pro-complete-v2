import type { Request, Response } from "express";
import { Document } from "../models/Document.js";
import { Notification } from "../models/Notification.js";
import { AppError, ok, pageParams, stringParam } from "../utils/api.js";
import { nextCode } from "../services/numbering.service.js";
import { audit } from "../services/audit.service.js";
import { assertProjectAccess } from "../utils/access.js";
export async function listAllDocuments(req: Request, res: Response) {
  const { page, limit, skip } = pageParams(req.query);
  const projectIds = Array.from(
    new Set([
      ...req.user!.projectIds,
      ...req.user!.projectAssignments.map((a) => a.projectId),
    ]),
  );
  const filter: any = { isDeleted: false };
  if (!req.user!.allProjects) filter.projectId = { $in: projectIds };
  if (req.query.category) filter.category = req.query.category;
  const [data, total] = await Promise.all([
    Document.find(filter)
      .populate("projectId", "projectCode projectName")
      .populate("uploadedBy", "name")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Document.countDocuments(filter),
  ]);
  return ok(res, data, "Documents loaded", { page, limit, total });
}
export async function listProjectDocuments(req: Request, res: Response) {
  const { page, limit, skip } = pageParams(req.query);
  const filter: any = {
    projectId: stringParam(req, "projectId"),
    isDeleted: false,
  };
  if (req.query.category) filter.category = req.query.category;
  const [data, total] = await Promise.all([
    Document.find(filter)
      .populate("uploadedBy", "name")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Document.countDocuments(filter),
  ]);
  return ok(res, data, "Documents loaded", { page, limit, total });
}
export async function createProjectDocument(req: Request, res: Response) {
  const doc = await Document.create({
    ...req.body,
    projectId: stringParam(req, "projectId"),
    documentCode: await nextCode("document"),
    uploadedBy: req.user!.id,
  });
  await audit(req, {
    action: "CREATE",
    entityType: "Document",
    entityId: doc._id,
    projectId: stringParam(req, "projectId"),
    after: doc.toObject(),
  });
  return res
    .status(201)
    .json({ success: true, message: "Document registered", data: doc });
}
export async function updateDocument(req: Request, res: Response) {
  const doc = await Document.findOne({
    _id: stringParam(req, "id"),
    isDeleted: false,
  });
  if (!doc) throw new AppError(404, "Document not found");
  if (doc.projectId) assertProjectAccess(req, String(doc.projectId));
  const before = doc.toObject();
  for (const key of [
    "category",
    "name",
    "url",
    "storageProvider",
    "mimeType",
    "size",
    "description",
  ])
    if (key in req.body) (doc as any)[key] = req.body[key];
  await doc.save();
  await audit(req, {
    action: "UPDATE",
    entityType: "Document",
    entityId: doc._id,
    projectId: doc.projectId ?? undefined,
    before,
    after: doc.toObject(),
  });
  return ok(res, doc, "Document updated");
}
export async function deleteDocument(req: Request, res: Response) {
  const doc = await Document.findOne({
    _id: stringParam(req, "id"),
    isDeleted: false,
  });
  if (!doc) throw new AppError(404, "Document not found");
  if (doc.projectId) assertProjectAccess(req, String(doc.projectId));
  const before = doc.toObject();
  doc.isDeleted = true;
  doc.deletedAt = new Date();
  doc.deletedBy = req.user!.id as any;
  await doc.save();
  await audit(req, {
    action: "SOFT_DELETE",
    entityType: "Document",
    entityId: doc._id,
    projectId: doc.projectId ?? undefined,
    before,
  });
  return ok(res, null, "Document archived");
}
export async function listNotifications(req: Request, res: Response) {
  const { page, limit, skip } = pageParams(req.query);
  const filter: any = { userId: req.user!.id };
  if (req.query.unread === "true") filter.isRead = false;
  const [data, total] = await Promise.all([
    Notification.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Notification.countDocuments(filter),
  ]);
  return ok(res, data, "Notifications loaded", { page, limit, total });
}
export async function markNotificationRead(req: Request, res: Response) {
  const doc = await Notification.findOneAndUpdate(
    { _id: stringParam(req, "id"), userId: req.user!.id },
    { isRead: true },
    { new: true },
  );
  if (!doc) throw new AppError(404, "Notification not found");
  return ok(res, doc, "Notification marked read");
}
export async function markAllNotificationsRead(req: Request, res: Response) {
  await Notification.updateMany(
    { userId: req.user!.id, isRead: false },
    { isRead: true },
  );
  return ok(res, null, "All notifications marked read");
}
export async function deleteNotification(req: Request, res: Response) {
  const doc = await Notification.findOneAndDelete({
    _id: stringParam(req, "id"),
    userId: req.user!.id,
  });
  if (!doc) throw new AppError(404, "Notification not found");
  return ok(res, null, "Notification removed");
}
