import { Request, Response } from "express";
import { z } from "zod";
import { asyncHandler, HttpError } from "../middleware/errors";
import { CATEGORIES, DELIVERY_MODES, ENROLLMENT_STATUSES, OPPORTUNITY_TYPES, SKILL_LEVELS } from "../types/opportunity";
import { compare, getAll, getById, getDeadlines, getFacets, getFeatured, listOpportunities } from "../services/opportunityService";
import { recommend, recommendationSchema } from "../services/recommendationService";

const ok = <T>(res: Response, data: T, meta?: Record<string, unknown>) => res.json({ success: true, data, ...(meta ? { meta } : {}) });

const listQuery = z.object({
  q: z.string().trim().max(100).optional(),
  category: z.enum(CATEGORIES).optional(),
  provider: z.string().max(100).optional(),
  type: z.enum(OPPORTUNITY_TYPES).optional(),
  level: z.union([z.enum(SKILL_LEVELS), z.literal("not-announced")]).optional(),
  mode: z.union([z.enum(DELIVERY_MODES), z.literal("not-announced")]).optional(),
  price: z.enum(["free", "under-2000", "2000-10000", "over-10000", "not-announced"]).optional(),
  duration: z.string().max(80).optional(),
  enrollmentStatus: z.enum(ENROLLMENT_STATUSES).optional(),
  sort: z.enum(["relevance", "price-asc", "price-desc", "duration-asc", "duration-desc", "verified-newest", "deadline", "title"]).default("relevance"),
});

export const health = (_req: Request, res: Response) => ok(res, { status: "ok", time: new Date().toISOString() });

export const list = (req: Request, res: Response) => {
  const clean = Object.fromEntries(Object.entries(req.query).filter(([, v]) => typeof v === "string" && v !== ""));
  const items = listOpportunities(listQuery.parse(clean));
  ok(res, items, { total: items.length, catalogSize: getAll().length });
};

export const featured = (_req: Request, res: Response) => ok(res, getFeatured());
export const categories = (_req: Request, res: Response) => ok(res, getFacets());
export const deadlines = (_req: Request, res: Response) => ok(res, getDeadlines());

export const detail = (req: Request, res: Response) => {
  const item = getById(req.params.id);
  if (!item) throw new HttpError(404, `Course "${req.params.id}" was not found`);
  ok(res, item);
};

export const compareItems = (req: Request, res: Response) => {
  const { ids } = z.object({ ids: z.array(z.string()).min(2, "Select at least 2 opportunities").max(3, "You can compare up to 3 opportunities") }).parse(req.body);
  const items = [...new Set(ids)].map((id) => {
    const item = getById(id);
    if (!item) throw new HttpError(404, `Opportunity "${id}" was not found`);
    return item;
  });
  ok(res, compare(items));
};

export const recommendations = asyncHandler(async (req, res) => {
  ok(res, await recommend(recommendationSchema.parse(req.body)));
});
