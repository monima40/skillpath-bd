"use client";
import Link from "next/link";
import { Plus, Trash2 } from "lucide-react";
import { DeadlineBadge } from "@/components/OpportunityBadges";
import { useUserState } from "@/components/UserStateProvider";
import { Badge, EmptyState, ErrorState, PageHeader, Skeleton, btn } from "@/components/ui";
import { useFetch } from "@/hooks/useFetch";
import { api } from "@/lib/api";
import { cx, formatDate, formatPrice } from "@/lib/format";
import { Opportunity } from "@/types/opportunity";

type Row = { key: string; label: string; render: (o: Opportunity) => React.ReactNode };
const ROWS: Row[] = [
  { key: "provider", label: "Platform", render: (o) => o.provider },
  { key: "price", label: "Course fee", render: (o) => <span>{formatPrice(o.discountedPrice ?? o.price)}{o.discountedPrice !== null && o.price !== null && o.discountedPrice < o.price && <small className="mt-1 block text-muted">Was {formatPrice(o.price)}</small>}</span> },
  { key: "duration", label: "Duration", render: (o) => o.duration ?? "Not announced" },
  { key: "category", label: "Category", render: (o) => o.category },
  { key: "skillLevel", label: "Course level", render: (o) => o.skillLevel ?? "Not announced" },
  { key: "outline", label: "Course outline", render: (o) => o.outline?.length ? <ul className="list-disc space-y-1 pl-4">{o.outline.map((m) => <li key={m}>{m}</li>)}</ul> : "Syllabus not provided" },
  { key: "certificateAvailable", label: "Certificate", render: (o) => o.certificateAvailable === null ? "Not announced" : o.certificateAvailable ? "Available" : "Not available" },
  { key: "applicationDeadline", label: "Enrollment deadline", render: (o) => <span className="flex flex-col items-start gap-1">{formatDate(o.applicationDeadline)}<DeadlineBadge o={o} /></span> },
  { key: "learningOutcomes", label: "Learning outcomes", render: (o) => o.learningOutcomes?.length ? <ul className="list-disc space-y-1 pl-4">{o.learningOutcomes.map((item) => <li key={item}>{item}</li>)}</ul> : "Not provided" },
];

export default function ComparePage() {
  const { compare, ready, removeCompare, clearCompare } = useUserState();
  const ids = compare.join(",");
  const { data, loading, error, reload } = useFetch(() => (compare.length >= 2 ? api.compare(compare) : Promise.resolve(null)), [ids]);

  if (!ready) return <Skeleton className="h-64 w-full" />;
  const header = <PageHeader title="Compare courses" description="Compare up to three verified courses. Rows that differ are highlighted." action={compare.length > 0 ? <button onClick={clearCompare} className={btn.secondary}><Trash2 className="h-4 w-4" aria-hidden />Clear all</button> : undefined} />;

  if (compare.length === 0) return <>{header}<EmptyState title="Nothing to compare yet" body="Use the Compare button on any course to add it here. You can add up to three." href="/explore" cta="Find courses" /></>;
  if (compare.length === 1) return <>{header}<EmptyState title="Add one more to compare" body="You have selected one course. Add at least one more to see a side-by-side comparison." href="/explore" cta="Add another" /></>;
  if (loading) return <>{header}<Skeleton className="h-96 w-full" /></>;
  if (error) return <>{header}<ErrorState message={error} onRetry={reload} /></>;
  if (!data) return null;

  return (
    <>
      {header}
      <div className="overflow-x-auto rounded-2xl border border-border bg-white shadow-card">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <caption className="sr-only">Side-by-side comparison of selected courses</caption>
          <thead>
            <tr className="border-b border-slate-200">
              <th scope="col" className="w-36 p-4 align-bottom text-muted">Course</th>
              {data.items.map((o) => (
                <th key={o.id} scope="col" className="p-4 align-top">
                  <Link href={`/courses/${o.id}`} className="font-semibold leading-snug hover:text-primary-dark">{o.title}</Link>
                  <button onClick={() => removeCompare(o.id)} aria-label={`Remove ${o.title} from compare`} className="mt-2 flex items-center gap-1 text-xs font-medium text-red-600 hover:underline"><Trash2 className="h-3.5 w-3.5" aria-hidden />Remove</button>
                </th>
              ))}
              {data.items.length < 3 && <th className="p-4 align-middle"><Link href="/explore" className={btn.secondary}><Plus className="h-4 w-4" aria-hidden />Add</Link></th>}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => { const diff = r.key === "price"
              ? data.differences.some((key) => key === "price" || key === "discountedPrice")
              : data.differences.includes(r.key); return (
              <tr key={r.key} className={cx("border-b border-slate-100 last:border-0", diff && "bg-warning-soft")}>
                <th scope="row" className="p-4 align-top font-medium">{r.label}{diff && <Badge tone="amber" className="ml-2">Differs</Badge>}</th>
                {data.items.map((o) => <td key={o.id} className="p-4 align-top">{r.render(o)}</td>)}
                {data.items.length < 3 && <td />}
              </tr>
            ); })}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-muted">Only information available in each official course listing is shown; unlisted details are marked as unavailable.</p>
    </>
  );
}
