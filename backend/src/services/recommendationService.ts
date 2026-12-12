import { z } from "zod";
import { CATEGORIES, Category, OpportunityView, SKILL_LEVELS } from "../types/opportunity";
import { getAll } from "./opportunityService";

export const recommendationSchema = z.object({
  education: z.string().trim().min(1, "Education level is required").max(100),
  skills: z.union([z.string(), z.array(z.string())]).default("")
    .transform((v) => (Array.isArray(v) ? v : v.split(",")).map((s) => s.trim()).filter(Boolean).slice(0, 20)),
  interests: z.string().trim().max(400).default(""),
  currentLevel: z.enum(SKILL_LEVELS).default("Beginner"),
  careerGoal: z.string().trim().min(2, "Career goal is required").max(120),
  category: z.enum(CATEGORIES).optional(),
  budget: z.number().min(0).max(1_000_000).nullable().optional(),
  hoursPerWeek: z.number().min(1, "Study time must be at least 1 hour").max(80),
});
export type RecommendationInput = z.infer<typeof recommendationSchema>;

interface GoalProfile { triggers: string[]; categories: Category[]; keywords: string[] }
const GOALS: GoalProfile[] = [
  { triggers: ["frontend", "front-end", "front end", "web", "react", "full stack", "fullstack", "backend"], categories: ["Web Development"], keywords: ["html", "css", "javascript", "react", "next.js", "typescript", "tailwind", "responsive"] },
  { triggers: ["software", "programmer", "coding"], categories: ["Programming & Software Development"], keywords: ["python", "javascript", "algorithms", "data structures", "problem solving"] },
  { triggers: ["app developer", "mobile", "android", "ios"], categories: ["App Development"], keywords: ["android", "kotlin", "flutter", "react native", "mobile app"] },
  { triggers: ["competitive programming", "programming contest", "problem solving"], categories: ["Competitive Programming"], keywords: ["algorithms", "data structures", "problem solving", "contest"] },
  { triggers: ["ai", "machine learning", "ml", "deep learning"], categories: ["Artificial Intelligence & Machine Learning"], keywords: ["python", "machine learning", "neural networks", "statistics", "applied ai", "llms", "rag", "ai agents"] },
  { triggers: ["data", "analyst", "analytics"], categories: ["Data Science & Data Analytics", "Data Analysis for Research"], keywords: ["python", "sql", "pandas", "statistics", "data visualization", "spss", "r"] },
  { triggers: ["design", "ux", "ui", "figma", "product design", "graphic"], categories: ["UI/UX & Graphic Design"], keywords: ["figma", "ui design", "user research", "prototyping", "wireframing", "graphic design"] },
  { triggers: ["security", "cyber", "hacker", "pentest"], categories: ["Cybersecurity"], keywords: ["networking", "linux", "web security", "security fundamentals"] },
  { triggers: ["blockchain", "web3", "smart contract"], categories: ["Blockchain & Web3"], keywords: ["blockchain", "web3", "solidity", "smart contract"] },
  { triggers: ["cloud", "devops", "sre"], categories: ["Cloud Computing & DevOps"], keywords: ["cloud", "aws", "azure", "docker", "kubernetes", "ci/cd"] },
  { triggers: ["database", "sql", "data engineer"], categories: ["Database Management"], keywords: ["sql", "database", "mysql", "postgresql", "mongodb"] },
  { triggers: ["network", "it support", "system administrator"], categories: ["Networking & IT Support"], keywords: ["networking", "linux", "troubleshooting", "it support"] },
  { triggers: ["marketing", "seo", "social media", "content"], categories: ["Digital Marketing"], keywords: ["seo", "social media marketing", "content strategy"] },
  { triggers: ["freelance", "freelancer", "professional skills"], categories: ["Freelancing & Professional Skills"], keywords: ["freelancing", "client communication", "portfolio", "professional skills"] },
  { triggers: ["ielts", "english test"], categories: ["IELTS Preparation"], keywords: ["ielts", "listening", "reading", "writing", "speaking"] },
  { triggers: ["research methods", "research methodology", "researcher"], categories: ["Research Methodology"], keywords: ["research design", "methodology", "literature review"] },
  { triggers: ["academic writing", "scientific writing", "paper writing"], categories: ["Academic & Scientific Writing"], keywords: ["academic writing", "scientific writing", "research paper", "publication"] },
];

