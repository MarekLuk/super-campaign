import { NextFunction, Request, Response } from "express";
import { ZodSchema } from "zod";
import { AppError } from "./errorHandler";

export function validate<T>(schema: ZodSchema<T>) {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      (req as any).parsed = schema.parse(req.body);
      next();
    } catch (e: any) {
      next(new AppError(e.message, 400, e.errors ?? undefined));
    }
  };
}
