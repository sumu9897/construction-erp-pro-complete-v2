import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { User } from "../models/User.js";
import { Notification } from "../models/Notification.js";
import { Organization } from "../models/Organization.js";
import { ActivityTemplate } from "../models/ActivityTemplate.js";
import { Project } from "../models/Project.js";
import { AppError, ok, pageParams, stringParam } from "../utils/api.js";
import { audit } from "../services/audit.service.js";
import { pick } from "../utils/pick.js";
import { ROLES } from "../constants/permissions.js";

const ACCESS_STATUSES = ["Pending", "Approved", "Rejected", "Suspended"] as const;

const normalizeAssignments = (value: any[]) =>
  Array.isArray(value)
    ? value.map((a) => ({
        projectId: a.projectId,
        roles: Array.from(
          new Set(
            (a.roles ?? []).filter((r: string) => ROLES.includes(r as any)),
          ),
        ),
        permissions: Array.from(new Set(a.permissions ?? [])),
      }))
    : [];
export async function listUsers(req: Request, res: Response) {
  const { page, limit, skip } = pageParams(req.query);
  const filter: any = {};
  if (req.query.search)
    filter.$or = [
      { name: new RegExp(String(req.query.search), "i") },
      { email: new RegExp(String(req.query.search), "i") },
    ];
  const [data, total] = await Promise.all([
    User.find(filter)
      .select("-passwordHash -refreshTokenHash -passwordResetTokenHash")
      .populate("projectAssignments.projectId", "projectCode projectName")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ]);
  return ok(res, data, "Users loaded", { page, limit, total });
}
export async function getUser(req: Request, res: Response) {
  const doc = await User.findById(stringParam(req, "id"))
    .select("-passwordHash -refreshTokenHash -passwordResetTokenHash")
    .populate("projectAssignments.projectId", "projectCode projectName")
    .lean();
  if (!doc) throw new AppError(404, "User not found");
  return ok(res, doc);
}
export async function createUser(req: Request, res: Response) {
  if (String(req.body.password || "").length < 10)
    throw new AppError(422, "Password must be at least 10 characters");
  const email = String(req.body.email).trim().toLowerCase();
  if (await User.exists({ email }))
    throw new AppError(409, "Email already exists");
  if (!ROLES.includes(req.body.role)) throw new AppError(422, "Invalid organization role");
  if (req.body.accessStatus && !ACCESS_STATUSES.includes(req.body.accessStatus))
    throw new AppError(422, "Invalid access status");
  const assignments = normalizeAssignments(req.body.projectAssignments ?? []);
  const passwordHash = await bcrypt.hash(req.body.password, 12);
  const doc = await User.create({
    name: req.body.name,
    email,
    passwordHash,
    role: req.body.role,
    accessStatus: req.body.accessStatus ?? "Approved",
    profession: req.body.profession,
    department: req.body.department,
    phone: req.body.phone,
    contribution: req.body.contribution,
    allProjects: Boolean(req.body.allProjects),
    projectIds: assignments.map((a) => a.projectId),
    projectAssignments: assignments,
    isActive: req.body.isActive !== false,
  });
  await audit(req, {
    action: "CREATE",
    entityType: "User",
    entityId: doc._id,
    after: {
      name: doc.name,
      email: doc.email,
      role: doc.role,
      accessStatus: doc.accessStatus,
      profession: doc.profession,
      department: doc.department,
      phone: doc.phone,
      contribution: doc.contribution,
      allProjects: doc.allProjects,
      projectAssignments: doc.projectAssignments,
    },
  });
  return res
    .status(201)
    .json({ success: true, message: "User created", data: doc });
}
export async function updateUser(req: Request, res: Response) {
  const doc: any = await User.findById(stringParam(req, "id")).select(
    "+refreshTokenHash",
  );
  if (!doc) throw new AppError(404, "User not found");
  if (req.body.role && !ROLES.includes(req.body.role))
    throw new AppError(422, "Invalid organization role");
  if (req.body.accessStatus && !ACCESS_STATUSES.includes(req.body.accessStatus))
    throw new AppError(422, "Invalid access status");
  const isSelf = String(doc._id) === req.user!.id;
  if (isSelf && req.body.accessStatus && req.body.accessStatus !== "Approved")
    throw new AppError(409, "You cannot restrict your own account access");
  if (isSelf && req.body.isActive === false)
    throw new AppError(409, "You cannot deactivate your own account");
  const previousAccessStatus = doc.accessStatus ?? "Approved";
  const before = {
    name: doc.name,
    email: doc.email,
    role: doc.role,
    accessStatus: doc.accessStatus,
    profession: doc.profession,
    department: doc.department,
    phone: doc.phone,
    contribution: doc.contribution,
    allProjects: doc.allProjects,
    projectAssignments: doc.projectAssignments,
    isActive: doc.isActive,
  };
  if (
    req.body.email &&
    String(req.body.email).toLowerCase() !== doc.email &&
    (await User.exists({
      email: String(req.body.email).toLowerCase(),
      _id: { $ne: doc._id },
    }))
  )
    throw new AppError(409, "Email already exists");
  for (const key of [
    "name",
    "email",
    "role",
    "accessStatus",
    "profession",
    "department",
    "phone",
    "contribution",
    "allProjects",
    "isActive",
  ])
    if (key in req.body)
      doc[key] =
        key === "email"
          ? String(req.body[key]).trim().toLowerCase()
          : req.body[key];
  if (req.body.projectAssignments) {
    const assignments = normalizeAssignments(req.body.projectAssignments);
    doc.projectAssignments = assignments;
    doc.projectIds = assignments.map((a) => a.projectId);
  }
  if (req.body.password) {
    doc.passwordHash = await bcrypt.hash(req.body.password, 12);
    doc.passwordChangedAt = new Date();
    doc.refreshTokenHash = undefined;
  }
  await doc.save();
  await audit(req, {
    action: "UPDATE",
    entityType: "User",
    entityId: doc._id,
    before,
    after: {
      name: doc.name,
      email: doc.email,
      role: doc.role,
      accessStatus: doc.accessStatus,
      profession: doc.profession,
      department: doc.department,
      phone: doc.phone,
      contribution: doc.contribution,
      allProjects: doc.allProjects,
      projectAssignments: doc.projectAssignments,
      isActive: doc.isActive,
    },
  });
  if (req.body.accessStatus && req.body.accessStatus !== previousAccessStatus) {
    const messages: Record<string, string> = {
      Approved: `Your ERP access has been approved with the ${doc.role} role.`,
      Rejected: "Your ERP access request was not approved. Contact an administrator if you need clarification.",
      Suspended: "Your ERP access has been suspended. Contact an administrator for assistance.",
      Pending: "Your ERP access is pending administrator review.",
    };
    await Notification.create({
      userId: doc._id,
      category: "Access",
      title: `Account access: ${req.body.accessStatus}`,
      message: messages[req.body.accessStatus],
      entityType: "User",
      entityId: doc._id,
    });
  }
  return ok(res, doc, "User updated");
}
export async function deleteUser(req: Request, res: Response) {
  if (stringParam(req, "id") === req.user!.id)
    throw new AppError(409, "You cannot deactivate your own account");
  const doc = await User.findById(stringParam(req, "id"));
  if (!doc) throw new AppError(404, "User not found");
  const before = { isActive: doc.isActive };
  doc.isActive = false;
  doc.refreshTokenHash = undefined;
  await doc.save();
  await audit(req, {
    action: "DEACTIVATE",
    entityType: "User",
    entityId: doc._id,
    before,
    after: { isActive: false },
  });
  return ok(res, null, "User deactivated");
}
export async function adminResetPassword(req: Request, res: Response) {
  if (String(req.body.password || "").length < 10)
    throw new AppError(422, "Password must be at least 10 characters");
  const doc: any = await User.findById(stringParam(req, "id")).select(
    "+refreshTokenHash",
  );
  if (!doc) throw new AppError(404, "User not found");
  doc.passwordHash = await bcrypt.hash(req.body.password, 12);
  doc.passwordChangedAt = new Date();
  doc.refreshTokenHash = undefined;
  doc.failedLoginAttempts = 0;
  doc.lockUntil = undefined;
  await doc.save();
  await audit(req, {
    action: "ADMIN_PASSWORD_RESET",
    entityType: "User",
    entityId: doc._id,
  });
  return ok(res, null, "Password reset successfully");
}