const matchesTrigger = (text: string, t: string) => new RegExp(`(^|[^a-z])${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z]|$)`).test(text);
const levelIdx = (l: string | null) => l ? SKILL_LEVELS.indexOf(l as (typeof SKILL_LEVELS)[number]) : SKILL_LEVELS.length;
const taka = (n: number) => `৳${n.toLocaleString("en-US")}`;
const weeksFor = (o: OpportunityView, hrs: number) =>
  o.estimatedHours ? Math.ceil(o.estimatedHours / hrs) : o.durationWeeks ?? (o.durationUnit === "weeks" ? o.durationValue : null);

export interface Match { opportunity: OpportunityView; score: number; reasons: string[]; aiReason?: string }

export function scoreOpportunities(input: RecommendationInput) {
  const goalText = `${input.careerGoal} ${input.interests}`.toLowerCase();
  let goals = GOALS.filter((g) => g.triggers.some((t) => matchesTrigger(goalText, t)));
  const goalCats = new Set(goals.flatMap((g) => g.categories));
  const goalKeywords = new Set(goals.flatMap((g) => g.keywords));
  const known = new Set(input.skills.map((s) => s.toLowerCase()));
  const targetLevel = input.currentLevel;
  const hidden: string[] = [];

  const matches: Match[] = [];
  for (const o of getAll()) {
    if (o.enrollmentStatus === "Closed" || o.deadlineStatus === "closed") continue;
    let score = 0; const reasons: string[] = [];
    const relevant = input.category
      ? input.category === o.category
      : goalCats.has(o.category) || o.skills.some((skill) => goalKeywords.has(skill.toLowerCase()));
    if (!relevant) continue;
    if (input.category === o.category) { score += 4; reasons.push(`Matches your preferred category: ${o.category}`); }
    if (goalCats.has(o.category)) { score += 3; reasons.push(`Supports your goal: ${input.careerGoal}`); }
    const skillsLc = o.skills.map((s) => s.toLowerCase());
    const hits = skillsLc.filter((s) => goalKeywords.has(s));
    if (hits.length) { score += Math.min(hits.length, 3) * 1.5; reasons.push(`Covers goal-related skills: ${o.skills.filter((s) => goalKeywords.has(s.toLowerCase())).slice(0, 3).join(", ")}`); }
    const fresh = o.skills.filter((s) => !known.has(s.toLowerCase()));
    if (fresh.length && fresh.length < o.skills.length) { score += 1; reasons.push(`Builds on what you know and adds: ${fresh.slice(0, 3).join(", ")}`); }
    else if (!fresh.length) { score -= 1; reasons.push("You already list all of its skills"); }
    if (o.skillLevel === targetLevel) { score += 2; reasons.push(`${o.skillLevel} level suits your current skills`); }
    else if (o.skillLevel !== null && Math.abs(levelIdx(o.skillLevel) - levelIdx(targetLevel)) === 1) score += 0.5;
    else if (o.skillLevel !== null && levelIdx(o.skillLevel) > levelIdx(targetLevel)) score -= 2;

    const courseFee = o.discountedPrice ?? o.price;
    if (courseFee === null) reasons.push("Fee not announced; check the official course page");
    else if (input.budget != null && courseFee > input.budget) { if (score >= 3) hidden.push(o.title); continue; }
    else if (courseFee === 0) { score += 1.5; reasons.push("Free"); }
    else if (input.budget != null) { score += 1; reasons.push(`Fits your budget (${taka(courseFee)} of ${taka(input.budget)})`); }

    const weeks = weeksFor(o, input.hoursPerWeek);
    if (weeks) reasons.push(`About ${weeks} week${weeks === 1 ? "" : "s"} at ${input.hoursPerWeek} hrs/week`);
    if (o.deadlineStatus === "closing-soon") { score += 1; reasons.push(`Closes in ${o.daysLeft} day${o.daysLeft === 1 ? "" : "s"}`); }
    if (score >= 3) matches.push({ opportunity: o, score: Math.round(score * 10) / 10, reasons });
  }
  matches.sort((a, b) => b.score - a.score);
  return { matches: matches.slice(0, 8), hidden, targetLevel };
}

