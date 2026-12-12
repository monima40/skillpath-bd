import { FEATURED_IDS, opportunities } from "../data/opportunities";
import {
  CATEGORIES, DELIVERY_MODES, ENROLLMENT_STATUSES, OPPORTUNITY_TYPES, SKILL_LEVELS,
  DeadlineStatus, DurationUnit, Opportunity, OpportunityView,
} from "../types/opportunity";

const MS_DAY = 86_400_000;

/** Deadline status is only computed for valid dates; otherwise "not-announced". */
export function deadlineInfo(o: Opportunity, now = new Date()): { deadlineStatus: DeadlineStatus; daysLeft: number | null } {
  if (!o.applicationDeadline) return { deadlineStatus: "not-announced", daysLeft: null };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(o.applicationDeadline)) return { deadlineStatus: "not-announced", daysLeft: null };
  const end = Date.parse(`${o.applicationDeadline}T23:59:59Z`);
  if (Number.isNaN(end) || new Date(end).toISOString().slice(0, 10) !== o.applicationDeadline) {
    return { deadlineStatus: "not-announced", daysLeft: null };
  }
  const daysLeft = Math.ceil((end - now.getTime()) / MS_DAY) - 1;
  if (daysLeft < 0 || o.enrollmentStatus === "Closed") return { deadlineStatus: "closed", daysLeft: null };
  return { deadlineStatus: daysLeft <= 7 ? "closing-soon" : "open", daysLeft };
}

export const toView = (o: Opportunity): OpportunityView => ({ ...o, ...deadlineInfo(o) });
export const getAll = () => opportunities.map(toView);
export const getById = (id: string) => getAll().find((o) => o.id === id);
export const getFeatured = () => FEATURED_IDS.map(getById)
  .filter((o): o is OpportunityView => !!o && o.enrollmentStatus !== "Closed" && o.deadlineStatus !== "closed");

export interface ListFilters {
  q?: string; category?: string; provider?: string; type?: string; level?: string; mode?: string;
  price?: "free" | "under-2000" | "2000-10000" | "over-10000" | "not-announced";
  duration?: string; enrollmentStatus?: string;
  sort: "relevance" | "price-asc" | "price-desc" | "duration-asc" | "duration-desc" | "verified-newest" | "deadline" | "title";
}

function priceMatches(o: OpportunityView, band: ListFilters["price"]) {
  if (!band) return true;
  const price = o.discountedPrice ?? o.price;
  if (band === "not-announced") return price === null;
  if (price === null) return false;
  if (band === "free") return price === 0;
  if (band === "under-2000") return price > 0 && price < 2000;
  if (band === "2000-10000") return price >= 2000 && price <= 10000;
  return price > 10000;
}

function relevance(o: OpportunityView, tokens: string[]) {
  let s = 0;
  const title = o.title.toLowerCase(), prov = o.provider.toLowerCase(), cat = o.category.toLowerCase();
  const desc = `${o.description} ${o.overview ?? ""}`.toLowerCase();
  const skills = o.skills.map((k) => k.toLowerCase());
  for (const t of tokens) {
    if (title.includes(t)) s += 3;
    if (skills.some((k) => k.includes(t))) s += 2;
    if (prov.includes(t) || cat.includes(t)) s += 1;
    if (desc.includes(t)) s += 1;
  }
  return s;
}

