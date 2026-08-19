import type { Request, Response } from "express";
import { Contract } from "../models/Contract.js";
import { FloorCasting } from "../models/FloorCasting.js";
import { ChangeOrder } from "../models/ChangeOrder.js";
import { Supplier, Purchase } from "../models/SupplierPurchase.js";
import { nextCode } from "../services/numbering.service.js";
import { audit } from "../services/audit.service.js";
import { AppError, ok, pageParams, stringParam } from "../utils/api.js";
import { Project } from "../models/Project.js";
import { assertProjectAccess } from "../utils/access.js";

export async function listContracts(req: Request, res: Response) {
  return ok(
    res,
    await Contract.find({
      projectId: stringParam(req, "projectId"),
      isDeleted: false,
    })
      .sort({ createdAt: -1 })
      .lean(),
  );
}
export async function createContract(req: Request, res: Response) {
  const project = await Project.findById(stringParam(req, "projectId"));
  if (!project) throw new AppError(404, "Project not found");
  const doc = await Contract.create({
    ...req.body,
    contractCode: await nextCode("contract"),
    projectId: project._id,
    clientId: project.clientId,
  });
  project.contractValue = doc.contractValue;
  await project.save();
  await audit(req, {
    action: "CREATE",
    entityType: "Contract",
    entityId: doc._id,
    projectId: project._id,
    after: doc.toObject(),
  });
  return res
    .status(201)
    .json({ success: true, message: "Contract created", data: doc });
}
export async function updateContract(req: Request, res: Response) {
  const doc = await Contract.findOne({
    _id: stringParam(req, "id"),
    isDeleted: false,
  });
  if (!doc) throw new AppError(404, "Contract not found");
  assertProjectAccess(req, String(doc.projectId));
  const before = doc.toObject();
  for (const key of [
    "title",
    "contractValue",
    "startDate",
    "endDate",
    "advancePercentage",
    "retentionPercentage",
    "terms",
    "status",
  ])
    if (key in req.body) (doc as any)[key] = req.body[key];
  if (doc.startDate && doc.endDate && doc.endDate < doc.startDate)
    throw new AppError(422, "Contract end date cannot be before start date");
  await doc.save();
  if (req.body.contractValue !== undefined)
    await Project.findByIdAndUpdate(doc.projectId, {
      contractValue: doc.contractValue,
    });
  await audit(req, {
    action: "UPDATE",
    entityType: "Contract",
    entityId: doc._id,
    projectId: String(doc.projectId),
    before,
    after: doc.toObject(),
  });
  return ok(res, doc, "Contract updated");
}
export async function deleteContract(req: Request, res: Response) {
  const doc = await Contract.findOne({
    _id: stringParam(req, "id"),
    isDeleted: false,
  });
  if (!doc) throw new AppError(404, "Contract not found");
  assertProjectAccess(req, String(doc.projectId));
  if (doc.status === "Approved")
    throw new AppError(
      409,
      "Approved contracts cannot be deleted. Create an amendment/change order.",
    );
  const before = doc.toObject();
  doc.isDeleted = true;
  await doc.save();
  await audit(req, {
    action: "SOFT_DELETE",
    entityType: "Contract",
    entityId: doc._id,
    projectId: String(doc.projectId),
    before,
  });
  return ok(res, null, "Contract archived");
}