export async function getProjectTeam(req: Request, res: Response) {
  const project = await Project.findById(stringParam(req, "projectId")).lean();
  if (!project) throw new AppError(404, "Project not found");
  const users = await User.find({
    isActive: true,
    $and: [
      { $or: [{ accessStatus: "Approved" }, { accessStatus: { $exists: false } }] },
      {
        $or: [
          { allProjects: true },
          { projectIds: project._id },
          { "projectAssignments.projectId": project._id },
        ],
      },
    ],
  })
    .select("name email role allProjects projectIds projectAssignments")
    .lean();
  const data = users.map((u: any) => {
    const a = (u.projectAssignments ?? []).find(
      (x: any) => String(x.projectId) === String(project._id),
    );
    return {
      ...u,
      projectRoles: a?.roles ?? (u.allProjects ? [u.role] : []),
      projectPermissions: a?.permissions ?? [],
      assignmentMode: u.allProjects
        ? "Organization-wide"
        : "Project assignment",
    };
  });
  return ok(res, data, "Project team loaded");
}
export async function upsertProjectTeamMember(req: Request, res: Response) {
  const [project, user]: any[] = await Promise.all([
    Project.findById(stringParam(req, "projectId")),
    User.findById(stringParam(req, "userId")),
  ]);
  if (!project || !user) throw new AppError(404, "Project or user not found");
  if (user.accessStatus && user.accessStatus !== "Approved")
    throw new AppError(409, "Approve the user account before assigning project access");
  const roles = Array.from(
    new Set(
      (req.body.roles ?? []).filter((r: string) => ROLES.includes(r as any)),
    ),
  );
  if (!roles.length)
    throw new AppError(422, "At least one valid project role is required");
  const permissions = Array.from(new Set(req.body.permissions ?? []));
  const current = (user.projectAssignments ?? []).findIndex(
    (a: any) => String(a.projectId) === String(project._id),
  );
  if (current >= 0) {
    user.projectAssignments[current].roles = roles;
    user.projectAssignments[current].permissions = permissions;
  } else
    user.projectAssignments.push({
      projectId: project._id,
      roles,
      permissions,
    });
  if (!user.projectIds.some((id: any) => String(id) === String(project._id)))
    user.projectIds.push(project._id);
  await user.save();
  await audit(req, {
    action: "PROJECT_ROLE_ASSIGN",
    entityType: "User",
    entityId: user._id,
    projectId: project._id,
    after: { roles, permissions },
  });
  return ok(
    res,
    { userId: user._id, projectId: project._id, roles, permissions },
    "Project roles updated",
  );
}
export async function removeProjectTeamMember(req: Request, res: Response) {
  const user: any = await User.findById(stringParam(req, "userId"));
  if (!user) throw new AppError(404, "User not found");
  const projectId = stringParam(req, "projectId");
  user.projectAssignments = (user.projectAssignments ?? []).filter(
    (a: any) => String(a.projectId) !== projectId,
  );
  user.projectIds = (user.projectIds ?? []).filter(
    (id: any) => String(id) !== projectId,
  );
  await user.save();
  await audit(req, {
    action: "PROJECT_ROLE_REMOVE",
    entityType: "User",
    entityId: user._id,
    projectId,
  });
  return ok(res, null, "Project assignment removed");
}