export function listOpportunities(f: ListFilters): OpportunityView[] {
  const tokens = (f.q ?? "").toLowerCase().split(/\s+/).filter(Boolean);
  let items = getAll().filter((o) =>
    (!f.category || o.category === f.category) && (!f.provider || o.provider === f.provider) &&
    (!f.type || o.opportunityType === f.type) &&
    (!f.level || (f.level === "not-announced" ? o.skillLevel === null : o.skillLevel === f.level)) &&
    (!f.mode || (f.mode === "not-announced" ? o.deliveryMode === null : o.deliveryMode === f.mode)) &&
    (!f.duration || (f.duration === "not-announced" ? o.duration === null : o.duration === f.duration)) &&
    (!f.enrollmentStatus || o.enrollmentStatus === f.enrollmentStatus) && priceMatches(o, f.price));

  const scored = items.map((o) => ({ o, s: tokens.length ? relevance(o, tokens) : 0 }));
  if (tokens.length) items = scored.filter((x) => x.s > 0).map((x) => x.o);

  const byDeadline = (a: OpportunityView, b: OpportunityView) => {
    if (!a.applicationDeadline && !b.applicationDeadline) return 0;
    if (!a.applicationDeadline) return 1;
    if (!b.applicationDeadline) return -1;
    return a.applicationDeadline.localeCompare(b.applicationDeadline);
  };
  const currentPrice = (o: OpportunityView) => o.discountedPrice ?? o.price;
  const hoursByUnit: Record<DurationUnit, number> = { hours: 1, days: 24, weeks: 168, months: 720 };
  const durationKey = (o: OpportunityView) =>
    o.durationValue !== null && o.durationUnit ? o.durationValue * hoursByUnit[o.durationUnit] : null;
  const compareNullable = (a: number | null, b: number | null, descending = false) => {
    if (a === null) return b === null ? 0 : 1;
    if (b === null) return -1;
    return descending ? b - a : a - b;
  };
  switch (f.sort) {
    case "price-asc": items.sort((a, b) => compareNullable(currentPrice(a), currentPrice(b))); break;
    case "price-desc": items.sort((a, b) => compareNullable(currentPrice(a), currentPrice(b), true)); break;
    case "duration-asc": items.sort((a, b) => compareNullable(durationKey(a), durationKey(b))); break;
    case "duration-desc": items.sort((a, b) => compareNullable(durationKey(a), durationKey(b), true)); break;
    case "verified-newest": items.sort((a, b) => b.verifiedAt.localeCompare(a.verifiedAt)); break;
    case "deadline": items.sort(byDeadline); break;
    case "title": items.sort((a, b) => a.title.localeCompare(b.title)); break;
    default:
      if (tokens.length) { const m = new Map(scored.map((x) => [x.o.id, x.s])); items.sort((a, b) => (m.get(b.id) ?? 0) - (m.get(a.id) ?? 0)); }
  }
  return items;
}

export function getFacets() {
  const all = getAll();
  return {
    categories: CATEGORIES.map((name) => ({ name, count: all.filter((o) => o.category === name).length })),
    providers: [...new Set(all.map((o) => o.provider))].sort(),
    types: [...OPPORTUNITY_TYPES], levels: [...SKILL_LEVELS], modes: [...DELIVERY_MODES],
    durations: [...new Set(all.flatMap((o) => o.duration ? [o.duration] : []))].sort(),
    enrollmentStatuses: [...ENROLLMENT_STATUSES],
  };
}

export function getDeadlines() {
  const all = getAll();
  const byDate = (a: OpportunityView, b: OpportunityView) => (a.applicationDeadline ?? "").localeCompare(b.applicationDeadline ?? "");
  const closingSoon = all.filter((o) => o.deadlineStatus === "closing-soon").sort(byDate);
  const open = all.filter((o) => o.deadlineStatus === "open").sort(byDate);
  const closed = all.filter((o) => o.deadlineStatus === "closed").sort((a, b) => byDate(b, a));
  const notAnnounced = all.filter((o) => o.deadlineStatus === "not-announced");
  return { closingSoon, open, closed, notAnnounced, upcoming: [...closingSoon, ...open], generatedAt: new Date().toISOString() };
}

const COMPARE_FIELDS = [
  "provider", "price", "discountedPrice", "duration", "skillLevel", "outline",
  "certificateAvailable", "applicationDeadline", "learningOutcomes",
] as const;
export function compare(items: OpportunityView[]) {
  const differences = COMPARE_FIELDS.filter((k) => new Set(items.map((o) => JSON.stringify(o[k]))).size > 1);
  return { items, differences };
}
