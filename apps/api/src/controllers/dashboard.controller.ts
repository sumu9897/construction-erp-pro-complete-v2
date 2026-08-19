import type { Request, Response } from "express";
import mongoose from "mongoose";
import { Client } from "../models/Client.js";
import { Project } from "../models/Project.js";
import { Bill } from "../models/Bill.js";
import { Payment } from "../models/Payment.js";
import { Expense } from "../models/Expense.js";
import { AuditLog } from "../models/AuditLog.js";
import { ok, pageParams } from "../utils/api.js";
const accessibleStrings = (req: Request) =>
  Array.from(
    new Set([
      ...req.user!.projectIds,
      ...req.user!.projectAssignments.map((a) => a.projectId),
    ]),
  );
const objectIds = (values: string[]) =>
  values
    .filter((v) => mongoose.isValidObjectId(v))
    .map((v) => new mongoose.Types.ObjectId(v));
function projectScope(req: Request) {
  return req.user!.allProjects
    ? {}
    : { _id: { $in: objectIds(accessibleStrings(req)) } };
}
export async function dashboard(req: Request, res: Response) {
  const projectFilter: any = { isDeleted: false, ...projectScope(req) };
  const projectsForScope = await Project.find(projectFilter)
    .select("_id clientId")
    .lean();
  const projectIds = projectsForScope.map((p) => p._id);
  const clientIds = Array.from(
    new Set(projectsForScope.map((p) => String(p.clientId))),
  ).map((x) => new mongoose.Types.ObjectId(x));
  const [
    clients,
    projects,
    running,
    completed,
    delayed,
    contract,
    billed,
    received,
    expenses,
    monthly,
  ] = await Promise.all([
    req.user!.allProjects
      ? Client.countDocuments({ isDeleted: false })
      : Client.countDocuments({ _id: { $in: clientIds }, isDeleted: false }),
    Project.countDocuments(projectFilter),
    Project.countDocuments({ ...projectFilter, status: "Running" }),
    Project.countDocuments({ ...projectFilter, status: "Completed" }),
    Project.countDocuments({ ...projectFilter, status: "Delayed" }),
    Project.aggregate([
      { $match: projectFilter },
      { $group: { _id: null, total: { $sum: "$contractValue" } } },
    ]),
    Bill.aggregate([
      { $match: { projectId: { $in: projectIds }, isDeleted: false } },
      { $group: { _id: null, total: { $sum: "$netPayable" } } },
    ]),
    Payment.aggregate([
      { $match: { projectId: { $in: projectIds }, isDeleted: false } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
    Expense.aggregate([
      { $match: { projectId: { $in: projectIds }, isDeleted: false } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
    Bill.aggregate([
      { $match: { projectId: { $in: projectIds }, isDeleted: false } },
      {
        $group: {
          _id: { year: { $year: "$billDate" }, month: { $month: "$billDate" } },
          revenue: { $sum: "$netPayable" },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
      { $limit: 12 },
    ]),
  ]);
  const totalBilled = billed[0]?.total ?? 0,
    totalReceived = received[0]?.total ?? 0,
    totalExpense = expenses[0]?.total ?? 0;
  return ok(res, {
    cards: {
      clients,
      projects,
      running,
      completed,
      delayed,
      contractValue: contract[0]?.total ?? 0,
      totalBilled,
      totalReceived,
      totalDue: totalBilled - totalReceived,
      totalExpenses: totalExpense,
      totalProfit: totalBilled - totalExpense,
    },
    monthlyRevenue: monthly,
  });
}
export async function delayedProjects(req: Request, res: Response) {
  const filter: any = {
    status: "Delayed",
    isDeleted: false,
    ...projectScope(req),
  };
  return ok(
    res,
    await Project.find(filter)
      .populate("clientId", "companyName")
      .sort({ plannedEndDate: 1 })
      .limit(50)
      .lean(),
  );
}
export async function globalSearch(req: Request, res: Response) {
  const q = String(req.query.q ?? "").trim();
  if (!q) return ok(res, { projects: [], bills: [], payments: [] });
  const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
  const scopeFilter: any = { isDeleted: false, ...projectScope(req) };
  const accessibleProjects = await Project.find(scopeFilter)
    .select("_id projectCode projectName location clientId")
    .lean();
  const accessibleIds = accessibleProjects.map((p) => p._id);
  const projects = accessibleProjects
    .filter(
      (p: any) =>
        rx.test(p.projectCode) ||
        rx.test(p.projectName) ||
        rx.test(p.location || ""),
    )
    .slice(0, 10);
  const [bills, payments] = await Promise.all([
    Bill.find({
      projectId: { $in: accessibleIds },
      isDeleted: false,
      invoiceNumber: rx,
    })
      .limit(10)
      .lean(),
    Payment.find({
      projectId: { $in: accessibleIds },
      isDeleted: false,
      $or: [{ paymentCode: rx }, { transactionReference: rx }],
    })
      .limit(10)
      .lean(),
  ]);
  return ok(res, { projects, bills, payments });
}
export async function auditLogs(req: Request, res: Response) {
  const { page, limit, skip } = pageParams(req.query);
  const filter: any = {};
  if (req.query.projectId) filter.projectId = req.query.projectId;
  const [data, total] = await Promise.all([
    AuditLog.find(filter)
      .populate("userId", "name role")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    AuditLog.countDocuments(filter),
  ]);
  return ok(res, data, "Audit logs loaded", { page, limit, total });
}
