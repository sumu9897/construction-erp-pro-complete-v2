import type { RequestHandler } from "express";
import type { ZodTypeAny } from "zod";
import { AppError } from "../utils/api.js";
export const validate =
  (schema: ZodTypeAny): RequestHandler =>
  (req, _res, next) => {
    const parsed = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query,
    });
    if (!parsed.success)
      return next(new AppError(422, "Validation failed", parsed.error.issues));
    Object.assign(req, parsed.data);
    next();
  };
