import type { Request, Response } from "express";
import mongoose from "mongoose";
import { Bill } from "../models/Bill.js";
import { Advance, Retention } from "../models/Finance.js";
import { Payment } from "../models/Payment.js";
import { Expense } from "../models/Expense.js";
import { Project } from "../models/Project.js";
import {
  buildRunningBillData,
  createRunningBill,
} from "../services/billing.service.js";
import { assertProjectAccess } from "../utils/access.js";
import { nextCode } from "../services/numbering.service.js";
import { audit } from "../services/audit.service.js";
import {
  AppError,
  ok,
  pageParams,
  stringParam,
  objectIdParam,
} from "../utils/api.js";

const accessibleProjectIds = (req: Request) =>
  Array.from(
    new Set([
      ...(req.user?.projectIds ?? []),
      ...(req.user?.projectAssignments ?? []).map((a) => a.projectId),
    ]),
  );
const softDelete = async (req: Request, doc: any, entityType: string) => {
  const before = doc.toObject();
  doc.isDeleted = true;
  doc.deletedAt = new Date();
  doc.deletedBy = req.user!.id;
  await doc.save();
  await audit(req, {
    action: "SOFT_DELETE",
    entityType,
    entityId: doc._id,
    projectId: String(doc.projectId),
    before,
  });
};

export async function listBills(req: Request, res: Response) {
  const { page, limit, skip } = pageParams(req.query);
  const filter = { projectId: stringParam(req, "projectId"), isDeleted: false };
  const [data, total] = await Promise.all([
    Bill.find(filter).sort({ billDate: -1 }).skip(skip).limit(limit).lean(),
    Bill.countDocuments(filter),
  ]);
  return ok(res, data, "Bills loaded", { page, limit, total });
}
export async function createBill(req: Request, res: Response) {
  try {
    const doc = await createRunningBill({
      ...req.body,
      projectId: stringParam(req, "projectId"),
    });
    await audit(req, {
      action: "CREATE",
      entityType: "Bill",
      entityId: doc._id,
      projectId: stringParam(req, "projectId"),
      after: doc.toObject(),
    });
    return res
      .status(201)
      .json({
        success: true,
        message: "Bill created and calculations verified",
        data: doc,
      });
  } catch (e: any) {
    throw new AppError(409, e.message || "Bill validation failed");
  }
}
export async function updateBill(req: Request, res: Response) {
  const doc = await Bill.findOne({
    _id: stringParam(req, "id"),
    isDeleted: false,
  });
  if (!doc) throw new AppError(404, "Bill not found");
  assertProjectAccess(req, String(doc.projectId));
  if (doc.status !== "Draft")
    throw new AppError(409, "Only draft bills can be edited");
  const before = doc.toObject();
  try {
    const input = {
      billType: req.body.billType ?? doc.billType,
      billDate: req.body.billDate ?? doc.billDate,
      dueDate: req.body.dueDate ?? doc.dueDate,
      items:
        req.body.items ??
        doc.items.map((x: any) => ({
          boqItemId: x.boqItemId,
          currentQuantity: x.currentQuantity,
        })),
      vat: req.body.vat ?? doc.vat,
      tax: req.body.tax ?? doc.tax,
      advanceRecovery: req.body.advanceRecovery ?? doc.advanceRecovery,
      retention: req.body.retention ?? doc.retention,
      discount: req.body.discount ?? doc.discount,
      otherDeduction: req.body.otherDeduction ?? doc.otherDeduction,
      projectId: String(doc.projectId),
    };
    const built = await buildRunningBillData(input, String(doc._id));
    doc.billType = input.billType;
    doc.billDate = new Date(input.billDate);
    doc.dueDate = input.dueDate ? new Date(input.dueDate) : undefined;
    doc.set("items", built.lines);
    doc.subtotal = built.subtotal;
    doc.vat = Number(input.vat);
    doc.tax = Number(input.tax);
    doc.advanceRecovery = built.requestedAdvanceRecovery;
    doc.retention = Number(input.retention);
    doc.discount = Number(input.discount);
    doc.otherDeduction = Number(input.otherDeduction);
    doc.netPayable = built.totals.netPayable;
    await doc.save();
    await audit(req, {
      action: "UPDATE",
      entityType: "Bill",
      entityId: doc._id,
      projectId: String(doc.projectId),
      before,
      after: doc.toObject(),
    });
    return ok(res, doc, "Draft bill recalculated and updated");
  } catch (e: any) {
    throw new AppError(409, e.message || "Bill update failed");
  }
}
export async function deleteBill(req: Request, res: Response) {
  const doc = await Bill.findOne({
    _id: stringParam(req, "id"),
    isDeleted: false,
  });
  if (!doc) throw new AppError(404, "Bill not found");
  assertProjectAccess(req, String(doc.projectId));
  if (doc.status !== "Draft" || doc.paidAmount > 0)
    throw new AppError(409, "Only unpaid draft bills can be archived");
  await softDelete(req, doc, "Bill");
  return ok(res, null, "Draft bill archived");
}
export async function approveBill(req: Request, res: Response) {
  const doc = await Bill.findOne({
    _id: stringParam(req, "id"),
    isDeleted: false,
  });
  if (!doc) throw new AppError(404, "Bill not found");
  assertProjectAccess(req, String(doc.projectId));
  if (doc.status !== "Draft")
    throw new AppError(409, "Only draft bill can be approved");
  if (doc.advanceRecovery > 0) {
    const advance = await Advance.findOneAndUpdate(
      {
        projectId: doc.projectId,
        status: "Active",
        remainingAmount: { $gte: doc.advanceRecovery },
      },
      {
        $inc: {
          recoveredAmount: doc.advanceRecovery,
          remainingAmount: -doc.advanceRecovery,
        },
      },
      { new: true },
    );
    if (!advance)
      throw new AppError(
        409,
        "Advance balance changed; recovery can no longer be applied",
      );
    if (advance.remainingAmount <= 0) {
      advance.status = "Recovered";
      await advance.save();
    }
  }
  if (doc.retention > 0)
    await Retention.create({
      retentionCode: await nextCode("retention"),
      projectId: doc.projectId,
      billId: doc._id,
      percentage: doc.subtotal ? (doc.retention / doc.subtotal) * 100 : 0,
      amount: doc.retention,
      remainingAmount: doc.retention,
      status: "Held",
    });
  doc.status = "Approved";
  doc.approvedBy = req.user!.id as any;
  doc.approvedAt = new Date();
  await doc.save();
  await audit(req, {
    action: "APPROVE",
    entityType: "Bill",
    entityId: doc._id,
    projectId: String(doc.projectId),
    after: doc.toObject(),
  });
  return ok(res, doc, "Bill approved and financial controls applied");
}

