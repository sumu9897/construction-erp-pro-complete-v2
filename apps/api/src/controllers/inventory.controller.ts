import type { Request, Response } from "express";
import mongoose from "mongoose";
import {
  Material,
  MaterialTransaction,
  Warehouse,
} from "../models/Inventory.js";
import { nextCode } from "../services/numbering.service.js";
import { postStockTransaction } from "../services/inventory.service.js";
import { audit } from "../services/audit.service.js";
import {
  ok,
  AppError,
  pageParams,
  stringParam,
  objectIdParam,
} from "../utils/api.js";
import { assertProjectAccess } from "../utils/access.js";

export async function listMaterials(req: Request, res: Response) {
  const { page, limit, skip } = pageParams(req.query);
  const filter: any = { isActive: true };
  if (req.query.search)
    filter.$or = [
      { name: new RegExp(String(req.query.search), "i") },
      { materialCode: new RegExp(String(req.query.search), "i") },
    ];
  const [data, total] = await Promise.all([
    Material.find(filter).sort({ name: 1 }).skip(skip).limit(limit).lean(),
    Material.countDocuments(filter),
  ]);
  return ok(res, data, "Materials loaded", { page, limit, total });
}
export async function createMaterial(req: Request, res: Response) {
  const doc = await Material.create({
    ...req.body,
    materialCode: await nextCode("material"),
  });
  await audit(req, {
    action: "CREATE",
    entityType: "Material",
    entityId: doc._id,
    after: doc.toObject(),
  });
  return res
    .status(201)
    .json({ success: true, message: "Material created", data: doc });
}
export async function updateMaterial(req: Request, res: Response) {
  const doc = await Material.findById(stringParam(req, "id"));
  if (!doc) throw new AppError(404, "Material not found");
  const before = doc.toObject();
  for (const key of ["name", "category", "unit", "reorderLevel", "isActive"])
    if (key in req.body) (doc as any)[key] = req.body[key];
  await doc.save();
  await audit(req, {
    action: "UPDATE",
    entityType: "Material",
    entityId: doc._id,
    before,
    after: doc.toObject(),
  });
  return ok(res, doc, "Material updated");
}
export async function deleteMaterial(req: Request, res: Response) {
  const doc = await Material.findById(stringParam(req, "id"));
  if (!doc) throw new AppError(404, "Material not found");
  const before = doc.toObject();
  doc.isActive = false;
  await doc.save();
  await audit(req, {
    action: "DEACTIVATE",
    entityType: "Material",
    entityId: doc._id,
    before,
    after: doc.toObject(),
  });
  return ok(
    res,
    null,
    "Material deactivated. Existing stock history remains immutable.",
  );
}

