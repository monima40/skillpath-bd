import { AdvisorInput, CompareData, DeadlinesData, Facets, ListParams, Opportunity, RecommendationResult } from "@/types/opportunity";

const BASE = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000").replace(/\/$/, "");

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 45_000); // free hosting can take a while to wake up
  try {
    const res = await fetch(`${BASE}/api${path}`, { ...init, signal: ctrl.signal, headers: { "Content-Type": "application/json", ...init?.headers } });
    const json = await res.json().catch(() => null);
    if (!res.ok || !json?.success) {
      const details: string[] | undefined = json?.error?.details;
      throw new Error(details?.length ? details.join(". ") : json?.error?.message ?? `Request failed (${res.status})`);
    }
    return json.data as T;
  } catch (e) {
    if ((e as Error).name === "AbortError") throw new Error("The server took too long to respond. Please try again.");
    if (e instanceof TypeError) throw new Error("Cannot reach the SkillPath BD API. Check that the backend is running and NEXT_PUBLIC_API_URL is correct.");
    throw e;
  } finally { clearTimeout(timer); }
}

export const api = {
  list: (p: ListParams = {}) => {
    const qs = new URLSearchParams(Object.entries(p).filter(([, v]) => v) as [string, string][]).toString();
    return request<Opportunity[]>(`/opportunities${qs ? `?${qs}` : ""}`);
  },
  get: (id: string) => request<Opportunity>(`/opportunities/${encodeURIComponent(id)}`),
  featured: () => request<Opportunity[]>("/opportunities/featured"),
  facets: () => request<Facets>("/categories"),
  deadlines: () => request<DeadlinesData>("/deadlines"),
  compare: (ids: string[]) => request<CompareData>("/compare", { method: "POST", body: JSON.stringify({ ids }) }),
  recommend: (i: AdvisorInput) =>
    request<RecommendationResult>("/recommendations", {
      method: "POST",
      body: JSON.stringify({
        education: i.education, skills: i.skills, careerGoal: i.careerGoal,
        interests: i.interests, currentLevel: i.currentLevel,
        category: i.category || undefined,
        budget: i.budget.trim() === "" ? null : Number(i.budget),
        hoursPerWeek: Number(i.hoursPerWeek),
      }),
    }),
};
