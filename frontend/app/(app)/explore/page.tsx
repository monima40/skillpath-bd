"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { OpportunityCard } from "@/components/OpportunityCard";
import { EmptyState, ErrorState, LoadingGrid, PageHeader, btn } from "@/components/ui";
import { useDebounce, useFetch } from "@/hooks/useFetch";
import { api } from "@/lib/api";
import { cx } from "@/lib/format";

const PRICE = [["free", "Free"], ["under-2000", "Under ৳2,000"], ["2000-10000", "৳2,000 to ৳10,000"], ["over-10000", "Over ৳10,000"], ["not-announced", "Not announced"]];
const SORTS = [["relevance", "Best match"], ["price-asc", "Price: low to high"], ["price-desc", "Price: high to low"], ["duration-asc", "Duration: shortest"], ["duration-desc", "Duration: longest"], ["verified-newest", "Recently verified"], ["title", "Course name A to Z"]];

function Select({ label, value, onChange, options, any = "All" }: { label: string; value: string; onChange: (v: string) => void; options: string[][]; any?: string }) {
  const id = `f-${label.replace(/\W/g, "")}`;
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className="field-control">
        <option value="">{any}</option>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </div>
  );
}

function Explorer() {
  const sp = useSearchParams();
  const [q, setQ] = useState(sp.get("q") ?? "");
  const [f, setF] = useState({ category: sp.get("category") ?? "", provider: "", price: "", level: "", mode: "", duration: "", enrollmentStatus: "", sort: "relevance" });
  const [showFilters, setShowFilters] = useState(false);
  const dq = useDebounce(q, 300);
  const set = (k: keyof typeof f) => (v: string) => setF((s) => ({ ...s, [k]: v }));
  const params = { q: dq.trim(), ...f };

  const facets = useFetch(() => api.facets(), []);
  const list = useFetch(() => api.list(params), [JSON.stringify(params)]);

  useEffect(() => {
    const qs = new URLSearchParams(Object.entries({ q: dq.trim(), category: f.category }).filter(([, v]) => v) as [string, string][]).toString();
    window.history.replaceState(null, "", qs ? `/explore?${qs}` : "/explore");
  }, [dq, f.category]);

  const active = Object.entries(f).filter(([k, v]) => v && k !== "sort").length + (q ? 1 : 0);
  const reset = () => { setQ(""); setF({ category: "", provider: "", price: "", level: "", mode: "", duration: "", enrollmentStatus: "", sort: "relevance" }); };
  const fa = facets.data;

  return (
    <>
      <PageHeader title="Explore courses" description="Find verified courses from Bangladeshi EdTech platforms and training providers." />
      <div className="flex gap-2">
        <div role="search" className="flex min-w-0 flex-1 items-center gap-2 rounded-2xl border border-border bg-white px-3 transition focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10">
          <Search className="h-5 w-5 text-muted" aria-hidden />
          <label htmlFor="q" className="sr-only">Search courses and platforms</label>
          <input id="q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by title, skill or provider" className="min-w-0 min-h-11 flex-1 bg-transparent py-2.5 outline-none" />
          {q && <button onClick={() => setQ("")} aria-label="Clear search" className="rounded p-1 hover:bg-slate-100"><X className="h-4 w-4" /></button>}
        </div>
        <button onClick={() => setShowFilters(!showFilters)} aria-expanded={showFilters} className={cx(btn.secondary, "lg:hidden")}><SlidersHorizontal className="h-4 w-4" aria-hidden />Filters{active ? ` (${active})` : ""}</button>
      </div>

      <div className="mt-4 flex gap-2 overflow-x-auto pb-2" role="group" aria-label="Category">
        {["", ...(fa?.categories.map((c) => c.name) ?? [])].map((name) => (
          <button key={name || "all"} onClick={() => set("category")(name)} aria-pressed={f.category === name}
            className={cx("shrink-0 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors duration-150", f.category === name ? "border-primary-dark bg-primary-dark text-white" : "border-border bg-white hover:border-border-strong hover:bg-slate-50")}>{name || "All categories"}</button>
        ))}
      </div>

      <div className="mt-4 grid gap-6 lg:grid-cols-[240px_1fr]">
        <aside className={cx("space-y-4 rounded-2xl border border-border bg-white p-4 shadow-card lg:sticky lg:top-6 lg:block lg:self-start", showFilters ? "block" : "hidden")} aria-label="Filters">
          <Select label="Platform" value={f.provider} onChange={set("provider")} options={(fa?.providers ?? []).map((p) => [p, p])} />
          <Select label="Price" value={f.price} onChange={set("price")} options={PRICE} any="Any price" />
          <Select label="Skill level" value={f.level} onChange={set("level")} options={[...(fa?.levels ?? []).map((p) => [p, p]), ["not-announced", "Not announced"]]} any="Any level" />
          <Select label="Course mode" value={f.mode} onChange={set("mode")} options={[...(fa?.modes ?? []).map((p) => [p, p]), ["not-announced", "Not announced"]]} any="Any mode" />
          <Select label="Course duration" value={f.duration} onChange={set("duration")} options={[...(fa?.durations ?? []).map((duration) => [duration, duration]), ["not-announced", "Not announced"]]} any="Any duration" />
          <Select label="Enrollment status" value={f.enrollmentStatus} onChange={set("enrollmentStatus")} options={(fa?.enrollmentStatuses ?? []).map((status) => [status, status])} any="Any status" />
          {active > 0 && <button onClick={reset} className="w-full text-sm font-semibold text-primary-dark hover:underline">Clear all filters</button>}
        </aside>

        <section aria-live="polite">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted">{list.loading ? "Loading..." : list.data ? `${list.data.length} result${list.data.length === 1 ? "" : "s"}` : ""}</p>
            <div className="flex items-center gap-2"><label htmlFor="sort" className="text-sm font-medium">Sort by</label>
              <select id="sort" value={f.sort} onChange={(e) => set("sort")(e.target.value)} className="field-control min-h-10 w-auto py-2">{SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
          </div>
          {list.loading ? <LoadingGrid count={6} /> : list.error ? <ErrorState message={list.error} onRetry={list.reload} /> :
            list.data!.length === 0 ? <EmptyState title="No courses match" body="Try removing a filter or searching for a broader skill such as Python, IELTS or Figma." cta="Clear all filters" onClick={reset} /> : (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-3">{list.data!.map((o) => <OpportunityCard key={o.id} o={o} />)}</div>)}
        </section>
      </div>
    </>
  );
}

export default function ExplorePage() {
  return <Suspense fallback={<LoadingGrid count={3} />}><Explorer /></Suspense>;
}
