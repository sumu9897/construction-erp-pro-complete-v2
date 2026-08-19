import type { Request, Response } from "express";
import {
  Employee,
  LaborEntry,
  Subcontractor,
  SubcontractorBill,
} from "../models/People.js";
import { AppError, ok, pageParams, stringParam } from "../utils/api.js";
import { nextCode } from "../services/numbering.service.js";
import { audit } from "../services/audit.service.js";
import { assertProjectAccess } from "../utils/access.js";
export async function listEmployees(req: Request, res: Response) {
  const { page, limit, skip } = pageParams(req.query);
  const filter: any = { status: { $ne: "Archived" } };
  if (req.query.search)
    filter.$or = [
      { name: new RegExp(String(req.query.search), "i") },
      { employeeCode: new RegExp(String(req.query.search), "i") },
    ];
  const [data, total] = await Promise.all([
    Employee.find(filter).sort({ name: 1 }).skip(skip).limit(limit).lean(),
    Employee.countDocuments(filter),
  ]);
  return ok(res, data, "Employees loaded", { page, limit, total });
}
export async function createEmployee(req: Request, res: Response) {
  const doc = await Employee.create({
    ...req.body,
    employeeCode: await nextCode("employee"),
  });
  await audit(req, {
    action: "CREATE",
    entityType: "Employee",
    entityId: doc._id,
    after: doc.toObject(),
  });
  return res
    .status(201)
    .json({ success: true, message: "Employee created", data: doc });
}
export async function updateEmployee(req: Request, res: Response) {
  const doc = await Employee.findById(stringParam(req, "id"));
  if (!doc) throw new AppError(404, "Employee not found");
  const before = doc.toObject();
  for (const key of [
    "name",
    "type",
    "designation",
    "phone",
    "email",
    "dailyWage",
    "status",
  ])
    if (key in req.body) (doc as any)[key] = req.body[key];
  await doc.save();
  await audit(req, {
    action: "UPDATE",
    entityType: "Employee",
    entityId: doc._id,
    before,
    after: doc.toObject(),
  });
  return ok(res, doc, "Employee updated");
}
export async function deleteEmployee(req: Request, res: Response) {
  const doc = await Employee.findById(stringParam(req, "id"));
  if (!doc) throw new AppError(404, "Employee not found");
  const before = doc.toObject();
  doc.status = "Archived";
  await doc.save();
  await audit(req, {
    action: "ARCHIVE",
    entityType: "Employee",
    entityId: doc._id,
    before,
    after: doc.toObject(),
  });
  return ok(res, null, "Employee archived");
}
export async function listLabor(req: Request, res: Response) {
  return ok(
    res,
    await LaborEntry.find({
      projectId: stringParam(req, "projectId"),
      isDeleted: false,
    })
      .populate("activityId", "activityName")
      .sort({ date: -1 })
      .lean(),
  );
}
export async function createLabor(req: Request, res: Response) {
  const workerCount = Number(req.body.workerCount),
    regularHours = Number(req.body.regularHours ?? 8),
    overtimeHours = Number(req.body.overtimeHours ?? 0),
    rate = Number(req.body.rate ?? 0);
  const total = workerCount * (regularHours + overtimeHours * 1.5) * rate;
  const doc = await LaborEntry.create({
    ...req.body,
    projectId: stringParam(req, "projectId"),
    laborCode: await nextCode("labor"),
    workerCount,
    regularHours,
    overtimeHours,
    rate,
    total,
    createdBy: req.user!.id,
  });
  await audit(req, {
    action: "CREATE",
    entityType: "LaborEntry",
    entityId: doc._id,
    projectId: stringParam(req, "projectId"),
    after: doc.toObject(),
  });
  return res
    .status(201)
    .json({ success: true, message: "Labor entry created", data: doc });
}
export async function updateLabor(req: Request, res: Response) {
  const doc = await LaborEntry.findOne({
    _id: stringParam(req, "id"),
    isDeleted: false,
  });
  if (!doc) throw new AppError(404, "Labor entry not found");
  assertProjectAccess(req, String(doc.projectId));
  const before = doc.toObject();
  for (const key of [
    "activityId",
    "date",
    "workerCount",
    "regularHours",
    "overtimeHours",
    "rate",
    "remarks",
  ])
    if (key in req.body) (doc as any)[key] = req.body[key];
  doc.total =
    doc.workerCount * (doc.regularHours + doc.overtimeHours * 1.5) * doc.rate;
  await doc.save();
  await audit(req, {
    action: "UPDATE",
    entityType: "LaborEntry",
    entityId: doc._id,
    projectId: String(doc.projectId),
    before,
    after: doc.toObject(),
  });
  return ok(res, doc, "Labor entry updated");
}
export async function deleteLabor(req: Request, res: Response) {
  const doc = await LaborEntry.findOne({
    _id: stringParam(req, "id"),
    isDeleted: false,
  });
  if (!doc) throw new AppError(404, "Labor entry not found");
  assertProjectAccess(req, String(doc.projectId));
  const before = doc.toObject();
  doc.isDeleted = true;
  doc.deletedAt = new Date();
  doc.deletedBy = req.user!.id as any;
  await doc.save();
  await audit(req, {
    action: "SOFT_DELETE",
    entityType: "LaborEntry",
    entityId: doc._id,
    projectId: String(doc.projectId),
    before,
  });
  return ok(res, null, "Labor entry archived");
}
export async function listSubcontractors(req: Request, res: Response) {
  const { page, limit, skip } = pageParams(req.query);
  const filter: any = { status: { $ne: "Archived" } };
  if (req.query.search)
    filter.$or = [
      { name: new RegExp(String(req.query.search), "i") },
      { company: new RegExp(String(req.query.search), "i") },
    ];
  const [data, total] = await Promise.all([
    Subcontractor.find(filter).sort({ name: 1 }).skip(skip).limit(limit).lean(),
    Subcontractor.countDocuments(filter),
  ]);
  return ok(res, data, "Subcontractors loaded", { page, limit, total });
}
export async function createSubcontractor(req: Request, res: Response) {
  const doc = await Subcontractor.create({
    ...req.body,
    subcontractorCode: await nextCode("subcontractor"),
  });
  await audit(req, {
    action: "CREATE",
    entityType: "Subcontractor",
    entityId: doc._id,
    after: doc.toObject(),
  });
  return res
    .status(201)
    .json({ success: true, message: "Subcontractor created", data: doc });
}
export async function updateSubcontractor(req: Request, res: Response) {
  const doc = await Subcontractor.findById(stringParam(req, "id"));
  if (!doc) throw new AppError(404, "Subcontractor not found");
  const before = doc.toObject();
  for (const key of [
    "name",
    "company",
    "phone",
    "address",
    "workType",
    "status",
  ])
    if (key in req.body) (doc as any)[key] = req.body[key];
  await doc.save();
  await audit(req, {
    action: "UPDATE",
    entityType: "Subcontractor",
    entityId: doc._id,
    before,
    after: doc.toObject(),
  });
  return ok(res, doc, "Subcontractor updated");
}
export async function deleteSubcontractor(req: Request, res: Response) {
  const doc = await Subcontractor.findById(stringParam(req, "id"));
  if (!doc) throw new AppError(404, "Subcontractor not found");
  const before = doc.toObject();
  doc.status = "Archived";
  await doc.save();
  await audit(req, {
    action: "ARCHIVE",
    entityType: "Subcontractor",
    entityId: doc._id,
    before,
    after: doc.toObject(),
  });
  return ok(res, null, "Subcontractor archived");
}
export async function listSubcontractorBills(req: Request, res: Response) {
  return ok(
    res,
    await SubcontractorBill.find({
      projectId: stringParam(req, "projectId"),
      isDeleted: false,
    })
      .populate("subcontractorId", "name company")
      .sort({ date: -1 })
      .lean(),
  );
}
export async function createSubcontractorBill(req: Request, res: Response) {
  const grossAmount = Number(req.body.grossAmount),
    retention = Number(req.body.retention ?? 0),
    advanceRecovery = Number(req.body.advanceRecovery ?? 0),
    netPayable = grossAmount - retention - advanceRecovery;
  if (netPayable < 0)
    throw new AppError(409, "Deductions exceed subcontractor bill amount");
  const doc = await SubcontractorBill.create({
    ...req.body,
    projectId: stringParam(req, "projectId"),
    billCode: await nextCode("subcontractorBill"),
    grossAmount,
    retention,
    advanceRecovery,
    netPayable,
  });
  await audit(req, {
    action: "CREATE",
    entityType: "SubcontractorBill",
    entityId: doc._id,
    projectId: stringParam(req, "projectId"),
    after: doc.toObject(),
  });
  return res
    .status(201)
    .json({ success: true, message: "Subcontractor bill created", data: doc });
}