function buildPlan(matches: Match[], hrs: number) {
  const ordered = [...matches].sort((a, b) => levelIdx(a.opportunity.skillLevel) - levelIdx(b.opportunity.skillLevel) || b.score - a.score).slice(0, 4);
  const phases = ["Foundation", "Build", "Advance", "Apply"];
  const sequence = ordered.map((m, i) => ({
    phase: phases[i], id: m.opportunity.id, title: m.opportunity.title, level: m.opportunity.skillLevel ?? "Not announced",
  }));
  const steps = ordered.map((m) => ({ id: m.opportunity.id, title: m.opportunity.title, weeks: weeksFor(m.opportunity, hrs) }));
  const known = steps.filter((s) => s.weeks != null);
  const totalWeeks = known.length ? known.reduce((n, s) => n + (s.weeks as number), 0) : null;
  const assumption = `Assumes you study ${hrs} hours per week and complete the steps one after another. Self-paced courses use their listed study hours; others use their listed duration.${known.length < steps.length ? " Steps without a listed duration are not counted." : ""}`;
  return { sequence, timeline: { steps, totalWeeks, assumption } };
}

const llmSchema = z.object({ summary: z.string().max(600), nextAction: z.string().max(400), picks: z.array(z.object({ id: z.string(), reason: z.string().max(400) })).max(5) });

async function llmRefine(input: RecommendationInput, candidates: Match[]) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key || !candidates.length) return null;
  try {
    const catalog = candidates.map((m) => ({
      id: m.opportunity.id, title: m.opportunity.title, provider: m.opportunity.provider,
      level: m.opportunity.skillLevel, price: m.opportunity.discountedPrice ?? m.opportunity.price,
      skills: m.opportunity.skills, duration: m.opportunity.duration,
    }));
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      signal: AbortSignal.timeout(8000),
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({
        model: process.env.LLM_MODEL || "claude-sonnet-4-5",
        max_tokens: 900,
        system: "You are a learning advisor for Bangladeshi students. Choose 2 to 4 verified courses ONLY from the provided Bangladeshi course candidates, using their exact ids. Never invent courses, providers, prices, dates or links. Reply with ONLY JSON: {\"summary\": string, \"nextAction\": string, \"picks\": [{\"id\": string, \"reason\": string}]}. Keep reasons under 40 words and grounded in the candidate data.",
        messages: [{ role: "user", content: JSON.stringify({ student: input, candidates: catalog }) }],
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { content?: { type: string; text?: string }[] };
    const text = (data.content ?? []).map((c) => c.text ?? "").join("").replace(/```json|```/g, "").trim();
    return llmSchema.parse(JSON.parse(text));
  } catch (err) {
    console.warn("LLM recommendation failed, using rule-based fallback:", (err as Error).message);
    return null;
  }
}

export async function recommend(input: RecommendationInput) {
  const { matches: candidates, hidden, targetLevel } = scoreOpportunities(input);
  const notes: string[] = [];
  if (hidden.length) notes.push(`${hidden.length} relevant option${hidden.length === 1 ? " was" : "s were"} hidden because the price is above your budget.`);
  if (!candidates.length) {
    return { method: "rules" as const, summary: "No open opportunities in the current catalog matched these inputs. Try a different goal, category or a higher budget.", matches: [], sequence: [], timeline: { steps: [], totalWeeks: null, assumption: "" }, nextAction: "Browse the full catalog in Explore.", notes };
  }

  const llm = await llmRefine(input, candidates);
  let matches = candidates.slice(0, 5);
  let method: "rules" | "llm" = "rules";
  let summary = `We matched verified Bangladeshi courses against your interests, goal, skill level, budget and study time, and picked the closest ${Math.min(candidates.length, 5)} matches.`;
  let nextAction = "";
  if (llm) {
    const picked: Match[] = [];
    for (const p of llm.picks) { const m = candidates.find((c) => c.opportunity.id === p.id); if (m) picked.push({ ...m, aiReason: p.reason }); }
    if (picked.length) { matches = picked; method = "llm"; summary = llm.summary; nextAction = llm.nextAction; }
  }
  const plan = buildPlan(matches, input.hoursPerWeek);
  if (!nextAction) {
    const first = matches.find((m) => m.opportunity.id === plan.sequence[0]?.id) ?? matches[0];
    const o = first.opportunity;
    nextAction = o.deadlineStatus === "closing-soon"
      ? `Start with "${o.title}" now: it closes in ${o.daysLeft} day${o.daysLeft === 1 ? "" : "s"}.`
      : `Start with "${o.title}" (${o.skillLevel}) and open its details to confirm current dates and fees with the provider.`;
  }
  return { method, summary, matches, ...plan, nextAction, notes };
}
