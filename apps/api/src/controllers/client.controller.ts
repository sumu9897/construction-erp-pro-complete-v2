import type { Request, Response } from "express";
import { Client } from "../models/Client.js";
import { nextCode } from "../services/numbering.service.js";
import { pageParams, ok, AppError, stringParam } from "../utils/api.js";
import { audit } from "../services/audit.service.js";
import { pick } from "../utils/pick.js";
export async function listClients(req: Request, res: Response) {
  const { page, limit, skip } = pageParams(req.query);
  const filter: any = { isDeleted: false };
  if (req.query.status) filter.status = req.query.status;
  if (req.query.search) filter.$text = { $search: String(req.query.search) };
  const [data, total] = await Promise.all([
    Client.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Client.countDocuments(filter),
  ]);
  return ok(res, data, "Clients loaded", { page, limit, total });
}
export async function createClient(req: Request, res: Response) {
  const doc = await Client.create({
    ...req.body,
    clientCode: await nextCode("client"),
  });
  await audit(req, {
    action: "CREATE",
    entityType: "Client",
    entityId: doc._id,
    after: doc.toObject(),
  });
  return res
    .status(201)
    .json({ success: true, message: "Client created successfully", data: doc });
}
export async function getClient(req: Request, res: Response) {
  const doc = await Client.findOne({
    _id: stringParam(req, "id"),
    isDeleted: false,
  }).lean();
  if (!doc) throw new AppError(404, "Client not found");
  return ok(res, doc);
}
export async function updateClient(req: Request, res: Response) {
  const before = await Client.findById(stringParam(req, "id")).lean();
  if (!before) throw new AppError(404, "Client not found");
  const patch = pick(req.body, [
    "clientType",
    "companyName",
    "contactPerson",
    "phone",
    "email",
    "address",
    "city",
    "country",
    "nid",
    "tin",
    "bin",
    "tradeLicense",
    "bankInformation",
    "notes",
    "status",
  ]);
  const doc = await Client.findByIdAndUpdate(stringParam(req, "id"), patch, {
    new: true,
    runValidators: true,
  });
  await audit(req, {
    action: "UPDATE",
    entityType: "Client",
    entityId: stringParam(req, "id"),
    before,
    after: doc?.toObject(),
  });
  return ok(res, doc, "Client updated successfully");
}
export async function deleteClient(req: Request, res: Response) {
  const doc = await Client.findByIdAndUpdate(
    stringParam(req, "id"),
    { isDeleted: true, deletedAt: new Date(), deletedBy: req.user!.id },
    { new: true },
  );
  if (!doc) throw new AppError(404, "Client not found");
  await audit(req, {
    action: "SOFT_DELETE",
    entityType: "Client",
    entityId: doc._id,
  });
  return ok(res, null, "Client archived");
}