export async function listPayments(req: Request, res: Response) {
  return ok(
    res,
    await Payment.find({
      projectId: stringParam(req, "projectId"),
      isDeleted: false,
    })
      .populate("invoiceId", "invoiceNumber netPayable paidAmount status")
      .sort({ paymentDate: -1 })
      .lean(),
  );
}
async function syncBillPaidAmount(invoiceId: any) {
  if (!invoiceId) return;
  const bill = await Bill.findById(invoiceId);
  if (!bill) return;
  const agg = await Payment.aggregate([
    {
      $match: {
        invoiceId: new mongoose.Types.ObjectId(String(invoiceId)),
        isDeleted: false,
      },
    },
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);
  bill.paidAmount = agg[0]?.total ?? 0;
  bill.status =
    bill.paidAmount <= 0
      ? bill.approvedAt
        ? "Approved"
        : "Draft"
      : bill.paidAmount >= bill.netPayable
        ? "Paid"
        : "Partially Paid";
  await bill.save();
}
export async function createPayment(req: Request, res: Response) {
  if (req.body.invoiceId) {
    const bill = await Bill.findOne({
      _id: req.body.invoiceId,
      projectId: stringParam(req, "projectId"),
      isDeleted: false,
    });
    if (!bill) throw new AppError(422, "Invoice not found");
    if (bill.paidAmount + Number(req.body.amount) > bill.netPayable)
      throw new AppError(409, "Payment exceeds invoice outstanding amount");
  }
  const project = await Project.findById(stringParam(req, "projectId"));
  const doc = await Payment.create({
    ...req.body,
    clientId: req.body.clientId ?? project?.clientId,
    projectId: stringParam(req, "projectId"),
    paymentCode: await nextCode("payment"),
    createdBy: req.user!.id,
    receivedBy: req.user!.id,
  });
  await syncBillPaidAmount(doc.invoiceId);
  await audit(req, {
    action: "CREATE",
    entityType: "Payment",
    entityId: doc._id,
    projectId: stringParam(req, "projectId"),
    after: doc.toObject(),
  });
  return res
    .status(201)
    .json({ success: true, message: "Payment recorded", data: doc });
}
export async function updatePayment(req: Request, res: Response) {
  const doc = await Payment.findOne({
    _id: stringParam(req, "id"),
    isDeleted: false,
  });
  if (!doc) throw new AppError(404, "Payment not found");
  assertProjectAccess(req, String(doc.projectId));
  const before = doc.toObject(),
    oldInvoice = doc.invoiceId;
  for (const key of [
    "amount",
    "paymentDate",
    "paymentMethod",
    "transactionReference",
    "bankAccount",
    "remarks",
  ])
    if (key in req.body) (doc as any)[key] = req.body[key];
  if (req.body.invoiceId !== undefined)
    doc.invoiceId = req.body.invoiceId || undefined;
  await doc.save();
  await Promise.all([
    syncBillPaidAmount(oldInvoice),
    syncBillPaidAmount(doc.invoiceId),
  ]);
  if (doc.invoiceId) {
    const bill = await Bill.findById(doc.invoiceId);
    if (bill && bill.paidAmount > bill.netPayable) {
      Object.assign(doc, before);
      await doc.save();
      await Promise.all([
        syncBillPaidAmount(oldInvoice),
        syncBillPaidAmount(doc.invoiceId),
      ]);
      throw new AppError(409, "Updated payment would exceed invoice payable");
    }
  }
  await audit(req, {
    action: "UPDATE",
    entityType: "Payment",
    entityId: doc._id,
    projectId: String(doc.projectId),
    before,
    after: doc.toObject(),
  });
  return ok(res, doc, "Payment updated with reconciliation");
}
export async function deletePayment(req: Request, res: Response) {
  const doc = await Payment.findOne({
    _id: stringParam(req, "id"),
    isDeleted: false,
  });
  if (!doc) throw new AppError(404, "Payment not found");
  assertProjectAccess(req, String(doc.projectId));
  const invoiceId = doc.invoiceId;
  await softDelete(req, doc, "Payment");
  await syncBillPaidAmount(invoiceId);
  return ok(
    res,
    null,
    "Payment reversed/archived and invoice balance recalculated",
  );
}

export async function listExpenses(req: Request, res: Response) {
  return ok(
    res,
    await Expense.find({
      projectId: stringParam(req, "projectId"),
      isDeleted: false,
    })
      .sort({ date: -1 })
      .lean(),
  );
}
export async function createExpense(req: Request, res: Response) {
  const doc = await Expense.create({
    ...req.body,
    projectId: stringParam(req, "projectId"),
    expenseCode: await nextCode("expense"),
    createdBy: req.user!.id,
  });
  await audit(req, {
    action: "CREATE",
    entityType: "Expense",
    entityId: doc._id,
    projectId: stringParam(req, "projectId"),
    after: doc.toObject(),
  });
  return res
    .status(201)
    .json({ success: true, message: "Expense recorded", data: doc });
}
export async function updateExpense(req: Request, res: Response) {
  const doc = await Expense.findOne({
    _id: stringParam(req, "id"),
    isDeleted: false,
  });
  if (!doc) throw new AppError(404, "Expense not found");
  assertProjectAccess(req, String(doc.projectId));
  const before = doc.toObject();
  for (const key of [
    "category",
    "amount",
    "date",
    "paymentMethod",
    "description",
    "vendor",
    "attachment",
    "status",
  ])
    if (key in req.body) (doc as any)[key] = req.body[key];
  await doc.save();
  await audit(req, {
    action: "UPDATE",
    entityType: "Expense",
    entityId: doc._id,
    projectId: String(doc.projectId),
    before,
    after: doc.toObject(),
  });
  return ok(res, doc, "Expense updated");
}
export async function deleteExpense(req: Request, res: Response) {
  const doc = await Expense.findOne({
    _id: stringParam(req, "id"),
    isDeleted: false,
  });
  if (!doc) throw new AppError(404, "Expense not found");
  assertProjectAccess(req, String(doc.projectId));
  await softDelete(req, doc, "Expense");
  return ok(res, null, "Expense archived");
}

export async function listAdvances(req: Request, res: Response) {
  return ok(
    res,
    await Advance.find({ projectId: stringParam(req, "projectId") })
      .sort({ date: -1 })
      .lean(),
  );
}
export async function createAdvance(req: Request, res: Response) {
  const project = await Project.findById(stringParam(req, "projectId"));
  if (!project) throw new AppError(404, "Project not found");
  const amount = Number(req.body.amount);
  const doc = await Advance.create({
    ...req.body,
    advanceCode: await nextCode("advance"),
    projectId: project._id,
    clientId: project.clientId,
    amount,
    remainingAmount: amount,
    recoveredAmount: 0,
    status: "Active",
  });
  await audit(req, {
    action: "CREATE",
    entityType: "Advance",
    entityId: doc._id,
    projectId: stringParam(req, "projectId"),
    after: doc.toObject(),
  });
  return res
    .status(201)
    .json({ success: true, message: "Advance recorded", data: doc });
}
export async function updateAdvance(req: Request, res: Response) {
  const doc = await Advance.findById(stringParam(req, "id"));
  if (!doc) throw new AppError(404, "Advance not found");
  assertProjectAccess(req, String(doc.projectId));
  const before = doc.toObject();
  if (req.body.amount !== undefined) {
    const amount = Number(req.body.amount);
    if (amount < doc.recoveredAmount)
      throw new AppError(
        409,
        "Advance cannot be reduced below already recovered amount",
      );
    doc.amount = amount;
    doc.remainingAmount = amount - doc.recoveredAmount;
  }
  for (const key of [
    "date",
    "paymentMethod",
    "reference",
    "recoveryPercentage",
    "status",
  ])
    if (key in req.body) (doc as any)[key] = req.body[key];
  await doc.save();
  await audit(req, {
    action: "UPDATE",
    entityType: "Advance",
    entityId: doc._id,
    projectId: String(doc.projectId),
    before,
    after: doc.toObject(),
  });
  return ok(res, doc, "Advance updated");
}
export async function listRetentions(req: Request, res: Response) {
  return ok(
    res,
    await Retention.find({ projectId: stringParam(req, "projectId") })
      .populate("billId", "invoiceNumber")
      .sort({ createdAt: -1 })
      .lean(),
  );
}
export async function releaseRetention(req: Request, res: Response) {
  const doc = await Retention.findById(stringParam(req, "id"));
  if (!doc) throw new AppError(404, "Retention not found");
  assertProjectAccess(req, String(doc.projectId));
  const release = Number(req.body.amount);
  if (release <= 0 || release > doc.remainingAmount)
    throw new AppError(409, "Release amount exceeds remaining retention");
  const before = doc.toObject();
  doc.releasedAmount += release;
  doc.remainingAmount -= release;
  doc.releaseDate = new Date(req.body.releaseDate ?? Date.now());
  doc.status = doc.remainingAmount <= 0 ? "Released" : "Partially Released";
  await doc.save();
  await audit(req, {
    action: "RETENTION_RELEASE",
    entityType: "Retention",
    entityId: doc._id,
    projectId: String(doc.projectId),
    before,
    after: doc.toObject(),
  });
  return ok(res, doc, "Retention released");
}

export async function profitLoss(req: Request, res: Response) {
  const projectId = objectIdParam(req, "projectId");
  const [billed, expenses] = await Promise.all([
    Bill.aggregate([
      { $match: { projectId, isDeleted: false } },
      { $group: { _id: null, revenue: { $sum: "$netPayable" } } },
    ]),
    Expense.aggregate([
      { $match: { projectId, isDeleted: false } },
      { $group: { _id: null, cost: { $sum: "$amount" } } },
    ]),
  ]);
  const revenue = billed[0]?.revenue ?? 0,
    cost = expenses[0]?.cost ?? 0,
    profit = revenue - cost;
  return ok(res, {
    revenue,
    cost,
    profit,
    margin: revenue ? (profit / revenue) * 100 : 0,
  });
}
export async function listAllBills(req: Request, res: Response) {
  const { page, limit, skip } = pageParams(req.query);
  const filter: any = { isDeleted: false };
  if (!req.user!.allProjects)
    filter.projectId = { $in: accessibleProjectIds(req) };
  if (req.query.status) filter.status = req.query.status;
  const [data, total] = await Promise.all([
    Bill.find(filter)
      .populate("projectId", "projectCode projectName")
      .populate("clientId", "clientCode companyName")
      .sort({ billDate: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Bill.countDocuments(filter),
  ]);
  return ok(res, data, "Invoices loaded", { page, limit, total });
}
export async function listAllPayments(req: Request, res: Response) {
  const { page, limit, skip } = pageParams(req.query);
  const filter: any = { isDeleted: false };
  if (!req.user!.allProjects)
    filter.projectId = { $in: accessibleProjectIds(req) };
  const [data, total] = await Promise.all([
    Payment.find(filter)
      .populate("projectId", "projectCode projectName")
      .populate("invoiceId", "invoiceNumber netPayable")
      .sort({ paymentDate: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Payment.countDocuments(filter),
  ]);
  return ok(res, data, "Payments loaded", { page, limit, total });
}
export async function listAllExpenses(req: Request, res: Response) {
  const { page, limit, skip } = pageParams(req.query);
  const filter: any = { isDeleted: false };
  if (!req.user!.allProjects)
    filter.projectId = { $in: accessibleProjectIds(req) };
  const [data, total] = await Promise.all([
    Expense.find(filter)
      .populate("projectId", "projectCode projectName")
      .sort({ date: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Expense.countDocuments(filter),
  ]);
  return ok(res, data, "Expenses loaded", { page, limit, total });
}
