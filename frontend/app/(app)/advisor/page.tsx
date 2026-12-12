"use client";
import Link from "next/link";
import { useState } from "react";
import { Bot, ListChecks, Loader2, Sparkles, Timer } from "lucide-react";
import { DEFAULT_PREFS, useUserState } from "@/components/UserStateProvider";
import { Badge, ErrorState, PageHeader, btn } from "@/components/ui";
import { api } from "@/lib/api";
import { CATEGORY_NAMES } from "@/lib/categories";
import { formatPrice } from "@/lib/format";
import { AdvisorInput, RecommendationResult } from "@/types/opportunity";

const LEVELS = ["High school / HSC", "Diploma", "Undergraduate student", "Fresh graduate", "Postgraduate", "Working professional"];
const EXAMPLE: AdvisorInput = {
  education: "Undergraduate student", skills: "HTML, CSS, JavaScript", interests: "building websites, React",
  currentLevel: "Intermediate", careerGoal: "Frontend Developer", category: "Web Development", budget: "2000", hoursPerWeek: "10",
};
const field = "field-control";

export default function AdvisorPage() {
  const { prefs, setPrefs, ready } = useUserState();
  const [result, setResult] = useState<RecommendationResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<AdvisorInput | null>(null);
  const v = form ?? { ...DEFAULT_PREFS, ...(ready ? prefs : {}) };
  const set = (k: keyof AdvisorInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm({ ...v, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null);
    try { setPrefs(v); setResult(await api.recommend(v)); }
    catch (err) { setError((err as Error).message); setResult(null); }
    finally { setBusy(false); }
  }

  return (
    <>
      <PageHeader title="AI Learning Advisor" description="Share your interests, current level and goals. Recommendations are chosen only from verified courses by Bangladeshi providers." />
      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <form onSubmit={submit} className="h-fit space-y-4 rounded-2xl border border-border bg-white p-5 shadow-card sm:p-6">
          <div><label htmlFor="edu" className="mb-1 block text-sm font-medium">Current education level</label>
            <select id="edu" required value={v.education} onChange={set("education")} className={field}><option value="">Select one</option>{LEVELS.map((l) => <option key={l}>{l}</option>)}</select></div>
          <div><label htmlFor="skills" className="mb-1 block text-sm font-medium">Existing skills</label>
            <input id="skills" value={v.skills} onChange={set("skills")} placeholder="HTML, CSS, JavaScript" className={field} /><p className="mt-1 text-xs text-muted">Separate with commas. Leave empty if you are starting out.</p></div>
          <div><label htmlFor="interests" className="mb-1 block text-sm font-medium">Learning interests</label>
            <input id="interests" value={v.interests} onChange={set("interests")} placeholder="e.g. data analysis, cloud computing" className={field} /></div>
          <div><label htmlFor="level" className="mb-1 block text-sm font-medium">Current skill level</label>
            <select id="level" required value={v.currentLevel} onChange={set("currentLevel")} className={field}>
              {["Beginner", "Intermediate", "Advanced"].map((level) => <option key={level}>{level}</option>)}
            </select></div>
          <div><label htmlFor="goal" className="mb-1 block text-sm font-medium">Desired career goal</label>
            <input id="goal" required minLength={2} value={v.careerGoal} onChange={set("careerGoal")} placeholder="Frontend Developer" className={field} /></div>
          <div><label htmlFor="cat" className="mb-1 block text-sm font-medium">Preferred learning category</label>
            <select id="cat" value={v.category} onChange={set("category")} className={field}><option value="">No preference</option>{CATEGORY_NAMES.map((c) => <option key={c}>{c}</option>)}</select></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label htmlFor="budget" className="mb-1 block text-sm font-medium">Budget (৳)</label><input id="budget" type="number" min={0} inputMode="numeric" value={v.budget} onChange={set("budget")} placeholder="2000" className={field} /></div>
            <div><label htmlFor="hrs" className="mb-1 block text-sm font-medium">Hours per week</label><input id="hrs" required type="number" min={1} max={80} value={v.hoursPerWeek} onChange={set("hoursPerWeek")} className={field} /></div>
          </div>
          <p className="text-xs text-muted">Leave budget empty for no limit.</p>
          <button disabled={busy} className={`${btn.primary} w-full`}>{busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Sparkles className="h-4 w-4" aria-hidden />}{busy ? "Building your path..." : "Build my learning path"}</button>
          <button type="button" onClick={() => setForm(EXAMPLE)} className="w-full text-sm font-semibold text-primary-dark hover:underline">Fill with an example</button>
        </form>

        <div aria-live="polite">
          {error && <ErrorState message={error} />}
          {!result && !error && !busy && (
            <div className="rounded-2xl border border-dashed border-border-strong bg-white p-10 text-center"><span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-primary-soft"><Bot className="h-6 w-6 text-primary" aria-hidden /></span><h2 className="mt-4 font-semibold">Your plan will appear here</h2><p className="mx-auto mt-1 max-w-md text-sm leading-6 text-muted">Fill in the form or use the example to see matches, a learning sequence and an estimated timeline.</p></div>
          )}
          {result && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-border bg-white p-5 shadow-card">
                <Badge tone={result.method === "llm" ? "blue" : "teal"}>{result.method === "llm" ? "AI-assisted, chosen from catalog records" : "Rule-based scoring (no AI key configured or AI unavailable)"}</Badge>
                <p className="mt-3 text-slate-700">{result.summary}</p>
                {result.notes.map((n) => <p key={n} className="mt-2 text-sm text-muted">{n}</p>)}
              </div>

              {result.matches.length > 0 && (
                <section aria-labelledby="rec-h"><h2 id="rec-h" className="mb-3 text-lg font-semibold">Recommended courses</h2>
                  <ul className="space-y-3">{result.matches.map((m) => (
                    <li key={m.opportunity.id} className="rounded-2xl border border-border bg-white p-5 shadow-card transition-colors hover:border-primary/30">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div><Link href={`/courses/${m.opportunity.id}`} className="font-semibold hover:text-primary-dark">{m.opportunity.title}</Link><p className="text-sm text-muted">{m.opportunity.provider} · {m.opportunity.skillLevel ?? "Level not announced"} · {formatPrice(m.opportunity.discountedPrice ?? m.opportunity.price)}</p></div>
                        <Badge tone="blue">Match score {m.score}</Badge>
                      </div>
                      {m.aiReason && <p className="mt-3 text-sm">{m.aiReason}</p>}
                      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-600">{m.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
                    </li>))}</ul></section>
              )}

              {result.sequence.length > 0 && (
                <section className="rounded-2xl border border-border bg-white p-5 shadow-card" aria-labelledby="seq-h">
                  <h2 id="seq-h" className="flex items-center gap-2 text-lg font-semibold"><ListChecks className="h-5 w-5 text-primary" aria-hidden />Suggested learning sequence</h2>
                  <ol className="mt-3 space-y-2">{result.sequence.map((s, i) => (
                    <li key={s.id} className="flex items-center gap-3"><span className="grid h-7 w-7 place-items-center rounded-full bg-primary-dark text-xs font-bold text-white">{i + 1}</span>
                      <div><Link href={`/courses/${s.id}`} className="font-medium hover:text-primary-dark">{s.title}</Link><p className="text-xs text-muted">{s.phase} · {s.level}</p></div></li>))}</ol>
                  <h3 className="mt-5 flex items-center gap-2 font-semibold"><Timer className="h-4 w-4 text-primary" aria-hidden />Estimated timeline</h3>
                  <p className="mt-1 text-sm">{result.timeline.totalWeeks ? `About ${result.timeline.totalWeeks} weeks in total.` : "Not enough duration data to estimate."}</p>
                  <ul className="mt-2 text-sm text-slate-600">{result.timeline.steps.map((s) => <li key={s.id}>{s.title}: {s.weeks ? `~${s.weeks} weeks` : "duration not announced"}</li>)}</ul>
                  <p className="mt-2 text-xs text-muted">{result.timeline.assumption}</p>
                </section>
              )}

              <div className="rounded-2xl border border-border bg-primary-soft p-5 text-navy"><h2 className="font-semibold">Recommended next action</h2><p className="mt-1 text-slate-700">{result.nextAction}</p>
                {result.sequence[0] && <Link href={`/courses/${result.sequence[0].id}`} className="mt-3 inline-flex min-h-10 items-center rounded-xl bg-primary-dark px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-navy">Open first step</Link>}</div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
