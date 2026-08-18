import type { Response } from 'express';
export const ok = (res: Response, data: unknown, message = 'Success', meta?: unknown) => res.json({success:true,message,data,...(meta?{meta}:{})});
export class AppError extends Error { constructor(public statusCode:number, message:string, public errors:unknown[]=[]){ super(message); } }
export const pageParams = (query: Record<string, unknown>) => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
  return {page, limit, skip:(page-1)*limit};
};
