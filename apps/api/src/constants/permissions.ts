export const ROLES = ['Super Admin','Admin','Project Manager','Site Engineer','Site Supervisor','Accountant','Store Manager','Purchase Manager','HR','Viewer'] as const;
export type Role = typeof ROLES[number];

export const permissions: Record<Role, string[]> = {
  'Super Admin': ['*'],
  'Admin': ['*'],
  'Project Manager': ['client:read','project:read','project:update','project:team','work:*','boq:*','measurement:*','bill:read','expense:read','material:read','report:read','document:*','labor:read','subcontractor:read'],
  'Site Engineer': ['project:read','work:*','measurement:*','material:read','document:create','document:read'],
  'Site Supervisor': ['project:read','work:create','work:read','material:read','document:create','document:read','labor:read'],
  'Accountant': ['client:read','project:read','bill:*','payment:*','expense:*','report:read','advance:*','retention:*','document:read','subcontractor:*'],
  'Store Manager': ['project:read','material:*','warehouse:*','purchase:read'],
  'Purchase Manager': ['project:read','material:read','warehouse:read','purchase:*','supplier:*'],
  'HR': ['project:read','labor:*','user:read','subcontractor:read'],
  'Viewer': ['project:read','report:read','document:read']
};

export function hasPermission(role: string, permission: string) {
  const list = permissions[role as Role] ?? [];
  if (list.includes('*') || list.includes(permission)) return true;
  const [group] = permission.split(':');
  return list.includes(`${group}:*`);
}

export function rolesHavePermission(roles: string[], permission: string, extraPermissions: string[] = []) {
  if (extraPermissions.includes('*') || extraPermissions.includes(permission)) return true;
  const [group] = permission.split(':');
  if (extraPermissions.includes(`${group}:*`)) return true;
  return roles.some(role => hasPermission(role, permission));
}