export async function getOrganization(_req: Request, res: Response) {
  return ok(res, await Organization.findOne().lean());
}
export async function updateOrganization(req: Request, res: Response) {
  const before = await Organization.findOne().lean();
  const patch = pick(req.body, [
    "name",
    "code",
    "logoUrl",
    "address",
    "phone",
    "email",
    "website",
    "currency",
    "timezone",
    "numbering",
    "vatConfiguration",
    "taxConfiguration",
    "retentionDefault",
    "advanceDefault",
  ]);
  const doc = await Organization.findOneAndUpdate(
    {},
    { $set: patch },
    { new: true, upsert: true, setDefaultsOnInsert: true },
  );
  await audit(req, {
    action: "UPDATE",
    entityType: "Organization",
    entityId: doc._id,
    before,
    after: doc.toObject(),
  });
  return ok(res, doc, "Organization settings updated");
}
export async function listActivityTemplates(_req: Request, res: Response) {
  return ok(
    res,
    await ActivityTemplate.find({ isActive: true })
      .sort({ sequence: 1 })
      .lean(),
  );
}
export async function createActivityTemplate(req: Request, res: Response) {
  const doc = await ActivityTemplate.create(req.body);
  await audit(req, {
    action: "CREATE",
    entityType: "ActivityTemplate",
    entityId: doc._id,
    after: doc.toObject(),
  });
  return res
    .status(201)
    .json({ success: true, message: "Activity template created", data: doc });
}
export async function updateActivityTemplate(req: Request, res: Response) {
  const doc = await ActivityTemplate.findById(stringParam(req, "id"));
  if (!doc) throw new AppError(404, "Activity template not found");
  const before = doc.toObject();
  Object.assign(
    doc,
    pick(req.body, [
      "name",
      "category",
      "defaultUnit",
      "defaultDurationDays",
      "sequence",
      "dependencies",
      "isActive",
    ]),
  );
  await doc.save();
  await audit(req, {
    action: "UPDATE",
    entityType: "ActivityTemplate",
    entityId: doc._id,
    before,
    after: doc.toObject(),
  });
  return ok(res, doc, "Activity template updated");
}
export async function deleteActivityTemplate(req: Request, res: Response) {
  const doc = await ActivityTemplate.findById(stringParam(req, "id"));
  if (!doc) throw new AppError(404, "Activity template not found");
  const before = doc.toObject();
  doc.isActive = false;
  await doc.save();
  await audit(req, {
    action: "DEACTIVATE",
    entityType: "ActivityTemplate",
    entityId: doc._id,
    before,
    after: doc.toObject(),
  });
  return ok(res, null, "Activity template deactivated");
}
