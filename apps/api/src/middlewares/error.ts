import type { ErrorRequestHandler, RequestHandler } from "express";
import { AppError } from "../utils/api.js";
export const notFound: RequestHandler = (req, _res, next) =>
  next(new AppError(404, `Route ${req.originalUrl} not found`));
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const status = err instanceof AppError ? err.statusCode : 500;
  if (status === 500) console.error(err);
  res
    .status(status)
    .json({
      success: false,
      message: status === 500 ? "Something went wrong" : err.message,
      errors: err instanceof AppError ? err.errors : [],
    });
};
