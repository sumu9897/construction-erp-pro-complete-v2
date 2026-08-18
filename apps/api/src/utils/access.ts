import type {Request} from 'express';import {AppError} from './api.js';
export function assertProjectAccess(req:Request,projectId:string){
  if(!req.user)throw new AppError(401,'Authentication required');
  const id=String(projectId);
  if(!req.user.allProjects&&!req.user.projectIds.includes(id)&&!req.user.projectAssignments.some(a=>a.projectId===id))throw new AppError(403,'You do not have access to this project');
}
