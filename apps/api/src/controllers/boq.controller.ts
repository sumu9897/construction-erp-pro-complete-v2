import type { Request, Response } from "express";
import { boqAmount } from "@erp/shared";
import { BoqItem } from "../models/BoqItem.js";
import { Measurement } from "../models/Measurement.js";
import { AppError, ok, stringParam } from "../utils/api.js";
import { nextCode } from "../services/numbering.service.js";
import { audit } from "../services/audit.service.js";
import { assertProjectAccess } from "../utils/access.js";

export async function listBoq(req: Request, res: Response) {
  const data = await BoqItem.find({
    projectId: stringParam(req, "projectId"),
    isDeleted: false,
  })
    .sort({ itemCode: 1 })
    .lean();
  return ok(res, data);
}
export async function createBoqItem(req: Request, res: Response) {
  const amount = boqAmount(req.body.quantity, req.body.rate);
  const doc = await BoqItem.create({
    ...req.body,
    projectId: stringParam(req, "projectId"),
    amount,
    remainingQuantity: req.body.quantity,
  });
  await audit(req, {
    action: "CREATE",
    entityType: "BoqItem",
    entityId: doc._id,
    projectId: stringParam(req, "projectId"),
    after: doc.toObject(),
  });
  return res
    .status(201)
    .json({ success: true, message: "BOQ item created", data: doc });
}
export async function listMeasurements(req: Request, res: Response) {
  const data = await Measurement.find({
    projectId: stringParam(req, "projectId"),
    isDeleted: false,
  })
    .populate(
      "boqItemId",
      "itemCode description unit quantity completedQuantity",
    )
    .sort({ date: -1 })
    .lean();
  return ok(res, data);
}
export async function createMeasurement(req: Request, res: Response) {
  const boq = await BoqItem.findOne({
    _id: req.body.boqItemId,
    projectId: stringParam(req, "projectId"),
    isDeleted: false,
  });
  if (!boq) throw new AppError(422, "BOQ item not found in project");
  const max = boq.quantity + (boq.approvedVariationQuantity ?? 0);
  const approved = await Measurement.aggregate([
    { $match: { boqItemId: boq._id, status: "Approved", isDeleted: false } },
    { $group: { _id: null, total: { $sum: "$quantity" } } },
  ]);
  if ((approved[0]?.total ?? 0) + req.body.quantity > max)
    throw new AppError(409, "Measurement would exceed approved BOQ quantity");
  const doc = await Measurement.create({
    ...req.body,
    projectId: stringParam(req, "projectId"),
    measurementCode: await nextCode("measurement"),
    measuredBy: req.user!.id,
    status: "Pending",
  });
  await audit(req, {
    action: "CREATE",
    entityType: "Measurement",
    entityId: doc._id,
    projectId: stringParam(req, "projectId"),
    after: doc.toObject(),
  });
  return res
    .status(201)
    .json({ success: true, message: "Measurement submitted", data: doc });
}
export async function approveMeasurement(req: Request, res: Response) {
  const doc = await Measurement.findOne({
    _id: stringParam(req, "id"),
    isDeleted: false,
  });
  if (!doc) throw new AppError(404, "Measurement not found");
  assertProjectAccess(req, String(doc.projectId));
  if (doc.status === "Approved")
    throw new AppError(409, "Measurement already approved");
  const boq = await BoqItem.findById(doc.boqItemId);
  if (!boq) throw new AppError(422, "BOQ item missing");
  const max = boq.quantity + (boq.approvedVariationQuantity ?? 0);
  if ((boq.completedQuantity ?? 0) + doc.quantity > max)
    throw new AppError(
      409,
      "Approved quantity would exceed BOQ plus approved variation",
    );
  doc.status = "Approved";
  doc.approvedBy = req.user!.id as any;
  doc.approvedAt = new Date();
  await doc.save();
  boq.completedQuantity = (boq.completedQuantity ?? 0) + doc.quantity;
  boq.remainingQuantity = max - boq.completedQuantity;
  await boq.save();
  await audit(req, {
    action: "APPROVE",
    entityType: "Measurement",
    entityId: doc._id,
    projectId: String(doc.projectId),
    after: doc.toObject(),
  });
  return ok(res, doc, "Measurement approved");
}

