import type { Request, Response } from 'express';
import mongoose from 'mongoose';
export const ok = (res: Response, data: unknown, message = 'Success', meta?: unknown) => res.json({success:true,message,data,...(meta?{meta}:{})});
export class AppError extends Error { constructor(public statusCode:number, message:string, public errors:unknown[]=[]){ super(message); } }
export const pageParams = (query: Record<string, unknown>) => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
  return {page, limit, skip:(page-1)*limit};
};


export const stringParam = (req: Request, name: string): string => {
  const value = req.params[name];
  if (typeof value !== 'string' || value.length === 0) {
    throw new AppError(400, `Invalid or missing route parameter: ${name}`);
  }
  return value;
};

export const objectIdParam = (req: Request, name: string): mongoose.Types.ObjectId => {
  const value = stringParam(req, name);
  if (!mongoose.isValidObjectId(value)) throw new AppError(400, `Invalid ${name}`);
  return new mongoose.Types.ObjectId(value);
};
