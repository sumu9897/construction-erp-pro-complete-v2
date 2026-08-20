import type { Request, Response } from "express";
import { WorkOrder } from "../models/WorkOrder.js";
import { AppError, ok, pageParams, stringParam } from "../utils/api.js";
import { nextCode } from "../services/numbering.service.js";
import { audit } from "../services/audit.service.js";
import { assertProjectAccess } from "../utils/access.js";

const allowedKeys = [
  "date",
  "reference",
  "subject",
  "items",
  "terms",
  "payments",
  "specialNote",
  "owner",
  "contractor",
  "status",
] as const;

function cleanBody(body: any) {
  const out: any = {};
  for (const key of allowedKeys) if (key in body) out[key] = body[key];
  if (out.subject != null) out.subject = String(out.subject).trim();
  if (out.reference != null) out.reference = String(out.reference).trim();
  if (out.specialNote != null) out.specialNote = String(out.specialNote).trim();
  if (Array.isArray(out.terms)) out.terms = out.terms.map((x: any) => String(x ?? "").trim()).filter(Boolean);
  if (Array.isArray(out.items)) out.items = out.items.map((x: any) => ({
    description: String(x?.description ?? "").trim(),
    rate: String(x?.rate ?? "").trim(),
    unit: String(x?.unit ?? "").trim(),
  })).filter((x: any) => x.description || x.rate || x.unit);
  if (Array.isArray(out.payments)) out.payments = out.payments.map((x: any) => ({
    stage: String(x?.stage ?? "").trim(),
    progress: String(x?.progress ?? "").trim(),
    payment: String(x?.payment ?? "").trim(),
  })).filter((x: any) => x.stage || x.progress || x.payment);
  return out;
}

export async function listWorkOrders(req: Request, res: Response) {
  const { page, limit, skip } = pageParams(req.query);
  const projectIds = Array.from(new Set([
    ...req.user!.projectIds,
    ...req.user!.projectAssignments.map((a) => a.projectId),
  ]));
  const filter: any = { isDeleted: false };
  if (!req.user!.allProjects) filter.projectId = { $in: projectIds };
  if (req.query.projectId) {
    const projectId = String(req.query.projectId);
    if (!req.user!.allProjects && !projectIds.includes(projectId)) throw new AppError(403, "You do not have access to this project");
    filter.projectId = projectId;
  }
  if (req.query.status) filter.status = req.query.status;
  const [data, total] = await Promise.all([
    WorkOrder.find(filter)
      .populate("projectId", "projectCode projectName location address")
      .populate("createdBy", "name")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    WorkOrder.countDocuments(filter),
  ]);
  return ok(res, data, "Work orders loaded", { page, limit, total });
}

export async function createWorkOrder(req: Request, res: Response) {
  const projectId = stringParam(req, "projectId");
  const body = cleanBody(req.body);
  if (!body.subject) throw new AppError(400, "Subject is required");
  const doc = await WorkOrder.create({
    ...body,
    projectId,
    workOrderCode: await nextCode("workOrder"),
    createdBy: req.user!.id,
  });
  await audit(req, {
    action: "CREATE",
    entityType: "WorkOrder",
    entityId: doc._id,
    projectId,
    after: doc.toObject(),
  });
  return res.status(201).json({ success: true, message: "Work order created", data: doc });
}

export async function updateWorkOrder(req: Request, res: Response) {
  const doc = await WorkOrder.findOne({ _id: stringParam(req, "id"), isDeleted: false });
  if (!doc) throw new AppError(404, "Work order not found");
  assertProjectAccess(req, String(doc.projectId));
  const before = doc.toObject();
  const body = cleanBody(req.body);
  if (body.subject !== undefined && !body.subject) throw new AppError(400, "Subject is required");
  Object.assign(doc, body, { updatedBy: req.user!.id });
  await doc.save();
  await audit(req, {
    action: "UPDATE",
    entityType: "WorkOrder",
    entityId: doc._id,
    projectId: doc.projectId,
    before,
    after: doc.toObject(),
  });
  return ok(res, doc, "Work order updated");
}

export async function deleteWorkOrder(req: Request, res: Response) {
  const doc = await WorkOrder.findOne({ _id: stringParam(req, "id"), isDeleted: false });
  if (!doc) throw new AppError(404, "Work order not found");
  assertProjectAccess(req, String(doc.projectId));
  const before = doc.toObject();
  doc.isDeleted = true;
  doc.deletedAt = new Date();
  doc.deletedBy = req.user!.id as any;
  await doc.save();
  await audit(req, {
    action: "SOFT_DELETE",
    entityType: "WorkOrder",
    entityId: doc._id,
    projectId: doc.projectId,
    before,
  });
  return ok(res, null, "Work order archived");
}
