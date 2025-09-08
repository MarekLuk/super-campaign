import { NextFunction, Request, Response } from "express";

export class AppError extends Error {
  status: number;
  details?: unknown;
  constructor(message: string, status = 500, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export function errorHandler(
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  if (err?.status) {
    return res
      .status(err.status)
      .json({ error: err.message, details: err.details });
  }
  const message =
    typeof err?.message === "string" ? err.message : "Internal Server Error";
  return res.status(500).json({ error: message });
}