export async function listFloorCastings(req: Request, res: Response) {
  return ok(
    res,
    await FloorCasting.find({
      projectId: stringParam(req, "projectId"),
      isDeleted: false,
    })
      .sort({ actualCastingDate: -1, createdAt: -1 })
      .lean(),
  );
}
export async function createFloorCasting(req: Request, res: Response) {
  const doc = await FloorCasting.create({
    ...req.body,
    projectId: stringParam(req, "projectId"),
    createdBy: req.user!.id,
  });
  await audit(req, {
    action: "CREATE",
    entityType: "FloorCasting",
    entityId: doc._id,
    projectId: stringParam(req, "projectId"),
    after: doc.toObject(),
  });
  return res
    .status(201)
    .json({
      success: true,
      message: "Floor casting record created",
      data: doc,
    });
}
export async function updateFloorCasting(req: Request, res: Response) {
  const doc = await FloorCasting.findOne({
    _id: stringParam(req, "id"),
    isDeleted: false,
  });
  if (!doc) throw new AppError(404, "Floor casting not found");
  assertProjectAccess(req, String(doc.projectId));
  if (doc.approvalStatus === "Approved")
    throw new AppError(
      409,
      "Approved floor casting is immutable. Add a correction record instead.",
    );
  const before = doc.toObject();
  for (const key of [
    "floorNumber",
    "castingDate",
    "plannedCastingDate",
    "actualCastingDate",
    "area",
    "concreteQuantity",
    "cementQuantity",
    "sandQuantity",
    "stoneQuantity",
    "rodQuantity",
    "manpower",
    "equipment",
    "supervisor",
    "engineer",
    "weather",
    "remarks",
    "photos",
  ])
    if (key in req.body) (doc as any)[key] = req.body[key];
  await doc.save();
  await audit(req, {
    action: "UPDATE",
    entityType: "FloorCasting",
    entityId: doc._id,
    projectId: String(doc.projectId),
    before,
    after: doc.toObject(),
  });
  return ok(res, doc, "Floor casting updated");
}
export async function deleteFloorCasting(req: Request, res: Response) {
  const doc = await FloorCasting.findOne({
    _id: stringParam(req, "id"),
    isDeleted: false,
  });
  if (!doc) throw new AppError(404, "Floor casting not found");
  assertProjectAccess(req, String(doc.projectId));
  if (doc.approvalStatus === "Approved")
    throw new AppError(409, "Approved floor casting cannot be deleted");
  const before = doc.toObject();
  doc.isDeleted = true;
  await doc.save();
  await audit(req, {
    action: "SOFT_DELETE",
    entityType: "FloorCasting",
    entityId: doc._id,
    projectId: String(doc.projectId),
    before,
  });
  return ok(res, null, "Floor casting archived");
}
export async function approveFloorCasting(req: Request, res: Response) {
  const doc = await FloorCasting.findOne({
    _id: stringParam(req, "id"),
    isDeleted: false,
  });
  if (!doc) throw new AppError(404, "Floor casting not found");
  assertProjectAccess(req, String(doc.projectId));
  if (doc.approvalStatus === "Approved")
    throw new AppError(409, "Floor casting already approved");
  doc.approvalStatus = "Approved";
  doc.approvedBy = req.user!.id as any;
  doc.approvedAt = new Date();
  await doc.save();
  await audit(req, {
    action: "APPROVE",
    entityType: "FloorCasting",
    entityId: doc._id,
    projectId: String(doc.projectId),
    after: doc.toObject(),
  });
  return ok(res, doc, "Floor casting approved");
}