export async function updateSubcontractorBill(req: Request, res: Response) {
  const doc = await SubcontractorBill.findOne({
    _id: stringParam(req, "id"),
    isDeleted: false,
  });
  if (!doc) throw new AppError(404, "Subcontractor bill not found");
  assertProjectAccess(req, String(doc.projectId));
  if (doc.status !== "Draft")
    throw new AppError(409, "Only draft subcontractor bills can be edited");
  const before = doc.toObject();
  for (const key of [
    "subcontractorId",
    "date",
    "description",
    "grossAmount",
    "retention",
    "advanceRecovery",
  ])
    if (key in req.body) (doc as any)[key] = req.body[key];
  doc.grossAmount = Number(doc.grossAmount);
  doc.retention = Number(doc.retention || 0);
  doc.advanceRecovery = Number(doc.advanceRecovery || 0);
  doc.netPayable = doc.grossAmount - doc.retention - doc.advanceRecovery;
  if (doc.netPayable < 0)
    throw new AppError(409, "Deductions exceed subcontractor bill amount");
  await doc.save();
  await audit(req, {
    action: "UPDATE",
    entityType: "SubcontractorBill",
    entityId: doc._id,
    projectId: String(doc.projectId),
    before,
    after: doc.toObject(),
  });
  return ok(res, doc, "Subcontractor bill updated");
}
export async function deleteSubcontractorBill(req: Request, res: Response) {
  const doc = await SubcontractorBill.findOne({
    _id: stringParam(req, "id"),
    isDeleted: false,
  });
  if (!doc) throw new AppError(404, "Subcontractor bill not found");
  assertProjectAccess(req, String(doc.projectId));
  if (doc.status !== "Draft")
    throw new AppError(
      409,
      "Approved financial records must be reversed, not deleted",
    );
  const before = doc.toObject();
  doc.isDeleted = true;
  doc.deletedAt = new Date();
  doc.deletedBy = req.user!.id as any;
  await doc.save();
  await audit(req, {
    action: "SOFT_DELETE",
    entityType: "SubcontractorBill",
    entityId: doc._id,
    projectId: String(doc.projectId),
    before,
  });
  return ok(res, null, "Draft subcontractor bill archived");
}

export async function approveSubcontractorBill(req: Request, res: Response) {
  const doc = await SubcontractorBill.findOne({
    _id: stringParam(req, "id"),
    isDeleted: false,
  });
  if (!doc) throw new AppError(404, "Subcontractor bill not found");
  assertProjectAccess(req, String(doc.projectId));
  if (doc.status !== "Draft")
    throw new AppError(409, "Only draft subcontractor bills can be approved");
  doc.status = "Approved";
  doc.approvedAt = new Date();
  doc.approvedBy = req.user!.id as any;
  await doc.save();
  await audit(req, {
    action: "APPROVE",
    entityType: "SubcontractorBill",
    entityId: doc._id,
    projectId: String(doc.projectId),
    after: doc.toObject(),
  });
  return ok(res, doc, "Subcontractor bill approved");
}
