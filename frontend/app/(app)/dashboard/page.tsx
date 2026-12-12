"use client";
import Link from "next/link";
import { Bookmark, CalendarClock, Compass, Library, Scale, Sparkles } from "lucide-react";
import { OpportunityCard } from "@/components/OpportunityCard";
import { DeadlineBadge } from "@/components/OpportunityBadges";
import { useUserState } from "@/components/UserStateProvider";
import { EmptyState, ErrorState, LoadingGrid, PageHeader, Skeleton } from "@/components/ui";
import { useFetch } from "@/hooks/useFetch";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { CATEGORY_ICONS, CATEGORY_NAMES } from "@/lib/categories";

export default function Dashboard() {
  const { saved, compare, prefs, hasPrefs, ready } = useUserState();
  const all = useFetch(() => api.list(), []);
  const dl = useFetch(() => api.deadlines(), []);
  const recs = useFetch(() => (hasPrefs ? api.recommend(prefs).then((r) => r.matches.slice(0, 3).map((m) => m.opportunity)) : api.featured().then((f) => f.slice(0, 3))), [ready, hasPrefs, JSON.stringify(prefs)]);

  const savedItems = (all.data ?? []).filter((o) => saved.includes(o.id));
  const platforms = new Set((all.data ?? []).map((o) => o.provider));
  const stats = [
    [Library, "Verified Bangladeshi courses", all.data ? String(all.data.length) : "..."],
    [Compass, "Bangladeshi providers", all.data ? String(platforms.size) : "..."],
    [Bookmark, "Free courses", all.data ? String(all.data.filter((o) => (o.discountedPrice ?? o.price) === 0).length) : "..."],
    [Library, "Paid courses", all.data ? String(all.data.filter((o) => (o.discountedPrice ?? o.price) !== null && (o.discountedPrice ?? o.price)! > 0).length) : "..."],
    [Sparkles, "Open enrollments", all.data ? String(all.data.filter((o) => o.enrollmentStatus === "Open").length) : "..."],
    [CalendarClock, "Upcoming deadlines", dl.data ? String(dl.data.upcoming.length) : "..."],
  ] as const;
  const quick = [[Compass, "Explore courses", "/explore"], [Sparkles, "Ask the AI Advisor", "/advisor"], [Scale, "Open compare list", "/compare"], [CalendarClock, "Check deadlines", "/deadlines"]] as const;

  return (
    <>
      <PageHeader title="Welcome back" description="Your course workspace. Catalog totals include verified courses from Bangladeshi providers; saved courses and preferences stay in this browser." />
      <section aria-label="Verified course overview" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map(([Icon, label, value]) => (
          <div key={label} className="rounded-2xl border border-border bg-white p-5 shadow-card transition-colors hover:border-primary/30"><span className="grid h-9 w-9 place-items-center rounded-xl bg-primary-soft"><Icon className="h-4 w-4 text-primary" aria-hidden /></span><p className="mt-4 text-2xl font-semibold tracking-tight">{value}</p><p className="mt-0.5 text-sm text-muted">{label}</p></div>
        ))}
      </section>

      <section className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Quick actions">
        {quick.map(([Icon, label, href]) => <Link key={href} href={href} className="flex items-center gap-3 rounded-xl border border-border bg-white px-4 py-3 text-sm font-medium transition-colors hover:border-primary/40 hover:bg-primary-soft"><Icon className="h-4 w-4 text-primary" aria-hidden />{label}</Link>)}
      </section>

      <section className="mt-8 rounded-2xl border border-border bg-white p-5 shadow-card" aria-labelledby="category-counts-heading">
        <h2 id="category-counts-heading" className="text-lg font-semibold">Courses by category</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORY_NAMES.map((name) => {
            const Icon = CATEGORY_ICONS[name];
            const count = all.data?.filter((o) => o.category === name).length ?? 0;
            return <li key={name} className="flex min-w-0 items-center gap-3 rounded-xl bg-surface px-3 py-2.5">
              <Icon className="h-4 w-4 shrink-0 text-primary" aria-hidden />
              <span className="min-w-0 flex-1 truncate text-sm">{name}</span>
              <span className="text-sm font-semibold tabular-nums">{count}</span>
            </li>;
          })}
        </ul>
      </section>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="dl-h" className="min-w-0"><h2 id="dl-h" className="mb-3 text-lg font-semibold">Upcoming deadlines</h2>
          {dl.loading ? <Skeleton className="h-40 w-full" /> : dl.error ? <ErrorState message={dl.error} onRetry={dl.reload} /> : (
            <ul className="space-y-2">{dl.data!.upcoming.slice(0, 4).map((o) => (
              <li key={o.id} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-white p-3 transition-colors hover:border-primary/30"><div className="min-w-0"><Link href={`/courses/${o.id}`} className="block truncate font-medium hover:text-primary-dark">{o.title}</Link><p className="text-sm text-muted">{formatDate(o.applicationDeadline)}</p></div><DeadlineBadge o={o} /></li>))}</ul>)}
          <Link href="/deadlines" className="mt-3 inline-block text-sm font-semibold text-primary-dark hover:underline">Open Deadline Radar</Link>
        </section>
        <section aria-labelledby="sv-h" className="min-w-0"><h2 id="sv-h" className="mb-3 text-lg font-semibold">Saved courses</h2>
          {!ready || all.loading ? <Skeleton className="h-40 w-full" /> : all.error ? <ErrorState message={all.error} onRetry={all.reload} /> : savedItems.length === 0
            ? <EmptyState title="Nothing saved yet" body="Bookmark courses to track them here." href="/explore" cta="Explore courses" />
            : <ul className="space-y-2">{savedItems.slice(0, 4).map((o) => <li key={o.id} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-white p-3 transition-colors hover:border-primary/30"><Link href={`/courses/${o.id}`} className="truncate font-medium hover:text-primary-dark">{o.title}</Link><DeadlineBadge o={o} /></li>)}</ul>}
        </section>
      </div>

      <section className="mt-8" aria-labelledby="rec-h"><h2 id="rec-h" className="text-lg font-semibold">{hasPrefs ? "Recommended for your goal" : "Featured courses"}</h2>
        <p className="mb-3 text-sm text-muted">{hasPrefs ? "Based on your last AI Advisor answers." : "Complete the AI Advisor to get recommendations tailored to your goal."}</p>
        {recs.loading ? <LoadingGrid count={3} /> : recs.error ? <ErrorState message={recs.error} onRetry={recs.reload} /> : recs.data!.length === 0 ? <EmptyState title="No matches yet" body="Try the Advisor with a different goal or budget." href="/advisor" cta="Open AI Advisor" /> : <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{recs.data!.map((o) => <OpportunityCard key={o.id} o={o} />)}</div>}
      </section>
    </>
  );
}