export async function listChangeOrders(req: Request, res: Response) {
  return ok(
    res,
    await ChangeOrder.find({ projectId: stringParam(req, "projectId") })
      .sort({ createdAt: -1 })
      .lean(),
  );
}
export async function createChangeOrder(req: Request, res: Response) {
  const doc = await ChangeOrder.create({
    ...req.body,
    projectId: stringParam(req, "projectId"),
    changeOrderCode: await nextCode("changeOrder"),
    createdBy: req.user!.id,
  });
  await audit(req, {
    action: "CREATE",
    entityType: "ChangeOrder",
    entityId: doc._id,
    projectId: stringParam(req, "projectId"),
    after: doc.toObject(),
  });
  return res
    .status(201)
    .json({ success: true, message: "Change order created", data: doc });
}
export async function updateChangeOrder(req: Request, res: Response) {
  const doc = await ChangeOrder.findById(stringParam(req, "id"));
  if (!doc) throw new AppError(404, "Change order not found");
  assertProjectAccess(req, String(doc.projectId));
  if (doc.status === "Approved")
    throw new AppError(409, "Approved change orders are immutable");
  const before = doc.toObject();
  for (const key of [
    "description",
    "reason",
    "additionalQuantity",
    "additionalCost",
    "status",
  ])
    if (key in req.body) (doc as any)[key] = req.body[key];
  await doc.save();
  await audit(req, {
    action: "UPDATE",
    entityType: "ChangeOrder",
    entityId: doc._id,
    projectId: String(doc.projectId),
    before,
    after: doc.toObject(),
  });
  return ok(res, doc, "Change order updated");
}
export async function deleteChangeOrder(req: Request, res: Response) {
  const doc = await ChangeOrder.findById(stringParam(req, "id"));
  if (!doc) throw new AppError(404, "Change order not found");
  assertProjectAccess(req, String(doc.projectId));
  if (doc.status === "Approved")
    throw new AppError(409, "Approved change order cannot be deleted");
  const before = doc.toObject();
  await doc.deleteOne();
  await audit(req, {
    action: "DELETE_DRAFT",
    entityType: "ChangeOrder",
    entityId: doc._id,
    projectId: String(doc.projectId),
    before,
  });
  return ok(res, null, "Draft change order deleted");
}
export async function approveChangeOrder(req: Request, res: Response) {
  const doc = await ChangeOrder.findOne({
    _id: stringParam(req, "id"),
    status: { $ne: "Approved" },
  });
  if (!doc)
    throw new AppError(404, "Change order not found or already approved");
  assertProjectAccess(req, String(doc.projectId));
  const project = await Project.findById(doc.projectId);
  if (!project) throw new AppError(404, "Project missing");
  project.contractValue =
    (project.contractValue ?? 0) + (doc.additionalCost ?? 0);
  doc.revisedContractValue = project.contractValue;
  doc.status = "Approved";
  doc.approvedBy = req.user!.id as any;
  doc.approvalDate = new Date();
  await Promise.all([project.save(), doc.save()]);
  await audit(req, {
    action: "APPROVE",
    entityType: "ChangeOrder",
    entityId: doc._id,
    projectId: String(doc.projectId),
    after: doc.toObject(),
  });
  return ok(res, doc, "Change order approved and contract value revised");
}

export async function listSuppliers(req: Request, res: Response) {
  const { page, limit, skip } = pageParams(req.query);
  const filter: any = { status: { $ne: "Archived" } };
  if (req.query.search)
    filter.$or = [
      { name: new RegExp(String(req.query.search), "i") },
      { company: new RegExp(String(req.query.search), "i") },
      { supplierCode: new RegExp(String(req.query.search), "i") },
    ];
  const [data, total] = await Promise.all([
    Supplier.find(filter).skip(skip).limit(limit).sort({ name: 1 }).lean(),
    Supplier.countDocuments(filter),
  ]);
  return ok(res, data, "Suppliers loaded", { page, limit, total });
}
export async function createSupplier(req: Request, res: Response) {
  const doc = await Supplier.create({
    ...req.body,
    supplierCode: await nextCode("supplier"),
  });
  await audit(req, {
    action: "CREATE",
    entityType: "Supplier",
    entityId: doc._id,
    after: doc.toObject(),
  });
  return res
    .status(201)
    .json({ success: true, message: "Supplier created", data: doc });
}
export async function updateSupplier(req: Request, res: Response) {
  const doc = await Supplier.findById(stringParam(req, "id"));
  if (!doc) throw new AppError(404, "Supplier not found");
  const before = doc.toObject();
  for (const key of [
    "name",
    "company",
    "phone",
    "email",
    "address",
    "tin",
    "bin",
    "bankDetails",
    "status",
  ])
    if (key in req.body) (doc as any)[key] = req.body[key];
  await doc.save();
  await audit(req, {
    action: "UPDATE",
    entityType: "Supplier",
    entityId: doc._id,
    before,
    after: doc.toObject(),
  });
  return ok(res, doc, "Supplier updated");
}
export async function deleteSupplier(req: Request, res: Response) {
  const doc = await Supplier.findById(stringParam(req, "id"));
  if (!doc) throw new AppError(404, "Supplier not found");
  const before = doc.toObject();
  doc.status = "Archived";
  await doc.save();
  await audit(req, {
    action: "ARCHIVE",
    entityType: "Supplier",
    entityId: doc._id,
    before,
    after: doc.toObject(),
  });
  return ok(res, null, "Supplier archived");
}

