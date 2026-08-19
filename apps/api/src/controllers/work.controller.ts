import type { Request, Response } from "express";
import { Activity } from "../models/Activity.js";
import { WorkUpdate } from "../models/WorkUpdate.js";
import { AppError, ok, pageParams, stringParam } from "../utils/api.js";
import { nextCode } from "../services/numbering.service.js";
import { audit } from "../services/audit.service.js";
import { recalculateProjectProgress } from "../services/progress.service.js";
import { assertProjectAccess } from "../utils/access.js";

export async function listActivities(req: Request, res: Response) {
  const data = await Activity.find({
    projectId: stringParam(req, "projectId"),
    isDeleted: false,
  })
    .populate("dependency", "activityName status")
    .sort({ sequence: 1 })
    .lean();
  return ok(res, data);
}
export async function createActivity(req: Request, res: Response) {
  const doc = await Activity.create({
    ...req.body,
    projectId: stringParam(req, "projectId"),
    createdBy: req.user!.id,
    updatedBy: req.user!.id,
  });
  await audit(req, {
    action: "CREATE",
    entityType: "Activity",
    entityId: doc._id,
    projectId: stringParam(req, "projectId"),
    after: doc.toObject(),
  });
  await recalculateProjectProgress(stringParam(req, "projectId"));
  return res
    .status(201)
    .json({
      success: true,
      message: "Activity created successfully",
      data: doc,
    });
}
export async function updateActivity(req: Request, res: Response) {
  const before = await Activity.findOne({
    _id: stringParam(req, "id"),
    isDeleted: false,
  }).lean();
  if (!before) throw new AppError(404, "Activity not found");
  assertProjectAccess(req, String(before.projectId));
  if (req.body.status === "Completed" && before.dependency?.length) {
    const unmet = await Activity.countDocuments({
      _id: { $in: before.dependency },
      status: { $ne: "Completed" },
      isDeleted: false,
    });
    if (unmet)
      throw new AppError(409, "Required dependency must be completed first");
  }
  const patch = { ...req.body, updatedBy: req.user!.id };
  if (req.body.status === "In Progress" && !before.actualStartDate)
    (patch as any).actualStartDate = new Date();
  if (req.body.status === "Completed") {
    (patch as any).actualEndDate = req.body.actualEndDate ?? new Date();
    (patch as any).progressPercentage = 100;
  }
  const doc = await Activity.findByIdAndUpdate(stringParam(req, "id"), patch, {
    new: true,
    runValidators: true,
  });
  await audit(req, {
    action: "UPDATE",
    entityType: "Activity",
    entityId: stringParam(req, "id"),
    projectId: String(before.projectId),
    before,
    after: doc?.toObject(),
  });
  await recalculateProjectProgress(String(before.projectId));
  return ok(res, doc, "Activity updated successfully");
}
export async function listWorkUpdates(req: Request, res: Response) {
  const { page, limit, skip } = pageParams(req.query);
  const filter: any = {
    projectId: stringParam(req, "projectId"),
    isDeleted: false,
  };
  if (req.query.status) filter.status = req.query.status;
  const [data, total] = await Promise.all([
    WorkUpdate.find(filter)
      .populate("activityId", "activityName")
      .populate("createdBy", "name role")
      .sort({ date: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    WorkUpdate.countDocuments(filter),
  ]);
  return ok(res, data, "Work updates loaded", { page, limit, total });
}
export async function createWorkUpdate(req: Request, res: Response) {
  const activity = await Activity.findOne({
    _id: req.body.activityId,
    projectId: stringParam(req, "projectId"),
    isDeleted: false,
  });
  if (!activity)
    throw new AppError(422, "Activity does not belong to this project");
  const doc = await WorkUpdate.create({
    ...req.body,
    projectId: stringParam(req, "projectId"),
    updateCode: await nextCode("workUpdate"),
    createdBy: req.user!.id,
    status: "Pending Approval",
  });
  await audit(req, {
    action: "CREATE",
    entityType: "WorkUpdate",
    entityId: doc._id,
    projectId: stringParam(req, "projectId"),
    after: doc.toObject(),
  });
  return res
    .status(201)
    .json({
      success: true,
      message: "Daily work update submitted for approval",
      data: doc,
    });
}
export async function approveWorkUpdate(req: Request, res: Response) {
  const doc = await WorkUpdate.findOne({
    _id: stringParam(req, "id"),
    isDeleted: false,
  });
  if (!doc) throw new AppError(404, "Work update not found");
  assertProjectAccess(req, String(doc.projectId));
  if (doc.status === "Approved")
    throw new AppError(409, "Work update already approved");
  const before = doc.toObject();
  doc.status = "Approved";
  doc.approvedBy = req.user!.id as any;
  doc.approvedAt = new Date();
  await doc.save();
  await Activity.findByIdAndUpdate(doc.activityId, {
    $max: {
      progressPercentage: doc.progressPercentage ?? 0,
      completedQuantity: doc.quantityCompleted ?? 0,
    },
    $set: {
      status:
        (doc.progressPercentage ?? 0) >= 100 ? "Completed" : "In Progress",
    },
    $setOnInsert: { actualStartDate: doc.date },
  });
  await audit(req, {
    action: "APPROVE",
    entityType: "WorkUpdate",
    entityId: doc._id,
    projectId: String(doc.projectId),
    before,
    after: doc.toObject(),
  });
  await recalculateProjectProgress(String(doc.projectId));
  return ok(res, doc, "Work update approved");
}

export async function deleteActivity(req: Request, res: Response) {
  const doc = await Activity.findOne({
    _id: stringParam(req, "id"),
    isDeleted: false,
  });
  if (!doc) throw new AppError(404, "Activity not found");
  assertProjectAccess(req, String(doc.projectId));
  const history = await WorkUpdate.countDocuments({
    activityId: doc._id,
    isDeleted: false,
    status: "Approved",
  });
  if (history)
    throw new AppError(
      409,
      "Activity has approved history and cannot be deleted. Mark it Cancelled instead.",
    );
  const before = doc.toObject();
  doc.isDeleted = true;
  doc.updatedBy = req.user!.id as any;
  await doc.save();
  await audit(req, {
    action: "SOFT_DELETE",
    entityType: "Activity",
    entityId: doc._id,
    projectId: String(doc.projectId),
    before,
  });
  await recalculateProjectProgress(String(doc.projectId));
  return ok(res, null, "Activity archived");
}

export async function updateWorkUpdate(req: Request, res: Response) {
  const doc = await WorkUpdate.findOne({
    _id: stringParam(req, "id"),
    isDeleted: false,
  });
  if (!doc) throw new AppError(404, "Work update not found");
  assertProjectAccess(req, String(doc.projectId));
  if (doc.status === "Approved")
    throw new AppError(
      409,
      "Approved work updates are immutable. Create a correcting update instead.",
    );
  const before = doc.toObject();
  const allowed = [
    "date",
    "floor",
    "description",
    "workDone",
    "quantityCompleted",
    "unit",
    "progressPercentage",
    "workersCount",
    "engineer",
    "supervisor",
    "weather",
    "remarks",
  ];
  for (const key of allowed)
    if (key in req.body) (doc as any)[key] = req.body[key];
  await doc.save();
  await audit(req, {
    action: "UPDATE",
    entityType: "WorkUpdate",
    entityId: doc._id,
    projectId: String(doc.projectId),
    before,
    after: doc.toObject(),
  });
  return ok(res, doc, "Work update updated");
}

export async function deleteWorkUpdate(req: Request, res: Response) {
  const doc = await WorkUpdate.findOne({
    _id: stringParam(req, "id"),
    isDeleted: false,
  });
  if (!doc) throw new AppError(404, "Work update not found");
  assertProjectAccess(req, String(doc.projectId));
  if (doc.status === "Approved")
    throw new AppError(
      409,
      "Approved work updates cannot be deleted. Use a correcting update and preserve the audit history.",
    );
  const before = doc.toObject();
  doc.isDeleted = true;
  doc.deletedAt = new Date();
  doc.deletedBy = req.user!.id as any;
  await doc.save();
  await audit(req, {
    action: "SOFT_DELETE",
    entityType: "WorkUpdate",
    entityId: doc._id,
    projectId: String(doc.projectId),
    before,
  });
  return ok(res, null, "Work update archived");
}
