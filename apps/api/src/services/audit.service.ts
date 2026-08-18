import type { Request } from 'express';
import type { Types } from 'mongoose';
import { AuditLog } from '../models/AuditLog.js';
export async function audit(req:Request,input:{action:string;entityType:string;entityId?:Types.ObjectId|string;projectId?:Types.ObjectId|string;before?:unknown;after?:unknown;metadata?:unknown}){
  await AuditLog.create({...input,userId:req.user?.id,ip:req.ip,userAgent:req.get('user-agent')});
}