export async function listPurchases(req: Request, res: Response) {
  const { page, limit, skip } = pageParams(req.query);
  const filter: any = { isDeleted: false };
  if (req.query.projectId) filter.projectId = req.query.projectId;
  const [data, total] = await Promise.all([
    Purchase.find(filter)
      .populate("supplierId", "name company")
      .populate("projectId", "projectName projectCode")
      .populate("warehouseId", "name warehouseCode")
      .sort({ date: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Purchase.countDocuments(filter),
  ]);
  return ok(res, data, "Purchases loaded", { page, limit, total });
}
const purchaseTotals = (body: any) => {
  const items = (body.items ?? []).map((i: any) => ({
    ...i,
    quantity: Number(i.quantity ?? 0),
    rate: Number(i.rate ?? 0),
    amount: Number(i.quantity ?? 0) * Number(i.rate ?? 0),
  }));
  const subtotal = items.reduce((s: number, i: any) => s + i.amount, 0);
  const total = subtotal + Number(body.vat ?? 0) - Number(body.discount ?? 0);
  return { items, subtotal, total };
};
export async function createPurchase(req: Request, res: Response) {
  const calc = purchaseTotals(req.body);
  const doc = await Purchase.create({
    ...req.body,
    ...calc,
    purchaseCode: await nextCode("purchase"),
  });
  await audit(req, {
    action: "CREATE",
    entityType: "Purchase",
    entityId: doc._id,
    projectId: req.body.projectId,
    after: doc.toObject(),
  });
  return res
    .status(201)
    .json({ success: true, message: "Purchase created", data: doc });
}
export async function updatePurchase(req: Request, res: Response) {
  const doc = await Purchase.findOne({
    _id: stringParam(req, "id"),
    isDeleted: false,
  });
  if (!doc) throw new AppError(404, "Purchase not found");
  if (doc.projectId) assertProjectAccess(req, String(doc.projectId));
  const before = doc.toObject();
  if (req.body.items) {
    const calc = purchaseTotals({ ...doc.toObject(), ...req.body });
    doc.items = calc.items;
    doc.subtotal = calc.subtotal;
    doc.total = calc.total;
  }
  for (const key of [
    "supplierId",
    "projectId",
    "warehouseId",
    "date",
    "vat",
    "discount",
    "paymentStatus",
    "invoiceDocument",
  ])
    if (key in req.body) (doc as any)[key] = req.body[key];
  if (!req.body.items) {
    const calc = purchaseTotals(doc.toObject());
    doc.subtotal = calc.subtotal;
    doc.total = calc.total;
  }
  await doc.save();
  await audit(req, {
    action: "UPDATE",
    entityType: "Purchase",
    entityId: doc._id,
    projectId: doc.projectId ?? undefined,
    before,
    after: doc.toObject(),
  });
  return ok(res, doc, "Purchase updated");
}
export async function deletePurchase(req: Request, res: Response) {
  const doc = await Purchase.findOne({
    _id: stringParam(req, "id"),
    isDeleted: false,
  });
  if (!doc) throw new AppError(404, "Purchase not found");
  if (doc.projectId) assertProjectAccess(req, String(doc.projectId));
  const before = doc.toObject();
  doc.isDeleted = true;
  await doc.save();
  await audit(req, {
    action: "SOFT_DELETE",
    entityType: "Purchase",
    entityId: doc._id,
    projectId: doc.projectId ?? undefined,
    before,
  });
  return ok(res, null, "Purchase archived");
}
