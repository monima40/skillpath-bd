"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, CalendarClock, Scale, Search, ShieldCheck, Sparkles, Bookmark, Compass } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { OpportunityCard } from "@/components/OpportunityCard";
import { ErrorState, LoadingGrid, btn } from "@/components/ui";
import { useFetch } from "@/hooks/useFetch";
import { api } from "@/lib/api";
import { CATEGORY_ICONS, CATEGORY_NAMES } from "@/lib/categories";
import { formatPrice } from "@/lib/format";

export default function Landing() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const featured = useFetch(() => api.featured(), []);
  const previewCourses = (featured.data ?? []).slice(0, 3);
  const go = (e: React.FormEvent) => { e.preventDefault(); router.push(q.trim() ? `/explore?q=${encodeURIComponent(q.trim())}` : "/explore"); };

  return (
    <>
      <SiteHeader />
      <main>
        <section className="border-b border-border bg-primary-soft/45">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.1fr_.9fr] lg:py-20">
            <div className="min-w-0">
              <p className="inline-flex items-center rounded-full bg-accent-soft px-3 py-1 text-sm font-medium text-accent-dark">Discover. Compare. Plan. Grow.</p>
              <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">Your Next Course Starts Here.</h1>
              <p className="mt-4 max-w-xl text-lg text-muted">Discover verified courses from Bangladeshi training providers, compare options, and plan your next skill-building step.</p>
              <form onSubmit={go} role="search" className="mt-7 flex max-w-xl gap-2 rounded-2xl border border-border bg-white p-1.5 shadow-card transition focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10">
                <label htmlFor="hero-search" className="sr-only">Search courses</label>
                <Search className="ml-3 h-5 w-5 self-center text-muted" aria-hidden />
                <input id="hero-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try React, Python, UI/UX, research..." className="min-w-0 flex-1 bg-transparent px-1 py-2 outline-none" />
                <button className={btn.primary}>Search</button>
              </form>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href="/explore" className={btn.primary}>Explore courses<ArrowRight className="h-4 w-4" aria-hidden /></Link>
                <Link href="/advisor" className={btn.secondary}><Sparkles className="h-4 w-4" aria-hidden />Build My Learning Path</Link>
              </div>
            </div>
            <div className="min-w-0 rounded-2xl border border-border bg-white p-5 text-navy shadow-card" aria-label="Featured courses from verified Bangladeshi providers">
              <p className="text-sm font-semibold text-muted">Verified courses from Bangladesh</p>
              {featured.loading ? <p className="mt-4 text-sm text-muted">Loading current course listings…</p> : (
                <ul className="mt-4 space-y-3">
                  {previewCourses.map((course) => (
                    <li key={course.id} className="rounded-xl bg-surface p-3">
                      <p className="text-xs font-medium text-primary-dark">{course.provider} · {course.category}</p>
                      <Link href={`/courses/${course.id}`} className="mt-1 block font-medium leading-snug hover:text-primary-dark">{course.title}</Link>
                      <p className="mt-1 text-xs text-muted">{formatPrice(course.discountedPrice ?? course.price)} · {course.duration ?? "Duration not announced"}</p>
                    </li>
                  ))}
                  {!previewCourses.length && <li className="text-sm text-muted">No verified courses are available to feature right now.</li>}
                </ul>
              )}
              <p className="mt-4 text-xs leading-5 text-muted">Course details link to official provider pages. Fees, dates, and availability are shown only when published.</p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6" aria-labelledby="featured-h">
          <div className="mb-6 flex items-end justify-between gap-3">
            <div><h2 id="featured-h" className="text-2xl font-bold tracking-tight">Featured courses</h2><p className="mt-1 text-sm text-muted">Verified listings from Bangladeshi course providers.</p></div>
            <Link href="/explore" className="text-sm font-semibold text-primary-dark hover:underline">View all</Link>
          </div>
          {featured.loading ? <LoadingGrid count={3} /> : featured.error ? <ErrorState message={featured.error} onRetry={featured.reload} /> : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{featured.data!.slice(0, 6).map((o) => <OpportunityCard key={o.id} o={o} />)}</div>
          )}
        </section>

        <section className="border-y border-slate-200 bg-white" aria-labelledby="cat-h">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
            <h2 id="cat-h" className="text-2xl font-bold tracking-tight">Browse by category</h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {CATEGORY_NAMES.map((name) => { const Icon = CATEGORY_ICONS[name]; return (
                <li key={name}><Link href={`/explore?category=${encodeURIComponent(name)}`} className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-primary hover:bg-primary-soft">
                  <span className="grid h-10 w-10 place-items-center rounded-lg bg-primary-soft text-primary"><Icon className="h-5 w-5" aria-hidden /></span><span className="font-medium">{name}</span></Link></li>
              ); })}
            </ul>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6" aria-labelledby="how-h">
          <h2 id="how-h" className="text-2xl font-bold tracking-tight">How it works</h2>
          <ol className="mt-6 grid gap-4 md:grid-cols-3">
            {[[Compass, "Discover", "Search and filter by category, platform, price, level and delivery mode."], [Scale, "Compare", "Put up to three options side by side and see exactly what differs."], [CalendarClock, "Plan", "Track deadlines, save what matters and ask the Advisor for a learning sequence."]].map(([Icon, t, d], i) => { const I = Icon as typeof Compass; return (
              <li key={t as string} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card"><span className="text-sm font-semibold text-accent-dark">Step {i + 1}</span>
                <div className="mt-2 flex items-center gap-2"><I className="h-5 w-5 text-primary" aria-hidden /><h3 className="text-lg font-semibold">{t as string}</h3></div><p className="mt-2 text-sm text-muted">{d as string}</p></li>
            ); })}
          </ol>
        </section>

        <section className="bg-white border-y border-slate-200" aria-labelledby="why-h">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
            <h2 id="why-h" className="text-2xl font-bold tracking-tight">Why SkillPath BD</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              {[[Search, "One place to look", "Discover practical courses from Bangladeshi providers across technical and professional skills."], [ShieldCheck, "Verified listings", "Fees, dates and enrollment details are shown only when available from official provider sources."], [Sparkles, "Explainable recommendations", "The Advisor recommends courses from the verified catalog and shows why each one may fit."], [Bookmark, "No account needed", "Saved courses, comparisons and preferences stay in your browser."]].map(([Icon, t, d]) => { const I = Icon as typeof Search; return (
                <div key={t as string} className="flex gap-4"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent-dark"><I className="h-5 w-5" aria-hidden /></span>
                  <div><h3 className="font-semibold">{t as string}</h3><p className="mt-1 text-sm text-muted">{d as string}</p></div></div>
              ); })}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="rounded-3xl border border-border bg-primary-soft px-6 py-12 text-center text-navy sm:px-12">
            <h2 className="text-3xl font-bold tracking-tight">Ready to plan your next step?</h2>
            <p className="mx-auto mt-2 max-w-xl text-muted">Tell the Advisor your goal, budget and weekly study time to find relevant options from verified local providers.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/advisor" className={btn.primary}>Build My Learning Path</Link>
              <Link href="/explore" className={btn.secondary}>Explore courses</Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