export async function listWarehouses(req: Request, res: Response) {
  const { page, limit, skip } = pageParams(req.query);
  const q: any = { isActive: true };
  if (req.query.projectId)
    q.$or = [{ projectId: req.query.projectId }, { type: "Central" }];
  const [data, total] = await Promise.all([
    Warehouse.find(q)
      .populate("projectId", "projectCode projectName")
      .sort({ type: 1, name: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Warehouse.countDocuments(q),
  ]);
  return ok(res, data, "Warehouses loaded", { page, limit, total });
}
export async function createWarehouse(req: Request, res: Response) {
  const doc = await Warehouse.create({
    ...req.body,
    warehouseCode: await nextCode("warehouse"),
  });
  await audit(req, {
    action: "CREATE",
    entityType: "Warehouse",
    entityId: doc._id,
    projectId: req.body.projectId,
    after: doc.toObject(),
  });
  return res
    .status(201)
    .json({ success: true, message: "Warehouse created", data: doc });
}
export async function updateWarehouse(req: Request, res: Response) {
  const doc = await Warehouse.findById(stringParam(req, "id"));
  if (!doc) throw new AppError(404, "Warehouse not found");
  const before = doc.toObject();
  for (const key of ["name", "type", "projectId", "location", "isActive"])
    if (key in req.body) (doc as any)[key] = req.body[key];
  await doc.save();
  await audit(req, {
    action: "UPDATE",
    entityType: "Warehouse",
    entityId: doc._id,
    projectId: doc.projectId ?? undefined,
    before,
    after: doc.toObject(),
  });
  return ok(res, doc, "Warehouse updated");
}
export async function deleteWarehouse(req: Request, res: Response) {
  const doc = await Warehouse.findById(stringParam(req, "id"));
  if (!doc) throw new AppError(404, "Warehouse not found");
  const before = doc.toObject();
  doc.isActive = false;
  await doc.save();
  await audit(req, {
    action: "DEACTIVATE",
    entityType: "Warehouse",
    entityId: doc._id,
    projectId: doc.projectId ?? undefined,
    before,
    after: doc.toObject(),
  });
  return ok(res, null, "Warehouse deactivated; stock history preserved");
}

export async function postTransaction(req: Request, res: Response) {
  try {
    const doc = await postStockTransaction(
      { ...req.body, projectId: stringParam(req, "projectId") },
      req.user!.id,
    );
    await audit(req, {
      action: "CREATE",
      entityType: "MaterialTransaction",
      entityId: doc._id,
      projectId: stringParam(req, "projectId"),
      after: doc.toObject(),
    });
    return res
      .status(201)
      .json({ success: true, message: "Stock transaction posted", data: doc });
  } catch (e: any) {
    throw new AppError(409, e.message || "Stock transaction failed");
  }
}
export async function listProjectTransactions(req: Request, res: Response) {
  const { page, limit, skip } = pageParams(req.query);
  const filter: any = { projectId: stringParam(req, "projectId") };
  const [data, total] = await Promise.all([
    MaterialTransaction.find(filter)
      .populate("materialId", "materialCode name unit")
      .populate("warehouseId", "warehouseCode name")
      .populate("createdBy", "name")
      .sort({ date: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    MaterialTransaction.countDocuments(filter),
  ]);
  return ok(res, data, "Material transactions loaded", { page, limit, total });
}
export async function reverseTransaction(req: Request, res: Response) {
  const original = await MaterialTransaction.findById(stringParam(req, "id"));
  if (!original) throw new AppError(404, "Transaction not found");
  if (original.projectId) assertProjectAccess(req, String(original.projectId));
  if (
    await MaterialTransaction.exists({
      referenceType: "Reversal",
      referenceId: original._id,
    })
  )
    throw new AppError(409, "Transaction already reversed");
  const opposite: Record<string, string> = {
    Opening: "Adjustment",
    Receive: "Issue",
    Return: "Issue",
    TransferIn: "TransferOut",
    Issue: "Return",
    Waste: "Return",
    TransferOut: "TransferIn",
    Adjustment: "Adjustment",
  };
  const type = opposite[original.type];
  const quantity =
    original.type === "Adjustment" ? -original.quantity : original.quantity;
  try {
    const reversal = await postStockTransaction(
      {
        materialId: original.materialId,
        warehouseId: original.warehouseId,
        projectId: original.projectId ?? undefined,
        type,
        quantity,
        unitCost: original.unitCost,
        date: new Date(),
        referenceType: "Reversal",
        referenceId: original._id,
        remarks: `Reversal of ${original.transactionCode}: ${req.body.reason || "Correction"}`,
      },
      req.user!.id,
    );
    await audit(req, {
      action: "REVERSE",
      entityType: "MaterialTransaction",
      entityId: original._id,
      projectId: original.projectId ?? undefined,
      after: { reversalId: reversal._id, reason: req.body.reason },
    });
    return ok(
      res,
      reversal,
      "Stock transaction reversed with an immutable counter-entry",
    );
  } catch (e: any) {
    throw new AppError(409, e.message || "Unable to reverse transaction");
  }
}
export async function projectStock(req: Request, res: Response) {
  const projectId = objectIdParam(req, "projectId");
  const rows = await MaterialTransaction.aggregate([
    { $match: { projectId } },
    {
      $group: {
        _id: { warehouseId: "$warehouseId", materialId: "$materialId" },
        balance: {
          $sum: {
            $switch: {
              branches: [
                {
                  case: {
                    $in: [
                      "$type",
                      ["Opening", "Receive", "Return", "TransferIn"],
                    ],
                  },
                  then: "$quantity",
                },
                {
                  case: { $in: ["$type", ["Issue", "Waste", "TransferOut"]] },
                  then: { $multiply: ["$quantity", -1] },
                },
                { case: { $eq: ["$type", "Adjustment"] }, then: "$quantity" },
              ],
              default: 0,
            },
          },
        },
      },
    },
    {
      $lookup: {
        from: "materials",
        localField: "_id.materialId",
        foreignField: "_id",
        as: "material",
      },
    },
    {
      $lookup: {
        from: "warehouses",
        localField: "_id.warehouseId",
        foreignField: "_id",
        as: "warehouse",
      },
    },
    {
      $project: {
        _id: 0,
        balance: 1,
        material: { $first: "$material" },
        warehouse: { $first: "$warehouse" },
      },
    },
  ]);
  return ok(res, rows);
}