export async function updateBoqItem(req: Request, res: Response) {
  const doc = await BoqItem.findOne({
    _id: stringParam(req, "id"),
    isDeleted: false,
  });
  if (!doc) throw new AppError(404, "BOQ item not found");
  assertProjectAccess(req, String(doc.projectId));
  const approvedQty = doc.completedQuantity ?? 0;
  const nextQty =
    req.body.quantity === undefined ? doc.quantity : Number(req.body.quantity);
  const variation =
    req.body.approvedVariationQuantity === undefined
      ? (doc.approvedVariationQuantity ?? 0)
      : Number(req.body.approvedVariationQuantity);
  if (nextQty + variation < approvedQty)
    throw new AppError(
      409,
      "BOQ quantity cannot be reduced below already approved measured quantity",
    );
  const before = doc.toObject();
  for (const key of ["itemCode", "description", "category", "unit"])
    if (key in req.body) (doc as any)[key] = req.body[key];
  if (req.body.quantity !== undefined) doc.quantity = nextQty;
  if (req.body.rate !== undefined) doc.rate = Number(req.body.rate);
  if (req.body.approvedVariationQuantity !== undefined)
    doc.approvedVariationQuantity = variation;
  doc.amount = boqAmount(doc.quantity, doc.rate);
  doc.remainingQuantity =
    doc.quantity +
    (doc.approvedVariationQuantity ?? 0) -
    (doc.completedQuantity ?? 0);
  await doc.save();
  await audit(req, {
    action: "UPDATE",
    entityType: "BoqItem",
    entityId: doc._id,
    projectId: String(doc.projectId),
    before,
    after: doc.toObject(),
  });
  return ok(res, doc, "BOQ item updated");
}

export async function deleteBoqItem(req: Request, res: Response) {
  const doc = await BoqItem.findOne({
    _id: stringParam(req, "id"),
    isDeleted: false,
  });
  if (!doc) throw new AppError(404, "BOQ item not found");
  assertProjectAccess(req, String(doc.projectId));
  const used = await Measurement.countDocuments({
    boqItemId: doc._id,
    isDeleted: false,
  });
  if (used)
    throw new AppError(
      409,
      "BOQ item has measurement history and cannot be deleted",
    );
  const before = doc.toObject();
  doc.isDeleted = true;
  await doc.save();
  await audit(req, {
    action: "SOFT_DELETE",
    entityType: "BoqItem",
    entityId: doc._id,
    projectId: String(doc.projectId),
    before,
  });
  return ok(res, null, "BOQ item archived");
}

export async function updateMeasurement(req: Request, res: Response) {
  const doc = await Measurement.findOne({
    _id: stringParam(req, "id"),
    isDeleted: false,
  });
  if (!doc) throw new AppError(404, "Measurement not found");
  assertProjectAccess(req, String(doc.projectId));
  if (doc.status === "Approved")
    throw new AppError(
      409,
      "Approved measurement is immutable. Create a correction measurement.",
    );
  const before = doc.toObject();
  for (const key of [
    "date",
    "description",
    "length",
    "width",
    "height",
    "quantity",
    "unit",
    "location",
    "floor",
    "remarks",
  ])
    if (key in req.body) (doc as any)[key] = req.body[key];
  await doc.save();
  await audit(req, {
    action: "UPDATE",
    entityType: "Measurement",
    entityId: doc._id,
    projectId: String(doc.projectId),
    before,
    after: doc.toObject(),
  });
  return ok(res, doc, "Measurement updated");
}

export async function deleteMeasurement(req: Request, res: Response) {
  const doc = await Measurement.findOne({
    _id: stringParam(req, "id"),
    isDeleted: false,
  });
  if (!doc) throw new AppError(404, "Measurement not found");
  assertProjectAccess(req, String(doc.projectId));
  if (doc.status === "Approved")
    throw new AppError(
      409,
      "Approved measurement cannot be deleted. Preserve the historical record.",
    );
  const before = doc.toObject();
  doc.isDeleted = true;
  doc.deletedAt = new Date();
  doc.deletedBy = req.user!.id as any;
  await doc.save();
  await audit(req, {
    action: "SOFT_DELETE",
    entityType: "Measurement",
    entityId: doc._id,
    projectId: String(doc.projectId),
    before,
  });
  return ok(res, null, "Measurement archived");
}
