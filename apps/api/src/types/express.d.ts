import type { Types } from 'mongoose';
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        role: string;
        projectIds: string[];
        allProjects: boolean;
        projectAssignments: Array<{projectId:string;roles:string[];permissions:string[]}>;
      };
      auditContext?: { entityType?: string; entityId?: Types.ObjectId | string };
    }
  }
}
export {};
