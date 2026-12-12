"use client";
import Link from "next/link";
import { ExternalLink, Trash2 } from "lucide-react";
import { DeadlineBadge } from "@/components/OpportunityBadges";
import { useUserState } from "@/components/UserStateProvider";
import { EmptyState, ErrorState, PageHeader, Skeleton } from "@/components/ui";
import { useFetch } from "@/hooks/useFetch";
import { api } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { Opportunity } from "@/types/opportunity";

function Row({ o, onRemove }: { o: Opportunity; onRemove: () => void }) {
  return (
    <li className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-white p-4 shadow-card transition-colors hover:border-primary/30">
      <div className="min-w-0 flex-1">
        <Link href={`/courses/${o.id}`} className="font-medium hover:text-primary-dark">{o.title}</Link>
        <p className="text-sm text-muted">{o.provider} · {formatPrice(o.discountedPrice ?? o.price)} · {o.duration ?? "Duration not announced"}</p>
      </div>
      <DeadlineBadge o={o} />
      <Link href={`/courses/${o.id}`} className="inline-flex min-h-10 items-center gap-1 rounded-xl border border-border px-3 py-1.5 text-sm font-medium transition-colors hover:bg-slate-50"><ExternalLink className="h-4 w-4" aria-hidden />View details</Link>
      <button onClick={onRemove} aria-label={`Remove bookmark for ${o.title}`} className="inline-flex min-h-10 items-center gap-1 rounded-xl border border-error/25 px-3 py-1.5 text-sm font-medium text-error-dark transition-colors hover:bg-error-soft"><Trash2 className="h-4 w-4" aria-hidden />Remove</button>
    </li>
  );
}

export default function SavedPage() {
  const { saved, ready, toggleSaved } = useUserState();
  const { data, loading, error, reload } = useFetch(() => api.list(), []);
  const items = (data ?? []).filter((o) => saved.includes(o.id));
  return (
    <>
      <PageHeader title="Saved courses" description="Bookmarks are stored in this browser only." />
      {!ready || loading ? <Skeleton className="h-48 w-full" /> : error ? <ErrorState message={error} onRetry={reload} /> :
        items.length === 0 ? <EmptyState title="No saved courses" body="Use the Save button on any course to keep it here." href="/explore" cta="Explore courses" /> :
          <section aria-labelledby="saved-courses-heading" className="mb-8">
            <h2 id="saved-courses-heading" className="mb-3 text-lg font-semibold">Saved courses <span className="text-sm font-normal text-muted">({items.length})</span></h2>
            <ul className="space-y-2">{items.map((o) => <Row key={o.id} o={o} onRemove={() => toggleSaved(o.id)} />)}</ul>
          </section>}
    </>
  );
}
