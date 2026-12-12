import { NextFunction, Request, RequestHandler, Response } from "express";
import { ZodError } from "zod";

export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export const asyncHandler =
  (fn: (req: Request, res: Response) => Promise<void> | void): RequestHandler =>
  (req, res, next) => { Promise.resolve(fn(req, res)).catch(next); };

export function notFound(_req: Request, _res: Response, next: NextFunction) {
  next(new HttpError(404, "Route not found"));
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    const details = err.issues.map((i) => `${i.path.join(".") || "input"}: ${i.message}`);
    return res.status(400).json({ success: false, error: { message: "Invalid request", details } });
  }
  if (err instanceof HttpError) return res.status(err.status).json({ success: false, error: { message: err.message } });
  console.error(err);
  res.status(500).json({ success: false, error: { message: "Something went wrong on the server" } });
}

const hits = new Map<string, { count: number; reset: number }>();
export function rateLimit(max: number, windowMs: number): RequestHandler {
  return (req, _res, next) => {
    const key = req.ip ?? "unknown";
    const now = Date.now();
    const entry = hits.get(key);
    if (!entry || entry.reset < now) { hits.set(key, { count: 1, reset: now + windowMs }); return next(); }
    entry.count += 1;
    if (entry.count > max) return next(new HttpError(429, "Too many requests. Please wait a minute and try again."));
    next();
  };
}
