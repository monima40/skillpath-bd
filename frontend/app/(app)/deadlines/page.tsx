"use client";
import Link from "next/link";
import { useState } from "react";
import { DeadlineBadge, DataBadge } from "@/components/OpportunityBadges";
import { EmptyState, ErrorState, PageHeader, Skeleton } from "@/components/ui";
import { useFetch } from "@/hooks/useFetch";
import { api } from "@/lib/api";
import { cx } from "@/lib/format";
import { Opportunity } from "@/types/opportunity";

function DateTile({ iso }: { iso: string | null }) {
  const d = iso ? new Date(`${iso}T00:00:00Z`) : null;
  return (
    <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl border border-border bg-primary-soft text-center leading-tight" aria-hidden>
      {d ? <div><p className="text-[11px] font-semibold uppercase text-primary-dark">{d.toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" })}</p><p className="text-lg font-semibold text-navy">{d.getUTCDate()}</p></div> : <p className="text-xs text-muted">TBA</p>}
    </div>
  );
}

function Group({ title, note, items }: { title: string; note: string; items: Opportunity[] }) {
  if (!items.length) return null;
  return (
    <section className="mb-8" aria-labelledby={`g-${title}`}>
      <h2 id={`g-${title}`} className="text-lg font-semibold">{title} <span className="text-sm font-normal text-muted">({items.length})</span></h2>
      <p className="mb-3 text-sm text-muted">{note}</p>
      <ul className="space-y-2">
        {items.map((o) => (
          <li key={o.id} className="flex items-center gap-4 rounded-xl border border-border bg-white p-3 shadow-card transition-colors hover:border-primary/30">
            <DateTile iso={o.applicationDeadline} />
            <div className="min-w-0 flex-1">
              <Link href={`/courses/${o.id}`} className="font-medium hover:text-primary-dark">{o.title}</Link>
              <p className="truncate text-sm text-muted">{o.provider} · {o.category}</p>
            </div>
            <div className="flex flex-col items-end gap-1"><DeadlineBadge o={o} /><DataBadge o={o} /></div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function DeadlinesPage() {
  const { data, loading, error, reload } = useFetch(() => api.deadlines(), []);
  const [tab, setTab] = useState("all");
  const tabs = data ? [
    ["all", "All", data.closingSoon.length + data.open.length + data.closed.length + data.notAnnounced.length],
    ["closing", "Closing soon", data.closingSoon.length], ["open", "Open", data.open.length],
    ["na", "Not announced", data.notAnnounced.length], ["closed", "Closed", data.closed.length],
  ] as const : [];
  const show = (k: string) => tab === "all" || tab === k;

  return (
    <>
      <PageHeader title="Deadline Radar" description="Enrollment deadlines and countdowns come only from verified official course pages. When a provider has not published a date, it is shown as Not announced." />
      {loading ? <Skeleton className="h-64 w-full" /> : error ? <ErrorState message={error} onRetry={reload} /> : data && (
        <>
          <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter deadlines">
            {tabs.map(([k, label, n]) => (
              <button key={k} onClick={() => setTab(k)} aria-pressed={tab === k} className={cx("rounded-full border px-3.5 py-2 text-sm font-medium transition-colors duration-150", tab === k ? "border-primary-dark bg-primary-dark text-white" : "border-border bg-white hover:border-border-strong hover:bg-slate-50")}>{label} ({n})</button>
            ))}
          </div>
          {show("closing") && <Group title="Closing soon" note="Deadlines within the next 7 days." items={data.closingSoon} />}
          {show("open") && <Group title="Open" note="Deadline is more than a week away, soonest first." items={data.open} />}
          {show("na") && <Group title="Not announced" note="Rolling or unconfirmed. We do not guess a date." items={data.notAnnounced} />}
          {show("closed") && <Group title="Closed" note="The application deadline has passed." items={data.closed} />}
          {tab !== "all" && tabs.find((t) => t[0] === tab)?.[2] === 0 && <EmptyState title="Nothing here right now" body="Check another status or browse all courses." href="/explore" cta="Explore courses" />}
        </>
      )}
    </>
  );
}
