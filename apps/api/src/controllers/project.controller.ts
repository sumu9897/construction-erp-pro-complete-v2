import type { Request, Response } from "express";
import mongoose from "mongoose";
import { Project } from "../models/Project.js";
import { Client } from "../models/Client.js";
import { Activity } from "../models/Activity.js";
import { Bill } from "../models/Bill.js";
import { Payment } from "../models/Payment.js";
import { Expense } from "../models/Expense.js";
import {
  pageParams,
  ok,
  AppError,
  stringParam,
  objectIdParam,
} from "../utils/api.js";
import { nextCode } from "../services/numbering.service.js";
import { audit } from "../services/audit.service.js";
import { pick } from "../utils/pick.js";
const accessibleIds = (req: Request) =>
  Array.from(
    new Set([
      ...req.user!.projectIds,
      ...req.user!.projectAssignments.map((a) => a.projectId),
    ]),
  );
const canAccessProject = (req: Request, id: string) =>
  req.user!.allProjects || accessibleIds(req).includes(id);
const scoped = (req: Request) =>
  req.user!.allProjects ? {} : { _id: { $in: accessibleIds(req) } };
export async function listProjects(req: Request, res: Response) {
  const { page, limit, skip } = pageParams(req.query);
  const filter: any = { isDeleted: false, ...scoped(req) };
  if (req.query.status) filter.status = req.query.status;
  if (
    req.query.clientId &&
    mongoose.isValidObjectId(String(req.query.clientId))
  )
    filter.clientId = req.query.clientId;
  if (req.query.search) filter.$text = { $search: String(req.query.search) };
  const [data, total] = await Promise.all([
    Project.find(filter)
      .populate("clientId", "companyName clientCode")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Project.countDocuments(filter),
  ]);
  return ok(res, data, "Projects loaded", { page, limit, total });
}
export async function createProject(req: Request, res: Response) {
  if (!(await Client.exists({ _id: req.body.clientId, isDeleted: false })))
    throw new AppError(422, "Client not found");
  const doc = await Project.create({
    ...req.body,
    projectCode: await nextCode("project"),
  });
  await audit(req, {
    action: "CREATE",
    entityType: "Project",
    entityId: doc._id,
    projectId: doc._id,
    after: doc.toObject(),
  });
  return res
    .status(201)
    .json({
      success: true,
      message: "Project created successfully",
      data: doc,
    });
}
export async function getProject(req: Request, res: Response) {
  const doc = await Project.findOne({
    _id: stringParam(req, "id"),
    isDeleted: false,
  })
    .populate("clientId", "companyName clientCode phone email")
    .lean();
  if (!doc) throw new AppError(404, "Project not found");
  if (!canAccessProject(req, String(doc._id)))
    throw new AppError(403, "Project access denied");
  return ok(res, doc);
}
export async function projectOverview(req: Request, res: Response) {
  const id = objectIdParam(req, "projectId");
  const project = await Project.findById(id)
    .populate("clientId", "companyName")
    .lean();
  if (!project) throw new AppError(404, "Project not found");
  const [
    activityStats,
    billStats,
    paymentStats,
    expenseStats,
    recentActivities,
  ] = await Promise.all([
    Activity.aggregate([
      { $match: { projectId: id, isDeleted: false } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    Bill.aggregate([
      { $match: { projectId: id, isDeleted: false } },
      {
        $group: {
          _id: null,
          billed: { $sum: "$netPayable" },
          retention: { $sum: "$retention" },
          advanceRecovered: { $sum: "$advanceRecovery" },
        },
      },
    ]),
    Payment.aggregate([
      { $match: { projectId: id, isDeleted: false } },
      { $group: { _id: null, received: { $sum: "$amount" } } },
    ]),
    Expense.aggregate([
      { $match: { projectId: id, isDeleted: false } },
      { $group: { _id: null, expense: { $sum: "$amount" } } },
    ]),
    Activity.find({ projectId: id, isDeleted: false })
      .sort({ sequence: 1 })
      .limit(8)
      .lean(),
  ]);
  const billed = billStats[0]?.billed ?? 0,
    received = paymentStats[0]?.received ?? 0,
    expense = expenseStats[0]?.expense ?? 0;
  return ok(res, {
    project,
    finance: {
      billed,
      received,
      due: billed - received,
      expense,
      estimatedProfit: billed - expense,
      retention: billStats[0]?.retention ?? 0,
      advanceRecovered: billStats[0]?.advanceRecovered ?? 0,
    },
    activityStats,
    recentActivities,
  });
}

export async function updateProject(req: Request, res: Response) {
  const before = await Project.findOne({
    _id: stringParam(req, "id"),
    isDeleted: false,
  }).lean();
  if (!before) throw new AppError(404, "Project not found");
  if (!canAccessProject(req, String(before._id)))
    throw new AppError(403, "Project access denied");
  const patch: any = pick(req.body, [
    "projectName",
    "projectType",
    "location",
    "address",
    "projectManager",
    "siteEngineer",
    "siteSupervisor",
    "accountant",
    "startDate",
    "plannedEndDate",
    "actualEndDate",
    "contractValue",
    "originalBudget",
    "revisedBudget",
    "status",
    "priority",
    "description",
    "notes",
    "plannedProgress",
  ]);
  if (
    patch.actualEndDate &&
    patch.startDate &&
    new Date(patch.actualEndDate) < new Date(patch.startDate)
  )
    throw new AppError(422, "Actual end date cannot be before start date");
  const doc = await Project.findByIdAndUpdate(stringParam(req, "id"), patch, {
    new: true,
    runValidators: true,
  });
  await audit(req, {
    action: "UPDATE",
    entityType: "Project",
    entityId: stringParam(req, "id"),
    projectId: stringParam(req, "id"),
    before,
    after: doc?.toObject(),
  });
  return ok(res, doc, "Project updated successfully");
}
export async function deleteProject(req: Request, res: Response) {
  const before = await Project.findOne({
    _id: stringParam(req, "id"),
    isDeleted: false,
  }).lean();
  if (!before) throw new AppError(404, "Project not found");
  if (!canAccessProject(req, String(before._id)))
    throw new AppError(403, "Project access denied");
  await Project.findByIdAndUpdate(stringParam(req, "id"), {
    isDeleted: true,
    deletedAt: new Date(),
    deletedBy: req.user!.id,
  });
  await audit(req, {
    action: "SOFT_DELETE",
    entityType: "Project",
    entityId: stringParam(req, "id"),
    projectId: stringParam(req, "id"),
    before,
  });
  return ok(res, null, "Project archived");
}
